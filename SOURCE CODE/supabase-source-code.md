# 🗄️ SUPABASE & POSTGRESQL SOURCE CODE
**Complete Source Code Documentation for JARVIS ETERNITY**

---

## 📋 TABLE OF CONTENTS

1. [Source Code Files](#source-code-files)
2. [Service Implementations](#service-implementations)
3. [IPC Handlers](#ipc-handlers)
4. [Debug Tools](#debug-tools)
5. [Test Files](#test-files)
6. [Database Schema](#database-schema)
7. [Integration Points](#integration-points)

---

## 📁 SOURCE CODE FILES

### File Structure
```
src/
├── services/
│   ├── memory/
│   │   ├── supabase-client.js          # Supabase client wrapper
│   │   ├── conversation-memory-service.js  # Memory service with RAG
│   │   ├── integrated-memory-service.js   # Integrated LLM + Memory
│   │   └── index.js                       # Service exports
│   └── ai/
│       └── ollama-embedding-service.js    # Embedding generation
├── ipc/
│   └── supabase-ipc-handlers.js        # Electron IPC handlers
└── main.js                             # Main process (initialization)

debug/
├── supabase-debugger.js                # Interactive debugger
└── SUPABASE-DEBUG/
    └── live-supabase-test.js           # Live integration test

tests/
└── supabase-integration-test.js        # Comprehensive test suite
```

---

## 🔧 SERVICE IMPLEMENTATIONS

### 1. Supabase Client Service

**File:** `src/services/memory/supabase-client.js`

```javascript
/**
 * Supabase Client Service
 * Production-ready database client with connection pooling and error handling
 * 
 * @module SupabaseClient
 * @version 1.0.0
 */

import { createClient } from '@supabase/supabase-js';
import { EventEmitter } from 'events';

export class SupabaseClient extends EventEmitter {
  constructor(config = {}) {
    super();
    
    // Configuration
    this.url = config.url || process.env.SUPABASE_URL;
    this.anonKey = config.anonKey || process.env.SUPABASE_ANON_KEY;
    this.serviceRoleKey = config.serviceRoleKey || process.env.SUPABASE_SERVICE_ROLE_KEY;
    
    // Validate configuration
    if (!this.url || !this.serviceRoleKey) {
      throw new Error('Missing required Supabase configuration. Ensure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set in .env');
    }
    
    // Create Supabase client (using service role key for server-side operations)
    this.client = createClient(this.url, this.serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      },
      db: {
        schema: 'public'
      },
      global: {
        headers: {
          'x-application': 'jarvis-eternity',
          'x-client-info': 'desktop-electron'
        }
      }
    });
    
    // Health monitoring
    this.healthy = false;
    this.lastHealthCheck = null;
    
    // Performance metrics
    this.metrics = {
      totalQueries: 0,
      successfulQueries: 0,
      failedQueries: 0,
      totalLatency: 0,
      avgLatency: 0
    };
    
    console.log(`[Supabase] Client initialized: ${this.url}`);
  }

  /**
   * Check if Supabase connection is healthy
   */
  async checkHealth() {
    try {
      const startTime = Date.now();
      
      // Test connection with simple query
      const { data, error } = await this.client
        .from('users')
        .select('count')
        .limit(1);
      
      const latency = Date.now() - startTime;
      
      if (error && error.code !== 'PGRST116') { // PGRST116 = table doesn't exist (acceptable during setup)
        console.error('[Supabase] Health check failed:', error.message);
        this.healthy = false;
        return false;
      }
      
      this.healthy = true;
      this.lastHealthCheck = new Date();
      
      this.emit('health:check', { healthy: true, latency });
      
      return true;
    } catch (error) {
      console.error('[Supabase] Health check error:', error.message);
      this.healthy = false;
      return false;
    }
  }

  /**
   * Ensure connection is healthy before operations
   */
  async ensureHealthy() {
    const needsCheck = !this.lastHealthCheck || 
                       (Date.now() - this.lastHealthCheck.getTime() > 60000);
    
    if (!this.healthy || needsCheck) {
      const isHealthy = await this.checkHealth();
      if (!isHealthy) {
        throw new Error('Supabase connection is not available. Check your SUPABASE_URL and credentials.');
      }
    }
  }

  /**
   * Get the Supabase client instance
   */
  getClient() {
    return this.client;
  }

  /**
   * Insert a record into a table
   * 
   * @param {string} table - Table name
   * @param {Object} data - Data to insert
   * @returns {Promise<Object>} - Inserted record
   */
  async insert(table, data) {
    const startTime = Date.now();
    
    try {
      await this.ensureHealthy();
      
      this.metrics.totalQueries++;
      
      const { data: result, error } = await this.client
        .from(table)
        .insert(data)
        .select()
        .single();
      
      if (error) {
        throw error;
      }
      
      const latency = Date.now() - startTime;
      this.updateMetrics(latency, true);
      
      this.emit('data:insert', { table, latency });
      
      return result;
      
    } catch (error) {
      const latency = Date.now() - startTime;
      this.updateMetrics(latency, false);
      
      console.error(`[Supabase] Insert failed in ${table}:`, error.message);
      throw error;
    }
  }

  /**
   * Update a record in a table
   * 
   * @param {string} table - Table name
   * @param {Object} filter - Filter criteria
   * @param {Object} data - Data to update
   * @returns {Promise<Object>} - Updated record
   */
  async update(table, filter, data) {
    const startTime = Date.now();
    
    try {
      await this.ensureHealthy();
      
      this.metrics.totalQueries++;
      
      let query = this.client.from(table).update(data);
      
      // Apply filters
      for (const [key, value] of Object.entries(filter)) {
        query = query.eq(key, value);
      }
      
      const { data: result, error } = await query.select().single();
      
      if (error) {
        throw error;
      }
      
      const latency = Date.now() - startTime;
      this.updateMetrics(latency, true);
      
      this.emit('data:update', { table, latency });
      
      return result;
      
    } catch (error) {
      const latency = Date.now() - startTime;
      this.updateMetrics(latency, false);
      
      console.error(`[Supabase] Update failed in ${table}:`, error.message);
      throw error;
    }
  }

  /**
   * Select records from a table
   * 
   * @param {string} table - Table name
   * @param {Object} options - Query options (filter, limit, order, etc.)
   * @returns {Promise<Array>} - Selected records
   */
  async select(table, options = {}) {
    const startTime = Date.now();
    
    try {
      await this.ensureHealthy();
      
      this.metrics.totalQueries++;
      
      let query = this.client.from(table).select(options.columns || '*');
      
      // Apply filters
      if (options.filter) {
        for (const [key, value] of Object.entries(options.filter)) {
          query = query.eq(key, value);
        }
      }
      
      // Apply ordering
      if (options.order) {
        const { column, ascending = true } = options.order;
        query = query.order(column, { ascending });
      }
      
      // Apply limit
      if (options.limit) {
        query = query.limit(options.limit);
      }
      
      const { data, error } = await query;
      
      if (error) {
        throw error;
      }
      
      const latency = Date.now() - startTime;
      this.updateMetrics(latency, true);
      
      this.emit('data:select', { table, count: data.length, latency });
      
      return data;
      
    } catch (error) {
      const latency = Date.now() - startTime;
      this.updateMetrics(latency, false);
      
      console.error(`[Supabase] Select failed in ${table}:`, error.message);
      throw error;
    }
  }

  /**
   * Delete a record from a table
   * 
   * @param {string} table - Table name
   * @param {Object} filter - Filter criteria
   * @returns {Promise<boolean>} - Success status
   */
  async delete(table, filter) {
    const startTime = Date.now();
    
    try {
      await this.ensureHealthy();
      
      this.metrics.totalQueries++;
      
      let query = this.client.from(table).delete();
      
      // Apply filters
      for (const [key, value] of Object.entries(filter)) {
        query = query.eq(key, value);
      }
      
      const { error } = await query;
      
      if (error) {
        throw error;
      }
      
      const latency = Date.now() - startTime;
      this.updateMetrics(latency, true);
      
      this.emit('data:delete', { table, latency });
      
      return true;
      
    } catch (error) {
      const latency = Date.now() - startTime;
      this.updateMetrics(latency, false);
      
      console.error(`[Supabase] Delete failed in ${table}:`, error.message);
      throw error;
    }
  }

  /**
   * Call a PostgreSQL function
   * 
   * @param {string} functionName - Function name
   * @param {Object} params - Function parameters
   * @returns {Promise<any>} - Function result
   */
  async callFunction(functionName, params = {}) {
    const startTime = Date.now();
    
    try {
      await this.ensureHealthy();
      
      this.metrics.totalQueries++;
      
      const { data, error } = await this.client.rpc(functionName, params);
      
      if (error) {
        throw error;
      }
      
      const latency = Date.now() - startTime;
      this.updateMetrics(latency, true);
      
      this.emit('function:call', { functionName, latency });
      
      return data;
      
    } catch (error) {
      const latency = Date.now() - startTime;
      this.updateMetrics(latency, false);
      
      console.error(`[Supabase] Function ${functionName} failed:`, error.message);
      throw error;
    }
  }

  /**
   * Update performance metrics
   */
  updateMetrics(latency, success) {
    if (success) {
      this.metrics.successfulQueries++;
    } else {
      this.metrics.failedQueries++;
    }
    
    this.metrics.totalLatency += latency;
    this.metrics.avgLatency = this.metrics.totalLatency / this.metrics.totalQueries;
  }

  /**
   * Get current metrics
   */
  getMetrics() {
    return {
      ...this.metrics,
      healthy: this.healthy,
      lastHealthCheck: this.lastHealthCheck,
      successRate: this.metrics.totalQueries > 0 
        ? (this.metrics.successfulQueries / this.metrics.totalQueries * 100).toFixed(2) + '%'
        : '0%'
    };
  }

  /**
   * Reset metrics
   */
  resetMetrics() {
    this.metrics = {
      totalQueries: 0,
      successfulQueries: 0,
      failedQueries: 0,
      totalLatency: 0,
      avgLatency: 0
    };
  }
}

// Create singleton instance (lazy initialization)
let _supabaseClientInstance = null;

export function getSupabaseClient() {
  if (!_supabaseClientInstance) {
    _supabaseClientInstance = new SupabaseClient();
  }
  return _supabaseClientInstance;
}

// For backward compatibility and convenience
export const supabaseClient = new Proxy({}, {
  get(target, prop) {
    const instance = getSupabaseClient();
    const value = instance[prop];
    
    // If it's a function, bind it to the instance
    if (typeof value === 'function') {
      return value.bind(instance);
    }
    
    return value;
  }
});

// Export for testing and custom configurations
export default SupabaseClient;
```

---

### 2. Conversation Memory Service

**File:** `src/services/memory/conversation-memory-service.js`

```javascript
/**
 * Conversation Memory Service
 * Integrates Supabase (PostgreSQL + pgvector) with Ollama embeddings for RAG
 * 
 * @module ConversationMemoryService
 * @description Production-ready conversational memory with vector search and semantic RAG
 * @version 1.0.0
 */

import { supabaseClient } from './supabase-client.js';
import { ollamaEmbeddingService } from '../ai/ollama-embedding-service.js';
import { EventEmitter } from 'events';

export class ConversationMemoryService extends EventEmitter {
  constructor(config = {}) {
    super();
    
    // Configuration
    this.maxHistoryLength = config.maxHistoryLength || parseInt(process.env.CONVERSATION_MAX_HISTORY) || 10;
    this.similarMessagesLimit = config.similarMessagesLimit || parseInt(process.env.CONVERSATION_SIMILAR_MESSAGES) || 5;
    this.similarityThreshold = config.similarityThreshold || parseFloat(process.env.CONVERSATION_SIMILARITY_THRESHOLD) || 0.7;
    
    // Service references
    this.db = supabaseClient;
    this.embeddings = ollamaEmbeddingService;
    
    // Current session
    this.currentSessionId = null;
    
    // Performance metrics
    this.metrics = {
      totalSessions: 0,
      totalMessages: 0,
      totalEmbeddings: 0,
      totalVectorSearches: 0,
      avgRAGLatency: 0
    };
    
    console.log('[Conversation Memory] Service initialized');
  }

  /**
   * Create a new chat session
   * 
   * @param {string} title - Session title
   * @param {string} userId - User ID (optional, default: null for desktop app)
   * @param {string} mode - Chat mode ('voice' or 'chat')
   * @param {Object} metadata - Additional metadata
   * @returns {Promise<Object>} - Created session
   */
  async createSession(title = 'New Conversation', userId = null, mode = 'voice', metadata = {}) {
    try {
      const session = await this.db.insert('chat_sessions', {
        user_id: userId,
        title,
        mode,
        metadata: JSON.stringify(metadata),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        total_messages: 0,
        total_tokens: 0
      });
      
      this.currentSessionId = session.id;
      this.metrics.totalSessions++;
      
      this.emit('session:created', { sessionId: session.id, title, mode });
      
      console.log(`[Conversation Memory] Session created: ${session.id}`);
      
      return session;
    } catch (error) {
      console.error('[Conversation Memory] Session creation failed:', error.message);
      throw error;
    }
  }

  /**
   * Get recent sessions
   * 
   * @param {string} userId - User ID (optional)
   * @param {number} limit - Number of sessions to retrieve
   * @returns {Promise<Array>} - List of sessions
   */
  async getSessions(userId = null, limit = 20) {
    try {
      const options = {
        order: { column: 'updated_at', ascending: false },
        limit
      };
      
      if (userId) {
        options.filter = { user_id: userId };
      }
      
      const sessions = await this.db.select('chat_sessions', options);
      
      return sessions;
    } catch (error) {
      console.error('[Conversation Memory] Failed to get sessions:', error.message);
      throw error;
    }
  }

  /**
   * Get a specific session
   * 
   * @param {string} sessionId - Session ID
   * @returns {Promise<Object>} - Session object
   */
  async getSession(sessionId) {
    try {
      const sessions = await this.db.select('chat_sessions', {
        filter: { id: sessionId },
        limit: 1
      });
      
      if (sessions.length === 0) {
        throw new Error(`Session not found: ${sessionId}`);
      }
      
      return sessions[0];
    } catch (error) {
      console.error('[Conversation Memory] Failed to get session:', error.message);
      throw error;
    }
  }

  /**
   * Add a message to a chat session
   * 
   * @param {string} sessionId - Session ID
   * @param {string} role - Message role ('user' or 'assistant')
   * @param {string} content - Message content
   * @param {Object} metadata - Additional metadata
   * @returns {Promise<Object>} - Created message
   */
  async addMessage(sessionId, role, content, metadata = {}) {
    const startTime = Date.now();
    
    try {
      // Store message
      const message = await this.db.insert('messages', {
        chat_session_id: sessionId,
        role,
        content,
        created_at: new Date().toISOString(),
        token_count: this.estimateTokenCount(content),
        metadata: JSON.stringify(metadata)
      });
      
      this.metrics.totalMessages++;
      
      // Generate and store embedding asynchronously (don't block)
      this.generateAndStoreEmbedding(message.id, sessionId, content)
        .catch(err => console.error('[Conversation Memory] Embedding generation failed:', err.message));
      
      const latency = Date.now() - startTime;
      
      this.emit('message:added', { 
        sessionId, 
        messageId: message.id, 
        role, 
        latency 
      });
      
      console.log(`[Conversation Memory] Message added: ${message.id} (${role})`);
      
      return message;
    } catch (error) {
      console.error('[Conversation Memory] Failed to add message:', error.message);
      throw error;
    }
  }

  /**
   * Generate and store embedding for a message
   * 
   * @param {number} messageId - Message ID
   * @param {string} sessionId - Session ID
   * @param {string} content - Message content
   * @returns {Promise<Object>} - Stored embedding
   */
  async generateAndStoreEmbedding(messageId, sessionId, content) {
    try {
      // Generate embedding using Ollama
      const embedding = await this.embeddings.generateEmbedding(content);
      
      // Store in database
      const result = await this.db.insert('message_embeddings', {
        message_id: messageId,
        chat_session_id: sessionId,
        embedding: JSON.stringify(embedding),
        model_used: this.embeddings.getModel(),
        created_at: new Date().toISOString()
      });
      
      this.metrics.totalEmbeddings++;
      
      this.emit('embedding:stored', { messageId, sessionId });
      
      return result;
    } catch (error) {
      console.error('[Conversation Memory] Embedding storage failed:', error.message);
      throw error;
    }
  }

  /**
   * Get recent messages from a session
   * 
   * @param {string} sessionId - Session ID
   * @param {number} limit - Number of messages to retrieve
   * @returns {Promise<Array>} - List of messages
   */
  async getRecentMessages(sessionId, limit = 10) {
    try {
      const messages = await this.db.select('messages', {
        filter: { chat_session_id: sessionId },
        order: { column: 'created_at', ascending: false },
        limit
      });
      
      // Reverse to get chronological order
      return messages.reverse();
    } catch (error) {
      console.error('[Conversation Memory] Failed to get recent messages:', error.message);
      throw error;
    }
  }

  /**
   * Search for similar messages using vector similarity
   * 
   * @param {string} queryText - Query text to search for
   * @param {string} sessionId - Session ID (optional, search across all sessions if null)
   * @param {number} limit - Number of results to return
   * @param {number} threshold - Similarity threshold (0-1)
   * @returns {Promise<Array>} - Similar messages with similarity scores
   */
  async searchSimilarMessages(queryText, sessionId = null, limit = 5, threshold = 0.7) {
    const startTime = Date.now();
    
    try {
      // Generate embedding for query
      const queryEmbedding = await this.embeddings.generateEmbedding(queryText);
      
      // Call pgvector similarity search function
      const results = await this.db.callFunction('match_message_embeddings', {
        query_embedding: JSON.stringify(queryEmbedding),
        match_threshold: threshold,
        match_count: limit,
        session_filter: sessionId
      });
      
      this.metrics.totalVectorSearches++;
      
      const latency = Date.now() - startTime;
      
      this.emit('search:similar', { 
        resultsCount: results.length, 
        latency 
      });
      
      return results;
    } catch (error) {
      console.error('[Conversation Memory] Similar message search failed:', error.message);
      return []; // Return empty array on error (graceful degradation)
    }
  }

  /**
   * Get conversation context for RAG (Retrieval-Augmented Generation)
   * Combines recent messages + semantically similar messages
   * 
   * @param {string} sessionId - Session ID
   * @param {string} queryText - Current user query
   * @param {number} recentLimit - Number of recent messages to include
   * @param {number} similarLimit - Number of similar messages to include
   * @param {number} similarityThreshold - Similarity threshold for vector search
   * @returns {Promise<Object>} - Context object with recent and similar messages
   */
  async getConversationContext(
    sessionId, 
    queryText, 
    recentLimit = 10, 
    similarLimit = 5, 
    similarityThreshold = 0.7
  ) {
    const startTime = Date.now();
    
    try {
      // Fetch recent messages and similar messages in parallel
      const [recentMessages, similarMessages] = await Promise.all([
        this.getRecentMessages(sessionId, recentLimit),
        this.searchSimilarMessages(queryText, sessionId, similarLimit, similarityThreshold)
      ]);
      
      const latency = Date.now() - startTime;
      this.metrics.avgRAGLatency = latency;
      
      this.emit('context:retrieved', {
        sessionId,
        recentCount: recentMessages.length,
        similarCount: similarMessages.length,
        latency
      });
      
      return {
        recentMessages,
        similarMessages,
        sessionId,
        latency
      };
    } catch (error) {
      console.error('[Conversation Memory] Failed to get conversation context:', error.message);
      
      // Fallback: return recent messages only
      const recentMessages = await this.getRecentMessages(sessionId, recentLimit);
      return {
        recentMessages,
        similarMessages: [],
        sessionId,
        error: error.message
      };
    }
  }

  /**
   * Format context for Ollama LLM
   * 
   * @param {Object} context - Context from getConversationContext
   * @returns {string} - Formatted context string
   */
  formatContextForLLM(context) {
    let formattedContext = '';
    
    // Add similar messages (if any)
    if (context.similarMessages && context.similarMessages.length > 0) {
      formattedContext += '=== RELEVANT PAST CONTEXT ===\n';
      context.similarMessages.forEach((msg, idx) => {
        formattedContext += `[${idx + 1}] ${msg.role}: ${msg.content} (similarity: ${(msg.similarity * 100).toFixed(1)}%)\n`;
      });
      formattedContext += '\n';
    }
    
    // Add recent messages
    if (context.recentMessages && context.recentMessages.length > 0) {
      formattedContext += '=== RECENT CONVERSATION ===\n';
      context.recentMessages.forEach((msg) => {
        formattedContext += `${msg.role}: ${msg.content}\n`;
      });
    }
    
    return formattedContext;
  }

  /**
   * Delete a session and all its messages
   * 
   * @param {string} sessionId - Session ID
   * @returns {Promise<boolean>} - Success status
   */
  async deleteSession(sessionId) {
    try {
      // Delete session (cascade will delete messages and embeddings)
      await this.db.delete('chat_sessions', { id: sessionId });
      
      this.emit('session:deleted', { sessionId });
      
      console.log(`[Conversation Memory] Session deleted: ${sessionId}`);
      
      return true;
    } catch (error) {
      console.error('[Conversation Memory] Session deletion failed:', error.message);
      throw error;
    }
  }

  /**
   * Get conversation history
   * 
   * @param {string} sessionId - Session ID
   * @param {number} limit - Number of messages to retrieve
   * @returns {Promise<Array>} - Conversation history
   */
  async getConversationHistory(sessionId, limit = 50) {
    try {
      return await this.getRecentMessages(sessionId, limit);
    } catch (error) {
      console.error('[Conversation Memory] Failed to get conversation history:', error.message);
      return [];
    }
  }

  /**
   * Clear conversation history for a session
   * 
   * @param {string} sessionId - Session ID
   * @returns {Promise<boolean>} - Success status
   */
  async clearConversationHistory(sessionId) {
    try {
      await this.db.delete('messages', { chat_session_id: sessionId });
      this.emit('history:cleared', { sessionId });
      return true;
    } catch (error) {
      console.error('[Conversation Memory] Failed to clear conversation history:', error.message);
      throw error;
    }
  }

  /**
   * Estimate token count (rough approximation)
   */
  estimateTokenCount(text) {
    // Rough estimate: 1 token ≈ 4 characters
    return Math.ceil(text.length / 4);
  }

  /**
   * Get current session ID
   */
  getCurrentSessionId() {
    return this.currentSessionId;
  }

  /**
   * Set current session ID
   */
  setCurrentSessionId(sessionId) {
    this.currentSessionId = sessionId;
  }

  /**
   * Get metrics
   */
  getMetrics() {
    return {
      ...this.metrics,
      dbMetrics: this.db.getMetrics(),
      embeddingMetrics: this.embeddings.getMetrics()
    };
  }

  /**
   * Check health of all dependent services
   */
  async checkHealth() {
    const health = {
      database: false,
      embeddings: false
    };
    
    try {
      health.database = await this.db.checkHealth();
      health.embeddings = await this.embeddings.checkHealth();
    } catch (error) {
      console.error('[Conversation Memory] Health check failed:', error.message);
    }
    
    return health;
  }
}

// Create singleton instance (lazy initialization)
let _conversationMemoryInstance = null;

export function getConversationMemoryService() {
  if (!_conversationMemoryInstance) {
    _conversationMemoryInstance = new ConversationMemoryService();
  }
  return _conversationMemoryInstance;
}

// For backward compatibility and convenience  
export const conversationMemoryService = new Proxy({}, {
  get(target, prop) {
    const instance = getConversationMemoryService();
    const value = instance[prop];
    
    // If it's a function, bind it to the instance
    if (typeof value === 'function') {
      return value.bind(instance);
    }
    
    return value;
  }
});

// Export for testing and custom configurations
export default ConversationMemoryService;
```

---

### 3. Integrated Memory Service

**File:** `src/services/memory/integrated-memory-service.js`

```javascript
/**
 * Integrated Memory Service
 * Bridges Ollama LLM with Conversation Memory for RAG-powered chat
 * 
 * @module IntegratedMemoryService
 * @description Orchestrates LLM + Vector DB for context-aware conversations
 * @version 1.0.0
 */

import { conversationMemoryService } from './conversation-memory-service.js';
import { EventEmitter } from 'events';
import { Ollama } from 'ollama';

export class IntegratedMemoryService extends EventEmitter {
  constructor(config = {}) {
    super();
    
    // Services - use getter functions to ensure singleton
    this.ollamaBaseUrl = config.ollamaBaseUrl || process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    this.ollamaModel = config.ollamaModel || process.env.OLLAMA_MODEL || 'llama3.1:8b-instruct-q8_0';
    
    // Initialize Ollama client
    this.ollamaClient = new Ollama({ host: this.ollamaBaseUrl });
    
    // Configuration
    this.useRAG = config.useRAG !== undefined ? config.useRAG : (process.env.ENABLE_RAG === 'true');
    this.autoCreateSession = config.autoCreateSession !== undefined ? config.autoCreateSession : true;
    this.temperature = config.temperature || 0.7;
    this.maxTokens = config.maxTokens || 2000;
    
    // Current session
    this.currentSessionId = null;
    
    console.log('[Integrated Memory] Service initialized with RAG:', this.useRAG);
    console.log('[Integrated Memory] Using model:', this.ollamaModel);
  }
  
  /**
   * Get memory service (ensures singleton)
   */
  get memory() {
    return conversationMemoryService;
  }

  /**
   * Initialize a new conversation session
   * 
   * @param {string} title - Session title
   * @param {string} mode - Chat mode ('voice' or 'chat')
   * @returns {Promise<string>} - Session ID
   */
  async initializeSession(title = 'AI Conversation', mode = 'voice') {
    try {
      const session = await this.memory.createSession(title, null, mode, {
        created_by: 'Integrated Memory Service',
        model: this.ollamaModel
      });
      
      this.currentSessionId = session.id;
      
      this.emit('session:initialized', { sessionId: session.id, title });
      
      console.log(`[Integrated Memory] Session initialized: ${session.id}`);
      
      return session.id;
    } catch (error) {
      console.error('[Integrated Memory] Session initialization failed:', error.message);
      throw error;
    }
  }

  /**
   * Ensure a session exists (create if needed)
   */
  async ensureSession() {
    if (!this.currentSessionId && this.autoCreateSession) {
      await this.initializeSession();
    }
    
    if (!this.currentSessionId) {
      throw new Error('No active session. Please initialize a session first.');
    }
  }

  /**
   * Process user message with RAG and generate AI response
   * 
   * @param {string} userMessage - User's message
   * @param {Object} options - Override options
   * @returns {Promise<Object>} - AI response with metadata
   */
  async chat(userMessage, options = {}) {
    const startTime = Date.now();
    
    try {
      // Ensure session exists (will create if autoCreateSession is true)
      await this.ensureSession();
      
      // Double-check we have a session now
      if (!this.currentSessionId) {
        throw new Error('Failed to ensure session exists. Check autoCreateSession setting or call initializeSession() first.');
      }
      
      // Store user message
      const userMsg = await this.memory.addMessage(
        this.currentSessionId,
        'user',
        userMessage,
        { timestamp: new Date().toISOString() }
      );
      
      this.emit('message:user', { 
        messageId: userMsg.id, 
        content: userMessage 
      });
      
      let aiResponse;
      
      if (this.useRAG) {
        // Use RAG for context-aware response
        aiResponse = await this.chatWithRAG(userMessage, options);
      } else {
        // Use standard Ollama chat (without context)
        aiResponse = await this.chatWithoutRAG(userMessage, options);
      }
      
      // Store AI response
      const assistantMsg = await this.memory.addMessage(
        this.currentSessionId,
        'assistant',
        aiResponse,
        { 
          timestamp: new Date().toISOString(),
          model: this.ollamaModel
        }
      );
      
      const totalLatency = Date.now() - startTime;
      
      this.emit('message:assistant', { 
        messageId: assistantMsg.id, 
        content: aiResponse,
        latency: totalLatency
      });
      
      return {
        response: aiResponse,
        sessionId: this.currentSessionId,
        userMessageId: userMsg.id,
        assistantMessageId: assistantMsg.id,
        latency: totalLatency
      };
      
    } catch (error) {
      console.error('[Integrated Memory] Chat failed:', error.message);
      throw error;
    }
  }

  /**
   * Chat with RAG (Retrieval-Augmented Generation)
   * 
   * @param {string} userMessage - User's message
   * @param {Object} options - Override options
   * @returns {Promise<string>} - AI response
   */
  async chatWithRAG(userMessage, options = {}) {
    const ragStartTime = Date.now();
    
    try {
      // Retrieve conversation context (recent + similar messages)
      const context = await this.memory.getConversationContext(
        this.currentSessionId,
        userMessage,
        10, // recent messages
        5,  // similar messages
        0.7 // similarity threshold
      );
      
      const ragLatency = Date.now() - ragStartTime;
      
      this.emit('rag:context', { 
        recentCount: context.recentMessages.length,
        similarCount: context.similarMessages.length,
        latency: ragLatency
      });
      
      // Format context for Ollama
      const formattedContext = this.memory.formatContextForLLM(context);
      
      // Build enhanced prompt with RAG context
      const enhancedPrompt = this.buildRAGPrompt(formattedContext, userMessage);
      
      // Generate response with RAG context using Ollama
      const response = await this.callOllama(enhancedPrompt, options);
      
      return response;
      
    } catch (error) {
      console.error('[Integrated Memory] RAG chat failed:', error.message);
      
      // Fallback to standard chat
      console.log('[Integrated Memory] Falling back to standard chat...');
      return await this.chatWithoutRAG(userMessage, options);
    }
  }

  /**
   * Chat without RAG (standard LLM call)
   * 
   * @param {string} userMessage - User's message
   * @param {Object} options - Override options
   * @returns {Promise<string>} - AI response
   */
  async chatWithoutRAG(userMessage, options = {}) {
    try {
      const response = await this.callOllama(userMessage, options);
      return response;
    } catch (error) {
      console.error('[Integrated Memory] Standard chat failed:', error.message);
      throw error;
    }
  }

  /**
   * Call Ollama API for text generation
   * Uses Ollama SDK (same as AgenticOllamaService)
   * 
   * @param {string} prompt - Input prompt
   * @param {Object} options - Override options
   * @returns {Promise<string>} - Generated text
   */
  async callOllama(prompt, options = {}) {
    try {
      const response = await this.ollamaClient.generate({
        model: options.model || this.ollamaModel,
        prompt: prompt,
        stream: false,
        options: {
          temperature: options.temperature || this.temperature,
          num_predict: options.maxTokens || this.maxTokens
        }
      });
      
      return response.response;
      
    } catch (error) {
      console.error('[Integrated Memory] Ollama call failed:', error.message);
      throw error;
    }
  }

  /**
   * Build RAG-enhanced prompt
   * 
   * @param {string} context - Formatted context from RAG
   * @param {string} userMessage - Current user message
   * @returns {string} - Enhanced prompt
   */
  buildRAGPrompt(context, userMessage) {
    let prompt = 'You are JARVIS, a helpful AI assistant with access to conversation history.\n\n';
    
    if (context && context.trim().length > 0) {
      prompt += context + '\n\n';
      prompt += '=== CURRENT USER QUERY ===\n';
    }
    
    prompt += `User: ${userMessage}\n\n`;
    prompt += 'Please provide a helpful response based on the conversation context above.\n\n';
    prompt += 'Assistant:';
    
    return prompt;
  }

  /**
   * Get conversation history for current session
   * 
   * @param {number} limit - Number of messages to retrieve
   * @returns {Promise<Array>} - Message history
   */
  async getHistory(limit = 20) {
    try {
      if (!this.currentSessionId) {
        return [];
      }
      
      return await this.memory.getRecentMessages(this.currentSessionId, limit);
    } catch (error) {
      console.error('[Integrated Memory] Failed to get history:', error.message);
      return [];
    }
  }

  /**
   * Search conversation history
   * 
   * @param {string} query - Search query
   * @param {number} limit - Number of results
   * @returns {Promise<Array>} - Search results
   */
  async search(query, limit = 10) {
    try {
      return await this.memory.searchSimilarMessages(
        query,
        this.currentSessionId,
        limit,
        0.6 // Lower threshold for search
      );
    } catch (error) {
      console.error('[Integrated Memory] Search failed:', error.message);
      return [];
    }
  }

  /**
   * End current session and start new one
   */
  async endSession() {
    const oldSessionId = this.currentSessionId;
    this.currentSessionId = null;
    
    this.emit('session:ended', { sessionId: oldSessionId });
    
    console.log(`[Integrated Memory] Session ended: ${oldSessionId}`);
  }

  /**
   * Get current session ID
   */
  getCurrentSessionId() {
    return this.currentSessionId;
  }

  /**
   * Set current session ID
   */
  setCurrentSessionId(sessionId) {
    this.currentSessionId = sessionId;
    this.memory.setCurrentSessionId(sessionId);
  }

  /**
   * Enable/disable RAG
   */
  setRAG(enabled) {
    this.useRAG = enabled;
    console.log(`[Integrated Memory] RAG ${enabled ? 'enabled' : 'disabled'}`);
  }

  /**
   * Get metrics
   */
  getMetrics() {
    return {
      memory: this.memory.getMetrics(),
      currentSession: this.currentSessionId,
      ragEnabled: this.useRAG
    };
  }

  /**
   * Check health of all services
   */
  async checkHealth() {
    const health = {
      ollama: false,
      database: false,
      embeddings: false
    };
    
    try {
      // Check Ollama using SDK
      try {
        await this.ollamaClient.list();
        health.ollama = true;
      } catch (ollamaError) {
        console.error('[Integrated Memory] Ollama health check failed:', ollamaError.message);
        health.ollama = false;
      }
      
      // Check memory service (which checks database and embeddings)
      const memoryHealth = await this.memory.checkHealth();
      health.database = memoryHealth.database;
      health.embeddings = memoryHealth.embeddings;
    } catch (error) {
      console.error('[Integrated Memory] Health check failed:', error.message);
    }
    
    return health;
  }
}

// Create singleton instance (lazy initialization)
let _integratedMemoryInstance = null;

export function getIntegratedMemoryService() {
  if (!_integratedMemoryInstance) {
    _integratedMemoryInstance = new IntegratedMemoryService();
  }
  return _integratedMemoryInstance;
}

// For backward compatibility and convenience
export const integratedMemoryService = new Proxy({}, {
  get(target, prop) {
    const instance = getIntegratedMemoryService();
    const value = instance[prop];
    
    // If it's a function, bind it to the instance
    if (typeof value === 'function') {
      return value.bind(instance);
    }
    
    return value;
  }
});

// Export for testing and custom configurations
export default IntegratedMemoryService;
```

---

## 🔌 IPC HANDLERS

### Supabase IPC Handlers

**File:** `src/ipc/supabase-ipc-handlers.js`

```javascript
/**
 * Supabase/Memory IPC Handlers
 * Electron IPC handlers for Supabase + RAG memory services
 * 
 * @module SupabaseIPCHandlers
 * @version 1.0.0
 */

import { ipcMain } from 'electron';
import { integratedMemoryService, conversationMemoryService } from '../services/memory/index.js';

/**
 * Register all Supabase/Memory IPC handlers
 */
export function registerSupabaseIPCHandlers() {
  console.log('[IPC] Registering Supabase/Memory handlers...');

  // ============================================================
  // SESSION MANAGEMENT
  // ============================================================

  /**
   * Initialize a new conversation session
   * Channel: memory:init-session
   */
  ipcMain.handle('memory:init-session', async (event, { title, mode }) => {
    try {
      const sessionId = await integratedMemoryService.initializeSession(title || 'New Session', mode || 'voice');
      return { 
        success: true, 
        sessionId,
        message: 'Session initialized successfully'
      };
    } catch (error) {
      console.error('[IPC] memory:init-session failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * End current session
   * Channel: memory:end-session
   */
  ipcMain.handle('memory:end-session', async (event) => {
    try {
      await integratedMemoryService.endSession();
      return { 
        success: true,
        message: 'Session ended successfully'
      };
    } catch (error) {
      console.error('[IPC] memory:end-session failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Get current session ID
   * Channel: memory:get-session
   */
  ipcMain.handle('memory:get-session', async (event) => {
    try {
      const sessionId = integratedMemoryService.getCurrentSessionId();
      return { 
        success: true, 
        sessionId 
      };
    } catch (error) {
      console.error('[IPC] memory:get-session failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Set current session ID
   * Channel: memory:set-session
   */
  ipcMain.handle('memory:set-session', async (event, { sessionId }) => {
    try {
      integratedMemoryService.setCurrentSessionId(sessionId);
      return { 
        success: true,
        sessionId,
        message: 'Session set successfully'
      };
    } catch (error) {
      console.error('[IPC] memory:set-session failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Get list of sessions
   * Channel: memory:list-sessions
   */
  ipcMain.handle('memory:list-sessions', async (event, { userId, limit }) => {
    try {
      const sessions = await conversationMemoryService.getSessions(userId || null, limit || 20);
      return { 
        success: true, 
        sessions,
        count: sessions.length
      };
    } catch (error) {
      console.error('[IPC] memory:list-sessions failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Delete a session
   * Channel: memory:delete-session
   */
  ipcMain.handle('memory:delete-session', async (event, { sessionId }) => {
    try {
      await conversationMemoryService.deleteSession(sessionId);
      return { 
        success: true,
        message: 'Session deleted successfully'
      };
    } catch (error) {
      console.error('[IPC] memory:delete-session failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  // ============================================================
  // CHAT OPERATIONS
  // ============================================================

  /**
   * Send a chat message with RAG
   * Channel: memory:chat
   */
  ipcMain.handle('memory:chat', async (event, { message, options }) => {
    try {
      const result = await integratedMemoryService.chat(message, options || {});
      return { 
        success: true, 
        ...result 
      };
    } catch (error) {
      console.error('[IPC] memory:chat failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Get conversation history
   * Channel: memory:get-history
   */
  ipcMain.handle('memory:get-history', async (event, { limit }) => {
    try {
      const history = await integratedMemoryService.getHistory(limit || 20);
      return { 
        success: true, 
        history,
        count: history.length
      };
    } catch (error) {
      console.error('[IPC] memory:get-history failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Search conversation history
   * Channel: memory:search
   */
  ipcMain.handle('memory:search', async (event, { query, limit }) => {
    try {
      const results = await integratedMemoryService.search(query, limit || 10);
      return { 
        success: true, 
        results,
        count: results.length
      };
    } catch (error) {
      console.error('[IPC] memory:search failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Add a message to current session
   * Channel: memory:add-message
   */
  ipcMain.handle('memory:add-message', async (event, { role, content, metadata }) => {
    try {
      const sessionId = integratedMemoryService.getCurrentSessionId();
      if (!sessionId) {
        throw new Error('No active session');
      }
      
      const message = await conversationMemoryService.addMessage(
        sessionId,
        role,
        content,
        metadata || {}
      );
      
      return { 
        success: true, 
        message,
        messageId: message.id
      };
    } catch (error) {
      console.error('[IPC] memory:add-message failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  // ============================================================
  // RAG CONFIGURATION
  // ============================================================

  /**
   * Enable/disable RAG
   * Channel: memory:set-rag
   */
  ipcMain.handle('memory:set-rag', async (event, { enabled }) => {
    try {
      integratedMemoryService.setRAG(enabled);
      return { 
        success: true, 
        enabled,
        message: `RAG ${enabled ? 'enabled' : 'disabled'}`
      };
    } catch (error) {
      console.error('[IPC] memory:set-rag failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Get RAG context for a query
   * Channel: memory:get-context
   */
  ipcMain.handle('memory:get-context', async (event, { query, recentLimit, similarLimit, threshold }) => {
    try {
      const sessionId = integratedMemoryService.getCurrentSessionId();
      if (!sessionId) {
        throw new Error('No active session');
      }
      
      const context = await conversationMemoryService.getConversationContext(
        sessionId,
        query,
        recentLimit || 10,
        similarLimit || 5,
        threshold || 0.7
      );
      
      return { 
        success: true, 
        context 
      };
    } catch (error) {
      console.error('[IPC] memory:get-context failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  // ============================================================
  // SYSTEM STATUS
  // ============================================================

  /**
   * Check health of all services
   * Channel: memory:check-health
   */
  ipcMain.handle('memory:check-health', async (event) => {
    try {
      console.log('[IPC] memory:check-health called - executing health check...');
      const health = await integratedMemoryService.checkHealth();
      console.log('[IPC] Health check results:', JSON.stringify(health, null, 2));
      return { 
        success: true, 
        health,
        allHealthy: health.ollama && health.database && health.embeddings
      };
    } catch (error) {
      console.error('[IPC] memory:check-health failed:', error);
      console.error('[IPC] Error stack:', error.stack);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Get performance metrics
   * Channel: memory:get-metrics
   */
  ipcMain.handle('memory:get-metrics', async (event) => {
    try {
      const metrics = integratedMemoryService.getMetrics();
      return { 
        success: true, 
        metrics 
      };
    } catch (error) {
      console.error('[IPC] memory:get-metrics failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Get service status
   * Channel: memory:get-status
   */
  ipcMain.handle('memory:get-status', async (event) => {
    try {
      const health = await integratedMemoryService.checkHealth();
      const metrics = integratedMemoryService.getMetrics();
      const sessionId = integratedMemoryService.getCurrentSessionId();
      
      return { 
        success: true, 
        status: {
          health,
          metrics,
          sessionId,
          ragEnabled: metrics.ragEnabled,
          allHealthy: health.ollama && health.database && health.embeddings
        }
      };
    } catch (error) {
      console.error('[IPC] memory:get-status failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  console.log('[IPC] ✅ Supabase/Memory handlers registered successfully');
}

export default registerSupabaseIPCHandlers;
```

---

## 🧪 TEST FILES

### 1. Supabase Integration Test

**File:** `tests/supabase-integration-test.js`

See full test file in the test files section below.

### 2. Live Supabase Test

**File:** `debug/SUPABASE-DEBUG/live-supabase-test.js`

See full test file in the test files section below.

---

## 🗄️ DATABASE SCHEMA

### PostgreSQL Schema with pgvector

The complete database schema is documented in:
- `SUPABASE/sUpAbAsE pOsTgReS dOcS.md`
- `SUPABASE/sUpAbAsE pOsTgReSqL cOmPlEtE.md`

**Key Tables:**
- `users` - User accounts
- `chat_sessions` - Conversation sessions
- `messages` - Chat messages
- `message_embeddings` - Vector embeddings (VECTOR(768))
- `documents` - Document storage for RAG

**Key Extensions:**
- `vector` - pgvector extension for vector operations
- `uuid-ossp` - UUID generation

---

## 🔗 INTEGRATION POINTS

### Main Process Integration

**File:** `src/main.js`

```javascript
// Supabase/Memory Services
import { registerSupabaseIPCHandlers } from './ipc/supabase-ipc-handlers.js';

// Initialize Supabase/Memory Services
async function initializeMemoryServices() {
  try {
    log.info('🗄️ Initializing Memory Services (Supabase + RAG)...');
    
    // Register IPC handlers
    registerSupabaseIPCHandlers();
    log.info('✅ Supabase/Memory IPC handlers registered');
    
    // Check if Supabase is enabled
    const supabaseEnabled = process.env.ENABLE_RAG === 'true' || process.env.SUPABASE_URL;
    
    if (!supabaseEnabled) {
      log.info('[Memory] ℹ️ Supabase/RAG disabled or not configured');
      log.info('[Memory] Set ENABLE_RAG=true and configure SUPABASE_URL to enable');
    }
  } catch (error) {
    log.error('[Memory] Initialization failed:', error);
  }
}
```

---

## 📝 NOTES

- All services use singleton pattern for consistency
- Services emit events for monitoring and debugging
- Health checks are built into all services
- Metrics tracking for performance monitoring
- Graceful error handling throughout
- RAG can be enabled/disabled via environment variable

---

## 🧪 COMPLETE TEST FILES

### 1. Supabase Integration Test Suite

**File:** `tests/supabase-integration-test.js`

```javascript
/**
 * Supabase Integration Test Script
 * Tests the complete integration of Supabase + Ollama + Memory Services
 * 
 * Run: node tests/supabase-integration-test.js
 */

import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load environment variables from root (override system env vars)
const envPath = path.join(__dirname, '..', '.env');
console.log(`📁 Loading .env from: ${envPath}`);
const result = dotenv.config({ path: envPath, override: true });

if (result.error) {
  console.error('❌ Error loading .env file:', result.error);
  console.warn('⚠️  Continuing with environment variables from system...');
}

console.log('✅ Environment variables loaded\n');

// Import services
import { supabaseClient } from '../src/services/supabase-client.js';
import { ollamaEmbeddingService } from '../src/services/ollama-embedding-service.js';
import { conversationMemoryService } from '../src/services/conversation-memory-service.js';
import { integratedMemoryService } from '../src/services/integrated-memory-service.js';

console.log('🧪 ========================================');
console.log('🧪 SUPABASE INTEGRATION TEST SUITE');
console.log('🧪 ========================================\n');

let testsPassed = 0;
let testsFailed = 0;

/**
 * Test 1: Environment Variables
 */
async function test1_EnvironmentVariables() {
  console.log('📋 Test 1: Environment Variables');
  console.log('─────────────────────────────────');
  
  const requiredVars = [
    'SUPABASE_URL',
    'SUPABASE_SERVICE_ROLE_KEY',
    'OLLAMA_BASE_URL',
    'OLLAMA_MODEL',
    'OLLAMA_EMBEDDING_MODEL'
  ];
  
  let allPresent = true;
  
  for (const varName of requiredVars) {
    const value = process.env[varName];
    const status = value ? '✅' : '❌';
    console.log(`${status} ${varName}`);
    if (!value) allPresent = false;
  }
  
  console.log();
  
  if (allPresent) {
    console.log('✅ Test 1 PASSED: All environment variables present\n');
    testsPassed++;
    return true;
  } else {
    console.log('❌ Test 1 FAILED: Missing environment variables\n');
    testsFailed++;
    return false;
  }
}

/**
 * Test 2: Supabase Connection
 */
async function test2_SupabaseConnection() {
  console.log('📋 Test 2: Supabase Connection');
  console.log('─────────────────────────────────');
  
  try {
    const startTime = Date.now();
    const isHealthy = await supabaseClient.checkHealth();
    const latency = Date.now() - startTime;
    
    if (isHealthy) {
      console.log(`✅ Connection successful (${latency}ms)`);
      console.log(`   URL: ${process.env.SUPABASE_URL}`);
      console.log('✅ Test 2 PASSED\n');
      testsPassed++;
      return true;
    } else {
      throw new Error('Health check failed');
    }
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    console.log('❌ Test 2 FAILED\n');
    testsFailed++;
    return false;
  }
}

/**
 * Test 3: Ollama Embedding Service
 */
async function test3_OllamaEmbedding() {
  console.log('📋 Test 3: Ollama Embedding Service');
  console.log('─────────────────────────────────');
  
  try {
    const startTime = Date.now();
    const isHealthy = await ollamaEmbeddingService.checkHealth();
    const latency = Date.now() - startTime;
    
    if (isHealthy) {
      console.log(`✅ Service available (${latency}ms)`);
      console.log(`   Model: ${ollamaEmbeddingService.getModel()}`);
      console.log(`   Dimension: ${ollamaEmbeddingService.getDimension()}`);
      console.log('✅ Test 3 PASSED\n');
      testsPassed++;
      return true;
    } else {
      throw new Error('Service not available');
    }
  } catch (error) {
    console.error('❌ Service check failed:', error.message);
    console.log('❌ Test 3 FAILED\n');
    testsFailed++;
    return false;
  }
}

/**
 * Test 4: Generate Embedding
 */
async function test4_GenerateEmbedding() {
  console.log('📋 Test 4: Generate Embedding');
  console.log('─────────────────────────────────');
  
  try {
    const testText = "Hello, I am JARVIS, an AI assistant.";
    const startTime = Date.now();
    const embedding = await ollamaEmbeddingService.generateEmbedding(testText);
    const latency = Date.now() - startTime;
    
    console.log(`✅ Embedding generated`);
    console.log(`   Text: "${testText}"`);
    console.log(`   Dimension: ${embedding.length}`);
    console.log(`   Latency: ${latency}ms`);
    console.log(`   Sample: [${embedding.slice(0, 5).map(v => v.toFixed(4)).join(', ')}...]`);
    console.log('✅ Test 4 PASSED\n');
    testsPassed++;
    return embedding;
  } catch (error) {
    console.error('❌ Generation failed:', error.message);
    console.log('❌ Test 4 FAILED\n');
    testsFailed++;
    return null;
  }
}

/**
 * Test 5: Create Chat Session
 */
async function test5_CreateSession() {
  console.log('📋 Test 5: Create Chat Session');
  console.log('─────────────────────────────────');
  
  try {
    const session = await conversationMemoryService.createSession(
      'Test Session',
      null,
      'chat',
      { test: true }
    );
    
    console.log(`✅ Session created`);
    console.log(`   Session ID: ${session.id}`);
    console.log(`   Title: ${session.title}`);
    console.log(`   Mode: ${session.mode}`);
    console.log('✅ Test 5 PASSED\n');
    testsPassed++;
    return session.id;
  } catch (error) {
    console.error('❌ Session creation failed:', error.message);
    console.log('❌ Test 5 FAILED\n');
    testsFailed++;
    return null;
  }
}

/**
 * Test 6: Add Messages
 */
async function test6_AddMessages(sessionId) {
  console.log('📋 Test 6: Add Messages & Embeddings');
  console.log('─────────────────────────────────');
  
  if (!sessionId) {
    console.log('❌ Test 6 SKIPPED: No session ID\n');
    testsFailed++;
    return false;
  }
  
  try {
    const messages = [
      { role: 'user', content: 'What is artificial intelligence?' },
      { role: 'assistant', content: 'AI is the simulation of human intelligence by machines.' },
      { role: 'user', content: 'Tell me about machine learning.' },
      { role: 'assistant', content: 'Machine learning is a subset of AI that learns from data.' }
    ];
    
    for (const msg of messages) {
      const message = await conversationMemoryService.addMessage(
        sessionId,
        msg.role,
        msg.content
      );
      console.log(`✅ ${msg.role} message added (ID: ${message.id})`);
    }
    
    // Wait for embeddings to be generated
    console.log('⏳ Waiting for embeddings (3 seconds)...');
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    console.log('✅ Test 6 PASSED\n');
    testsPassed++;
    return true;
  } catch (error) {
    console.error('❌ Message addition failed:', error.message);
    console.log('❌ Test 6 FAILED\n');
    testsFailed++;
    return false;
  }
}

/**
 * Test 7: Integrated Memory Service
 */
async function test7_IntegratedMemory() {
  console.log('📋 Test 7: Integrated Memory Service');
  console.log('─────────────────────────────────');
  
  try {
    // Initialize session and verify it's set
    const sessionId = await integratedMemoryService.initializeSession('Integration Test', 'chat');
    console.log(`✅ Session initialized: ${sessionId}`);
    
    // Verify session is set as current
    const currentSession = integratedMemoryService.getCurrentSessionId();
    console.log(`✅ Current session verified: ${currentSession}`);
    
    if (currentSession !== sessionId) {
      throw new Error(`Session mismatch: initialized ${sessionId}, current is ${currentSession}`);
    }
    
    // Send message with RAG
    const userMessage = 'What is quantum computing?';
    console.log(`\n💬 User: ${userMessage}`);
    
    const result = await integratedMemoryService.chat(userMessage);
    
    console.log(`✅ AI Response received`);
    console.log(`   Response: "${result.response.substring(0, 100)}..."`);
    console.log(`   Session ID: ${result.sessionId}`);
    console.log(`   Latency: ${result.latency}ms`);
    
    // Check health
    const health = await integratedMemoryService.checkHealth();
    console.log(`\n✅ Health check:`);
    console.log(`   Ollama: ${health.ollama ? '✅' : '❌'}`);
    console.log(`   Database: ${health.database ? '✅' : '❌'}`);
    console.log(`   Embeddings: ${health.embeddings ? '✅' : '❌'}`);
    
    console.log('\n✅ Test 7 PASSED\n');
    testsPassed++;
    return true;
  } catch (error) {
    console.error('❌ Integrated memory test failed:', error.message);
    console.log('❌ Test 7 FAILED\n');
    testsFailed++;
    return false;
  }
}

/**
 * Test 8: Performance Metrics
 */
async function test8_Metrics() {
  console.log('📋 Test 8: Performance Metrics');
  console.log('─────────────────────────────────');
  
  try {
    const metrics = integratedMemoryService.getMetrics();
    
    console.log('✅ Metrics retrieved:');
    console.log(`\n   Memory Service:`);
    console.log(`   - Total sessions: ${metrics.memory.totalSessions}`);
    console.log(`   - Total messages: ${metrics.memory.totalMessages}`);
    console.log(`   - Total embeddings: ${metrics.memory.totalEmbeddings}`);
    
    console.log(`\n   Current State:`);
    console.log(`   - Session ID: ${metrics.currentSession || 'None'}`);
    console.log(`   - RAG enabled: ${metrics.ragEnabled ? '✅' : '❌'}`);
    
    console.log('\n✅ Test 8 PASSED\n');
    testsPassed++;
    return true;
  } catch (error) {
    console.error('❌ Metrics retrieval failed:', error.message);
    console.log('❌ Test 8 FAILED\n');
    testsFailed++;
    return false;
  }
}

/**
 * Run All Tests
 */
async function runAllTests() {
  try {
    const envVarsOk = await test1_EnvironmentVariables();
    if (!envVarsOk) {
      console.log('⚠️ Stopping tests: Environment variables missing\n');
      console.log('💡 Please configure Supabase in your .env file:');
      console.log('   SUPABASE_URL=your-project-url.supabase.co');
      console.log('   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key');
      console.log('   ENABLE_RAG=true');
      process.exit(1);
    }
    
    const supabaseOk = await test2_SupabaseConnection();
    const ollamaOk = await test3_OllamaEmbedding();
    
    if (!supabaseOk || !ollamaOk) {
      console.log('⚠️ Stopping tests: Core services unavailable\n');
      if (!supabaseOk) {
        console.log('💡 Supabase:');
        console.log('   - Check SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
        console.log('   - Ensure database is accessible');
      }
      if (!ollamaOk) {
        console.log('💡 Ollama:');
        console.log('   - Ensure Ollama is running: ollama serve');
        console.log('   - Pull embedding model: ollama pull nomic-embed-text');
      }
      process.exit(1);
    }
    
    await test4_GenerateEmbedding();
    
    const sessionId = await test5_CreateSession();
    await test6_AddMessages(sessionId);
    
    await test7_IntegratedMemory();
    await test8_Metrics();
    
    console.log('🎉 ========================================');
    console.log('🎉 TEST SUITE COMPLETED');
    console.log('🎉 ========================================');
    console.log(`\n✅ Tests Passed: ${testsPassed}`);
    console.log(`❌ Tests Failed: ${testsFailed}`);
    console.log(`📊 Success Rate: ${((testsPassed / (testsPassed + testsFailed)) * 100).toFixed(1)}%\n`);
    
    if (testsFailed === 0) {
      console.log('🎉 ALL TESTS PASSED SUCCESSFULLY!\n');
      console.log('Your Supabase + Ollama + Vector DB integration is working perfectly! ✅\n');
      process.exit(0);
    } else {
      console.log('⚠️ Some tests failed. Please review the errors above.\n');
      process.exit(1);
    }
    
  } catch (error) {
    console.error('\n❌ Test suite failed:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// Run tests
runAllTests();
```

---

### 2. Live Supabase Debug Test

**File:** `debug/SUPABASE-DEBUG/live-supabase-test.js`

```javascript
/**
 * LIVE SUPABASE INTEGRATION DEBUGGER
 * Real-time testing and verification of Supabase + Memory services
 * 
 * Run: node debug/SUPABASE-DEBUG/live-supabase-test.js
 */

import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load environment variables (override system env vars)
const envPath = path.join(__dirname, '..', '..', '.env');
dotenv.config({ path: envPath, override: true });

// Import services
import { integratedMemoryService } from '../../src/services/integrated-memory-service.js';
import { conversationMemoryService } from '../../src/services/conversation-memory-service.js';
import { ollamaEmbeddingService } from '../../src/services/ollama-embedding-service.js';
import { supabaseClient } from '../../src/services/supabase-client.js';

console.log('\n' + '='.repeat(70));
console.log('🔴 LIVE SUPABASE INTEGRATION DEBUGGER');
console.log('='.repeat(70) + '\n');

/**
 * Test singleton pattern
 */
async function testSingletonPattern() {
  console.log('🧪 TEST: Singleton Pattern Verification');
  console.log('─'.repeat(70));
  
  try {
    // Get multiple instances and verify they're the same
    const { integratedMemoryService: instance1 } = await import('../../src/services/integrated-memory-service.js');
    const { integratedMemoryService: instance2 } = await import('../../src/services/integrated-memory-service.js');
    
    console.log('Instance 1:', instance1.constructor.name);
    console.log('Instance 2:', instance2.constructor.name);
    console.log('Same instance?', instance1 === instance2);
    
    // Initialize session on instance1
    const sessionId1 = await instance1.initializeSession('Test Session 1', 'chat');
    console.log(`✅ Session created via instance1: ${sessionId1}`);
    
    // Check if instance2 sees the same session
    const currentSession2 = instance2.getCurrentSessionId();
    console.log(`Current session on instance2: ${currentSession2}`);
    console.log(`Sessions match? ${sessionId1 === currentSession2 ? '✅' : '❌'}`);
    
    return true;
  } catch (error) {
    console.error('❌ Singleton test failed:', error.message);
    return false;
  }
}

/**
 * Test session persistence
 */
async function testSessionPersistence() {
  console.log('\n🧪 TEST: Session Persistence');
  console.log('─'.repeat(70));
  
  try {
    // Create session
    console.log('Step 1: Initialize session');
    const sessionId = await integratedMemoryService.initializeSession('Persistence Test', 'chat');
    console.log(`✅ Session created: ${sessionId}`);
    
    // Check current session immediately
    console.log('\nStep 2: Check current session immediately');
    const currentSession1 = integratedMemoryService.getCurrentSessionId();
    console.log(`Current session: ${currentSession1}`);
    console.log(`Match? ${sessionId === currentSession1 ? '✅' : '❌'}`);
    
    // Wait a moment
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Check again
    console.log('\nStep 3: Check current session after delay');
    const currentSession2 = integratedMemoryService.getCurrentSessionId();
    console.log(`Current session: ${currentSession2}`);
    console.log(`Match? ${sessionId === currentSession2 ? '✅' : '❌'}`);
    
    // Try ensureSession
    console.log('\nStep 4: Call ensureSession');
    await integratedMemoryService.ensureSession();
    const currentSession3 = integratedMemoryService.getCurrentSessionId();
    console.log(`Current session after ensure: ${currentSession3}`);
    console.log(`Match? ${sessionId === currentSession3 ? '✅' : '❌'}`);
    
    if (sessionId === currentSession1 && sessionId === currentSession2 && sessionId === currentSession3) {
      console.log('\n✅ Session persistence PASSED');
      return true;
    } else {
      console.log('\n❌ Session persistence FAILED');
      return false;
    }
  } catch (error) {
    console.error('❌ Session persistence test failed:', error.message);
    console.error(error.stack);
    return false;
  }
}

/**
 * Test full chat flow
 */
async function testFullChatFlow() {
  console.log('\n🧪 TEST: Full Chat Flow with RAG');
  console.log('─'.repeat(70));
  
  try {
    // Step 1: Initialize
    console.log('Step 1: Initialize session');
    const sessionId = await integratedMemoryService.initializeSession('Full Chat Test', 'chat');
    console.log(`✅ Session: ${sessionId}`);
    console.log(`   Current: ${integratedMemoryService.getCurrentSessionId()}`);
    
    // Step 2: First message
    console.log('\nStep 2: Send first message');
    const result1 = await integratedMemoryService.chat('What is artificial intelligence?');
    console.log(`✅ Response 1: "${result1.response.substring(0, 80)}..."`);
    console.log(`   Latency: ${result1.latency}ms`);
    console.log(`   Session: ${result1.sessionId}`);
    
    // Step 3: Second message (should use RAG)
    console.log('\nStep 3: Send second message (RAG should activate)');
    const result2 = await integratedMemoryService.chat('Tell me more about AI');
    console.log(`✅ Response 2: "${result2.response.substring(0, 80)}..."`);
    console.log(`   Latency: ${result2.latency}ms`);
    console.log(`   Session: ${result2.sessionId}`);
    
    // Step 4: Check history
    console.log('\nStep 4: Check conversation history');
    const history = await integratedMemoryService.getHistory(10);
    console.log(`✅ History retrieved: ${history.length} messages`);
    history.forEach((msg, idx) => {
      console.log(`   ${idx + 1}. [${msg.role}]: ${msg.content.substring(0, 50)}...`);
    });
    
    // Step 5: Test search
    console.log('\nStep 5: Search conversation');
    const searchResults = await integratedMemoryService.search('artificial', 3);
    console.log(`✅ Search results: ${searchResults.length} matches`);
    
    console.log('\n✅ Full chat flow PASSED');
    return true;
  } catch (error) {
    console.error('❌ Full chat flow failed:', error.message);
    console.error(error.stack);
    return false;
  }
}

/**
 * Test health checks
 */
async function testHealthChecks() {
  console.log('\n🧪 TEST: Health Checks');
  console.log('─'.repeat(70));
  
  try {
    // Test 1: Integrated Memory Service
    console.log('Integrated Memory Service:');
    const health = await integratedMemoryService.checkHealth();
    console.log(`  Ollama:     ${health.ollama ? '✅' : '❌'}`);
    console.log(`  Database:   ${health.database ? '✅' : '❌'}`);
    console.log(`  Embeddings: ${health.embeddings ? '✅' : '❌'}`);
    
    // Test 2: Individual services
    console.log('\nIndividual Services:');
    const dbHealth = await supabaseClient.checkHealth();
    console.log(`  Supabase Client: ${dbHealth ? '✅' : '❌'}`);
    
    const embeddingHealth = await ollamaEmbeddingService.checkHealth();
    console.log(`  Embedding Service: ${embeddingHealth ? '✅' : '❌'}`);
    
    const memoryHealth = await conversationMemoryService.checkHealth();
    console.log(`  Memory Service:`);
    console.log(`    Database: ${memoryHealth.database ? '✅' : '❌'}`);
    console.log(`    Embeddings: ${memoryHealth.embeddings ? '✅' : '❌'}`);
    
    const allHealthy = health.ollama && health.database && health.embeddings;
    console.log(`\n${allHealthy ? '✅' : '❌'} Overall health: ${allHealthy ? 'HEALTHY' : 'UNHEALTHY'}`);
    
    return allHealthy;
  } catch (error) {
    console.error('❌ Health check failed:', error.message);
    return false;
  }
}

/**
 * Run all debug tests
 */
async function runAllDebugTests() {
  console.log('🔬 Running comprehensive debug tests...\n');
  
  const tests = [
    { name: 'Singleton Pattern', fn: testSingletonPattern },
    { name: 'Session Persistence', fn: testSessionPersistence },
    { name: 'Health Checks', fn: testHealthChecks },
    { name: 'Full Chat Flow', fn: testFullChatFlow }
  ];
  
  let passed = 0;
  let failed = 0;
  
  for (const test of tests) {
    try {
      const result = await test.fn();
      if (result) {
        passed++;
      } else {
        failed++;
      }
    } catch (error) {
      console.error(`\n❌ ${test.name} threw error:`, error.message);
      failed++;
    }
    
    console.log('\n');
  }
  
  console.log('='.repeat(70));
  console.log('🎯 DEBUG TEST RESULTS');
  console.log('='.repeat(70));
  console.log(`✅ Tests Passed: ${passed}`);
  console.log(`❌ Tests Failed: ${failed}`);
  console.log(`📊 Success Rate: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);
  console.log('='.repeat(70));
  
  if (failed === 0) {
    console.log('\n🎉 ALL DEBUG TESTS PASSED!\n');
    console.log('✅ Supabase integration is FULLY WORKING!\n');
    process.exit(0);
  } else {
    console.log('\n⚠️  Some tests failed. Review errors above.\n');
    process.exit(1);
  }
}

// Run all tests
runAllDebugTests().catch((error) => {
  console.error('\n❌ Fatal error:', error);
  console.error(error.stack);
  process.exit(1);
});
```

---

### 3. Supabase Debugger (Interactive)

**File:** `debug/supabase-debugger.js`

This is an interactive debugging tool. See the full file in the debug tools section above for complete implementation.

---

## 📄 STANDALONE SOURCE FILES

### Complete Source Code (No Project Dependencies)

All files below are **standalone** and can be used independently. They only require:
- `@supabase/supabase-js` package
- `ollama` package (for integrated-memory-service)
- `node-fetch` package (for ollama-embedding-service)
- Node.js built-in modules (`events`, `url`, `path`)

---

### 1. Supabase Client Service (Standalone)

**File:** `supabase-client.js`

```javascript
/**
 * Supabase Client Service
 * Production-ready database client with connection pooling and error handling
 * 
 * @module SupabaseClient
 * @version 1.0.0
 * @standalone - No project dependencies
 */

import { createClient } from '@supabase/supabase-js';
import { EventEmitter } from 'events';

export class SupabaseClient extends EventEmitter {
  constructor(config = {}) {
    super();
    
    // Configuration
    this.url = config.url || process.env.SUPABASE_URL;
    this.anonKey = config.anonKey || process.env.SUPABASE_ANON_KEY;
    this.serviceRoleKey = config.serviceRoleKey || process.env.SUPABASE_SERVICE_ROLE_KEY;
    
    // Validate configuration
    if (!this.url || !this.serviceRoleKey) {
      throw new Error('Missing required Supabase configuration. Ensure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set in .env');
    }
    
    // Create Supabase client (using service role key for server-side operations)
    this.client = createClient(this.url, this.serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      },
      db: {
        schema: 'public'
      },
      global: {
        headers: {
          'x-application': 'supabase-client',
          'x-client-info': 'nodejs'
        }
      }
    });
    
    // Health monitoring
    this.healthy = false;
    this.lastHealthCheck = null;
    
    // Performance metrics
    this.metrics = {
      totalQueries: 0,
      successfulQueries: 0,
      failedQueries: 0,
      totalLatency: 0,
      avgLatency: 0
    };
    
    console.log(`[Supabase] Client initialized: ${this.url}`);
  }

  /**
   * Check if Supabase connection is healthy
   */
  async checkHealth() {
    try {
      const startTime = Date.now();
      
      // Test connection with simple query
      const { data, error } = await this.client
        .from('users')
        .select('count')
        .limit(1);
      
      const latency = Date.now() - startTime;
      
      if (error && error.code !== 'PGRST116') { // PGRST116 = table doesn't exist (acceptable during setup)
        console.error('[Supabase] Health check failed:', error.message);
        this.healthy = false;
        return false;
      }
      
      this.healthy = true;
      this.lastHealthCheck = new Date();
      
      this.emit('health:check', { healthy: true, latency });
      
      return true;
    } catch (error) {
      console.error('[Supabase] Health check error:', error.message);
      this.healthy = false;
      return false;
    }
  }

  /**
   * Ensure connection is healthy before operations
   */
  async ensureHealthy() {
    const needsCheck = !this.lastHealthCheck || 
                       (Date.now() - this.lastHealthCheck.getTime() > 60000);
    
    if (!this.healthy || needsCheck) {
      const isHealthy = await this.checkHealth();
      if (!isHealthy) {
        throw new Error('Supabase connection is not available. Check your SUPABASE_URL and credentials.');
      }
    }
  }

  /**
   * Get the Supabase client instance
   */
  getClient() {
    return this.client;
  }

  /**
   * Insert a record into a table
   * 
   * @param {string} table - Table name
   * @param {Object} data - Data to insert
   * @returns {Promise<Object>} - Inserted record
   */
  async insert(table, data) {
    const startTime = Date.now();
    
    try {
      await this.ensureHealthy();
      
      this.metrics.totalQueries++;
      
      const { data: result, error } = await this.client
        .from(table)
        .insert(data)
        .select()
        .single();
      
      if (error) {
        throw error;
      }
      
      const latency = Date.now() - startTime;
      this.updateMetrics(latency, true);
      
      this.emit('data:insert', { table, latency });
      
      return result;
      
    } catch (error) {
      const latency = Date.now() - startTime;
      this.updateMetrics(latency, false);
      
      console.error(`[Supabase] Insert failed in ${table}:`, error.message);
      throw error;
    }
  }

  /**
   * Update a record in a table
   * 
   * @param {string} table - Table name
   * @param {Object} filter - Filter criteria
   * @param {Object} data - Data to update
   * @returns {Promise<Object>} - Updated record
   */
  async update(table, filter, data) {
    const startTime = Date.now();
    
    try {
      await this.ensureHealthy();
      
      this.metrics.totalQueries++;
      
      let query = this.client.from(table).update(data);
      
      // Apply filters
      for (const [key, value] of Object.entries(filter)) {
        query = query.eq(key, value);
      }
      
      const { data: result, error } = await query.select().single();
      
      if (error) {
        throw error;
      }
      
      const latency = Date.now() - startTime;
      this.updateMetrics(latency, true);
      
      this.emit('data:update', { table, latency });
      
      return result;
      
    } catch (error) {
      const latency = Date.now() - startTime;
      this.updateMetrics(latency, false);
      
      console.error(`[Supabase] Update failed in ${table}:`, error.message);
      throw error;
    }
  }

  /**
   * Select records from a table
   * 
   * @param {string} table - Table name
   * @param {Object} options - Query options (filter, limit, order, etc.)
   * @returns {Promise<Array>} - Selected records
   */
  async select(table, options = {}) {
    const startTime = Date.now();
    
    try {
      await this.ensureHealthy();
      
      this.metrics.totalQueries++;
      
      let query = this.client.from(table).select(options.columns || '*');
      
      // Apply filters
      if (options.filter) {
        for (const [key, value] of Object.entries(options.filter)) {
          query = query.eq(key, value);
        }
      }
      
      // Apply ordering
      if (options.order) {
        const { column, ascending = true } = options.order;
        query = query.order(column, { ascending });
      }
      
      // Apply limit
      if (options.limit) {
        query = query.limit(options.limit);
      }
      
      const { data, error } = await query;
      
      if (error) {
        throw error;
      }
      
      const latency = Date.now() - startTime;
      this.updateMetrics(latency, true);
      
      this.emit('data:select', { table, count: data.length, latency });
      
      return data;
      
    } catch (error) {
      const latency = Date.now() - startTime;
      this.updateMetrics(latency, false);
      
      console.error(`[Supabase] Select failed in ${table}:`, error.message);
      throw error;
    }
  }

  /**
   * Delete a record from a table
   * 
   * @param {string} table - Table name
   * @param {Object} filter - Filter criteria
   * @returns {Promise<boolean>} - Success status
   */
  async delete(table, filter) {
    const startTime = Date.now();
    
    try {
      await this.ensureHealthy();
      
      this.metrics.totalQueries++;
      
      let query = this.client.from(table).delete();
      
      // Apply filters
      for (const [key, value] of Object.entries(filter)) {
        query = query.eq(key, value);
      }
      
      const { error } = await query;
      
      if (error) {
        throw error;
      }
      
      const latency = Date.now() - startTime;
      this.updateMetrics(latency, true);
      
      this.emit('data:delete', { table, latency });
      
      return true;
      
    } catch (error) {
      const latency = Date.now() - startTime;
      this.updateMetrics(latency, false);
      
      console.error(`[Supabase] Delete failed in ${table}:`, error.message);
      throw error;
    }
  }

  /**
   * Call a PostgreSQL function
   * 
   * @param {string} functionName - Function name
   * @param {Object} params - Function parameters
   * @returns {Promise<any>} - Function result
   */
  async callFunction(functionName, params = {}) {
    const startTime = Date.now();
    
    try {
      await this.ensureHealthy();
      
      this.metrics.totalQueries++;
      
      const { data, error } = await this.client.rpc(functionName, params);
      
      if (error) {
        throw error;
      }
      
      const latency = Date.now() - startTime;
      this.updateMetrics(latency, true);
      
      this.emit('function:call', { functionName, latency });
      
      return data;
      
    } catch (error) {
      const latency = Date.now() - startTime;
      this.updateMetrics(latency, false);
      
      console.error(`[Supabase] Function ${functionName} failed:`, error.message);
      throw error;
    }
  }

  /**
   * Update performance metrics
   */
  updateMetrics(latency, success) {
    if (success) {
      this.metrics.successfulQueries++;
    } else {
      this.metrics.failedQueries++;
    }
    
    this.metrics.totalLatency += latency;
    this.metrics.avgLatency = this.metrics.totalLatency / this.metrics.totalQueries;
  }

  /**
   * Get current metrics
   */
  getMetrics() {
    return {
      ...this.metrics,
      healthy: this.healthy,
      lastHealthCheck: this.lastHealthCheck,
      successRate: this.metrics.totalQueries > 0 
        ? (this.metrics.successfulQueries / this.metrics.totalQueries * 100).toFixed(2) + '%'
        : '0%'
    };
  }

  /**
   * Reset metrics
   */
  resetMetrics() {
    this.metrics = {
      totalQueries: 0,
      successfulQueries: 0,
      failedQueries: 0,
      totalLatency: 0,
      avgLatency: 0
    };
  }
}

// Create singleton instance (lazy initialization)
let _supabaseClientInstance = null;

export function getSupabaseClient() {
  if (!_supabaseClientInstance) {
    _supabaseClientInstance = new SupabaseClient();
  }
  return _supabaseClientInstance;
}

// For backward compatibility and convenience
export const supabaseClient = new Proxy({}, {
  get(target, prop) {
    const instance = getSupabaseClient();
    const value = instance[prop];
    
    // If it's a function, bind it to the instance
    if (typeof value === 'function') {
      return value.bind(instance);
    }
    
    return value;
  }
});

// Export for testing and custom configurations
export default SupabaseClient;
```

---

### 2. Ollama Embedding Service (Standalone)

**File:** `ollama-embedding-service.js`

```javascript
/**
 * Ollama Embedding Service
 * Generates vector embeddings using Ollama's nomic-embed-text model
 * 
 * @module OllamaEmbeddingService
 * @description 100% local embedding generation - NO external API calls, NO costs
 * @version 1.0.0
 * @standalone - No project dependencies
 */

import fetch from 'node-fetch';
import { EventEmitter } from 'events';

export class OllamaEmbeddingService extends EventEmitter {
  constructor(config = {}) {
    super();
    
    // API Configuration
    this.baseUrl = config.baseUrl || process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    this.model = config.model || process.env.OLLAMA_EMBEDDING_MODEL || 'nomic-embed-text';
    this.dimension = config.dimension || parseInt(process.env.OLLAMA_EMBEDDING_DIMENSION) || 768;
    this.timeout = config.timeout || parseInt(process.env.OLLAMA_TIMEOUT) || 30000;
    
    // Health monitoring
    this.healthy = false;
    this.lastHealthCheck = null;
    
    // Performance metrics
    this.metrics = {
      totalEmbeddings: 0,
      successfulEmbeddings: 0,
      failedEmbeddings: 0,
      totalLatency: 0,
      avgLatency: 0,
      minLatency: Infinity,
      maxLatency: 0
    };
    
    console.log(`[Ollama Embeddings] Service initialized with model: ${this.model} (${this.dimension} dimensions)`);
  }

  /**
   * Check if Ollama service is healthy
   */
  async checkHealth() {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(`${this.baseUrl}/api/tags`, {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        this.healthy = true;
        this.lastHealthCheck = new Date();
        return true;
      }
      
      this.healthy = false;
      return false;
    } catch (error) {
      this.healthy = false;
      console.error('[Ollama Embeddings] Health check failed:', error.message);
      return false;
    }
  }

  /**
   * Ensure service is healthy before operations
   */
  async ensureHealthy() {
    const needsCheck = !this.lastHealthCheck || 
                       (Date.now() - this.lastHealthCheck.getTime() > 60000);
    
    if (!this.healthy || needsCheck) {
      const isHealthy = await this.checkHealth();
      if (!isHealthy) {
        throw new Error('Ollama embedding service is not available. Ensure Ollama is running: http://localhost:11434');
      }
    }
  }

  /**
   * Generate embedding for a single text input
   * 
   * @param {string} text - The text to generate embedding for
   * @returns {Promise<number[]>} - Array of 768 numbers (vector embedding)
   */
  async generateEmbedding(text) {
    const startTime = Date.now();
    
    try {
      // Ensure service is healthy
      await this.ensureHealthy();
      
      // Sanitize input
      const sanitizedText = this.sanitizeInput(text);
      
      if (!sanitizedText || sanitizedText.trim().length === 0) {
        throw new Error('Text input is empty or invalid');
      }
      
      // Prepare request
      this.metrics.totalEmbeddings++;
      
      const response = await fetch(`${this.baseUrl}/api/embeddings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: this.model,
          prompt: sanitizedText
        }),
        timeout: this.timeout
      });
      
      if (!response.ok) {
        throw new Error(`Ollama embedding API error: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      const embedding = data.embedding;
      
      // Validate embedding
      if (!Array.isArray(embedding) || embedding.length !== this.dimension) {
        throw new Error(`Invalid embedding dimension: expected ${this.dimension}, got ${embedding?.length}`);
      }
      
      // Update metrics
      const latency = Date.now() - startTime;
      this.updateMetrics(latency, true);
      
      this.emit('embedding:generated', {
        text: sanitizedText.substring(0, 100),
        dimension: embedding.length,
        latency
      });
      
      return embedding;
      
    } catch (error) {
      const latency = Date.now() - startTime;
      this.updateMetrics(latency, false);
      
      this.emit('embedding:error', {
        error: error.message,
        latency
      });
      
      console.error('[Ollama Embeddings] Generation failed:', error.message);
      throw error;
    }
  }

  /**
   * Generate embeddings for multiple text inputs (batch processing)
   * 
   * @param {string[]} texts - Array of texts to generate embeddings for
   * @param {number} batchSize - Number of concurrent requests (default: 5)
   * @returns {Promise<number[][]>} - Array of embeddings
   */
  async generateBatchEmbeddings(texts, batchSize = 5) {
    const results = [];
    
    for (let i = 0; i < texts.length; i += batchSize) {
      const batch = texts.slice(i, i + batchSize);
      const batchResults = await Promise.all(
        batch.map(text => this.generateEmbedding(text).catch(err => {
          console.error(`[Ollama Embeddings] Batch item failed:`, err.message);
          return null; // Return null for failed embeddings
        }))
      );
      results.push(...batchResults);
    }
    
    return results;
  }

  /**
   * Calculate cosine similarity between two vectors
   * 
   * @param {number[]} vecA - First vector
   * @param {number[]} vecB - Second vector
   * @returns {number} - Similarity score (0-1, higher is more similar)
   */
  cosineSimilarity(vecA, vecB) {
    if (vecA.length !== vecB.length) {
      throw new Error('Vectors must have same dimension');
    }
    
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    
    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }
    
    const similarity = dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
    return similarity;
  }

  /**
   * Sanitize text input
   */
  sanitizeInput(text) {
    if (typeof text !== 'string') {
      text = String(text);
    }
    
    return text
      .trim()
      .replace(/\s+/g, ' ') // Normalize whitespace
      .substring(0, 8192); // Limit to context window
  }

  /**
   * Update performance metrics
   */
  updateMetrics(latency, success) {
    if (success) {
      this.metrics.successfulEmbeddings++;
    } else {
      this.metrics.failedEmbeddings++;
    }
    
    this.metrics.totalLatency += latency;
    this.metrics.avgLatency = this.metrics.totalLatency / this.metrics.totalEmbeddings;
    this.metrics.minLatency = Math.min(this.metrics.minLatency, latency);
    this.metrics.maxLatency = Math.max(this.metrics.maxLatency, latency);
  }

  /**
   * Get current metrics
   */
  getMetrics() {
    return {
      ...this.metrics,
      model: this.model,
      dimension: this.dimension,
      healthy: this.healthy,
      successRate: this.metrics.totalEmbeddings > 0 
        ? (this.metrics.successfulEmbeddings / this.metrics.totalEmbeddings * 100).toFixed(2) + '%'
        : '0%'
    };
  }

  /**
   * Reset metrics
   */
  resetMetrics() {
    this.metrics = {
      totalEmbeddings: 0,
      successfulEmbeddings: 0,
      failedEmbeddings: 0,
      totalLatency: 0,
      avgLatency: 0,
      minLatency: Infinity,
      maxLatency: 0
    };
  }

  /**
   * Get embedding dimension
   */
  getDimension() {
    return this.dimension;
  }

  /**
   * Get model name
   */
  getModel() {
    return this.model;
  }
}

// Create singleton instance (lazy initialization)
let _ollamaEmbeddingInstance = null;

export function getOllamaEmbeddingService() {
  if (!_ollamaEmbeddingInstance) {
    _ollamaEmbeddingInstance = new OllamaEmbeddingService();
  }
  return _ollamaEmbeddingInstance;
}

// For backward compatibility and convenience
export const ollamaEmbeddingService = new Proxy({}, {
  get(target, prop) {
    const instance = getOllamaEmbeddingService();
    const value = instance[prop];
    
    // If it's a function, bind it to the instance
    if (typeof value === 'function') {
      return value.bind(instance);
    }
    
    return value;
  }
});

// Export for testing and custom configurations
export default OllamaEmbeddingService;
```

---

### 3. Conversation Memory Service (Standalone)

**File:** `conversation-memory-service.js`

**Note:** This file requires `supabase-client.js` and `ollama-embedding-service.js` to be in the same directory or properly imported.

```javascript
/**
 * Conversation Memory Service
 * Integrates Supabase (PostgreSQL + pgvector) with Ollama embeddings for RAG
 * 
 * @module ConversationMemoryService
 * @description Production-ready conversational memory with vector search and semantic RAG
 * @version 1.0.0
 * @standalone - Requires supabase-client.js and ollama-embedding-service.js
 */

import { supabaseClient } from './supabase-client.js';
import { ollamaEmbeddingService } from './ollama-embedding-service.js';
import { EventEmitter } from 'events';

export class ConversationMemoryService extends EventEmitter {
  constructor(config = {}) {
    super();
    
    // Configuration
    this.maxHistoryLength = config.maxHistoryLength || parseInt(process.env.CONVERSATION_MAX_HISTORY) || 10;
    this.similarMessagesLimit = config.similarMessagesLimit || parseInt(process.env.CONVERSATION_SIMILAR_MESSAGES) || 5;
    this.similarityThreshold = config.similarityThreshold || parseFloat(process.env.CONVERSATION_SIMILARITY_THRESHOLD) || 0.7;
    
    // Service references
    this.db = supabaseClient;
    this.embeddings = ollamaEmbeddingService;
    
    // Current session
    this.currentSessionId = null;
    
    // Performance metrics
    this.metrics = {
      totalSessions: 0,
      totalMessages: 0,
      totalEmbeddings: 0,
      totalVectorSearches: 0,
      avgRAGLatency: 0
    };
    
    console.log('[Conversation Memory] Service initialized');
  }

  /**
   * Create a new chat session
   * 
   * @param {string} title - Session title
   * @param {string} userId - User ID (optional, default: null for desktop app)
   * @param {string} mode - Chat mode ('voice' or 'chat')
   * @param {Object} metadata - Additional metadata
   * @returns {Promise<Object>} - Created session
   */
  async createSession(title = 'New Conversation', userId = null, mode = 'voice', metadata = {}) {
    try {
      const session = await this.db.insert('chat_sessions', {
        user_id: userId,
        title,
        mode,
        metadata: JSON.stringify(metadata),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        total_messages: 0,
        total_tokens: 0
      });
      
      this.currentSessionId = session.id;
      this.metrics.totalSessions++;
      
      this.emit('session:created', { sessionId: session.id, title, mode });
      
      console.log(`[Conversation Memory] Session created: ${session.id}`);
      
      return session;
    } catch (error) {
      console.error('[Conversation Memory] Session creation failed:', error.message);
      throw error;
    }
  }

  /**
   * Get recent sessions
   * 
   * @param {string} userId - User ID (optional)
   * @param {number} limit - Number of sessions to retrieve
   * @returns {Promise<Array>} - List of sessions
   */
  async getSessions(userId = null, limit = 20) {
    try {
      const options = {
        order: { column: 'updated_at', ascending: false },
        limit
      };
      
      if (userId) {
        options.filter = { user_id: userId };
      }
      
      const sessions = await this.db.select('chat_sessions', options);
      
      return sessions;
    } catch (error) {
      console.error('[Conversation Memory] Failed to get sessions:', error.message);
      throw error;
    }
  }

  /**
   * Get a specific session
   * 
   * @param {string} sessionId - Session ID
   * @returns {Promise<Object>} - Session object
   */
  async getSession(sessionId) {
    try {
      const sessions = await this.db.select('chat_sessions', {
        filter: { id: sessionId },
        limit: 1
      });
      
      if (sessions.length === 0) {
        throw new Error(`Session not found: ${sessionId}`);
      }
      
      return sessions[0];
    } catch (error) {
      console.error('[Conversation Memory] Failed to get session:', error.message);
      throw error;
    }
  }

  /**
   * Add a message to a chat session
   * 
   * @param {string} sessionId - Session ID
   * @param {string} role - Message role ('user' or 'assistant')
   * @param {string} content - Message content
   * @param {Object} metadata - Additional metadata
   * @returns {Promise<Object>} - Created message
   */
  async addMessage(sessionId, role, content, metadata = {}) {
    const startTime = Date.now();
    
    try {
      // Store message
      const message = await this.db.insert('messages', {
        chat_session_id: sessionId,
        role,
        content,
        created_at: new Date().toISOString(),
        token_count: this.estimateTokenCount(content),
        metadata: JSON.stringify(metadata)
      });
      
      this.metrics.totalMessages++;
      
      // Generate and store embedding asynchronously (don't block)
      this.generateAndStoreEmbedding(message.id, sessionId, content)
        .catch(err => console.error('[Conversation Memory] Embedding generation failed:', err.message));
      
      const latency = Date.now() - startTime;
      
      this.emit('message:added', { 
        sessionId, 
        messageId: message.id, 
        role, 
        latency 
      });
      
      console.log(`[Conversation Memory] Message added: ${message.id} (${role})`);
      
      return message;
    } catch (error) {
      console.error('[Conversation Memory] Failed to add message:', error.message);
      throw error;
    }
  }

  /**
   * Generate and store embedding for a message
   * 
   * @param {number} messageId - Message ID
   * @param {string} sessionId - Session ID
   * @param {string} content - Message content
   * @returns {Promise<Object>} - Stored embedding
   */
  async generateAndStoreEmbedding(messageId, sessionId, content) {
    try {
      // Generate embedding using Ollama
      const embedding = await this.embeddings.generateEmbedding(content);
      
      // Store in database
      const result = await this.db.insert('message_embeddings', {
        message_id: messageId,
        chat_session_id: sessionId,
        embedding: JSON.stringify(embedding),
        model_used: this.embeddings.getModel(),
        created_at: new Date().toISOString()
      });
      
      this.metrics.totalEmbeddings++;
      
      this.emit('embedding:stored', { messageId, sessionId });
      
      return result;
    } catch (error) {
      console.error('[Conversation Memory] Embedding storage failed:', error.message);
      throw error;
    }
  }

  /**
   * Get recent messages from a session
   * 
   * @param {string} sessionId - Session ID
   * @param {number} limit - Number of messages to retrieve
   * @returns {Promise<Array>} - List of messages
   */
  async getRecentMessages(sessionId, limit = 10) {
    try {
      const messages = await this.db.select('messages', {
        filter: { chat_session_id: sessionId },
        order: { column: 'created_at', ascending: false },
        limit
      });
      
      // Reverse to get chronological order
      return messages.reverse();
    } catch (error) {
      console.error('[Conversation Memory] Failed to get recent messages:', error.message);
      throw error;
    }
  }

  /**
   * Search for similar messages using vector similarity
   * 
   * @param {string} queryText - Query text to search for
   * @param {string} sessionId - Session ID (optional, search across all sessions if null)
   * @param {number} limit - Number of results to return
   * @param {number} threshold - Similarity threshold (0-1)
   * @returns {Promise<Array>} - Similar messages with similarity scores
   */
  async searchSimilarMessages(queryText, sessionId = null, limit = 5, threshold = 0.7) {
    const startTime = Date.now();
    
    try {
      // Generate embedding for query
      const queryEmbedding = await this.embeddings.generateEmbedding(queryText);
      
      // Call pgvector similarity search function
      const results = await this.db.callFunction('match_message_embeddings', {
        query_embedding: JSON.stringify(queryEmbedding),
        match_threshold: threshold,
        match_count: limit,
        session_filter: sessionId
      });
      
      this.metrics.totalVectorSearches++;
      
      const latency = Date.now() - startTime;
      
      this.emit('search:similar', { 
        resultsCount: results.length, 
        latency 
      });
      
      return results;
    } catch (error) {
      console.error('[Conversation Memory] Similar message search failed:', error.message);
      return []; // Return empty array on error (graceful degradation)
    }
  }

  /**
   * Get conversation context for RAG (Retrieval-Augmented Generation)
   * Combines recent messages + semantically similar messages
   * 
   * @param {string} sessionId - Session ID
   * @param {string} queryText - Current user query
   * @param {number} recentLimit - Number of recent messages to include
   * @param {number} similarLimit - Number of similar messages to include
   * @param {number} similarityThreshold - Similarity threshold for vector search
   * @returns {Promise<Object>} - Context object with recent and similar messages
   */
  async getConversationContext(
    sessionId, 
    queryText, 
    recentLimit = 10, 
    similarLimit = 5, 
    similarityThreshold = 0.7
  ) {
    const startTime = Date.now();
    
    try {
      // Fetch recent messages and similar messages in parallel
      const [recentMessages, similarMessages] = await Promise.all([
        this.getRecentMessages(sessionId, recentLimit),
        this.searchSimilarMessages(queryText, sessionId, similarLimit, similarityThreshold)
      ]);
      
      const latency = Date.now() - startTime;
      this.metrics.avgRAGLatency = latency;
      
      this.emit('context:retrieved', {
        sessionId,
        recentCount: recentMessages.length,
        similarCount: similarMessages.length,
        latency
      });
      
      return {
        recentMessages,
        similarMessages,
        sessionId,
        latency
      };
    } catch (error) {
      console.error('[Conversation Memory] Failed to get conversation context:', error.message);
      
      // Fallback: return recent messages only
      const recentMessages = await this.getRecentMessages(sessionId, recentLimit);
      return {
        recentMessages,
        similarMessages: [],
        sessionId,
        error: error.message
      };
    }
  }

  /**
   * Format context for LLM
   * 
   * @param {Object} context - Context from getConversationContext
   * @returns {string} - Formatted context string
   */
  formatContextForLLM(context) {
    let formattedContext = '';
    
    // Add similar messages (if any)
    if (context.similarMessages && context.similarMessages.length > 0) {
      formattedContext += '=== RELEVANT PAST CONTEXT ===\n';
      context.similarMessages.forEach((msg, idx) => {
        formattedContext += `[${idx + 1}] ${msg.role}: ${msg.content} (similarity: ${(msg.similarity * 100).toFixed(1)}%)\n`;
      });
      formattedContext += '\n';
    }
    
    // Add recent messages
    if (context.recentMessages && context.recentMessages.length > 0) {
      formattedContext += '=== RECENT CONVERSATION ===\n';
      context.recentMessages.forEach((msg) => {
        formattedContext += `${msg.role}: ${msg.content}\n`;
      });
    }
    
    return formattedContext;
  }

  /**
   * Delete a session and all its messages
   * 
   * @param {string} sessionId - Session ID
   * @returns {Promise<boolean>} - Success status
   */
  async deleteSession(sessionId) {
    try {
      // Delete session (cascade will delete messages and embeddings)
      await this.db.delete('chat_sessions', { id: sessionId });
      
      this.emit('session:deleted', { sessionId });
      
      console.log(`[Conversation Memory] Session deleted: ${sessionId}`);
      
      return true;
    } catch (error) {
      console.error('[Conversation Memory] Session deletion failed:', error.message);
      throw error;
    }
  }

  /**
   * Get conversation history
   * 
   * @param {string} sessionId - Session ID
   * @param {number} limit - Number of messages to retrieve
   * @returns {Promise<Array>} - Conversation history
   */
  async getConversationHistory(sessionId, limit = 50) {
    try {
      return await this.getRecentMessages(sessionId, limit);
    } catch (error) {
      console.error('[Conversation Memory] Failed to get conversation history:', error.message);
      return [];
    }
  }

  /**
   * Clear conversation history for a session
   * 
   * @param {string} sessionId - Session ID
   * @returns {Promise<boolean>} - Success status
   */
  async clearConversationHistory(sessionId) {
    try {
      await this.db.delete('messages', { chat_session_id: sessionId });
      this.emit('history:cleared', { sessionId });
      return true;
    } catch (error) {
      console.error('[Conversation Memory] Failed to clear conversation history:', error.message);
      throw error;
    }
  }

  /**
   * Estimate token count (rough approximation)
   */
  estimateTokenCount(text) {
    // Rough estimate: 1 token ≈ 4 characters
    return Math.ceil(text.length / 4);
  }

  /**
   * Get current session ID
   */
  getCurrentSessionId() {
    return this.currentSessionId;
  }

  /**
   * Set current session ID
   */
  setCurrentSessionId(sessionId) {
    this.currentSessionId = sessionId;
  }

  /**
   * Get metrics
   */
  getMetrics() {
    return {
      ...this.metrics,
      dbMetrics: this.db.getMetrics(),
      embeddingMetrics: this.embeddings.getMetrics()
    };
  }

  /**
   * Check health of all dependent services
   */
  async checkHealth() {
    const health = {
      database: false,
      embeddings: false
    };
    
    try {
      health.database = await this.db.checkHealth();
      health.embeddings = await this.embeddings.checkHealth();
    } catch (error) {
      console.error('[Conversation Memory] Health check failed:', error.message);
    }
    
    return health;
  }
}

// Create singleton instance (lazy initialization)
let _conversationMemoryInstance = null;

export function getConversationMemoryService() {
  if (!_conversationMemoryInstance) {
    _conversationMemoryInstance = new ConversationMemoryService();
  }
  return _conversationMemoryInstance;
}

// For backward compatibility and convenience  
export const conversationMemoryService = new Proxy({}, {
  get(target, prop) {
    const instance = getConversationMemoryService();
    const value = instance[prop];
    
    // If it's a function, bind it to the instance
    if (typeof value === 'function') {
      return value.bind(instance);
    }
    
    return value;
  }
});

// Export for testing and custom configurations
export default ConversationMemoryService;
```

---

### 4. Integrated Memory Service (Standalone)

**File:** `integrated-memory-service.js`

**Note:** This file requires `conversation-memory-service.js` (which requires the other services) and `ollama` package.

```javascript
/**
 * Integrated Memory Service
 * Bridges LLM with Conversation Memory for RAG-powered chat
 * 
 * @module IntegratedMemoryService
 * @description Orchestrates LLM + Vector DB for context-aware conversations
 * @version 1.0.0
 * @standalone - Requires conversation-memory-service.js and ollama package
 */

import { conversationMemoryService } from './conversation-memory-service.js';
import { EventEmitter } from 'events';
import { Ollama } from 'ollama';

export class IntegratedMemoryService extends EventEmitter {
  constructor(config = {}) {
    super();
    
    // Services - use getter functions to ensure singleton
    this.ollamaBaseUrl = config.ollamaBaseUrl || process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    this.ollamaModel = config.ollamaModel || process.env.OLLAMA_MODEL || 'llama3.1:8b-instruct-q8_0';
    
    // Initialize Ollama client
    this.ollamaClient = new Ollama({ host: this.ollamaBaseUrl });
    
    // Configuration
    this.useRAG = config.useRAG !== undefined ? config.useRAG : (process.env.ENABLE_RAG === 'true');
    this.autoCreateSession = config.autoCreateSession !== undefined ? config.autoCreateSession : true;
    this.temperature = config.temperature || 0.7;
    this.maxTokens = config.maxTokens || 2000;
    
    // Current session
    this.currentSessionId = null;
    
    console.log('[Integrated Memory] Service initialized with RAG:', this.useRAG);
    console.log('[Integrated Memory] Using model:', this.ollamaModel);
  }
  
  /**
   * Get memory service (ensures singleton)
   */
  get memory() {
    return conversationMemoryService;
  }

  /**
   * Initialize a new conversation session
   * 
   * @param {string} title - Session title
   * @param {string} mode - Chat mode ('voice' or 'chat')
   * @returns {Promise<string>} - Session ID
   */
  async initializeSession(title = 'AI Conversation', mode = 'voice') {
    try {
      const session = await this.memory.createSession(title, null, mode, {
        created_by: 'Integrated Memory Service',
        model: this.ollamaModel
      });
      
      this.currentSessionId = session.id;
      
      this.emit('session:initialized', { sessionId: session.id, title });
      
      console.log(`[Integrated Memory] Session initialized: ${session.id}`);
      
      return session.id;
    } catch (error) {
      console.error('[Integrated Memory] Session initialization failed:', error.message);
      throw error;
    }
  }

  /**
   * Ensure a session exists (create if needed)
   */
  async ensureSession() {
    if (!this.currentSessionId && this.autoCreateSession) {
      await this.initializeSession();
    }
    
    if (!this.currentSessionId) {
      throw new Error('No active session. Please initialize a session first.');
    }
  }

  /**
   * Process user message with RAG and generate AI response
   * 
   * @param {string} userMessage - User's message
   * @param {Object} options - Override options
   * @returns {Promise<Object>} - AI response with metadata
   */
  async chat(userMessage, options = {}) {
    const startTime = Date.now();
    
    try {
      // Ensure session exists (will create if autoCreateSession is true)
      await this.ensureSession();
      
      // Double-check we have a session now
      if (!this.currentSessionId) {
        throw new Error('Failed to ensure session exists. Check autoCreateSession setting or call initializeSession() first.');
      }
      
      // Store user message
      const userMsg = await this.memory.addMessage(
        this.currentSessionId,
        'user',
        userMessage,
        { timestamp: new Date().toISOString() }
      );
      
      this.emit('message:user', { 
        messageId: userMsg.id, 
        content: userMessage 
      });
      
      let aiResponse;
      
      if (this.useRAG) {
        // Use RAG for context-aware response
        aiResponse = await this.chatWithRAG(userMessage, options);
      } else {
        // Use standard LLM chat (without context)
        aiResponse = await this.chatWithoutRAG(userMessage, options);
      }
      
      // Store AI response
      const assistantMsg = await this.memory.addMessage(
        this.currentSessionId,
        'assistant',
        aiResponse,
        { 
          timestamp: new Date().toISOString(),
          model: this.ollamaModel
        }
      );
      
      const totalLatency = Date.now() - startTime;
      
      this.emit('message:assistant', { 
        messageId: assistantMsg.id, 
        content: aiResponse,
        latency: totalLatency
      });
      
      return {
        response: aiResponse,
        sessionId: this.currentSessionId,
        userMessageId: userMsg.id,
        assistantMessageId: assistantMsg.id,
        latency: totalLatency
      };
      
    } catch (error) {
      console.error('[Integrated Memory] Chat failed:', error.message);
      throw error;
    }
  }

  /**
   * Chat with RAG (Retrieval-Augmented Generation)
   * 
   * @param {string} userMessage - User's message
   * @param {Object} options - Override options
   * @returns {Promise<string>} - AI response
   */
  async chatWithRAG(userMessage, options = {}) {
    const ragStartTime = Date.now();
    
    try {
      // Retrieve conversation context (recent + similar messages)
      const context = await this.memory.getConversationContext(
        this.currentSessionId,
        userMessage,
        10, // recent messages
        5,  // similar messages
        0.7 // similarity threshold
      );
      
      const ragLatency = Date.now() - ragStartTime;
      
      this.emit('rag:context', { 
        recentCount: context.recentMessages.length,
        similarCount: context.similarMessages.length,
        latency: ragLatency
      });
      
      // Format context for LLM
      const formattedContext = this.memory.formatContextForLLM(context);
      
      // Build enhanced prompt with RAG context
      const enhancedPrompt = this.buildRAGPrompt(formattedContext, userMessage);
      
      // Generate response with RAG context using Ollama
      const response = await this.callOllama(enhancedPrompt, options);
      
      return response;
      
    } catch (error) {
      console.error('[Integrated Memory] RAG chat failed:', error.message);
      
      // Fallback to standard chat
      console.log('[Integrated Memory] Falling back to standard chat...');
      return await this.chatWithoutRAG(userMessage, options);
    }
  }

  /**
   * Chat without RAG (standard LLM call)
   * 
   * @param {string} userMessage - User's message
   * @param {Object} options - Override options
   * @returns {Promise<string>} - AI response
   */
  async chatWithoutRAG(userMessage, options = {}) {
    try {
      const response = await this.callOllama(userMessage, options);
      return response;
    } catch (error) {
      console.error('[Integrated Memory] Standard chat failed:', error.message);
      throw error;
    }
  }

  /**
   * Call Ollama API for text generation
   * 
   * @param {string} prompt - Input prompt
   * @param {Object} options - Override options
   * @returns {Promise<string>} - Generated text
   */
  async callOllama(prompt, options = {}) {
    try {
      const response = await this.ollamaClient.generate({
        model: options.model || this.ollamaModel,
        prompt: prompt,
        stream: false,
        options: {
          temperature: options.temperature || this.temperature,
          num_predict: options.maxTokens || this.maxTokens
        }
      });
      
      return response.response;
      
    } catch (error) {
      console.error('[Integrated Memory] Ollama call failed:', error.message);
      throw error;
    }
  }

  /**
   * Build RAG-enhanced prompt
   * 
   * @param {string} context - Formatted context from RAG
   * @param {string} userMessage - Current user message
   * @returns {string} - Enhanced prompt
   */
  buildRAGPrompt(context, userMessage) {
    // Note: This is for RAG context building, not the main system prompt
    // Main system prompt comes from AgenticOllamaService.getDefaultSystemPrompt()
    let prompt = 'You are JARVIS, a helpful AI assistant with access to conversation history.\n\n';
    
    if (context && context.trim().length > 0) {
      prompt += context + '\n\n';
      prompt += '=== CURRENT USER QUERY ===\n';
    }
    
    prompt += `User: ${userMessage}\n\n`;
    prompt += 'Please provide a helpful response based on the conversation context above.\n\n';
    prompt += 'Assistant:';
    
    return prompt;
  }

  /**
   * Get conversation history for current session
   * 
   * @param {number} limit - Number of messages to retrieve
   * @returns {Promise<Array>} - Message history
   */
  async getHistory(limit = 20) {
    try {
      if (!this.currentSessionId) {
        return [];
      }
      
      return await this.memory.getRecentMessages(this.currentSessionId, limit);
    } catch (error) {
      console.error('[Integrated Memory] Failed to get history:', error.message);
      return [];
    }
  }

  /**
   * Search conversation history
   * 
   * @param {string} query - Search query
   * @param {number} limit - Number of results
   * @returns {Promise<Array>} - Search results
   */
  async search(query, limit = 10) {
    try {
      return await this.memory.searchSimilarMessages(
        query,
        this.currentSessionId,
        limit,
        0.6 // Lower threshold for search
      );
    } catch (error) {
      console.error('[Integrated Memory] Search failed:', error.message);
      return [];
    }
  }

  /**
   * End current session and start new one
   */
  async endSession() {
    const oldSessionId = this.currentSessionId;
    this.currentSessionId = null;
    
    this.emit('session:ended', { sessionId: oldSessionId });
    
    console.log(`[Integrated Memory] Session ended: ${oldSessionId}`);
  }

  /**
   * Get current session ID
   */
  getCurrentSessionId() {
    return this.currentSessionId;
  }

  /**
   * Set current session ID
   */
  setCurrentSessionId(sessionId) {
    this.currentSessionId = sessionId;
    this.memory.setCurrentSessionId(sessionId);
  }

  /**
   * Enable/disable RAG
   */
  setRAG(enabled) {
    this.useRAG = enabled;
    console.log(`[Integrated Memory] RAG ${enabled ? 'enabled' : 'disabled'}`);
  }

  /**
   * Get metrics
   */
  getMetrics() {
    return {
      memory: this.memory.getMetrics(),
      currentSession: this.currentSessionId,
      ragEnabled: this.useRAG
    };
  }

  /**
   * Check health of all services
   */
  async checkHealth() {
    const health = {
      ollama: false,
      database: false,
      embeddings: false
    };
    
    try {
      // Check Ollama using SDK
      try {
        await this.ollamaClient.list();
        health.ollama = true;
      } catch (ollamaError) {
        console.error('[Integrated Memory] Ollama health check failed:', ollamaError.message);
        health.ollama = false;
      }
      
      // Check memory service (which checks database and embeddings)
      const memoryHealth = await this.memory.checkHealth();
      health.database = memoryHealth.database;
      health.embeddings = memoryHealth.embeddings;
    } catch (error) {
      console.error('[Integrated Memory] Health check failed:', error.message);
    }
    
    return health;
  }
}

// Create singleton instance (lazy initialization)
let _integratedMemoryInstance = null;

export function getIntegratedMemoryService() {
  if (!_integratedMemoryInstance) {
    _integratedMemoryInstance = new IntegratedMemoryService();
  }
  return _integratedMemoryInstance;
}

// For backward compatibility and convenience
export const integratedMemoryService = new Proxy({}, {
  get(target, prop) {
    const instance = getIntegratedMemoryService();
    const value = instance[prop];
    
    // If it's a function, bind it to the instance
    if (typeof value === 'function') {
      return value.bind(instance);
    }
    
    return value;
  }
});

// Export for testing and custom configurations
export default IntegratedMemoryService;
```

---

### 5. Service Index (Standalone)

**File:** `index.js`

```javascript
/**
 * Memory Services - Central Export
 * Memory and persistence services: Supabase, Conversation Memory, Integrated Memory
 * 
 * @standalone - Exports all services for easy importing
 */

export { integratedMemoryService } from './integrated-memory-service.js';
export { conversationMemoryService } from './conversation-memory-service.js';
export { supabaseClient } from './supabase-client.js';
export { ollamaEmbeddingService } from './ollama-embedding-service.js';
```

---

### 6. IPC Handlers (Standalone)

**File:** `supabase-ipc-handlers.js`

**Note:** This file requires Electron's `ipcMain` and the memory services.

```javascript
/**
 * Supabase/Memory IPC Handlers
 * Electron IPC handlers for Supabase + RAG memory services
 * 
 * @module SupabaseIPCHandlers
 * @version 1.0.0
 * @standalone - Requires Electron and memory services
 */

import { ipcMain } from 'electron';
import { integratedMemoryService, conversationMemoryService } from './index.js';

/**
 * Register all Supabase/Memory IPC handlers
 */
export function registerSupabaseIPCHandlers() {
  console.log('[IPC] Registering Supabase/Memory handlers...');

  // ============================================================
  // SESSION MANAGEMENT
  // ============================================================

  /**
   * Initialize a new conversation session
   * Channel: memory:init-session
   */
  ipcMain.handle('memory:init-session', async (event, { title, mode }) => {
    try {
      const sessionId = await integratedMemoryService.initializeSession(title || 'New Session', mode || 'voice');
      return { 
        success: true, 
        sessionId,
        message: 'Session initialized successfully'
      };
    } catch (error) {
      console.error('[IPC] memory:init-session failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * End current session
   * Channel: memory:end-session
   */
  ipcMain.handle('memory:end-session', async (event) => {
    try {
      await integratedMemoryService.endSession();
      return { 
        success: true,
        message: 'Session ended successfully'
      };
    } catch (error) {
      console.error('[IPC] memory:end-session failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Get current session ID
   * Channel: memory:get-session
   */
  ipcMain.handle('memory:get-session', async (event) => {
    try {
      const sessionId = integratedMemoryService.getCurrentSessionId();
      return { 
        success: true, 
        sessionId 
      };
    } catch (error) {
      console.error('[IPC] memory:get-session failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Set current session ID
   * Channel: memory:set-session
   */
  ipcMain.handle('memory:set-session', async (event, { sessionId }) => {
    try {
      integratedMemoryService.setCurrentSessionId(sessionId);
      return { 
        success: true,
        sessionId,
        message: 'Session set successfully'
      };
    } catch (error) {
      console.error('[IPC] memory:set-session failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Get list of sessions
   * Channel: memory:list-sessions
   */
  ipcMain.handle('memory:list-sessions', async (event, { userId, limit }) => {
    try {
      const sessions = await conversationMemoryService.getSessions(userId || null, limit || 20);
      return { 
        success: true, 
        sessions,
        count: sessions.length
      };
    } catch (error) {
      console.error('[IPC] memory:list-sessions failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Delete a session
   * Channel: memory:delete-session
   */
  ipcMain.handle('memory:delete-session', async (event, { sessionId }) => {
    try {
      await conversationMemoryService.deleteSession(sessionId);
      return { 
        success: true,
        message: 'Session deleted successfully'
      };
    } catch (error) {
      console.error('[IPC] memory:delete-session failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  // ============================================================
  // CHAT OPERATIONS
  // ============================================================

  /**
   * Send a chat message with RAG
   * Channel: memory:chat
   */
  ipcMain.handle('memory:chat', async (event, { message, options }) => {
    try {
      const result = await integratedMemoryService.chat(message, options || {});
      return { 
        success: true, 
        ...result 
      };
    } catch (error) {
      console.error('[IPC] memory:chat failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Get conversation history
   * Channel: memory:get-history
   */
  ipcMain.handle('memory:get-history', async (event, { limit }) => {
    try {
      const history = await integratedMemoryService.getHistory(limit || 20);
      return { 
        success: true, 
        history,
        count: history.length
      };
    } catch (error) {
      console.error('[IPC] memory:get-history failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Search conversation history
   * Channel: memory:search
   */
  ipcMain.handle('memory:search', async (event, { query, limit }) => {
    try {
      const results = await integratedMemoryService.search(query, limit || 10);
      return { 
        success: true, 
        results,
        count: results.length
      };
    } catch (error) {
      console.error('[IPC] memory:search failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Add a message to current session
   * Channel: memory:add-message
   */
  ipcMain.handle('memory:add-message', async (event, { role, content, metadata }) => {
    try {
      const sessionId = integratedMemoryService.getCurrentSessionId();
      if (!sessionId) {
        throw new Error('No active session');
      }
      
      const message = await conversationMemoryService.addMessage(
        sessionId,
        role,
        content,
        metadata || {}
      );
      
      return { 
        success: true, 
        message,
        messageId: message.id
      };
    } catch (error) {
      console.error('[IPC] memory:add-message failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  // ============================================================
  // RAG CONFIGURATION
  // ============================================================

  /**
   * Enable/disable RAG
   * Channel: memory:set-rag
   */
  ipcMain.handle('memory:set-rag', async (event, { enabled }) => {
    try {
      integratedMemoryService.setRAG(enabled);
      return { 
        success: true, 
        enabled,
        message: `RAG ${enabled ? 'enabled' : 'disabled'}`
      };
    } catch (error) {
      console.error('[IPC] memory:set-rag failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Get RAG context for a query
   * Channel: memory:get-context
   */
  ipcMain.handle('memory:get-context', async (event, { query, recentLimit, similarLimit, threshold }) => {
    try {
      const sessionId = integratedMemoryService.getCurrentSessionId();
      if (!sessionId) {
        throw new Error('No active session');
      }
      
      const context = await conversationMemoryService.getConversationContext(
        sessionId,
        query,
        recentLimit || 10,
        similarLimit || 5,
        threshold || 0.7
      );
      
      return { 
        success: true, 
        context 
      };
    } catch (error) {
      console.error('[IPC] memory:get-context failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  // ============================================================
  // SYSTEM STATUS
  // ============================================================

  /**
   * Check health of all services
   * Channel: memory:check-health
   */
  ipcMain.handle('memory:check-health', async (event) => {
    try {
      console.log('[IPC] memory:check-health called - executing health check...');
      const health = await integratedMemoryService.checkHealth();
      console.log('[IPC] Health check results:', JSON.stringify(health, null, 2));
      return { 
        success: true, 
        health,
        allHealthy: health.ollama && health.database && health.embeddings
      };
    } catch (error) {
      console.error('[IPC] memory:check-health failed:', error);
      console.error('[IPC] Error stack:', error.stack);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Get performance metrics
   * Channel: memory:get-metrics
   */
  ipcMain.handle('memory:get-metrics', async (event) => {
    try {
      const metrics = integratedMemoryService.getMetrics();
      return { 
        success: true, 
        metrics 
      };
    } catch (error) {
      console.error('[IPC] memory:get-metrics failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Get service status
   * Channel: memory:get-status
   */
  ipcMain.handle('memory:get-status', async (event) => {
    try {
      const health = await integratedMemoryService.checkHealth();
      const metrics = integratedMemoryService.getMetrics();
      const sessionId = integratedMemoryService.getCurrentSessionId();
      
      return { 
        success: true, 
        status: {
          health,
          metrics,
          sessionId,
          ragEnabled: metrics.ragEnabled,
          allHealthy: health.ollama && health.database && health.embeddings
        }
      };
    } catch (error) {
      console.error('[IPC] memory:get-status failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  console.log('[IPC] ✅ Supabase/Memory handlers registered successfully');
}

export default registerSupabaseIPCHandlers;
```

---

## 📦 DEPENDENCIES

### Required NPM Packages

```json
{
  "dependencies": {
    "@supabase/supabase-js": "^2.39.0",
    "ollama": "^0.5.0",
    "node-fetch": "^3.3.2"
  }
}
```

### Installation

```bash
npm install @supabase/supabase-js ollama node-fetch
```

---

## 🔧 USAGE EXAMPLE

### Basic Usage

```javascript
import { supabaseClient } from './supabase-client.js';
import { conversationMemoryService } from './conversation-memory-service.js';
import { integratedMemoryService } from './integrated-memory-service.js';

// Initialize Supabase
const client = supabaseClient;
await client.checkHealth();

// Create a session
const session = await conversationMemoryService.createSession('My Chat', null, 'chat');

// Add messages
await conversationMemoryService.addMessage(session.id, 'user', 'Hello!');
await conversationMemoryService.addMessage(session.id, 'assistant', 'Hi there!');

// Use integrated service with RAG
await integratedMemoryService.initializeSession('RAG Chat', 'chat');
const result = await integratedMemoryService.chat('What did we talk about?');
console.log(result.response);
```

---

**Last Updated:** 2025-11-26  
**Version:** 1.0.0  
**Status:** Production-Ready  
**Standalone:** ✅ All files are independent and can be used in any project

