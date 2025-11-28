/**
 * Debug Manager
 * 
 * Manages all debug tools based on settings.json configuration.
 * Only initializes debuggers that are enabled in settings.
 */

class DebugManager {
  constructor() {
    this.settings = null;
    this.debuggers = new Map();
    this.initialized = false;
  }

  /**
   * Initialize debug manager and load settings
   */
  async init() {
    if (this.initialized) return;

    try {
      // Load settings
      if (window.settingsLoader) {
        this.settings = await window.settingsLoader.load();
      } else if (window.settingsAPI) {
        const result = await window.settingsAPI.get();
        this.settings = result.success ? result.value : {};
      } else {
        this.settings = {};
      }

      // Check if debug is enabled at all
      const debugEnabled = this.getSetting('debug.enabled', false);
      const showDebugTools = this.getSetting('debug.showDebugTools', false);

      if (!debugEnabled && !showDebugTools) {
        console.log('%c🔇 Debug mode disabled in settings.json', 'color: #888; font-size: 11px;');
        this.initialized = true;
        return;
      }

      console.log('%c🔍 Debug Manager initialized', 'color: #00ffff; font-weight: bold;');
      this.initialized = true;

      // Initialize debuggers based on settings
      await this.initializeDebuggers();

    } catch (error) {
      console.error('❌ Debug Manager initialization error:', error);
      this.settings = {};
    }
  }

  /**
   * Get a setting value by key path
   */
  getSetting(keyPath, defaultValue = undefined) {
    if (!this.settings) return defaultValue;
    
    const keys = keyPath.split('.');
    let value = this.settings;

    for (const key of keys) {
      if (value === null || value === undefined || typeof value !== 'object') {
        return defaultValue;
      }
      value = value[key];
    }

    return value !== undefined ? value : defaultValue;
  }

  /**
   * Initialize debuggers based on settings
   */
  async initializeDebuggers() {
    // TTS Error Debugging
    if (this.getSetting('debug.ttsErrorDebugging.enabled', true)) {
      await this.initializeTTSErrorDebugger();
    }

    // Error Logging
    if (this.getSetting('debug.errorLogging.enabled', true)) {
      this.setupErrorLogging();
    }

    // Enhanced Analyzer
    const analyzerEnabled = this.getSetting('debug.enhancedAnalyzer.enabled', true);
    const autoExecute = this.getSetting('debug.enhancedAnalyzer.autoExecute', true);
    
    if (analyzerEnabled && autoExecute) {
      await this.initializeEnhancedAnalyzer();
    }

    // Enhanced Executor
    const executorEnabled = this.getSetting('debug.enhancedExecutor.enabled', true);
    const executorAutoExecute = this.getSetting('debug.enhancedExecutor.autoExecute', true);
    
    if (executorEnabled && executorAutoExecute) {
      await this.initializeEnhancedExecutor();
    }

    // Voice Events Debugging
    if (this.getSetting('debug.voiceEvents.enabled', true)) {
      this.setupVoiceEventsDebugging();
    }
  }

  /**
   * Initialize TTS Error Debugger
   */
  async initializeTTSErrorDebugger() {
    if (window.ttsErrorComprehensiveDebugger) {
      const settings = {
        monitorConsoleErrors: this.getSetting('debug.ttsErrorDebugging.monitorConsoleErrors', true),
        monitorWindowErrors: this.getSetting('debug.ttsErrorDebugging.monitorWindowErrors', true),
        monitorTTSEvents: this.getSetting('debug.ttsErrorDebugging.monitorTTSEvents', true),
        detectEmptyErrorObjects: this.getSetting('debug.ttsErrorDebugging.detectEmptyErrorObjects', true),
        detectConnectionErrors: this.getSetting('debug.ttsErrorDebugging.detectConnectionErrors', true),
        detectAudioPlaybackErrors: this.getSetting('debug.ttsErrorDebugging.detectAudioPlaybackErrors', true),
        detectWebSocketErrors: this.getSetting('debug.ttsErrorDebugging.detectWebSocketErrors', true),
        generateReports: this.getSetting('debug.ttsErrorDebugging.generateReports', true),
        reportInterval: this.getSetting('debug.ttsErrorDebugging.reportInterval', 30000)
      };

      // Apply settings to debugger
      if (window.ttsErrorComprehensiveDebugger.configure) {
        window.ttsErrorComprehensiveDebugger.configure(settings);
      }

      // Initialize if not already initialized
      if (window.ttsErrorComprehensiveDebugger.init && !window.ttsErrorComprehensiveDebugger.monitoring) {
        window.ttsErrorComprehensiveDebugger.init();
      }

      this.debuggers.set('ttsErrorDebugger', window.ttsErrorComprehensiveDebugger);
      console.log('%c✅ TTS Error Debugger initialized', 'color: #00ff88;');
    }
  }

  /**
   * Setup error logging based on settings
   */
  setupErrorLogging() {
    const settings = {
      serializeErrors: this.getSetting('debug.errorLogging.serializeErrors', true),
      includeStack: this.getSetting('debug.errorLogging.includeStack', true),
      includeContext: this.getSetting('debug.errorLogging.includeContext', true),
      includeOriginalError: this.getSetting('debug.errorLogging.includeOriginalError', true),
      format: this.getSetting('debug.errorLogging.format', 'detailed'),
      logLevel: this.getSetting('debug.errorLogging.logLevel', 'error')
    };

    // Store settings globally for error handlers to use
    window.debugErrorLoggingSettings = settings;

    // Override console.error to use settings
    if (settings.serializeErrors) {
      const originalError = console.error;
      const self = this;

      console.error = function(...args) {
        const serialized = self.serializeError(args, settings);
        originalError.apply(console, serialized);
      };
    }

    console.log('%c✅ Error Logging configured', 'color: #00ff88;');
  }

  /**
   * Serialize error based on settings
   */
  serializeError(args, settings) {
    return args.map(arg => {
      if (arg instanceof Error) {
        const serialized = {
          message: arg.message || 'Unknown error',
        };

        if (settings.includeStack && arg.stack) {
          serialized.stack = arg.stack;
        }

        if (settings.includeOriginalError) {
          serialized.originalError = arg;
        }

        return settings.format === 'detailed' ? serialized : serialized.message;
      }

      if (typeof arg === 'object' && arg !== null) {
        // Check for empty error objects
        if (Object.keys(arg).length === 0) {
          return { message: 'Empty error object detected', original: arg };
        }
      }

      return arg;
    });
  }

  /**
   * Initialize Enhanced Analyzer
   */
  async initializeEnhancedAnalyzer() {
    if (window.enhancedAnalyzer) {
      const settings = {
        executeDelay: this.getSetting('debug.enhancedAnalyzer.executeDelay', 5000),
        checkRuntimeErrors: this.getSetting('debug.enhancedAnalyzer.checkRuntimeErrors', true),
        checkServiceErrors: this.getSetting('debug.enhancedAnalyzer.checkServiceErrors', true),
        checkIPCErrors: this.getSetting('debug.enhancedAnalyzer.checkIPCErrors', true),
        checkAudioErrors: this.getSetting('debug.enhancedAnalyzer.checkAudioErrors', true),
        checkVoiceEventErrors: this.getSetting('debug.enhancedAnalyzer.checkVoiceEventErrors', true),
        researchFixes: this.getSetting('debug.enhancedAnalyzer.researchFixes', true),
        createDebuggingTools: this.getSetting('debug.enhancedAnalyzer.createDebuggingTools', true),
        applyFixes: this.getSetting('debug.enhancedAnalyzer.applyFixes', false),
        verifyFixes: this.getSetting('debug.enhancedAnalyzer.verifyFixes', true),
        generateReports: this.getSetting('debug.enhancedAnalyzer.generateReports', true)
      };

      // Apply settings to analyzer
      if (window.enhancedAnalyzer.configure) {
        window.enhancedAnalyzer.configure(settings);
      }

      // Auto-execute after delay
      setTimeout(async () => {
        if (settings.applyFixes) {
          console.warn('%c⚠️ Auto-fix is enabled. This will modify code automatically.', 'color: #ffaa00; font-weight: bold;');
        }
        await window.enhancedAnalyzer.run();
      }, settings.executeDelay);

      this.debuggers.set('enhancedAnalyzer', window.enhancedAnalyzer);
      console.log(`%c✅ Enhanced Analyzer scheduled (delay: ${settings.executeDelay}ms)`, 'color: #00ff88;');
    }
  }

  /**
   * Initialize Enhanced Executor
   */
  async initializeEnhancedExecutor() {
    if (window.enhancedExecutor) {
      const settings = {
        executeDelay: this.getSetting('debug.enhancedExecutor.executeDelay', 8000),
        waitForAppLoad: this.getSetting('debug.enhancedExecutor.waitForAppLoad', true),
        runEnhancedAnalyzer: this.getSetting('debug.enhancedExecutor.runEnhancedAnalyzer', true),
        researchAllFixes: this.getSetting('debug.enhancedExecutor.researchAllFixes', true),
        createLiveDebuggingTools: this.getSetting('debug.enhancedExecutor.createLiveDebuggingTools', true),
        applyAllFixes: this.getSetting('debug.enhancedExecutor.applyAllFixes', false),
        verifyAllFixes: this.getSetting('debug.enhancedExecutor.verifyAllFixes', true),
        generateFinalReport: this.getSetting('debug.enhancedExecutor.generateFinalReport', true)
      };

      // Apply settings to executor
      if (window.enhancedExecutor.configure) {
        window.enhancedExecutor.configure(settings);
      }

      // Auto-execute after delay
      setTimeout(async () => {
        if (settings.applyAllFixes) {
          console.warn('%c⚠️ Auto-fix is enabled. This will modify code automatically.', 'color: #ffaa00; font-weight: bold;');
        }
        await window.enhancedExecutor.run();
      }, settings.executeDelay);

      this.debuggers.set('enhancedExecutor', window.enhancedExecutor);
      console.log(`%c✅ Enhanced Executor scheduled (delay: ${settings.executeDelay}ms)`, 'color: #00ff88;');
    }
  }

  /**
   * Setup Voice Events Debugging
   */
  setupVoiceEventsDebugging() {
    const settings = {
      interceptWarnings: this.getSetting('debug.voiceEvents.interceptWarnings', true),
      verifyMappings: this.getSetting('debug.voiceEvents.verifyMappings', true),
      trackRegistrations: this.getSetting('debug.voiceEvents.trackRegistrations', true),
      trackDelivery: this.getSetting('debug.voiceEvents.trackDelivery', true),
      autoFix: this.getSetting('debug.voiceEvents.autoFix', true),
      generateReports: this.getSetting('debug.voiceEvents.generateReports', true),
      reportInterval: this.getSetting('debug.voiceEvents.reportInterval', 30000)
    };

    // Store settings globally for voice event handlers
    window.debugVoiceEventsSettings = settings;

    console.log('%c✅ Voice Events Debugging configured', 'color: #00ff88;');
  }

  /**
   * Reload settings and reinitialize
   */
  async reload() {
    this.settings = null;
    this.initialized = false;
    this.debuggers.clear();
    await this.init();
  }

  /**
   * Get status of all debuggers
   */
  getStatus() {
    return {
      initialized: this.initialized,
      debugEnabled: this.getSetting('debug.enabled', false),
      showDebugTools: this.getSetting('debug.showDebugTools', false),
      activeDebuggers: Array.from(this.debuggers.keys()),
      settings: {
        ttsErrorDebugging: this.getSetting('debug.ttsErrorDebugging.enabled', false),
        errorLogging: this.getSetting('debug.errorLogging.enabled', false),
        enhancedAnalyzer: this.getSetting('debug.enhancedAnalyzer.enabled', false),
        enhancedExecutor: this.getSetting('debug.enhancedExecutor.enabled', false),
        voiceEvents: this.getSetting('debug.voiceEvents.enabled', false)
      }
    };
  }
}

// Create singleton instance
const debugManager = new DebugManager();

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    debugManager.init().catch(err => console.error('Debug Manager init error:', err));
  });
} else {
  // DOM already loaded
  debugManager.init().catch(err => console.error('Debug Manager init error:', err));
}

// Export for global access
window.debugManager = debugManager;

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = debugManager;
}

