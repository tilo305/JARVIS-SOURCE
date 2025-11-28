# Wake Word Microphone Connection Verifier

## Overview

Comprehensive tool to verify that the microphone is **fully connected, integrated, bridged, and working correctly** with the wake word detection system.

## What It Tests

The verifier tests the complete connection chain from microphone to wake word detection:

1. **Microphone Access** - Can the app access the microphone?
2. **AudioContext Creation** - Is the 16kHz AudioContext created correctly?
3. **AudioWorklet Setup** - Is the audio capture processor loaded and configured?
4. **Audio Routing** - Is the `sendToWakeWord` flag routing audio correctly?
5. **IPC Bridge** - Is the preload script bridging frontend to backend?
6. **Backend Service** - Is the Porcupine service initialized and accessible?
7. **Event Forwarding** - Are wake word events being forwarded from backend to frontend?
8. **End-to-End Connection** - Complete flow: microphone → AudioWorklet → IPC → backend

## Usage

### Automatic (Recommended)

The verifier auto-runs when the page loads. Just open the app and check the console.

### Manual

```javascript
// Run all tests
await window.WAKE_WORD_MICROPHONE_CONNECTION_VERIFIER.runAllTests();

// Run individual tests
await window.WAKE_WORD_MICROPHONE_CONNECTION_VERIFIER.testMicrophoneAccess();
await window.WAKE_WORD_MICROPHONE_CONNECTION_VERIFIER.testAudioContext();
await window.WAKE_WORD_MICROPHONE_CONNECTION_VERIFIER.testAudioWorklet();
await window.WAKE_WORD_MICROPHONE_CONNECTION_VERIFIER.testAudioRouting();
await window.WAKE_WORD_MICROPHONE_CONNECTION_VERIFIER.testIPCBridge();
await window.WAKE_WORD_MICROPHONE_CONNECTION_VERIFIER.testBackendService();
await window.WAKE_WORD_MICROPHONE_CONNECTION_VERIFIER.testEventForwarding();
await window.WAKE_WORD_MICROPHONE_CONNECTION_VERIFIER.testEndToEnd();
```

## Expected Results

### ✅ All Tests Passing

```
✅ MICROPHONE ACCESS: SUCCESS
✅ AUDIOCONTEXT CREATION: SUCCESS
✅ AUDIOWORKLET SETUP: SUCCESS
✅ AUDIO ROUTING: SUCCESS
✅ IPC BRIDGE: SUCCESS
✅ BACKEND SERVICE: SUCCESS
✅ EVENT FORWARDING: SUCCESS
✅ END-TO-END CONNECTION: SUCCESS

📈 SUMMARY: 8/8 tests passed
✅ ALL CONNECTIONS VERIFIED - Microphone is fully connected to wake word!
```

### ⚠️ Common Issues

#### IPC Handler Not Registered
```
❌ IPC BRIDGE: FAILED
   ❌ IPC handler not registered
   Error: No handler registered for 'porcupine:get-status'
   Fix: Ensure IPC handlers are registered early in main.js
```

**Fix**: IPC handlers must be registered before window loads. Check `src/main.js` line 415-492.

#### Backend Service Not Initialized
```
⚠️ BACKEND SERVICE: WARNING
   ⚠️ Backend service exists but not initialized
   Error: Porcupine service not initialized
```

**Fix**: Check that Porcupine service is initialized in `src/main.js` and that `PICOVOICE_ACCESS_KEY` is set.

#### Microphone Permission Denied
```
❌ MICROPHONE ACCESS: FAILED
   ❌ Failed to access microphone: NotAllowedError
   Permission denied: true
```

**Fix**: Grant microphone permissions in browser/Electron settings.

## Connection Chain Verified

```
┌─────────────────┐
│   Microphone    │
└────────┬────────┘
         │ getUserMedia()
         ▼
┌─────────────────┐
│  MediaStream    │ (16kHz, mono)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  AudioContext   │ (16kHz)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ AudioWorkletNode│ (sendToWakeWord: true)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│audio-capture-   │
│processor.js     │
└────────┬────────┘
         │ postMessage({type: 'audio', sendToWakeWord: true})
         ▼
┌─────────────────┐
│  renderer.js    │
│  onmessage()    │
└────────┬────────┘
         │ window.voiceAPI.sendAudioToWakeWord()
         ▼
┌─────────────────┐
│  preload.js     │
│  IPC Bridge     │
└────────┬────────┘
         │ ipcRenderer.invoke('porcupine:process-audio')
         ▼
┌─────────────────┐
│  IPC Handler    │
│  porcupine-ipc- │
│  handlers.js    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Porcupine       │
│ Service         │
└────────┬────────┘
         │ processAudio()
         ▼
┌─────────────────┐
│ Wake Word       │
│ Detection       │
└─────────────────┘
```

## Files Modified/Fixed

This verifier ensures the following fixes are working:

1. ✅ **Service Import Path** - `src/main.js` line 188: Fixed import path to `../services/hardware/porcupineWakeWord.js`
2. ✅ **IPC Handler Name** - `src/preload.js` and `src/preload.cjs`: Fixed `porcupine:status` → `porcupine:get-status`
3. ✅ **Audio Routing Flag** - `public/audio-capture-processor.js`: Ensures `sendToWakeWord` flag is set and checked
4. ✅ **IPC Handler Registration** - `src/main.js`: Handlers registered early (before window loads)

## Troubleshooting

### If microphone test fails:
- Check browser permissions
- Verify microphone is connected and working
- Check system audio settings

### If AudioWorklet test fails:
- Verify `audio-capture-processor.js` exists in `public/` directory
- Check browser console for module loading errors
- Ensure CSP allows loading AudioWorklet modules

### If IPC bridge test fails:
- Check that preload script is loaded (`window.wakeWordAPI` exists)
- Verify IPC handlers are registered early in main.js
- Check Electron DevTools for IPC errors

### If backend service test fails:
- Verify Porcupine service is initialized in main.js
- Check `PICOVOICE_ACCESS_KEY` is set in `.env`
- Check backend logs for initialization errors

### If end-to-end test fails:
- Run individual tests to identify the failing component
- Check console for detailed error messages
- Verify all previous tests pass first

## Integration

To include this verifier in your app:

1. Copy `wake-word-microphone-connection-verifier.js` to `public/debuggers/`
2. Add to `public/index.html`:
```html
<script src="debuggers/wake-word-microphone-connection-verifier.js"></script>
```

Or include it conditionally:
```html
<script>
  if (window.location.search.includes('verify')) {
    const script = document.createElement('script');
    script.src = 'debuggers/wake-word-microphone-connection-verifier.js';
    document.head.appendChild(script);
  }
</script>
```

Then access via: `http://localhost:3000/?verify`

