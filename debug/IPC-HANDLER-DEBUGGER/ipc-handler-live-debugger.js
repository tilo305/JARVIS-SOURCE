/**
 * IPC Handler Live Debugger - Browser/Renderer Version
 * 
 * Real-time monitoring and testing of IPC handlers from renderer process
 * Based on IPC Testing Guide patterns from iPc TeStS.md
 * 
 * Usage in Electron DevTools Console:
 *   window.ipcLiveDebugger.runAllTests()
 *   window.ipcLiveDebugger.testChannel('voice-bridge:initialize')
 */

(function() {
  'use strict';

  class IPCHandlerLiveDebugger {
    constructor() {
      this.results = {
        tests: [],
        errors: [],
        performance: []
      };
      this.isRunning = false;
      this.listeners = new Map();
    }

    /**
     * Test if a channel has a registered handler
     */
    async testChannel(channel, testData = {}) {
      console.log(`\n🔍 Testing IPC channel: ${channel}`);
      
      try {
        const startTime = performance.now();
        const result = await window.electronAPI?.invoke?.(channel, testData);
        const latency = performance.now() - startTime;

        const testResult = {
          channel,
          success: result !== undefined,
          latency: latency.toFixed(2) + 'ms',
          result,
          timestamp: new Date().toISOString()
        };

        if (result && result.success === false) {
          console.warn(`⚠️  Channel responded with error:`, result.error);
          testResult.error = result.error;
        } else {
          console.log(`✅ Channel responded successfully (${testResult.latency})`);
        }

        this.results.tests.push(testResult);
        return testResult;
      } catch (error) {
        const errorResult = {
          channel,
          success: false,
          error: error.message,
          timestamp: new Date().toISOString()
        };

        console.error(`❌ Channel test failed:`, error.message);
        this.results.errors.push(errorResult);
        return errorResult;
      }
    }

    /**
     * Test multiple channels
     */
    async testChannels(channels, testData = {}) {
      console.log(`\n🧪 Testing ${channels.length} IPC channels...`);
      
      const results = [];
      for (const channel of channels) {
        const result = await this.testChannel(channel, testData);
        results.push(result);
        // Small delay between tests
        await new Promise(resolve => setTimeout(resolve, 50));
      }

      const successCount = results.filter(r => r.success).length;
      const failCount = results.length - successCount;

      console.log(`\n📊 Results: ${successCount} passed, ${failCount} failed`);
      return results;
    }

    /**
     * Test all known IPC channels
     */
    async testAllChannels() {
      const knownChannels = [
        // System
        'window:isMaximized',
        'window:minimize',
        'window:maximize',
        'window:close',
        'window:toggleDevTools',
        'system:info',
        'performance:metrics',
        'system:load-wav-file',
        
        // Voice Bridge
        'voice-bridge:initialize',
        'voice-bridge:start-listening',
        'voice-bridge:stop-listening',
        'voice-bridge:process-text',
        'voice-bridge:interrupt',
        'voice-bridge:generate-wake-word-greeting',
        
        // Cartesia
        'cartesia:connect',
        'cartesia:disconnect',
        'cartesia:stt:start',
        'cartesia:stt:stop',
        'cartesia:send-audio',
        'cartesia:tts:speak',
        'cartesia:tts:cancel',
        'cartesia:get-status',
        'cartesia:get-stats',
        
        // Ollama
        'ollama:chat',
        'ollama:list-models',
        'ollama:switch-model',
        'ollama:get-history',
        'ollama:clear-history',
        'ollama:get-metrics',
        
        // Porcupine
        'porcupine:initialize',
        'porcupine:start',
        'porcupine:stop',
        'porcupine:process-audio',
        'porcupine:get-status',
        
        // VAD
        'vad:enable',
        'vad:disable',
        'vad:get-status',
        'vad:set-threshold',
        'vad:set-silence-duration',
        
        // Memory/Supabase
        'memory:init-session',
        'memory:end-session',
        'memory:get-session',
        'memory:set-session',
        'memory:list-sessions',
        'memory:delete-session',
        'memory:chat',
        'memory:get-history',
        'memory:search',
        'memory:add-message',
        'memory:set-rag',
        'memory:get-context',
        'memory:check-health',
        'memory:get-metrics',
        'memory:get-status',
        
        // MCP
        'mcp:initialize',
        'mcp:list-servers',
        'mcp:connect-server',
        'mcp:disconnect-server',
        'mcp:call-tool',
        'mcp:list-tools',
        'mcp:list-resources',
        'mcp:get-resource',
        'mcp:get-status',
        
        // Config
        'config:get-safe',
        'config:check-service',
        'config:list-configured'
      ];

      return await this.testChannels(knownChannels);
    }

    /**
     * Test structured clone compatibility
     */
    async testStructuredClone() {
      console.log('\n🔬 Testing Structured Clone Compatibility...');

      const testCases = [
        { name: 'String', data: 'test' },
        { name: 'Number', data: 123 },
        { name: 'Boolean', data: true },
        { name: 'Array', data: [1, 2, 3] },
        { name: 'Object', data: { nested: 'value' } },
        { name: 'Date', data: new Date() },
        { name: 'Map', data: new Map([['key', 'value']]) },
        { name: 'Set', data: new Set([1, 2, 3]) },
        { name: 'Large Object', data: { data: 'x'.repeat(10000) } }
      ];

      const results = [];
      for (const testCase of testCases) {
        try {
          // Test with a simple channel that accepts any data
          const result = await window.electronAPI?.invoke?.('config:get-safe', testCase.data);
          results.push({
            type: testCase.name,
            success: true,
            cloneable: true
          });
          console.log(`✅ ${testCase.name}: Cloneable`);
        } catch (error) {
          results.push({
            type: testCase.name,
            success: false,
            cloneable: false,
            error: error.message
          });
          console.warn(`⚠️  ${testCase.name}: May not be cloneable`);
        }
      }

      return results;
    }

    /**
     * Test error handling
     */
    async testErrorHandling() {
      console.log('\n⚠️  Testing Error Handling...');

      const errorTests = [
        {
          name: 'Invalid channel',
          test: async () => {
            try {
              await window.electronAPI?.invoke?.('invalid:channel', {});
              return { success: false, error: 'Should have thrown error' };
            } catch (error) {
              return { success: true, error: error.message };
            }
          }
        },
        {
          name: 'Service not initialized',
          test: async () => {
            const result = await window.electronAPI?.invoke?.('voice-bridge:initialize', {});
            return {
              success: result !== undefined,
              returnsError: result?.success === false,
              error: result?.error
            };
          }
        }
      ];

      const results = [];
      for (const test of errorTests) {
        const result = await test.test();
        results.push({
          name: test.name,
          ...result
        });
        console.log(`${result.success ? '✅' : '❌'} ${test.name}:`, result);
      }

      return results;
    }

    /**
     * Test performance
     */
    async testPerformance() {
      console.log('\n⚡ Testing IPC Performance...');

      const performanceTests = [];
      const testChannels = [
        'system:info',
        'config:get-safe',
        'voice-bridge:get-status'
      ];

      for (const channel of testChannels) {
        const latencies = [];
        const iterations = 10;

        for (let i = 0; i < iterations; i++) {
          const start = performance.now();
          try {
            await window.electronAPI?.invoke?.(channel, {});
            const latency = performance.now() - start;
            latencies.push(latency);
          } catch (error) {
            // Ignore errors for performance test
          }
        }

        if (latencies.length > 0) {
          const avg = latencies.reduce((a, b) => a + b, 0) / latencies.length;
          const min = Math.min(...latencies);
          const max = Math.max(...latencies);

          performanceTests.push({
            channel,
            avg: avg.toFixed(2) + 'ms',
            min: min.toFixed(2) + 'ms',
            max: max.toFixed(2) + 'ms',
            iterations: latencies.length
          });

          console.log(`📊 ${channel}: avg ${avg.toFixed(2)}ms, min ${min.toFixed(2)}ms, max ${max.toFixed(2)}ms`);
        }
      }

      this.results.performance = performanceTests;
      return performanceTests;
    }

    /**
     * Monitor IPC messages in real-time
     */
    startMonitoring() {
      if (this.isRunning) {
        console.warn('⚠️  Monitoring already running');
        return;
      }

      this.isRunning = true;
      console.log('👁️  Starting IPC message monitoring...');

      // Monitor all IPC invocations
      const originalInvoke = window.electronAPI?.invoke;
      if (originalInvoke) {
        window.electronAPI.invoke = async (channel, ...args) => {
          const startTime = performance.now();
          console.log(`📤 IPC Invoke: ${channel}`, args);
          
          try {
            const result = await originalInvoke.call(window.electronAPI, channel, ...args);
            const latency = performance.now() - startTime;
            console.log(`📥 IPC Response: ${channel} (${latency.toFixed(2)}ms)`, result);
            return result;
          } catch (error) {
            const latency = performance.now() - startTime;
            console.error(`❌ IPC Error: ${channel} (${latency.toFixed(2)}ms)`, error);
            throw error;
          }
        };
      }

      console.log('✅ Monitoring started');
    }

    /**
     * Stop monitoring
     */
    stopMonitoring() {
      if (!this.isRunning) {
        console.warn('⚠️  Monitoring not running');
        return;
      }

      this.isRunning = false;
      console.log('🛑 Monitoring stopped');
    }

    /**
     * Run all tests
     */
    async runAllTests() {
      console.log('\n🚀 IPC Handler Live Debugger - Running All Tests');
      console.log('='.repeat(70));

      const results = {
        channels: await this.testAllChannels(),
        structuredClone: await this.testStructuredClone(),
        errorHandling: await this.testErrorHandling(),
        performance: await this.testPerformance()
      };

      console.log('\n' + '='.repeat(70));
      console.log('📊 TEST SUMMARY');
      console.log('='.repeat(70));
      console.log(`Channels Tested: ${results.channels.length}`);
      console.log(`Successful: ${results.channels.filter(r => r.success).length}`);
      console.log(`Failed: ${results.channels.filter(r => !r.success).length}`);
      console.log(`Structured Clone Tests: ${results.structuredClone.length}`);
      console.log(`Error Handling Tests: ${results.errorHandling.length}`);
      console.log(`Performance Tests: ${results.performance.length}`);

      return results;
    }

    /**
     * Generate report
     */
    generateReport() {
      const report = {
        timestamp: new Date().toISOString(),
        results: this.results,
        summary: {
          totalTests: this.results.tests.length,
          successful: this.results.tests.filter(t => t.success).length,
          failed: this.results.tests.filter(t => !t.success).length,
          errors: this.results.errors.length,
          performanceTests: this.results.performance.length
        }
      };

      console.log('\n📄 Report Generated:');
      console.log(JSON.stringify(report, null, 2));
      return report;
    }

    /**
     * Show help
     */
    help() {
      console.log(`
🔧 IPC Handler Live Debugger - Help

Available Methods:
  .testChannel(channel, data)     - Test a specific IPC channel
  .testChannels(channels, data)   - Test multiple channels
  .testAllChannels()              - Test all known channels
  .testStructuredClone()          - Test structured clone compatibility
  .testErrorHandling()            - Test error handling patterns
  .testPerformance()              - Test IPC performance
  .startMonitoring()              - Start real-time IPC monitoring
  .stopMonitoring()               - Stop monitoring
  .runAllTests()                  - Run all tests
  .generateReport()               - Generate comprehensive report
  .help()                         - Show this help

Examples:
  ipcLiveDebugger.testChannel('voice-bridge:initialize')
  ipcLiveDebugger.testAllChannels()
  ipcLiveDebugger.startMonitoring()
      `);
    }
  }

  // Create global instance
  const ipcLiveDebugger = new IPCHandlerLiveDebugger();

  // Expose to window
  if (typeof window !== 'undefined') {
    window.ipcLiveDebugger = ipcLiveDebugger;
    window.IPCHandlerLiveDebugger = IPCHandlerLiveDebugger;
    
    console.log('✅ IPC Handler Live Debugger loaded');
    console.log('💡 Use window.ipcLiveDebugger.help() for usage instructions');
  }

  // Export for module use
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = IPCHandlerLiveDebugger;
  }
})();

