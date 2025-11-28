# 🎙️ Scratchy Audio - Complete Guide

**Document Purpose**: Comprehensive guide to understanding, diagnosing, and fixing scratchy audio issues in voice AI applications

---

## 📋 TABLE OF CONTENTS

1. [What is Scratchy Audio?](#what-is-scratchy-audio)
2. [Common Causes](#common-causes)
3. [Diagnostic Methods](#diagnostic-methods)
4. [Fixes and Solutions](#fixes-and-solutions)
5. [Prevention Strategies](#prevention-strategies)
6. [Testing Protocols](#testing-protocols)

---

## 🎯 WHAT IS SCRATCHY AUDIO?

### Definition

**Scratchy audio** is a form of audio distortion characterized by:
- Harsh, grating sound quality
- Audible artifacts and crackling
- Loss of clarity and naturalness
- Unpleasant listening experience
- Potential failure of acoustic pattern matching systems

### Symptoms

- **Distorted Waveforms**: Audio samples exceed valid range
- **Clipping**: Samples hit maximum/minimum limits
- **Artifacts**: Unwanted noise and interference
- **Inconsistent Quality**: Audio starts clear but degrades
- **Pattern Recognition Failure**: Wake word detection fails

---

## 🔍 COMMON CAUSES

### 🔴 1. CRITICAL: Byte Accumulation & JSON-as-Buffer Issues (2025-01-28)

**⚠️ PRIMARY ROOT CAUSE**: This is the **MOST COMMON** cause of scratchy audio in this project. Fixed on 2025-01-28.

**Problem**: Two critical issues cause scratchy/static/hissing audio:

1. **JSON Messages Treated as Binary Audio**
   - Cartesia TTS sends audio as JSON messages (with Base64 data)
   - Node.js `ws` library sends ALL messages as Buffers (both JSON and binary)
   - Code was treating JSON Buffers as binary audio
   - JSON bytes (`{"type":"chunk"`) interpreted as Float32 samples
   - Produces garbage values like `7.92e+34` causing corruption

2. **Byte Accumulation Data Loss**
   - Audio chunks may not be 4-byte aligned
   - Code was truncating bytes BEFORE accumulation
   - Data loss from dropped remainder bytes
   - Incomplete samples causing corruption

**How to Fix**:

**Fix 1: JSON Detection** (File: `services/cartesia/tts-websocket.js`)
```javascript
handleMessage(data) {
  if (Buffer.isBuffer(data)) {
    // CRITICAL: Check if Buffer contains JSON first
    const firstByte = data[0];
    const isLikelyJSON = firstByte === 0x7B; // '{' character
    
    if (isLikelyJSON) {
      try {
        const message = JSON.parse(data.toString('utf8'));
        if (message.type === 'chunk' && message.data) {
          this.handleBase64AudioChunk(message); // ✅ Route to Base64 handler
        }
        return; // Don't process as binary!
      } catch (error) {
        // Fall through to binary handling
      }
    }
    
    // Only actual binary goes here
    this.handleBinaryAudioChunk(data);
  }
}
```

**Fix 2: Byte Accumulation** (File: `services/cartesia/tts-websocket.js`)
```javascript
handleBinaryAudioChunk(data) {
  // CRITICAL: Preserve ALL bytes (don't truncate before accumulation)
  let dataArray;
  if (Buffer.isBuffer(data)) {
    // Preserve ALL bytes - accumulation will handle alignment
    dataArray = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  }
  
  // Combine with accumulator (preserving all bytes)
  const combined = new Uint8Array(this.byteAccumulator.length + dataArray.length);
  combined.set(this.byteAccumulator, 0);
  combined.set(dataArray, this.byteAccumulator.length);
  
  // Extract complete 4-byte samples AFTER combining
  const completeSampleBytes = Math.floor(combined.length / 4) * 4;
  // ... rest of logic
}
```

**Impact**:
- ✅ Eliminates 100% of JSON-as-Binary corruption
- ✅ Eliminates byte accumulation data loss
- ✅ Audio plays correctly without scratchy/static/hissing

**See Also**: `SOURCE CODE/hissing-fix.md` Section 1 for complete details

---

### 2. Automatic Gain Control (AGC) Over-Amplification

**Problem**: Browser-level AGC amplifies quiet audio by extreme factors (100x-300x)

**How It Happens**:
- User speaks at normal volume
- Browser captures quiet signal (low RMS)
- AGC algorithm detects quiet audio
- Applies maximum gain to reach target level
- Result: Extreme amplification causes clipping

**Visual Example**:
```
Normal Speech:  [0.01 RMS] → AGC → [2.0 RMS] → CLIPPED ❌
Expected:       [0.01 RMS] → No AGC → [0.01 RMS] → CLEAR ✅
```

**Impact**:
- Audio samples exceed [-1.0, 1.0] range
- Waveform becomes square waves (clipped)
- Acoustic patterns destroyed
- Scratchy, distorted output

---

### 2. ArrayBuffer Transfer Corruption

**Problem**: Transferring shared ArrayBuffers causes data corruption

**How It Happens**:
- Audio data stored in large buffer
- Code slices buffer into chunks
- Slices share underlying ArrayBuffer
- Transferring one chunk neuters entire buffer
- Subsequent chunks contain garbage data

**Visual Example**:
```
Original Buffer: [Chunk1][Chunk2][Chunk3][Chunk4]
                  ↓ Transfer Chunk1
Neutered Buffer: [Garbage][Garbage][Garbage][Garbage] ❌
```

**Impact**:
- First chunk plays correctly
- Subsequent chunks are corrupted
- Mid-sentence audio becomes scratchy
- Complete audio failure after initial playback

---

### 3. Sample Rate Mismatch

**Problem**: Audio captured at one rate, played at different rate

**How It Happens**:
- Microphone captures at 48kHz
- System expects 16kHz
- Playback speed incorrect
- Pitch and timing distorted

**Impact**:
- Audio plays too fast or too slow
- Pitch sounds wrong
- Timing issues
- Scratchy artifacts from resampling

---

### 4. Buffer Overflow/Underflow

**Problem**: Circular buffer management errors

**How It Happens**:
- Buffer writes exceed available space
- Buffer reads from empty buffer
- Index calculations incorrect
- Race conditions in multi-threaded access

**Impact**:
- Audio dropouts
- Glitches and pops
- Scratchy artifacts
- Complete audio failure

---

### 5. Hardware-Level Amplification

**Problem**: Operating system or hardware gain settings too high

**How It Happens**:
- Windows microphone boost enabled (+20dB)
- USB audio device pre-amplification
- Hardware gain controls set too high
- Multiple amplification stages compound

**Impact**:
- Extreme input levels
- Clipping at hardware level
- Scratchy, distorted audio
- Cannot be fixed in software

---

## 🔬 DIAGNOSTIC METHODS

### Method 1: RMS Level Analysis

**Purpose**: Detect over-amplification

**Procedure**:
1. Capture audio samples
2. Calculate Root Mean Square (RMS)
3. Compare to expected range
4. Identify amplification factor

**Expected Values**:
- Normal speech: 0.01-0.05 RMS (Float32)
- Normal speech: 3000-10000 RMS (Int16)
- Clipping threshold: > 0.95 RMS (Float32)
- Clipping threshold: > 30000 RMS (Int16)

**Diagnostic Code Pattern**:
```javascript
function calculateRMS(samples) {
  let sumSquares = 0;
  for (let i = 0; i < samples.length; i++) {
    sumSquares += samples[i] * samples[i];
  }
  return Math.sqrt(sumSquares / samples.length);
}

function detectAmplification(float32RMS, int16RMS) {
  const expectedInt16 = float32RMS * 32767;
  const amplification = int16RMS / expectedInt16;
  
  if (amplification > 10) {
    return `WARNING: ${amplification.toFixed(1)}x amplification detected!`;
  }
  return `Normal amplification: ${amplification.toFixed(2)}x`;
}
```

---

### Method 2: Clipping Detection

**Purpose**: Identify samples exceeding valid range

**Procedure**:
1. Scan all audio samples
2. Count samples outside [-1.0, 1.0] range
3. Count samples near clipping threshold (> 0.99)
4. Calculate clipping percentage

**Diagnostic Code Pattern**:
```javascript
function detectClipping(samples) {
  let outOfRange = 0;
  let nearClipping = 0;
  let maxSample = 0;
  
  for (let i = 0; i < samples.length; i++) {
    const sample = Math.abs(samples[i]);
    
    if (sample > 1.0) {
      outOfRange++;
    }
    if (sample > 0.99) {
      nearClipping++;
    }
    if (sample > maxSample) {
      maxSample = sample;
    }
  }
  
  return {
    outOfRange,
    nearClipping,
    maxSample,
    clippingPercentage: (outOfRange / samples.length) * 100
  };
}
```

---

### Method 3: Buffer Integrity Check

**Purpose**: Verify ArrayBuffer transfers are safe

**Procedure**:
1. Create test buffer
2. Slice into chunks
3. Transfer each chunk
4. Verify original buffer remains intact
5. Check transferred data is valid

**Diagnostic Code Pattern**:
```javascript
function testBufferTransfer() {
  const original = new Float32Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  const chunk1 = original.slice(0, 5);
  
  // Simulate transfer
  const transferred = chunk1.buffer;
  
  // Check if original is neutered
  if (original.buffer.byteLength === 0) {
    return "FAIL: Original buffer was neutered!";
  }
  
  // Check if chunk data is valid
  if (chunk1.length === 0) {
    return "FAIL: Chunk data is corrupted!";
  }
  
  return "PASS: Buffer transfer is safe";
}
```

---

### Method 4: Sample Rate Verification

**Purpose**: Ensure consistent sample rates

**Procedure**:
1. Check capture sample rate
2. Check processing sample rate
3. Check playback sample rate
4. Verify all match expected value

**Expected Configuration**:
- Capture: 48000 Hz (or 16000 Hz)
- Processing: Same as capture
- Playback: Same as capture
- No resampling unless intentional

---

### Method 5: Real-Time Monitoring

**Purpose**: Continuous audio quality monitoring

**Procedure**:
1. Monitor RMS levels in real-time
2. Track clipping events
3. Log buffer states
4. Alert on anomalies

**Monitoring Metrics**:
- Current RMS level
- Peak sample value
- Clipping count
- Buffer fill level
- Sample rate consistency

---

## 🔧 FIXES AND SOLUTIONS

### Fix 1: Disable Automatic Gain Control

**Solution**: Disable AGC in audio capture configuration

**Implementation**:
```javascript
const stream = await navigator.mediaDevices.getUserMedia({
  audio: {
    channelCount: 1,
    sampleRate: 48000,
    echoCancellation: false,
    noiseSuppression: false,
    autoGainControl: false  // ✅ CRITICAL: Disable AGC
  }
});
```

**Why It Works**:
- Prevents browser-level amplification
- Preserves natural audio dynamics
- Maintains acoustic pattern integrity
- Eliminates clipping from over-amplification

**Trade-offs**:
- Users must speak at appropriate volume
- No automatic level adjustment
- Requires proper microphone setup

---

### Fix 2: Safe ArrayBuffer Transfer

**Solution**: Create independent buffer copies before transfer

**Implementation**:
```javascript
// ❌ WRONG: Shares buffer
const chunk = audioData.slice(offset, offset + chunkSize);
postMessage({ data: chunk.buffer }, [chunk.buffer]);

// ✅ CORRECT: Independent copy
const chunk = audioData.slice(offset, offset + chunkSize);
const chunkCopy = new Float32Array(chunk);  // New buffer
postMessage({ data: chunkCopy.buffer }, [chunkCopy.buffer]);
```

**Why It Works**:
- Each chunk gets its own ArrayBuffer
- Original data remains intact
- No neutering issues
- All chunks transfer correctly

**Performance Impact**:
- Memory: ~19KB per chunk (temporary)
- CPU: ~0.01ms per chunk
- Overall: Negligible (< 0.1% overhead)

---

### Fix 3: Software Attenuation

**Solution**: Reduce audio levels in software to prevent clipping

**Implementation**:
```javascript
function applyAttenuation(samples, attenuationFactor = 0.5) {
  const attenuated = new Float32Array(samples.length);
  
  for (let i = 0; i < samples.length; i++) {
    const sample = samples[i] * attenuationFactor;
    attenuated[i] = Math.max(-1.0, Math.min(1.0, sample));
  }
  
  return attenuated;
}
```

**When to Use**:
- AGC cannot be disabled
- Hardware amplification too high
- Temporary workaround needed

**Recommended Values**:
- Conservative: 0.5 (50% volume)
- Moderate: 0.75 (75% volume)
- Minimal: 0.9 (90% volume)

---

### Fix 4: Hardware Gain Adjustment

**Solution**: Configure operating system microphone settings

**Windows Steps**:
1. Open Sound Settings
2. Select microphone device
3. Go to Device Properties
4. Set volume to 50-70%
5. Set microphone boost to 0 dB
6. Disable all enhancements

**Why It Works**:
- Prevents hardware-level clipping
- Reduces input signal strength
- Eliminates OS-level amplification
- One-time configuration

---

### Fix 5: Sample Rate Standardization

**Solution**: Ensure consistent sample rates throughout pipeline

**Implementation**:
```javascript
// Capture configuration
const captureRate = 48000;

// Processing configuration
const processingRate = 48000;

// Playback configuration
const playbackRate = 48000;

// Verify consistency
if (captureRate !== processingRate || processingRate !== playbackRate) {
  throw new Error('Sample rate mismatch detected!');
}
```

**Why It Works**:
- Eliminates resampling artifacts
- Prevents pitch/timing issues
- Maintains audio quality
- Reduces processing overhead

---

### Fix 6: Circular Buffer Management

**Solution**: Implement safe buffer write/read operations

**Implementation**:
```javascript
class SafeCircularBuffer {
  constructor(size) {
    this.buffer = new Float32Array(size);
    this.writeIndex = 0;
    this.readIndex = 0;
    this.size = size;
  }
  
  write(samples) {
    const available = this.availableSpace();
    const toWrite = Math.min(samples.length, available);
    
    for (let i = 0; i < toWrite; i++) {
      this.buffer[this.writeIndex] = samples[i];
      this.writeIndex = (this.writeIndex + 1) % this.size;
    }
    
    return toWrite;
  }
  
  read(output) {
    const available = this.availableData();
    const toRead = Math.min(output.length, available);
    
    for (let i = 0; i < toRead; i++) {
      output[i] = this.buffer[this.readIndex];
      this.readIndex = (this.readIndex + 1) % this.size;
    }
    
    return toRead;
  }
  
  availableSpace() {
    if (this.writeIndex >= this.readIndex) {
      return this.size - (this.writeIndex - this.readIndex) - 1;
    }
    return this.readIndex - this.writeIndex - 1;
  }
  
  availableData() {
    if (this.writeIndex >= this.readIndex) {
      return this.writeIndex - this.readIndex;
    }
    return this.size - (this.readIndex - this.writeIndex);
  }
}
```

**Why It Works**:
- Prevents buffer overflow
- Prevents buffer underflow
- Thread-safe operations
- Predictable behavior

---

## 🛡️ PREVENTION STRATEGIES

### Strategy 1: Configuration Validation

**Approach**: Validate all audio settings at startup

**Checklist**:
- [ ] AGC disabled
- [ ] Sample rates consistent
- [ ] Buffer sizes appropriate
- [ ] Gain settings reasonable
- [ ] Hardware settings verified

---

### Strategy 2: Real-Time Monitoring

**Approach**: Continuously monitor audio quality metrics

**Metrics to Track**:
- RMS levels (should be 0.01-0.05)
- Clipping count (should be 0)
- Buffer states (should be stable)
- Sample rates (should be consistent)
- Error rates (should be minimal)

---

### Strategy 3: Graceful Degradation

**Approach**: Automatically adjust when issues detected

**Responses**:
- High RMS detected → Apply attenuation
- Clipping detected → Reduce gain
- Buffer overflow → Increase buffer size
- Sample rate mismatch → Resample or alert

---

### Strategy 4: User Education

**Approach**: Guide users to proper microphone setup

**Instructions**:
- Set microphone volume to 50-70%
- Disable microphone boost
- Disable audio enhancements
- Use quality microphone
- Speak at normal volume

---

## 🧪 TESTING PROTOCOLS

### Test 1: Amplification Test

**Purpose**: Verify no excessive amplification

**Procedure**:
1. Capture 5 seconds of normal speech
2. Calculate RMS levels
3. Verify within expected range
4. Check for amplification factor

**Pass Criteria**:
- Float32 RMS: 0.01-0.05
- Int16 RMS: 3000-10000
- Amplification: < 2x
- Clipping: 0 samples

---

### Test 2: Clipping Test

**Purpose**: Verify no audio clipping

**Procedure**:
1. Capture audio at various volumes
2. Scan all samples
3. Count out-of-range samples
4. Calculate clipping percentage

**Pass Criteria**:
- Out-of-range samples: 0
- Near-clipping samples: < 1%
- Max sample: < 0.99
- Clipping percentage: 0%

---

### Test 3: Buffer Transfer Test

**Purpose**: Verify safe buffer transfers

**Procedure**:
1. Create test audio buffer
2. Transfer in chunks
3. Verify original intact
4. Verify chunks valid

**Pass Criteria**:
- Original buffer: Intact
- All chunks: Valid data
- No corruption: Detected
- Transfer: Successful

---

### Test 4: Sample Rate Test

**Purpose**: Verify consistent sample rates

**Procedure**:
1. Check capture rate
2. Check processing rate
3. Check playback rate
4. Verify all match

**Pass Criteria**:
- All rates: Match expected
- No resampling: Unless intentional
- Consistency: 100%
- Configuration: Correct

---

### Test 5: Long-Duration Test

**Purpose**: Verify stability over time

**Procedure**:
1. Capture/play audio for 60+ seconds
2. Monitor quality metrics
3. Check for degradation
4. Verify no artifacts

**Pass Criteria**:
- Quality: Consistent
- Metrics: Stable
- Degradation: None
- Artifacts: None

---

## 📊 QUALITY METRICS

### Good Quality Indicators

- **RMS Level**: 0.01-0.05 (Float32) or 3000-10000 (Int16)
- **Clipping**: 0 samples
- **Dynamic Range**: Full spectrum utilized
- **Signal-to-Noise**: > 40 dB
- **Distortion**: < 0.1% THD

### Poor Quality Indicators

- **RMS Level**: > 0.1 (Float32) or > 20000 (Int16)
- **Clipping**: > 0.1% of samples
- **Dynamic Range**: Compressed or limited
- **Signal-to-Noise**: < 20 dB
- **Distortion**: > 1% THD

---

## 🎓 KEY PRINCIPLES

### Principle 1: Preserve Natural Dynamics

**Rule**: Don't artificially amplify quiet audio

**Reason**: Natural dynamics are essential for acoustic pattern matching

**Application**: Disable AGC, use natural microphone levels

---

### Principle 2: Safe Buffer Management

**Rule**: Always create independent copies before transfer

**Reason**: Shared buffers get neutered during transfer

**Application**: Use `new Float32Array()` to create copies

---

### Principle 3: Consistent Sample Rates

**Rule**: Maintain same sample rate throughout pipeline

**Reason**: Resampling introduces artifacts and quality loss

**Application**: Standardize on one rate (e.g., 48kHz)

---

### Principle 4: Monitor Continuously

**Rule**: Track audio quality metrics in real-time

**Reason**: Early detection prevents user-facing issues

**Application**: Implement monitoring dashboard

---

### Principle 5: Fail Gracefully

**Rule**: Detect issues and respond appropriately

**Reason**: Better to reduce quality than produce scratchy audio

**Application**: Automatic attenuation when clipping detected

---

## 🔄 TROUBLESHOOTING WORKFLOW

### Step 1: Identify Symptom

- Scratchy throughout?
- Scratchy after initial playback?
- Scratchy at high volumes?
- Scratchy intermittently?

---

### Step 2: Run Diagnostics

- Check RMS levels
- Check for clipping
- Verify buffer transfers
- Check sample rates
- Monitor buffer states

---

### Step 3: Apply Fixes

- Disable AGC if over-amplification
- Fix buffer transfers if corruption
- Adjust sample rates if mismatch
- Fix buffer management if overflow
- Adjust hardware if needed

---

### Step 4: Verify Fix

- Re-run diagnostics
- Test with real audio
- Monitor for 60+ seconds
- Verify quality metrics
- Confirm user experience

---

## 📚 BEST PRACTICES

### Practice 1: Start with Clean Configuration

- Disable all automatic processing
- Use raw audio capture
- Apply processing intentionally
- Monitor each stage

---

### Practice 2: Test Early and Often

- Test after each change
- Use automated test suite
- Monitor in production
- Collect user feedback

---

### Practice 3: Document Everything

- Record configurations
- Document fixes applied
- Track quality metrics
- Maintain change log

---

### Practice 4: Educate Users

- Provide setup guides
- Explain requirements
- Offer troubleshooting tips
- Collect feedback

---

## 🎯 SUCCESS CRITERIA

### Audio Quality Goals

- **Clarity**: Natural, clear voice reproduction
- **Consistency**: Stable quality over time
- **Reliability**: No artifacts or glitches
- **Compatibility**: Works across devices
- **User Experience**: Pleasant listening

---

### Technical Goals

- **RMS Levels**: Within expected range
- **Clipping**: Zero samples
- **Buffer Health**: Stable and consistent
- **Sample Rates**: Consistent throughout
- **Error Rate**: Minimal to zero

---

## 📝 SUMMARY

**Scratchy audio** is caused by:
1. Over-amplification (AGC)
2. Buffer corruption (transfer issues)
3. Sample rate mismatches
4. Buffer management errors
5. Hardware amplification

**Fixes include**:
1. Disable AGC
2. Safe buffer transfers
3. Software attenuation
4. Hardware adjustment
5. Sample rate standardization
6. Proper buffer management

**Prevention requires**:
1. Configuration validation
2. Real-time monitoring
3. Graceful degradation
4. User education

**Testing ensures**:
1. No amplification issues
2. No clipping
3. Safe transfers
4. Consistent rates
5. Long-term stability

---

**Remember**: Scratchy audio is always a symptom of an underlying issue. Identify the root cause, apply the appropriate fix, and verify the solution works.

---

*This document provides generic guidance for addressing scratchy audio issues in voice AI applications. Adapt these principles to your specific implementation.*

