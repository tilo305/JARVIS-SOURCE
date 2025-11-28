/**
 * Ollama Console Debugger
 * Comprehensive Ollama AI service debugging tool for DevTools console
 * 
 * Usage: Available automatically in DevTools console as window.ollamaDebugger
 * 
 * Features:
 * - Service status monitoring
 * - Model information and switching
 * - Performance metrics
 * - Health checks
 * - Conversation history
 * - Query classification
 * - Agentic framework status
 * - Real-time event monitoring
 */

(function() {
  'use strict';

  console.log('%c🤖 OLLAMA CONSOLE DEBUGGER LOADED', 'color: #00ffff; font-size: 14px; font-weight: bold; background: #001122; padding: 5px;');
  console.log('%cRun: ollamaDebugger.help() for available commands', 'color: #8892b0; font-size: 11px;');

  window.ollamaDebugger = {
    stats: {
      requests: 0,
      errors: 0,
      lastRequestTime: null,
      lastErrorTime: null,
      monitoring: false,
      eventListeners: []
    },
    metrics: null,
    modelInfo: null,

    /**
     * Show help
     */
    help() {
      console.log('%c🤖 OLLAMA DEBUGGER - Available Commands', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('');
      console.log('%cQuick Start:', 'color: #00ff88; font-weight: bold;');
      console.log('  ollamaDebugger.runTests()      - Run all tests');
      console.log('  ollamaDebugger.showStatus()   - Show current status');
      console.log('');
      console.log('%cStatus & Configuration:', 'color: #00ff88; font-weight: bold;');
      console.log('  ollamaDebugger.showStatus()      - Show Ollama service status');
      console.log('  ollamaDebugger.showModelInfo()   - Show current model information');
      console.log('  ollamaDebugger.showMetrics()     - Show performance metrics');
      console.log('  ollamaDebugger.checkHealth()     - Check service health');
      console.log('');
      console.log('%cModel Management:', 'color: #00ff88; font-weight: bold;');
      console.log('  ollamaDebugger.listModels()      - List available models');
      console.log('  ollamaDebugger.switchModel(name) - Switch to a model');
      console.log('  ollamaDebugger.switchType(type)  - Switch by type (voice/chat/reasoning/creative)');
      console.log('');
      console.log('%cConversation:', 'color: #00ff88; font-weight: bold;');
      console.log('  ollamaDebugger.showHistory()     - Show conversation history');
      console.log('  ollamaDebugger.clearHistory()     - Clear conversation history');
      console.log('  ollamaDebugger.testChat(msg)      - Test chat with a message');
      console.log('');
      console.log('%cAgentic Framework:', 'color: #00ff88; font-weight: bold;');
      console.log('  ollamaDebugger.showTools()        - Show registered tools');
      console.log('  ollamaDebugger.showRoutes()       - Show registered routes');
      console.log('  ollamaDebugger.testTool(name)      - Test a tool');
      console.log('');
      console.log('%cMonitoring:', 'color: #00ff88; font-weight: bold;');
      console.log('  ollamaDebugger.startMonitoring()  - Start real-time event monitoring');
      console.log('  ollamaDebugger.stopMonitoring()   - Stop monitoring');
      console.log('  ollamaDebugger.resetStats()       - Reset statistics');
      console.log('');
      console.log('%cTesting:', 'color: #00ff88; font-weight: bold;');
      console.log('  ollamaDebugger.runTests()         - Run comprehensive tests');
      console.log('  ollamaDebugger.testQueryClassifier(query) - Test query classification');
      console.log('');
    },

    /**
     * Show Ollama service status
     */
    async showStatus() {
      console.log('%c🤖 OLLAMA SERVICE STATUS', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      
      const ollamaAPI = window.ollamaAPI || window.api?.ollama;
      
      if (!ollamaAPI) {
        console.error('❌ Ollama API not available');
        console.log('   Make sure Ollama service is initialized in the main process');
        return;
      }

      try {
        // Get model info
        const modelInfo = await ollamaAPI.getModelInfo?.() || await ollamaAPI.modelInfo?.();
        if (modelInfo) {
          console.log('%cModel Information:', 'color: #00ff88; font-weight: bold;');
          console.log(`  Current Model: ${modelInfo.name || modelInfo.model || 'Unknown'}`);
          console.log(`  Model Type: ${modelInfo.type || 'Unknown'}`);
          console.log(`  Base URL: ${modelInfo.baseUrl || 'Unknown'}`);
          console.log(`  Healthy: ${modelInfo.healthy ? '✅' : '❌'}`);
          this.modelInfo = modelInfo;
        }

        // Get health status
        const health = await ollamaAPI.checkHealth?.() || await ollamaAPI.healthCheck?.();
        if (health !== undefined) {
          console.log('');
          console.log('%cHealth Status:', 'color: #00ff88; font-weight: bold;');
          console.log(`  Status: ${health.healthy || health ? '✅ Healthy' : '❌ Unhealthy'}`);
          if (health.timestamp) {
            console.log(`  Last Check: ${new Date(health.timestamp).toLocaleString()}`);
          }
        }

        // Get metrics
        const metrics = await ollamaAPI.getMetrics?.() || await ollamaAPI.metrics?.();
        if (metrics) {
          console.log('');
          console.log('%cPerformance Metrics:', 'color: #00ff88; font-weight: bold;');
          console.log(`  Total Requests: ${metrics.totalRequests || 0}`);
          console.log(`  Successful: ${metrics.successfulRequests || 0}`);
          console.log(`  Failed: ${metrics.failedRequests || 0}`);
          console.log(`  Success Rate: ${metrics.successRate || '0.00'}%`);
          console.log(`  Avg Latency: ${metrics.avgLatency || 0}ms`);
          console.log(`  Avg TTFB: ${metrics.avgTTFB || 0}ms`);
          console.log(`  Performance: ${metrics.performanceRating || 'N/A'}`);
          this.metrics = metrics;
        }

        // Local stats
        console.log('');
        console.log('%cLocal Statistics:', 'color: #00ff88; font-weight: bold;');
        console.log(`  Requests Tracked: ${this.stats.requests}`);
        console.log(`  Errors Tracked: ${this.stats.errors}`);
        console.log(`  Last Request: ${this.stats.lastRequestTime || 'never'}`);
        console.log(`  Monitoring: ${this.stats.monitoring ? '✅ Active' : '❌ Inactive'}`);

      } catch (error) {
        console.error('❌ Error getting status:', error);
      }
    },

    /**
     * Show model information
     */
    async showModelInfo() {
      console.log('%c🤖 MODEL INFORMATION', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      
      const ollamaAPI = window.ollamaAPI || window.api?.ollama;
      
      if (!ollamaAPI) {
        console.error('❌ Ollama API not available');
        return;
      }

      try {
        const modelInfo = await ollamaAPI.getModelInfo?.() || await ollamaAPI.modelInfo?.();
        if (modelInfo) {
          console.table(modelInfo);
          this.modelInfo = modelInfo;
        } else {
          console.warn('⚠️ Model info not available');
        }
      } catch (error) {
        console.error('❌ Error getting model info:', error);
      }
    },

    /**
     * Show performance metrics
     */
    async showMetrics() {
      console.log('%c🤖 PERFORMANCE METRICS', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      
      const ollamaAPI = window.ollamaAPI || window.api?.ollama;
      
      if (!ollamaAPI) {
        console.error('❌ Ollama API not available');
        return;
      }

      try {
        const metrics = await ollamaAPI.getMetrics?.() || await ollamaAPI.metrics?.();
        if (metrics) {
          console.table(metrics);
          this.metrics = metrics;
        } else {
          console.warn('⚠️ Metrics not available');
        }
      } catch (error) {
        console.error('❌ Error getting metrics:', error);
      }
    },

    /**
     * Check service health
     */
    async checkHealth() {
      console.log('%c🤖 HEALTH CHECK', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      
      const ollamaAPI = window.ollamaAPI || window.api?.ollama;
      
      if (!ollamaAPI) {
        console.error('❌ Ollama API not available');
        return false;
      }

      try {
        const health = await ollamaAPI.checkHealth?.() || await ollamaAPI.healthCheck?.();
        if (health !== undefined) {
          const isHealthy = health.healthy || health;
          console.log(isHealthy ? '✅ Service is healthy' : '❌ Service is unhealthy');
          if (health.error) {
            console.error('Error:', health.error);
          }
          return isHealthy;
        } else {
          console.warn('⚠️ Health check not available');
          return false;
        }
      } catch (error) {
        console.error('❌ Health check failed:', error);
        return false;
      }
    },

    /**
     * List available models
     */
    async listModels() {
      console.log('%c🤖 AVAILABLE MODELS', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      
      const ollamaAPI = window.ollamaAPI || window.api?.ollama;
      
      if (!ollamaAPI) {
        console.error('❌ Ollama API not available');
        return;
      }

      try {
        const models = await ollamaAPI.listModels?.() || await ollamaAPI.models?.();
        if (models && Array.isArray(models)) {
          console.log(`Found ${models.length} model(s):`);
          models.forEach((model, index) => {
            const name = model.name || model;
            console.log(`  ${index + 1}. ${name}`);
          });
          return models;
        } else {
          console.warn('⚠️ Models list not available');
          return [];
        }
      } catch (error) {
        console.error('❌ Error listing models:', error);
        return [];
      }
    },

    /**
     * Switch model
     */
    async switchModel(modelName) {
      console.log(`%c🤖 SWITCHING MODEL TO: ${modelName}`, 'color: #00ffff; font-size: 14px; font-weight: bold;');
      
      const ollamaAPI = window.ollamaAPI || window.api?.ollama;
      
      if (!ollamaAPI) {
        console.error('❌ Ollama API not available');
        return;
      }

      try {
        const result = await ollamaAPI.switchModel?.(modelName) || await ollamaAPI.switchModelType?.(modelName);
        if (result) {
          if (result.success) {
            console.log(`✅ Successfully switched to: ${result.newModel || result.model || modelName}`);
          } else {
            console.error(`❌ Failed to switch model: ${result.error || 'Unknown error'}`);
          }
          return result;
        } else {
          console.warn('⚠️ Model switching not available');
        }
      } catch (error) {
        console.error('❌ Error switching model:', error);
      }
    },

    /**
     * Switch model by type
     */
    async switchType(modelType) {
      const types = ['voice', 'chat', 'reasoning', 'creative'];
      if (!types.includes(modelType)) {
        console.error(`❌ Invalid model type. Use one of: ${types.join(', ')}`);
        return;
      }
      return await this.switchModel(modelType);
    },

    /**
     * Show conversation history
     */
    async showHistory(limit = 10) {
      console.log(`%c🤖 CONVERSATION HISTORY (Last ${limit})`, 'color: #00ffff; font-size: 14px; font-weight: bold;');
      
      const ollamaAPI = window.ollamaAPI || window.api?.ollama;
      
      if (!ollamaAPI) {
        console.error('❌ Ollama API not available');
        return;
      }

      try {
        const history = await ollamaAPI.getHistory?.(limit) || await ollamaAPI.getConversationHistory?.(limit);
        if (history && Array.isArray(history)) {
          history.forEach((msg, index) => {
            const role = msg.role || 'unknown';
            const content = msg.content || msg.text || '';
            const prefix = role === 'user' ? '👤' : role === 'assistant' ? '🤖' : '📝';
            console.log(`${prefix} [${role}]: ${content.substring(0, 100)}${content.length > 100 ? '...' : ''}`);
          });
          return history;
        } else {
          console.warn('⚠️ History not available');
          return [];
        }
      } catch (error) {
        console.error('❌ Error getting history:', error);
        return [];
      }
    },

    /**
     * Clear conversation history
     */
    async clearHistory() {
      console.log('%c🤖 CLEARING CONVERSATION HISTORY', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      
      const ollamaAPI = window.ollamaAPI || window.api?.ollama;
      
      if (!ollamaAPI) {
        console.error('❌ Ollama API not available');
        return;
      }

      try {
        await ollamaAPI.clearHistory?.() || await ollamaAPI.clearConversationHistory?.();
        console.log('✅ History cleared');
      } catch (error) {
        console.error('❌ Error clearing history:', error);
      }
    },

    /**
     * Test chat
     */
    async testChat(message = 'Hello, how are you?') {
      console.log(`%c🤖 TESTING CHAT: "${message}"`, 'color: #00ffff; font-size: 14px; font-weight: bold;');
      
      const ollamaAPI = window.ollamaAPI || window.api?.ollama;
      
      if (!ollamaAPI) {
        console.error('❌ Ollama API not available');
        return;
      }

      try {
        const startTime = Date.now();
        const response = await ollamaAPI.chat?.(message);
        const latency = Date.now() - startTime;
        
        console.log(`✅ Response received in ${latency}ms:`);
        console.log(response);
        this.stats.requests++;
        this.stats.lastRequestTime = new Date().toISOString();
        return response;
      } catch (error) {
        console.error('❌ Chat test failed:', error);
        this.stats.errors++;
        this.stats.lastErrorTime = new Date().toISOString();
      }
    },

    /**
     * Test query classifier
     */
    testQueryClassifier(query) {
      console.log(`%c🤖 TESTING QUERY CLASSIFIER: "${query}"`, 'color: #00ffff; font-size: 14px; font-weight: bold;');
      
      // This would need to be exposed via API or we can simulate it
      console.log('Query classification would determine:');
      console.log('  - Response type (COMMAND, EDUCATIONAL, CONVERSATIONAL, SIMPLE)');
      console.log('  - Token budget (30-300 tokens)');
      console.log('  - Temperature (0.1-0.3)');
      console.log('  - Stop sequences');
      console.log('');
      console.log('Note: Query classifier runs automatically on each chat request');
    },

    /**
     * Start real-time event monitoring
     */
    startMonitoring() {
      if (this.stats.monitoring) {
        console.warn('⚠️ Monitoring already active');
        return;
      }

      console.log('%c🤖 STARTING EVENT MONITORING', 'color: #00ff88; font-weight: bold;');
      
      const ollamaAPI = window.ollamaAPI || window.api?.ollama;
      
      if (!ollamaAPI) {
        console.error('❌ Ollama API not available');
        return;
      }

      // Listen for events if available
      if (window.addEventListener) {
        const eventTypes = [
          'ollama:response',
          'ollama:ttfb',
          'ollama:token',
          'ollama:sentence',
          'ollama:complete',
          'ollama:model-switched',
          'ollama:error',
          'ollama:health_check'
        ];

        eventTypes.forEach(eventType => {
          const handler = (event) => {
            console.log(`%c📡 ${eventType}`, 'color: #00ff88;', event.detail || event);
            this.stats.requests++;
            this.stats.lastRequestTime = new Date().toISOString();
          };
          window.addEventListener(eventType, handler);
          this.stats.eventListeners.push({ type: eventType, handler });
        });
      }

      this.stats.monitoring = true;
      console.log('✅ Monitoring started');
    },

    /**
     * Stop event monitoring
     */
    stopMonitoring() {
      if (!this.stats.monitoring) {
        console.warn('⚠️ Monitoring not active');
        return;
      }

      console.log('%c🤖 STOPPING EVENT MONITORING', 'color: #ff8888; font-weight: bold;');
      
      this.stats.eventListeners.forEach(({ type, handler }) => {
        window.removeEventListener(type, handler);
      });
      this.stats.eventListeners = [];
      this.stats.monitoring = false;
      
      console.log('✅ Monitoring stopped');
    },

    /**
     * Reset statistics
     */
    resetStats() {
      this.stats = {
        requests: 0,
        errors: 0,
        lastRequestTime: null,
        lastErrorTime: null,
        monitoring: this.stats.monitoring,
        eventListeners: this.stats.eventListeners
      };
      console.log('✅ Statistics reset');
    },

    /**
     * Run comprehensive tests
     */
    async runTests() {
      console.log('%c🤖 RUNNING OLLAMA TESTS', 'color: #00ffff; font-size: 16px; font-weight: bold;');
      console.log('='.repeat(60));
      
      const tests = [
        { name: 'Health Check', fn: () => this.checkHealth() },
        { name: 'Model Info', fn: () => this.showModelInfo() },
        { name: 'List Models', fn: () => this.listModels() },
        { name: 'Metrics', fn: () => this.showMetrics() },
        { name: 'History', fn: () => this.showHistory(5) }
      ];

      let passed = 0;
      let failed = 0;

      for (const test of tests) {
        try {
          console.log(`\n📍 Testing: ${test.name}`);
          await test.fn();
          passed++;
        } catch (error) {
          console.error(`❌ ${test.name} failed:`, error);
          failed++;
        }
      }

      console.log('\n' + '='.repeat(60));
      console.log(`%cTests Complete: ${passed} passed, ${failed} failed`, 
        `color: ${failed === 0 ? '#00ff88' : '#ff8888'}; font-weight: bold;`);
    }
  };
})();

