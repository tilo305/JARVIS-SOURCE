# Microphone to AudioWorklet Connection Verifier

## Overview
Comprehensive LIVE debugging tool to ensure microphone is fully connected, integrated, bridged, and connected correctly to AudioWorklet.

## Purpose
Verifies the complete audio pipeline from microphone to AudioWorklet to IPC backend:

```
Microphone → getUserMedia() → AudioContext → AudioWorklet Module → 
AudioWorkletNode → MediaStreamSource → Audio Graph Connection → 
Processor → Audio Data Flow → IPC → Backend
```

## Features

### 8-Step Verification Process

1. **Microphone Access**
   - Checks `getUserMedia` API support
   - Requests microphone stream
   - Verifies audio track settings
   - Confirms echo cancellation, noise suppression, AGC settings

2. **AudioContext**
   - Creates AudioContext with correct sample rate (48kHz)
   - Verifies AudioContext state
   - Resumes if suspended
   - Checks base latency

3. **AudioWorklet Module**
   - Verifies AudioWorklet API support
   - Loads `audio-capture-processor.js` module
   - Waits for module registration

4. **AudioWorkletNode**
   - Creates AudioWorkletNode with correct configuration
   - Verifies input/output channels
   - Sets up message handler

5. **Audio Graph Connection**
   - Creates MediaStreamSource from microphone stream
   - Connects source to AudioWorkletNode
   - Verifies connection integrity

6. **Processor State**
   - Starts AudioWorklet processor
   - Confirms capture started
   - Verifies processor is active

7. **Audio Data Flow**
   - Monitors for audio chunks from processor
   - Verifies audio data is flowing
   - Tracks chunk count and timing

8. **End-to-End Connection**
   - Verifies `window.voiceAPI` exists
   - Checks `sendAudio` method availability
   - Monitors IPC calls to backend
   - Confirms complete pipeline is working

## Usage

### In Browser Console

```javascript
// Start full verification
microphoneAudioworkletVerifier.start()

// Quick check of existing setup
microphoneAudioworkletVerifier.verifyExistingSetup()

// Cleanup resources
microphoneAudioworkletVerifier.cleanup()
```

### Integration in renderer.js

Add to `public/renderer.js`:

```javascript
// Load verifier
const verifierScript = document.createElement('script');
verifierScript.src = 'debug/MICROPHONE-AUDIOWORKLET-CONNECTION-VERIFIER/microphone-audioworklet-connection-verifier.js';
document.head.appendChild(verifierScript);

// After setupAudioInput completes
verifierScript.onload = () => {
  // Verify connection after setup
  setTimeout(() => {
    if (window.microphoneAudioworkletVerifier) {
      window.microphoneAudioworkletVerifier.verifyExistingSetup();
    }
  }, 2000);
};
```

## Output

### Success Example

```
🎤 MICROPHONE → AUDIOWORKLET CONNECTION VERIFIER
============================================================

Step 1: Verifying Microphone Access
  ✅ getUserMedia API available
  ✅ Microphone stream obtained
     Track ID: abc123
     Sample Rate: 48000
     Channel Count: 1
     Echo Cancellation: true
     Noise Suppression: true
     Auto Gain Control: false

Step 2: Verifying AudioContext
  ✅ AudioContext created
     State: running
     Sample Rate: 48000 Hz
     Base Latency: 5.33 ms

Step 3: Verifying AudioWorklet Module
  ✅ AudioWorklet API available
  📦 Loading audio-capture-processor.js...
  ✅ AudioWorklet module loaded

Step 4: Verifying AudioWorkletNode
  ✅ AudioWorkletNode created
     Processor Name: audio-capture-processor
     Number of Inputs: 1
     Number of Outputs: 0
     Channel Count: 1

Step 5: Verifying Audio Graph Connection
  ✅ MediaStreamSource created
  ✅ Audio graph connected:
     Microphone → MediaStreamSource → AudioWorkletNode

Step 6: Verifying Processor State
  🚀 Starting AudioWorklet processor...
  ✅ Processor started and capturing

Step 7: Verifying Audio Data Flow
  🎤 Listening for audio chunks (speak into microphone)...
  ⏱️ Waiting 5 seconds for audio data...
  ✅ Audio data flowing: 12 chunks received
     Last chunk: 3:45:23 PM

Step 8: Verifying End-to-End Connection
  ✅ voiceAPI available
  ✅ voiceAPI.sendAudio method available
  🔄 Monitoring IPC calls for 3 seconds...
  ✅ IPC connection active: 8 audio chunks sent to backend

============================================================
📊 VERIFICATION REPORT
============================================================
✅ Microphone Access
✅ AudioContext
✅ AudioWorklet Module
✅ AudioWorkletNode
✅ Audio Graph Connection
✅ Processor State
✅ Audio Data Flow
✅ End-to-End Connection

============================================================
✅ ALL CHECKS PASSED - Microphone fully connected to AudioWorklet!
============================================================
```

## Common Issues & Fixes

### Issue: Microphone Access Failed
**Fix:** Check browser permissions, ensure microphone is not in use by another app

### Issue: AudioContext Suspended
**Fix:** Verifier automatically resumes, but ensure user interaction has occurred

### Issue: AudioWorklet Module Not Loading
**Fix:** Check file path, ensure `audio-capture-processor.js` is accessible

### Issue: No Audio Chunks Received
**Fix:** 
- Check microphone is not muted
- Verify microphone is working in system settings
- Speak louder or closer to microphone
- Check audio track is active: `micStream.getAudioTracks()[0].enabled`

### Issue: IPC Calls Not Detected
**Fix:**
- Verify `window.voiceAPI` is initialized
- Check IPC handlers are registered in main process
- Ensure Cartesia service is connected

## Integration Points

### renderer.js
- Called after `setupAudioInput()` completes
- Verifies connection before starting listening

### audio-capture-processor.js
- Processor sends `capture-started` event when started
- Processor sends `audio` events with audio chunks

### preload.js
- `window.voiceAPI.sendAudio()` must be available
- IPC handler `cartesia:send-audio` must be registered

### ipc/cartesia-ipc-handlers.js
- Handler receives audio buffer and forwards to Cartesia STT

## Metrics Tracked

- `audioChunksReceived`: Number of audio chunks received from processor
- `lastAudioChunkTime`: Timestamp of last audio chunk
- `audioFlowActive`: Boolean indicating if audio is currently flowing
- `ipcCalls`: Number of IPC calls made to backend

## Notes

- Verification creates its own AudioContext and nodes (doesn't interfere with existing setup)
- Cleanup function stops all tracks and closes AudioContext
- Can be run multiple times safely
- Results stored in `window.microphoneAudioworkletVerificationResults`

