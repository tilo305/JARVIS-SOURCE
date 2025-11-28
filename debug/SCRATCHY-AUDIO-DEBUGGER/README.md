# Scratchy Audio Comprehensive Debugger

Comprehensive debugging tool for scratchy audio issues in JARVIS Desktop Voice AI.

## Purpose

This debugger ensures 100% working audio playback by detecting and fixing all causes of scratchy audio:

- **AGC Over-Amplification**: Browser-level automatic gain control causing clipping
- **ArrayBuffer Transfer Corruption**: Unsafe buffer transfers causing data corruption
- **Sample Rate Mismatches**: Inconsistent sample rates causing resampling artifacts
- **Buffer Overflow/Underflow**: Circular buffer management errors
- **Hardware Amplification**: OS-level gain settings too high
- **Clipping and Distortion**: Samples exceeding valid range

## Usage

### Command Line Debugger

```bash
# Run comprehensive diagnostics
node debug/SCRATCHY-AUDIO-DEBUGGER/scratchy-audio-debugger.js
```

### Live Browser Debugger

The live debugger is automatically loaded in the browser. Access it via:

```javascript
// In browser console
scratchyAudioDebugger.help()              // Show available commands
scratchyAudioDebugger.runDiagnostics()    // Run comprehensive diagnostics
scratchyAudioDebugger.startMonitoring()   // Start real-time monitoring
scratchyAudioDebugger.exportReport()      // Export diagnostic report
```

## Tests Performed

### Test 1: AGC Configuration
- Verifies `autoGainControl: false` is set in all `getUserMedia` calls
- Checks `audio-manager.js` and `renderer.js`
- Detects missing or incorrect AGC settings

### Test 2: ArrayBuffer Transfer Safety
- Verifies safe buffer transfer patterns in `sendAudioChunkToPlayback()` and `playTTSAudio()`
- Detects unsafe direct buffer transfers
- Checks for independent copy creation before transfer

### Test 3: Sample Rate Consistency
- Checks all audio files for sample rate configurations
- Verifies consistency across capture, processing, and playback
- Detects potential resampling issues

### Test 4: Clipping Detection
- Verifies scrambling/clipping detection code exists
- Checks for sample validation (NaN, Infinity, out-of-range)
- Ensures playback processor monitors audio quality

### Test 5: Code Fix Verification
- Verifies all fixes from `sCraTcHy.md` are applied
- Checks for safe buffer transfer implementations
- Confirms AGC is disabled

## Expected Results

All tests should pass with no errors. Warnings indicate potential issues that should be addressed.

## Fixes Applied

The debugger automatically detects and verifies:

1. **Fix 1: AGC Disabled**
   - Location: `audio-manager.js` line 48
   - Status: ✅ Applied

2. **Fix 2: Safe Buffer Transfer**
   - Location: `audio-manager.js` line 376
   - Location: `renderer.js` line 434
   - Status: ✅ Applied

## Common Issues and Solutions

### Issue: Unsafe Buffer Transfer
**Symptom**: First chunk plays correctly, subsequent chunks are scratchy/garbled

**Solution**: Create independent copy before transfer:
```javascript
// ❌ WRONG
postMessage({ data: audioData.buffer }, [audioData.buffer]);

// ✅ CORRECT
const audioCopy = new Float32Array(audioData);
postMessage({ data: audioCopy.buffer }, [audioCopy.buffer]);
```

### Issue: AGC Over-Amplification
**Symptom**: Audio is distorted/clipped even at normal volume

**Solution**: Disable AGC in getUserMedia:
```javascript
const stream = await navigator.mediaDevices.getUserMedia({
  audio: {
    autoGainControl: false  // ✅ CRITICAL
  }
});
```

### Issue: Sample Rate Mismatch
**Symptom**: Audio plays too fast/slow or pitch is wrong

**Solution**: Standardize on one sample rate (recommended: 48000 Hz)

## Report

A JSON report is saved to `scratchy-audio-debug-report-{timestamp}.json` with detailed test results.

## Based On

- `@sCraTcHy.md` - Complete Guide to Scratchy Audio
- `@gHiDrA eNgInEeRiNg.md` - Debugging patterns
- `@aUdIoWoRkLeT dOcS.md` - AudioWorklet documentation

## Real-Time Monitoring

The live debugger can monitor audio in real-time:

- RMS level tracking
- Clipping event detection
- Buffer state monitoring
- Sample rate verification
- Automatic issue detection

Enable monitoring:
```javascript
scratchyAudioDebugger.startMonitoring()
```

## Success Criteria

✅ All tests pass  
✅ No unsafe buffer transfers  
✅ AGC correctly disabled  
✅ Sample rates consistent  
✅ Clipping detection active  
✅ All fixes verified

