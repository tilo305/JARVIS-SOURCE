# Microphone Complete Integration - Wake Word, Audio Capture, Front-End & Back-End

## Overview
This document describes the complete integration of the microphone with wake word detection, audio capture, front-end, and back-end systems.

## Architecture

### Dual Audio Pipeline Design
The system uses **two separate audio pipelines** that run simultaneously:

1. **Wake Word Pipeline** (16kHz)
   - Dedicated microphone stream at 16kHz (Porcupine requirement)
   - Separate AudioContext and AudioWorklet
   - Routes audio to Porcupine wake word service
   - Runs continuously in background

2. **STT Pipeline** (48kHz)
   - Dedicated microphone stream at 48kHz (Cartesia requirement)
   - Separate AudioContext and AudioWorklet
   - Routes audio to Cartesia STT service
   - Activated when listening starts

## Complete Data Flow

### 1. Wake Word Detection Flow

```
Microphone (16kHz)
    ↓
getUserMedia() → wakeWordMicStream
    ↓
AudioContext (16kHz) → wakeWordAudioContext
    ↓
AudioWorkletNode (sendToWakeWord: true)
    ↓
audio-capture-processor.js
    ↓
Processes audio chunks (Int16 PCM @ 16kHz)
    ↓
Renderer: window.voiceAPI.sendAudioToWakeWord(audioData)
    ↓
Preload: ipcRenderer.invoke('porcupine:process-audio', audioBuffer)
    ↓
IPC Handler: porcupine:process-audio
    ↓
Backend: PorcupineWakeWordService.processAudio()
    ↓
Porcupine processes frames (512 samples @ 16kHz)
    ↓
If detected → Emits 'wake-word:detected' and 'wake-word:activated'
    ↓
IPC Event Forwarding: porcupine:wake-word-activated
    ↓
Renderer: window.voiceAPI.on('wake-word:activated')
    ↓
Automatically calls startListening() → Activates STT pipeline
```

### 2. Audio Capture Flow (STT)

```
Microphone (48kHz)
    ↓
getUserMedia() → micStream
    ↓
AudioContext (48kHz) → audioContext
    ↓
AudioWorkletNode (sendToWakeWord: false)
    ↓
audio-capture-processor.js
    ↓
Processes audio chunks (Int16 PCM @ 16kHz resampled)
    ↓
Renderer: window.voiceAPI.sendAudio(audioData)
    ↓
Preload: ipcRenderer.invoke('cartesia:send-audio', audioBuffer)
    ↓
IPC Handler: cartesia:send-audio
    ↓
Backend: CartesiaBidirectionalClient.sendAudio()
    ↓
Cartesia STT WebSocket
    ↓
Real-time transcript events
    ↓
VoiceBridgeService handles transcript
    ↓
Ollama AI processing
    ↓
Cartesia TTS generation
    ↓
Audio playback to speakers
```

## Integration Points

### Front-End (Renderer)

**File**: `public/renderer.js`

#### Wake Word Setup
- `setupWakeWordDetection()` - Initializes wake word event listeners
- `startContinuousWakeWordDetection()` - Starts wake word audio pipeline
- `stopContinuousWakeWordDetection()` - Stops wake word detection
- `restartWakeWordDetection()` - Restarts after conversation

#### Event Handlers
- `wake-word:initialized` → Starts continuous detection
- `wake-word:detected` → Updates UI status
- `wake-word:activated` → **Automatically starts listening** (bridges to STT)
- `wake-word:error` → Error handling

#### Audio Capture Setup
- `setupAudioInput()` - Sets up STT audio pipeline (48kHz)
- `startListening()` - Activates STT pipeline
- `stopListening()` - Stops STT pipeline

### AudioWorklet Processor

**File**: `public/audio-capture-processor.js`

#### Dual Mode Support
- `sendToWakeWord: true` → Routes to wake word service
- `sendToWakeWord: false` → Routes to STT service

#### Processing
- Resamples to target sample rate (16kHz for wake word, 16kHz for STT)
- Converts Float32 to Int16 PCM
- Buffers audio in 4096-sample chunks (~85ms)
- Includes `sendToWakeWord` flag in audio messages

### IPC Bridge (Preload)

**File**: `preload.cjs`

#### Wake Word API
- `window.wakeWordAPI.sendAudioToWakeWord(audioBuffer)` → `porcupine:process-audio`
- `window.wakeWordAPI.checkWakeWordStatus()` → `porcupine:get-status`
- Event listeners for wake word events

#### Voice API
- `window.voiceAPI.sendAudioToWakeWord(audioBuffer)` → Forwards to `wakeWordAPI`
- `window.voiceAPI.sendAudio(audioBuffer)` → `cartesia:send-audio`
- `window.voiceAPI.startListening()` → `voice-bridge:start-listening`
- Event listeners for all voice events including wake word

### Back-End (Main Process)

**File**: `src/main.js`

#### Service Initialization
- PorcupineWakeWordService initialized with access key and keyword
- VoiceBridgeService initialized with Cartesia and Ollama
- IPC handlers registered early (before window loads)

**File**: `ipc/porcupine-ipc-handlers.js`

#### IPC Handlers
- `porcupine:process-audio` - Processes audio for wake word detection
- `porcupine:get-status` - Returns service status
- Event forwarding: `wake-word:detected`, `wake-word:activated`, `wake-word:initialized`, `wake-word:error`

**File**: `ipc/voice-bridge-ipc-handlers.js`

#### IPC Handlers
- `voice-bridge:start-listening` - Starts STT listening
- `voice-bridge:stop-listening` - Stops STT listening
- `voice-bridge:process-text` - Processes text messages
- Event forwarding: All voice bridge events

**File**: `ipc/cartesia-ipc-handlers.js`

#### IPC Handlers
- `cartesia:send-audio` - Sends audio to STT
- `cartesia:stt:stop` - Stops STT
- Event forwarding: Transcript and audio events

## Key Integration Features

### 1. Automatic Wake Word Activation
When wake word is detected:
1. Wake word detection stops (prevents interference)
2. UI updates to show activation
3. **Automatically starts listening** (bridges to STT)
4. Grace period prevents false triggers (2 seconds)

### 2. Grace Period
- Tracks wake word activation time
- Ignores empty transcripts within 2 seconds
- Prevents false triggers from wake word echo

### 3. Auto-Restart Wake Word
- After conversation completes (TTS done)
- Waits 1 second before restarting
- Only restarts if not already listening

### 4. Dual Pipeline Independence
- Wake word pipeline runs continuously (16kHz)
- STT pipeline runs on-demand (48kHz)
- Both can run simultaneously without interference
- Separate microphone streams prevent conflicts

### 5. Event-Driven Architecture
- All communication via events
- Front-end listens for backend events
- Backend forwards service events to front-end
- Real-time bidirectional communication

## State Management

### Wake Word State
- `wakeWordDetectionActive` - Whether detection is running
- `wakeWordMicStream` - Microphone stream (16kHz)
- `wakeWordAudioContext` - AudioContext (16kHz)
- `wakeWordAudioWorkletNode` - AudioWorklet node
- `wakeWordActivationTime` - Last activation timestamp

### STT State
- `isListening` - Whether STT is active
- `micStream` - Microphone stream (48kHz)
- `audioContext` - AudioContext (48kHz)
- `audioWorkletNode` - AudioWorklet node

## Error Handling

### Wake Word Errors
- Service not initialized → Warning, continues without wake word
- Package not installed → Error event, graceful degradation
- No API key → Error event, wake word disabled
- Audio processing errors → Logged, continues processing

### STT Errors
- Microphone access denied → Error message to user
- AudioWorklet load failure → Error message
- IPC communication errors → Logged, retry logic

## Testing Checklist

- [x] Wake word service initializes on startup
- [x] Wake word audio pipeline starts automatically
- [x] Audio chunks sent to Porcupine service
- [x] Wake word detection triggers activation
- [x] Activation automatically starts listening
- [x] STT pipeline activates correctly
- [x] Audio routes to Cartesia STT
- [x] Transcripts received and processed
- [x] Wake word restarts after conversation
- [x] Grace period prevents false triggers
- [x] Both pipelines run simultaneously
- [x] IPC events forwarded correctly
- [x] Error handling works gracefully

## File Structure

```
public/
  ├── renderer.js              # Front-end logic, wake word setup
  ├── audio-capture-processor.js  # AudioWorklet processor (dual mode)
  └── audio-playback-processor.js # TTS playback processor

preload.cjs                    # IPC bridge (exposes APIs)

src/
  ├── main.js                 # Service initialization
  └── services/
      └── hardware/
          └── porcupineWakeWord.js  # Wake word service

ipc/
  ├── porcupine-ipc-handlers.js    # Wake word IPC handlers
  ├── voice-bridge-ipc-handlers.js # Voice bridge IPC handlers
  └── cartesia-ipc-handlers.js     # Cartesia IPC handlers
```

## Summary

The microphone is now **fully integrated, bridged, and connected** to:
- ✅ **Wake Word Detection** - Continuous background detection
- ✅ **Audio Capture** - Real-time STT processing
- ✅ **Front-End** - Complete UI integration with event handling
- ✅ **Back-End** - All services connected via IPC

The system uses a dual-pipeline architecture that allows wake word detection and STT to run simultaneously without interference, with automatic activation bridging between the two systems.

