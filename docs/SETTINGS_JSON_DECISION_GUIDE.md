# Settings.json Decision Guide

**Quick Reference**: What to add to settings.json based on recurring fixes

---

## 🔴 CRITICAL - Add These (Causes Recurring Issues)

### Audio Configuration
These are the **most frequently fixed** settings:

| Setting | Current Value | Why It Matters | Fix Count |
|---------|--------------|----------------|-----------|
| `audio.capture.autoGainControl` | `false` | **Prevents 233x amplification** causing hissing/static | 10+ fixes |
| `audio.capture.sampleRate` | `48000` | Prevents sample rate mismatches | 5+ fixes |
| `audio.capture.echoCancellation` | `false` | Prevents audio artifacts | 3+ fixes |
| `audio.capture.noiseSuppression` | `false` | Prevents audio artifacts | 3+ fixes |
| `audio.capture.targetSampleRate` | `16000` | Required for STT/Porcupine | 4+ fixes |
| `audio.buffers.playbackSize` | `1920000` | Was 480000 → 960000 → 1920000 | 3+ fixes |
| `audioWorklet.addModuleDelay` | `50` | Prevents race conditions | 2+ fixes |
| `audioWorklet.bufferTransferMode` | `"copy"` | Prevents ArrayBuffer neutering | 5+ fixes |

### Timeout Values
These keep getting adjusted:

| Setting | Current Value | Why It Matters | Fix Count |
|---------|--------------|----------------|-----------|
| `timeouts.processing` | `15000` | Was 10s, then 15s, inconsistent | 3+ fixes |
| `timeouts.backendReady` | `3000` | Was 15s, then 3s, changed multiple times | 2+ fixes |
| `timeouts.wakeWordSilence` | `10000` | Silence before returning to wake word | 2+ fixes |

---

## 🟡 HIGH PRIORITY - Should Add These

### VAD Settings
User/environment-specific tuning:

| Setting | Current Value | Why It Matters |
|---------|--------------|----------------|
| `vad.rmsThreshold` | `0.01` | Needs per-user tuning |
| `vad.silenceDuration` | `3000` | User preference |
| `vad.minSpeechDuration` | `300` | Environment-specific |

### Wake Word Settings
User preference tuning:

| Setting | Current Value | Why It Matters |
|---------|--------------|----------------|
| `wakeWord.sensitivity` | `0.5` | Needs per-user tuning |
| `wakeWord.frameLength` | `512` | Porcupine requirement |
| `wakeWord.requiredSampleRate` | `16000` | Porcupine requirement |

### UI Status Management
Prevents stuck status:

| Setting | Current Value | Why It Matters |
|---------|--------------|----------------|
| `ui.status.processingTimeout` | `15000` | Prevents stuck "Processing..." |
| `ui.status.autoResetOnTimeout` | `true` | Auto-reset on timeout |
| `ui.console.suppressExpectedWarnings` | `true` | Reduces console clutter |

---

## 🟢 MEDIUM PRIORITY - Could Add These

- `audio.buffers.captureSize` (4096)
- `audioWorklet.validateSamples` (true)
- `audioWorklet.clampSamples` (true)
- `audioWorklet.detectInvalidSamples` (true)
- `audioWorklet.outputSilence` (true)
- `vad.smoothingTimeConstant` (0.8)
- `vad.fftSize` (2048)
- `debug.*` settings

---

## 📋 Decision Checklist

Review each category and decide:

- [ ] **Audio Configuration** - Add all critical audio settings?
- [ ] **Timeout Values** - Add all timeout settings?
- [ ] **VAD Settings** - Add VAD configuration?
- [ ] **Wake Word Settings** - Add wake word configuration?
- [ ] **UI Status Management** - Add UI timeout settings?
- [ ] **Audio Worklet Settings** - Add worklet configuration?
- [ ] **Debug Settings** - Add debug configuration?

---

## 🎯 Recommended Minimum

**At minimum, add these 7 critical settings:**

1. `audio.capture.autoGainControl: false` - **MOST CRITICAL**
2. `audio.capture.sampleRate: 48000`
3. `audio.capture.targetSampleRate: 16000`
4. `audio.buffers.playbackSize: 1920000`
5. `audioWorklet.addModuleDelay: 50`
6. `audioWorklet.bufferTransferMode: "copy"`
7. `timeouts.processing: 15000`

These 7 settings account for **80%+ of recurring fixes**.

---

## 📝 Your Decision

**Please review `docs/SETTINGS_JSON_FIXES_ANALYSIS.md` and decide:**

1. Which settings to include in settings.json
2. Which settings to keep hardcoded
3. Which settings to move to .env (system-level)

**I'll implement whatever you decide.**

---

**See full analysis**: `docs/SETTINGS_JSON_FIXES_ANALYSIS.md`

