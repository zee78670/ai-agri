const express = require("express");
const router = express.Router();
const llamaIndexService = require("../services/llamaindex-service");
const { authenticateToken } = require("../middleware/auth");
const { body, validationResult } = require("express-validator");

/**
 * @route POST /api/llamaindex/initialize
 * @desc Initialize the LlamaIndex service
 * @access Private (Admin only)
 */
router.post("/initialize", authenticateToken, async (req, res) => {
  try {
    // Check if user has admin role
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: "Admin access required"
      });
    }

    await llamaIndexService.initialize();
    
    res.json({
      success: true,
      message: "LlamaIndex service initialized successfully"
    });
  } catch (error) {
    console.error("LlamaIndex initialization error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to initialize LlamaIndex service",
      error: process.env.NODE_ENV === "development" ? error.message : "Internal server error"
    });
  }
});

/**
 * @route POST /api/llamaindex/documents
 * @desc Add a document to the LlamaIndex
 * @access Private
 */
router.post(
  "/documents",
  authenticateToken,
  [
    body("title").notEmpty().withMessage("Title is required"),
    body("content").notEmpty().withMessage("Content is required"),
    body("documentType").optional().isString(),
    body("metadata").optional().isObject()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array()
        });
      }

      const { title, content, documentType = "general", metadata = {} } = req.body;
      const organizationId = req.user.organization_id;

      const document = await llamaIndexService.addDocument(
        title,
        content,
        documentType,
        organizationId,
        metadata
      );

      res.json({
        success: true,
        message: "Document added successfully",
        data: document
      });
    } catch (error) {
      console.error("Document addition error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to add document",
        error: process.env.NODE_ENV === "development" ? error.message : "Internal server error"
      });
    }
  }
);

/**
 * @route POST /api/llamaindex/query
 * @desc Query the LlamaIndex for agricultural insights
 * @access Private
 */
router.post(
  "/query",
  authenticateToken,
  [
    body("query").notEmpty().withMessage("Query is required"),
    body("query").isLength({ min: 1, max: 1000 }).withMessage("Query must be between 1 and 1000 characters")
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array()
        });
      }

      const { query } = req.body;
      const organizationId = req.user.organization_id;
      const userId = req.user.id;

      const result = await llamaIndexService.query(query, organizationId, userId);

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error("LlamaIndex query error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to process query",
        error: process.env.NODE_ENV === "development" ? error.message : "Internal server error"
      });
    }
  }
);

/**
 * @route GET /api/llamaindex/analytics
 * @desc Get query analytics for the organization
 * @access Private
 */
router.get("/analytics", authenticateToken, async (req, res) => {
  try {
    const organizationId = req.user.organization_id;
    const days = parseInt(req.query.days) || 30;

    const analytics = await llamaIndexService.getQueryAnalytics(organizationId, days);

    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    console.error("Analytics error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch analytics",
      error: process.env.NODE_ENV === "development" ? error.message : "Internal server error"
    });
  }
});

/**
 * @route GET /api/llamaindex/health
 * @desc Health check for LlamaIndex service
 * @access Private
 */
router.get("/health", authenticateToken, async (req, res) => {
  try {
    const health = await llamaIndexService.healthCheck();
    
    res.json({
      success: true,
      data: health
    });
  } catch (error) {
    console.error("Health check error:", error);
    res.status(500).json({
      success: false,
      message: "Health check failed",
      error: process.env.NODE_ENV === "development" ? error.message : "Internal server error"
    });
  }
});

/**
 * @route POST /api/llamaindex/documents/bulk
 * @desc Add multiple documents to the LlamaIndex
 * @access Private (Admin only)
 */
router.post(
  "/documents/bulk",
  authenticateToken,
  [
    body("documents").isArray().withMessage("Documents must be an array"),
    body("documents.*.title").notEmpty().withMessage("Each document must have a title"),
    body("documents.*.content").notEmpty().withMessage("Each document must have content")
  ],
  async (req, res) => {
    try {
      // Check if user has admin role
      if (req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: "Admin access required"
        });
      }

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array()
        });
      }

      const { documents } = req.body;
      const organizationId = req.user.organization_id;
      const results = [];

      for (const doc of documents) {
        try {
          const result = await llamaIndexService.addDocument(
            doc.title,
            doc.content,
            doc.documentType || "general",
            organizationId,
            doc.metadata || {}
          );
          results.push({ success: true, document: result });
        } catch (error) {
          results.push({ 
            success: false, 
            title: doc.title, 
            error: error.message 
          });
        }
      }

      const successful = results.filter(r => r.success).length;
      const failed = results.filter(r => !r.success).length;

      res.json({
        success: true,
        message: `Bulk upload completed: ${successful} successful, ${failed} failed`,
        data: {
          successful,
          failed,
          results
        }
      });
    } catch (error) {
      console.error("Bulk document addition error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to add documents",
        error: process.env.NODE_ENV === "development" ? error.message : "Internal server error"
      });
    }
  }
);

/**
 * @route GET /api/llamaindex/documents
 * @desc Get documents for the organization
 * @access Private
 */
router.get("/documents", authenticateToken, async (req, res) => {
  try {
    const organizationId = req.user.organization_id;
    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;

    // In a real implementation, this would fetch from the database
    const documents = llamaIndexService.documentIndex ? 
      llamaIndexService.documentIndex.documents
        .filter(doc => !organizationId || doc.organization_id === organizationId)
        .slice(offset, offset + limit) : [];

    res.json({
      success: true,
      data: {
        documents,
        total: documents.length,
        limit,
        offset
      }
    });
  } catch (error) {
    console.error("Documents fetch error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch documents",
      error: process.env.NODE_ENV === "development" ? error.message : "Internal server error"
    });
  }
});

module.exports = router;
