/**
 * Ollama Embedding Service
 * Generates vector embeddings using Ollama's nomic-embed-text model
 * 
 * @module OllamaEmbeddingService
 * @description 100% local embedding generation - NO external API calls, NO costs
 * @version 1.0.0
 */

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
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);
      
      const response = await fetch(`${this.baseUrl}/api/embeddings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: this.model,
          prompt: sanitizedText
        }),
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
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
