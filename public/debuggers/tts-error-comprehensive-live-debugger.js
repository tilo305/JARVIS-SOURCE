/**
 * TTS Error Comprehensive Live Debugger
 * 
 * Based on: @gHiDrA eNgInEeRiNg.md and @aUdIo PrOcEsSiNg.md
 * 
 * Comprehensive LIVE debugging tool for TTS errors:
 * - Detects empty error objects ({}) in logs
 * - Monitors TTS connection failures
 * - Tracks Cartesia TTS WebSocket errors
 * - Monitors VoiceBridge TTS error handling
 * - Detects error serialization issues
 * - Provides real-time error analysis
 * 
 * Usage: Auto-loaded, or access via ttsErrorComprehensiveDebugger in DevTools console
 */

(function() {
  'use strict';
  
  // Don't auto-initialize - let debug manager handle it
  // Only log if debug is enabled
  if (window.debugManager && window.debugManager.initialized) {
    const ttsDebugEnabled = window.debugManager.getSetting('debug.ttsErrorDebugging.enabled', true);
    if (!ttsDebugEnabled) {
      // Debugger disabled in settings, don't initialize
      return;
    }
  }
  
  console.log('%c🔍 TTS ERROR COMPREHENSIVE LIVE DEBUGGER', 'color: #00ffff; font-size: 16px; font-weight: bold; background: #001122; padding: 10px;');
  console.log('%cComprehensive real-time TTS error detection and analysis', 'color: #8892b0; font-size: 12px;');
  
  const ttsErrorComprehensiveDebugger = {
    errors: [],
    warnings: [],
    fixes: [],
    startTime: Date.now(),
    monitoring: false,
    settings: {
      monitorConsoleErrors: true,
      monitorWindowErrors: true,
      monitorTTSEvents: true,
      detectEmptyErrorObjects: true,
      detectConnectionErrors: true,
      detectAudioPlaybackErrors: true,
      detectWebSocketErrors: true,
      generateReports: true,
      reportInterval: 30000
    },
    
    /**
     * Configure debugger with settings
     */
    configure(settings) {
      this.settings = { ...this.settings, ...settings };
    },
    
    /**
     * Initialize and start monitoring
     */
    init() {
      // Check if debug manager has initialized us
      if (window.debugManager && window.debugManager.initialized) {
        // Settings already applied by debug manager
      } else {
        // Load settings manually
        this.loadSettings();
      }

      if (this.settings.monitorTTSEvents) {
        this.monitorTTSErrors();
      }
      if (this.settings.monitorConsoleErrors) {
        this.monitorConsoleErrors();
      }
      if (this.settings.monitorWindowErrors) {
        this.monitorWindowErrors();
      }
      
      this.monitoring = true;
      console.log('%c✅ TTS Error Comprehensive Live Debugger ready', 'color: #00ff88; font-weight: bold;');
      console.log('%cRun: ttsErrorComprehensiveDebugger.help() for commands', 'color: #8892b0; font-size: 11px;');
    },

    /**
     * Load settings from settings.json
     */
    async loadSettings() {
      try {
        if (window.settingsLoader) {
          const monitorConsoleErrors = await window.settingsLoader.get('debug.ttsErrorDebugging.monitorConsoleErrors', true);
          const monitorWindowErrors = await window.settingsLoader.get('debug.ttsErrorDebugging.monitorWindowErrors', true);
          const monitorTTSEvents = await window.settingsLoader.get('debug.ttsErrorDebugging.monitorTTSEvents', true);
          const detectEmptyErrorObjects = await window.settingsLoader.get('debug.ttsErrorDebugging.detectEmptyErrorObjects', true);
          const detectConnectionErrors = await window.settingsLoader.get('debug.ttsErrorDebugging.detectConnectionErrors', true);
          const detectAudioPlaybackErrors = await window.settingsLoader.get('debug.ttsErrorDebugging.detectAudioPlaybackErrors', true);
          const detectWebSocketErrors = await window.settingsLoader.get('debug.ttsErrorDebugging.detectWebSocketErrors', true);
          const generateReports = await window.settingsLoader.get('debug.ttsErrorDebugging.generateReports', true);
          const reportInterval = await window.settingsLoader.get('debug.ttsErrorDebugging.reportInterval', 30000);

          this.settings = {
            monitorConsoleErrors,
            monitorWindowErrors,
            monitorTTSEvents,
            detectEmptyErrorObjects,
            detectConnectionErrors,
            detectAudioPlaybackErrors,
            detectWebSocketErrors,
            generateReports,
            reportInterval
          };
        }
      } catch (error) {
        console.warn('Failed to load TTS error debugging settings:', error);
      }
    },
    
    /**
     * Monitor console for TTS errors
     */
    monitorConsoleErrors() {
      const originalError = console.error;
      const self = this;
      
      console.error = function(...args) {
        const message = args.join(' ');
        
        // Detect TTS error patterns
        if (message.includes('TTS error') || 
            message.includes('TTS') && message.includes('error') ||
            message.includes('Error speaking') ||
            message.includes('Processing failed')) {
          self.detectTTSError(message, args);
        }
        
        originalError.apply(console, args);
      };
    },
    
    /**
     * Monitor window errors
     */
    monitorWindowErrors() {
      // Guard: Prevent duplicate event listener attachment
      if (this._windowErrorListenerAttached) {
        return;
      }
      
      const self = this;
      
      window.addEventListener('error', (event) => {
        const message = event.message || event.error?.message || 'Unknown error';
        
        if (message.includes('TTS') || message.includes('speak') || message.includes('audio')) {
          self.errors.push({
            type: 'tts_window_error',
            message: message,
            filename: event.filename,
            lineno: event.lineno,
            colno: event.colno,
            error: event.error,
            timestamp: Date.now(),
            source: 'window.error'
          });
        }
      }, true);
      
      // Mark as attached
      this._windowErrorListenerAttached = true;
    },
    
    /**
     * Monitor TTS-specific errors
     */
    monitorTTSErrors() {
      const self = this;
      
      // Monitor voice:error events
      if (window.voiceAPI) {
        window.voiceAPI.on('voice:error', (error) => {
          self.detectTTSError('voice:error event', [error]);
        });
      }
      
      // Monitor voice-bridge:pipeline-error events
      if (window.voiceBridgeAPI) {
        window.voiceBridgeAPI.on('voice-bridge:pipeline-error', (error) => {
          self.detectTTSError('voice-bridge:pipeline-error event', [error]);
        });
      }
    },
    
    /**
     * Detect TTS error patterns
     */
    detectTTSError(message, args) {
      const error = {
        message: message,
        args: args,
        timestamp: Date.now(),
        fixed: false,
        fix: null
      };
      
      // Pattern 1: Empty error object ({})
      if (message.includes('TTS error: {}') || 
          message.includes('Error speaking') && message.includes('{}') ||
          message.includes('Processing failed: {}')) {
        error.type = 'empty_error_object';
        error.fix = this.fixEmptyErrorObject(message);
      }
      // Pattern 2: TTS connection error
      else if (message.includes('TTS') && (message.includes('connection') || message.includes('connect'))) {
        error.type = 'tts_connection_error';
        error.fix = this.fixTTSConnectionError(message);
      }
      // Pattern 3: Cartesia TTS error
      else if (message.includes('Cartesia') && message.includes('TTS')) {
        error.type = 'cartesia_tts_error';
        error.fix = this.fixCartesiaTTSError(message);
      }
      // Pattern 4: Audio playback error
      else if (message.includes('playback') || message.includes('audio') && message.includes('error')) {
        error.type = 'audio_playback_error';
        error.fix = this.fixAudioPlaybackError(message);
      }
      // Pattern 5: WebSocket error
      else if (message.includes('WebSocket') || message.includes('websocket')) {
        error.type = 'websocket_error';
        error.fix = this.fixWebSocketError(message);
      }
      else {
        error.type = 'tts_unknown_error';
        error.fix = this.fixUnknownTTSError(message);
      }
      
      this.errors.push(error);
      
      // Auto-fix if available
      if (error.fix && error.fix.autoFix) {
        this.applyFix(error);
      }
    },
    
    /**
     * Fix empty error object
     */
    fixEmptyErrorObject(message) {
      return {
        description: 'Empty error object logged - error not properly serialized',
        steps: [
          'Check error logging in voice-bridge-service.js',
          'Ensure errors are serialized before logging: error.message || error.toString()',
          'Include error stack trace in logs',
          'Format error object with message, stack, and original error'
        ],
        source: '@gHiDrA eNgInEeRiNg.md - Error Logging Patterns',
        autoFix: false,
        example: {
          before: 'log.error(\'[VoiceBridge] TTS error:\', error);',
          after: 'log.error(\'[VoiceBridge] TTS error:\', {\n  message: error?.message || error?.toString() || \'Unknown TTS error\',\n  stack: error?.stack,\n  error: error\n});'
        }
      };
    },
    
    /**
     * Fix TTS connection error
     */
    fixTTSConnectionError(message) {
      return {
        description: 'TTS connection failure',
        steps: [
          'Check Cartesia WebSocket connection status',
          'Verify CARTESIA_API_KEY is set correctly',
          'Check network connectivity to Cartesia API',
          'Verify Cartesia client initialization',
          'Check for WebSocket connection retry logic'
        ],
        source: '@gHiDrA eNgInEeRiNg.md - Service Connection Patterns',
        autoFix: false
      };
    },
    
    /**
     * Fix Cartesia TTS error
     */
    fixCartesiaTTSError(message) {
      return {
        description: 'Cartesia TTS service error',
        steps: [
          'Check Cartesia API status',
          'Verify API key permissions',
          'Check request format and parameters',
          'Verify audio format compatibility',
          'Check for rate limiting or quota issues'
        ],
        source: '@aUdIo PrOcEsSiNg.md - TTS Integration Patterns',
        autoFix: false
      };
    },
    
    /**
     * Fix audio playback error
     */
    fixAudioPlaybackError(message) {
      return {
        description: 'Audio playback error',
        steps: [
          'Check AudioContext state (suspended/running)',
          'Verify AudioWorklet processor is loaded',
          'Check audio buffer format (Float32Array, 48kHz)',
          'Verify playback processor is connected',
          'Check for buffer underruns or overruns',
          'Verify sample rate consistency'
        ],
        source: '@aUdIo PrOcEsSiNg.md - Audio Playback Architecture',
        autoFix: false
      };
    },
    
    /**
     * Fix WebSocket error
     */
    fixWebSocketError(message) {
      return {
        description: 'WebSocket connection error',
        steps: [
          'Check WebSocket connection status',
          'Verify WebSocket URL is correct',
          'Check for network connectivity issues',
          'Verify WebSocket protocol support',
          'Check for connection timeout issues',
          'Verify reconnection logic'
        ],
        source: '@gHiDrA eNgInEeRiNg.md - Network Communication Patterns',
        autoFix: false
      };
    },
    
    /**
     * Fix unknown TTS error
     */
    fixUnknownTTSError(message) {
      return {
        description: 'Unknown TTS error - requires investigation',
        steps: [
          'Check error message details',
          'Review stack trace',
          'Check related service logs',
          'Verify service dependencies',
          'Check for recent code changes'
        ],
        source: '@gHiDrA eNgInEeRiNg.md - General Error Investigation',
        autoFix: false
      };
    },
    
    /**
     * Apply fix
     */
    applyFix(error) {
      if (error.fixed) return;
      
      try {
        if (error.fix && error.fix.autoFix && typeof error.fix.autoFix === 'function') {
          error.fix.autoFix();
          error.fixed = true;
          this.fixes.push({
            error: error.message,
            fix: error.fix.description,
            timestamp: Date.now()
          });
        }
      } catch (e) {
        console.error('Failed to apply fix:', e);
      }
    },
    
    /**
     * Run comprehensive diagnostics
     */
    async runDiagnostics() {
      console.log('\n%c🔍 TTS ERROR COMPREHENSIVE DIAGNOSTICS', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('='.repeat(70));
      
      // Check 1: Error count
      console.log('\n%c1. Error Summary', 'color: #00ff88; font-weight: bold;');
      console.log(`   Total TTS Errors: ${this.errors.length}`);
      console.log(`   Total Warnings: ${this.warnings.length}`);
      console.log(`   Fixes Applied: ${this.fixes.length}`);
      
      // Check 2: Error types
      console.log('\n%c2. Error Types', 'color: #00ff88; font-weight: bold;');
      const errorsByType = {};
      this.errors.forEach(error => {
        const type = error.type || 'unknown';
        errorsByType[type] = (errorsByType[type] || 0) + 1;
      });
      
      if (Object.keys(errorsByType).length > 0) {
        for (const [type, count] of Object.entries(errorsByType)) {
          console.log(`   ${type}: ${count} error(s)`);
        }
      } else {
        console.log('   ✅ No TTS errors detected');
      }
      
      // Check 3: Empty error objects
      console.log('\n%c3. Empty Error Objects', 'color: #00ff88; font-weight: bold;');
      const emptyErrors = this.errors.filter(e => e.type === 'empty_error_object');
      if (emptyErrors.length > 0) {
        console.log(`   ⚠️  ${emptyErrors.length} empty error object(s) detected`);
        console.log('   💡 Fix: Ensure errors are serialized before logging');
      } else {
        console.log('   ✅ No empty error objects detected');
      }
      
      // Check 4: TTS connection status
      console.log('\n%c4. TTS Connection Status', 'color: #00ff88; font-weight: bold;');
      if (window.voiceBridgeAPI) {
        try {
          const status = await window.voiceBridgeAPI.getStatus?.();
          if (status && status.initialized) {
            console.log('   ✅ Voice Bridge initialized');
          } else {
            console.log('   ⚠️  Voice Bridge not initialized');
          }
        } catch (e) {
          console.log('   ❌ Error checking Voice Bridge status');
        }
      } else {
        console.log('   ⚠️  voiceBridgeAPI not available');
      }
      
      // Check 5: Audio system status
      console.log('\n%c5. Audio System Status', 'color: #00ff88; font-weight: bold;');
      if (window.AudioContext || window.webkitAudioContext) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        const audioContext = new AudioContextClass();
        console.log(`   AudioContext state: ${audioContext.state}`);
        if (audioContext.state === 'suspended') {
          console.log('   ⚠️  AudioContext is suspended - may need user interaction');
        }
        audioContext.close();
      } else {
        console.log('   ❌ AudioContext not supported');
      }
      
      // Generate report
      this.generateReport();
    },
    
    /**
     * Generate comprehensive report
     */
    generateReport() {
      console.log('\n%c📊 TTS ERROR REPORT', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('='.repeat(70));
      
      const errorCount = this.errors.length;
      const warningCount = this.warnings.length;
      
      console.log(`\n%cTotal Errors: ${errorCount}`, errorCount > 0 ? 'color: #ff6b6b; font-weight: bold;' : 'color: #00ff88; font-weight: bold;');
      console.log(`%cTotal Warnings: ${warningCount}`, warningCount > 0 ? 'color: #ffa500; font-weight: bold;' : 'color: #00ff88; font-weight: bold;');
      
      if (errorCount === 0 && warningCount === 0) {
        console.log('%c✅ No TTS errors or warnings detected!', 'color: #00ff88; font-weight: bold;');
        return;
      }
      
      // Group errors by type
      const errorsByType = {};
      this.errors.forEach(error => {
        const type = error.type || 'unknown';
        if (!errorsByType[type]) {
          errorsByType[type] = [];
        }
        errorsByType[type].push(error);
      });
      
      // Display errors by type
      Object.keys(errorsByType).forEach(type => {
        console.log(`\n%c${type.toUpperCase()}:`, 'color: #ff6b6b; font-weight: bold;');
        errorsByType[type].forEach((error, idx) => {
          console.log(`  ${idx + 1}. ${error.message}`);
          if (error.fix) {
            console.log(`     Fix: ${error.fix.description || error.fix}`);
            if (error.fix.steps) {
              console.log(`     Steps: ${error.fix.steps.slice(0, 2).join(', ')}...`);
            }
          }
        });
      });
      
      console.log('\n%c📝 RECOMMENDATIONS:', 'color: #00ffff; font-weight: bold;');
      console.log('1. Review errors and warnings above');
      console.log('2. Check error serialization in voice-bridge-service.js');
      console.log('3. Verify TTS connection and configuration');
      console.log('4. Run: ttsErrorComprehensiveDebugger.exportReport() for detailed JSON');
    },
    
    /**
     * Export detailed report
     */
    exportReport() {
      const report = {
        timestamp: Date.now(),
        runtime: Date.now() - this.startTime,
        errors: this.errors,
        warnings: this.warnings,
        fixes: this.fixes,
        summary: {
          totalErrors: this.errors.length,
          totalWarnings: this.warnings.length,
          errorsByType: {}
        }
      };
      
      // Group errors by type
      this.errors.forEach(error => {
        const type = error.type || 'unknown';
        if (!report.summary.errorsByType[type]) {
          report.summary.errorsByType[type] = 0;
        }
        report.summary.errorsByType[type]++;
      });
      
      console.log('%c📥 EXPORTED REPORT:', 'color: #00ff88; font-weight: bold;');
      console.log(JSON.stringify(report, null, 2));
      
      return report;
    },
    
    /**
     * Get all errors
     */
    getErrors() {
      return this.errors;
    },
    
    /**
     * Get all warnings
     */
    getWarnings() {
      return this.warnings;
    },
    
    /**
     * Get all fixes
     */
    getFixes() {
      return this.fixes;
    },
    
    /**
     * Clear all errors and warnings
     */
    clear() {
      this.errors = [];
      this.warnings = [];
      this.fixes = [];
      this.startTime = Date.now();
      console.log('%c🗑️ All TTS errors, warnings, and fixes cleared', 'color: #00ff88; font-weight: bold;');
    },
    
    /**
     * Help command
     */
    help() {
      console.log('%c📖 TTS ERROR COMPREHENSIVE LIVE DEBUGGER COMMANDS', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('='.repeat(70));
      console.log('ttsErrorComprehensiveDebugger.runDiagnostics()  - Run comprehensive diagnostics');
      console.log('ttsErrorComprehensiveDebugger.generateReport()   - Generate error report');
      console.log('ttsErrorComprehensiveDebugger.exportReport()    - Export detailed JSON report');
      console.log('ttsErrorComprehensiveDebugger.getErrors()        - Get all errors array');
      console.log('ttsErrorComprehensiveDebugger.getWarnings()     - Get all warnings array');
      console.log('ttsErrorComprehensiveDebugger.getFixes()        - Get all fixes array');
      console.log('ttsErrorComprehensiveDebugger.clear()            - Clear all errors/warnings/fixes');
      console.log('ttsErrorComprehensiveDebugger.help()            - Show this help');
      console.log('\n%cThe debugger automatically monitors TTS errors in real-time', 'color: #8892b0; font-size: 11px;');
    }
  };
  
  // Auto-initialize
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      ttsErrorComprehensiveDebugger.init();
    });
  } else {
    ttsErrorComprehensiveDebugger.init();
  }
  
  // Expose globally
  window.ttsErrorComprehensiveDebugger = ttsErrorComprehensiveDebugger;
  
})();

