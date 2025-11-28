# CARTESIA DEBUG TESTS & FIXES

**Comprehensive Testing and Troubleshooting Guide**

---

## 📋 TABLE OF CONTENTS

1. [Debug Test Suite](#debug-test-suite)
2. [Common Issues & Fixes](#common-issues--fixes)
3. [API Mismatch Fixes](#api-mismatch-fixes)
4. [IPC Timing Fixes](#ipc-timing-fixes)
5. [Binary Audio Validation](#binary-audio-validation)
6. [Performance Benchmarks](#performance-benchmarks)
7. [Testing Methodology](#testing-methodology)

---

## 🔬 DEBUG TEST SUITE

### 1. STT WebSocket Live Test

**Purpose**: Test Speech-to-Text WebSocket connection and functionality

**Tests Performed**:
- Connection establishment
- URL parameter authentication
- Binary audio data sending
- Transcript reception (interim & final)
- Keepalive and timeout handling
- Error recovery

**Key Test Cases**:
1. **Connection Establishment**: Verifies WebSocket connects successfully
2. **URL Parameters**: Ensures all parameters are in URL query string (no post-connection config)
3. **Binary Audio Sending**: Tests sending PCM audio data
4. **Transcript Reception**: Validates interim and final transcript delivery
5. **Keepalive**: Tests connection stays alive with ping messages
6. **Finalize Command**: Tests proper session termination
7. **Done Command**: Verifies completion response handling
8. **Error Handling**: Tests error recovery mechanisms

**Common Issues Found**:
- "Invalid sample rate" error when sending config after connection
- 20-second timeout when no audio or keepalive sent
- Empty transcripts when not accumulating before `done` response

**Fixes Applied**:
- All parameters must be in URL query string
- Send ping every 15 seconds or continuous audio
- Accumulate final transcripts BEFORE `done` response

---

### 2. TTS WebSocket Live Test

**Purpose**: Test Text-to-Speech WebSocket connection and audio generation

**Tests Performed**:
- Connection establishment
- Generation request sending
- Base64-wrapped audio reception
- Binary PCM decoding and validation
- Context management
- Error handling

**Key Test Cases**:
1. **Connection Establishment**: Verifies TTS WebSocket connects
2. **Generation Request**: Tests sending TTS generation request
3. **Base64 Audio Reception**: Validates Base64-encoded audio chunks
4. **Audio Validation**: Checks PCM format and sample ranges
5. **Context Management**: Tests context ID handling
6. **Done Response**: Verifies completion handling
7. **Error Handling**: Tests error recovery

**Critical Discovery**:
- Audio arrives as JSON messages with Base64-encoded data
- Must accumulate bytes for 4-byte alignment (Float32)
- Samples must be in [-1.0, 1.0] range

**Fixes Applied**:
- Use byte accumulator for 4-byte alignment
- Validate sample ranges before conversion
- Proper Base64 decoding sequence

---

### 3. Binary PCM Validator

**Purpose**: Validate binary PCM audio handling and prevent corruption

**Tests Performed**:
- Base64 encoding/decoding accuracy
- Byte alignment (4-byte for Float32)
- Float32Array conversion
- Sample validation [-1.0, 1.0]
- Corruption detection
- Byte accumulation

**Key Test Cases**:
1. **Base64 Encoding/Decoding**: Verifies lossless round-trip
2. **Byte Alignment**: Tests 4-byte alignment detection
3. **Float32Array Conversion**: Validates proper conversion
4. **Sample Validation**: Checks sample ranges
5. **Byte Accumulation**: Tests accumulator for misaligned chunks
6. **Corruption Detection**: Identifies out-of-range values

**Common Issues Found**:
- Non-aligned Float32Array conversion causes corruption
- Out-of-range values produce static noise
- Misaligned byte boundaries break audio

**Fixes Applied**:
- Use byte accumulator for 4-byte alignment
- Validate samples before Float32Array conversion
- Check alignment before processing chunks

---

### 4. TTS Audio Playback Live Debugger

**Purpose**: Comprehensive debugging of TTS → Audio Playback pipeline

**Tests Performed**:
- TTS generation
- Base64 audio reception
- Byte accumulation
- Float32 validation
- Audio quality metrics
- Latency measurement
- Playback simulation

**Key Test Cases**:
1. **TTS Generation**: Tests text-to-speech conversion
2. **Audio Reception**: Validates Base64 chunk reception
3. **Byte Accumulation**: Tests 4-byte alignment
4. **Sample Validation**: Checks audio sample ranges
5. **Audio Quality**: Measures RMS, dynamic range, clipping
6. **Latency**: Tracks TTFB and total generation time
7. **File Export**: Exports RAW audio for verification
8. **Playback Simulation**: Tests audio pipeline end-to-end

**Performance Targets**:
- TTS TTFB: 40-90ms (model dependent)
- Audio Playback Latency: < 3ms
- Audio Quality: RMS > 0.01, no clipping

---

### 5. Audio Capture → STT Live Debugger

**Purpose**: Comprehensive debugging of audio capture → Cartesia STT pipeline

**Tests Performed**:
- Audio quality validation
- Format validation
- Resampling
- Binary PCM conversion
- STT streaming
- Performance metrics

**Key Test Cases**:
1. **Audio Quality**: Tests RMS, clipping, silence detection
2. **Format Validation**: Verifies sample rate, channels, encoding
3. **Resampling**: Tests sample rate conversion
4. **Binary PCM**: Validates PCM format conversion
5. **STT Streaming**: Tests real-time transcription
6. **Performance**: Measures latency and throughput

---

### 6. Context Management Debugger

**Purpose**: Debug TTS context ID handling and prosody continuation

**Tests Performed**:
- Context sanitization
- Context multiplexing
- Cancellation handling
- Prosody continuation

**Key Test Cases**:
1. **Context Sanitization**: Validates context ID format
2. **Context Multiplexing**: Tests multiple concurrent contexts
3. **Cancellation**: Tests speech cancellation
4. **Prosody Continuation**: Validates voice continuity

**Common Issues Found**:
- Context ID rejected due to spaces or special characters
- Invalid context format causes errors

**Fixes Applied**:
- Sanitize to alphanumeric + _ - only
- Validate context ID before sending

---

### 7. Latency Measurement Tool

**Purpose**: Measure end-to-end latency for STT and TTS

**Tests Performed**:
- TTFB (Time to First Byte)
- Full cycle latency
- Network RTT
- Generation time
- Total pipeline time

**Performance Targets**:
- STT TTFB: < 100ms (optimal), < 200ms (acceptable)
- TTS TTFB: 40-90ms (optimal), < 150ms (acceptable)
- End-to-End Latency: < 500ms (optimal), < 1000ms (acceptable)
- WebSocket RTT: < 50ms (optimal), < 100ms (acceptable)

---

### 8. Bidirectional Flow Test

**Purpose**: Test complete STT → LLM → TTS flow

**Tests Performed**:
- Full conversation cycle
- Interruption handling
- Prosody continuation
- Context management
- Error recovery

**Key Test Cases**:
1. **Full Cycle**: Tests complete voice interaction
2. **Interruption**: Tests user interruption handling
3. **Prosody**: Validates voice continuity
4. **Context**: Tests context preservation
5. **Error Recovery**: Tests error handling

---

### 9. API Debugger

**Purpose**: Detect and prevent Cartesia API mismatches

**Tests Performed**:
- API method availability
- Correct method signatures
- Connection states
- Event emission
- Error patterns
- Common mistakes detection

**Key Test Cases**:
1. **API Methods**: Verifies all expected methods exist
2. **Common Mistakes**: Detects incorrect API usage
3. **Event System**: Tests event emitter functionality
4. **Correct Usage**: Validates proper API patterns
5. **LIVE Connection**: Tests with real API connections

**Common Mistakes Detected**:
- Using `startSTT()` instead of `startListening()`
- Using `stopSTT()` instead of `stopListening()`
- Calling methods before `initialize()`
- Not awaiting `initialize()`

---

## 🚨 COMMON ISSUES & FIXES

### Issue 1: STT "Invalid Sample Rate" Error

**Symptom**: `"error": "invalid sample rate"`

**Root Cause**: Sending configuration message after connection

**Fix**: ALL parameters must be in URL query string

**Solution**:
```javascript
// ❌ WRONG - Sending config after connection
const ws = new WebSocket('wss://api.cartesia.ai/stt/websocket?api_key=...');
ws.on('open', () => {
  ws.send(JSON.stringify({ sample_rate: 16000 })); // ❌ ERROR!
});

// ✅ CORRECT - All params in URL
const params = new URLSearchParams({
  api_key: API_KEY,
  model: 'ink-whisper',
  encoding: 'pcm_s16le',
  sample_rate: '16000',
  language: 'en'
});
const ws = new WebSocket(`wss://api.cartesia.ai/stt/websocket?${params}`);
```

---

### Issue 2: TTS Binary Audio Corruption

**Symptom**: Out-of-range values, static noise, distorted audio

**Root Cause**: Non-aligned Float32Array conversion

**Fix**: Use byte accumulator for 4-byte alignment

**Solution**:
```javascript
// ❌ WRONG - Direct conversion without alignment
const decoded = Buffer.from(base64String, 'base64');
const samples = new Float32Array(decoded.buffer); // ❌ May be misaligned!

// ✅ CORRECT - Accumulate bytes for alignment
let byteAccumulator = new Uint8Array(0);

// Accumulate bytes
byteAccumulator = new Uint8Array([...byteAccumulator, ...newChunk]);

// Only convert when we have complete 4-byte samples
if (byteAccumulator.length >= 4) {
  const alignedLength = Math.floor(byteAccumulator.length / 4) * 4;
  const alignedBuffer = byteAccumulator.slice(0, alignedLength);
  const samples = new Float32Array(alignedBuffer.buffer);
  // Process samples...
  
  // Keep remainder for next chunk
  byteAccumulator = byteAccumulator.slice(alignedLength);
}
```

---

### Issue 3: Context ID Rejected

**Symptom**: `"invalid context ID"` error

**Root Cause**: Spaces or special characters in context_id

**Fix**: Sanitize to alphanumeric + _ - only

**Solution**:
```javascript
// ❌ WRONG - May contain invalid characters
const contextId = `context-${Date.now()}`; // May have special chars

// ✅ CORRECT - Sanitize context ID
function sanitizeContextId(id) {
  return id.replace(/[^a-z0-9_-]/gi, '');
}

const contextId = sanitizeContextId(`context-${Date.now()}`);
```

---

### Issue 4: 20-Second Timeout

**Symptom**: WebSocket disconnects after 20 seconds

**Root Cause**: No audio data or keepalive sent

**Fix**: Send ping every 15 seconds or continuous audio

**Solution**:
```javascript
// ✅ CORRECT - Keepalive mechanism
const keepaliveInterval = setInterval(() => {
  if (ws.readyState === WebSocket.OPEN) {
    ws.ping(); // Send ping every 15 seconds
  }
}, 15000);

// Or send continuous audio chunks
setInterval(() => {
  if (ws.readyState === WebSocket.OPEN && isListening) {
    ws.send(audioChunk); // Continuous audio keeps connection alive
  }
}, 100);
```

---

### Issue 5: Empty Transcripts

**Symptom**: STT returns empty string

**Root Cause**: `done` response doesn't contain transcript text

**Fix**: Accumulate final transcripts BEFORE `done` response

**Solution**:
```javascript
// ❌ WRONG - Only checking done response
ws.on('message', (data) => {
  const message = JSON.parse(data);
  if (message.type === 'done') {
    const transcript = message.transcript; // ❌ May be empty!
  }
});

// ✅ CORRECT - Accumulate transcripts
let finalTranscript = '';

ws.on('message', (data) => {
  const message = JSON.parse(data);
  
  if (message.type === 'transcript') {
    finalTranscript += message.text; // Accumulate
  }
  
  if (message.type === 'done') {
    // Use accumulated transcript
    console.log('Final:', finalTranscript);
    finalTranscript = ''; // Reset
  }
});
```

---

### Issue 6: FFplay Audio Playback Error

**Symptom**: `Failed to set value '1' for option 'ac': Option not found`

**Root Cause**: FFplay version doesn't support `-ac` option for raw PCM

**Fix**: Remove `-ac 1` from ffplay command

**Solution**:
```bash
# ❌ WRONG
ffplay -f f32le -ar 48000 -ac 1 file.raw

# ✅ CORRECT
ffplay -f f32le -ar 48000 file.raw
```

---

### Issue 7: HTTP 402 Payment Required

**Symptom**: `Unexpected server response: 402` for both STT and TTS

**Root Cause**: Account billing/credits issue (not a code problem)

**Fix**: Add credits or renew subscription

**Solution**:
1. Visit Cartesia dashboard
2. Check billing/usage section
3. Add credits or renew subscription
4. Verify payment method is valid
5. Restart application

**Note**: This is NOT a code issue - it's an account/billing problem.

---

## 🔧 API MISMATCH FIXES

### Fix 1: startSTT() Method Doesn't Exist

**Error**: `this.cartesiaClient.startSTT is not a function`

**Root Cause**: Incorrect API method usage

**Fix**: Use `startListening()` instead of `startSTT()`

**Solution**:
```javascript
// ❌ WRONG
await this.cartesiaClient.startSTT();

// ✅ CORRECT
await this.cartesiaClient.initialize(); // Connects STT & TTS
this.cartesiaClient.startListening(); // Start listening session
```

**Correct API Pattern**:
```javascript
// Initialization
const client = new CartesiaBidirectionalClient({ apiKey, voiceId });
await client.initialize(); // Connects BOTH STT and TTS WebSockets

// Start listening
client.startListening(); // NOT startSTT()

// Send audio
client.sendAudio(audioBuffer);

// Stop listening
client.stopListening(); // NOT stopSTT()

// Generate speech
await client.speak(text);

// Cleanup
await client.disconnect();
```

**Common Mistakes to Avoid**:
- ❌ `startSTT()` - Method doesn't exist
- ❌ `stopSTT()` - Method doesn't exist
- ❌ `connectSTT()` - Use `initialize()` instead
- ❌ `connectTTS()` - Use `initialize()` instead
- ❌ `sttClient.connect()` - Don't access internal clients

---

## ⏱️ IPC TIMING FIXES

### Fix 1: IPC Handlers Registered Too Late

**Error**: `No handler registered for 'cartesia:initialize'`

**Root Cause**: Race condition between renderer initialization (fast) and backend service initialization (slow)

**Fix**: Two-phase IPC handler registration (handlers early, client injection later)

**Solution**:
```javascript
// Phase 1: Register handlers EARLY (before services initialize)
function setupIPCHandlers() {
  // Register Cartesia IPC handlers with null client
  // Handlers will be ready immediately, client will be injected later
  initializeCartesiaIPC(null, null);
}

// Phase 2: Inject client when ready
async function initializeCartesia() {
  // ... Cartesia client creation and initialization ...
  
  // Inject Cartesia client into existing IPC handlers
  initializeCartesiaIPC(mainWindow, cartesiaClient);
}
```

**IPC Handler Logic**:
```javascript
let cartesiaClient = null;
let handlersRegistered = false;

export function initializeCartesiaIPC(window, existingClient = null) {
  // Phase 2: Inject client and window
  if (window !== null && existingClient !== null) {
    mainWindow = window;
    cartesiaClient = existingClient;
    setupEventForwarding();
    return;
  }
  
  // Phase 1: Register handlers early (before services initialize)
  if (handlersRegistered) {
    return; // Already registered
  }
  
  handlersRegistered = true;
  
  // Register all IPC handlers here
  // They will return proper errors if client not ready yet
}
```

**Timeline**:
- **Before Fix**: Handlers registered 12+ seconds after app start (too late)
- **After Fix**: Handlers registered within 1 second (before renderer needs them)

---

## 🔍 BINARY AUDIO VALIDATION

### Validation Checklist

**Base64 Decoding**:
- ✅ Lossless round-trip encoding/decoding
- ✅ Proper buffer conversion
- ✅ No data corruption

**Byte Alignment**:
- ✅ 4-byte alignment for Float32
- ✅ Byte accumulator for misaligned chunks
- ✅ Remainder handling for partial samples

**Sample Validation**:
- ✅ All samples in [-1.0, 1.0] range
- ✅ No NaN or Infinity values
- ✅ Proper Float32Array conversion

**Audio Quality**:
- ✅ RMS > 0.01 (not silent)
- ✅ Dynamic range > 0.1
- ✅ No clipping (samples < 1.0)
- ✅ Proper sample rate (48000 Hz)

---

## 📊 PERFORMANCE BENCHMARKS

### Target Metrics (Optimal)

- **STT TTFB**: < 100ms
- **TTS TTFB**: 40-90ms (model dependent)
- **End-to-End Latency**: < 500ms
- **Audio Playback Latency**: < 3ms
- **WebSocket RTT**: < 50ms

### Acceptable Metrics

- **STT TTFB**: < 200ms
- **TTS TTFB**: < 150ms
- **End-to-End Latency**: < 1000ms
- **Audio Playback Latency**: < 10ms
- **WebSocket RTT**: < 100ms

### Performance Breakdown (Typical)

- **Initialization**: ~500ms
- **STT Connection**: Instant (connected during initialize)
- **TTS Connection**: Instant (connected during initialize)
- **LLM Processing**: 1-30 seconds (depends on model and query)
- **TTS Generation**: ~0.3ms
- **Cleanup**: ~1ms

---

## 🧪 TESTING METHODOLOGY

### gHiDrA Engineering Principles

**1. Reverse Engineering Approach**
- Start from observed behavior (what the API actually does)
- Don't trust documentation alone - verify everything
- Log ALL data flows (binary and text)
- Trace execution paths step-by-step

**2. Binary Data Analysis**
- Inspect raw bytes (hexdump style)
- Validate data alignment (4-byte for Float32)
- Detect corruption patterns
- Measure actual vs expected sizes

**3. Timing Analysis**
- Measure TTFB (Time to First Byte)
- Track message ordering
- Detect timeout patterns
- Identify bottlenecks

**4. State Machine Tracing**
- Log all state transitions
- Track connection lifecycle
- Monitor buffer states
- Verify cleanup sequences

**5. Error Pattern Recognition**
- Categorize errors by type
- Find root causes (not symptoms)
- Track error frequencies
- Build fix database

### Test Execution Order

**Phase 1: Individual Component Tests**
1. Binary PCM validator (no API key needed)
2. STT WebSocket live test
3. TTS WebSocket live test
4. TTS → Audio Playback debugger
5. Context management debugger

**Phase 2: Integration Tests**
6. Latency measurement tool
7. Bidirectional flow test

**Phase 3: Error Tracking**
8. Error tracking dashboard

### Debugging Workflow

**Step 1: Isolate the Component**
- Is it STT, TTS, or integration issue?
- Run individual component tests first
- Check connection status and errors

**Step 2: Analyze Binary Data**
- If audio-related, check binary data flow
- Validate PCM format (Float32 vs Int16)
- Inspect byte alignment and sizes

**Step 3: Measure Timing**
- Check TTFB for both STT and TTS
- Look for timeout patterns
- Identify slow operations

**Step 4: Trace State Changes**
- Log all WebSocket events
- Track connection lifecycle
- Monitor buffer states

**Step 5: Fix and Verify**
- Implement fix based on root cause
- Re-run affected tests
- Verify with LIVE real-time test
- Document the fix

---

## ✅ SUCCESS CRITERIA

All tests pass when:
- ✅ STT connects and receives transcripts
- ✅ TTS connects and generates audio
- ✅ TTS → Audio Playback flow validated
  - ✅ Base64 audio chunks received
  - ✅ Byte accumulation working (4-byte alignment)
  - ✅ Audio samples valid ([-1.0, 1.0] range)
  - ✅ Audio quality metrics acceptable (RMS, dynamic range)
  - ✅ Latency meets targets (TTFB < 90ms)
  - ✅ Audio file exports and plays correctly
- ✅ Binary PCM validation passes (no corruption)
- ✅ Context management works correctly
- ✅ Latency meets target benchmarks
- ✅ Bidirectional flow completes full cycle
- ✅ No errors in error tracking dashboard

---

## 📝 REPORTING BUGS

When reporting issues, include:

1. **Tool Used**: Which debug tool revealed the issue
2. **Test Output**: Full console output or JSON report
3. **Binary Data**: Hexdump if audio-related
4. **Timing Info**: Latency measurements
5. **Environment**: Node version, OS, network conditions
6. **Error Message**: Exact error text
7. **Steps to Reproduce**: Detailed reproduction steps
8. **Expected vs Actual**: What should happen vs what actually happens

---

## 🎓 LESSONS LEARNED

### Design Patterns

**1. Two-Phase Initialization Pattern**
- Phase 1: Register infrastructure (handlers, routes, etc.)
- Phase 2: Inject dependencies (clients, services, data)
- Benefits: No race conditions, clean separation of concerns

**2. Fail-Safe Handler Registration**
- Register handlers with null dependencies
- Return proper error responses when dependencies not ready
- Inject dependencies when available
- Benefits: No "handler not registered" errors, graceful degradation

**3. Byte Accumulation Pattern**
- Accumulate bytes until aligned boundary
- Process aligned chunks
- Keep remainder for next chunk
- Benefits: Prevents corruption, handles streaming data

### Best Practices

1. ✅ Register IPC handlers as early as possible
2. ✅ Don't wait for services before registering handlers
3. ✅ Use dependency injection for service clients
4. ✅ Track registration state to prevent duplicates
5. ✅ Provide proper error responses when services not ready
6. ✅ Setup event forwarding after dependency injection
7. ✅ Validate all binary data before processing
8. ✅ Use byte accumulators for alignment-sensitive operations
9. ✅ Test with LIVE real-time connections
10. ✅ Document all fixes and patterns

---

## 🔄 INTEGRATION PATTERNS

### Correct API Usage

**Initialization**:
```javascript
const client = new CartesiaBidirectionalClient({ apiKey, voiceId });
await client.initialize(); // Connects STT & TTS WebSockets
```

**STT Operations**:
```javascript
client.startListening();
client.sendAudio(audioBuffer);
client.stopListening();
client.finalize();
const transcript = client.getTranscript();
```

**TTS Operations**:
```javascript
await client.speak(text, {
  contextId: 'optional-context-id',
  continue: true // For prosody continuation
});
await client.cancelSpeech();
```

**Status & Stats**:
```javascript
const status = client.getStatus();
const stats = client.getStats();
```

**Events**:
```javascript
// STT events
client.on('stt-connected', () => {});
client.on('transcript-interim', (transcript) => {});
client.on('transcript-final', (transcript) => {});

// TTS events
client.on('tts-connected', () => {});
client.on('audio-chunk', (audioData) => {});
client.on('tts-done', (data) => {});

// General events
client.on('ready', () => {}); // Both STT & TTS connected
client.on('listening-started', () => {});
client.on('listening-stopped', () => {});
```

**Cleanup**:
```javascript
await client.disconnect();
```

---

## 📚 QUICK REFERENCE

### Common API Mistakes

| Incorrect Method | Correct Method | Purpose |
|-----------------|----------------|---------|
| `startSTT()` | `startListening()` | Begin listening session |
| `stopSTT()` | `stopListening()` | End listening session |
| `connectSTT()` | `initialize()` | Connect STT WebSocket |
| `connectTTS()` | `initialize()` | Connect TTS WebSocket |
| `sttClient.connect()` | `initialize()` | Initialize client |

### Audio Format Specifications

**STT Input**:
- Format: PCM_S16LE
- Sample Rate: 16000 Hz
- Channels: 1 (mono)
- Encoding: Signed 16-bit little-endian

**TTS Output**:
- Format: PCM_F32LE
- Sample Rate: 48000 Hz
- Channels: 1 (mono)
- Encoding: Float32 little-endian
- Range: [-1.0, 1.0]

### WebSocket URLs

**STT**:
```
wss://api.cartesia.ai/stt/websocket?api_key=...&model=ink-whisper&encoding=pcm_s16le&sample_rate=16000&language=en
```

**TTS**:
```
wss://api.cartesia.ai/tts/websocket?api_key=...&cartesia_version=2025-04-16
```

---

**Last Updated**: 2025  
**Methodology**: gHiDrA Engineering (NSA Ghidra-Inspired)  
**Status**: Production-Ready Debug Suite

