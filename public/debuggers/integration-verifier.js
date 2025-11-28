/**
 * Front-End / Back-End Integration Verifier
 * Comprehensive tool to verify all IPC channels and API bridges are working
 * 
 * This tool tests:
 * - All IPC handlers are registered
 * - All preload APIs are exposed
 * - All services are properly injected
 * - End-to-end communication works
 */

class IntegrationVerifier {
  constructor() {
    this.results = {
      passed: [],
      failed: [],
      warnings: [],
      summary: {}
    };
    this.testCount = 0;
  }

  /**
   * Run all integration tests
   */
  async runAllTests() {
    console.log('🔍 Starting Front-End / Back-End Integration Verification...\n');
    
    // Test 1: Verify all preload APIs are exposed
    await this.testPreloadAPIs();
    
    // Test 2: Verify all IPC handlers are registered
    await this.testIPCHandlers();
    
    // Test 3: Verify service injection
    await this.testServiceInjection();
    
    // Test 4: Test end-to-end communication
    await this.testEndToEndCommunication();
    
    // Generate report
    this.generateReport();
    
    return this.results;
  }

  /**
   * Test 1: Verify all preload APIs are exposed
   */
  async testPreloadAPIs() {
    console.log('📋 Test 1: Verifying Preload APIs...');
    
    const requiredAPIs = [
      'systemAPI',
      'windowAPI',
      'wakeWordAPI',
      'voiceAPI',
      'vadAPI',
      'memoryAPI',
      'googleHomeAPI',
      'visionAPI',
      'screenAPI',
      'systemControlAPI',
      'mcpAPI',
      'configAPI',
      'blenderAPI',
      'dockerAPI',
      'ollamaAPI',
      'cartesiaAPI'
    ];

    for (const apiName of requiredAPIs) {
      this.testCount++;
      if (window[apiName]) {
        this.results.passed.push(`✅ ${apiName} is exposed`);
        console.log(`  ✅ ${apiName} is exposed`);
      } else {
        this.results.failed.push(`❌ ${apiName} is NOT exposed`);
        console.error(`  ❌ ${apiName} is NOT exposed`);
      }
    }
    
    console.log('');
  }

  /**
   * Test 2: Verify all IPC handlers are registered
   */
  async testIPCHandlers() {
    console.log('📋 Test 2: Verifying IPC Handlers...');
    
    const ipcChannels = [
      // System
      { channel: 'system:info', api: 'systemAPI', method: 'getInfo' },
      { channel: 'performance:metrics', api: 'systemAPI', method: 'getPerformanceMetrics' },
      
      // Window
      { channel: 'window:isMaximized', api: 'windowAPI', method: 'isMaximized' },
      
      // Voice Bridge
      { channel: 'voice-bridge:initialize', api: 'voiceAPI', method: 'initialize' },
      { channel: 'voice-bridge:start-listening', api: 'voiceAPI', method: 'startListening' },
      { channel: 'voice-bridge:process-text', api: 'voiceAPI', method: 'sendTextMessage' },
      
      // Cartesia
      { channel: 'cartesia:connect', api: 'cartesiaAPI', method: 'connect' },
      { channel: 'cartesia:get-status', api: 'cartesiaAPI', method: 'getStatus' },
      
      // Ollama
      { channel: 'ollama:list-models', api: 'ollamaAPI', method: 'listModels' },
      { channel: 'ollama:get-history', api: 'ollamaAPI', method: 'getHistory' },
      
      // Memory
      { channel: 'memory:get-status', api: 'memoryAPI', method: 'getStatus' },
      { channel: 'memory:check-health', api: 'memoryAPI', method: 'checkHealth' },
      
      // Google Home
      { channel: 'google-home:list-devices', api: 'googleHomeAPI', method: 'listDevices' },
      
      // Vision
      { channel: 'vision:list-models', api: 'visionAPI', method: 'listModels' },
      
      // System Control
      { channel: 'system-control:isSystemCommand', api: 'systemControlAPI', method: 'isSystemCommand' },
      
      // MCP
      { channel: 'mcp:get-status', api: 'mcpAPI', method: 'getStatus' },
      
      // Config
      { channel: 'config:get-safe', api: 'configAPI', method: 'getSafe' },
      { channel: 'config:list-configured', api: 'configAPI', method: 'listConfigured' },
      
      // Blender
      { channel: 'blender:check-available', api: 'blenderAPI', method: 'checkAvailable' },
      
      // Docker
      { channel: 'docker-desktop:check-available', api: 'dockerAPI', method: 'checkAvailable' },
      
      // Porcupine
      { channel: 'porcupine:get-status', api: 'wakeWordAPI', method: 'checkWakeWordStatus' },
      
      // VAD
      { channel: 'vad:get-status', api: 'vadAPI', method: 'getStatus' }
    ];

    for (const test of ipcChannels) {
      this.testCount++;
      try {
        const api = window[test.api];
        if (!api) {
          this.results.failed.push(`❌ ${test.channel}: API ${test.api} not available`);
          console.error(`  ❌ ${test.channel}: API not available`);
          continue;
        }

        const method = api[test.method];
        if (!method || typeof method !== 'function') {
          this.results.failed.push(`❌ ${test.channel}: Method ${test.method} not available`);
          console.error(`  ❌ ${test.channel}: Method not available`);
          continue;
        }

        // Try to invoke (may fail if service not initialized, but handler should exist)
        try {
          await method.call(api);
          this.results.passed.push(`✅ ${test.channel}: Handler registered and accessible`);
          console.log(`  ✅ ${test.channel}: Handler registered`);
        } catch (error) {
          // Handler exists but service may not be initialized - this is OK
          if (error.message && error.message.includes('not initialized')) {
            this.results.passed.push(`✅ ${test.channel}: Handler registered (service not initialized yet)`);
            console.log(`  ✅ ${test.channel}: Handler registered (service not initialized)`);
          } else if (error.message && error.message.includes('No handler registered')) {
            this.results.failed.push(`❌ ${test.channel}: Handler NOT registered`);
            console.error(`  ❌ ${test.channel}: Handler NOT registered`);
          } else {
            // Other errors are OK - handler exists
            this.results.passed.push(`✅ ${test.channel}: Handler registered`);
            console.log(`  ✅ ${test.channel}: Handler registered`);
          }
        }
      } catch (error) {
        this.results.failed.push(`❌ ${test.channel}: ${error.message}`);
        console.error(`  ❌ ${test.channel}: ${error.message}`);
      }
    }
    
    console.log('');
  }

  /**
   * Test 3: Verify service injection
   */
  async testServiceInjection() {
    console.log('📋 Test 3: Verifying Service Injection...');
    
    // Test services that should be initialized
    const serviceTests = [
      { name: 'Config API', api: 'configAPI', method: 'getSafe', shouldWork: true },
      { name: 'System API', api: 'systemAPI', method: 'getInfo', shouldWork: true },
      { name: 'Window API', api: 'windowAPI', method: 'isMaximized', shouldWork: true }
    ];

    for (const test of serviceTests) {
      this.testCount++;
      try {
        const api = window[test.api];
        if (!api) {
          this.results.failed.push(`❌ ${test.name}: API not available`);
          continue;
        }

        const result = await api[test.method]();
        if (result !== undefined && result !== null) {
          this.results.passed.push(`✅ ${test.name}: Service accessible`);
          console.log(`  ✅ ${test.name}: Service accessible`);
        } else {
          this.results.warnings.push(`⚠️ ${test.name}: Service returned null/undefined`);
          console.warn(`  ⚠️ ${test.name}: Service returned null/undefined`);
        }
      } catch (error) {
        if (test.shouldWork) {
          this.results.failed.push(`❌ ${test.name}: ${error.message}`);
          console.error(`  ❌ ${test.name}: ${error.message}`);
        } else {
          this.results.warnings.push(`⚠️ ${test.name}: ${error.message}`);
          console.warn(`  ⚠️ ${test.name}: ${error.message}`);
        }
      }
    }
    
    console.log('');
  }

  /**
   * Test 4: Test end-to-end communication
   */
  async testEndToEndCommunication() {
    console.log('📋 Test 4: Testing End-to-End Communication...');
    
    // Test simple IPC calls that should work
    const e2eTests = [
      {
        name: 'Config: Get Safe Config',
        api: 'configAPI',
        method: 'getSafe',
        validate: (result) => result && typeof result === 'object'
      },
      {
        name: 'System: Get Info',
        api: 'systemAPI',
        method: 'getInfo',
        validate: (result) => result && typeof result === 'object'
      },
      {
        name: 'Window: Is Maximized',
        api: 'windowAPI',
        method: 'isMaximized',
        validate: (result) => typeof result === 'boolean'
      }
    ];

    for (const test of e2eTests) {
      this.testCount++;
      try {
        const api = window[test.api];
        if (!api) {
          this.results.failed.push(`❌ ${test.name}: API not available`);
          continue;
        }

        const result = await api[test.method]();
        if (test.validate(result)) {
          this.results.passed.push(`✅ ${test.name}: End-to-end communication working`);
          console.log(`  ✅ ${test.name}: Working`);
        } else {
          this.results.failed.push(`❌ ${test.name}: Invalid response format`);
          console.error(`  ❌ ${test.name}: Invalid response`);
        }
      } catch (error) {
        this.results.failed.push(`❌ ${test.name}: ${error.message}`);
        console.error(`  ❌ ${test.name}: ${error.message}`);
      }
    }
    
    console.log('');
  }

  /**
   * Generate comprehensive report
   */
  generateReport() {
    const total = this.testCount;
    const passed = this.results.passed.length;
    const failed = this.results.failed.length;
    const warnings = this.results.warnings.length;
    const successRate = ((passed / total) * 100).toFixed(1);

    this.results.summary = {
      total,
      passed,
      failed,
      warnings,
      successRate: `${successRate}%`
    };

    console.log('📊 Integration Verification Report');
    console.log('=====================================');
    console.log(`Total Tests: ${total}`);
    console.log(`✅ Passed: ${passed}`);
    console.log(`❌ Failed: ${failed}`);
    console.log(`⚠️  Warnings: ${warnings}`);
    console.log(`Success Rate: ${successRate}%`);
    console.log('=====================================\n');

    if (failed > 0) {
      console.log('❌ Failed Tests:');
      this.results.failed.forEach(test => console.log(`  ${test}`));
      console.log('');
    }

    if (warnings > 0) {
      console.log('⚠️  Warnings:');
      this.results.warnings.forEach(warning => console.log(`  ${warning}`));
      console.log('');
    }

    if (failed === 0 && warnings === 0) {
      console.log('🎉 All integration tests passed! Front-end and back-end are fully connected.');
    } else if (failed === 0) {
      console.log('✅ All critical tests passed! Some services may not be initialized yet.');
    } else {
      console.log('⚠️  Some integration tests failed. Please check the errors above.');
    }
  }

  /**
   * Get results as JSON
   */
  getResults() {
    return this.results;
  }
}

// Auto-run if in browser context
if (typeof window !== 'undefined') {
  // Wait for DOM and APIs to be ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(() => {
        const verifier = new IntegrationVerifier();
        verifier.runAllTests().then(results => {
          // Store results globally for debugging
          window.integrationTestResults = results;
        });
      }, 2000); // Wait 2 seconds for services to initialize
    });
  } else {
    setTimeout(() => {
      const verifier = new IntegrationVerifier();
      verifier.runAllTests().then(results => {
        window.integrationTestResults = results;
      });
    }, 2000);
  }
  
  // Export to window for zen-systematic-debugger
  if (typeof window !== 'undefined') {
    // Create instance and expose
    const verifierInstance = new IntegrationVerifier();
    window.integrationVerifier = verifierInstance;
    
    console.log('%c✅ Integration Verifier exposed to window.integrationVerifier', 'color: #00ff88; font-weight: bold;');
  }
}

// Export for manual use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = IntegrationVerifier;
}

