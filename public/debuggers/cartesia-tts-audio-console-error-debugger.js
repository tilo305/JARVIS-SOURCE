/**
 * Cartesia TTS Audio Console Error Debugger
 * 
 * Comprehensive LIVE debugging tool for Cartesia TTS audio playback console errors
 * Based on: @zEn DeBuGgEr.md, @cArTeSiA dOcS.md, @cArTeSiA tEsTs.md
 * 
 * Detects and fixes:
 * - "No handler registered" errors
 * - TTS playback errors
 * - Audio output setup failures
 * - IPC handler errors
 * - AudioContext suspension issues
 * - Buffer corruption errors
 * - Event listener failures
 * - Service initialization errors
 * 
 * Usage: Auto-loaded in renderer, or run in DevTools console
 */

(function() {
  'use strict';

  console.log('%c🔍 Cartesia TTS Audio Console Error Debugger', 'color: #00d9ff; font-size: 16px; font-weight: bold; background: #001122; padding: 10px;');
  console.log('%cComprehensive real-time error detection and auto-fixing for TTS audio playback', 'color: #8892b0; font-size: 12px;');

  const cartesiaTTSAudioErrorDebugger = {
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    
    errors: [],
    fixes: [],
    warnings: [],
    startTime: Date.now(),
    errorCounts: {},

    /**
     * Initialize and start monitoring
     */
    init() {
      this.monitorConsoleErrors();
      this.monitorWindowErrors();
      this.verifySystemState();
      console.log('%c✅ Cartesia TTS Audio Error Debugger ready', 'color: #00ff88; font-weight: bold;');
      console.log('%cRun: cartesiaTTSAudioErrorDebugger.help() for commands', 'color: #8892b0; font-size: 11px;');
    },

    /**
     * Monitor console for TTS audio playback errors - REAL-TIME
     */
    monitorConsoleErrors() {
      const originalError = console.error;
      const originalWarn = console.warn;
      const self = this;

      // Intercept console.error for TTS audio errors
      console.error = function(...args) {
        const message = args.join(' ');
        
        // Check if this is a TTS audio playback error
        if (self.isTTSAudioError(message)) {
          self.detectTTSAudioError(message, args);
        }
        
        // Always log original error
        originalError.apply(console, args);
      };

      // Intercept console.warn for TTS audio warnings
      console.warn = function(...args) {
        const message = args.join(' ');
        
        // Check if this is a TTS audio warning
        if (self.isTTSAudioWarning(message)) {
          self.detectTTSAudioWarning(message, args);
        }
        
        // Always log original warning
        originalWarn.apply(console, args);
      };
    },

    /**
     * Monitor window error events
     */
    monitorWindowErrors() {
      // Guard: Prevent duplicate event listener attachment
      if (this._windowErrorListenerAttached) {
        return;
      }
      
      window.addEventListener('error', (event) => {
        const message = event.message || event.error?.message || 'Unknown error';
        if (this.isTTSAudioError(message)) {
          this.detectTTSAudioError(message, [event.error]);
        }
      });

      window.addEventListener('unhandledrejection', (event) => {
        const message = event.reason?.message || 'Unhandled promise rejection';
        if (this.isTTSAudioError(message)) {
          this.detectTTSAudioError(message, [event.reason]);
        }
      });
      
      // Mark as attached
      this._windowErrorListenerAttached = true;
    },

    /**
     * Check if error is TTS audio playback related
     */
    isTTSAudioError(message) {
      const ttsErrorPatterns = [
        'tts playback error',
        'tts audio',
        'audio output setup failed',
        'no handler registered',
        'cartesia.*speak',
        'cartesia.*audio',
        'voice:tts:audio',
        'audio.*playback',
        'audiocontext.*suspended',
        'audioworklet',
        'audio.*buffer',
        'voiceapi.*not available',
        'cartesia.*not initialized',
        'tts.*connection',
        'audio.*corruption',
        'scrambling detected'
      ];
      
      const lowerMessage = message.toLowerCase();
      return ttsErrorPatterns.some(pattern => {
        const regex = new RegExp(pattern.replace(/\*/g, '.*'), 'i');
        return regex.test(lowerMessage);
      });
    },

    /**
     * Check if warning is TTS audio playback related
     */
    isTTSAudioWarning(message) {
      const ttsWarningPatterns = [
        'clipping detected',
        'audio.*warning',
        'tts.*warning',
        'buffer.*warning',
        'audiocontext.*suspended'
      ];
      
      const lowerMessage = message.toLowerCase();
      return ttsWarningPatterns.some(pattern => {
        const regex = new RegExp(pattern.replace(/\*/g, '.*'), 'i');
        return regex.test(lowerMessage);
      });
    },

    /**
     * Detect and categorize TTS audio errors
     */
    detectTTSAudioError(message, originalArgs) {
      const error = {
        message,
        timestamp: Date.now(),
        originalArgs,
        fixed: false,
        fix: null,
        category: null
      };

      // Categorize error
      if (message.includes('No handler registered') || message.includes('No handler registered for')) {
        error.category = 'ipc_handler_not_registered';
        error.fix = this.fixIPCHandlerNotRegistered(message);
        error.severity = 'critical';
      } else if (message.includes('TTS playback error') || message.includes('TTS playback')) {
        error.category = 'tts_playback_error';
        error.fix = this.fixTTSPlaybackError(message);
      } else if (message.includes('Audio output setup failed') || message.includes('audio output')) {
        error.category = 'audio_output_setup_failed';
        error.fix = this.fixAudioOutputSetup(message);
      } else if (message.includes('voiceAPI') && message.includes('not available')) {
        error.category = 'voiceapi_not_available';
        error.fix = this.fixVoiceAPINotAvailable(message);
      } else if (message.includes('cartesia') && message.includes('not initialized')) {
        error.category = 'cartesia_not_initialized';
        error.fix = this.fixCartesiaNotInitialized(message);
      } else if (message.includes('AudioContext') && message.includes('suspended')) {
        error.category = 'audiocontext_suspended';
        error.fix = this.fixAudioContextSuspended(message);
      } else if (message.includes('No valid audio samples') || message.includes('audio samples')) {
        error.category = 'invalid_audio_samples';
        error.fix = this.fixInvalidAudioSamples(message);
      } else if (message.includes('scrambling detected') || message.includes('buffer corruption')) {
        error.category = 'audio_corruption';
        error.fix = this.fixAudioCorruption(message);
      } else if (message.includes('AudioWorklet') || message.includes('audioworklet')) {
        error.category = 'audioworklet_error';
        error.fix = this.fixAudioWorkletError(message);
      } else {
        error.category = 'unknown_tts_error';
        error.fix = this.fixUnknownTTSError(message);
      }

      // Track error count
      this.errorCounts[error.category] = (this.errorCounts[error.category] || 0) + 1;

      this.errors.push(error);

      // Auto-fix if available
      if (error.fix && error.fix.autoFix) {
        this.applyFix(error);
      } else if (error.fix) {
        this.suggestFix(error);
      }

      // Log error detection
      console.log(`%c🔍 TTS Audio Error Detected: ${error.category}`, 'color: #ff6b6b; font-weight: bold;');
    },

    /**
     * Detect TTS audio warnings
     */
    detectTTSAudioWarning(message, originalArgs) {
      const warning = {
        message,
        timestamp: Date.now(),
        originalArgs,
        category: null
      };

      if (message.includes('clipping detected')) {
        warning.category = 'audio_clipping';
      } else if (message.includes('AudioContext') && message.includes('suspended')) {
        warning.category = 'audiocontext_suspended_warning';
      } else {
        warning.category = 'unknown_tts_warning';
      }

      this.warnings.push(warning);
    },

    /**
     * Fix: IPC Handler Not Registered
     */
    fixIPCHandlerNotRegistered(message) {
      const handlerMatch = message.match(/No handler registered for ['"]([^'"]+)['"]/);
      const handler = handlerMatch ? handlerMatch[1] : 'unknown';
      
      // Check if this is a Cartesia handler
      const isCartesiaHandler = handler.includes('cartesia:');
      
      return {
        description: `IPC handler "${handler}" not registered`,
        autoFix: false,
        fix: isCartesiaHandler 
          ? `CRITICAL: Cartesia handler "${handler}" not registered. Check:\n` +
            `1. main.js line 512: setupCartesiaIPC(ipcMain, { service: null, window: null }) - Phase 1 registration\n` +
            `2. ipc/cartesia-ipc-handlers.js line 100: ipcMain.handle('${handler}', ...) - Handler definition\n` +
            `3. Verify handlersRegistered flag is set correctly\n` +
            `4. Check console for "✅ Cartesia IPC handlers registered (Phase 1)" message`
          : `Check main.js - handlers should be registered in Phase 1. Verify ${handler} is registered in appropriate IPC handler file`,
        verified: this.verifyIPCHandler(handler),
        diagnostic: {
          checkPhase1: isCartesiaHandler 
            ? 'Check main.js line 512 for Cartesia Phase 1 registration'
            : 'Check main.js for early handler registration',
          checkPhase2: isCartesiaHandler
            ? 'Check main.js line 335 for Cartesia Phase 2 service injection'
            : 'Check main.js for service injection',
          checkHandler: `Verify ${handler} exists in ${isCartesiaHandler ? 'ipc/cartesia-ipc-handlers.js' : 'appropriate IPC handler file'}`,
          handlerName: handler,
          isCartesia: isCartesiaHandler
        }
      };
    },

    /**
     * Fix: TTS Playback Error
     */
    fixTTSPlaybackError(message) {
      return {
        description: 'TTS audio playback failed',
        autoFix: false,
        fix: 'Check: 1) AudioContext state, 2) AudioWorklet loaded, 3) Event listener registered, 4) Audio samples valid',
        verified: this.verifyTTSPlayback(),
        diagnostic: {
          checkAudioContext: 'Run: audioOutputContext?.state',
          checkAudioWorklet: 'Run: audioPlaybackNode ? "loaded" : "not loaded"',
          checkEventListener: 'Run: window.voiceAPI?.on ? "registered" : "not registered"',
          checkSamples: 'Check console for "No valid audio samples" error'
        }
      };
    },

    /**
     * Fix: Audio Output Setup Failed
     */
    fixAudioOutputSetup(message) {
      return {
        description: 'Audio output setup failed',
        autoFix: true,
        fix: 'Retry audio output setup',
        verified: false,
        action: async () => {
          try {
            if (typeof setupAudioOutput === 'function') {
              await setupAudioOutput();
              return { success: true, message: 'Audio output setup retried' };
            }
            return { success: false, message: 'setupAudioOutput function not available' };
          } catch (error) {
            return { success: false, message: error.message };
          }
        }
      };
    },

    /**
     * Fix: VoiceAPI Not Available
     */
    fixVoiceAPINotAvailable(message) {
      return {
        description: 'window.voiceAPI not available',
        autoFix: false,
        fix: 'Check preload.cjs - voiceAPI should be exposed via contextBridge',
        verified: this.verifyVoiceAPI(),
        diagnostic: {
          checkPreload: 'Verify preload.cjs exposes voiceAPI',
          checkContextBridge: 'Check contextBridge.exposeInMainWorld("voiceAPI", ...)',
          checkEventMapping: 'Verify voice:tts:audio event mapping in preload.cjs'
        }
      };
    },

    /**
     * Fix: Cartesia Not Initialized
     */
    fixCartesiaNotInitialized(message) {
      return {
        description: 'Cartesia service not initialized',
        autoFix: true,
        fix: 'Connect to Cartesia TTS',
        verified: false,
        action: async () => {
          try {
            if (window.cartesiaAPI && window.cartesiaAPI.connect) {
              await window.cartesiaAPI.connect();
              return { success: true, message: 'Cartesia connection attempted' };
            }
            return { success: false, message: 'cartesiaAPI.connect not available' };
          } catch (error) {
            return { success: false, message: error.message };
          }
        }
      };
    },

    /**
     * Fix: AudioContext Suspended
     */
    fixAudioContextSuspended(message) {
      return {
        description: 'AudioContext is suspended (browser autoplay policy)',
        autoFix: true,
        fix: 'Resume AudioContext',
        verified: false,
        action: async () => {
          try {
            if (typeof audioOutputContext !== 'undefined' && audioOutputContext) {
              if (audioOutputContext.state === 'suspended') {
                await audioOutputContext.resume();
                return { success: true, message: 'AudioContext resumed' };
              }
              return { success: true, message: 'AudioContext already running' };
            }
            if (window.audioOutputContext) {
              if (window.audioOutputContext.state === 'suspended') {
                await window.audioOutputContext.resume();
                return { success: true, message: 'AudioContext resumed' };
              }
              return { success: true, message: 'AudioContext already running' };
            }
            return { success: false, message: 'audioOutputContext not found' };
          } catch (error) {
            return { success: false, message: error.message };
          }
        }
      };
    },

    /**
     * Fix: Invalid Audio Samples
     */
    fixInvalidAudioSamples(message) {
      return {
        description: 'No valid audio samples found in data',
        autoFix: false,
        fix: 'Check audio data format - should have data.audio, data.samples, or data.audioData',
        verified: false,
        diagnostic: {
          checkDataFormat: 'Verify audio data has: audio, samples, or audioData property',
          checkDataTypes: 'Check if data is Float32Array, ArrayBuffer, or Array',
          checkEventSource: 'Verify voice:tts:audio event is being emitted correctly'
        }
      };
    },

    /**
     * Fix: Audio Corruption
     */
    fixAudioCorruption(message) {
      return {
        description: 'Audio corruption detected (scrambling or buffer issues)',
        autoFix: false,
        fix: 'Check: 1) Buffer transfer ownership, 2) Array.from() for Float32Array, 3) Byte alignment',
        verified: false,
        diagnostic: {
          checkBufferTransfer: 'Verify ArrayBuffer transfer in postMessage',
          checkFloat32Conversion: 'Check Array.from() for Float32Array conversion',
          checkByteAlignment: 'Verify 4-byte alignment for Float32 samples'
        }
      };
    },

    /**
     * Fix: AudioWorklet Error
     */
    fixAudioWorkletError(message) {
      return {
        description: 'AudioWorklet error',
        autoFix: true,
        fix: 'Retry AudioWorklet module loading',
        verified: false,
        action: async () => {
          try {
            if (typeof setupAudioOutput === 'function') {
              await setupAudioOutput();
              return { success: true, message: 'AudioWorklet reload attempted' };
            }
            return { success: false, message: 'setupAudioOutput not available' };
          } catch (error) {
            return { success: false, message: error.message };
          }
        }
      };
    },

    /**
     * Fix: Unknown TTS Error
     */
    fixUnknownTTSError(message) {
      return {
        description: 'Unknown TTS audio error',
        autoFix: false,
        fix: 'Investigate error message and stack trace',
        verified: false,
        diagnostic: {
          checkStack: 'Review error stack trace',
          checkContext: 'Check when error occurs (during setup, playback, or cleanup)',
          checkRelatedErrors: 'Look for related errors in console'
        }
      };
    },

    /**
     * Verify IPC Handler
     */
    verifyIPCHandler(handler) {
      const expectedHandlers = [
        'cartesia:connect',
        'cartesia:disconnect',
        'cartesia:stt:start',
        'cartesia:stt:stop',
        'cartesia:send-audio',
        'cartesia:tts:speak',
        'cartesia:tts:cancel',
        'cartesia:get-status',
        'cartesia:get-stats'
      ];
      
      return expectedHandlers.includes(handler);
    },

    /**
     * Verify TTS Playback Setup
     */
    verifyTTSPlayback() {
      const checks = {
        voiceAPI: !!window.voiceAPI,
        voiceAPIOn: !!(window.voiceAPI && typeof window.voiceAPI.on === 'function'),
        cartesiaAPI: !!window.cartesiaAPI,
        audioContext: !!(typeof AudioContext !== 'undefined' || typeof webkitAudioContext !== 'undefined')
      };
      
      return Object.values(checks).every(v => v === true);
    },

    /**
     * Verify VoiceAPI
     */
    verifyVoiceAPI() {
      return !!(window.voiceAPI && typeof window.voiceAPI.on === 'function');
    },

    /**
     * Apply auto-fix
     */
    async applyFix(error) {
      if (!error.fix || !error.fix.action) return;
      
      console.log(`%c🔧 Applying auto-fix for: ${error.category}`, 'color: #ffd93d; font-weight: bold;');
      
      try {
        const result = await error.fix.action();
        if (result.success) {
          error.fixed = true;
          this.fixes.push({
            error: error.category,
            timestamp: Date.now(),
            success: true,
            message: result.message
          });
          console.log(`%c✅ Auto-fix applied: ${result.message}`, 'color: #00ff88; font-weight: bold;');
        } else {
          console.warn(`%c⚠️ Auto-fix failed: ${result.message}`, 'color: #ff6b6b;');
        }
      } catch (fixError) {
        console.error(`%c❌ Auto-fix error: ${fixError.message}`, 'color: #ff6b6b;');
      }
    },

    /**
     * Suggest fix (manual)
     */
    suggestFix(error) {
      console.log(`%c💡 Fix Suggestion for: ${error.category}`, 'color: #00d9ff; font-weight: bold;');
      console.log(`   ${error.fix.description}`);
      console.log(`   Fix: ${error.fix.fix}`);
      
      if (error.fix.diagnostic) {
        console.log('   Diagnostic Steps:');
        Object.entries(error.fix.diagnostic).forEach(([key, value]) => {
          console.log(`     - ${key}: ${value}`);
        });
      }
    },

    /**
     * Verify system state
     */
    async verifySystemState() {
      console.log('\n📋 Verifying Cartesia TTS Audio System State...');
      
      const state = {
        voiceAPI: !!window.voiceAPI,
        voiceAPIOn: !!(window.voiceAPI && typeof window.voiceAPI.on === 'function'),
        cartesiaAPI: !!window.cartesiaAPI,
        cartesiaSpeak: !!(window.cartesiaAPI && typeof window.cartesiaAPI.speak === 'function'),
        audioContext: !!(typeof AudioContext !== 'undefined' || typeof webkitAudioContext !== 'undefined'),
        audioOutputContext: !!(typeof audioOutputContext !== 'undefined' && audioOutputContext),
        audioPlaybackNode: !!(typeof audioPlaybackNode !== 'undefined' && audioPlaybackNode)
      };
      
      console.log('📊 System State:');
      Object.entries(state).forEach(([key, value]) => {
        console.log(`   ${value ? '✅' : '❌'} ${key}: ${value}`);
      });
      
      return state;
    },

    /**
     * Get error summary
     */
    getErrorSummary() {
      const summary = {
        totalErrors: this.errors.length,
        totalWarnings: this.warnings.length,
        totalFixes: this.fixes.length,
        errorCounts: this.errorCounts,
        errorsByCategory: {},
        recentErrors: this.errors.slice(-10)
      };
      
      // Group errors by category
      this.errors.forEach(error => {
        if (!summary.errorsByCategory[error.category]) {
          summary.errorsByCategory[error.category] = [];
        }
        summary.errorsByCategory[error.category].push(error);
      });
      
      return summary;
    },

    /**
     * Print error report
     */
    printReport() {
      console.log('\n' + '='.repeat(80));
      console.log('%c📊 CARTESIA TTS AUDIO ERROR REPORT', 'color: #00d9ff; font-size: 14px; font-weight: bold;');
      console.log('='.repeat(80));
      
      const summary = this.getErrorSummary();
      
      console.log(`\n📈 Statistics:`);
      console.log(`   Total Errors: ${summary.totalErrors}`);
      console.log(`   Total Warnings: ${summary.totalWarnings}`);
      console.log(`   Total Fixes Applied: ${summary.totalFixes}`);
      
      if (Object.keys(summary.errorCounts).length > 0) {
        console.log(`\n📊 Errors by Category:`);
        Object.entries(summary.errorCounts).forEach(([category, count]) => {
          console.log(`   ${category}: ${count}`);
        });
      }
      
      if (summary.recentErrors.length > 0) {
        console.log(`\n🔍 Recent Errors (last 10):`);
        summary.recentErrors.forEach((error, i) => {
          console.log(`   ${i + 1}. [${error.category}] ${error.message.substring(0, 60)}...`);
          if (error.fixed) {
            console.log(`      ✅ Fixed`);
          } else if (error.fix) {
            console.log(`      💡 Fix: ${error.fix.fix}`);
          }
        });
      } else {
        console.log(`\n✅ No errors detected!`);
      }
      
      console.log('\n' + '='.repeat(80));
    },

    /**
     * Help command
     */
    help() {
      console.log('\n' + '='.repeat(80));
      console.log('%c🔍 Cartesia TTS Audio Console Error Debugger - Help', 'color: #00d9ff; font-size: 14px; font-weight: bold;');
      console.log('='.repeat(80));
      console.log('\n📋 Commands:');
      console.log('   cartesiaTTSAudioErrorDebugger.printReport() - Show error report');
      console.log('   cartesiaTTSAudioErrorDebugger.getErrorSummary() - Get error summary');
      console.log('   cartesiaTTSAudioErrorDebugger.verifySystemState() - Verify system state');
      console.log('   cartesiaTTSAudioErrorDebugger.errors - View all errors');
      console.log('   cartesiaTTSAudioErrorDebugger.warnings - View all warnings');
      console.log('   cartesiaTTSAudioErrorDebugger.fixes - View all fixes applied');
      console.log('\n💡 This debugger automatically monitors console errors in real-time.');
      console.log('💡 Errors are categorized and fixes are suggested or auto-applied.');
      console.log('\n' + '='.repeat(80));
    }
  };

  // Auto-initialize
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      cartesiaTTSAudioErrorDebugger.init();
    });
  } else {
    cartesiaTTSAudioErrorDebugger.init();
  }

  // Expose to window
  window.cartesiaTTSAudioErrorDebugger = cartesiaTTSAudioErrorDebugger;
  window.cartesiaTTSAudioErrors = cartesiaTTSAudioErrorDebugger;

  console.log('✅ Cartesia TTS Audio Console Error Debugger loaded');
  console.log('💡 Run: cartesiaTTSAudioErrorDebugger.help()');
})();

