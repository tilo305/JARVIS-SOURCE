# How to Run the Microphone AudioWorklet Connection Verifier

## ✅ Verifier is Now Integrated!

The verifier has been automatically integrated into your Electron app. It will load when the app starts.

## Quick Start

### Option 1: Run in DevTools Console (Recommended)

1. **Start your Electron app**
   ```bash
   npm start
   ```

2. **Open DevTools** (F12 or Ctrl+Shift+I)

3. **Run the verifier:**
   ```javascript
   microphoneAudioworkletVerifier.start()
   ```

The verifier will automatically:
- ✅ Request microphone access
- ✅ Create AudioContext
- ✅ Load AudioWorklet module
- ✅ Create AudioWorkletNode
- ✅ Connect audio graph
- ✅ Start processor
- ✅ Monitor audio data flow
- ✅ Verify end-to-end IPC connection

### Option 2: Auto-Run on App Start

The verifier is already loaded automatically. To make it run automatically when the app starts, add this to your console or modify `renderer.js`:

```javascript
// Auto-run verifier after 3 seconds
setTimeout(() => {
  if (window.microphoneAudioworkletVerifier) {
    window.microphoneAudioworkletVerifier.start();
  }
}, 3000);
```

## What the Verifier Checks

1. **Microphone Access** - Verifies `getUserMedia()` works
2. **AudioContext** - Creates and verifies AudioContext state
3. **AudioWorklet Module** - Loads `audio-capture-processor.js`
4. **AudioWorkletNode** - Creates node with correct configuration
5. **Audio Graph Connection** - Connects microphone → source → worklet
6. **Processor State** - Starts processor and verifies it's capturing
7. **Audio Data Flow** - Monitors for audio chunks (speak into mic)
8. **End-to-End Connection** - Verifies IPC calls reach backend

## Expected Output

When you run `microphoneAudioworkletVerifier.start()`, you'll see:

```
🎤 MICROPHONE → AUDIOWORKLET CONNECTION VERIFIER
============================================================

Step 1: Verifying Microphone Access
  ✅ getUserMedia API available
  ✅ Microphone stream obtained
     Track ID: ...
     Sample Rate: 48000
     ...

Step 2: Verifying AudioContext
  ✅ AudioContext created
     State: running
     ...

... (8 steps total)

============================================================
📊 VERIFICATION REPORT
============================================================
✅ ALL CHECKS PASSED - Microphone fully connected to AudioWorklet!
============================================================
```

## Troubleshooting

### If microphone access fails:
- Check browser/system permissions
- Ensure microphone is not in use by another app
- Grant permissions when prompted

### If AudioContext is suspended:
- The verifier automatically resumes it
- Ensure user interaction has occurred (click somewhere first)

### If no audio chunks received:
- Speak into the microphone during the 5-second monitoring period
- Check microphone is not muted
- Verify microphone is working in system settings

### If IPC calls not detected:
- Ensure `window.voiceAPI` is initialized
- Check that IPC handlers are registered in main process
- Verify Cartesia service is connected

## Files Modified

- ✅ `public/renderer.js` - Added verifier loading code
- ✅ `public/debuggers/microphone-audioworklet-connection-verifier.js` - Verifier tool

## Next Steps

1. Start your Electron app
2. Open DevTools
3. Run: `microphoneAudioworkletVerifier.start()`
4. Review the verification report
5. Fix any issues found (see FIX-GUIDE.md)

The verifier is ready to use! 🎤✅

