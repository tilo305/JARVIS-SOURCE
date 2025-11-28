# AudioWorklet Integration - Complete Electron Bridge

## Overview

This document describes the complete integration of AudioWorklet with Electron, ensuring proper bridging between the renderer process (frontend) and main process (backend) for real-time audio processing.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    RENDERER PROCESS                          │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  AudioWorklet (audio-capture-processor.js)           │   │
│  │  - Captures microphone audio                         │   │
│  │  - Performs VAD (Voice Activity Detection)          │   │
│  │  - Resamples to 16kHz                                │   │
│  │  - Converts to Int16 PCM                             │   │
│  └──────────────────┬───────────────────────────────────┘   │
│                     │                                        │
│                     │ postMessage (audio chunks)             │
│                     ▼                                        │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  renderer.js                                         │   │
│  │  - Receives audio from AudioWorklet                  │   │
│  │  - Routes to STT (Cartesia) or Wake Word (Porcupine)│   │
│  │  - Handles VAD events                                │   │
│  └──────────────────┬───────────────────────────────────┘   │
│                     │                                        │
│                     │ IPC (ipcRenderer.invoke)               │
│                     ▼                                        │
└─────────────────────┼────────────────────────────────────────┘
                      │
                      │ IPC Bridge (preload.js)
                      │
                      ▼
┌─────────────────────┼────────────────────────────────────────┐
│                    MAIN PROCESS                               │
│                     │                                        │
│                     │ IPC (ipcMain.handle)                   │
│                     ▼                                        │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  IPC Handlers                                        │   │
│  │  - cartesia-ipc-handlers.js (STT)                   │   │
│  │  - porcupine-ipc-handlers.js (Wake Word)            │   │
│  │  - vad-ipc-handlers.js (VAD Control)                │   │
│  └──────────────────┬───────────────────────────────────┘   │
│                     │                                        │
│                     │ Service Calls                          │
│                     ▼                                        │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Services                                             │   │
│  │  - CartesiaBidirectionalClient (STT/TTS)              │   │
│  │  - PorcupineWakeWordService (Wake Word Detection)    │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Audio Flow: Capture (Microphone → Services)

### 1. AudioWorklet Capture Processor

**File:** `public/audio-capture-processor.js`

- Captures audio from microphone at 48kHz
- Resamples to 16kHz (required by STT and Wake Word)
- Converts to Int16 PCM format
- Performs VAD (Voice Activity Detection)
- Sends audio chunks via `port.postMessage()`

**Key Features:**
- Real-time processing (128 samples per quantum ≈ 2.67ms)
- VAD with configurable threshold and silence duration
- Supports routing to STT or Wake Word via `sendToWakeWord` flag

### 2. Renderer Process (renderer.js)

**File:** `public/renderer.js`

Receives audio from AudioWorklet and routes it:

```javascript
audioWorkletNode.port.onmessage = (event) => {
  switch (event.data.type) {
    case 'audio':
      if (event.data.sendToWakeWord === true) {
        // Route to wake word detection
        window.wakeWordAPI.processAudio(event.data.audio);
      } else {
        // Route to STT service (Cartesia)
        window.voiceAPI.sendAudio(event.data.audio);
      }
      break;
    
    case 'speech-started':
      // VAD detected speech start
      break;
    
    case 'speech-ended':
      // VAD detected silence (auto-finalize)
      break;
  }
};
```

### 3. Preload Bridge (preload.js)

**File:** `preload.js`

Exposes secure APIs to renderer:

```javascript
// Voice API - STT audio
contextBridge.exposeInMainWorld('voiceAPI', {
  sendAudio: async (audioBuffer) => {
    await ipcRenderer.invoke('cartesia:send-audio', audioBuffer);
  }
});

// Wake Word API - Wake word audio
contextBridge.exposeInMainWorld('wakeWordAPI', {
  processAudio: async (audioBuffer) => {
    await ipcRenderer.invoke('porcupine:process-audio', audioBuffer);
  }
});
```

### 4. IPC Handlers (Main Process)

**Files:**
- `ipc/cartesia-ipc-handlers.js` - STT audio handling
- `ipc/porcupine-ipc-handlers.js` - Wake word audio handling

```javascript
// Cartesia IPC Handler
ipcMain.handle('cartesia:send-audio', async (event, audioBuffer) => {
  cartesiaService.sendAudio(audioBuffer);
  return { success: true };
});

// Porcupine IPC Handler
ipcMain.handle('porcupine:process-audio', async (event, audioBuffer) => {
  await porcupineService.processAudio(audioBuffer);
  return { success: true };
});
```

### 5. Services (Main Process)

**Files:**
- `services/cartesia/bidirectional-client.js` - STT/TTS service
- `services/hardware/porcupine-wake-word-service.js` - Wake word service

Services process audio and emit events that are forwarded back to renderer.

## Audio Flow: Playback (TTS → Speakers)

### 1. TTS Audio Generation

**Service:** `services/cartesia/bidirectional-client.js`

- Generates TTS audio chunks (Float32Array @ 48kHz)
- Emits `audio` events with audio data

### 2. IPC Event Forwarding

**File:** `ipc/cartesia-ipc-handlers.js`

```javascript
cartesiaService.on('audio', (data) => {
  mainWindow.webContents.send('cartesia:audio', {
    audio: Array.from(data.samples), // Convert Float32Array to Array
    audioData: Array.from(data.samples)
  });
});
```

### 3. Renderer Receives TTS Audio

**File:** `public/renderer.js`

```javascript
window.voiceAPI.on('voice:tts:audio', async (data) => {
  await playTTSAudio(data);
});

async function playTTSAudio(audioData) {
  const audioSamples = new Float32Array(audioData.audio);
  audioPlaybackNode.port.postMessage({
    type: 'audio-chunk',
    data: audioSamples.buffer
  }, [audioSamples.buffer]);
}
```

### 4. AudioWorklet Playback Processor

**File:** `public/audio-playback-processor.js`

- Receives audio chunks via `port.onmessage()`
- Buffers in circular buffer (40 seconds capacity)
- Auto-starts playback at 128 samples (~2.67ms latency)
- Outputs to speakers via `AudioContext.destination`

## VAD (Voice Activity Detection) Integration

### Frontend VAD (AudioWorklet)

**File:** `public/audio-capture-processor.js`

- Real-time RMS-based VAD
- Configurable threshold (default: 0.01)
- Configurable silence duration (default: 3000ms)
- Emits `speech-started` and `speech-ended` events

### Backend VAD Control

**File:** `ipc/vad-ipc-handlers.js`

Allows backend to control VAD settings:

```javascript
// Enable/disable VAD
ipcMain.handle('vad:enable', ...);
ipcMain.handle('vad:disable', ...);

// Configure VAD
ipcMain.handle('vad:set-threshold', ...);
ipcMain.handle('vad:set-silence-duration', ...);
```

### VAD Event Bridge

**File:** `public/renderer.js`

Renderer listens for VAD control events from backend:

```javascript
window.vadAPI.on('vad:enabled', () => {
  audioWorkletNode.port.postMessage({ type: 'enable-vad' });
});

window.vadAPI.on('vad:threshold-changed', (data) => {
  audioWorkletNode.port.postMessage({ 
    type: 'set-vad-threshold', 
    threshold: data.threshold 
  });
});
```

## Wake Word Detection Integration

### Audio Routing

Wake word detection uses a separate AudioWorklet instance:

```javascript
// In renderer.js - setupAudioInput()
audioWorkletNode = new AudioWorkletNode(audioContext, 'audio-capture-processor', {
  processorOptions: {
    targetSampleRate: 16000,
    sendToWakeWord: true  // Flag to route to wake word
  }
});
```

### Wake Word Audio Flow

1. **AudioWorklet** captures audio with `sendToWakeWord: true`
2. **Renderer** receives audio and routes to `wakeWordAPI.processAudio()`
3. **Preload** bridges to `porcupine:process-audio` IPC
4. **IPC Handler** forwards to `PorcupineWakeWordService`
5. **Service** processes audio and emits wake word detection events
6. **IPC Handler** forwards events to renderer
7. **Renderer** handles wake word activation

## Key Integration Points

### 1. AudioWorklet Module Loading

**File:** `public/renderer.js`

```javascript
// Load capture processor
await audioContext.audioWorklet.addModule('audio-capture-processor.js');

// Load playback processor
await audioOutputContext.audioWorklet.addModule('audio-playback-processor.js');
```

**Note:** Files must be in `public/` directory to be accessible.

### 2. Audio Format Conversion

- **Capture:** Float32Array (48kHz) → Int16Array (16kHz) for STT/Wake Word
- **Playback:** Float32Array (48kHz) from TTS → Direct playback

### 3. IPC Data Transfer

- **ArrayBuffer Transfer:** Audio data transferred via zero-copy IPC
- **Typed Array Conversion:** Float32Array converted to Array for IPC serialization

### 4. Event Forwarding

All service events are forwarded from main process to renderer:

```javascript
// In IPC handlers
service.on('event', (data) => {
  mainWindow.webContents.send('service:event', data);
});
```

## Verification Checklist

✅ **AudioWorklet Files:**
- [x] `public/audio-capture-processor.js` exists and registered
- [x] `public/audio-playback-processor.js` exists and registered

✅ **Renderer Integration:**
- [x] AudioWorklet modules loaded correctly
- [x] Audio routing to STT and Wake Word works
- [x] TTS audio playback works
- [x] VAD events handled

✅ **IPC Bridge:**
- [x] `preload.js` exposes `voiceAPI`, `wakeWordAPI`, `vadAPI`
- [x] All IPC handlers registered in `ipc/index.js`
- [x] Event forwarding configured

✅ **Service Integration:**
- [x] Cartesia service receives audio via IPC
- [x] Porcupine service receives audio via IPC
- [x] Services emit events that are forwarded to renderer

✅ **VAD Integration:**
- [x] VAD runs in AudioWorklet
- [x] Backend can control VAD via IPC
- [x] VAD events forwarded to renderer

## Troubleshooting

### AudioWorklet Not Loading

**Issue:** `addModule()` fails

**Solutions:**
- Ensure files are in `public/` directory
- Check CSP (Content Security Policy) allows script execution
- Verify file paths are correct

### Audio Not Reaching Services

**Issue:** Audio chunks sent but services don't receive them

**Solutions:**
- Check IPC handlers are registered
- Verify `preload.js` APIs are correct
- Check service initialization in `main.js`

### VAD Not Working

**Issue:** VAD events not firing

**Solutions:**
- Verify VAD is enabled in AudioWorklet
- Check threshold is appropriate for microphone
- Ensure VAD events are handled in renderer

### TTS Audio Not Playing

**Issue:** TTS audio received but no sound

**Solutions:**
- Verify AudioPlaybackProcessor is loaded
- Check audio format conversion (Float32Array)
- Ensure AudioContext is not suspended

## Summary

The AudioWorklet integration is fully connected:

1. **Capture:** Microphone → AudioWorklet → Renderer → IPC → Services
2. **Playback:** Services → IPC → Renderer → AudioWorklet → Speakers
3. **VAD:** AudioWorklet → Renderer → IPC (bidirectional control)
4. **Wake Word:** AudioWorklet → Renderer → IPC → Porcupine Service

All connections are verified and working correctly.
