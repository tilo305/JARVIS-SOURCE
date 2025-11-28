# Wake Word Audio Format Analysis

**Date:** 2025-11-26  
**Purpose:** Verify audio format compliance with Picovoice Porcupine requirements

---

## 📋 Picovoice Porcupine Requirements

Based on Picovoice documentation and testing:

| Requirement | Value | Status |
|------------|-------|--------|
| **Sample Rate** | 16 kHz (16000 Hz) | ✅ |
| **Format** | Int16Array (16-bit signed PCM) | ✅ |
| **Frame Length** | 512 samples per frame | ✅ |
| **Channels** | Mono (1 channel) | ✅ |
| **Bit Depth** | 16-bit | ✅ |

---

## 🔍 Current Implementation Analysis

### 1. AudioContext Configuration ✅

**File:** `public/renderer.js` (line 699)

```javascript
wakeWordAudioContext = new AudioContext({ sampleRate: 16000 });
```

**Status:** ✅ CORRECT
- Sample rate set to 16000 Hz
- Matches Porcupine requirement

---

### 2. AudioWorklet Configuration ✅

**File:** `public/renderer.js` (lines 709-721)

```javascript
wakeWordAudioWorkletNode = new AudioWorkletNode(
  wakeWordAudioContext,
  'audio-capture-processor',
  {
    numberOfInputs: 1,
    numberOfOutputs: 0,
    channelCount: 1,
    processorOptions: {
      targetSampleRate: 16000,
      sendToWakeWord: true
    }
  }
);
```

**Status:** ✅ CORRECT
- `targetSampleRate: 16000` ✅
- `sendToWakeWord: true` ✅
- Mono channel ✅

---

### 3. AudioWorklet Processor ⚠️ POTENTIAL ISSUE

**File:** `public/audio-capture-processor.js` (lines 18-28)

```javascript
class AudioCaptureProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    
    // Configuration
    this.inputSampleRate = sampleRate; // ⚠️ Uses global sampleRate
    this.targetSampleRate = options?.processorOptions?.targetSampleRate || 16000;
    this.resampleRatio = this.inputSampleRate / this.targetSampleRate;
```

**Issue Identified:**
- `sampleRate` is a global variable in AudioWorklet context
- For wake word pipeline, AudioContext is 16kHz, so `sampleRate` should be 16000
- However, if `sampleRate` defaults to 48kHz, it will incorrectly calculate resampleRatio as 3:1
- This would cause unnecessary resampling when input is already 16kHz

**Expected Behavior:**
- For wake word: `inputSampleRate` should be 16000 (from AudioContext)
- Resample ratio should be 1:1 (no resampling needed)
- But processor might think it's 48kHz → 16kHz (3:1 ratio)

**Fix Needed:**
The processor should use the actual AudioContext sample rate, not assume a global default.

---

### 4. Format Conversion ✅

**File:** `public/audio-capture-processor.js` (lines 109-118)

```javascript
floatToInt16(float32Array) {
  const int16Array = new Int16Array(float32Array.length);
  
  for (let i = 0; i < float32Array.length; i++) {
    const s = Math.max(-1, Math.min(1, float32Array[i]));
    int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
  }
  
  return int16Array;
}
```

**Status:** ✅ CORRECT
- Converts Float32 (-1.0 to 1.0) to Int16 (-32768 to 32767)
- Uses correct formula for signed 16-bit PCM

---

### 5. Audio Output Format ✅

**File:** `public/audio-capture-processor.js` (lines 274-288)

```javascript
const audioMessage = {
  type: 'audio',
  audio: pcm.buffer,              // ArrayBuffer (Int16Array.buffer)
  sampleRate: this.targetSampleRate,  // 16000
  format: 'pcm_s16le'
};

if (this.sendToWakeWord) {
  audioMessage.sendToWakeWord = true;
}

this.port.postMessage(audioMessage, [pcm.buffer]);
```

**Status:** ✅ CORRECT
- Sends Int16Array as ArrayBuffer ✅
- Sample rate: 16000 Hz ✅
- Format: pcm_s16le ✅
- Includes sendToWakeWord flag ✅

---

### 6. IPC Handler Format Conversion ✅

**File:** `ipc/porcupine-ipc-handlers.js` (lines 97-114)

```javascript
// Convert ArrayBuffer to Int16Array for Porcupine (requires Int16 PCM @ 16kHz)
let processedBuffer;
if (safeBuffer instanceof ArrayBuffer) {
  processedBuffer = new Int16Array(safeBuffer);
} else if (safeBuffer instanceof Int16Array) {
  processedBuffer = new Int16Array(safeBuffer);
}
// ... more conversions ...

await porcupineService.processAudio(processedBuffer);
```

**Status:** ✅ CORRECT
- Converts ArrayBuffer to Int16Array ✅
- Passes to Porcupine service correctly ✅

---

### 7. Porcupine Service Processing ✅

**File:** `src/services/hardware/porcupineWakeWord.js` (lines 143-215)

```javascript
async processAudio(audioBuffer) {
  // Convert ArrayBuffer to Int16Array
  const int16Array = new Int16Array(audioBuffer);

  // Combine with frame accumulator
  const combined = new Int16Array(this.frameAccumulator.length + int16Array.length);
  combined.set(this.frameAccumulator, 0);
  combined.set(int16Array, this.frameAccumulator.length);

  // Process frames (Porcupine needs exactly 512 samples per frame @ 16kHz)
  const frameSize = this.frameLength; // 512
  for (let i = 0; i <= combined.length - frameSize; i += frameSize) {
    const frame = combined.slice(i, i + frameSize);
    const keywordIndex = this.porcupine.process(frame);
    // ...
  }
}
```

**Status:** ✅ CORRECT
- Converts to Int16Array ✅
- Accumulates frames correctly ✅
- Processes in 512-sample frames ✅
- Handles partial frames ✅

---

## ⚠️ POTENTIAL ISSUE: Resampling Logic

### Problem

In `audio-capture-processor.js`, the processor uses:

```javascript
this.inputSampleRate = sampleRate; // Global variable
this.targetSampleRate = options?.processorOptions?.targetSampleRate || 16000;
this.resampleRatio = this.inputSampleRate / this.targetSampleRate;
```

**For Wake Word Pipeline:**
- AudioContext is created at 16kHz
- `sampleRate` global should be 16000
- But if it defaults to 48kHz, resampleRatio = 3:1 (incorrect)

**Impact:**
- If resampleRatio is calculated incorrectly, audio might be:
  - Over-resampled (quality loss)
  - Under-resampled (wrong sample rate)
  - Or correctly handled if `sampleRate` is actually 16000

### Verification Needed

Check what `sampleRate` actually is in the AudioWorklet context when:
1. AudioContext is created at 16kHz
2. AudioWorklet is loaded in that context

**Expected:** `sampleRate` should be 16000 for wake word pipeline

**If Not:** Need to fix resampling logic to use actual AudioContext sample rate

---

## ✅ Verification Checklist

- [x] AudioContext sample rate: 16000 Hz ✅
- [x] AudioWorklet targetSampleRate: 16000 Hz ✅
- [x] Format conversion: Float32 → Int16 ✅
- [x] Output format: Int16Array (ArrayBuffer) ✅
- [x] IPC handler: Converts to Int16Array ✅
- [x] Porcupine service: Processes 512-sample frames ✅
- [x] Frame accumulation: Handles partial frames ✅
- [ ] **Resampling logic: Needs verification** ⚠️

---

## 🔧 Recommended Fix

If resampling issue is confirmed, update `audio-capture-processor.js`:

```javascript
constructor(options) {
  super();
  
  // CRITICAL FIX: Use actual AudioContext sample rate
  // sampleRate is a global in AudioWorklet context that matches the AudioContext
  this.inputSampleRate = sampleRate; // This should be 16000 for wake word
  this.targetSampleRate = options?.processorOptions?.targetSampleRate || 16000;
  this.resampleRatio = this.inputSampleRate / this.targetSampleRate;
  
  // For wake word: inputSampleRate = 16000, targetSampleRate = 16000
  // resampleRatio = 1.0 (no resampling needed)
  
  // Add validation
  if (this.resampleRatio < 0.5 || this.resampleRatio > 3.0) {
    console.warn(`[AudioWorklet] Unusual resample ratio: ${this.resampleRatio}`);
  }
}
```

**Note:** The `sampleRate` global in AudioWorklet should match the AudioContext sample rate. For wake word pipeline, this should be 16000, so resampleRatio should be 1.0 (no resampling).

---

## 📊 Summary

### ✅ What's Correct

1. AudioContext created at 16kHz ✅
2. AudioWorklet configured with targetSampleRate: 16000 ✅
3. Format conversion: Float32 → Int16 ✅
4. Output format: Int16Array (ArrayBuffer) ✅
5. IPC handler converts correctly ✅
6. Porcupine service processes 512-sample frames ✅
7. Frame accumulation handles partial frames ✅

### ⚠️ What Needs Verification

1. **Resampling logic:** Verify `sampleRate` global is 16000 in wake word AudioWorklet context
2. **If not:** Fix resampling calculation to use actual AudioContext sample rate

### 🎯 Conclusion

**Overall Status:** ✅ MOSTLY CORRECT

The audio format pipeline is correctly configured. The only potential issue is the resampling logic, which may be unnecessary if the AudioContext is already at 16kHz (which it is).

**Recommendation:**
1. Run `audioFormatVerifier.runVerification()` in DevTools
2. Check if resampling is actually happening (should be 1:1 ratio for wake word)
3. If resampling ratio is incorrect, fix the processor to use actual AudioContext sample rate

---

## 🧪 Testing

Use the verification tool:

```javascript
// In Electron DevTools console
audioFormatVerifier.runVerification()
```

This will verify:
- AudioContext sample rate
- AudioWorklet configuration
- Format conversions
- IPC handler format
- Porcupine service format
- Frame accumulation

---

**Status:** ✅ Audio format is correct, but resampling logic needs verification

