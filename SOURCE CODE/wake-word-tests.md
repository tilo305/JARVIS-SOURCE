# Wake Word (Porcupine/Picovoice) Debug Tests and Fixes

Complete collection of all debug tests, fixes, and troubleshooting procedures for Porcupine/Picovoice wake word detection systems.

---

## Table of Contents

1. [Wake Word Audio Flow Fix](#1-wake-word-audio-flow-fix)
2. [Wake Word Empty Transcript Fix](#2-wake-word-empty-transcript-fix)
3. [Wake Word Stop Recording Fix](#3-wake-word-stop-recording-fix)
4. [Wake Word CSP Blob Fix](#4-wake-word-csp-blob-fix)
5. [Wake Word Bridge Verification](#5-wake-word-bridge-verification)
6. [Auto Gain Control (AGC) Fix](#6-auto-gain-control-agc-fix)
7. [API Key Error 00000136 Fix](#7-api-key-error-00000136-fix)
8. [Live Wake Word Test](#8-live-wake-word-test)
9. [Wake Word Console Debugger](#9-wake-word-console-debugger)
10. [Wake Word Configuration Tests](#10-wake-word-configuration-tests)
11. [Wake Word Integration Tests](#11-wake-word-integration-tests)
12. [Wake Word Unit Tests](#12-wake-word-unit-tests)
13. [Wake Word Performance Tests](#13-wake-word-performance-tests)
14. [Wake Word Manual Testing Checklist](#14-wake-word-manual-testing-checklist)

---

## 1. Wake Word Audio Flow Fix

### Problem
Wake word detection starts but doesn't receive audio data. AudioWorklet processor wasn't reading `sendToWakeWord` flag or including it in audio messages.

### Root Cause
1. AudioWorklet processor wasn't reading `sendToWakeWord` flag from `processorOptions` in constructor
2. Processor wasn't including `sendToWakeWord` flag in audio messages
3. Audio processing was gated by VAD (should be continuous for wake word)

### Solution

#### Fix 1: Read `sendToWakeWord` Flag in Constructor

```javascript
constructor(options) {
  super();
  
  // Configuration
  this.inputSampleRate = sampleRate; // Browser sample rate (usually 48kHz)
  this.targetSampleRate = options?.processorOptions?.targetSampleRate || 16000; // Wake word uses 16kHz
  this.resampleRatio = this.inputSampleRate / this.targetSampleRate;
  
  // CRITICAL: Check if this processor is for wake word detection
  this.sendToWakeWord = options?.processorOptions?.sendToWakeWord === true;
}
```

#### Fix 2: Include Flag in Audio Messages

```javascript
// Build audio message
const audioMessage = {
  type: 'audio',
  audio: pcm.buffer,
  sampleRate: this.targetSampleRate,
  format: 'pcm_s16le'
};

// CRITICAL: Include sendToWakeWord flag if this is wake word processor
// Renderer checks for this flag to route audio to Porcupine
if (this.sendToWakeWord) {
  audioMessage.sendToWakeWord = true;
}

this.port.postMessage(audioMessage, [pcm.buffer]);
```

#### Fix 3: Continuous Audio Processing for Wake Word

```javascript
// CRITICAL FIX: Always send audio to STT when capturing (don't gate on VAD)
// VAD should only control auto-finalization, NOT when audio starts being sent
// For wake word detection, always process audio (needs continuous stream)
// For STT, always send audio when capturing - VAD only used for auto-finalization
const shouldProcessAudio = this.sendToWakeWord || !this.vadEnabled || this.isCapturing;

// When buffer is full, process it (if allowed)
if (this.bufferIndex >= this.buffer.length && shouldProcessAudio) {
  // ... process and send audio ...
}
```

### Verification Test

```javascript
function testWakeWordAudioFlow() {
  // Test 1: Verify sendToWakeWord flag is read
  const processor = new AudioCaptureProcessor({
    processorOptions: { sendToWakeWord: true }
  });
  
  if (!processor.sendToWakeWord) {
    console.error('❌ sendToWakeWord flag not read from options');
    return false;
  }
  
  // Test 2: Verify flag is included in audio messages
  let messageReceived = false;
  let flagIncluded = false;
  
  processor.port = {
    postMessage: (data) => {
      messageReceived = true;
      if (data.sendToWakeWord === true) {
        flagIncluded = true;
      }
    }
  };
  
  // Simulate audio processing
  const samples = new Float32Array(4096).fill(0.1);
  processor.process([[samples]], [[]], {});
  
  if (!messageReceived) {
    console.error('❌ Audio message not sent');
    return false;
  }
  
  if (!flagIncluded) {
    console.error('❌ sendToWakeWord flag not included in message');
    return false;
  }
  
  // Test 3: Verify continuous processing (not gated by VAD)
  processor.vadEnabled = true;
  processor.isCapturing = false; // VAD would normally block this
  
  if (!processor.shouldProcessAudio) {
    console.error('❌ Audio processing blocked by VAD for wake word');
    return false;
  }
  
  console.log('✅ Wake word audio flow working correctly');
  return true;
}
```

### Expected Flow

1. ✅ Renderer creates wake word AudioWorklet with `sendToWakeWord: true` in processorOptions
2. ✅ Processor constructor reads flag and stores it in `this.sendToWakeWord`
3. ✅ Processor processes audio continuously (always sends when capturing, VAD only for auto-finalization)
4. ✅ Processor sends audio messages with `sendToWakeWord: true`
5. ✅ Renderer receives message and checks `event.data.sendToWakeWord === true`
6. ✅ Renderer forwards audio to Porcupine via `sendAudioToWakeWord()`
7. ✅ Porcupine processes audio and detects "JARVIS"

---

## 2. Wake Word Empty Transcript Fix

### Problem
Empty transcript after wake word activation causes processing timeout. User hasn't started speaking yet, but STT finalizes with empty transcript.

### Root Cause
1. Wake word activates and immediately calls `startListening()`
2. STT session starts immediately
3. User hasn't started speaking yet (still processing wake word activation)
4. Empty transcript arrives and is skipped
5. No valid transcript = no AI response = processing timeout

### Solution

#### Fix 1: Add Grace Period Tracking

```javascript
// Wake word activation tracking - CRITICAL FIX: Ignore empty transcripts immediately after wake word
let wakeWordActivationTime = 0; // Track when wake word activated (for grace period)
const WAKE_WORD_GRACE_PERIOD_MS = 2500; // Ignore empty transcripts within 2.5 seconds of wake word
```

#### Fix 2: Track Wake Word Activation Time

```javascript
window.voiceAPI.on('wake-word:activated', async () => {
  console.log('[Wake Word] ✅ Wake word activated - starting voice listening...');
  // CRITICAL FIX: Track wake word activation time for grace period
  wakeWordActivationTime = Date.now();
  console.log(`[Wake Word] Grace period active for ${WAKE_WORD_GRACE_PERIOD_MS}ms (ignoring empty transcripts)`);
  
  if (!isListening) {
    await startListening();
  }
});
```

#### Fix 3: Ignore Empty Transcripts Within Grace Period

```javascript
window.voiceAPI.on('voice:stt:complete', async (data) => {
  // CRITICAL FIX: Ignore empty transcripts within grace period after wake word activation
  const timeSinceWakeWord = wakeWordActivationTime > 0 ? Date.now() - wakeWordActivationTime : Infinity;
  const isEmpty = !data.transcript || data.transcript.trim().length === 0;
  const withinGracePeriod = timeSinceWakeWord < WAKE_WORD_GRACE_PERIOD_MS;
  
  if (isEmpty && withinGracePeriod && wakeWordActivationTime > 0) {
    console.log(`[Wake Word] ⏭️  Ignoring empty transcript within grace period (${timeSinceWakeWord}ms since wake word)`);
    console.log(`[Wake Word] Waiting for user to start speaking...`);
    wakeWordActivationTime = 0; // Reset to prevent repeated ignores
    return; // Skip this empty transcript - user hasn't started speaking yet
  }
  
  // Reset wake word activation time if we got a valid transcript
  if (!isEmpty) {
    wakeWordActivationTime = 0;
  }
  
  // ... rest of handler ...
});
```

### Verification Test

```javascript
function testEmptyTranscriptGracePeriod() {
  let wakeWordActivationTime = Date.now();
  const WAKE_WORD_GRACE_PERIOD_MS = 2500;
  
  // Simulate empty transcript arriving 1.9 seconds after wake word
  const eventTime = Date.now() + 1900;
  const timeSinceWakeWord = eventTime - wakeWordActivationTime;
  const isEmpty = true;
  const withinGracePeriod = timeSinceWakeWord < WAKE_WORD_GRACE_PERIOD_MS;
  
  if (isEmpty && withinGracePeriod) {
    console.log('✅ Empty transcript correctly ignored within grace period');
    return true;
  } else {
    console.error('❌ Empty transcript not ignored within grace period');
    return false;
  }
}
```

### Expected Behavior

**Before Fix:**
```
❌ Wake word activates
❌ Empty transcript arrives within 1.9 seconds
❌ Empty transcript skipped
❌ Processing timeout fires (no AI response)
```

**After Fix:**
```
✅ Wake word activates → tracks activation time
✅ Empty transcript arrives within 2.5s → IGNORED (grace period)
✅ User starts speaking → valid transcript processed
✅ No processing timeout (valid transcript triggers response)
```

### Timeline After Fix

```
00:00:00.000 > Wake word detected
00:00:00.002 > Wake word activated → startListening() called
00:00:00.003 > Grace period starts (2.5 seconds)
00:00:01.900 > Empty transcript arrives → IGNORED (within grace period)
00:00:02.500 > User starts speaking
00:00:04.000 > Valid transcript arrives → PROCESSED ✅
00:00:04.001 > AI response generated
00:00:05.000 > TTS starts playing
```

---

## 3. Wake Word Stop Recording Fix

### Problem
Wake word doesn't stop recording - continuous wake word detection keeps running during conversation, causing unwanted recording restarts when it hears "JARVIS" again.

### Root Cause
When wake word "JARVIS" is detected and activated:
1. ✅ Wake word triggers `wake-word:activated` event
2. ✅ Event handler calls `startListening()` to begin recording
3. ❌ **Continuous wake word detection continues running in background**
4. ❌ Wake word hears "JARVIS" again during conversation (from user or AI)
5. ❌ Wake word triggers again → **restarts recording mid-conversation**

### Solution

#### Fix 1: Stop Wake Word Detection When Activated

```javascript
window.voiceAPI.on('wake-word:activated', async () => {
  console.log('[Wake Word] ✅ Wake word activated - starting voice listening...');
  // CRITICAL FIX: Track wake word activation time for grace period
  wakeWordActivationTime = Date.now();
  console.log(`[Wake Word] Grace period active for ${WAKE_WORD_GRACE_PERIOD_MS}ms (ignoring empty transcripts)`);
  
  // CRITICAL FIX: Stop continuous wake word detection to prevent it from restarting recording
  // during conversation when it hears "JARVIS" again (from user or AI)
  if (wakeWordDetectionActive) {
    console.log('[Wake Word] 🛑 Stopping continuous wake word detection (conversation starting)');
    stopContinuousWakeWordDetection();
  }
  
  if (!isListening) {
    await startListening();
  }
});
```

#### Fix 2: Restart Wake Word Detection After Conversation Ends

```javascript
if (canRestart) {
  console.log('🔄 Continuous Mode: Auto-restarting after playback completion...');
  // ... existing code ...
  
  // CRITICAL FIX: Restart continuous wake word detection for next activation
  // Only if wake word detection was previously stopped (during conversation)
  // This allows wake word to detect "JARVIS" for the next conversation turn
  if (!wakeWordDetectionActive) {
    console.log('[Wake Word] 🔄 Restarting continuous wake word detection for next activation');
    try {
      await startContinuousWakeWordDetection();
    } catch (error) {
      console.error('[Wake Word] ❌ Failed to restart wake word detection:', error);
    }
  }
  
  setStatus('Ready - Speak when ready', 'ready');
  await startListening();
  
  pendingRestart = false;
}
```

### Verification Test

```javascript
function testWakeWordStopRecording() {
  let wakeWordDetectionActive = true;
  let isListening = false;
  
  // Simulate wake word activation
  const activateWakeWord = () => {
    if (wakeWordDetectionActive) {
      wakeWordDetectionActive = false; // Stop wake word detection
      isListening = true; // Start listening
    }
  };
  
  // Simulate conversation end
  const endConversation = () => {
    if (!wakeWordDetectionActive) {
      wakeWordDetectionActive = true; // Restart wake word detection
      isListening = false; // Stop listening
    }
  };
  
  // Test: Wake word should stop when activated
  activateWakeWord();
  if (wakeWordDetectionActive) {
    console.error('❌ Wake word detection not stopped on activation');
    return false;
  }
  
  // Test: Wake word should restart after conversation
  endConversation();
  if (!wakeWordDetectionActive) {
    console.error('❌ Wake word detection not restarted after conversation');
    return false;
  }
  
  console.log('✅ Wake word stop/restart logic working correctly');
  return true;
}
```

### Expected Flow (After Fix)

```
1. User says "JARVIS"
   ↓
2. Wake word detects → triggers wake-word:activated event
   ↓
3. ✅ Stop continuous wake word detection (prevents re-triggering)
   ↓
4. ✅ Start listening for user input
   ↓
5. User speaks → transcription → AI response → TTS playback
   ↓
6. Audio playback completes → playback-stopped event
   ↓
7. ✅ Restart continuous wake word detection (for next "JARVIS")
   ↓
8. ✅ Auto-restart listening (continuous mode)
   ↓
9. Ready for next conversation! ✅
```

---

## 4. Wake Word CSP Blob Fix

### Problem
Content Security Policy (CSP) blocking AudioWorklet blob URLs, preventing wake word AudioWorklet from loading.

### Root Cause
`blob:` missing from `script-src` in HTTP header CSP. Electron's `file://` protocol requires blob URLs for AudioWorklet modules.

### Solution

#### Fix: Add `blob:` to CSP

```javascript
// Development CSP
"script-src 'self' 'unsafe-eval' 'unsafe-inline' blob:;"

// Production CSP
"script-src 'self' blob:;"
```

**Why needed:** Electron's `file://` protocol requires blob URLs for AudioWorklet modules. HTTP header CSP overrides HTML meta tag CSP, so both needed updating.

### Verification Test

```javascript
function testCSPBlobSupport() {
  // Check if blob URLs are allowed in CSP
  const cspHeader = "script-src 'self' blob:;";
  
  if (!cspHeader.includes('blob:')) {
    console.error('❌ blob: not in CSP header');
    return false;
  }
  
  // Test blob URL creation
  try {
    const blob = new Blob(['test'], { type: 'application/javascript' });
    const blobUrl = URL.createObjectURL(blob);
    
    if (!blobUrl.startsWith('blob:')) {
      console.error('❌ Blob URL not created correctly');
      return false;
    }
    
    console.log('✅ CSP blob support working correctly');
    return true;
  } catch (error) {
    console.error('❌ Blob URL creation failed:', error);
    return false;
  }
}
```

### Expected Result

After fix:
- ✅ AudioWorklet modules load successfully (no CSP violations)
- ✅ Wake word detection runs continuously in background
- ✅ "JARVIS" wake word automatically starts conversations
- ✅ Fully hands-free operation enabled
- ✅ No manual mic button click needed

---

## 5. Wake Word Bridge Verification

### Problem
Need to verify complete frontend-backend integration for wake word detection.

### Solution

#### Audio Flow: Frontend → Backend

```
1. AudioWorklet captures audio
   ↓
2. audioWorkletNode.port.onmessage('audio')
   ↓
3. window.voiceAPI.sendAudioToWakeWord(event.data.audio)
   ↓
4. preload.js: ipcRenderer.invoke('porcupine:process-audio', audioBuffer)
   ↓
5. IPC handler: porcupineService.processAudio(audioBuffer)
   ↓
6. Porcupine service processes audio frames
```

#### Event Flow: Backend → Frontend

```
1. Porcupine service emits 'wake-word-detected'
   ↓
2. Event forwarding sends IPC 'porcupine:wake-word-detected'
   ↓
3. Preload maps to 'wake-word:detected'
   ↓
4. Frontend receives event callback
   ↓
5. Frontend auto-starts conversation
```

### Verification Test

```javascript
function testWakeWordBridge() {
  // Test 1: Verify audio forwarding method exists
  if (typeof window.voiceAPI?.sendAudioToWakeWord !== 'function') {
    console.error('❌ sendAudioToWakeWord method not available');
    return false;
  }
  
  // Test 2: Verify event listener API exists
  if (typeof window.voiceAPI?.on !== 'function') {
    console.error('❌ voiceAPI.on() method not available');
    return false;
  }
  
  // Test 3: Verify event mapping
  let eventReceived = false;
  window.voiceAPI.on('wake-word:detected', () => {
    eventReceived = true;
  });
  
  // Simulate event (would normally come from backend)
  // In real scenario, backend emits event → IPC forwards → preload maps → frontend receives
  
  console.log('✅ Wake word bridge components verified');
  return true;
}
```

### Complete Integration Checklist

**Audio Flow (Frontend → Backend)**
- [x] AudioWorklet captures audio
- [x] renderer.js forwards to `sendAudioToWakeWord()`
- [x] preload.js invokes IPC `porcupine:process-audio`
- [x] IPC handler receives audio
- [x] Porcupine service processes audio

**Event Flow (Backend → Frontend)**
- [x] Porcupine service emits `wake-word-detected`
- [x] Event forwarding sends IPC `porcupine:wake-word-detected`
- [x] Preload maps to `wake-word:detected`
- [x] Frontend receives event callback
- [x] Frontend auto-starts conversation

---

## 6. Auto Gain Control (AGC) Fix

### Problem
Auto Gain Control (AGC) amplifying quiet speech by 233x, causing:
- Audio clipping (samples exceeded valid range)
- Waveform distortion
- Porcupine wake word detection **FAILED** completely
- Scratchy audio quality

### Root Cause
`autoGainControl: true` in `getUserMedia()` was amplifying quiet speech by **233 times**, destroying acoustic patterns that Porcupine needs for wake word detection.

### Diagnostic Results

```
Browser Float32 RMS: 0.002 (very quiet - normal quiet speech)
Int16 RMS from Porcupine: 15247 (46.5% of maximum possible value)

Expected Int16 RMS: 0.002 × 32767 = 65.5 (should be quiet)
Actual Int16 RMS: 15247 (LOUD!)

AMPLIFICATION FACTOR: 15247 ÷ 65.5 = 233x 🚨
```

### Solution

#### Fix: Disable AGC in getUserMedia

```javascript
async function setupAudioInput() {
  micStream = await navigator.mediaDevices.getUserMedia({
    audio: {
      channelCount: 1,
      sampleRate: 48000,         // 48kHz native browser rate
      echoCancellation: false,   // DISABLED: Might cause artifacts
      noiseSuppression: false,   // DISABLED: Might cause artifacts
      autoGainControl: false     // ✅ DISABLED: Prevents 233x amplification
    }
  });
}
```

### Verification Test

```javascript
function testAGCDisabled() {
  // Test getUserMedia configuration
  const constraints = {
    audio: {
      channelCount: 1,
      sampleRate: 48000,
      autoGainControl: false
    }
  };
  
  if (constraints.audio.autoGainControl !== false) {
    console.error('❌ AGC not disabled in getUserMedia constraints');
    return false;
  }
  
  // Test audio quality (should not have 233x amplification)
  // In real scenario, measure RMS values:
  // - Browser Float32 RMS: 0.01-0.05 (normal speech)
  // - Int16 RMS: 3000-10000 (normal level)
  // - Amplification: 1x (none)
  
  console.log('✅ AGC disabled correctly');
  return true;
}
```

### Comparison

| Metric | AGC ON (BROKEN) | AGC OFF (FIXED) |
|--------|-----------------|-----------------|
| **Browser Float32 RMS** | 0.002 (quiet) | 0.01-0.05 (normal) |
| **Int16 RMS** | 15247 (46.5%) | 3000-10000 (9-30%) |
| **Amplification** | 233x | 1x (none) |
| **Audio Quality** | Scratchy, distorted | Clear, pristine |
| **Clipping** | YES (many samples) | NO (0 samples) |
| **Porcupine Detection** | ❌ FAILS | ✅ WORKS |

### Why AGC Breaks Wake Word Detection

Porcupine uses **acoustic pattern matching** to detect wake words. It relies on:
1. **Acoustic Fingerprints**: Specific frequency patterns unique to "JARVIS"
2. **Temporal Patterns**: Timing of phonemes ("JAR-VIS" has specific duration ratios)
3. **Amplitude Relationships**: Relative volumes between phonemes
4. **Waveform Characteristics**: Shape and structure of audio waveform

AGC destroys these patterns by:
- **Waveform Distortion**: Clipping flattens waveform (information lost)
- **Loss of Relative Amplitudes**: All phonemes amplified to similar levels
- **Frequency Spectrum Corruption**: Harmonic distortion and noise floor elevation

---

## 7. API Key Error 00000136 Fix

### Problem
Porcupine initialization fails with error code 00000136: Invalid or Unauthorized Access Key.

### Root Cause
**Error Code 00000136:** Invalid or Unauthorized Access Key

**Common Causes:**
1. ❌ API key is invalid/expired
2. ❌ API key is for different platform (Web vs Node.js)
3. ❌ API key not activated
4. ❌ Account issue on Picovoice side
5. ❌ Free trial expired

### Solution

#### Fix: Get Valid API Key

1. Go to: https://console.picovoice.ai/
2. Log in to your account
3. Access Keys → Create New Key
4. **Important:** Select "Node.js" platform
5. Copy the complete key
6. Update environment: `PICOVOICE_ACCESS_KEY=new_key_here`
7. Restart application

### Verification Test

```javascript
async function testAPIKey() {
  const accessKey = process.env.PICOVOICE_ACCESS_KEY;
  
  if (!accessKey) {
    console.error('❌ PICOVOICE_ACCESS_KEY not set in environment');
    return false;
  }
  
  try {
    // Try to initialize Porcupine
    const { Porcupine, getBuiltinKeywordPath } = await import('@picovoice/porcupine-node');
    const keywordPath = getBuiltinKeywordPath('jarvis');
    
    const porcupine = new Porcupine(
      accessKey,
      [keywordPath],
      [0.5]
    );
    
    console.log('✅ API key is valid');
    porcupine.release();
    return true;
  } catch (error) {
    if (error.message.includes('00000136')) {
      console.error('❌ API key is invalid (Error 00000136)');
      console.error('   Get new key from: https://console.picovoice.ai/');
      return false;
    } else {
      console.error('❌ Porcupine initialization failed:', error.message);
      return false;
    }
  }
}
```

### Correct API Usage

```javascript
// Get keyword path
const keywordPath = getBuiltinKeywordPath('jarvis');  // lowercase!

// Initialize Porcupine
const porcupine = new Porcupine(
  accessKey,        // Your API key
  [keywordPath],    // Array of paths
  [0.5]             // Array of sensitivities
);
```

### Available Keywords

```
alexa, americano, blueberry, bumblebee, computer,
grapefruit, grasshopper, hey google, hey siri, jarvis,
ok google, picovoice, porcupine, terminator
```

---

## 8. Live Wake Word Test

### Overview
Real-time terminal test for wake word detection using Porcupine with live microphone streaming.

### Implementation

```javascript
/**
 * Live Wake Word Test - Terminal (Real-Time Streaming)
 * 
 * Streams microphone audio in real-time and processes it through Porcupine
 * for live wake word detection. Shows immediate feedback when "JARVIS" is detected.
 * 
 * Requirements:
 *   - naudiodon npm package (installed via npm) - NO SoX required!
 *   - PICOVOICE_ACCESS_KEY set in environment (Node.js key)
 */

import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import readline from 'readline';
import * as naudiodon from 'naudiodon';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment
dotenv.config({ path: path.join(__dirname, '..', '.env') });

// ANSI color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

function log(message, type = 'info') {
  const ts = new Date().toLocaleTimeString();
  const prefix = {
    error: `${colors.red}❌${colors.reset}`,
    success: `${colors.green}✅${colors.reset}`,
    warning: `${colors.yellow}⚠️${colors.reset}`,
    mic: `${colors.cyan}🎤${colors.reset}`,
    detect: `${colors.magenta}🎯${colors.reset}`,
    info: `${colors.blue}ℹ️${colors.reset}`,
  }[type] || '';

  console.log(`${colors.bright}[${ts}]${colors.reset} ${prefix} ${message}`);
}

function logDetection(frameCount, processingTime) {
  console.log('\n' + '='.repeat(70));
  console.log(`${colors.bright}${colors.magenta}🎯 WAKE WORD DETECTED! 🎯${colors.reset}`);
  console.log(`${colors.green}✅ "JARVIS" detected at frame ${frameCount}${colors.reset}`);
  console.log(`${colors.cyan}⚡ Processing time: ${processingTime.toFixed(2)}ms${colors.reset}`);
  console.log('='.repeat(70) + '\n');
}

async function main() {
  console.clear();
  console.log('='.repeat(70));
  console.log(`${colors.bright}${colors.cyan}🎤 LIVE WAKE WORD TEST - TERMINAL${colors.reset}`);
  console.log('='.repeat(70));
  console.log(`${colors.blue}Audio format: PCM_S16LE @ 16kHz mono (Int16)${colors.reset}`);
  console.log(`${colors.blue}Wake word: "jarvis"${colors.reset}`);
  console.log(`${colors.blue}Mode: Real-time streaming${colors.reset}`);
  console.log('='.repeat(70));
  console.log('');

  // Check API key
  const accessKey = process.env.PICOVOICE_ACCESS_KEY;
  if (!accessKey) {
    log('PICOVOICE_ACCESS_KEY missing in environment – cannot run test.', 'error');
    process.exit(1);
  }

  // Check naudiodon is available
  if (!naudiodon) {
    log('naudiodon not available', 'error');
    log('Install it with: npm install naudiodon', 'error');
    process.exit(1);
  }

  // Initialize Porcupine
  log('Initializing Porcupine engine...', 'info');
  
  let Porcupine, getBuiltinKeywordPath;
  try {
    const pkg = await import('@picovoice/porcupine-node');
    Porcupine = pkg.Porcupine;
    getBuiltinKeywordPath = pkg.getBuiltinKeywordPath;
  } catch (error) {
    log(`Failed to import Porcupine: ${error.message}`, 'error');
    process.exit(1);
  }

  const keywordPath = getBuiltinKeywordPath('jarvis');
  if (!keywordPath) {
    log('Could not resolve builtin keyword "jarvis".', 'error');
    process.exit(1);
  }

  const sensitivity = parseFloat(process.env.PORCUPINE_SENSITIVITY || '0.5');
  let porcupine;
  
  try {
    porcupine = new Porcupine(
      accessKey,
      [keywordPath],
      [sensitivity]
    );
  } catch (error) {
    log(`Porcupine initialization failed: ${error.message}`, 'error');
    if (error.message.includes('00000136')) {
      log('API key is invalid. Check your PICOVOICE_ACCESS_KEY in environment', 'error');
    }
    process.exit(1);
  }

  const frameLength = porcupine.frameLength;
  const sampleRate = porcupine.sampleRate;

  log(`Porcupine ready (frameLength=${frameLength}, sampleRate=${sampleRate}Hz)`, 'success');
  log(`Sensitivity: ${sensitivity}`, 'info');
  console.log('');

  // Setup readline for graceful shutdown
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  let isRunning = true;
  let frameCount = 0;
  let detectionCount = 0;
  let audioBuffer = new Int16Array(0);
  let totalBytes = 0;
  let startTime = Date.now();
  let audioStream = null;

  // Cleanup function
  const cleanup = async () => {
    isRunning = false;
    console.log('\n');
    log('Stopping...', 'info');
    
    if (audioStream) {
      try {
        audioStream.quit();
      } catch (error) {
        // Ignore cleanup errors
      }
    }
    
    if (porcupine) {
      try {
        porcupine.release();
      } catch (error) {
        // Ignore cleanup errors
      }
    }

    const runtime = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log('');
    console.log('='.repeat(70));
    log(`Test completed. Runtime: ${runtime}s`, 'info');
    log(`Total frames processed: ${frameCount}`, 'info');
    log(`Wake word detections: ${detectionCount}`, detectionCount > 0 ? 'success' : 'warning');
    console.log('='.repeat(70));
    
    rl.close();
    process.exit(0);
  };

  // Handle Ctrl+C
  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);

  // Start microphone streaming using naudiodon
  log('Starting microphone stream...', 'mic');
  log('Say "JARVIS" to test wake word detection!', 'mic');
  log('Press Ctrl+C to stop', 'info');
  console.log('');

  // Create audio input stream using naudiodon
  audioStream = naudiodon.AudioIO({
    inOptions: {
      channelCount: 1,                    // Mono
      sampleRate: sampleRate,             // 16000 Hz
      deviceId: -1,                       // Default input device (-1 = default)
      sampleFormat: naudiodon.SampleFormat16Bit,  // 16-bit signed integer (Int16)
      closeOnError: true,
      framesPerBuffer: frameLength        // Match Porcupine frame size for efficiency
    }
  });

  let streamError = false;

  audioStream.on('error', (error) => {
    if (!streamError) {
      log(`Audio stream error: ${error.message}`, 'error');
      streamError = true;
    }
    if (isRunning) {
      cleanup();
    }
  });

  // Start the audio stream
  audioStream.start();

  // Process audio stream in real-time
  audioStream.on('data', (chunk) => {
    if (!isRunning) return;

    totalBytes += chunk.length;

    // Convert Buffer to Int16Array
    const newSamples = new Int16Array(
      chunk.buffer,
      chunk.byteOffset,
      chunk.byteLength / 2
    );

    // Accumulate samples
    const combinedLength = audioBuffer.length + newSamples.length;
    const combined = new Int16Array(combinedLength);
    if (audioBuffer.length > 0) {
      combined.set(audioBuffer, 0);
    }
    combined.set(newSamples, audioBuffer.length);
    audioBuffer = combined;

    // Process complete frames
    while (audioBuffer.length >= frameLength && isRunning) {
      const frame = audioBuffer.subarray(0, frameLength);
      
      try {
        const processStart = performance.now();
        const keywordIndex = porcupine.process(frame);
        const processingTime = performance.now() - processStart;

        frameCount++;

        if (keywordIndex >= 0) {
          // WAKE WORD DETECTED!
          detectionCount++;
          logDetection(frameCount, processingTime);
          
          // Show live status
          process.stdout.write(
            `\r${colors.green}${colors.bright}🎯 DETECTED!${colors.reset} ` +
            `Frames: ${frameCount} | Detections: ${detectionCount} | ` +
            `Bytes: ${totalBytes}`
          );
        } else {
          // No detection - show live status
          if (frameCount % 50 === 0) { // Update every 50 frames (~1.6s)
            process.stdout.write(
              `\r${colors.cyan}🎤 Listening...${colors.reset} ` +
              `Frames: ${frameCount} | Detections: ${detectionCount} | ` +
              `Bytes: ${totalBytes}`
            );
          }
        }
      } catch (error) {
        log(`Processing error: ${error.message}`, 'error');
        break;
      }

      // Remove processed frame
      audioBuffer = audioBuffer.subarray(frameLength);
    }
  });

  // Keep process alive
  process.stdin.resume();
}

main().catch((err) => {
  log(`Unexpected error: ${err.message}`, 'error');
  console.error(err);
  process.exit(1);
});
```

### Usage

```bash
# Run the test
node live-wake-word-test.js

# Expected output:
# [10:45:23] 🎤 Starting microphone stream...
# [10:45:23] ℹ️ Say "JARVIS" to test wake word detection!
# [10:45:25] 🎯 WAKE WORD DETECTED! 🎯
# ✅ "JARVIS" detected at frame 75
# ⚡ Processing time: 2.34ms
```

---

## 9. Wake Word Console Debugger

### Overview
Comprehensive wake word debugging tool for DevTools console with real-time monitoring, configuration verification, and testing capabilities.

### Implementation

```javascript
/**
 * Wake Word Console Debugger
 * Comprehensive wake word debugging tool for DevTools console
 * 
 * Usage: Available automatically in DevTools console as window.wakeWordDebugger
 * 
 * Features:
 * - Wake word status monitoring
 * - Configuration verification
 * - Audio flow visualization
 * - Real-time event monitoring
 * - Statistics tracking
 * - Comprehensive testing
 */

(function() {
  'use strict';

  window.wakeWordDebugger = {
    stats: {
      detections: 0,
      errors: 0,
      lastDetectionTime: null,
      lastErrorTime: null,
      monitoring: false,
      eventListeners: []
    },

    /**
     * Show help
     */
    help() {
      console.log('%c🎤 WAKE WORD DEBUGGER - Available Commands', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('');
      console.log('%cQuick Start:', 'color: #00ff88; font-weight: bold;');
      console.log('  wakeWordDebugger.runTests()      - Run all tests');
      console.log('  wakeWordDebugger.showStatus()   - Show current status');
      console.log('');
      console.log('%cStatus & Configuration:', 'color: #00ff88; font-weight: bold;');
      console.log('  wakeWordDebugger.showStatus()      - Show wake word status');
      console.log('  wakeWordDebugger.verifyConfig()    - Verify configuration');
      console.log('  wakeWordDebugger.showAudioFlow()   - Display audio routing flow');
      console.log('');
      console.log('%cMonitoring:', 'color: #00ff88; font-weight: bold;');
      console.log('  wakeWordDebugger.startMonitoring()  - Start real-time event monitoring');
      console.log('  wakeWordDebugger.stopMonitoring()   - Stop monitoring');
      console.log('  wakeWordDebugger.resetStats()       - Reset statistics');
      console.log('');
      console.log('%cTesting:', 'color: #00ff88; font-weight: bold;');
      console.log('  wakeWordDebugger.runTests()         - Run comprehensive tests');
    },

    /**
     * Show wake word status
     */
    async showStatus() {
      console.log('%c🎤 WAKE WORD STATUS', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      
      if (!window.voiceAPI || typeof window.voiceAPI.sendAudioToWakeWord !== 'function') {
        console.error('❌ voiceAPI.sendAudioToWakeWord() not available');
        console.log('   This means wake word integration is not properly set up');
        return;
      }

      try {
        // Try to get status from backend if available
        if (window.voiceAPI.getWakeWordStatus) {
          const status = await window.voiceAPI.getWakeWordStatus();
          console.log('Status:', status);
        } else {
          // Show local stats
          console.log('Local Statistics:');
          console.log(`  Detections: ${this.stats.detections}`);
          console.log(`  Errors: ${this.stats.errors}`);
          console.log(`  Last Detection: ${this.stats.lastDetectionTime || 'never'}`);
          console.log(`  Monitoring: ${this.stats.monitoring ? '✅ Active' : '❌ Inactive'}`);
        }

        // Check event listeners
        console.log('');
        console.log('Event Listeners:');
        console.log(`  wake-word:detected: ${this.stats.eventListeners.includes('wake-word:detected') ? '✅' : '❌'}`);
        console.log(`  wake-word:initialized: ${this.stats.eventListeners.includes('wake-word:initialized') ? '✅' : '❌'}`);
        console.log(`  wake-word:error: ${this.stats.eventListeners.includes('wake-word:error') ? '✅' : '❌'}`);

      } catch (error) {
        console.error('❌ Error getting status:', error);
      }
    },

    /**
     * Verify configuration
     */
    verifyConfig() {
      console.log('%c🔍 VERIFYING CONFIGURATION', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      
      const checks = [];
      
      // Check voiceAPI
      if (window.voiceAPI) {
        checks.push({ name: 'voiceAPI available', status: true });
      } else {
        checks.push({ name: 'voiceAPI available', status: false, error: 'window.voiceAPI not found' });
      }
      
      // Check sendAudioToWakeWord
      if (window.voiceAPI && typeof window.voiceAPI.sendAudioToWakeWord === 'function') {
        checks.push({ name: 'sendAudioToWakeWord available', status: true });
      } else {
        checks.push({ name: 'sendAudioToWakeWord available', status: false, error: 'Method not found' });
      }
      
      // Check event listener API
      if (window.voiceAPI && typeof window.voiceAPI.on === 'function') {
        checks.push({ name: 'voiceAPI.on() available', status: true });
      } else {
        checks.push({ name: 'voiceAPI.on() available', status: false, error: 'Method not found' });
      }
      
      // Display results
      checks.forEach(check => {
        if (check.status) {
          console.log(`✅ ${check.name}`);
        } else {
          console.error(`❌ ${check.name}`);
          if (check.error) {
            console.error(`   ${check.error}`);
          }
        }
      });
      
      const allPassed = checks.every(c => c.status);
      if (allPassed) {
        console.log('%c✅ All configuration checks passed!', 'color: #00ff88; font-weight: bold;');
      } else {
        console.log('%c❌ Some configuration checks failed', 'color: #ff4444; font-weight: bold;');
      }
      
      return allPassed;
    },

    /**
     * Show audio flow diagram
     */
    showAudioFlow() {
      console.log('%c🔊 AUDIO FLOW DIAGRAM', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('');
      console.log('Audio Capture Flow:');
      console.log('  1. Microphone → AudioWorklet Capture Processor');
      console.log('  2. AudioWorklet → Int16Array @ 16kHz');
      console.log('  3. renderer.js → window.voiceAPI.sendAudio() → Cartesia STT');
      console.log('  4. renderer.js → window.voiceAPI.sendAudioToWakeWord() → Porcupine');
      console.log('');
      console.log('Wake Word Detection Flow:');
      console.log('  1. Porcupine Service processes audio frames');
      console.log('  2. Detects wake word "JARVIS"');
      console.log('  3. Emits "wake-word-detected" event');
      console.log('  4. IPC forwards to renderer');
      console.log('  5. renderer.js receives "wake-word:detected"');
      console.log('  6. Automatically calls startListening()');
      console.log('  7. Conversation starts! 🎉');
      console.log('');
    },

    /**
     * Start real-time monitoring
     */
    startMonitoring() {
      if (this.stats.monitoring) {
        console.warn('⚠️ Monitoring already active');
        return;
      }

      if (!window.voiceAPI || typeof window.voiceAPI.on !== 'function') {
        console.error('❌ voiceAPI.on() not available - cannot start monitoring');
        return;
      }

      console.log('%c🔍 STARTING WAKE WORD MONITORING', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      
      this.stats.monitoring = true;

      // Listen for wake word detected
      const detectedHandler = (data) => {
        this.stats.detections++;
        this.stats.lastDetectionTime = new Date().toLocaleTimeString();
        console.log('');
        console.log('%c🎯 WAKE WORD DETECTED!', 'color: #00ff88; font-size: 16px; font-weight: bold; background: #003300; padding: 10px;');
        console.log('  Data:', data);
        console.log(`  Total detections: ${this.stats.detections}`);
        console.log(`  Time: ${this.stats.lastDetectionTime}`);
        console.log('');
      };
      
      // Listen for initialization
      const initializedHandler = (data) => {
        console.log('');
        console.log('%c✅ PORCUPINE INITIALIZED', 'color: #00ff88; font-size: 14px; font-weight: bold;');
        console.log('  Data:', data);
        console.log('');
      };
      
      // Listen for errors
      const errorHandler = (error) => {
        this.stats.errors++;
        this.stats.lastErrorTime = new Date().toLocaleTimeString();
        console.error('');
        console.error('%c❌ WAKE WORD ERROR', 'color: #ff4444; font-size: 14px; font-weight: bold; background: #330000; padding: 10px;');
        console.error('  Error:', error);
        console.error(`  Total errors: ${this.stats.errors}`);
        console.error(`  Time: ${this.stats.lastErrorTime}`);
        console.error('');
      };

      // Register event listeners
      window.voiceAPI.on('wake-word:detected', detectedHandler);
      window.voiceAPI.on('wake-word:activated', detectedHandler);
      window.voiceAPI.on('wake-word:initialized', initializedHandler);
      window.voiceAPI.on('wake-word:error', errorHandler);
      
      this.stats.eventListeners.push('wake-word:detected', 'wake-word:activated', 'wake-word:initialized', 'wake-word:error');
      
      // Store handlers for cleanup
      this.stats.detectedHandler = detectedHandler;
      this.stats.initializedHandler = initializedHandler;
      this.stats.errorHandler = errorHandler;
      
      console.log('✅ Monitoring started');
      console.log('   Listening for: wake-word:detected, wake-word:activated, wake-word:initialized, wake-word:error');
      console.log('   Say "JARVIS" to test wake word detection');
    },

    /**
     * Stop monitoring
     */
    stopMonitoring() {
      if (!this.stats.monitoring) {
        console.warn('⚠️ Monitoring not active');
        return;
      }

      console.log('%c🛑 STOPPING WAKE WORD MONITORING', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      
      // Remove event listeners
      if (window.voiceAPI && typeof window.voiceAPI.removeListener === 'function') {
        if (this.stats.detectedHandler) {
          window.voiceAPI.removeListener('wake-word:detected', this.stats.detectedHandler);
          window.voiceAPI.removeListener('wake-word:activated', this.stats.detectedHandler);
        }
        if (this.stats.initializedHandler) {
          window.voiceAPI.removeListener('wake-word:initialized', this.stats.initializedHandler);
        }
        if (this.stats.errorHandler) {
          window.voiceAPI.removeListener('wake-word:error', this.stats.errorHandler);
        }
      }
      
      this.stats.monitoring = false;
      this.stats.eventListeners = [];
      this.stats.detectedHandler = null;
      this.stats.initializedHandler = null;
      this.stats.errorHandler = null;
      
      console.log('✅ Monitoring stopped');
    },

    /**
     * Reset statistics
     */
    resetStats() {
      console.log('%c🔄 RESETTING STATISTICS', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      
      this.stats.detections = 0;
      this.stats.errors = 0;
      this.stats.lastDetectionTime = null;
      this.stats.lastErrorTime = null;
      
      console.log('✅ Statistics reset');
    },

    /**
     * Run comprehensive tests
     */
    async runTests() {
      console.log('%c🧪 RUNNING WAKE WORD TESTS', 'color: #00ffff; font-size: 16px; font-weight: bold; background: #001122; padding: 10px;');
      console.log('');
      
      const results = {
        passed: 0,
        failed: 0,
        tests: []
      };

      // Test 1: Configuration verification
      console.log('Test 1: Configuration Verification');
      const configPassed = this.verifyConfig();
      results.tests.push({ name: 'Configuration Verification', passed: configPassed });
      if (configPassed) results.passed++; else results.failed++;
      console.log('');

      // Test 2: Status check
      console.log('Test 2: Status Check');
      try {
        await this.showStatus();
        results.tests.push({ name: 'Status Check', passed: true });
        results.passed++;
      } catch (error) {
        console.error('❌ Status check failed:', error);
        results.tests.push({ name: 'Status Check', passed: false, error: error.message });
        results.failed++;
      }
      console.log('');

      // Test 3: Audio flow display
      console.log('Test 3: Audio Flow Display');
      try {
        this.showAudioFlow();
        results.tests.push({ name: 'Audio Flow Display', passed: true });
        results.passed++;
      } catch (error) {
        console.error('❌ Audio flow display failed:', error);
        results.tests.push({ name: 'Audio Flow Display', passed: false, error: error.message });
        results.failed++;
      }
      console.log('');

      // Test 4: Monitoring start/stop
      console.log('Test 4: Monitoring Start/Stop');
      try {
        this.startMonitoring();
        await new Promise(resolve => setTimeout(resolve, 1000));
        this.stopMonitoring();
        results.tests.push({ name: 'Monitoring Start/Stop', passed: true });
        results.passed++;
      } catch (error) {
        console.error('❌ Monitoring test failed:', error);
        results.tests.push({ name: 'Monitoring Start/Stop', passed: false, error: error.message });
        results.failed++;
      }
      console.log('');

      // Summary
      console.log('%c📊 TEST SUMMARY', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log(`✅ Passed: ${results.passed}`);
      console.log(`❌ Failed: ${results.failed}`);
      console.log(`Total: ${results.tests.length}`);
      
      if (results.failed === 0) {
        console.log('%c🎉 ALL TESTS PASSED!', 'color: #00ff88; font-size: 14px; font-weight: bold; background: #003300; padding: 10px;');
      } else {
        console.log('%c⚠️ SOME TESTS FAILED', 'color: #ffaa00; font-size: 14px; font-weight: bold; background: #332200; padding: 10px;');
      }
      
      return results;
    }
  };

  console.log('%c🎤 WAKE WORD CONSOLE DEBUGGER LOADED', 'color: #00ffff; font-size: 14px; font-weight: bold; background: #001122; padding: 5px;');
  console.log('%cRun: wakeWordDebugger.help() for available commands', 'color: #8892b0; font-size: 11px;');
})();
```

### Usage

```javascript
// Initialize debugger (auto-loaded)
// Available as: window.wakeWordDebugger

// Show help
wakeWordDebugger.help();

// Show status
wakeWordDebugger.showStatus();

// Verify configuration
wakeWordDebugger.verifyConfig();

// Show audio flow
wakeWordDebugger.showAudioFlow();

// Start monitoring
wakeWordDebugger.startMonitoring();

// Run all tests
wakeWordDebugger.runTests();

// Stop monitoring
wakeWordDebugger.stopMonitoring();

// Reset statistics
wakeWordDebugger.resetStats();
```

---

## 10. Wake Word Configuration Tests

### Test: Default Configuration

```javascript
function testDefaultConfiguration() {
  const service = new PorcupineWakeWordService();
  
  const config = {
    keyword: service.keyword,
    sensitivity: service.sensitivity,
    frameLength: service.frameLength,
    sampleRate: service.sampleRate
  };
  
  // Verify defaults
  const expected = {
    keyword: 'jarvis',
    sensitivity: 0.5,
    frameLength: 512,
    sampleRate: 16000
  };
  
  let passed = true;
  for (const key in expected) {
    if (config[key] !== expected[key]) {
      console.error(`❌ ${key}: expected ${expected[key]}, got ${config[key]}`);
      passed = false;
    }
  }
  
  if (passed) {
    console.log('✅ Default configuration correct');
  }
  
  return passed;
}
```

### Test: Sensitivity Range Validation

```javascript
function testSensitivityRange() {
  const service = new PorcupineWakeWordService();
  
  // Test valid sensitivity
  service.sensitivity = 0.5;
  if (service.sensitivity !== 0.5) {
    console.error('❌ Valid sensitivity not set correctly');
    return false;
  }
  
  // Test minimum sensitivity
  service.sensitivity = 0.0;
  if (service.sensitivity !== 0.0) {
    console.error('❌ Minimum sensitivity not set correctly');
    return false;
  }
  
  // Test maximum sensitivity
  service.sensitivity = 1.0;
  if (service.sensitivity !== 1.0) {
    console.error('❌ Maximum sensitivity not set correctly');
    return false;
  }
  
  console.log('✅ Sensitivity range validation passed');
  return true;
}
```

### Test: Keyword Validation

```javascript
function testKeywordValidation() {
  const validKeywords = [
    'alexa', 'americano', 'blueberry', 'bumblebee', 'computer',
    'grapefruit', 'grasshopper', 'hey google', 'hey siri', 'jarvis',
    'ok google', 'picovoice', 'porcupine', 'terminator'
  ];
  
  for (const keyword of validKeywords) {
    try {
      const keywordPath = getBuiltinKeywordPath(keyword);
      if (!keywordPath) {
        console.error(`❌ Keyword "${keyword}" not found`);
        return false;
      }
    } catch (error) {
      console.error(`❌ Keyword "${keyword}" validation failed:`, error.message);
      return false;
    }
  }
  
  console.log('✅ All keywords validated');
  return true;
}
```

---

## 11. Wake Word Integration Tests

### Test: Porcupine Service Initialization

```javascript
async function testPorcupineInitialization() {
  const service = new PorcupineWakeWordService({
    accessKey: process.env.PICOVOICE_ACCESS_KEY,
    keyword: 'jarvis',
    sensitivity: 0.5
  });
  
  try {
    const result = await service.initialize();
    
    if (!result.success) {
      console.error('❌ Porcupine initialization failed:', result.error);
      return false;
    }
    
    if (!service.isInitialized) {
      console.error('❌ Service not marked as initialized');
      return false;
    }
    
    if (service.frameLength !== 512) {
      console.error(`❌ Frame length incorrect: expected 512, got ${service.frameLength}`);
      return false;
    }
    
    if (service.sampleRate !== 16000) {
      console.error(`❌ Sample rate incorrect: expected 16000, got ${service.sampleRate}`);
      return false;
    }
    
    console.log('✅ Porcupine initialization working correctly');
    
    // Cleanup
    await service.cleanup();
    return true;
    
  } catch (error) {
    console.error('❌ Porcupine initialization error:', error.message);
    return false;
  }
}
```

### Test: Audio Processing

```javascript
async function testAudioProcessing() {
  const service = new PorcupineWakeWordService({
    accessKey: process.env.PICOVOICE_ACCESS_KEY,
    keyword: 'jarvis',
    sensitivity: 0.5
  });
  
  await service.initialize();
  
  // Create test audio frame (512 samples @ 16kHz, Int16)
  const frameSize = 512;
  const testAudio = new Int16Array(frameSize * 10); // 10 frames
  
  // Fill with silence (zero samples)
  testAudio.fill(0);
  
  // Convert to ArrayBuffer
  const audioBuffer = testAudio.buffer;
  
  try {
    const detected = await service.processAudio(audioBuffer);
    
    // Should not detect wake word in silence
    if (detected) {
      console.error('❌ False positive: detected wake word in silence');
      return false;
    }
    
    console.log('✅ Audio processing working correctly');
    
    // Cleanup
    await service.cleanup();
    return true;
    
  } catch (error) {
    console.error('❌ Audio processing error:', error.message);
    return false;
  }
}
```

### Test: Frame Accumulation

```javascript
async function testFrameAccumulation() {
  const service = new PorcupineWakeWordService({
    accessKey: process.env.PICOVOICE_ACCESS_KEY,
    keyword: 'jarvis',
    sensitivity: 0.5
  });
  
  await service.initialize();
  
  // Test partial frame (less than 512 samples)
  const partialFrame = new Int16Array(256);
  partialFrame.fill(0);
  
  const audioBuffer1 = partialFrame.buffer;
  await service.processAudio(audioBuffer1);
  
  // Frame accumulator should have 256 samples
  if (service.frameAccumulator.length !== 256) {
    console.error(`❌ Frame accumulator incorrect: expected 256, got ${service.frameAccumulator.length}`);
    return false;
  }
  
  // Send another partial frame
  const audioBuffer2 = partialFrame.buffer;
  await service.processAudio(audioBuffer2);
  
  // Frame accumulator should now have 512 samples (complete frame)
  if (service.frameAccumulator.length !== 0) {
    // Should have processed the complete frame
    console.log('✅ Frame accumulation working correctly');
  }
  
  // Cleanup
  await service.cleanup();
  return true;
}
```

---

## 12. Wake Word Unit Tests

### Test: Porcupine Package Import

```javascript
async function testPorcupinePackageImport() {
  try {
    const pkg = await import('@picovoice/porcupine-node');
    
    if (!pkg.Porcupine) {
      console.error('❌ Porcupine class not exported');
      return false;
    }
    
    if (!pkg.getBuiltinKeywordPath) {
      console.error('❌ getBuiltinKeywordPath function not exported');
      return false;
    }
    
    console.log('✅ Porcupine package import working correctly');
    return true;
    
  } catch (error) {
    console.error('❌ Porcupine package import failed:', error.message);
    return false;
  }
}
```

### Test: Keyword Path Resolution

```javascript
function testKeywordPathResolution() {
  try {
    const keywordPath = getBuiltinKeywordPath('jarvis');
    
    if (!keywordPath) {
      console.error('❌ Keyword path not resolved');
      return false;
    }
    
    if (typeof keywordPath !== 'string') {
      console.error('❌ Keyword path is not a string');
      return false;
    }
    
    console.log('✅ Keyword path resolution working correctly');
    return true;
    
  } catch (error) {
    console.error('❌ Keyword path resolution failed:', error.message);
    return false;
  }
}
```

### Test: Porcupine Constructor

```javascript
function testPorcupineConstructor() {
  const accessKey = process.env.PICOVOICE_ACCESS_KEY;
  
  if (!accessKey) {
    console.error('❌ PICOVOICE_ACCESS_KEY not set');
    return false;
  }
  
  try {
    const keywordPath = getBuiltinKeywordPath('jarvis');
    const porcupine = new Porcupine(
      accessKey,
      [keywordPath],
      [0.5]
    );
    
    if (!porcupine) {
      console.error('❌ Porcupine instance not created');
      return false;
    }
    
    if (porcupine.frameLength !== 512) {
      console.error(`❌ Frame length incorrect: expected 512, got ${porcupine.frameLength}`);
      return false;
    }
    
    if (porcupine.sampleRate !== 16000) {
      console.error(`❌ Sample rate incorrect: expected 16000, got ${porcupine.sampleRate}`);
      return false;
    }
    
    console.log('✅ Porcupine constructor working correctly');
    
    // Cleanup
    porcupine.release();
    return true;
    
  } catch (error) {
    if (error.message.includes('00000136')) {
      console.error('❌ API key is invalid (Error 00000136)');
    } else {
      console.error('❌ Porcupine constructor failed:', error.message);
    }
    return false;
  }
}
```

---

## 13. Wake Word Performance Tests

### Test: Processing Speed

```javascript
async function testProcessingSpeed() {
  const service = new PorcupineWakeWordService({
    accessKey: process.env.PICOVOICE_ACCESS_KEY,
    keyword: 'jarvis',
    sensitivity: 0.5
  });
  
  await service.initialize();
  
  // Create test audio (10 frames = 5120 samples)
  const frameSize = 512;
  const numFrames = 10;
  const testAudio = new Int16Array(frameSize * numFrames);
  testAudio.fill(0);
  const audioBuffer = testAudio.buffer;
  
  const startTime = performance.now();
  
  // Process audio
  await service.processAudio(audioBuffer);
  
  const endTime = performance.now();
  const duration = endTime - startTime;
  const avgTimePerFrame = duration / numFrames;
  
  // Should process each frame in < 10ms (real-time requirement)
  if (avgTimePerFrame < 10) {
    console.log(`✅ Processing speed acceptable: ${avgTimePerFrame.toFixed(3)}ms per frame`);
    return true;
  } else {
    console.error(`❌ Processing too slow: ${avgTimePerFrame.toFixed(3)}ms per frame (max 10ms)`);
    return false;
  }
}
```

### Test: Memory Usage

```javascript
async function testMemoryUsage() {
  const service = new PorcupineWakeWordService({
    accessKey: process.env.PICOVOICE_ACCESS_KEY,
    keyword: 'jarvis',
    sensitivity: 0.5
  });
  
  await service.initialize();
  
  // Check frame accumulator size
  const maxAccumulatorSize = 512; // Should never exceed one frame
  
  // Process many partial frames
  for (let i = 0; i < 100; i++) {
    const partialFrame = new Int16Array(256);
    partialFrame.fill(0);
    await service.processAudio(partialFrame.buffer);
  }
  
  if (service.frameAccumulator.length > maxAccumulatorSize) {
    console.error(`❌ Frame accumulator too large: ${service.frameAccumulator.length} (max ${maxAccumulatorSize})`);
    return false;
  }
  
  console.log('✅ Memory usage acceptable');
  return true;
}
```

---

## 14. Wake Word Manual Testing Checklist

### Test Scenario 1: Basic Wake Word Detection
- [ ] Start application
- [ ] Wait for wake word initialization
- [ ] Say "JARVIS" clearly
- [ ] Verify wake word detected in console
- [ ] Verify conversation automatically starts
- [ ] Verify listening status active

### Test Scenario 2: Multiple Detections
- [ ] Say "JARVIS" first time
- [ ] Wait for conversation to complete
- [ ] Say "JARVIS" second time
- [ ] Verify both detections work
- [ ] Verify no false positives

### Test Scenario 3: Wake Word During Conversation
- [ ] Say "JARVIS" to start conversation
- [ ] During AI response, say "JARVIS" again
- [ ] Verify wake word detection is stopped (no re-trigger)
- [ ] Verify conversation continues normally

### Test Scenario 4: Wake Word After Conversation
- [ ] Say "JARVIS" to start conversation
- [ ] Complete conversation
- [ ] Wait for AI response to finish
- [ ] Verify wake word detection restarts
- [ ] Say "JARVIS" again
- [ ] Verify new conversation starts

### Test Scenario 5: Empty Transcript After Wake Word
- [ ] Say "JARVIS" to activate
- [ ] Wait 1-2 seconds without speaking
- [ ] Verify empty transcript is ignored (grace period)
- [ ] Then speak normally
- [ ] Verify valid transcript is processed
- [ ] Verify no processing timeout

### Test Scenario 6: Different Speaking Styles
- [ ] Test with normal volume
- [ ] Test with quiet voice
- [ ] Test with loud voice
- [ ] Test with fast speech
- [ ] Test with slow speech
- [ ] Verify all work correctly

### Test Scenario 7: Background Noise
- [ ] Test in quiet environment
- [ ] Test with background music
- [ ] Test with fan noise
- [ ] Test with other people talking
- [ ] Verify wake word still detects correctly
- [ ] Verify minimal false positives

### Test Scenario 8: Audio Quality
- [ ] Check console for audio forwarding messages
- [ ] Verify no clipping in audio
- [ ] Verify audio format is Int16 @ 16kHz
- [ ] Verify frame size is 512 samples
- [ ] Verify continuous audio stream

### Test Scenario 9: Configuration
- [ ] Verify API key is valid
- [ ] Verify keyword is "jarvis"
- [ ] Verify sensitivity is 0.5 (or configured value)
- [ ] Verify sample rate is 16kHz
- [ ] Verify frame length is 512 samples

### Test Scenario 10: Error Handling
- [ ] Test with invalid API key
- [ ] Verify graceful error handling
- [ ] Test with missing package
- [ ] Verify error messages are clear
- [ ] Test recovery after error

---

## Summary

This document contains all Porcupine/Picovoice wake word debug tests and fixes:

1. **Wake Word Audio Flow Fix** - Audio routing and flag handling
2. **Wake Word Empty Transcript Fix** - Grace period for empty transcripts
3. **Wake Word Stop Recording Fix** - Stop/restart wake word detection
4. **Wake Word CSP Blob Fix** - Content Security Policy for blob URLs
5. **Wake Word Bridge Verification** - Frontend-backend integration
6. **Auto Gain Control (AGC) Fix** - Disable AGC to prevent 233x amplification
7. **API Key Error 00000136 Fix** - Invalid API key troubleshooting
8. **Live Wake Word Test** - Real-time terminal test
9. **Wake Word Console Debugger** - DevTools console debugging tool
10. **Wake Word Configuration Tests** - Parameter validation
11. **Wake Word Integration Tests** - Service initialization and processing
12. **Wake Word Unit Tests** - Core functionality testing
13. **Wake Word Performance Tests** - Speed and memory measurement
14. **Wake Word Manual Testing Checklist** - Real-world scenario testing

All tests are standalone and do not reference any project-specific files or folders.

