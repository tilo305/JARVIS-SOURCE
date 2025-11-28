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

export class IntegratedMemoryService extends EventEmitter {
  constructor(config = {}) {
    super();
    
    // Use AgenticOllamaService (required - no fallback to ollama package)
    this.ollamaService = config.ollamaService || null;
    
    // Services - use getter functions to ensure singleton
    this.ollamaBaseUrl = config.ollamaBaseUrl || process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    this.ollamaModel = config.ollamaModel || process.env.OLLAMA_MODEL || 'llama3.1:8b-instruct-q8_0';
    
    // Configuration
    this.useRAG = config.useRAG !== undefined ? config.useRAG : (process.env.ENABLE_RAG === 'true');
    this.autoCreateSession = config.autoCreateSession !== undefined ? config.autoCreateSession : true;
    this.temperature = config.temperature || 0.7;
    this.maxTokens = config.maxTokens || 2000;
    
    // Current session
    this.currentSessionId = null;
    
    console.log('[Integrated Memory] Service initialized with RAG:', this.useRAG);
    console.log('[Integrated Memory] Using model:', this.ollamaModel);
    console.log('[Integrated Memory] Using AgenticOllamaService:', this.ollamaService ? 'Yes' : 'No (must be injected via setOllamaService())');
  }
  
  /**
   * Set the Ollama service (AgenticOllamaService instance)
   * @param {AgenticOllamaService} ollamaService - The AgenticOllamaService instance
   */
  setOllamaService(ollamaService) {
    this.ollamaService = ollamaService;
    console.log('[Integrated Memory] Ollama service updated to use AgenticOllamaService');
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
   * Uses AgenticOllamaService (required - no fallback to ollama package)
   * 
   * @param {string} prompt - Input prompt
   * @param {Object} options - Override options
   * @returns {Promise<string>} - Generated text
   */
  async callOllama(prompt, options = {}) {
    try {
      // Use AgenticOllamaService - it now has all the methods we need
      if (this.ollamaService) {
        // Try chat() method first (preferred for conversation context)
        if (typeof this.ollamaService.chat === 'function') {
          const chatOptions = {
            temperature: options.temperature || this.temperature,
            maxTokens: options.maxTokens || this.maxTokens,
            model: options.model || this.ollamaModel,
            stream: false, // Non-streaming for memory service
            ...options
          };
          
          const response = await this.ollamaService.chat(prompt, chatOptions);
          return response;
        }
        
        // Use generate() method if chat() not available
        if (typeof this.ollamaService.generate === 'function') {
          const generateOptions = {
            model: options.model || this.ollamaModel,
            prompt: prompt,
            stream: false,
            options: {
              temperature: options.temperature || this.temperature,
              num_predict: options.maxTokens || this.maxTokens
            }
          };
          
          const response = await this.ollamaService.generate(generateOptions);
          return response.response;
        }
      }
      
      // If no ollamaService is available, throw a helpful error
      throw new Error(
        'Ollama service not available. Please provide an AgenticOllamaService instance ' +
        'via setOllamaService().'
      );
      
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
      // Check Ollama using AgenticOllamaService if available
      if (this.ollamaService && typeof this.ollamaService.checkHealth === 'function') {
        try {
          await this.ollamaService.checkHealth();
          health.ollama = true;
        } catch (ollamaError) {
          console.error('[Integrated Memory] Ollama health check failed:', ollamaError.message);
          health.ollama = false;
        }
      } else if (this.ollamaService && typeof this.ollamaService.ensureHealthy === 'function') {
        try {
          await this.ollamaService.ensureHealthy();
          health.ollama = true;
        } catch (ollamaError) {
          // Expected when service is not available - use appropriate log level
          const isTestEnv = process.env.NODE_ENV === 'test' || typeof jest !== 'undefined';
          if (isTestEnv && process.env.DEBUG_HEALTH_CHECKS !== 'true') {
            // Suppress in test environments unless explicitly debugging
          } else {
            console.error('[Integrated Memory] Ollama health check failed:', ollamaError.message);
          }
          health.ollama = false;
        }
      } else {
        // Use AgenticOllamaService's list() method for health check
        // This should always work if AgenticOllamaService is available
        if (this.ollamaService && typeof this.ollamaService.list === 'function') {
          try {
            await this.ollamaService.list();
            health.ollama = true;
          } catch (ollamaError) {
            // Expected when service is not available - use appropriate log level
            const isTestEnv = process.env.NODE_ENV === 'test' || typeof jest !== 'undefined';
            if (isTestEnv && process.env.DEBUG_HEALTH_CHECKS !== 'true') {
              // Suppress in test environments unless explicitly debugging
            } else {
              console.error('[Integrated Memory] Ollama health check failed:', ollamaError.message);
            }
            health.ollama = false;
          }
        } else {
          // No ollama service available - this is expected if not injected
          health.ollama = false;
          const isTestEnv = process.env.NODE_ENV === 'test' || typeof jest !== 'undefined';
          if (isTestEnv && process.env.DEBUG_HEALTH_CHECKS === 'true') {
            console.warn('[Integrated Memory] Ollama service not available (expected if not injected)');
          }
        }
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
