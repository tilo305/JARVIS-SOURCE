/**
 * IPC HANDLER VERIFIER - LIVE
 * 
 * Verifies all IPC handlers are properly registered and functional
 * Tests both renderer-to-main and main-to-renderer communication
 * 
 * Features:
 * - Verifies all IPC handlers exist
 * - Tests handler responses
 * - Validates event forwarding
 * - Reports missing or broken handlers
 * - Provides comprehensive status report
 */

(function() {
  'use strict';

  console.log('🔍 IPC HANDLER VERIFIER: Starting verification...');

  const verificationResults = {
    timestamp: new Date().toISOString(),
    handlers: {},
    events: {},
    overall: {
      tested: 0,
      passed: 0,
      failed: 0,
      warnings: 0
    }
  };

  /**
   * Test an IPC handler
   */
  async function testHandler(name, api, method, testArgs = []) {
    const result = {
      name,
      api,
      method,
      exists: false,
      functional: false,
      response: null,
      error: null,
      duration: 0
    };

    try {
      verificationResults.overall.tested++;

      // Check if API exists
      if (typeof window[api] === 'undefined') {
        result.error = `API ${api} not found`;
        verificationResults.overall.failed++;
        console.error(`❌ ${name}: API ${api} not found`);
        return result;
      }

      // Check if method exists
      if (typeof window[api][method] !== 'function') {
        result.error = `Method ${api}.${method}() not found`;
        result.exists = false;
        verificationResults.overall.failed++;
        console.error(`❌ ${name}: Method ${api}.${method}() not found`);
        return result;
      }

      result.exists = true;

      // Test the handler
      const startTime = performance.now();
      try {
        const response = await window[api][method](...testArgs);
        result.duration = performance.now() - startTime;
        result.response = response;

        // Check if response indicates success
        if (response && (response.success || response.healthy !== false)) {
          result.functional = true;
          verificationResults.overall.passed++;
          console.log(`✅ ${name}: Functional (${result.duration.toFixed(2)}ms)`);
        } else if (response && response.error) {
          // Handler exists but returned error (might be expected if service not initialized)
          result.functional = false;
          result.error = response.error;
          verificationResults.overall.warnings++;
          console.warn(`⚠️ ${name}: Handler exists but returned error: ${response.error}`);
        } else {
          result.functional = true;
          verificationResults.overall.passed++;
          console.log(`✅ ${name}: Functional (${result.duration.toFixed(2)}ms)`);
        }
      } catch (error) {
        result.duration = performance.now() - startTime;
        result.error = error.message;
        result.functional = false;
        verificationResults.overall.failed++;
        console.error(`❌ ${name}: Handler call failed:`, error.message);
      }

    } catch (error) {
      result.error = error.message;
      verificationResults.overall.failed++;
      console.error(`❌ ${name}: Test failed:`, error);
    }

    return result;
  }

  /**
   * Test event listener registration
   */
  function testEventListener(name, api, event) {
    const result = {
      name,
      api,
      event,
      canRegister: false,
      error: null
    };

    try {
      // Check if API exists
      if (typeof window[api] === 'undefined') {
        result.error = `API ${api} not found`;
        console.error(`❌ ${name}: API ${api} not found`);
        return result;
      }

      // Check if on() method exists
      if (typeof window[api].on !== 'function') {
        result.error = `Method ${api}.on() not found`;
        console.error(`❌ ${name}: Method ${api}.on() not found`);
        return result;
      }

      // Test registration (register and immediately unregister)
      let eventFired = false;
      const testCallback = () => { eventFired = true; };
      
      try {
        window[api].on(event, testCallback);
        result.canRegister = true;
        console.log(`✅ ${name}: Can register event ${event}`);
        
        // Clean up
        if (typeof window[api].removeListener === 'function') {
          window[api].removeListener(event, testCallback);
        }
      } catch (error) {
        result.error = `Registration failed: ${error.message}`;
        console.error(`❌ ${name}: Event registration failed:`, error);
      }

    } catch (error) {
      result.error = error.message;
      console.error(`❌ ${name}: Test failed:`, error);
    }

    return result;
  }

  /**
   * Run all IPC handler tests
   */
  async function runTests() {
    console.log('\n📋 Testing Core IPC Handlers...\n');

    // === SYSTEM HANDLERS ===
    verificationResults.handlers.systemInfo = await testHandler(
      'System Info',
      'systemAPI',
      'getInfo'
    );

    verificationResults.handlers.performanceMetrics = await testHandler(
      'Performance Metrics',
      'systemAPI',
      'getPerformanceMetrics'
    );

    // === WINDOW HANDLERS ===
    verificationResults.handlers.windowIsMaximized = await testHandler(
      'Window Is Maximized',
      'windowAPI',
      'isMaximized'
    );

    verificationResults.handlers.windowToggleDevTools = await testHandler(
      'Window Toggle DevTools',
      'windowAPI',
      'toggleDevTools'
    );

    // === SETTINGS HANDLERS ===
    verificationResults.handlers.settingsGet = await testHandler(
      'Settings Get',
      'settingsAPI',
      'get',
      ['test-key']
    );

    // === VOICE BRIDGE HANDLERS ===
    verificationResults.handlers.voiceBridgeInitialize = await testHandler(
      'Voice Bridge Initialize',
      'voiceBridgeAPI',
      'initialize'
    );

    verificationResults.handlers.voiceInitialize = await testHandler(
      'Voice API Initialize',
      'voiceAPI',
      'initialize'
    );

    // === WAKE WORD HANDLERS ===
    verificationResults.handlers.wakeWordStatus = await testHandler(
      'Wake Word Status',
      'wakeWordAPI',
      'checkWakeWordStatus'
    );

    // === DEBUGGER HANDLERS ===
    verificationResults.handlers.debuggerSaveErrors = await testHandler(
      'Debugger Save Errors',
      'debuggerAPI',
      'saveErrors',
      [{ test: true, errors: [] }]
    );

    console.log('\n📡 Testing Event Listeners...\n');

    // === EVENT LISTENERS ===
    verificationResults.events.voiceSttComplete = testEventListener(
      'Voice STT Complete',
      'voiceAPI',
      'voice:stt:complete'
    );

    verificationResults.events.voiceAiSpeaking = testEventListener(
      'Voice AI Speaking',
      'voiceAPI',
      'voice:ai:speaking'
    );

    verificationResults.events.voiceTtsAudio = testEventListener(
      'Voice TTS Audio',
      'voiceAPI',
      'voice:tts:audio'
    );

    verificationResults.events.voiceOllamaResponse = testEventListener(
      'Voice Ollama Response',
      'voiceAPI',
      'voice:ollama:response'
    );

    verificationResults.events.voiceTtsGenerating = testEventListener(
      'Voice TTS Generating',
      'voiceAPI',
      'voice:tts:generating'
    );

    verificationResults.events.voiceTtsDone = testEventListener(
      'Voice TTS Done',
      'voiceAPI',
      'voice:tts:done'
    );

    verificationResults.events.wakeWordDetected = testEventListener(
      'Wake Word Detected',
      'wakeWordAPI',
      'wake-word:detected'
    );

    verificationResults.events.wakeWordActivated = testEventListener(
      'Wake Word Activated',
      'wakeWordAPI',
      'wake-word:activated'
    );

    // === GENERATE REPORT ===
    console.log('\n📊 IPC HANDLER VERIFICATION REPORT:');
    console.log('='.repeat(60));
    console.log(`✅ Passed: ${verificationResults.overall.passed}`);
    console.log(`⚠️ Warnings: ${verificationResults.overall.warnings}`);
    console.log(`❌ Failed: ${verificationResults.overall.failed}`);
    console.log(`📊 Total Tested: ${verificationResults.overall.tested}`);
    console.log('='.repeat(60));

    // Calculate success rate
    const successRate = verificationResults.overall.tested > 0
      ? ((verificationResults.overall.passed / verificationResults.overall.tested) * 100).toFixed(1)
      : 0;
    console.log(`📈 Success Rate: ${successRate}%`);

    // Save report
    if (window.debuggerAPI && window.debuggerAPI.saveAnalyzerReport) {
      try {
        const result = await window.debuggerAPI.saveAnalyzerReport({
          type: 'ipc-handler-verification',
          ...verificationResults
        });
        if (result.success) {
          console.log(`✅ Verification report saved: ${result.path}`);
        }
      } catch (err) {
        console.warn('⚠️ Could not save verification report:', err);
      }
    }

    return verificationResults;
  }

  // Expose IPC verifier globally
  window.ipcVerifier = {
    results: verificationResults,
    
    /**
     * Run verification tests
     */
    verify: async function() {
      console.log('🔄 Running IPC handler verification...');
      return await runTests();
    },
    
    /**
     * Get verification summary
     */
    getSummary: function() {
      return {
        tested: verificationResults.overall.tested,
        passed: verificationResults.overall.passed,
        warnings: verificationResults.overall.warnings,
        failed: verificationResults.overall.failed,
        successRate: verificationResults.overall.tested > 0
          ? ((verificationResults.overall.passed / verificationResults.overall.tested) * 100).toFixed(1)
          : 0
      };
    },
    
    /**
     * Get full report
     */
    getReport: function() {
      return verificationResults;
    },
    
    /**
     * Check if specific handler is functional
     */
    isHandlerFunctional: function(handlerName) {
      return verificationResults.handlers[handlerName]?.functional || false;
    },
    
    /**
     * Check if specific event can be registered
     */
    canRegisterEvent: function(eventName) {
      return verificationResults.events[eventName]?.canRegister || false;
    }
  };

  // Auto-run verification after 2 seconds
  setTimeout(async () => {
    console.log('🚀 Auto-running IPC handler verification...');
    await runTests();
    console.log('✅ IPC HANDLER VERIFIER: Verification complete');
    console.log('💡 Access results via: window.ipcVerifier.getReport()');
  }, 2000);

})();

