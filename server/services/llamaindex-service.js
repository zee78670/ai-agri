const { createClient } = require("@supabase/supabase-js");
require("dotenv").config();

/**
 * LlamaIndex Service for Agricultural Intelligence
 * Integrates with the llm_access schema in Supabase
 */
class LlamaIndexService {
  constructor() {
    this.supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_KEY
    );
    this.initialized = false;
    this.documentIndex = null;
  }

  /**
   * Initialize the LlamaIndex service
   */
  async initialize() {
    try {
      // Test connection to Supabase
      await this.testDatabaseConnection();
      
      // Initialize LlamaIndex (this would typically involve loading documents)
      await this.initializeIndex();
      
      this.initialized = true;
      console.log("✅ LlamaIndex service initialized successfully");
      return true;
    } catch (error) {
      console.error("❌ LlamaIndex initialization failed:", error);
      throw error;
    }
  }

  /**
   * Test connection to the llm_access schema
   */
  async testDatabaseConnection() {
    try {
      // Test if llm_access schema tables exist
      const { data, error } = await this.supabase.rpc('check_llm_schema_exists');
      
      if (error) {
        console.warn("⚠️  llm_access schema check failed, creating basic structure...");
        await this.createLLMAccessSchema();
      }
      
      return true;
    } catch (error) {
      console.error("Database connection test failed:", error);
      throw error;
    }
  }

  /**
   * Create llm_access schema and required tables
   */
  async createLLMAccessSchema() {
    try {
      // Create documents table for storing vectorized content
      const { error: documentsError } = await this.supabase.rpc('create_llm_documents_table');
      
      // Create embeddings table for vector storage
      const { error: embeddingsError } = await this.supabase.rpc('create_llm_embeddings_table');
      
      // Create query history table
      const { error: historyError } = await this.supabase.rpc('create_llm_query_history_table');
      
      if (documentsError || embeddingsError || historyError) {
        throw new Error("Failed to create llm_access schema tables");
      }
      
      console.log("✅ LlamaIndex schema created successfully");
    } catch (error) {
      console.error("❌ Schema creation failed:", error);
      // Fallback: create tables using direct SQL
      await this.createSchemaFallback();
    }
  }

  /**
   * Fallback method to create schema using direct SQL
   */
  async createSchemaFallback() {
    const sqlCommands = [
      // Documents table
      `
      CREATE TABLE IF NOT EXISTS llm_access.documents (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        document_type TEXT DEFAULT 'general',
        organization_id UUID,
        metadata JSONB DEFAULT '{}',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
      `,
      
      // Embeddings table (requires pgvector extension)
      `
      CREATE TABLE IF NOT EXISTS llm_access.embeddings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        document_id UUID REFERENCES llm_access.documents(id) ON DELETE CASCADE,
        content_chunk TEXT NOT NULL,
        embedding VECTOR(1536),
        chunk_index INTEGER DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
      `,
      
      // Query history table
      `
      CREATE TABLE IF NOT EXISTS llm_access.query_history (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID,
        organization_id UUID,
        query_text TEXT NOT NULL,
        response_text TEXT,
        context_used JSONB DEFAULT '{}',
        response_time_ms INTEGER,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
      `,
      
      // Indexes for performance
      `CREATE INDEX IF NOT EXISTS idx_documents_org ON llm_access.documents(organization_id);`,
      `CREATE INDEX IF NOT EXISTS idx_embeddings_doc ON llm_access.embeddings(document_id);`,
      `CREATE INDEX IF NOT EXISTS idx_query_history_user ON llm_access.query_history(user_id);`
    ];

    for (const sql of sqlCommands) {
      try {
        await this.supabase.rpc('execute_sql', { sql_query: sql });
      } catch (error) {
        console.warn(`SQL execution warning:`, error.message);
      }
    }
  }

  /**
   * Initialize the document index
   */
  async initializeIndex() {
    try {
      // Load existing documents from llm_access.documents
      const { data: documents, error } = await this.supabase
        .from('llm_access.documents')
        .select('*');
      
      if (error && !error.message.includes('does not exist')) {
        throw error;
      }
      
      // Initialize in-memory index structure
      this.documentIndex = {
        documents: documents || [],
        lastUpdated: new Date()
      };
      
      console.log(`📚 Loaded ${this.documentIndex.documents.length} documents into index`);
    } catch (error) {
      console.error("Index initialization error:", error);
      // Initialize empty index
      this.documentIndex = {
        documents: [],
        lastUpdated: new Date()
      };
    }
  }

  /**
   * Add a document to the LlamaIndex
   */
  async addDocument(title, content, documentType = 'general', organizationId = null, metadata = {}) {
    try {
      if (!this.initialized) {
        await this.initialize();
      }

      // Insert document into database
      const { data: document, error } = await this.supabase
        .from('llm_access.documents')
        .insert({
          title,
          content,
          document_type: documentType,
          organization_id: organizationId,
          metadata
        })
        .select()
        .single();

      if (error) throw error;

      // Generate embeddings (placeholder - would use actual embedding service)
      await this.generateEmbeddings(document.id, content);
      
      // Update local index
      this.documentIndex.documents.push(document);
      this.documentIndex.lastUpdated = new Date();
      
      console.log(`✅ Document "${title}" added to LlamaIndex`);
      return document;
    } catch (error) {
      console.error("❌ Failed to add document:", error);
      throw error;
    }
  }

  /**
   * Generate embeddings for document content
   */
  async generateEmbeddings(documentId, content) {
    try {
      // Split content into chunks (simple implementation)
      const chunks = this.splitIntoChunks(content, 500);
      
      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        
        // Generate embedding (placeholder - would use actual embedding API)
        const embedding = await this.generateEmbedding(chunk);
        
        // Store embedding
        await this.supabase
          .from('llm_access.embeddings')
          .insert({
            document_id: documentId,
            content_chunk: chunk,
            embedding: embedding,
            chunk_index: i
          });
      }
    } catch (error) {
      console.error("Embedding generation error:", error);
      // Continue without embeddings for now
    }
  }

  /**
   * Generate a single embedding (placeholder implementation)
   */
  async generateEmbedding(text) {
    // This is a placeholder - in real implementation, you would use:
    // - OpenAI embeddings API
    // - Hugging Face transformers
    // - Local embedding models
    // For now, return a dummy vector
    return new Array(1536).fill(0).map(() => Math.random());
  }

  /**
   * Split text into chunks
   */
  splitIntoChunks(text, maxChunkSize = 500) {
    const words = text.split(' ');
    const chunks = [];
    let currentChunk = [];
    let currentLength = 0;

    for (const word of words) {
      if (currentLength + word.length > maxChunkSize && currentChunk.length > 0) {
        chunks.push(currentChunk.join(' '));
        currentChunk = [word];
        currentLength = word.length;
      } else {
        currentChunk.push(word);
        currentLength += word.length + 1; // +1 for space
      }
    }

    if (currentChunk.length > 0) {
      chunks.push(currentChunk.join(' '));
    }

    return chunks;
  }

  /**
   * Query the LlamaIndex
   */
  async query(queryText, organizationId = null, userId = null) {
    try {
      if (!this.initialized) {
        await this.initialize();
      }

      const startTime = Date.now();
      
      // Perform semantic search (simplified implementation)
      const relevantDocs = await this.findRelevantDocuments(queryText, organizationId);
      
      // Generate response using relevant context
      const response = await this.generateResponse(queryText, relevantDocs);
      
      const responseTime = Date.now() - startTime;
      
      // Log query for analytics
      await this.logQuery(queryText, response, userId, organizationId, responseTime);
      
      return {
        query: queryText,
        response: response,
        sources: relevantDocs.map(doc => ({ id: doc.id, title: doc.title })),
        responseTime,
        relevantDocumentsCount: relevantDocs.length
      };
    } catch (error) {
      console.error("❌ Query processing failed:", error);
      throw error;
    }
  }

  /**
   * Find relevant documents for a query
   */
  async findRelevantDocuments(queryText, organizationId = null) {
    try {
      // Simple keyword-based search (in production, use vector similarity)
      const keywords = queryText.toLowerCase().split(' ');
      
      let query = this.supabase
        .from('llm_access.documents')
        .select('*');
      
      if (organizationId) {
        query = query.eq('organization_id', organizationId);
      }
      
      const { data: documents, error } = await query;
      
      if (error) throw error;
      
      // Score documents based on keyword matches
      const scoredDocs = documents.map(doc => {
        const content = (doc.title + ' ' + doc.content).toLowerCase();
        const score = keywords.reduce((acc, keyword) => {
          return acc + (content.includes(keyword) ? 1 : 0);
        }, 0);
        
        return { ...doc, relevanceScore: score };
      });
      
      // Return top 5 most relevant documents
      return scoredDocs
        .filter(doc => doc.relevanceScore > 0)
        .sort((a, b) => b.relevanceScore - a.relevanceScore)
        .slice(0, 5);
    } catch (error) {
      console.error("Document search error:", error);
      return [];
    }
  }

  /**
   * Generate response using relevant documents
   */
  async generateResponse(queryText, relevantDocs) {
    try {
      if (relevantDocs.length === 0) {
        return "I don't have enough information to answer that question. Please try rephrasing or ask about agricultural supply chain topics I can help with.";
      }
      
      // Create context from relevant documents
      const context = relevantDocs
        .map(doc => `Title: ${doc.title}\nContent: ${doc.content.substring(0, 300)}...`)
        .join('\n\n');
      
      // Simple response generation (in production, use LLM API)
      const response = `Based on the available agricultural data, here's what I found regarding "${queryText}":\n\n` +
        `From ${relevantDocs.length} relevant document(s), the key insights are:\n` +
        relevantDocs.map((doc, i) => `${i + 1}. ${doc.title}: ${doc.content.substring(0, 150)}...`).join('\n') +
        `\n\nWould you like me to provide more specific information about any of these topics?`;
      
      return response;
    } catch (error) {
      console.error("Response generation error:", error);
      return "I encountered an error while processing your question. Please try again.";
    }
  }

  /**
   * Log query for analytics
   */
  async logQuery(queryText, response, userId, organizationId, responseTime) {
    try {
      await this.supabase
        .from('llm_access.query_history')
        .insert({
          user_id: userId,
          organization_id: organizationId,
          query_text: queryText,
          response_text: response,
          response_time_ms: responseTime
        });
    } catch (error) {
      console.error("Query logging error:", error);
      // Non-critical error, continue
    }
  }

  /**
   * Get query analytics
   */
  async getQueryAnalytics(organizationId = null, days = 30) {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);
      
      let query = this.supabase
        .from('llm_access.query_history')
        .select('*')
        .gte('created_at', startDate.toISOString());
      
      if (organizationId) {
        query = query.eq('organization_id', organizationId);
      }
      
      const { data: queries, error } = await query;
      
      if (error) throw error;
      
      return {
        totalQueries: queries.length,
        averageResponseTime: queries.reduce((acc, q) => acc + (q.response_time_ms || 0), 0) / queries.length,
        queriesPerDay: Math.round(queries.length / days),
        commonTopics: this.extractCommonTopics(queries)
      };
    } catch (error) {
      console.error("Analytics error:", error);
      return null;
    }
  }

  /**
   * Extract common topics from queries
   */
  extractCommonTopics(queries) {
    const wordFreq = {};
    
    queries.forEach(query => {
      const words = query.query_text.toLowerCase()
        .replace(/[^\w\s]/g, '')
        .split(' ')
        .filter(word => word.length > 3);
      
      words.forEach(word => {
        wordFreq[word] = (wordFreq[word] || 0) + 1;
      });
    });
    
    return Object.entries(wordFreq)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([word, count]) => ({ topic: word, frequency: count }));
  }

  /**
   * Health check
   */
  async healthCheck() {
    try {
      const isInitialized = this.initialized;
      const documentsCount = this.documentIndex ? this.documentIndex.documents.length : 0;
      
      // Test database connection
      const { error } = await this.supabase
        .from('llm_access.documents')
        .select('count')
        .limit(1);
      
      const dbConnected = !error;
      
      return {
        status: isInitialized && dbConnected ? 'healthy' : 'degraded',
        initialized: isInitialized,
        documentsLoaded: documentsCount,
        databaseConnected: dbConnected,
        lastIndexUpdate: this.documentIndex ? this.documentIndex.lastUpdated : null
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        error: error.message
      };
    }
  }
}

module.exports = new LlamaIndexService();
