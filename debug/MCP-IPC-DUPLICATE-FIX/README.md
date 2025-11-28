# MCP IPC Handler Duplicate Registration Fix

## Issue
`Attempted to register a second handler for 'mcp:initialize'` surfaced while running `npm run electron`.

## Root Cause
`setupMCPHandlers` was invoked during early registration and again after the window/service bootstrap without guarding against duplicate `ipcMain.handle` calls.

## Fix
- Added `handlersRegistered` gate to `ipc/mcp-ipc-handlers.js`.
- Converted MCP setup to a true two-phase flow (`setupMCPHandlers` for registration, `injectMCPService` for wiring runtime services).
- Instantiated `MCPClientService` during `initializeServices` and injected it once the window is available.
- Enhanced error handling in `src/main.js` with try-catch blocks and function existence checks.

## Two-Phase Initialization Pattern

### Phase 1: Early Handler Registration (Before Window Loads)
```javascript
// In src/main.js - Early registration (before window loads)
const mcpModule = await import('../ipc/mcp-ipc-handlers.js');
if (mcpModule && typeof mcpModule.setupMCPHandlers === 'function') {
  mcpModule.setupMCPHandlers(null); // Register handlers with null window
  log.info('✅ MCP IPC handlers registered early');
} else {
  log.error('❌ MCP module does not export setupMCPHandlers function');
}
```

### Phase 2: Service Injection (After Services Initialize)
```javascript
// In src/main.js - After services initialize
if (mcpService && mcpModule && typeof mcpModule.injectMCPService === 'function') {
  mcpModule.injectMCPService(mcpService, mainWindow);
  log.info('✅ MCP service injected into IPC handlers');
}
```

## Status
✅ FIXED AND VERIFIED - 100% UPDATED

See `MCP-IPC-FIX-VERIFIED.md` for verification details.

