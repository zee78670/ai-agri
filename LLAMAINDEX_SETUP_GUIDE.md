# LlamaIndex Integration Setup Guide

This guide explains how to set up and use the LlamaIndex integration with the `llm_access` schema in your Rhiza AI application.

## Overview

The LlamaIndex service provides advanced document indexing and retrieval capabilities for your agricultural intelligence platform. It integrates with Supabase using a dedicated `llm_access` schema for storing documents, embeddings, and query history.

## Prerequisites

1. **Supabase Database**: Ensure you have a Supabase project set up
2. **pgvector Extension**: Required for vector similarity search
3. **OpenAI API Key**: For generating embeddings (optional, can use alternative embedding services)
4. **Node.js Dependencies**: Already included in package.json

## Setup Steps

### 1. Database Schema Setup

The LlamaIndex service automatically creates the required schema and tables:

```sql
-- Enable pgvector extension (run in Supabase SQL editor)
CREATE EXTENSION IF NOT EXISTS vector;

-- Create llm_access schema
CREATE SCHEMA IF NOT EXISTS llm_access;

-- Tables are created automatically by the service:
-- - llm_access.documents
-- - llm_access.embeddings  
-- - llm_access.query_history
```

### 2. Environment Configuration

Add these variables to your `server/.env` file:

```env
# LlamaIndex Configuration
LLAMAINDEX_ENABLED=true
OPENAI_API_KEY=your_openai_api_key_for_embeddings
EMBEDDING_MODEL=text-embedding-ada-002
LLM_MODEL=gpt-3.5-turbo
MAX_CHUNK_SIZE=500
MAX_DOCUMENTS_PER_QUERY=5
```

### 3. Install Additional Dependencies

If you want to use production-ready embeddings, install these packages:

```bash
cd server
npm install @llamaindex/core @llamaindex/readers openai
```

## API Endpoints

### Initialize Service
```http
POST /api/llamaindex/initialize
Authorization: Bearer <admin_token>
```

### Add Document
```http
POST /api/llamaindex/documents
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Corn Farming Best Practices",
  "content": "Detailed guide on corn farming...",
  "documentType": "agricultural_guide",
  "metadata": {
    "category": "crops",
    "season": "spring"
  }
}
```

### Query Documents
```http
POST /api/llamaindex/query
Authorization: Bearer <token>
Content-Type: application/json

{
  "query": "What are the best practices for corn planting?"
}
```

### Bulk Upload Documents
```http
POST /api/llamaindex/documents/bulk
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "documents": [
    {
      "title": "Document 1",
      "content": "Content 1...",
      "documentType": "guide"
    },
    {
      "title": "Document 2", 
      "content": "Content 2...",
      "documentType": "report"
    }
  ]
}
```

### Get Analytics
```http
GET /api/llamaindex/analytics?days=30
Authorization: Bearer <token>
```

### Health Check
```http
GET /api/llamaindex/health
Authorization: Bearer <token>
```

## Usage Examples

### 1. Initialize the Service (Admin Only)

```javascript
const response = await fetch('/api/llamaindex/initialize', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${adminToken}`,
    'Content-Type': 'application/json'
  }
});
```

### 2. Add Agricultural Knowledge Documents

```javascript
const documents = [
  {
    title: "Corn Yield Optimization",
    content: "Best practices for maximizing corn yield including soil preparation, planting density, fertilization schedules...",
    documentType: "best_practices",
    metadata: { crop: "corn", season: "all" }
  },
  {
    title: "Pest Management Guide",
    content: "Comprehensive guide to identifying and managing common agricultural pests...",
    documentType: "pest_management",
    metadata: { category: "protection" }
  }
];

for (const doc of documents) {
  await fetch('/api/llamaindex/documents', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(doc)
  });
}
```

### 3. Query for Agricultural Insights

```javascript
const queryResponse = await fetch('/api/llamaindex/query', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    query: "How can I improve my corn yield this season?"
  })
});

const result = await queryResponse.json();
console.log(result.data.response);
```

## Integration with Frontend

### Add to Your React Components

```jsx
import React, { useState } from 'react';

function AIAssistant() {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  const handleQuery = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/llamaindex/query', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ query })
      });
      
      const data = await res.json();
      setResponse(data.data.response);
    } catch (error) {
      console.error('Query failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <input 
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Ask about agricultural practices..."
      />
      <button onClick={handleQuery} disabled={loading}>
        {loading ? 'Searching...' : 'Ask AI'}
      </button>
      {response && <div>{response}</div>}
    </div>
  );
}
```

## Troubleshooting Common Issues

### 1. Schema Creation Fails

**Issue**: Tables not created in llm_access schema

**Solution**:
- Check Supabase permissions
- Manually run SQL commands in Supabase SQL editor
- Verify pgvector extension is enabled

### 2. Embedding Generation Fails

**Issue**: Documents added but embeddings not generated

**Solution**:
- Check OpenAI API key configuration
- Verify network connectivity
- Consider using alternative embedding services

### 3. Query Returns No Results

**Issue**: Queries don't find relevant documents

**Solutions**:
- Check if documents were properly indexed
- Verify organization_id filtering
- Test with simpler keyword-based queries first

### 4. Performance Issues

**Issue**: Slow query responses

**Solutions**:
- Implement proper database indexing
- Use vector similarity search instead of keyword search
- Cache frequently accessed documents

## Advanced Configuration

### Custom Embedding Service

To use a different embedding service, modify the `generateEmbedding` method in `llamaindex-service.js`:

```javascript
async generateEmbedding(text) {
  // Example using Hugging Face
  const response = await fetch('https://api-inference.huggingface.co/models/sentence-transformers/all-MiniLM-L6-v2', {
    headers: { Authorization: `Bearer ${process.env.HUGGINGFACE_API_KEY}` },
    method: 'POST',
    body: JSON.stringify({ inputs: text })
  });
  
  return await response.json();
}
```

### Custom Document Chunking

Modify the `splitIntoChunks` method for better chunking:

```javascript
splitIntoChunks(text, maxChunkSize = 500) {
  // Use sentence-based chunking
  const sentences = text.split(/[.!?]+/);
  const chunks = [];
  let currentChunk = '';
  
  for (const sentence of sentences) {
    if (currentChunk.length + sentence.length > maxChunkSize) {
      if (currentChunk) chunks.push(currentChunk.trim());
      currentChunk = sentence;
    } else {
      currentChunk += (currentChunk ? ' ' : '') + sentence;
    }
  }
  
  if (currentChunk) chunks.push(currentChunk.trim());
  return chunks;
}
```

## Integration with BigQuery Data

To populate LlamaIndex with your BigQuery data:

```javascript
// Example: Load data from BigQuery into LlamaIndex
async function syncBigQueryData() {
  // Fetch data from BigQuery
  const bigQueryData = await bigQueryService.getCropYieldForecast();
  
  // Convert to documents
  for (const record of bigQueryData) {
    await llamaIndexService.addDocument(
      `Crop Yield Forecast - ${record.crop_type}`,
      `Forecast for ${record.crop_type}: Expected yield ${record.forecasted_yield} bushels/acre. 
       Confidence: ${record.confidence_level}%. 
       Key factors: ${record.factors.map(f => f.factor).join(', ')}`,
      'forecast_data',
      record.organization_id,
      { source: 'bigquery', crop_type: record.crop_type }
    );
  }
}
```

## Monitoring and Analytics

Monitor your LlamaIndex usage:

```javascript
// Get usage analytics
const analytics = await fetch('/api/llamaindex/analytics?days=30', {
  headers: { 'Authorization': `Bearer ${token}` }
});

const data = await analytics.json();
console.log('Total queries:', data.data.totalQueries);
console.log('Average response time:', data.data.averageResponseTime);
console.log('Common topics:', data.data.commonTopics);
```

## Next Steps

1. **Initialize the service** using the admin endpoint
2. **Add your agricultural knowledge base** using the bulk upload endpoint
3. **Test queries** to ensure proper functionality
4. **Monitor performance** using the analytics endpoint
5. **Customize embedding and chunking** strategies based on your needs

For additional support or questions, refer to the main project documentation or contact the development team.
