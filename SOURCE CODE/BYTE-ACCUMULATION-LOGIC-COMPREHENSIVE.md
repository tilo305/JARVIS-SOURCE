# Byte Accumulation Logic - Comprehensive Technical Details

## Overview

The byte accumulation logic is a **CRITICAL** algorithm required to handle non-aligned binary audio chunks from TTS services (specifically Cartesia TTS). This document provides comprehensive details about the implementation, rationale, and usage.

---

## Problem Statement

### The Core Issue

**Float32 audio format requires 4 bytes per sample**, but TTS services may send chunks of **arbitrary sizes** that are not multiples of 4 bytes.

**Example Problem:**
- Cartesia TTS sends a chunk of **1027 bytes**
- 1027 ÷ 4 = **256.75 samples**
- This means: **256 complete samples** (1024 bytes) + **3 leftover bytes**
- Converting misaligned bytes to Float32Array produces **corrupted audio** (NaN, Infinity, out-of-range values)

### Why This Happens

1. **Network packetization**: Audio streams are split into arbitrary-sized packets
2. **WebSocket framing**: Binary messages may not align to sample boundaries
3. **Service implementation**: TTS services don't guarantee 4-byte alignment
4. **Common chunk sizes**: 134 bytes, 181 bytes, 1027 bytes, etc. (all non-aligned)

### Consequences of NOT Using Byte Accumulation

- ❌ **Data Loss**: Truncating non-aligned chunks loses audio data
- ❌ **Corrupted Audio**: Misaligned Float32Array conversion produces invalid samples
- ❌ **Audio Artifacts**: Clicks, pops, distortion, silence
- ❌ **Out-of-Range Values**: Samples outside [-1.0, 1.0] range
- ❌ **NaN/Infinity**: Invalid floating-point values

---

## Solution: Byte Accumulation Algorithm

### Core Concept

**Accumulate leftover bytes from each chunk and combine them with the next chunk** to ensure we only process complete 4-byte samples.

### Algorithm Steps

#### **STEP 1: Initialize Accumulator**

```javascript
// Initialize empty accumulator (Uint8Array)
this.byteAccumulator = new Uint8Array(0);
```

**Location**: Constructor or initialization method  
**Purpose**: Store partial bytes that don't form complete samples

---

#### **STEP 2: Combine New Chunk with Accumulator**

```javascript
// Convert incoming data to Uint8Array
const newChunk = new Uint8Array(data);

// Create combined buffer: [accumulator bytes] + [new chunk bytes]
const combined = new Uint8Array(this.byteAccumulator.length + newChunk.length);
combined.set(this.byteAccumulator, 0);                              // Copy accumulator at start
combined.set(newChunk, this.byteAccumulator.length);                 // Append new chunk
```

**Purpose**: Merge leftover bytes from previous chunk with new incoming bytes

**Example:**
- Accumulator: `[0xAB, 0xCD]` (2 bytes from previous chunk)
- New chunk: `[0xEF, 0x12, 0x34, 0x56, 0x78]` (5 bytes)
- Combined: `[0xAB, 0xCD, 0xEF, 0x12, 0x34, 0x56, 0x78]` (7 bytes total)

---

#### **STEP 3: Calculate Complete vs. Remainder Bytes**

```javascript
const totalBytes = combined.length;
const remainderBytes = totalBytes % 4;                    // Bytes that don't form complete samples
const completeSampleBytes = totalBytes - remainderBytes;   // Bytes that form complete samples
```

**Purpose**: Determine how many bytes can be safely converted to Float32Array

**Example:**
- Combined: 7 bytes
- `remainderBytes = 7 % 4 = 3`
- `completeSampleBytes = 7 - 3 = 4`
- Result: 4 bytes = 1 complete sample, 3 bytes leftover

---

#### **STEP 4: Extract Complete Samples Only**

```javascript
if (completeSampleBytes > 0) {
  // Create aligned ArrayBuffer (CRITICAL: ensures byteOffset = 0)
  const samplesBuffer = new ArrayBuffer(completeSampleBytes);
  new Uint8Array(samplesBuffer).set(combined.slice(0, completeSampleBytes));
  
  // Convert to Float32Array (now properly aligned)
  const audioSamples = new Float32Array(samplesBuffer);
  
  // Process audioSamples...
}
```

**Critical Requirements:**
- ✅ **MUST use `new ArrayBuffer()`** to ensure byteOffset = 0 (aligned)
- ✅ **MUST only process multiples of 4 bytes**
- ❌ **DO NOT** create Float32Array from Buffer slices (may preserve unaligned byteOffset)

**Why ArrayBuffer is Required:**
- Float32Array requires **BOTH** length AND byteOffset to be multiples of 4
- `new ArrayBuffer()` guarantees byteOffset = 0 (aligned)
- Buffer slices may preserve unaligned byteOffset from original buffer

---

#### **STEP 5: Validate and Clamp Samples**

```javascript
validateAndClampSamples(audioSamples) {
  const validated = new Float32Array(audioSamples.length);
  let corruptedCount = 0;
  
  for (let i = 0; i < audioSamples.length; i++) {
    let sample = audioSamples[i];
    
    // Check for NaN or Infinity
    if (!isFinite(sample)) {
      sample = 0;
      corruptedCount++;
    }
    // Clamp to valid audio range [-1.0, 1.0]
    else if (sample < -1.0 || sample > 1.0) {
      sample = Math.max(-1.0, Math.min(1.0, sample));
      corruptedCount++;
    }
    
    validated[i] = sample;
  }
  
  if (corruptedCount > 0) {
    console.warn(`⚠️ Fixed ${corruptedCount}/${audioSamples.length} corrupted samples`);
  }
  
  return validated;
}
```

**Purpose**: Detect and fix any corruption from misaligned conversion (shouldn't happen with proper accumulation, but safety check)

---

#### **STEP 6: Save Leftover Bytes**

```javascript
// Save remainder for next chunk
if (remainderBytes > 0) {
  this.byteAccumulator = combined.slice(completeSampleBytes);
} else {
  this.byteAccumulator = new Uint8Array(0);  // Clear if no remainder
}
```

**Purpose**: Preserve partial bytes that will combine with the next chunk

**Example:**
- Combined: 7 bytes
- Complete: 4 bytes (1 sample)
- Leftover: 3 bytes → saved to accumulator for next chunk

---

## Complete Implementation Example

### Full Method: `handleBinaryAudioChunk()`

```javascript
/**
 * Handle binary audio chunk (raw PCM_F32LE)
 * CRITICAL: Chunks may be arbitrary sizes (NOT 4-byte aligned)
 */
handleBinaryAudioChunk(data) {
  try {
    this.stats.audioChunksReceived++;
    
    // Convert Buffer to Uint8Array
    const newChunk = new Uint8Array(data);
    this.stats.bytesReceived += newChunk.length;
    
    // ===== BYTE ACCUMULATION (CRITICAL) =====
    // Combine new chunk with leftover bytes from previous chunks
    const combined = new Uint8Array(this.byteAccumulator.length + newChunk.length);
    combined.set(this.byteAccumulator, 0);
    combined.set(newChunk, this.byteAccumulator.length);
    
    // Calculate how many complete 4-byte samples we have
    const totalBytes = combined.length;
    const remainderBytes = totalBytes % 4;
    const completeSampleBytes = totalBytes - remainderBytes;
    
    if (completeSampleBytes > 0) {
      // Extract complete samples only
      const samplesBuffer = new ArrayBuffer(completeSampleBytes);
      new Uint8Array(samplesBuffer).set(combined.slice(0, completeSampleBytes));
      
      // Convert to Float32Array (aligned buffer guaranteed)
      const audioSamples = new Float32Array(samplesBuffer);
      
      // Validate samples (should be in [-1.0, 1.0] range)
      const validatedSamples = this.validateAndClampSamples(audioSamples);
      
      this.stats.samplesGenerated += validatedSamples.length;
      
      // Emit validated audio chunk
      this.emit('audio-chunk', {
        samples: validatedSamples,
        sampleRate: this.config.outputFormat.sample_rate,
        encoding: this.config.outputFormat.encoding,
        contextId: contextId,
      });
    }
    
    // Save leftover bytes for next chunk
    if (remainderBytes > 0) {
      this.byteAccumulator = combined.slice(completeSampleBytes);
    } else {
      this.byteAccumulator = new Uint8Array(0);
    }
    
  } catch (error) {
    console.error('❌ TTS: Failed to process binary audio chunk:', error.message);
    this.stats.errors++;
    this.emit('error', error);
  }
}
```

---

## Real-World Example Walkthrough

### Scenario: Three Non-Aligned Chunks

**Chunk 1**: 134 bytes (33.5 samples)
- Accumulator: `[]` (0 bytes)
- Combined: 134 bytes
- Complete: 132 bytes (33 samples)
- Leftover: 2 bytes → saved to accumulator

**Chunk 2**: 181 bytes (45.25 samples)
- Accumulator: `[0x??, 0x??]` (2 bytes from Chunk 1)
- Combined: 2 + 181 = 183 bytes
- Complete: 180 bytes (45 samples)
- Leftover: 3 bytes → saved to accumulator

**Chunk 3**: 100 bytes (25 samples)
- Accumulator: `[0x??, 0x??, 0x??]` (3 bytes from Chunk 2)
- Combined: 3 + 100 = 103 bytes
- Complete: 100 bytes (25 samples)
- Leftover: 3 bytes → saved to accumulator

**Total Results:**
- Input: 134 + 181 + 100 = **415 bytes**
- Processed: 132 + 180 + 100 = **412 bytes** (103 samples)
- Leftover: **3 bytes** (will combine with next chunk)
- **No data loss!**

---

## Implementation Locations

### Primary Implementation

**File**: `src/services/cartesia/tts-websocket.js`

**Methods:**
1. `handleBinaryAudioChunk()` - Lines 314-378
2. `handleBase64AudioChunk()` - Lines 385-452
3. Constructor - Line 57: `this.byteAccumulator = new Uint8Array(0);`
4. Cleanup - Line 712: `this.byteAccumulator = new Uint8Array(0);`

### Documentation References

1. **`AUDIOWORKLET/aUdIo PrOcEsSiNg.md`** (Lines 4304-4359)
   - Detailed algorithm explanation with step-by-step comments
   - `handleBinaryAudio()` method with comprehensive documentation

2. **`CARTESIA/cArTeSiA rEqUiReMeNtS.md`** (Lines 450-503)
   - Critical implementation notes
   - Required implementation pattern
   - Float32Array alignment requirements

3. **`AuDiO aNd SeRvIcEs PiPeLiNe.md`** (Lines 331-356)
   - Byte accumulation pattern explanation
   - Code example with comments

### Test Implementations

1. **`debug/CARTESIA-DEBUG/binary-pcm-validator.js`** (Lines 256-341)
   - `test5_byte_accumulation()` - Comprehensive test with 3 non-aligned chunks
   - Validates correct sample extraction

2. **`debug/CARTESIA-DEBUG/tts-audio-playback-live-debugger.js`** (Lines 373-449)
   - `test4_byte_accumulation()` - Real-world chunk processing test
   - Statistics and validation

---

## Critical Requirements & Best Practices

### ✅ DO's

1. **Always initialize accumulator** as `new Uint8Array(0)` in constructor
2. **Always combine** accumulator with new chunk before processing
3. **Always use `new ArrayBuffer()`** for aligned buffer creation
4. **Always validate samples** after Float32Array conversion
5. **Always save remainder** bytes to accumulator
6. **Clear accumulator** on context completion/cancellation
7. **Track statistics** (bytes received, samples generated, remainder bytes)

### ❌ DON'Ts

1. **Don't truncate** non-aligned chunks (loses data)
2. **Don't create Float32Array** from Buffer slices directly
3. **Don't process** partial samples (must be multiples of 4 bytes)
4. **Don't skip validation** (corruption detection)
5. **Don't forget to clear** accumulator on context changes
6. **Don't assume** chunks are 4-byte aligned

---

## Context Management

### Clearing Accumulator

The accumulator should be cleared in these scenarios:

1. **Context Completion** (`done` message):
   ```javascript
   if (contextId === this.currentContextId) {
     this.byteAccumulator = new Uint8Array(0);
   }
   ```

2. **Context Cancellation**:
   ```javascript
   if (contextId === this.currentContextId) {
     this.byteAccumulator = new Uint8Array(0);
     this.currentContextId = null;
   }
   ```

3. **Connection Cleanup**:
   ```javascript
   cleanup() {
     this.byteAccumulator = new Uint8Array(0);
     // ... other cleanup
   }
   ```

**Why Clear?**
- Prevents leftover bytes from one context mixing with next context
- Ensures clean state for new audio streams
- Prevents memory accumulation over time

---

## Performance Considerations

### Memory Usage

- **Accumulator size**: Typically 0-3 bytes (minimal)
- **Combined buffer**: Temporary, created per chunk (garbage collected)
- **Samples buffer**: Temporary, created per chunk (garbage collected)

**Optimization**: The algorithm is already memory-efficient with minimal overhead.

### CPU Usage

- **Array operations**: O(n) where n = chunk size
- **Modulo operation**: O(1)
- **Float32Array conversion**: O(n/4) where n = complete sample bytes
- **Validation**: O(m) where m = number of samples

**Performance**: Negligible impact, operations are fast and efficient.

---

## Error Handling

### Common Errors & Solutions

1. **Misaligned Float32Array Conversion**
   - **Symptom**: NaN, Infinity, out-of-range values
   - **Solution**: Use `new ArrayBuffer()` for aligned buffer

2. **Data Loss**
   - **Symptom**: Missing audio, silence, gaps
   - **Solution**: Always accumulate and save remainder bytes

3. **Memory Leak**
   - **Symptom**: Accumulator grows indefinitely
   - **Solution**: Clear accumulator on context completion/cancellation

4. **Corrupted Audio**
   - **Symptom**: Clicks, pops, distortion
   - **Solution**: Validate and clamp samples after conversion

---

## Testing & Validation

### Test Cases

1. **Non-Aligned Chunks** (134, 181, 100 bytes)
   - Validates correct sample extraction
   - Verifies no data loss

2. **Aligned Chunks** (128, 256, 512 bytes)
   - Validates accumulator remains empty
   - Verifies correct processing

3. **Mixed Chunks** (aligned + non-aligned)
   - Validates accumulator behavior
   - Verifies correct sample count

4. **Single Byte Chunks** (edge case)
   - Validates accumulator accumulation
   - Verifies no premature processing

### Validation Metrics

- **Sample Count**: `totalSamples === Math.floor(totalBytes / 4)`
- **Remainder Bytes**: `0 <= remainderBytes < 4`
- **No Corruption**: All samples in [-1.0, 1.0] range
- **No Data Loss**: `processedBytes + remainderBytes === totalBytes`

---

## Statistics Tracking

### Recommended Metrics

```javascript
this.stats = {
  audioChunksReceived: 0,      // Number of chunks received
  bytesReceived: 0,             // Total bytes received
  samplesGenerated: 0,          // Total samples generated
  remainderBytes: 0,            // Current accumulator size
  // ... other stats
};
```

### Usage

- **Monitoring**: Track accumulator size to detect issues
- **Debugging**: Log remainder bytes to verify correct accumulation
- **Performance**: Track bytes processed vs. received

---

## Related Algorithms

### Base64 Decoding + Byte Accumulation

When audio is Base64-encoded in JSON messages:

```javascript
handleBase64AudioChunk(message) {
  // Decode Base64 to binary
  const base64Data = message.data;
  const binaryString = Buffer.from(base64Data, 'base64');
  const newChunk = new Uint8Array(binaryString);
  
  // Then use same byte accumulation logic
  // ... (same as handleBinaryAudioChunk)
}
```

**Difference**: Only the decoding step differs; accumulation logic is identical.

---

## Float32Array Alignment Requirements

### Technical Details

**Float32Array Requirements:**
- **Length**: Must be multiple of 4 bytes (1 sample = 4 bytes)
- **Byte Offset**: Must be multiple of 4 bytes (alignment requirement)

**Why Alignment Matters:**
- Modern CPUs require aligned memory access for performance
- Misaligned access can cause:
  - Performance degradation
  - Incorrect data interpretation
  - Platform-specific crashes

**How `new ArrayBuffer()` Ensures Alignment:**
- Creates new buffer with byteOffset = 0 (always aligned)
- Guarantees proper memory alignment
- Prevents misaligned Float32Array creation

**Alternative (WRONG) Approach:**
```javascript
// ❌ WRONG: May preserve unaligned byteOffset
const samples = new Float32Array(buffer.slice(offset, offset + length));
```

**Correct Approach:**
```javascript
// ✅ CORRECT: Creates aligned buffer
const samplesBuffer = new ArrayBuffer(length);
new Uint8Array(samplesBuffer).set(buffer.slice(offset, offset + length));
const samples = new Float32Array(samplesBuffer);
```

---

## Summary

The byte accumulation logic is a **critical algorithm** that:

1. **Prevents data loss** by accumulating partial bytes
2. **Ensures proper alignment** for Float32Array conversion
3. **Validates audio samples** to detect corruption
4. **Maintains context** by clearing accumulator appropriately
5. **Tracks statistics** for monitoring and debugging

**Key Takeaway**: Never assume binary audio chunks are 4-byte aligned. Always use byte accumulation to handle arbitrary-sized chunks correctly.

---

## References

- **Primary Implementation**: `src/services/cartesia/tts-websocket.js`
- **Documentation**: `AUDIOWORKLET/aUdIo PrOcEsSiNg.md`
- **Requirements**: `CARTESIA/cArTeSiA rEqUiReMeNtS.md`
- **Tests**: `debug/CARTESIA-DEBUG/binary-pcm-validator.js`

---

*Last Updated: 2025-01-XX*  
*Version: 1.0.0*
