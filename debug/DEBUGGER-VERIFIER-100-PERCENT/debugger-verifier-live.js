/**
 * DEBUGGER VERIFIER - 100% LIVE
 * 
 * Verifies all debuggers and debugging tools are properly loaded and functional
 * This is the master verification tool that runs after all other debuggers load
 * 
 * Features:
 * - Verifies all debugger tools are loaded
 * - Checks API availability
 * - Validates event handlers
 * - Reports missing or broken debuggers
 * - Provides comprehensive status report
 */

(function() {
  'use strict';

  console.log('🔍 DEBUGGER VERIFIER: Starting comprehensive verification...');

  const verificationResults = {
    timestamp: new Date().toISOString(),
    debuggers: {},
    apis: {},
    eventHandlers: {},
    overall: {
      loaded: 0,
      failed: 0,
      warnings: 0
    }
  };

  /**
   * Verify a debugger tool exists and is functional
   */
  function verifyDebugger(name, globalName, requiredMethods = []) {
    const result = {
      name,
      globalName,
      exists: false,
      functional: false,
      methods: {},
      issues: []
    };

    try {
      // Check if global exists
      if (typeof window[globalName] === 'undefined') {
        result.issues.push(`Global ${globalName} not found`);
        verificationResults.overall.failed++;
        return result;
      }

      result.exists = true;

      // Check required methods
      let allMethodsPresent = true;
      for (const method of requiredMethods) {
        const exists = typeof window[globalName][method] === 'function';
        result.methods[method] = exists;
        if (!exists) {
          result.issues.push(`Method ${method} not found`);
          allMethodsPresent = false;
        }
      }

      result.functional = allMethodsPresent;
      
      if (result.functional) {
        verificationResults.overall.loaded++;
        console.log(`✅ ${name}: Verified and functional`);
      } else {
        verificationResults.overall.warnings++;
        console.warn(`⚠️ ${name}: Loaded but missing methods:`, result.issues);
      }

    } catch (error) {
      result.issues.push(`Verification error: ${error.message}`);
      verificationResults.overall.failed++;
      console.error(`❌ ${name}: Verification failed:`, error);
    }

    return result;
  }

  /**
   * Verify API availability
   */
  function verifyAPI(name, apiName, requiredMethods = []) {
    const result = {
      name,
      apiName,
      exists: false,
      methods: {},
      issues: []
    };

    try {
      if (typeof window[apiName] === 'undefined') {
        result.issues.push(`API ${apiName} not found`);
        return result;
      }

      result.exists = true;

      for (const method of requiredMethods) {
        const exists = typeof window[apiName][method] === 'function';
        result.methods[method] = exists;
        if (!exists) {
          result.issues.push(`Method ${method} not found`);
        }
      }

      console.log(`✅ API ${name}: Available`);

    } catch (error) {
      result.issues.push(`API error: ${error.message}`);
      console.error(`❌ API ${name}: Error:`, error);
    }

    return result;
  }

  /**
   * Verify event handler registration
   */
  function verifyEventHandler(name, apiName, event) {
    const result = {
      name,
      apiName,
      event,
      canRegister: false,
      issues: []
    };

    try {
      if (typeof window[apiName] === 'undefined') {
        result.issues.push(`API ${apiName} not found`);
        return result;
      }

      if (typeof window[apiName].on !== 'function') {
        result.issues.push(`API ${apiName}.on() not found`);
        return result;
      }

      // Test registration (don't actually register, just check if method exists)
      result.canRegister = true;
      console.log(`✅ Event ${name}: Can register ${event}`);

    } catch (error) {
      result.issues.push(`Event handler error: ${error.message}`);
      console.error(`❌ Event ${name}: Error:`, error);
    }

    return result;
  }

  // ===== VERIFY CORE APIS =====
  console.log('\n📋 Verifying Core APIs...');
  
  verificationResults.apis.voiceAPI = verifyAPI(
    'Voice API',
    'voiceAPI',
    ['initialize', 'sendAudio', 'startListening', 'endSpeech', 'sendTextMessage', 'interrupt', 'on', 'removeListener']
  );

  verificationResults.apis.voiceBridgeAPI = verifyAPI(
    'Voice Bridge API',
    'voiceBridgeAPI',
    ['initialize', 'startListening', 'stopListening', 'processText', 'interrupt', 'on']
  );

  verificationResults.apis.wakeWordAPI = verifyAPI(
    'Wake Word API',
    'wakeWordAPI',
    ['sendAudioToWakeWord', 'checkWakeWordStatus', 'on', 'removeListener']
  );

  verificationResults.apis.systemAPI = verifyAPI(
    'System API',
    'systemAPI',
    ['getInfo', 'getPerformanceMetrics']
  );

  verificationResults.apis.debuggerAPI = verifyAPI(
    'Debugger API',
    'debuggerAPI',
    ['saveErrors', 'saveAnalyzerReport', 'saveErrorFixerReport', 'saveDebuggerFile']
  );

  // ===== VERIFY DEBUGGER TOOLS =====
  console.log('\n🔧 Verifying Debugger Tools...');

  verificationResults.debuggers.consoleErrorDebugger = verifyDebugger(
    'Console Error Live Debugger',
    'consoleErrorDebugger',
    ['init', 'getErrors', 'generateReport']
  );

  verificationResults.debuggers.enhancedAnalyzer = verifyDebugger(
    'Enhanced Comprehensive Analyzer',
    'enhancedAnalyzer',
    ['run', 'getReport', 'getErrors', 'getWarnings']
  );

  verificationResults.debuggers.errorFixer = verifyDebugger(
    'Automated Error Fixer',
    'errorFixer',
    ['execute', 'getReport']
  );

  verificationResults.debuggers.vadDebugger = verifyDebugger(
    'VAD Debugger',
    'vadDebugger',
    ['initialize', 'showStats', 'startMonitoring', 'stopMonitoring']
  );

  // ===== VERIFY EVENT HANDLERS =====
  console.log('\n📡 Verifying Event Handlers...');

  verificationResults.eventHandlers.voiceSttComplete = verifyEventHandler(
    'STT Complete',
    'voiceAPI',
    'voice:stt:complete'
  );

  verificationResults.eventHandlers.voiceAiSpeaking = verifyEventHandler(
    'AI Speaking',
    'voiceAPI',
    'voice:ai:speaking'
  );

  verificationResults.eventHandlers.voiceTtsAudio = verifyEventHandler(
    'TTS Audio',
    'voiceAPI',
    'voice:tts:audio'
  );

  verificationResults.eventHandlers.wakeWordDetected = verifyEventHandler(
    'Wake Word Detected',
    'wakeWordAPI',
    'wake-word:detected'
  );

  // ===== GENERATE REPORT =====
  console.log('\n📊 VERIFICATION REPORT:');
  console.log('='.repeat(60));
  console.log(`✅ Loaded: ${verificationResults.overall.loaded}`);
  console.log(`⚠️ Warnings: ${verificationResults.overall.warnings}`);
  console.log(`❌ Failed: ${verificationResults.overall.failed}`);
  console.log('='.repeat(60));

  // Save report
  if (window.debuggerAPI && window.debuggerAPI.saveAnalyzerReport) {
    window.debuggerAPI.saveAnalyzerReport({
      type: 'debugger-verification',
      ...verificationResults
    }).then(result => {
      if (result.success) {
        console.log(`✅ Verification report saved: ${result.path}`);
      }
    }).catch(err => {
      console.warn('⚠️ Could not save verification report:', err);
    });
  }

  // Expose verifier globally
  window.debuggerVerifier = {
    results: verificationResults,
    
    /**
     * Re-run verification
     */
    verify: function() {
      console.log('🔄 Re-running verification...');
      location.reload();
    },
    
    /**
     * Get verification summary
     */
    getSummary: function() {
      return {
        loaded: verificationResults.overall.loaded,
        warnings: verificationResults.overall.warnings,
        failed: verificationResults.overall.failed,
        total: verificationResults.overall.loaded + verificationResults.overall.warnings + verificationResults.overall.failed
      };
    },
    
    /**
     * Get full report
     */
    getReport: function() {
      return verificationResults;
    },
    
    /**
     * Check if specific debugger is loaded
     */
    isLoaded: function(debuggerName) {
      return verificationResults.debuggers[debuggerName]?.functional || false;
    },
    
    /**
     * Check if specific API is available
     */
    isAPIAvailable: function(apiName) {
      return verificationResults.apis[apiName]?.exists || false;
    }
  };

  console.log('✅ DEBUGGER VERIFIER: Verification complete');
  console.log('💡 Access results via: window.debuggerVerifier.getReport()');
  
  // Save verification results to server (✅ November 26, 2025)
  if (window.debuggerAPI && window.debuggerAPI.saveMethodVerification) {
    window.debuggerAPI.saveMethodVerification(verificationResults)
      .then(result => {
        if (result.success) {
          console.log(`💾 Verification results saved: ${result.path}`);
          console.log('📊 Summary:', result.summary);
        }
      })
      .catch(error => {
        console.warn('⚠️ Could not save verification results:', error);
      });
  }

})();

