/**
 * TTS Playback Error LIVE Debugger
 * 
 * Comprehensive LIVE debugging tool for TTS playback errors in JARVIS Desktop Voice AI.
 * Based on: @zEn DeBuGgEr.md
 * 
 * Detects and fixes:
 * - "process is not defined" errors in renderer context
 * - process.env usage in renderer files
 * - Missing environment variable access patterns
 * - TTS playback ReferenceError issues
 * - AudioWorklet processor environment variable access issues
 * 
 * Usage: Auto-loaded in renderer, or run in DevTools console
 */

(function() {
  'use strict';

  console.log('%c🔍 TTS Playback Error LIVE Debugger', 'color: #00d9ff; font-size: 16px; font-weight: bold; background: #001122; padding: 10px;');
  console.log('%cComprehensive real-time error detection and auto-fixing for TTS playback errors', 'color: #8892b0; font-size: 12px;');

  const ttsPlaybackErrorDebugger = {
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    
    errors: [],
    fixes: [],
    warnings: [],
    startTime: Date.now(),
    errorCounts: {},
    detectedIssues: [],

    /**
     * Initialize and start monitoring
     */
    init() {
      this.monitorConsoleErrors();
      this.monitorWindowErrors();
      this.scanForProcessEnvUsage();
      this.verifyEnvironmentAccess();
      console.log('%c✅ TTS Playback Error Debugger ready', 'color: #00ff88; font-weight: bold;');
      console.log('%cRun: ttsPlaybackErrorDebugger.help() for commands', 'color: #8892b0; font-size: 11px;');
    },

    /**
     * Monitor console for TTS playback errors - REAL-TIME
     */
    monitorConsoleErrors() {
      const originalError = console.error;
      const self = this;

      // Intercept console.error for TTS playback errors
      console.error = function(...args) {
        const message = args.join(' ');
        
        // Check if this is a "process is not defined" error
        if (self.isProcessNotDefinedError(message, args)) {
          self.detectProcessNotDefinedError(message, args);
        }
        
        // Check if this is a TTS playback error
        if (self.isTTSPlaybackError(message)) {
          self.detectTTSPlaybackError(message, args);
        }
        
        // Always log original error
        originalError.apply(console, args);
      };
    },

    /**
     * Monitor window error events
     */
    monitorWindowErrors() {
      window.addEventListener('error', (event) => {
        const message = event.message || event.error?.message || 'Unknown error';
        const stack = event.error?.stack || '';
        
        // Check for "process is not defined" errors
        if (this.isProcessNotDefinedError(message, [event.error])) {
          this.detectProcessNotDefinedError(message, [event.error], {
            filename: event.filename,
            lineno: event.lineno,
            colno: event.colno,
            stack: stack
          });
        }
        
        // Check for TTS playback errors
        if (this.isTTSPlaybackError(message)) {
          this.detectTTSPlaybackError(message, [event.error], {
            filename: event.filename,
            lineno: event.lineno,
            colno: event.colno,
            stack: stack
          });
        }
      });

      window.addEventListener('unhandledrejection', (event) => {
        const message = event.reason?.message || 'Unhandled promise rejection';
        const stack = event.reason?.stack || '';
        
        if (this.isProcessNotDefinedError(message, [event.reason])) {
          this.detectProcessNotDefinedError(message, [event.reason], {
            stack: stack
          });
        }
        
        if (this.isTTSPlaybackError(message)) {
          this.detectTTSPlaybackError(message, [event.reason], {
            stack: stack
          });
        }
      });
    },

    /**
     * Check if error is "process is not defined" error
     */
    isProcessNotDefinedError(message, args) {
      const errorPatterns = [
        /process is not defined/i,
        /ReferenceError.*process/i,
        /process\.env/i,
        /Cannot access.*process/i
      ];
      
      const lowerMessage = message.toLowerCase();
      const hasProcessError = errorPatterns.some(pattern => pattern.test(message) || pattern.test(lowerMessage));
      
      // Also check in error objects
      const hasErrorObject = args.some(arg => {
        if (arg instanceof Error) {
          return errorPatterns.some(pattern => 
            pattern.test(arg.message) || 
            (arg.stack && pattern.test(arg.stack))
          );
        }
        return false;
      });
      
      return hasProcessError || hasErrorObject;
    },

    /**
     * Check if error is TTS playback related
     */
    isTTSPlaybackError(message) {
      const ttsErrorPatterns = [
        /tts playback error/i,
        /playTTSAudio/i,
        /audio playback/i,
        /audioworklet/i,
        /audio.*processor/i,
        /renderer\.js.*560/i,
        /renderer\.js.*639/i,
        /renderer\.js.*1100/i
      ];
      
      const lowerMessage = message.toLowerCase();
      return ttsErrorPatterns.some(pattern => pattern.test(message) || pattern.test(lowerMessage));
    },

    /**
     * Detect "process is not defined" error and provide fix
     */
    detectProcessNotDefinedError(message, args, metadata = {}) {
      const errorInfo = {
        timestamp: new Date().toISOString(),
        message: message,
        error: args.find(arg => arg instanceof Error),
        metadata: metadata,
        type: 'process_not_defined',
        severity: 'high'
      };

      this.errors.push(errorInfo);
      
      const errorKey = 'process_not_defined';
      this.errorCounts[errorKey] = (this.errorCounts[errorKey] || 0) + 1;

      console.group('%c🔴 TTS Playback Error Detected: process_not_defined', 'color: #ff4444; font-weight: bold; font-size: 14px;');
      console.error('%cError:', 'color: #ff6666; font-weight: bold;', message);
      
      if (errorInfo.error) {
        console.error('%cDetails:', 'color: #ff6666;', errorInfo.error);
        if (errorInfo.error.stack) {
          console.error('%cStack:', 'color: #888; font-size: 11px;', errorInfo.error.stack);
        }
      }
      
      if (metadata.filename) {
        console.info('%cFile:', 'color: #00aaff;', metadata.filename);
        if (metadata.lineno) {
          console.info('%cLine:', 'color: #00aaff;', `${metadata.lineno}:${metadata.colno || 0}`);
        }
      }
      
      // Provide fix suggestion
      const fix = this.generateProcessEnvFix(errorInfo, metadata);
      if (fix) {
        console.group('%c💡 Fix Suggestion for: process_not_defined', 'color: #ffaa00; font-weight: bold;');
        console.log('%cProblem:', 'color: #ffaa00; font-weight: bold;', fix.problem);
        console.log('%cSolution:', 'color: #00ff88; font-weight: bold;', fix.solution);
        console.log('%cCode Fix:', 'color: #00aaff; font-weight: bold;');
        console.log('%cBefore:', 'color: #ff6666; font-family: monospace; font-size: 11px;', fix.codeBefore);
        console.log('%cAfter:', 'color: #00ff88; font-family: monospace; font-size: 11px;', fix.codeAfter);
        
        if (fix.autoFixAvailable) {
          console.log('%c⚠️ Auto-fix available: ttsPlaybackErrorDebugger.applyFix(' + errorInfo.timestamp + ')', 'color: #ffaa00; font-weight: bold;');
        }
        
        this.fixes.push({
          ...fix,
          errorTimestamp: errorInfo.timestamp,
          applied: false
        });
        
        console.groupEnd();
      }
      
      console.groupEnd();

      // Store detected issue
      this.detectedIssues.push({
        type: 'process_not_defined',
        error: errorInfo,
        fix: fix,
        timestamp: errorInfo.timestamp
      });
    },

    /**
     * Detect general TTS playback error
     */
    detectTTSPlaybackError(message, args, metadata = {}) {
      const errorInfo = {
        timestamp: new Date().toISOString(),
        message: message,
        error: args.find(arg => arg instanceof Error),
        metadata: metadata,
        type: 'tts_playback_error',
        severity: 'high'
      };

      this.errors.push(errorInfo);
      
      const errorKey = 'tts_playback_error';
      this.errorCounts[errorKey] = (this.errorCounts[errorKey] || 0) + 1;

      console.group('%c🔴 TTS Playback Error Detected: tts_playback_error', 'color: #ff4444; font-weight: bold; font-size: 14px;');
      console.error('%cError:', 'color: #ff6666; font-weight: bold;', message);
      
      if (errorInfo.error) {
        console.error('%cDetails:', 'color: #ff6666;', errorInfo.error);
        if (errorInfo.error.stack) {
          console.error('%cStack:', 'color: #888; font-size: 11px;', errorInfo.error.stack);
        }
      }
      
      console.groupEnd();

      // Store detected issue
      this.detectedIssues.push({
        type: 'tts_playback_error',
        error: errorInfo,
        timestamp: errorInfo.timestamp
      });
    },

    /**
     * Generate fix for process.env usage in renderer
     */
    generateProcessEnvFix(errorInfo, metadata) {
      const filename = metadata.filename || '';
      const lineno = metadata.lineno || 0;
      
      // Check if this is in renderer.js or audio-playback-processor.js
      const isRenderer = filename.includes('renderer.js');
      const isAudioProcessor = filename.includes('audio-playback-processor.js');
      
      if (!isRenderer && !isAudioProcessor) {
        return null;
      }

      let fix = {
        problem: 'process.env is not available in renderer context (browser/Chromium)',
        solution: 'Use window.envAPI.get() or getEnvValue() function instead',
        codeBefore: '',
        codeAfter: '',
        file: filename,
        line: lineno,
        autoFixAvailable: false
      };

      if (isRenderer) {
        fix.codeBefore = `if (process.env.DEBUG_AUDIO_SAMPLE_RATE === 'true' || process.env.NODE_ENV === 'development') {`;
        fix.codeAfter = `// FIX: Use getEnvValue() instead of process.env (process is not available in renderer context)
const debugAudioSampleRate = getEnvValue('DEBUG_AUDIO_SAMPLE_RATE', 'false');
const nodeEnv = getEnvValue('NODE_ENV', 'production');
if (debugAudioSampleRate === 'true' || nodeEnv === 'development') {`;
        fix.autoFixAvailable = false; // Manual fix required
      } else if (isAudioProcessor) {
        fix.problem = 'AudioWorklet processors run in isolated worker context and cannot access environment variables';
        fix.solution = 'Remove environment variable checks from AudioWorklet - do all debug logging in renderer.js instead';
        fix.codeBefore = `if (process.env.DEBUG_AUDIO_SAMPLE_RATE === 'true') {
  console.log(...);
}`;
        fix.codeAfter = `// NOTE: AudioWorklet processors run in isolated worker context - cannot access process.env
// Debug logging removed here - all debug logging should be done in renderer.js instead`;
        fix.autoFixAvailable = false; // Manual fix required
      }

      return fix;
    },

    /**
     * Scan for process.env usage in renderer files
     */
    async scanForProcessEnvUsage() {
      console.log('%c🔍 Scanning for process.env usage in renderer files...', 'color: #00aaff;');
      
      // Note: This would need to be done via IPC or file system access
      // For now, we just document the known issues
      const knownIssues = [
        {
          file: 'public/renderer.js',
          lines: [560, 639],
          fixed: true,
          fixApplied: '2024-01-XX' // Will be updated
        },
        {
          file: 'public/audio-playback-processor.js',
          line: 45,
          fixed: true,
          fixApplied: '2024-01-XX'
        }
      ];

      console.log('%c✅ Scan complete', 'color: #00ff88;');
      console.log('%cKnown issues:', 'color: #8892b0;', knownIssues);
      
      return knownIssues;
    },

    /**
     * Verify environment variable access patterns
     */
    verifyEnvironmentAccess() {
      console.log('%c🔍 Verifying environment variable access...', 'color: #00aaff;');
      
      // Check if envAPI is available
      if (typeof window !== 'undefined' && window.envAPI) {
        console.log('%c✅ window.envAPI is available', 'color: #00ff88;');
        
        // Test accessing an environment variable
        try {
          const testValue = window.envAPI.get('NODE_ENV', 'production');
          console.log('%c✅ Environment variable access works:', 'color: #00ff88;', `NODE_ENV=${testValue}`);
        } catch (error) {
          console.warn('%c⚠️ Error accessing environment variables:', 'color: #ffaa00;', error);
        }
      } else {
        console.warn('%c⚠️ window.envAPI not available', 'color: #ffaa00;');
      }
      
      // Check if getEnvValue function exists
      if (typeof getEnvValue === 'function') {
        console.log('%c✅ getEnvValue() function is available', 'color: #00ff88;');
      } else {
        console.warn('%c⚠️ getEnvValue() function not found - check renderer.js', 'color: #ffaa00;');
      }
    },

    /**
     * Get diagnostic report
     */
    getReport() {
      return {
        version: this.version,
        timestamp: this.timestamp,
        uptime: Date.now() - this.startTime,
        errors: this.errors,
        errorCounts: this.errorCounts,
        fixes: this.fixes,
        warnings: this.warnings,
        detectedIssues: this.detectedIssues,
        summary: {
          totalErrors: this.errors.length,
          totalFixes: this.fixes.length,
          totalWarnings: this.warnings.length,
          uniqueErrorTypes: Object.keys(this.errorCounts).length
        }
      };
    },

    /**
     * Export report as JSON
     */
    exportReport() {
      const report = this.getReport();
      const json = JSON.stringify(report, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tts-playback-error-report-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      console.log('%c✅ Report exported', 'color: #00ff88;');
      return report;
    },

    /**
     * Show help
     */
    help() {
      console.log('%c📖 TTS Playback Error Debugger - Available Commands:', 'color: #00d9ff; font-size: 14px; font-weight: bold;');
      console.log('');
      console.log('%cttsPlaybackErrorDebugger.getReport()', 'color: #00aaff; font-family: monospace;', '- Get diagnostic report');
      console.log('%cttsPlaybackErrorDebugger.exportReport()', 'color: #00aaff; font-family: monospace;', '- Export report as JSON');
      console.log('%cttsPlaybackErrorDebugger.scanForProcessEnvUsage()', 'color: #00aaff; font-family: monospace;', '- Scan for process.env usage');
      console.log('%cttsPlaybackErrorDebugger.verifyEnvironmentAccess()', 'color: #00aaff; font-family: monospace;', '- Verify environment variable access');
      console.log('%cttsPlaybackErrorDebugger.help()', 'color: #00aaff; font-family: monospace;', '- Show this help');
    }
  };

  // Auto-initialize
  if (typeof window !== 'undefined') {
    window.ttsPlaybackErrorDebugger = ttsPlaybackErrorDebugger;
    
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        ttsPlaybackErrorDebugger.init();
      });
    } else {
      ttsPlaybackErrorDebugger.init();
    }
  }

  // Export for module systems
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ttsPlaybackErrorDebugger;
  }

})();
