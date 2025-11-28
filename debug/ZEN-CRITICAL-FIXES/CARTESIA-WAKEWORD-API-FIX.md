# Critical API Fixes - Cartesia & Wake Word API

## Date: November 27, 2025

## Issues Fixed

### Issue 1: "Cartesia API not available" (cartesia-disconnect-debugger.js:71)

**Root Cause:** The `cartesiaAPI` was never exposed in `preload.cjs`. The debugger at line 71 checks `window.cartesiaAPI` but this API was missing from the preload script.

**Fix Applied:** Added complete `cartesiaAPI` to `src/preload.cjs` with all Cartesia IPC methods:
- Connection management: `initialize`, `connect`, `disconnect`, `getStatus`, `getStats`
- STT operations: `stt.start`, `stt.stop`, `stt.sendAudio`, `stt.finalize`, `stt.getTranscript`, `stt.clearTranscript`
- TTS operations: `tts.speak`, `tts.cancel`
- Event listeners: `on()`, `removeListener()`

**File Modified:** `src/preload.cjs` (lines 91-168)

---

### Issue 2: "wakeWordAPI not available - wake word detection disabled" (preload.cjs:241)

**Root Cause:** Inside `voiceAPI.sendAudioToWakeWord()` and related methods, the code was trying to access `window.wakeWordAPI`. However, in the preload script context, `window` APIs exposed via `contextBridge.exposeInMainWorld()` are NOT available to the preload script itself - they only become available in the renderer process.

**Fix Applied:** Changed all `window.wakeWordAPI` references in `voiceAPI` to use `ipcRenderer.invoke()` directly:

1. `voiceAPI.sendAudioToWakeWord()` - Now uses `ipcRenderer.invoke('porcupine:process-audio', audioBuffer)` directly
2. `voiceAPI.checkWakeWordStatus()` - Now uses `ipcRenderer.invoke('porcupine:get-status')` directly
3. `voiceAPI.on()` for wake-word events - Now handles wake word events via IPC directly
4. `voiceAPI.removeListener()` for wake-word events - Now removes wake word event listeners via IPC directly

**File Modified:** `src/preload.cjs` (lines 316-339, 464-480, 505-518)

---

## Technical Explanation

### Why `window.wakeWordAPI` Failed in Preload

The Electron preload script runs in a special context between the main process and renderer process. When you call:

```javascript
contextBridge.exposeInMainWorld('wakeWordAPI', { ... });
```

This exposes `wakeWordAPI` to the **renderer's** `window` object, NOT to the preload script's context. The preload script cannot access APIs it exposes via `contextBridge` - those are only available after the renderer context is created.

### Correct Pattern

**WRONG (in preload context):**
```javascript
// This fails because window.wakeWordAPI doesn't exist in preload
if (window.wakeWordAPI) {
  return window.wakeWordAPI.sendAudioToWakeWord(audioBuffer);
}
```

**CORRECT (in preload context):**
```javascript
// Use ipcRenderer directly since we're in preload context
return await ipcRenderer.invoke('porcupine:process-audio', audioBuffer);
```

---

## Verification

After applying these fixes:
1. `window.cartesiaAPI` will be available in renderer - ✅
2. `window.wakeWordAPI` will be available in renderer - ✅
3. `voiceAPI.sendAudioToWakeWord()` will work correctly - ✅
4. `voiceAPI.checkWakeWordStatus()` will work correctly - ✅
5. Wake word event listeners will work correctly - ✅

---

## Files Changed

1. `src/preload.cjs` - Added cartesiaAPI, fixed wakeWordAPI references in voiceAPI

## Console Warnings After Fix

The following warnings should NO LONGER appear:
- ❌ `Cartesia API not available`
- ❌ `wakeWordAPI not available - wake word detection disabled`

Instead, you should see:
- ✅ `Preload: Real-time voice APIs exposed to renderer`
- ✅ `Preload: Cartesia API exposed to renderer`
- ✅ `Preload: Wake word API exposed to renderer`
