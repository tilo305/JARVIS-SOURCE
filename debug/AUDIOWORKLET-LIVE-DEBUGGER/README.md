# AudioWorklet LIVE Debugger

Real-time monitoring and debugging tool for AudioWorklet issues in JARVIS Desktop Voice AI.

## Purpose

This LIVE debugger provides real-time monitoring of AudioWorklet processors:
- Real-time processor state tracking
- Buffer utilization monitoring
- Performance metrics collection
- Error detection and reporting
- Auto-fix recommendations

## Usage

### In Electron DevTools Console

The debugger is automatically loaded and available as `window.audioworkletLiveDebugger`:

```javascript
// Run comprehensive diagnostics
audioworkletLiveDebugger.runDiagnostics()

// Start real-time monitoring
audioworkletLiveDebugger.startMonitoring()

// Stop monitoring
audioworkletLiveDebugger.stopMonitoring()

// Generate report
audioworkletLiveDebugger.report()

// Check browser support
audioworkletLiveDebugger.checkSupport()

// Show help
audioworkletLiveDebugger.help()
```

### Standalone (Node.js)

```bash
node debug/AUDIOWORKLET-LIVE-DEBUGGER/audioworklet-live-debugger.js
```

## Features

### Real-Time Monitoring

- **Process Calls**: Tracks number of `process()` calls
- **Performance Metrics**: Average and max process time
- **Buffer Monitoring**: Tracks underruns and overruns
- **Error Detection**: Real-time error logging
- **State Tracking**: Monitors AudioContext and AudioWorkletNode states

### Diagnostics

1. **Browser Support** - Checks AudioWorklet API availability
2. **AudioContext Instances** - Verifies AudioContext creation
3. **AudioWorkletNodes** - Checks node creation and connection
4. **Processor Registration** - Verifies processor module loading
5. **Common Issues** - Detects secure context, CORS, and other issues

## Expected Results

All diagnostics should pass with no errors. Warnings indicate potential issues that should be addressed.

## Based On

- `@aUdIoWoRkLeT dOcS.md` - AudioWorklet documentation
- `@gHiDrA eNgInEeRiNg.md` - Debugging patterns

