# MCP Live Debugger

Real-time instrumentation utility for the Model Context Protocol bridge. Designed using the reverse-engineering guidance from `@gHiDrA eNgInEeRiNg.md`.

## Features
- API exposure validation (mirrors preload contract).
- IPC responsiveness probes for every MCP handler.
- Initialization flow testing plus server discovery verification.
- Lifecycle event streaming (`mcp:initialized`, `mcp:server-connected`, etc.).
- Report exporter for attaching telemetry to bug tickets.

## Usage
Load the renderer console and run:

```javascript
// Command overview
mcpLiveDebugger.help()

// Full diagnostics
mcpLiveDebugger.runDiagnostics()

// Stream lifecycle events
mcpLiveDebugger.watchEvents()

// Export last report
mcpLiveDebugger.exportReport()
```

## Location
`public/debuggers/mcp-live-debugger.js`

