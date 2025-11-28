# Settings.json - Fixes Analysis & Recommendations

**Purpose**: Identify all fixes that keep recurring because they're not persisted in settings.json  
**Date**: 2025-11-26  
**Status**: Analysis Complete - Awaiting User Decision

---

## Executive Summary

After comprehensive research of **85+ fix documents**, I've identified **critical configuration values** that keep getting reset because they're hardcoded instead of being in settings.json. These are the settings you've had to fix "over and over again."

---

## 🔴 CRITICAL: Audio Configuration (Most Frequently Fixed)

### Problem Pattern
These audio settings keep getting reset to defaults, causing:
- **Hissing/static/scratchy audio** (233x AGC amplification)
- **Wake word detection failures**
- **Audio scrambling/corruption**
- **Clipping and distortion**

### Settings That Should Be in settings.json

```json
{
  "audio": {
    "capture": {
      "sampleRate": 48000,
      "channelCount": 1,
      "autoGainControl": false,      // ✅ CRITICAL - Prevents 233x amplification
      "echoCancellation": false,      // Prevents artifacts
      "noiseSuppression": false,     // Prevents artifacts
      "targetSampleRate": 16000      // For STT/Porcupine processing
    },
    "playback": {
      "sampleRate": 48000,
      "channelCount": 1
    },
    "processing": {
      "resampleRatio": 3.0,          // 48kHz → 16kHz
      "frameLength": 512,            // Porcupine frame size
      "bufferCopyEnabled": true      // Prevents ArrayBuffer neutering
    },
    "buffers": {
      "captureSize": 4096,           // ~85ms latency @ 48kHz
      "playbackSize": 1920000,       // ~40s @ 48kHz (was 480000, then 960000)
      "workletDelay": 50             // Delay after addModule() to prevent race conditions
    }
  }
}
```

### Why These Keep Breaking
- **autoGainControl**: Browser defaults to `true`, causing 233x amplification
- **sampleRate**: Different parts of code use different rates (16kHz vs 48kHz)
- **bufferSize**: Keeps getting adjusted (480000 → 960000 → 1920000)
- **workletDelay**: Race condition fix (50ms delay) gets removed

### Fix Documents Referenced
- `SOURCE CODE/hissing-fix.md` - AGC fix (233x amplification)
- `SOURCE CODE/static-fix.md` - Static/scratchy fixes
- `SOURCE CODE/scratchy.md` - Scratchy audio fixes
- `debug/SCRATCHY-AUDIO-DEBUGGER/COMPREHENSIVE-FIXES-COMPLETE.md`
- `debug/AUDIO-OUTPUT-DEBUGGER/AUDIO-OUTPUT-FIX-APPLIED.md`

---

## 🟡 HIGH PRIORITY: Timeout & Delay Settings

### Problem Pattern
Timeout values keep getting adjusted:
- Processing timeout: 10s → 15s → 10s (inconsistent)
- Backend ready timeout: 15s → 3s (changed multiple times)
- VAD timeouts: Various values across different files

### Settings That Should Be in settings.json

```json
{
  "timeouts": {
    "processing": 15000,             // Processing timeout (was 10s, now 15s)
    "backendReady": 3000,            // Backend initialization (was 15s, now 3s)
    "wakeWordSilence": 10000,        // Silence before returning to wake word mode
    "softTimeout": 15000,            // "Hmmm...yeah give me a second..." delay
    "vadSilence": 3000,              // VAD silence duration before auto-finalize
    "vadMinSpeech": 300,             // Minimum speech duration before processing
    "audioContextResume": 100,       // Delay for AudioContext resume
    "eventHandlerDelay": 50          // Delay between event handlers
  }
}
```

### Why These Keep Breaking
- Different timeout values in different files
- Timeouts adjusted for different use cases
- No central configuration

### Fix Documents Referenced
- `debug/PROCESSING-TIMEOUT-WARNING-FIX/PROCESSING-TIMEOUT-FIX-100-PERCENT.md`
- `debug/STUCK-PROCESSING-DEBUGGER/FIXES-APPLIED.md`
- `debug/ISSUE-3-BACKEND-TIMEOUT-FIX/ISSUE-3-100-PERCENT-FIXED.md`

---

## 🟡 HIGH PRIORITY: VAD (Voice Activity Detection) Settings

### Problem Pattern
VAD settings keep getting tuned:
- RMS threshold adjustments
- Silence duration changes
- Min speech duration tweaks

### Settings That Should Be in settings.json

```json
{
  "vad": {
    "enabled": true,
    "rmsThreshold": 0.01,            // RMS threshold for silence detection (0.0-1.0)
    "silenceDuration": 3000,         // Milliseconds of silence before auto-finalize
    "minSpeechDuration": 300,        // Minimum speech duration (ms) before processing
    "smoothingTimeConstant": 0.8,    // Analyser smoothing
    "fftSize": 2048                   // FFT size for analysis
  }
}
```

### Why These Keep Breaking
- Environment-specific tuning (different microphones)
- User-specific preferences (speaking volume)
- No persistence across sessions

### Fix Documents Referenced
- `SOURCE CODE/vad-source-code.md`
- `SOURCE CODE/rms.md`
- `debug/VAD-IPC-HANDLER-FIX/FIXES-APPLIED.md`

---

## 🟢 MEDIUM PRIORITY: Audio Worklet Configuration

### Problem Pattern
AudioWorklet settings keep getting adjusted:
- Buffer transfer patterns
- Sample rate mismatches
- Processor initialization delays

### Settings That Should Be in settings.json

```json
{
  "audioWorklet": {
    "addModuleDelay": 50,            // Delay after addModule() to prevent race conditions
    "bufferTransferMode": "copy",     // "copy" or "transfer" (copy prevents neutering)
    "validateSamples": true,         // Validate samples before processing
    "clampSamples": true,           // Clamp samples to [-1.0, 1.0] range
    "detectInvalidSamples": true,    // Detect NaN/Infinity samples
    "outputSilence": true            // Output silence in capture processor (prevents echo)
  }
}
```

### Why These Keep Breaking
- Race condition fixes get removed
- Buffer transfer patterns inconsistent
- Validation logic scattered

### Fix Documents Referenced
- `SOURCE CODE/hissing-fix.md` - ArrayBuffer neutering fix
- `SOURCE CODE/static-fix.md` - Buffer transfer fixes
- `debug/SCRATCHY-AUDIO-DEBUGGER/BUFFER-TRANSFER-FIX-100-PERCENT.md`

---

## 🟢 MEDIUM PRIORITY: Wake Word Configuration

### Problem Pattern
Wake word settings keep getting adjusted:
- Sensitivity tuning
- Frame length adjustments
- Audio format requirements

### Settings That Should Be in settings.json

```json
{
  "wakeWord": {
    "enabled": true,
    "sensitivity": 0.5,              // Porcupine sensitivity (0.0-1.0)
    "silenceTimeout": 10,             // Seconds of silence before returning to wake word mode
    "greetingStyle": "time-aware",    // "time-aware" or "fixed"
    "frameLength": 512,              // Porcupine frame length (samples)
    "requiredSampleRate": 16000,     // Required sample rate for Porcupine
    "requiredFormat": "int16",        // Required format (int16)
    "apiRetryDelay": 1000,           // Delay before retrying API calls
    "statusCheckInterval": 1000      // Interval for status checks
  }
}
```

### Why These Keep Breaking
- Sensitivity needs per-user tuning
- Frame length requirements change
- API availability checks inconsistent

### Fix Documents Referenced
- `debug/WAKE-WORD-DEBUGGER/COMPREHENSIVE-FIX-SUMMARY.md`
- `debug/WAKE-WORD-SENDAUDIO-ERROR-FIX/WAKE-WORD-SENDAUDIO-FIX-100-PERCENT.md`
- `debug/WAKE-WORD-GREETING-ERROR-FIX/WAKE-WORD-GREETING-FIX-100-PERCENT.md`

---

## 🟢 MEDIUM PRIORITY: UI State & Status Management

### Problem Pattern
UI state management keeps getting reset:
- Processing status timeouts
- Status message handling
- Error suppression patterns

### Settings That Should Be in settings.json

```json
{
  "ui": {
    "status": {
      "processingTimeout": 15000,     // Timeout for "Processing..." status
      "autoResetOnTimeout": true,     // Auto-reset status on timeout
      "showTimeoutWarnings": false,    // Show timeout warnings (now suppressed)
      "suppressExpectedWarnings": true // Suppress expected warnings in debugger
    },
    "console": {
      "suppressBackendTimeout": true,  // Suppress backend timeout warnings
      "suppressProcessingTimeout": true, // Suppress processing timeout warnings
      "logLevel": "info"              // "debug", "info", "warn", "error"
    }
  }
}
```

### Why These Keep Breaking
- Timeout warnings keep appearing
- Status gets stuck
- Console cluttered with expected warnings

### Fix Documents Referenced
- `debug/PROCESSING-TIMEOUT-WARNING-FIX/PROCESSING-TIMEOUT-FIX-100-PERCENT.md`
- `debug/STUCK-PROCESSING-DEBUGGER/FIXES-APPLIED.md`
- `debug/CONSOLE-ERROR-LIVE-DEBUGGER/FIXES-APPLIED.md`

---

## 🔵 LOW PRIORITY: Debug & Development Settings

### Settings That Could Be in settings.json

```json
{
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

## 📊 Complete Recommended settings.json Structure

Based on all fixes, here's the **complete recommended structure**:

```json
{
  "version": "1.0.0",
  "lastUpdated": "2025-11-26T00:00:00.000Z",
  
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
  
  "ui": {
    "status": {
      "processingTimeout": 15000,
      "autoResetOnTimeout": true,
      "showTimeoutWarnings": false,
      "suppressExpectedWarnings": true
    },
    "console": {
      "suppressBackendTimeout": true,
      "suppressProcessingTimeout": true,
      "logLevel": "info"
    },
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
    }
  },
  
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
    "parallelExecution": false
  },
  
  "systemControl": {
    "enabled": true,
    "safeMode": true,
    "confirmDestructiveActions": true,
    "useRecycleBin": true,
    "permissions": {
      "allowProcessKill": false,
      "allowFileDelete": false,
      "allowInputSimulation": false,
      "allowPowerControl": false,
      "allowAppLaunch": true
    }
  },
  
  "services": {
    "cartesia": true,
    "ollama": true,
    "memory": true,
    "googleHome": false,
    "porcupine": true,
    "vision": false,
    "systemControl": true
  },
  
  "conversation": {
    "historyEnabled": true,
    "maxHistoryLength": 100,
    "ragEnabled": true,
    "similarityThreshold": 0.7,
    "topSimilarMessages": 5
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
    "warnings": false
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

## 🎯 Priority Recommendations

### 🔴 MUST ADD (Critical - Causes Recurring Issues)
1. **audio.capture.autoGainControl** - Prevents 233x amplification (hissing/static)
2. **audio.capture.sampleRate** - Prevents sample rate mismatches
3. **audio.buffers.playbackSize** - Prevents buffer size adjustments
4. **audioWorklet.addModuleDelay** - Prevents race conditions
5. **audioWorklet.bufferTransferMode** - Prevents ArrayBuffer neutering
6. **timeouts.processing** - Prevents timeout inconsistencies
7. **timeouts.backendReady** - Prevents initialization issues

### 🟡 SHOULD ADD (High Priority - Frequently Adjusted)
8. **vad.rmsThreshold** - User/environment-specific tuning
9. **vad.silenceDuration** - User preference
10. **wakeWord.sensitivity** - User preference
11. **audio.capture.echoCancellation** - Prevents artifacts
12. **audio.capture.noiseSuppression** - Prevents artifacts
13. **ui.status.processingTimeout** - Prevents stuck status
14. **ui.console.suppressExpectedWarnings** - Reduces console clutter

### 🟢 COULD ADD (Medium Priority - Nice to Have)
15. **audio.buffers.captureSize** - Fine-tuning
16. **audioWorklet.validateSamples** - Safety feature
17. **audioWorklet.clampSamples** - Safety feature
18. **debug.* settings** - Development convenience

---

## 📝 Implementation Notes

### Where Settings Are Currently Hardcoded

1. **Audio Configuration**:
   - `utils/audio-manager.js` - getUserMedia constraints
   - `public/renderer.js` - AudioContext creation
   - `public/audio-capture-processor.js` - Sample rates

2. **Timeout Values**:
   - `public/renderer.js` - Processing timeout (15s)
   - `public/renderer.js` - Backend ready timeout (3s)
   - `debug/STUCK-PROCESSING-DEBUGGER/` - Various timeouts

3. **VAD Settings**:
   - `SOURCE CODE/vad-source-code.md` - RMS threshold, silence duration
   - `public/renderer.js` - VAD configuration

4. **Buffer Sizes**:
   - `utils/audio/audio-playback-processor.js` - Playback buffer (1920000)
   - `utils/audio-manager.js` - Capture buffer (4096)

---

## ✅ Next Steps

1. **Review this document** - Decide which settings to include
2. **Update settings-defaults.js** - Add new default values
3. **Update code** - Read from settings.json instead of hardcoded values
4. **Test** - Verify fixes persist across sessions
5. **Document** - Update user documentation

---

## 📚 References

### Fix Documents Analyzed (85+ files)
- `SOURCE CODE/hissing-fix.md`
- `SOURCE CODE/static-fix.md`
- `SOURCE CODE/scratchy.md`
- `SOURCE CODE/rms.md`
- `debug/SCRATCHY-AUDIO-DEBUGGER/COMPREHENSIVE-FIXES-COMPLETE.md`
- `debug/AUDIO-OUTPUT-DEBUGGER/AUDIO-OUTPUT-FIX-APPLIED.md`
- `debug/PROCESSING-TIMEOUT-WARNING-FIX/PROCESSING-TIMEOUT-FIX-100-PERCENT.md`
- `debug/STUCK-PROCESSING-DEBUGGER/FIXES-APPLIED.md`
- `debug/WAKE-WORD-DEBUGGER/COMPREHENSIVE-FIX-SUMMARY.md`
- `debug/ALL-ISSUES-COMPREHENSIVE-FIX-SUMMARY.md`
- ... and 75+ more fix documents

---

**Status**: ✅ Analysis Complete  
**Action Required**: User review and decision on which settings to include  
**Priority**: 🔴 CRITICAL - These fixes keep recurring because they're not persisted

