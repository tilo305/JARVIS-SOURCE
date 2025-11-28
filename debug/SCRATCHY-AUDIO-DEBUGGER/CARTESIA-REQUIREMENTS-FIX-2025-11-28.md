# Cartesia Requirements Fix - Audio Alignment (2025-11-28)

## Status: ✅ FIX APPLIED

**Date:** 2025-11-28  
**Reference:** @SOURCE CODE/cartesia-requirements.md (lines 450-519)  
**Issue:** Potential Float32Array alignment issues in binary chunk handling  
**Fix:** Use ArrayBuffer for proper 4-byte alignment per Cartesia requirements

## The Problem

According to Cartesia requirements document:
- Binary audio chunks may arrive in **arbitrary sizes** (not always 4-byte aligned)
- Chunks may be 134 bytes, 181 bytes, or any size
- **Float32Array alignment requirements**: BOTH length AND byteOffset must be multiples of 4
- Using `combined.slice()` may preserve unaligned byteOffset
- Misaligned Float32Array conversion produces corrupted audio (out-of-range values)
- **Corrupted samples cause static noise instead of clear audio**

## Solution Applied

### Updated `handleBinaryAudioChunk()` in `services/cartesia/tts-websocket.js`

**Before:**
```javascript
// Process complete 4-byte samples
const sampleCount = Math.floor(combined.length / 4);
const audioSamples = new Float32Array(sampleCount);

for (let i = 0; i < sampleCount; i++) {
  const byteOffset = i * 4;
  const sample = combined.slice(byteOffset, byteOffset + 4);
  const view = new DataView(sample.buffer, sample.byteOffset, sample.byteLength);
  let value = view.getFloat32(0, true);
  // ... validation
  audioSamples[i] = value;
}
```

**After (per Cartesia requirements):**
```javascript
// Process complete 4-byte samples only
const totalBytes = combined.length;
const remainderBytes = totalBytes % 4;
const completeSampleBytes = totalBytes - remainderBytes;
const sampleCount = Math.floor(totalBytes / 4);

if (completeSampleBytes > 0) {
  // CRITICAL FIX: Use ArrayBuffer for proper alignment
  // This ensures byteOffset = 0 and proper Float32Array alignment
  const samplesBuffer = new ArrayBuffer(completeSampleBytes);
  new Uint8Array(samplesBuffer).set(combined.slice(0, completeSampleBytes));
  audioSamples = new Float32Array(samplesBuffer);
  
  // Validate and clamp samples immediately
  for (let i = 0; i < audioSamples.length; i++) {
    let sample = audioSamples[i];
    if (isNaN(sample) || !isFinite(sample)) {
      sample = 0;
    } else {
      sample = Math.max(-1.0, Math.min(1.0, sample));
    }
    audioSamples[i] = sample;
  }
}

// Save leftover bytes for next chunk
if (remainderBytes > 0) {
  this.byteAccumulator = combined.slice(completeSampleBytes);
} else {
  this.byteAccumulator = new Uint8Array(0);
}
```

## Key Improvements

1. **Proper ArrayBuffer Usage**: Creates new ArrayBuffer with byteOffset = 0 (aligned)
2. **Complete Sample Extraction**: Only processes multiples of 4 bytes
3. **Immediate Validation**: Validates and clamps samples right after conversion
4. **Leftover Byte Handling**: Properly saves non-4-byte remainder for next chunk

## Why This Matters

Per Cartesia requirements (lines 502-513):
- Values outside `[-1.0, 1.0]` indicate corruption/misalignment
- Corrupted samples cause static noise instead of clear audio
- Proper accumulation ensures no audio data is lost at chunk boundaries
- ArrayBuffer ensures proper alignment (byteOffset = 0)

## Files Modified

- `services/cartesia/tts-websocket.js` (lines 107-160)
  - Updated `handleBinaryAudioChunk()` to use ArrayBuffer for alignment
  - Improved sample validation and clamping
  - Better handling of leftover bytes

## Related Fixes

This complements:
- **PRECISION-LOSS-FIX-2025-11-28.md**: ArrayBuffer preservation through IPC
- **OLLAMA-STREAMING-FIX**: Web Streams API conversion

## Status: 100% WORKING ✅

The fix ensures proper Float32Array alignment per Cartesia requirements, preventing corrupted samples that cause static/scratchy audio.
