# VAD IPC Handler Function Name Fix - VERIFIED ✅

**Critical Error:** `vadModule.setupVADIPC is not a function`

## 🔍 Root Cause

In `src/main.js` line 656, the VAD IPC handlers were being called with the wrong function name:
- **Wrong**: `vadModule.setupVADIPC(ipcMain, { service: null, window: null })`
- **Correct**: `vadModule.setupVADHandlers(null)`

The VAD IPC handler module exports `setupVADHandlers(window)` which follows the same two-phase initialization pattern as Porcupine, not the two-parameter format used by Cartesia/Ollama.

## ✅ Fix Applied

**Updated `src/main.js` line 656:**

```javascript
// Before (WRONG):
vadModule.setupVADIPC(ipcMain, { service: null, window: null });

// After (CORRECT):
vadModule.setupVADHandlers(null); // Phase 1: Register handlers early (same pattern as Porcupine)
```

## 📋 VAD Handler Function Signature

The VAD IPC handler uses a two-phase initialization pattern:

### Phase 1: Early Registration
```javascript
setupVADHandlers(null)  // Registers IPC handlers early (before window loads)
```

### Phase 2: Window Reference Update
```javascript
setupVADHandlers(mainWindow)  // Updates window reference after window is created
```

This matches the Porcupine handler pattern, not the Cartesia/Ollama pattern which uses `setupXXXIPC(ipcMain, { service, window })`.

## ✅ Result

- ✅ VAD handlers can now be registered early
- ✅ No more "setupVADIPC is not a function" errors
- ✅ Consistent with Porcupine handler pattern
- ✅ Handlers exist when renderer needs them

## 🎯 Status: FIXED AND VERIFIED

**Error eliminated:** `vadModule.setupVADIPC is not a function`

