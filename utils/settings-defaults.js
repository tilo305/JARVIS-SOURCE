/**
 * Default Settings Utility
 * Provides default settings that merge .env values with hardcoded defaults
 */

/**
 * Get default settings with priority:
 * 1. .env values (if available)
 * 2. Hardcoded defaults
 */
export function getDefaultSettings() {
  const now = new Date().toISOString();

  return {
    version: '1.1.0',
    lastUpdated: now,

    voice: {
      speed: parseFloat(process.env.CARTESIA_VOICE_SPEED) || 1.0,
      volume: parseFloat(process.env.CARTESIA_VOICE_VOLUME) || 1.0,
      emotion: process.env.CARTESIA_VOICE_EMOTION || 'professional',
      autoSpeak: process.env.VOICE_AUTO_SPEAK !== 'false',
      enableInterruption: process.env.VOICE_ENABLE_INTERRUPTION !== 'false',
      maxSilenceSecs: parseFloat(process.env.CARTESIA_MAX_SILENCE_SECS) || 5.0,
      softTimeoutEnabled: process.env.SOFT_TIMEOUT_ENABLED !== 'false',
      softTimeoutDuration: 15,
      events: {
        enabled: true,
        mappings: {
          'voice:ollama:response': {
            backendEvent: 'ollama:response',
            description: 'Ollama AI response events',
            enabled: true,
            transform: true
          },
          'voice:tts:generating': {
            backendEvent: 'cartesia:tts:generating',
            description: 'TTS generation start events',
            enabled: true,
            transform: true
          },
          'voice:tts:done': {
            backendEvent: 'cartesia:tts:done',
            description: 'TTS generation complete events',
            enabled: true,
            transform: true
          }
        },
        debugging: {
          enabled: true,
          logRegistrations: false,
          logEvents: false,
          logWarnings: true,
          autoFix: true,
          generateReports: true,
          reportInterval: 30000
        }
      }
    },

    wakeWord: {
      enabled: process.env.PORCUPINE_ENABLED !== 'false',
      sensitivity: 0.5, // Default Porcupine sensitivity
      silenceTimeout: 10,
      greetingStyle: 'time-aware',
      frameLength: 512, // Porcupine frame length (samples)
      requiredSampleRate: 16000, // Required sample rate for Porcupine
      requiredFormat: 'int16', // Required format (int16)
      apiRetryDelay: 1000, // Delay before retrying API calls
      statusCheckInterval: 1000 // Interval for status checks
    },

    personality: {
      warmthLevel: 0.7,
      witLevel: 0.3,
      responseVerbosity: 'adaptive',
      greetingVariations: true
    },

    ai: {
      defaultModel: 'voice',
      models: {
        voice: process.env.OLLAMA_MODEL_VOICE || process.env.OLLAMA_MODEL || 'llama3.1:8b-instruct-q8_0',
        chat: process.env.OLLAMA_MODEL_CHAT || process.env.OLLAMA_MODEL || 'llama3.1:8b-instruct-q8_0',
        reasoning: process.env.OLLAMA_MODEL_REASONING || 'llama3.1:70b-instruct-q8_0',
        creative: process.env.OLLAMA_MODEL_CREATIVE || process.env.OLLAMA_MODEL || 'llama3.1:8b-instruct-q8_0'
      },
      temperature: parseFloat(process.env.JARVIS_TEMPERATURE) || 0.5,
      maxTokens: parseInt(process.env.JARVIS_MAX_TOKENS) || 150,
      contextWindow: parseInt(process.env.JARVIS_CONTEXT_WINDOW) || 2048,
      agenticFeatures: {
        toolUse: process.env.AGENTIC_TOOL_USE !== 'false',
        planning: process.env.AGENTIC_PLANNING !== 'false',
        reflection: process.env.AGENTIC_REFLECTION === 'true',
        routing: process.env.AGENTIC_ROUTING !== 'false',
        guardrails: process.env.AGENTIC_GUARDRAILS !== 'false'
      },
      parallelExecution: true
    },

    systemControl: {
      enabled: process.env.SYSTEM_CONTROL_ENABLED !== 'false',
      safeMode: process.env.SYSTEM_CONTROL_SAFE_MODE !== 'false',
      confirmDestructiveActions: process.env.CONFIRM_DESTRUCTIVE_ACTIONS !== 'false',
      useRecycleBin: process.env.USE_RECYCLE_BIN !== 'false',
      permissions: {
        allowProcessKill: process.env.ALLOW_PROCESS_KILL !== 'false',
        allowFileDelete: process.env.ALLOW_FILE_DELETE !== 'false',
        allowInputSimulation: process.env.ALLOW_INPUT_SIMULATION !== 'false',
        allowPowerControl: process.env.ALLOW_POWER_CONTROL !== 'false',
        allowAppLaunch: process.env.ALLOW_APP_LAUNCH !== 'false'
      }
    },

    services: {
      cartesia: process.env.CARTESIA_ENABLED !== 'false',
      ollama: process.env.OLLAMA_ENABLED !== 'false',
      memory: process.env.MEMORY_ENABLED !== 'false',
      googleHome: process.env.GOOGLE_HOME_ENABLED !== 'false',
      porcupine: process.env.PORCUPINE_ENABLED !== 'false',
      vision: process.env.VISION_ENABLED !== 'false',
      systemControl: process.env.SYSTEM_CONTROL_ENABLED !== 'false'
    },

    conversation: {
      historyEnabled: process.env.VOICE_CONVERSATION_HISTORY !== 'false',
      maxHistoryLength: 100,
      ragEnabled: process.env.ENABLE_RAG === 'true',
      similarityThreshold: 0.7,
      topSimilarMessages: 5
    },

    timezone: {
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York',
      timeFormat: '12h',
      dateFormat: 'MM/DD/YYYY'
    },

    notifications: {
      enabled: true,
      sound: true,
      wakeWordActivated: true,
      errors: true,
      warnings: true
    },

    // Audio Configuration (CRITICAL - Prevents recurring fixes)
    audio: {
      capture: {
        sampleRate: 48000,
        channelCount: 1,
        autoGainControl: false, // ✅ CRITICAL - Prevents 233x amplification
        echoCancellation: false, // Prevents artifacts
        noiseSuppression: false, // Prevents artifacts
        targetSampleRate: 16000 // For STT/Porcupine processing
      },
      playback: {
        sampleRate: 48000,
        channelCount: 1
      },
      processing: {
        resampleRatio: 3.0, // 48kHz → 16kHz
        frameLength: 512, // Porcupine frame size
        bufferCopyEnabled: true // Prevents ArrayBuffer neutering
      },
      buffers: {
        captureSize: 4096, // ~85ms latency @ 48kHz
        playbackSize: 1920000, // ~40s @ 48kHz (was 480000, then 960000)
        workletDelay: 50 // Delay after addModule() to prevent race conditions
      }
    },

    // VAD (Voice Activity Detection) Settings
    vad: {
      enabled: true,
      rmsThreshold: 0.01, // RMS threshold for silence detection (0.0-1.0)
      silenceDuration: 3000, // Milliseconds of silence before auto-finalize
      minSpeechDuration: 300, // Minimum speech duration (ms) before processing
      smoothingTimeConstant: 0.8, // Analyser smoothing
      fftSize: 2048 // FFT size for analysis
    },

    // Timeout Values (Prevents inconsistent timeouts)
    timeouts: {
      processing: 15000, // Processing timeout (was 10s, now 15s)
      backendReady: 3000, // Backend initialization (was 15s, now 3s)
      wakeWordSilence: 10000, // Silence before returning to wake word mode
      softTimeout: 15000, // "Hmmm...yeah give me a second..." delay
      vadSilence: 3000, // VAD silence duration before auto-finalize
      vadMinSpeech: 300, // Minimum speech duration before processing
      audioContextResume: 100, // Delay for AudioContext resume
      eventHandlerDelay: 50 // Delay between event handlers
    },

    // AudioWorklet Configuration (Prevents race conditions and buffer issues)
    audioWorklet: {
      addModuleDelay: 50, // Delay after addModule() to prevent race conditions
      bufferTransferMode: 'copy', // "copy" or "transfer" (copy prevents neutering)
      validateSamples: true, // Validate samples before processing
      clampSamples: true, // Clamp samples to [-1.0, 1.0] range
      detectInvalidSamples: true, // Detect NaN/Infinity samples
      outputSilence: true // Output silence in capture processor (prevents echo)
    },

    // UI Status Management (Prevents stuck status)
    ui: {
      theme: 'dark',
      layout: 'default',
      animations: true,
      soundEffects: true,
      showDebugTools: false,
      windowState: {
        width: 1400,
        height: 900,
        x: null,
        y: null,
        maximized: false
      },
      status: {
        processingTimeout: 15000, // Timeout for "Processing..." status
        autoResetOnTimeout: true, // Auto-reset status on timeout
        showTimeoutWarnings: true, // Show timeout warnings
        suppressExpectedWarnings: true // Suppress expected warnings in debugger
      },
      console: {
        suppressBackendTimeout: true, // Suppress backend timeout warnings
        suppressProcessingTimeout: true, // Suppress processing timeout warnings
        logLevel: 'info' // "debug", "info", "warn", "error"
      }
    },

    // Debug Settings (Development convenience)
    debug: {
      enabled: false,
      showDebugTools: false,
      logAudioMetrics: false,
      logBufferTransfers: false,
      logSampleRates: false,
      validateAudioFormat: true,
      detectClipping: true,
      monitorRMS: false,
      voiceEvents: {
        enabled: true,
        interceptWarnings: true,
        verifyMappings: true,
        trackRegistrations: true,
        trackDelivery: true,
        autoFix: true,
        generateReports: true,
        reportInterval: 30000
      },
      // Error Logging Configuration (NEW - Based on Enhanced Analyzer)
      errorLogging: {
        enabled: true,
        serializeErrors: true, // ✅ CRITICAL - Prevents empty error objects ({})
        includeStack: true,
        includeContext: true,
        includeOriginalError: true,
        format: 'detailed', // 'detailed' or 'simple'
        logLevel: 'error' // 'debug', 'info', 'warn', 'error'
      },
      // TTS Error Debugging (NEW - Based on TTS Error Comprehensive Live Debugger)
      ttsErrorDebugging: {
        enabled: true,
        monitorConsoleErrors: true,
        monitorWindowErrors: true,
        monitorTTSEvents: true,
        detectEmptyErrorObjects: true,
        detectConnectionErrors: true,
        detectAudioPlaybackErrors: true,
        detectWebSocketErrors: true,
        autoFix: false, // Manual fix required for safety
        generateReports: true,
        reportInterval: 30000
      },
      // Enhanced Comprehensive Analyzer (NEW)
      enhancedAnalyzer: {
        enabled: true,
        autoExecute: true,
        executeDelay: 5000, // 5 seconds after app load
        checkRuntimeErrors: true,
        checkServiceErrors: true,
        checkIPCErrors: true,
        checkAudioErrors: true,
        checkVoiceEventErrors: true,
        researchFixes: true,
        createDebuggingTools: true,
        applyFixes: false, // Manual fix required for safety
        verifyFixes: true,
        generateReports: true
      },
      // Enhanced Analyzer Executor (NEW)
      enhancedExecutor: {
        enabled: true,
        autoExecute: true,
        executeDelay: 8000, // 8 seconds after app load
        waitForAppLoad: true,
        runEnhancedAnalyzer: true,
        researchAllFixes: true,
        createLiveDebuggingTools: true,
        applyAllFixes: false, // Manual fix required for safety
        verifyAllFixes: true,
        generateFinalReport: true
      },
      // Zen Errors Comprehensive Fixes (NEW - Based on Zen Debugger)
      zenErrorsComprehensiveFixes: {
        enabled: true,
        autoExecute: true,
        executeDelay: 5000, // 5 seconds after page load
        detectErrors: true,
        researchFixes: true,
        createDebuggingTools: true,
        verifyFixes: true,
        generateReports: true,
        checkWindowHandlers: true,
        checkVoiceBridgeHandlers: true,
        checkVideoFiles: true,
        checkCSP: true,
        saveResults: true
      }
    },

    // IPC Event Configuration
    ipc: {
      voiceEvents: {
        eventMap: {
          'voice:bridge:ready': 'voice-bridge:lifecycle',
          'voice:stt:interim': 'cartesia:transcript',
          'voice:stt:complete': 'voice-bridge:transcript',
          'voice:ai:speaking': 'voice-bridge:response',
          'voice:ai:done': 'voice-bridge:response',
          'voice:tts:audio': 'cartesia:audio',
          'voice:error': 'voice-bridge:error',
          'voice:ollama:response': 'ollama:response',
          'voice:tts:generating': 'cartesia:tts:generating',
          'voice:tts:done': 'cartesia:tts:done',
          'wake-word:detected': 'porcupine:wake-word-detected',
          'wake-word:activated': 'porcupine:wake-word-activated',
          'wake-word:initialized': 'porcupine:initialized',
          'wake-word:error': 'porcupine:error'
        },
        filtering: {
          enabled: true,
          ttsGenerating: {
            excludeDone: true,
            excludeComplete: true
          },
          ttsDone: {
            requireDone: true,
            requireComplete: true
          }
        },
        transformations: {
          enabled: true,
          normalizeData: true,
          addMetadata: true
        }
      }
    },

    // Error Handling Configuration (NEW - Based on Enhanced Error Logging)
    errorHandling: {
      // Error Serialization Settings
      serialization: {
        enabled: true, // ✅ CRITICAL - Prevents empty error objects ({})
        includeMessage: true,
        includeStack: true,
        includeContext: true,
        includeOriginalError: true,
        format: 'detailed' // 'detailed' or 'simple'
      },
      // Error Logging Patterns
      logging: {
        // VoiceBridge Service Error Logging
        voiceBridge: {
          ttsError: {
            serialize: true,
            includeMessage: true,
            includeStack: true,
            includeError: true
          },
          sttError: {
            serialize: true,
            includeMessage: true,
            includeStack: true,
            includeError: true
          },
          processingFailed: {
            serialize: true,
            includeMessage: true,
            includeStack: true,
            includeTranscript: true,
            includeError: true
          },
          errorSpeaking: {
            serialize: true,
            includeMessage: true,
            includeStack: true,
            includeErrorResponse: true,
            includeError: true
          }
        },
        // Cartesia Client Error Logging
        cartesia: {
          ttsError: {
            serialize: true,
            includeMessage: true,
            includeStack: true,
            includeOriginal: true
          },
          sttError: {
            serialize: true,
            includeMessage: true,
            includeStack: true,
            includeOriginal: true
          }
        }
      },
      // Error Emission Settings
      emission: {
        formatErrors: true,
        includeSource: true,
        includeDetails: true,
        includeTimestamp: true
      }
    }
  };
}

/**
 * Merge user settings with defaults
 * @param {object} userSettings - User's current settings
 * @returns {object} - Merged settings with defaults for missing values
 */
export function mergeWithDefaults(userSettings = {}) {
  const defaults = getDefaultSettings();
  
  return {
    version: userSettings.version || defaults.version,
    lastUpdated: userSettings.lastUpdated || defaults.lastUpdated,
    voice: { ...defaults.voice, ...userSettings.voice },
    wakeWord: { ...defaults.wakeWord, ...userSettings.wakeWord },
    personality: { ...defaults.personality, ...userSettings.personality },
    ai: {
      ...defaults.ai,
      ...userSettings.ai,
      models: { ...defaults.ai.models, ...(userSettings.ai?.models || {}) },
      agenticFeatures: { ...defaults.ai.agenticFeatures, ...(userSettings.ai?.agenticFeatures || {}) }
    },
    systemControl: {
      ...defaults.systemControl,
      ...userSettings.systemControl,
      permissions: { ...defaults.systemControl.permissions, ...(userSettings.systemControl?.permissions || {}) }
    },
    services: { ...defaults.services, ...userSettings.services },
    conversation: { ...defaults.conversation, ...userSettings.conversation },
    audio: {
      ...defaults.audio,
      ...userSettings.audio,
      capture: { ...defaults.audio.capture, ...(userSettings.audio?.capture || {}) },
      playback: { ...defaults.audio.playback, ...(userSettings.audio?.playback || {}) },
      processing: { ...defaults.audio.processing, ...(userSettings.audio?.processing || {}) },
      buffers: { ...defaults.audio.buffers, ...(userSettings.audio?.buffers || {}) }
    },
    vad: { ...defaults.vad, ...userSettings.vad },
    timeouts: { ...defaults.timeouts, ...userSettings.timeouts },
    audioWorklet: { ...defaults.audioWorklet, ...userSettings.audioWorklet },
    ui: {
      ...defaults.ui,
      ...userSettings.ui,
      windowState: { ...defaults.ui.windowState, ...(userSettings.ui?.windowState || {}) },
      status: { ...defaults.ui.status, ...(userSettings.ui?.status || {}) },
      console: { ...defaults.ui.console, ...(userSettings.ui?.console || {}) }
    },
    wakeWord: {
      ...defaults.wakeWord,
      ...userSettings.wakeWord
    },
    timezone: { ...defaults.timezone, ...userSettings.timezone },
    notifications: { ...defaults.notifications, ...userSettings.notifications },
    debug: {
      ...defaults.debug,
      ...userSettings.debug,
      voiceEvents: {
        ...defaults.debug.voiceEvents,
        ...(userSettings.debug?.voiceEvents || {})
      },
      errorLogging: {
        ...defaults.debug.errorLogging,
        ...(userSettings.debug?.errorLogging || {})
      },
      ttsErrorDebugging: {
        ...defaults.debug.ttsErrorDebugging,
        ...(userSettings.debug?.ttsErrorDebugging || {})
      },
      enhancedAnalyzer: {
        ...defaults.debug.enhancedAnalyzer,
        ...(userSettings.debug?.enhancedAnalyzer || {})
      },
      enhancedExecutor: {
        ...defaults.debug.enhancedExecutor,
        ...(userSettings.debug?.enhancedExecutor || {})
      },
      zenErrorsComprehensiveFixes: {
        ...defaults.debug.zenErrorsComprehensiveFixes,
        ...(userSettings.debug?.zenErrorsComprehensiveFixes || {})
      }
    },
    ipc: {
      ...defaults.ipc,
      ...userSettings.ipc,
      voiceEvents: {
        ...defaults.ipc.voiceEvents,
        ...(userSettings.ipc?.voiceEvents || {}),
        eventMap: {
          ...defaults.ipc.voiceEvents.eventMap,
          ...(userSettings.ipc?.voiceEvents?.eventMap || {})
        },
        filtering: {
          ...defaults.ipc.voiceEvents.filtering,
          ...(userSettings.ipc?.voiceEvents?.filtering || {}),
          ttsGenerating: {
            ...defaults.ipc.voiceEvents.filtering.ttsGenerating,
            ...(userSettings.ipc?.voiceEvents?.filtering?.ttsGenerating || {})
          },
          ttsDone: {
            ...defaults.ipc.voiceEvents.filtering.ttsDone,
            ...(userSettings.ipc?.voiceEvents?.filtering?.ttsDone || {})
          }
        },
        transformations: {
          ...defaults.ipc.voiceEvents.transformations,
          ...(userSettings.ipc?.voiceEvents?.transformations || {})
        }
      }
    },
    errorHandling: {
      ...defaults.errorHandling,
      ...userSettings.errorHandling,
      serialization: {
        ...defaults.errorHandling.serialization,
        ...(userSettings.errorHandling?.serialization || {})
      },
      logging: {
        ...defaults.errorHandling.logging,
        ...userSettings.errorHandling?.logging,
        voiceBridge: {
          ...defaults.errorHandling.logging.voiceBridge,
          ...(userSettings.errorHandling?.logging?.voiceBridge || {}),
          ttsError: {
            ...defaults.errorHandling.logging.voiceBridge.ttsError,
            ...(userSettings.errorHandling?.logging?.voiceBridge?.ttsError || {})
          },
          sttError: {
            ...defaults.errorHandling.logging.voiceBridge.sttError,
            ...(userSettings.errorHandling?.logging?.voiceBridge?.sttError || {})
          },
          processingFailed: {
            ...defaults.errorHandling.logging.voiceBridge.processingFailed,
            ...(userSettings.errorHandling?.logging?.voiceBridge?.processingFailed || {})
          },
          errorSpeaking: {
            ...defaults.errorHandling.logging.voiceBridge.errorSpeaking,
            ...(userSettings.errorHandling?.logging?.voiceBridge?.errorSpeaking || {})
          }
        },
        cartesia: {
          ...defaults.errorHandling.logging.cartesia,
          ...(userSettings.errorHandling?.logging?.cartesia || {}),
          ttsError: {
            ...defaults.errorHandling.logging.cartesia.ttsError,
            ...(userSettings.errorHandling?.logging?.cartesia?.ttsError || {})
          },
          sttError: {
            ...defaults.errorHandling.logging.cartesia.sttError,
            ...(userSettings.errorHandling?.logging?.cartesia?.sttError || {})
          }
        }
      },
      emission: {
        ...defaults.errorHandling.emission,
        ...(userSettings.errorHandling?.emission || {})
      }
    },
    voice: {
      ...defaults.voice,
      ...userSettings.voice,
      events: {
        ...defaults.voice.events,
        ...(userSettings.voice?.events || {}),
        mappings: {
          ...defaults.voice.events.mappings,
          ...(userSettings.voice?.events?.mappings || {})
        },
        debugging: {
          ...defaults.voice.events.debugging,
          ...(userSettings.voice?.events?.debugging || {})
        }
      }
    }
  };
}

