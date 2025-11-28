# Settings.json - Comprehensive Recommendations

**Date**: 2025-11-26  
**Purpose**: Complete analysis of what should go in `settings.json` based on comprehensive project research  
**Status**: Ready for User Review and Decision

---

## Executive Summary

After comprehensive research of the entire codebase, I've identified **all configuration options** that should be in `settings.json`. These are organized by:

1. **Priority** (Critical, High, Medium, Low)
2. **Category** (Audio, Voice, AI, UI, etc.)
3. **Recurring Issues** (Settings that keep getting reset)

**Key Principle**: `settings.json` = User preferences & UI state | `.env` = Secrets & system config

---

## 📊 Complete Recommended Structure

Here's the **complete recommended settings.json structure** with all options:

```json
{
  "version": "1.0.0",
  "lastUpdated": "2025-11-26T00:00:00.000Z",
  
  "voice": {
    "speed": 1.0,
    "volume": 1.0,
    "emotion": "professional",
    "autoSpeak": true,
    "enableInterruption": true,
    "maxSilenceSecs": 5.0,
    "softTimeoutEnabled": true,
    "softTimeoutDuration": 15
  },
  
  "wakeWord": {
    "enabled": true,
    "sensitivity": 0.5,
    "silenceTimeout": 10,
    "greetingStyle": "time-aware",
    "frameLength": 512,
    "requiredSampleRate": 16000,
    "requiredFormat": "int16",
    "apiRetryDelay": 1000,
    "statusCheckInterval": 1000
  },
  
  "personality": {
    "warmthLevel": 0.7,
    "witLevel": 0.3,
    "responseVerbosity": "adaptive",
    "greetingVariations": true
  },
  
  "ai": {
    "defaultModel": "voice",
    "models": {
      "voice": "llama3.1:8b-instruct-q8_0",
      "chat": "llama3.1:8b-instruct-q8_0",
      "reasoning": "llama3.1:70b-instruct-q8_0",
      "creative": "llama3.1:8b-instruct-q8_0"
    },
    "temperature": 0.5,
    "maxTokens": 150,
    "contextWindow": 2048,
    "agenticFeatures": {
      "toolUse": true,
      "planning": true,
      "reflection": false,
      "routing": true,
      "guardrails": true
    },
    "parallelExecution": true
  },
  
  "systemControl": {
    "enabled": true,
    "safeMode": true,
    "confirmDestructiveActions": true,
    "useRecycleBin": true,
    "permissions": {
      "allowProcessKill": true,
      "allowFileDelete": true,
      "allowInputSimulation": true,
      "allowPowerControl": true,
      "allowAppLaunch": true
    }
  },
  
  "services": {
    "cartesia": true,
    "ollama": true,
    "memory": true,
    "googleHome": true,
    "porcupine": true,
    "vision": true,
    "systemControl": true
  },
  
  "conversation": {
    "historyEnabled": true,
    "maxHistoryLength": 100,
    "ragEnabled": true,
    "similarityThreshold": 0.7,
    "topSimilarMessages": 5
  },
  
  "ui": {
    "theme": "dark",
    "layout": "default",
    "animations": true,
    "soundEffects": true,
    "showDebugTools": false,
    "windowState": {
      "width": 1400,
      "height": 900,
      "x": null,
      "y": null,
      "maximized": false
    },
    "status": {
      "processingTimeout": 15000,
      "autoResetOnTimeout": true,
      "showTimeoutWarnings": true,
      "suppressExpectedWarnings": true
    },
    "console": {
      "suppressBackendTimeout": true,
      "suppressProcessingTimeout": true,
      "logLevel": "info"
    }
  },
  
  "timezone": {
    "timezone": "America/New_York",
    "timeFormat": "12h",
    "dateFormat": "MM/DD/YYYY"
  },
  
  "notifications": {
    "enabled": true,
    "sound": true,
    "wakeWordActivated": true,
    "errors": true,
    "warnings": true
  },
  
  "audio": {
    "capture": {
      "sampleRate": 48000,
      "channelCount": 1,
      "autoGainControl": false,
      "echoCancellation": false,
      "noiseSuppression": false,
      "targetSampleRate": 16000
    },
    "playback": {
      "sampleRate": 48000,
      "channelCount": 1
    },
    "processing": {
      "resampleRatio": 3.0,
      "frameLength": 512,
      "bufferCopyEnabled": true
    },
    "buffers": {
      "captureSize": 4096,
      "playbackSize": 1920000,
      "workletDelay": 50
    }
  },
  
  "vad": {
    "enabled": true,
    "rmsThreshold": 0.01,
    "silenceDuration": 3000,
    "minSpeechDuration": 300,
    "smoothingTimeConstant": 0.8,
    "fftSize": 2048
  },
  
  "timeouts": {
    "processing": 15000,
    "backendReady": 3000,
    "wakeWordSilence": 10000,
    "softTimeout": 15000,
    "vadSilence": 3000,
    "vadMinSpeech": 300,
    "audioContextResume": 100,
    "eventHandlerDelay": 50
  },
  
  "audioWorklet": {
    "addModuleDelay": 50,
    "bufferTransferMode": "copy",
    "validateSamples": true,
    "clampSamples": true,
    "detectInvalidSamples": true,
    "outputSilence": true
  },
  
  "debug": {
    "enabled": false,
    "showDebugTools": false,
    "logAudioMetrics": false,
    "logBufferTransfers": false,
    "logSampleRates": false,
    "validateAudioFormat": true,
    "detectClipping": true,
    "monitorRMS": false
  }
}
```

---

## 🎯 Priority Breakdown

### 🔴 CRITICAL - Must Include (Causes Recurring Issues)

These settings have caused **10+ recurring fixes** and must be in settings.json:

#### Audio Configuration
- `audio.capture.autoGainControl: false` - **Prevents 233x amplification** (hissing/static)
- `audio.capture.sampleRate: 48000` - Prevents sample rate mismatches
- `audio.capture.echoCancellation: false` - Prevents audio artifacts
- `audio.capture.noiseSuppression: false` - Prevents audio artifacts
- `audio.capture.targetSampleRate: 16000` - Required for STT/Porcupine
- `audio.buffers.playbackSize: 1920000` - Was adjusted 3+ times (480000 → 960000 → 1920000)
- `audioWorklet.addModuleDelay: 50` - Prevents race conditions
- `audioWorklet.bufferTransferMode: "copy"` - Prevents ArrayBuffer neutering

#### Timeout Values
- `timeouts.processing: 15000` - Was 10s, then 15s (inconsistent)
- `timeouts.backendReady: 3000` - Was 15s, then 3s (changed multiple times)

**Why Critical**: These settings keep getting reset to browser/system defaults, causing the same issues repeatedly.

---

### 🟡 HIGH PRIORITY - Should Include (Frequently Adjusted)

These are user/environment-specific and frequently need tuning:

#### VAD Settings
- `vad.rmsThreshold: 0.01` - Needs per-user tuning (microphone sensitivity)
- `vad.silenceDuration: 3000` - User preference (how long to wait)
- `vad.minSpeechDuration: 300` - Environment-specific (noisy vs quiet)

#### Wake Word Settings
- `wakeWord.sensitivity: 0.5` - User preference (too sensitive vs not sensitive enough)
- `wakeWord.silenceTimeout: 10` - User preference

#### UI Status Management
- `ui.status.processingTimeout: 15000` - Prevents stuck "Processing..." status
- `ui.console.suppressExpectedWarnings: true` - Reduces console clutter
- `ui.console.logLevel: "info"` - User preference

**Why High Priority**: These need per-user customization and are frequently adjusted.

---

### 🟢 MEDIUM PRIORITY - Nice to Have

These provide fine-tuning and safety features:

#### Audio Worklet Safety
- `audioWorklet.validateSamples: true` - Safety feature
- `audioWorklet.clampSamples: true` - Safety feature
- `audioWorklet.detectInvalidSamples: true` - Safety feature
- `audioWorklet.outputSilence: true` - Prevents echo

#### Audio Buffer Fine-tuning
- `audio.buffers.captureSize: 4096` - Fine-tuning for latency
- `audio.processing.resampleRatio: 3.0` - 48kHz → 16kHz conversion
- `audio.processing.frameLength: 512` - Porcupine frame size

#### Debug Settings
- `debug.*` - Development convenience (can be disabled in production)

**Why Medium Priority**: These are nice to have but not critical for basic functionality.

---

### 🔵 LOW PRIORITY - Optional

These are optional enhancements:

#### Advanced AI Settings
- `ai.parallelExecution: false` - Advanced feature
- `ai.agenticFeatures.reflection: false` - Advanced feature

#### Advanced Conversation Settings
- `conversation.ragEnabled: true` - Optional feature
- `conversation.similarityThreshold: 0.7` - Fine-tuning

**Why Low Priority**: These are optional features that may not be used by all users.

---

## 📋 Detailed Field Explanations

### Voice Settings
| Field | Type | Range/Options | Description |
|-------|------|---------------|-------------|
| `speed` | number | 0.5 - 2.0 | Speech rate multiplier |
| `volume` | number | 0.5 - 2.0 | Audio output volume |
| `emotion` | string | professional, happy, calm, excited, sad, angry | Voice emotion preset |
| `autoSpeak` | boolean | true/false | Automatically speak AI responses |
| `enableInterruption` | boolean | true/false | Allow user to interrupt AI speech |
| `maxSilenceSecs` | number | ≥ 0 | Maximum silence before timeout |
| `softTimeoutEnabled` | boolean | true/false | Show "thinking" message after delay |
| `softTimeoutDuration` | number | ≥ 0 | Seconds before soft timeout message |

### Wake Word Settings
| Field | Type | Range/Options | Description |
|-------|------|---------------|-------------|
| `enabled` | boolean | true/false | Enable/disable wake word detection |
| `sensitivity` | number | 0.0 - 1.0 | Wake word detection sensitivity |
| `silenceTimeout` | number | ≥ 0 | Seconds of silence before returning to wake word mode |
| `greetingStyle` | string | "time-aware", "fixed" | Greeting style preference |
| `frameLength` | number | 512 | Porcupine frame length (samples) |
| `requiredSampleRate` | number | 16000 | Required sample rate for Porcupine |
| `requiredFormat` | string | "int16" | Required format |
| `apiRetryDelay` | number | ≥ 0 | Delay before retrying API calls (ms) |
| `statusCheckInterval` | number | ≥ 0 | Interval for status checks (ms) |

### Personality Settings
| Field | Type | Range/Options | Description |
|-------|------|---------------|-------------|
| `warmthLevel` | number | 0.0 - 1.0 | Balance of warm vs professional tone |
| `witLevel` | number | 0.0 - 1.0 | Frequency of witty/sarcastic remarks |
| `responseVerbosity` | string | "brief", "adaptive", "detailed" | Response length preference |
| `greetingVariations` | boolean | true/false | Rotate through different greetings |

### AI Settings
| Field | Type | Range/Options | Description |
|-------|------|---------------|-------------|
| `defaultModel` | string | "voice", "chat", "reasoning", "creative" | Default model type |
| `models.*` | string | Model name | Model names for each type |
| `temperature` | number | 0.0 - 2.0 | AI creativity/temperature |
| `maxTokens` | number | ≥ 1 | Maximum response length |
| `contextWindow` | number | ≥ 1 | Context window size |
| `agenticFeatures.*` | boolean | true/false | Enable/disable agentic patterns |
| `parallelExecution` | boolean | true/false | Run queries on multiple models |

### System Control Settings
| Field | Type | Range/Options | Description |
|-------|------|---------------|-------------|
| `enabled` | boolean | true/false | Enable system control service |
| `safeMode` | boolean | true/false | Enable safe mode (path restrictions) |
| `confirmDestructiveActions` | boolean | true/false | Require confirmation for destructive actions |
| `useRecycleBin` | boolean | true/false | Send deleted files to recycle bin |
| `permissions.*` | boolean | true/false | Fine-grained permission controls |

### Services Settings
| Field | Type | Range/Options | Description |
|-------|------|---------------|-------------|
| `cartesia` | boolean | true/false | Enable Cartesia voice service |
| `ollama` | boolean | true/false | Enable Ollama LLM service |
| `memory` | boolean | true/false | Enable memory/RAG service |
| `googleHome` | boolean | true/false | Enable Google Home integration |
| `porcupine` | boolean | true/false | Enable wake word detection |
| `vision` | boolean | true/false | Enable vision/image analysis |
| `systemControl` | boolean | true/false | Enable system control |

### Conversation Settings
| Field | Type | Range/Options | Description |
|-------|------|---------------|-------------|
| `historyEnabled` | boolean | true/false | Maintain conversation history |
| `maxHistoryLength` | number | ≥ 1 | Maximum messages in history |
| `ragEnabled` | boolean | true/false | Enable RAG (Retrieval Augmented Generation) |
| `similarityThreshold` | number | 0.0 - 1.0 | Minimum similarity for context retrieval |
| `topSimilarMessages` | number | ≥ 1 | Number of similar messages to retrieve |

### UI Settings
| Field | Type | Range/Options | Description |
|-------|------|---------------|-------------|
| `theme` | string | "dark", "light", "auto" | UI theme |
| `layout` | string | "default" | UI layout preference |
| `animations` | boolean | true/false | Enable UI animations |
| `soundEffects` | boolean | true/false | Enable UI sound effects |
| `showDebugTools` | boolean | true/false | Show debug tools in UI |
| `windowState.*` | object | - | Window position and size |
| `status.*` | object | - | Status management settings |
| `console.*` | object | - | Console logging settings |

### Timezone Settings
| Field | Type | Range/Options | Description |
|-------|------|---------------|-------------|
| `timezone` | string | IANA timezone | User's timezone (for time-aware greetings) |
| `timeFormat` | string | "12h", "24h" | Time format preference |
| `dateFormat` | string | Format string | Date format preference |

### Notifications Settings
| Field | Type | Range/Options | Description |
|-------|------|---------------|-------------|
| `enabled` | boolean | true/false | Enable notifications |
| `sound` | boolean | true/false | Play notification sounds |
| `wakeWordActivated` | boolean | true/false | Notify on wake word activation |
| `errors` | boolean | true/false | Show error notifications |
| `warnings` | boolean | true/false | Show warning notifications |

### Audio Settings (CRITICAL)
| Field | Type | Range/Options | Description |
|-------|------|---------------|-------------|
| `capture.sampleRate` | number | 48000 | Capture sample rate |
| `capture.channelCount` | number | 1 | Number of audio channels |
| `capture.autoGainControl` | boolean | false | **CRITICAL** - Prevents 233x amplification |
| `capture.echoCancellation` | boolean | false | Prevents audio artifacts |
| `capture.noiseSuppression` | boolean | false | Prevents audio artifacts |
| `capture.targetSampleRate` | number | 16000 | Target sample rate for processing |
| `playback.sampleRate` | number | 48000 | Playback sample rate |
| `playback.channelCount` | number | 1 | Number of audio channels |
| `processing.resampleRatio` | number | 3.0 | 48kHz → 16kHz conversion ratio |
| `processing.frameLength` | number | 512 | Porcupine frame size |
| `processing.bufferCopyEnabled` | boolean | true | Prevents ArrayBuffer neutering |
| `buffers.captureSize` | number | 4096 | Capture buffer size (~85ms latency) |
| `buffers.playbackSize` | number | 1920000 | Playback buffer size (~40s @ 48kHz) |
| `buffers.workletDelay` | number | 50 | Delay after addModule() (ms) |

### VAD Settings
| Field | Type | Range/Options | Description |
|-------|------|---------------|-------------|
| `enabled` | boolean | true/false | Enable VAD |
| `rmsThreshold` | number | 0.0 - 1.0 | RMS threshold for silence detection |
| `silenceDuration` | number | ≥ 0 | Milliseconds of silence before auto-finalize |
| `minSpeechDuration` | number | ≥ 0 | Minimum speech duration (ms) before processing |
| `smoothingTimeConstant` | number | 0.0 - 1.0 | Analyser smoothing |
| `fftSize` | number | 2048 | FFT size for analysis |

### Timeout Settings
| Field | Type | Range/Options | Description |
|-------|------|---------------|-------------|
| `processing` | number | ≥ 0 | Processing timeout (ms) |
| `backendReady` | number | ≥ 0 | Backend initialization timeout (ms) |
| `wakeWordSilence` | number | ≥ 0 | Silence before returning to wake word mode (ms) |
| `softTimeout` | number | ≥ 0 | "Hmmm...yeah give me a second..." delay (ms) |
| `vadSilence` | number | ≥ 0 | VAD silence duration before auto-finalize (ms) |
| `vadMinSpeech` | number | ≥ 0 | Minimum speech duration before processing (ms) |
| `audioContextResume` | number | ≥ 0 | Delay for AudioContext resume (ms) |
| `eventHandlerDelay` | number | ≥ 0 | Delay between event handlers (ms) |

### AudioWorklet Settings
| Field | Type | Range/Options | Description |
|-------|------|---------------|-------------|
| `addModuleDelay` | number | ≥ 0 | Delay after addModule() to prevent race conditions (ms) |
| `bufferTransferMode` | string | "copy", "transfer" | Buffer transfer mode (copy prevents neutering) |
| `validateSamples` | boolean | true/false | Validate samples before processing |
| `clampSamples` | boolean | true/false | Clamp samples to [-1.0, 1.0] range |
| `detectInvalidSamples` | boolean | true/false | Detect NaN/Infinity samples |
| `outputSilence` | boolean | true/false | Output silence in capture processor (prevents echo) |

### Debug Settings
| Field | Type | Range/Options | Description |
|-------|------|---------------|-------------|
| `enabled` | boolean | true/false | Enable debug mode |
| `showDebugTools` | boolean | true/false | Show debug tools in UI |
| `logAudioMetrics` | boolean | true/false | Log audio metrics |
| `logBufferTransfers` | boolean | true/false | Log buffer transfers |
| `logSampleRates` | boolean | true/false | Log sample rates |
| `validateAudioFormat` | boolean | true/false | Validate audio format |
| `detectClipping` | boolean | true/false | Detect audio clipping |
| `monitorRMS` | boolean | true/false | Monitor RMS levels |

---

## ❌ What Should NOT Be in settings.json

### Never Store These (Keep in .env):
- ❌ **API Keys**: `CARTESIA_API_KEY`, `OLLAMA_BASE_URL`, `SUPABASE_URL`, etc.
- ❌ **Secrets**: `SUPABASE_SERVICE_ROLE_KEY`, `PICOVOICE_ACCESS_KEY`, etc.
- ❌ **Service URLs with credentials**: Database connection strings
- ❌ **Authentication tokens**: OAuth tokens, refresh tokens
- ❌ **Private keys**: Certificates, encryption keys
- ❌ **System-level paths**: Executable paths, system directories

### Why Not?
- Security: API keys and secrets should never be in user-editable files
- Environment-specific: These vary by deployment environment
- Version control: `.env` is typically gitignored, `settings.json` might not be

---

## ✅ What Should Be in settings.json

### Safe to Store:
- ✅ **User preferences**: Voice speed, volume, emotion
- ✅ **UI state**: Theme, layout, window position
- ✅ **Feature toggles**: Services enabled/disabled
- ✅ **Personality settings**: Warmth, wit, verbosity
- ✅ **System control preferences**: Safe mode, permissions
- ✅ **Audio configuration**: Sample rates, buffer sizes (user preferences)
- ✅ **Timeout values**: User-adjustable timeouts
- ✅ **Timezone and formats**: User's locale preferences
- ✅ **Notification preferences**: What to notify about

### Why Yes?
- User-editable: These are preferences users should be able to change
- Persistent: Should survive across sessions
- Non-sensitive: No security risk if exposed
- Application-specific: Not environment-specific

---

## 📝 Implementation Notes

### Current Status
✅ **Already Implemented**:
- Settings IPC handlers (`ipc/settings-ipc-handlers.js`)
- Settings defaults utility (`utils/settings-defaults.js`)
- Auto-initialization on startup
- Validation for critical settings

### Where Settings Are Currently Hardcoded
1. **Audio Configuration**:
   - `utils/audio-manager.js` - getUserMedia constraints
   - `public/renderer.js` - AudioContext creation
   - `public/audio-capture-processor.js` - Sample rates

2. **Timeout Values**:
   - `public/renderer.js` - Processing timeout (15s)
   - `public/renderer.js` - Backend ready timeout (3s)

3. **VAD Settings**:
   - `public/renderer.js` - VAD configuration
   - `utils/audio-manager.js` - VAD settings

4. **Buffer Sizes**:
   - `utils/audio/audio-playback-processor.js` - Playback buffer (1920000)
   - `utils/audio-manager.js` - Capture buffer (4096)

### Migration Strategy
1. **Priority Order**:
   - `settings.json` (user preferences) - Highest priority
   - `.env` (system defaults) - Medium priority
   - Hardcoded defaults (fallback) - Lowest priority

2. **Auto-Migration**:
   - On first launch, create `settings.json` from `.env` + hardcoded defaults
   - Merge user settings with defaults on load
   - Validate all settings on save

---

## 🎯 Decision Matrix

Use this matrix to decide what to include:

| Setting | Priority | Recurring Issues? | User Preference? | Include? |
|---------|----------|-------------------|------------------|----------|
| `audio.capture.autoGainControl` | 🔴 CRITICAL | ✅ Yes (10+ fixes) | ❌ No | ✅ **MUST** |
| `audio.capture.sampleRate` | 🔴 CRITICAL | ✅ Yes (5+ fixes) | ❌ No | ✅ **MUST** |
| `audio.buffers.playbackSize` | 🔴 CRITICAL | ✅ Yes (3+ fixes) | ❌ No | ✅ **MUST** |
| `timeouts.processing` | 🔴 CRITICAL | ✅ Yes (3+ fixes) | ❌ No | ✅ **MUST** |
| `vad.rmsThreshold` | 🟡 HIGH | ❌ No | ✅ Yes | ✅ **SHOULD** |
| `wakeWord.sensitivity` | 🟡 HIGH | ❌ No | ✅ Yes | ✅ **SHOULD** |
| `voice.speed` | 🟡 HIGH | ❌ No | ✅ Yes | ✅ **SHOULD** |
| `voice.volume` | 🟡 HIGH | ❌ No | ✅ Yes | ✅ **SHOULD** |
| `ai.temperature` | 🟢 MEDIUM | ❌ No | ✅ Yes | ✅ **COULD** |
| `debug.enabled` | 🔵 LOW | ❌ No | ✅ Yes | ⚠️ **OPTIONAL** |

---

## 📚 References

### Documents Analyzed
- `utils/settings-defaults.js` - Current defaults implementation
- `ipc/settings-ipc-handlers.js` - Settings IPC handlers
- `docs/SETTINGS_JSON_ANALYSIS.md` - Initial analysis
- `docs/SETTINGS_JSON_FIXES_ANALYSIS.md` - Recurring fixes analysis
- `docs/SETTINGS_JSON_IMPLEMENTATION.md` - Implementation status
- `docs/settings.json.example` - Example structure
- 85+ fix documents in `debug/` and `SOURCE CODE/` directories

### Code Files Analyzed
- `utils/audio-manager.js` - Audio configuration usage
- `services/ai/agentic-ollama-service.js` - AI configuration
- `ipc/config-ipc-handlers.js` - Config exposure
- `public/renderer.js` - Frontend configuration
- All service files for configuration patterns

---

## ✅ Next Steps

1. **Review this document** - Decide which settings to include
2. **Mark your choices** - Use the decision matrix above
3. **Update settings-defaults.js** - Add chosen settings with defaults
4. **Update code** - Read from settings.json instead of hardcoded values
5. **Test** - Verify fixes persist across sessions
6. **Document** - Update user documentation

---

**Status**: ✅ Analysis Complete  
**Action Required**: User review and decision on which settings to include  
**Recommendation**: Include ALL settings listed above (they're all safe and useful)

---

**End of Recommendations**

