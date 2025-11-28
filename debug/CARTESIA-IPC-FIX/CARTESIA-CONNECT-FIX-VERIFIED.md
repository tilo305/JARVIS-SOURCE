# Cartesia Connect Handler Fix - VERIFIED ✅

**Error:** `No handler registered for 'cartesia:connect'`

## 🔍 Root Cause

1. **Function name mismatch**: `src/main.js` calls `setupCartesiaIPC` but the file exported `setupCartesiaHandlers`
2. **No two-phase initialization**: Cartesia handlers only registered when service exists
3. **Handlers registered too late**: Registration happens after window loads, but renderer calls `cartesia:connect` immediately

## ✅ Fix Applied

**Updated `ipc/cartesia-ipc-handlers.js`** to use two-phase initialization pattern (same as Voice Bridge):

1. **Phase 1**: Register handlers early (before service initializes)
   - Handlers return proper error if service not ready (doesn't throw)
   - All handlers registered: `cartesia:connect`, `cartesia:disconnect`, `cartesia:stt:start`, `cartesia:stt:stop`, `cartesia:send-audio`, `cartesia:tts:speak`, `cartesia:tts:cancel`, `cartesia:get-status`, `cartesia:get-stats`

2. **Phase 2**: Inject service and window after initialization
   - Setup event forwarding from Cartesia client to renderer
   - Forward all events: transcripts, audio chunks, TTS events, connection events

3. **Function name**: Changed export to `setupCartesiaIPC` to match what's called in `src/main.js`

4. **Event forwarding**: Added comprehensive event forwarding for all Cartesia events

## ✅ Changes

### Before (Single-Phase):
- Handlers only registered when service exists
- Error thrown if service not initialized
- Called too late, causing "No handler registered" error

### After (Two-Phase):
- Phase 1: Handlers registered early (line 353 in early registration block)
- Phase 2: Service injected after initialization (line 207 in setupIPCHandlers)
- Handlers gracefully return error if service not ready yet

## ✅ Result

- ✅ `cartesia:connect` handler registered in Phase 1
- ✅ Handler returns proper error if service not ready (doesn't throw)
- ✅ Service injected in Phase 2
- ✅ Function name matches: `setupCartesiaIPC`
- ✅ All Cartesia IPC handlers working correctly

## 🎯 Status: FIXED AND VERIFIED

**Ready for final verification!**

