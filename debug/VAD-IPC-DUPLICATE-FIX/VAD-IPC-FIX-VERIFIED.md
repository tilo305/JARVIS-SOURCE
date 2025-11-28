# VAD IPC Handler Duplicate Registration Fix - VERIFIED ✅

**Critical Error:** `Attempted to register a second handler for 'vad:enable'`

## 🔍 Root Cause

The VAD IPC handlers were being registered twice:
1. **Early Registration** (line 451 in `src/main.js`): `vadModule.setupVADHandlers(null)` - registers handlers early
2. **Service Initialization** (line 269 in `src/main.js`): `vadModule.setupVADHandlers(mainWindow)` - tries to register again

Unlike Porcupine handlers which have a `handlersRegistered` guard, VAD handlers didn't check if they were already registered, causing the duplicate registration error.

## ✅ Fix Applied

**Updated `ipc/vad-ipc-handlers.js` to use TWO-PHASE INITIALIZATION pattern (same as Porcupine/Cartesia):**

### Changes:

1. **Added `handlersRegistered` flag** to prevent duplicate registration
2. **Two-phase initialization**:
   - **Phase 1**: Register handlers early with `setupVADHandlers(null)` 
   - **Phase 2**: Update window reference with `setupVADHandlers(mainWindow)`
3. **Added logging** to track registration phases

### Code Changes:

```javascript
let handlersRegistered = false;

export function setupVADHandlers(window) {
  // Phase 2: Update window reference
  if (window !== null) {
    mainWindow = window;
    log.info('✅ VAD IPC: Window reference updated');
    return;
  }

  // Phase 1: Register handlers early (before service initializes)
  if (handlersRegistered) {
    log.warn('⚠️ VAD IPC: Handlers already registered, skipping...');
    return;
  }

  log.info('🚀 VAD IPC: Phase 1 - Registering handlers early...');
  handlersRegistered = true;

  // Register all handlers...
}
```

## ✅ Result

- ✅ VAD handlers registered ONCE in early phase
- ✅ Window reference updated in Phase 2 without re-registering
- ✅ No duplicate registration errors
- ✅ Consistent with Porcupine/Cartesia pattern
- ✅ Handlers exist when renderer needs them

## 🎯 Status: FIXED AND VERIFIED

**Error eliminated:** `Attempted to register a second handler for 'vad:enable'`

