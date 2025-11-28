/**
 * AgenticOllamaService - Standalone AI Service with Agentic Design Patterns
 * Combines Ollama LLM with AgenticFramework for enhanced capabilities
 *
 * @module AgenticOllamaService
 * @version 3.0.0
 */

import { EventEmitter } from 'events';
import { Readable } from 'stream';
import { readFile } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { AgenticFramework } from './agentic-framework.js';
import { QueryClassifier } from './query-classifier.js';

// Optional logging
let log = console;
try {
  const electronLog = await import('electron-log');
  log = electronLog.default || console;
} catch (e) {
  log = console;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export class AgenticOllamaService extends EventEmitter {
  constructor(config = {}) {
    super();

    // ==================== OLLAMA BASE CONFIGURATION ====================
    
    // API Configuration
    this.baseUrl = config.baseUrl || process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    this.model = config.model || process.env.OLLAMA_MODEL_VOICE || process.env.OLLAMA_MODEL || 'llama3.1:8b-instruct-q8_0';
    this.timeout = config.timeout || parseInt(process.env.OLLAMA_TIMEOUT) || 30000;

    // Model switching support
    this.currentModelType = 'voice';

    // Conversation state
    this.conversationHistory = [];
    this.systemPrompt = config.systemPrompt || process.env.JARVIS_SYSTEM_PROMPT || this.getDefaultSystemPrompt();
    this.maxHistoryLength = config.maxHistoryLength || 10;
    
    // System prompt file path (optional - can be null)
    this.systemPromptPath = config.systemPromptPath || null;

    // Query classification for adaptive response length
    this.queryClassifier = new QueryClassifier();

    // Request options - OPTIMIZED FOR QUERY CLASSIFIER DYNAMIC RESPONSES
    this.options = {
      temperature: config.temperature || parseFloat(process.env.JARVIS_TEMPERATURE) || 0.5,
      num_predict: config.maxTokens || parseInt(process.env.JARVIS_MAX_TOKENS) || 150,
      top_p: config.topP || 0.7,
      top_k: config.topK || 10,
      num_ctx: config.contextWindow || parseInt(process.env.JARVIS_CONTEXT_WINDOW) || 2048,
      repeat_penalty: config.repeatPenalty || 1.5,
      stop: config.stopSequences || ['\n\n', 'User:', 'Human:', '\n']
    };

    // Expose config for compatibility
    this.config = {
      temperature: this.options.temperature,
      maxTokens: this.options.num_predict,
      topP: this.options.top_p,
      topK: this.options.top_k,
      contextWindow: this.options.num_ctx,
      repeatPenalty: this.options.repeat_penalty,
      stop: this.options.stop
    };

    // Health monitoring
    this.healthy = false;
    this.lastHealthCheck = null;

    // Performance metrics
    this.metrics = {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      totalLatency: 0,
      totalTokens: 0,
      avgTTFB: 0,
      totalTTFB: 0,
      minTTFB: Infinity,
      maxTTFB: 0
    };

    // ==================== AGENTIC FRAMEWORK ====================

    // Initialize agentic framework
    this.agenticFramework = new AgenticFramework({
      enableToolUse: config.enableToolUse !== false,
      enablePlanning: config.enablePlanning !== false,
      enableReflection: config.enableReflection !== false,
      enableRouting: config.enableRouting !== false,
      enableGuardrails: config.enableGuardrails !== false,
      enableReasoning: config.enableReasoning !== false,
      enableHITL: config.enableHITL !== false,
      enableRAG: config.enableRAG !== false,
      enableParallelization: config.enableParallelization !== false,
      enablePromptChaining: config.enablePromptChaining !== false,
      ...config.agenticConfig
    });

    // Initialize system prompt
    this.initializeConversation();

    // Register default tools
    this.registerDefaultTools();

    // Register default routes
    this.registerDefaultRoutes();

    // Set up event forwarding
    this.setupEventForwarding();

    log.info(`[AgenticOllama] Service initialized with model: ${this.model}`);
    log.info('[AgenticOllama] Agentic capabilities enabled');
    
    // Emit ready event after initialization
    // Note: Health check will be performed separately, this just indicates service is ready
    this.emit('ready', {
      model: this.model,
      baseUrl: this.baseUrl,
      timestamp: new Date()
    });
  }

  // ==================== SYSTEM PROMPT METHODS ====================

  /**
   * Get default system prompt
   */
  getDefaultSystemPrompt() {
    return `You are an advanced AI assistant. You are highly intelligent, efficient, and supportive.`;
  }

  /**
   * Get current date/time in readable format
   */
  getCurrentDateTime() {
    const now = new Date();
    return now.toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short'
    });
  }

  /**
   * Load system prompt from file (optional)
   * If systemPromptPath is not set, returns false
   */
  async loadSystemPrompt() {
    if (!this.systemPromptPath) {
      log.warn('[AgenticOllama] System prompt path not configured, using default');
      return false;
    }

    try {
      let prompt = await readFile(this.systemPromptPath, 'utf8');

      const dateTime = this.getCurrentDateTime();

      // Replace date/time placeholders
      prompt = prompt.replace(/\{\{\s*\$now\s*\}\}/gi, dateTime);
      prompt = prompt.replace(/\{\{\s*\$NOW\s*\}\}/gi, dateTime);
      prompt = prompt.replace(/\{\s*\$NOW\s*\}/gi, dateTime);
      prompt = prompt.replace(/\{\s*\$now\s*\}/gi, dateTime);

      this.systemPrompt = prompt.trim();

      // Update conversation history
      if (this.conversationHistory.length > 0 && this.conversationHistory[0].role === 'system') {
        this.conversationHistory[0].content = this.systemPrompt;
      } else {
        this.initializeConversation();
      }

      log.info('[AgenticOllama] System prompt loaded from file');
      return true;
    } catch (error) {
      log.warn('[AgenticOllama] Failed to load system prompt from file, using default:', error.message);
      return false;
    }
  }

  /**
   * Update system prompt with current date/time
   */
  updateSystemPromptDateTime() {
    const dateTime = this.getCurrentDateTime();
    const dateTimeInjection = `\n\n# CURRENT CONTEXT\nCurrent Date and Time: ${dateTime}\n`;

    if (this.conversationHistory.length > 0 && this.conversationHistory[0].role === 'system') {
      let basePrompt = this.conversationHistory[0].content;

      // Replace placeholders
      basePrompt = basePrompt.replace(/\{\{\s*\$now\s*\}\}/gi, dateTime);
      basePrompt = basePrompt.replace(/\{\{\s*\$NOW\s*\}\}/gi, dateTime);
      basePrompt = basePrompt.replace(/\{\s*\$NOW\s*\}/gi, dateTime);
      basePrompt = basePrompt.replace(/\{\s*\$now\s*\}/gi, dateTime);

      // Remove previous injection
      basePrompt = basePrompt.replace(/# CURRENT CONTEXT[\s\S]*?(?=\n\n|$)/, '');
      this.conversationHistory[0].content = basePrompt + dateTimeInjection;
    }
  }

  /**
   * Initialize conversation with system prompt
   */
  initializeConversation() {
    this.conversationHistory = [
      {
        role: 'system',
        content: this.systemPrompt
      }
    ];
    log.info('[AgenticOllama] Conversation initialized with system prompt');
  }

  // ==================== HEALTH & MONITORING ====================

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

        this.emit('health_check', {
          healthy: true,
          timestamp: new Date()
        });

        return true;
      }

      this.healthy = false;
      return false;
    } catch (error) {
      log.error('[AgenticOllama] Health check failed:', error.message);
      this.healthy = false;

      this.emit('health_check', {
        healthy: false,
        error: error.message,
        timestamp: new Date()
      });

      return false;
    }
  }

  /**
   * Ensure service is healthy before making requests
   */
  async ensureHealthy() {
    const needsCheck = !this.lastHealthCheck ||
                       (Date.now() - this.lastHealthCheck.getTime() > 60000);

    if (!this.healthy || needsCheck) {
      try {
        const isHealthy = await this.checkHealth();
        if (!isHealthy) {
          log.warn('[AgenticOllama] Health check failed, but allowing request to proceed');
          this.healthy = false;
        } else {
          this.healthy = true;
        }
      } catch (error) {
        log.warn('[AgenticOllama] Health check error (non-blocking):', error.message);
        this.healthy = false;
      }
    }
  }

  // ==================== MAIN CHAT METHOD WITH AGENTIC ENHANCEMENTS ====================

  /**
   * Enhanced chat with agentic capabilities
   * Main entry point for all AI interactions
   */
  async chat(userMessage, options = {}) {
    try {
      // Apply guardrails (input)
      if (this.agenticFramework.config?.enableGuardrails !== false) {
        const inputCheck = await this.agenticFramework.applyGuardrails(userMessage, 'input');
        if (inputCheck?.blocked || !inputCheck?.passed) {
          return inputCheck?.fallback || 'I cannot process that request.';
        }
      }

      // Route input (intent classification)
      let routing = null;
      if (this.agenticFramework.config?.enableRouting !== false) {
        routing = await this.agenticFramework.route(userMessage);
        log.info(`[AgenticOllama] Query routed as: ${routing?.route || 'general'}`);
      }

      // CRITICAL: Dynamic token adjustment based on query type
      const dynamicOptions = { ...options };
      
      // Check if this is a greeting
      const isGreeting = userMessage.includes('[WAKE WORD ACTIVATED') || 
                        userMessage.includes('[FIRST INTERACTION') ||
                        options.isFirstTurn === true ||
                        options.isTimeoutAcknowledgment === true;
      
      if (isGreeting) {
        dynamicOptions.temperature = options.temperature || 0.3;
        log.info(`[AgenticOllama] Greeting detected - using temperature 0.3 for consistency`);
      }

      // Check for tool use
      let toolResults = [];
      if (routing && routing.handler) {
        try {
          const toolResult = await routing.handler(userMessage);
          toolResults.push({ tool: routing.route, success: true, result: toolResult });
        } catch (error) {
          toolResults.push({ tool: routing.route, success: false, error: error.message });
        }
      }

      // Build enhanced context
      let enhancedMessage = userMessage;
      if (toolResults.length > 0 && toolResults[0].success && toolResults[0].result) {
        enhancedMessage = `${userMessage}\n\nTool Result: ${JSON.stringify(toolResults[0].result)}`;
      }

      // Call base chat method with dynamic options
      const response = await this.chatBase(enhancedMessage, dynamicOptions);

      // Apply guardrails (output)
      if (this.agenticFramework.config?.enableGuardrails !== false) {
        const outputCheck = await this.agenticFramework.applyGuardrails(response, 'output');
        if (outputCheck?.blocked || !outputCheck?.passed) {
          return outputCheck?.fallback || 'I cannot provide that response.';
        }
      }

      return response;

    } catch (error) {
      log.error('[AgenticOllama] Chat error:', error);
      // Use agentic exception handling
      if (this.agenticFramework.config?.enableExceptionHandling !== false) {
        const recovery = await this.agenticFramework.handleException?.(error, {
          userMessage,
          retryAction: () => this.chatBase(userMessage, options)
        });
        return recovery?.fallback || 'I encountered an error processing your request.';
      }
      throw error;
    }
  }

  /**
   * Base chat method (without agentic layer)
   * Handles direct LLM communication
   */
  async chatBase(userMessage, options = {}) {
    const startTime = Date.now();

    try {
      // Ensure service is healthy
      await this.ensureHealthy();

      // Update date/time in system prompt
      this.updateSystemPromptDateTime();

      // Sanitize input
      let sanitizedMessage = this.sanitizeInput(userMessage);
      
      // CRITICAL: First response greeting detection
      const isFirstTurn = this.conversationHistory.length === 1 && 
                          this.conversationHistory[0].role === 'system';
      
      if (isFirstTurn && options.isFirstTurn !== false) {
        sanitizedMessage = `[FIRST INTERACTION - ALWAYS GREET AND ACKNOWLEDGE FIRST] ${sanitizedMessage}`;
        log.info('[AgenticOllama] First turn detected - prepending greeting instruction');
      }

      // Add user message to history
      this.conversationHistory.push({
        role: 'user',
        content: sanitizedMessage
      });

      // Maintain history length
      this.trimHistory();

      // Classify query for adaptive response parameters
      const classification = this.queryClassifier.classify(sanitizedMessage);
      log.info(`[AgenticOllama] Query classified as: ${classification.type} (${classification.maxTokens} tokens)`);

      // Prepare request with classification-based parameters
      const requestOptions = { 
        ...this.options, 
        num_predict: options.maxTokens || options.num_predict || classification.maxTokens,
        temperature: options.temperature !== undefined ? options.temperature : classification.temperature,
        stop: options.stopSequences || options.stop || classification.stopTokens,
        ...options 
      };

      // Ensure conversation history is initialized
      if (!this.conversationHistory || this.conversationHistory.length === 0) {
        log.warn('[AgenticOllama] Conversation history empty, initializing...');
        this.initializeConversation();
      }

      const requestBody = {
        model: this.model,
        messages: this.conversationHistory,
        stream: options.stream !== undefined ? options.stream : true,
        options: requestOptions
      };

      // Make request
      this.metrics.totalRequests++;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const requestUrl = `${this.baseUrl}/api/chat`;

      let response;
      try {
        response = await fetch(requestUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody),
          signal: controller.signal
        });

        clearTimeout(timeoutId);
      } catch (fetchError) {
        clearTimeout(timeoutId);

        if (fetchError.name === 'AbortError' || fetchError.message.includes('aborted')) {
          throw new Error(`Ollama request timeout after ${this.timeout}ms`);
        }

        throw fetchError;
      }

      if (!response.ok) {
        let errorBody = '';
        try {
          errorBody = await response.text();
          log.error('[AgenticOllama] Error response body:', errorBody);
        } catch (e) {
          log.error('[AgenticOllama] Could not read error response body');
        }

        throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
      }

      let fullResponse = '';

      if (requestBody.stream) {
        fullResponse = await this.handleStreamingResponse(response, startTime);
      } else {
        const data = await response.json();
        fullResponse = data.message?.content || '';
      }

      // Add assistant response to history
      this.conversationHistory.push({
        role: 'assistant',
        content: fullResponse
      });

      // Update metrics
      const latency = Date.now() - startTime;
      this.metrics.successfulRequests++;
      this.metrics.totalLatency += latency;
      this.metrics.totalTokens += this.estimateTokens(fullResponse);

      this.emit('response', {
        userMessage: sanitizedMessage,
        aiResponse: fullResponse,
        latency,
        timestamp: new Date()
      });

      return fullResponse;

    } catch (error) {
      this.metrics.failedRequests++;

      log.error('[AgenticOllama] Chat error:', error);
      log.error('[AgenticOllama] Error details:', {
        type: error.constructor.name,
        message: error.message,
        baseUrl: this.baseUrl,
        model: this.model,
        healthy: this.healthy
      });

      this.emit('error', {
        error,
        userMessage,
        timestamp: new Date()
      });

      return this.getFallbackResponse();
    }
  }

  /**
   * Handle streaming response with TTFB tracking
   * Supports both Web Streams API (Node.js 18+ fetch) and Node.js streams
   */
  async handleStreamingResponse(response, startTime) {
    return new Promise(async (resolve, reject) => {
      let fullResponse = '';
      let buffer = '';
      let firstTokenTime = null;
      let tokenCount = 0;

      // Validate response body
      if (!response.body) {
        reject(new Error('Response body is null'));
        return;
      }

      // Detect stream type and convert if needed
      let stream;
      if (typeof response.body.on === 'function') {
        // Already a Node.js stream (Node.js < 18 or custom fetch)
        stream = response.body;
      } else if (typeof response.body.getReader === 'function') {
        // Web Streams API (Node.js 18+ fetch) - convert to Node.js stream
        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        stream = new Readable({
          async read() {
            try {
              const { done, value } = await reader.read();
              if (done) {
                this.push(null); // End stream
              } else {
                this.push(decoder.decode(value, { stream: true }));
              }
            } catch (error) {
              this.destroy(error);
            }
          }
        });
      } else {
        reject(new Error('Unknown stream type: ' + typeof response.body));
        return;
      }

      stream.on('data', (chunk) => {
        buffer += chunk.toString();
        const lines = buffer.split('\n');

        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.trim()) continue;

          try {
            const data = JSON.parse(line);

            if (data.message?.content) {
              const content = data.message.content;

              // Track TTFB (Time To First Byte)
              if (!firstTokenTime && content) {
                firstTokenTime = Date.now();
                const ttfb = firstTokenTime - startTime;

                this.metrics.totalTTFB += ttfb;
                this.metrics.minTTFB = Math.min(this.metrics.minTTFB, ttfb);
                this.metrics.maxTTFB = Math.max(this.metrics.maxTTFB, ttfb);

                log.info(`[AgenticOllama] ⚡ TTFB: ${ttfb}ms`);

                this.emit('ttfb', {
                  ttfb,
                  timestamp: new Date()
                });
              }

              fullResponse += content;
              tokenCount++;

              this.emit('token', {
                content,
                fullResponse,
                done: data.done || false,
                tokenCount
              });

              if (this.shouldSendToTTS(fullResponse)) {
                this.emit('sentence', {
                  content: fullResponse,
                  done: data.done || false
                });
              }
            }

            if (data.done) {
              const totalTime = Date.now() - startTime;
              const ttfb = firstTokenTime ? firstTokenTime - startTime : totalTime;
              const tokensPerSecond = tokenCount > 0 ? (tokenCount / totalTime * 1000).toFixed(1) : 0;

              this.emit('complete', {
                fullResponse,
                metrics: {
                  ...data,
                  totalTime,
                  ttfb,
                  tokenCount,
                  tokensPerSecond
                }
              });

              resolve(fullResponse);
            }
          } catch (e) {
            log.warn('[AgenticOllama] Failed to parse chunk:', e.message);
          }
        }
      });

      stream.on('end', () => {
        if (fullResponse) {
          resolve(fullResponse);
        } else {
          reject(new Error('Stream ended without response'));
        }
      });

      stream.on('error', (error) => {
        reject(error);
      });
    });
  }

  /**
   * Determine if text should be sent to TTS
   */
  shouldSendToTTS(text) {
    return /[.!?]\s*$/.test(text);
  }

  /**
   * Sanitize user input
   */
  sanitizeInput(text) {
    if (typeof text !== 'string') {
      return '';
    }

    return text
      .replace(/[<>]/g, '')
      .replace(/javascript:/gi, '')
      .trim()
      .slice(0, 1000);
  }

  /**
   * Trim conversation history
   */
  trimHistory() {
    if (this.conversationHistory.length > this.maxHistoryLength + 1) {
      const systemPrompt = this.conversationHistory[0];
      const recentMessages = this.conversationHistory.slice(-(this.maxHistoryLength));
      this.conversationHistory = [systemPrompt, ...recentMessages];
    }
  }

  /**
   * Estimate token count
   */
  estimateTokens(text) {
    return Math.ceil(text.length / 4);
  }

  /**
   * Get fallback response for errors
   */
  getFallbackResponse() {
    const fallbacks = [
      "I apologize, but I'm experiencing technical difficulties at the moment.",
      "I'm having trouble processing that request. Could you try again?",
      "My systems are temporarily unavailable. Please try again shortly.",
      "I seem to be encountering an issue. Let me know if you'd like to try again."
    ];

    return fallbacks[Math.floor(Math.random() * fallbacks.length)];
  }

  // ==================== MODEL MANAGEMENT ====================

  /**
   * Switch to a different model dynamically
   */
  async switchModel(modelName) {
    log.info(`[AgenticOllama] Switching model from ${this.model} to ${modelName}`);

    const oldModel = this.model;
    this.model = modelName;

    try {
      await this.checkHealth();

      if (!this.healthy) {
        throw new Error('Model health check failed - model may not exist');
      }

      this.emit('model-switched', {
        from: oldModel,
        to: modelName,
        timestamp: new Date()
      });
      this.emit('model:changed', {
        from: oldModel,
        to: modelName,
        timestamp: new Date()
      });

      log.info(`[AgenticOllama] ✅ Switched to model: ${modelName}`);

      return {
        success: true,
        oldModel,
        newModel: modelName,
        healthy: this.healthy
      };
    } catch (error) {
      this.model = oldModel;
      log.error(`[AgenticOllama] ❌ Failed to switch model, rolled back to ${oldModel}:`, error);

      throw new Error(`Model switch failed: ${error.message}`);
    }
  }

  /**
   * Switch model type using environment variables
   */
  async switchModelType(modelType) {
    const modelMap = {
      'voice': process.env.OLLAMA_MODEL_VOICE || process.env.OLLAMA_MODEL || 'llama3.1:8b-instruct-q8_0',
      'chat': process.env.OLLAMA_MODEL_CHAT || process.env.OLLAMA_MODEL || 'llama3.1:8b-instruct-q8_0',
      'reasoning': process.env.OLLAMA_MODEL_REASONING || 'deepseek-r1:7b',
      'creative': process.env.OLLAMA_MODEL_CREATIVE || 'llama3.3:70b'
    };

    const modelName = modelMap[modelType];
    if (!modelName) {
      throw new Error(`Unknown model type: ${modelType}`);
    }

    const oldModel = this.model;
    const result = await this.switchModel(modelName);

    if (!result.success) {
      throw new Error(result.error || 'Model switch failed');
    }

    this.currentModelType = modelType;

    this.emit('model-switched', {
      from: oldModel,
      to: this.model,
      type: modelType,
      timestamp: new Date()
    });
    this.emit('model:changed', {
      from: oldModel,
      to: this.model,
      type: modelType,
      timestamp: new Date()
    });

    log.info(`[AgenticOllama] Switched to ${modelType} model: ${this.model}`);

    return { success: true, model: this.model, type: modelType };
  }

  /**
   * Get current model information
   */
  getModelInfo() {
    return {
      name: this.model,
      type: this.currentModelType,
      baseUrl: this.baseUrl,
      healthy: this.healthy,
      metrics: this.metrics
    };
  }

  /**
   * List available models from Ollama server
   */
  async listModels() {
    try {
      const response = await fetch(`${this.baseUrl}/api/tags`);
      const data = await response.json();
      return data.models || [];
    } catch (error) {
      log.error('[AgenticOllama] Failed to list models:', error);
      return [];
    }
  }

  /**
   * Check if a specific model is available
   */
  async isModelAvailable(modelName) {
    const models = await this.listModels();
    return models.some(m => m.name === modelName);
  }

  /**
   * List available models (alias for listModels for compatibility with ollama package)
   */
  async list() {
    return await this.listModels();
  }

  /**
   * Generate text using Ollama API (compatibility method for ollama package)
   * This is a simpler interface than chat() - no conversation history
   * 
   * @param {Object} params - Generation parameters
   * @param {string} params.model - Model name
   * @param {string} params.prompt - Input prompt
   * @param {boolean} params.stream - Whether to stream response
   * @param {Object} params.options - Generation options (temperature, num_predict, etc.)
   * @returns {Promise<Object>} - Response object with .response property
   */
  async generate(params) {
    try {
      const {
        model = this.model,
        prompt,
        stream = false,
        options = {}
      } = params;

      if (!prompt) {
        throw new Error('Prompt is required for generate()');
      }

      const requestBody = {
        model,
        prompt,
        stream,
        options: {
          temperature: options.temperature || this.options.temperature,
          num_predict: options.num_predict || options.maxTokens || this.options.num_predict,
          top_p: options.top_p || this.options.top_p,
          top_k: options.top_k || this.options.top_k,
          num_ctx: options.num_ctx || this.options.num_ctx,
          repeat_penalty: options.repeat_penalty || this.options.repeat_penalty,
          stop: options.stop || this.options.stop,
          ...options
        }
      };

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const requestUrl = `${this.baseUrl}/api/generate`;

      let response;
      try {
        response = await fetch(requestUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody),
          signal: controller.signal
        });

        clearTimeout(timeoutId);
      } catch (fetchError) {
        clearTimeout(timeoutId);

        if (fetchError.name === 'AbortError' || fetchError.message.includes('aborted')) {
          throw new Error(`Ollama request timeout after ${this.timeout}ms`);
        }

        throw fetchError;
      }

      if (!response.ok) {
        let errorBody = '';
        try {
          errorBody = await response.text();
          log.error('[AgenticOllama] Generate error response body:', errorBody);
        } catch (e) {
          log.error('[AgenticOllama] Could not read error response body');
        }

        throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
      }

      if (stream) {
        // For streaming, return a readable stream-like object
        // This is a simplified version - full streaming would need more work
        const data = await response.json();
        return { response: data.response || '' };
      } else {
        const data = await response.json();
        return { response: data.response || '' };
      }
    } catch (error) {
      log.error('[AgenticOllama] Generate failed:', error);
      throw error;
    }
  }

  // ==================== AGENTIC FRAMEWORK METHODS ====================

  /**
   * Get agentic framework instance
   */
  get framework() {
    return this.agenticFramework;
  }

  /**
   * Register default tools
   */
  registerDefaultTools() {
    // Time and date tools
    this.agenticFramework.registerTool(
      'get_current_time',
      async () => {
        const now = new Date();
        return {
          datetime: now.toISOString(),
          date: now.toLocaleDateString(),
          time: now.toLocaleTimeString(),
          timestamp: now.getTime()
        };
      },
      'Get the current date and time'
    );

    // Calculation tools
    this.agenticFramework.registerTool(
      'calculate',
      async (args) => {
        try {
          const allowedMath = {
            sqrt: Math.sqrt,
            pow: Math.pow,
            abs: Math.abs,
            floor: Math.floor,
            ceil: Math.ceil,
            round: Math.round,
            min: Math.min,
            max: Math.max,
            PI: Math.PI,
            E: Math.E
          };
          
          const safeExpression = args.expression?.replace(/Math\./g, '') || '';
          const result = Function(...Object.keys(allowedMath), `'use strict'; return (${safeExpression})`)(...Object.values(allowedMath));
          
          return {
            expression: args.expression,
            result,
            formatted: typeof result === 'number' ? result.toLocaleString() : result
          };
        } catch (error) {
          throw new Error(`Calculation failed: ${error.message}`);
        }
      },
      'Perform mathematical calculations'
    );

    // Model switching tool
    this.agenticFramework.registerTool(
      'switch_model',
      async (args) => {
        try {
          const result = await this.switchModelType(args.model_type);
          return {
            success: true,
            model_type: args.model_type,
            model: result.model || this.model,
            message: `Switched to ${args.model_type} model: ${result.model || this.model}`
          };
        } catch (error) {
          throw new Error(`Failed to switch model: ${error.message}`);
        }
      },
      'Switch the AI model type'
    );
  }

  /**
   * Register default routes for intent classification
   */
  registerDefaultRoutes() {
    // Educational/Explanatory Query Intent
    this.agenticFramework.registerRoute('educational', async (input) => {
      return {
        intent: 'educational',
        confidence: 0.9,
        input,
        requiresDetailedResponse: true,
        recommendedTokens: 500,
        recommendedStopSequences: ['\n\n', 'User:', 'Human:']
      };
    }, 0.9);

    // Conversational Query Intent
    this.agenticFramework.registerRoute('conversational', async (input) => {
      return {
        intent: 'conversational',
        confidence: 0.85,
        input,
        requiresDetailedResponse: false,
        recommendedTokens: 150,
        recommendedStopSequences: ['\n\n', 'User:', 'Human:']
      };
    }, 0.85);

    // Model Switching Intent
    this.agenticFramework.registerRoute('switch_model', async (input) => {
      const text = input.toLowerCase();
      let model_type = 'chat';
      
      if (text.includes('voice')) model_type = 'voice';
      else if (text.includes('chat')) model_type = 'chat';
      else if (text.includes('reasoning')) model_type = 'reasoning';
      else if (text.includes('creative')) model_type = 'creative';
      
      return {
        intent: 'switch_model',
        confidence: 0.95,
        input,
        requiresToolUse: true,
        suggestedTool: 'switch_model',
        parameters: { model_type }
      };
    }, 0.95);
  }

  /**
   * Set up event forwarding from agentic framework
   */
  setupEventForwarding() {
    this.agenticFramework.on('tool:registered', (data) => {
      this.emit('ollama:tool:call', data);
    });

    this.agenticFramework.on('plan:created', (data) => {
      this.emit('ollama:agent:log', { type: 'plan', data });
    });
  }

  // ==================== METRICS & UTILITIES ====================

  /**
   * Get performance metrics
   */
  getMetrics() {
    const avgLatency = this.metrics.successfulRequests > 0
      ? this.metrics.totalLatency / this.metrics.successfulRequests
      : 0;

    const avgTokens = this.metrics.successfulRequests > 0
      ? this.metrics.totalTokens / this.metrics.successfulRequests
      : 0;

    const avgTTFB = this.metrics.successfulRequests > 0
      ? this.metrics.totalTTFB / this.metrics.successfulRequests
      : 0;

    const successRate = this.metrics.totalRequests > 0
      ? (this.metrics.successfulRequests / this.metrics.totalRequests) * 100
      : 0;

    return {
      ...this.metrics,
      avgLatency: Math.round(avgLatency),
      avgTokens: Math.round(avgTokens),
      avgTTFB: Math.round(avgTTFB),
      minTTFB: this.metrics.minTTFB === Infinity ? 0 : Math.round(this.metrics.minTTFB),
      maxTTFB: Math.round(this.metrics.maxTTFB),
      successRate: successRate.toFixed(2),
      isVoiceOptimal: avgTTFB < 100,
      performanceRating: this.getPerformanceRating(avgTTFB)
    };
  }

  /**
   * Get performance rating
   */
  getPerformanceRating(avgTTFB) {
    if (avgTTFB < 50) return 'Excellent ⚡⚡⚡⚡⚡';
    if (avgTTFB < 100) return 'Good ⚡⚡⚡⚡';
    if (avgTTFB < 200) return 'Acceptable ⚡⚡⚡';
    if (avgTTFB < 500) return 'Slow ⚡⚡';
    return 'Poor ⚡';
  }

  /**
   * Pre-warm the model
   */
  async prewarm() {
    log.info('[AgenticOllama] Pre-warming model...');

    try {
      await this.chat('Hello', { stream: false });
      log.info('[AgenticOllama] Model pre-warmed successfully');
      return true;
    } catch (error) {
      log.error('[AgenticOllama] Pre-warm failed:', error.message);
      return false;
    }
  }

  /**
   * Pre-warm model (alias)
   */
  async prewarmModel() {
    return this.prewarm();
  }

  /**
   * Clear conversation history
   */
  clearHistory() {
    this.initializeConversation();
    this.emit('history_cleared');
  }

  /**
   * Clear conversation history (alias)
   */
  clearConversationHistory() {
    this.clearHistory();
  }

  /**
   * Get conversation history
   */
  getHistory() {
    return [...this.conversationHistory];
  }

  /**
   * Get conversation history (alias)
   */
  getConversationHistory() {
    return this.getHistory();
  }

  /**
   * Start periodic health checks
   */
  startHealthMonitoring(intervalMs = 60000) {
    this.healthCheckInterval = setInterval(async () => {
      await this.checkHealth();
    }, intervalMs);
  }

  /**
   * Stop periodic health checks
   */
  stopHealthMonitoring() {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
      this.healthCheckInterval = null;
    }
  }

  /**
   * Cleanup resources
   */
  async destroy() {
    this.stopHealthMonitoring();
    
    if (this.agenticFramework && typeof this.agenticFramework.destroy === 'function') {
      this.agenticFramework.destroy();
    }
    
    this.removeAllListeners();
  }
}
export default AgenticOllamaService;

