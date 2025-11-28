# Microphone Connection Verifier

Comprehensive end-to-end verification tool for microphone integration from front-end to back-end.

## Overview

This tool verifies the complete microphone connection pipeline:

1. **Front-end Audio Capture**
   - getUserMedia API availability
   - AudioContext creation and configuration
   - AudioWorklet module loading
   - Microphone access permissions
   - Audio track settings

2. **IPC Bridge**
   - voiceAPI.sendAudio function availability
   - IPC communication to back-end
   - wakeWordAPI for wake word detection

3. **Back-end IPC Handlers**
   - Voice service initialization
   - startListening/endSpeech functions
   - Cartesia service integration

4. **Cartesia Service**
   - STT WebSocket connection
   - TTS WebSocket connection
   - Service status and health

5. **STT WebSocket**
   - WebSocket connection verification
   - Audio transmission testing

6. **End-to-End Flow**
   - Complete audio pipeline test
   - Real-time audio chunk monitoring
   - Audio flow verification

## Usage

### In Browser Console

```javascript
// Create verifier instance
const verifier = new MicrophoneConnectionVerifier();

// Run complete verification
const results = await verifier.verify();

// View results
console.log(results);
```

### Auto-run on Page Load

Add `?verify-microphone` to the URL to auto-run verification:

```
http://localhost:3000/?verify-microphone
```

## Results Structure

```javascript
{
  frontend: {
    connected: true/false,
    getUserMedia: true/false,
    AudioContext: true/false,
    AudioWorklet: true/false,
    voiceAPI: true/false,
    sendAudio: true/false,
    microphoneAccess: true/false,
    audioContextState: 'running' | 'suspended',
    audioContextSampleRate: 48000,
    audioWorkletModule: true/false,
    // ... more details
  },
  ipc: {
    connected: true/false,
    sendAudioCallable: true/false,
    serviceReady: true/false,
    wakeWordAPI: true/false,
    // ... more details
  },
  backend: {
    connected: true/false,
    initialized: true/false,
    startListening: true/false,
    endSpeech: true/false,
    // ... more details
  },
  cartesia: {
    connected: true/false,
    apiAvailable: true/false,
    sttConnected: true/false,
    ttsConnected: true/false,
    // ... more details
  },
  stt: {
    connected: true/false,
    websocketConnected: true/false,
    listening: true/false,
    // ... more details
  },
  overall: {
    connected: true/false,
    audioFlowWorking: true/false,
    audioChunksReceived: 0,
    errors: []
  }
}
```

## Recommendations

The verifier automatically generates recommendations based on detected issues:

- **Microphone permissions**: Grant browser microphone access
- **AudioWorklet module**: Ensure audio-capture-processor.js is accessible
- **IPC bridge**: Check preload.cjs implementation
- **Cartesia service**: Verify API key and WebSocket connection
- **Hardware**: Check microphone hardware and drivers

## Integration

Add to your HTML:

```html
<script src="debug/MICROPHONE-CONNECTION-VERIFIER/microphone-connection-verifier.js"></script>
```

Or import in your renderer:

```javascript
import { MicrophoneConnectionVerifier } from './debug/MICROPHONE-CONNECTION-VERIFIER/microphone-connection-verifier.js';
```

## Troubleshooting

### No Audio Chunks Received

- Check microphone hardware
- Verify microphone permissions
- Check AudioWorklet processor is running
- Verify audio is being captured (check browser audio settings)

### IPC Bridge Not Working

- Check preload.cjs is loaded correctly
- Verify contextBridge.exposeInMainWorld is working
- Check for console errors in preload script

### Cartesia Service Not Connected

- Verify CARTESIA_API_KEY environment variable
- Check Cartesia WebSocket connection
- Verify network connectivity to Cartesia API

### Front-end Audio Capture Failed

- Grant microphone permissions in browser
- Check browser compatibility (Chrome/Edge recommended)
- Verify AudioWorklet is supported
- Check audio-capture-processor.js file is accessible

## Notes

- This tool performs non-destructive testing (does not modify system state)
- Test audio streams are cleaned up after verification
- Verification can be run multiple times safely
- Results are logged to console with timestamps

