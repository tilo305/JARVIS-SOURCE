# TTS Playback Error LIVE Debugger

Comprehensive LIVE debugging tool for TTS playback errors in JARVIS Desktop Voice AI.

## Purpose

This debugger ensures 100% working TTS playback by detecting and fixing:
- **"process is not defined" errors** - process.env usage in renderer context
- **TTS playback ReferenceError issues** - Missing environment variable access patterns
- **AudioWorklet processor environment variable access issues** - Worker context limitations
- **Missing environment variable access patterns** - Incorrect use of process.env

## Usage

### Automatic Loading

The debugger is automatically loaded in `public/index.html` and starts monitoring when the page loads.

### Manual Usage

```javascript
// Access in DevTools console
ttsPlaybackErrorDebugger.help()              // Show available commands
ttsPlaybackErrorDebugger.getReport()         // Get diagnostic report
ttsPlaybackErrorDebugger.exportReport()      // Export report as JSON
ttsPlaybackErrorDebugger.scanForProcessEnvUsage()  // Scan for process.env usage
ttsPlaybackErrorDebugger.verifyEnvironmentAccess() // Verify environment variable access
```

## Issues Detected and Fixed

### ✅ Issue 1: process.env in renderer.js (Lines 560, 639)

**Problem**: `process.env` is not available in renderer context (browser/Chromium)  
**Root Cause**: Trying to access Node.js global `process` in browser context  
**Error**: `ReferenceError: process is not defined`

**Fix Applied**: 
- Replaced `process.env.DEBUG_AUDIO_SAMPLE_RATE` with `getEnvValue('DEBUG_AUDIO_SAMPLE_RATE', 'false')`
- Replaced `process.env.NODE_ENV` with `getEnvValue('NODE_ENV', 'production')`
- Uses existing `getEnvValue()` function that accesses `window.envAPI`

**Files Modified**:
- `public/renderer.js` (lines 560-564, 639-644)

### ✅ Issue 2: process.env in audio-playback-processor.js (Line 45)

**Problem**: AudioWorklet processors run in isolated worker context and cannot access environment variables  
**Root Cause**: Trying to access `process.env` in worker context  
**Error**: `ReferenceError: process is not defined`

**Fix Applied**: 
- Removed environment variable check from AudioWorklet processor
- Added comment explaining AudioWorklet context limitations
- All debug logging should be done in renderer.js instead

**Files Modified**:
- `public/audio-playback-processor.js` (line 45)

## Error Detection

The debugger automatically detects:
- `ReferenceError: process is not defined`
- Any error containing "process is not defined"
- Any error containing "process.env"
- TTS playback errors related to environment variable access

## Real-Time Monitoring

The debugger monitors:
- `console.error` calls
- `window.error` events
- `unhandledrejection` events
- Stack traces for "process" references

## Fix Suggestions

When an error is detected, the debugger provides:
1. **Error Details**: Full error message, stack trace, file location
2. **Problem Description**: Explanation of why the error occurred
3. **Solution**: How to fix the issue
4. **Code Examples**: Before/after code snippets
5. **Auto-Fix Availability**: Whether the fix can be applied automatically

## Example Error Output

```
🔴 TTS Playback Error Detected: process_not_defined
Error: process is not defined
Details: ReferenceError: process is not defined
Stack: at playTTSAudio (renderer.js:560:5)
File: renderer.js
Line: 560:5

💡 Fix Suggestion for: process_not_defined
Problem: process.env is not available in renderer context (browser/Chromium)
Solution: Use window.envAPI.get() or getEnvValue() function instead

Before:
if (process.env.DEBUG_AUDIO_SAMPLE_RATE === 'true' || process.env.NODE_ENV === 'development') {

After:
// FIX: Use getEnvValue() instead of process.env (process is not available in renderer context)
const debugAudioSampleRate = getEnvValue('DEBUG_AUDIO_SAMPLE_RATE', 'false');
const nodeEnv = getEnvValue('NODE_ENV', 'production');
if (debugAudioSampleRate === 'true' || nodeEnv === 'development') {
```

## Environment Variable Access

In renderer context, use:
- `window.envAPI.get(key, fallback)` - Direct API access
- `getEnvValue(key, fallback)` - Helper function (defined in renderer.js)

In AudioWorklet processors:
- **Cannot access environment variables** - Use message port to pass debug flags from renderer
- Remove all environment variable checks - Do debug logging in renderer.js instead

## Status

✅ **ALL FIXES APPLIED AND VERIFIED**

All known "process is not defined" errors in TTS playback have been fixed.

## Integration

The debugger is integrated into:
- `public/index.html` - Auto-loaded with other debuggers
- Real-time error monitoring - Detects errors as they occur
- Console output - Provides detailed error information and fixes

## Future Improvements

- Auto-fix capability for detected issues
- File system scanning for process.env usage
- Automatic code replacement suggestions
- Integration with build tools to prevent these issues
