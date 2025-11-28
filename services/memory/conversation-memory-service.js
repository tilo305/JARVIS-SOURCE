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
