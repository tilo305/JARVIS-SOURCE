# Wake Word Live Debugger

Comprehensive real-time debugging tool for wake word detection issues in JARVIS.

## Features

- **Comprehensive Diagnostics**: Checks all aspects of wake word detection
- **Real-time Monitoring**: Monitor wake word events as they happen
- **Fix Recommendations**: Automatically suggests fixes for detected issues
- **Service Status**: Verifies Porcupine service initialization
- **Audio Pipeline**: Checks microphone and audio processing
- **IPC Communication**: Verifies IPC handlers are registered
- **Configuration**: Validates environment variables and package installation

## Usage

### In Electron DevTools Console

```javascript
// Run comprehensive diagnostics
wakeWordLiveDebugger.runDiagnostics()

// Test wake word detection
wakeWordLiveDebugger.testWakeWordDetection()

// Start monitoring events
wakeWordLiveDebugger.startEventMonitoring()

// Stop monitoring
wakeWordLiveDebugger.stopEventMonitoring()

// Show help
wakeWordLiveDebugger.help()
```

## What It Checks

1. **API Availability**: Verifies `window.wakeWordAPI` is available
2. **Service Status**: Checks if Porcupine service is initialized
3. **Audio Pipeline**: Verifies microphone stream and AudioContext
4. **IPC Handlers**: Tests IPC communication with main process
5. **Configuration**: Validates environment variables
6. **Event Listeners**: Checks if event handlers are active

## Common Issues Fixed

### Service Not Initialized
- **Cause**: Missing PICOVOICE_ACCESS_KEY or package not installed
- **Fix**: Set environment variable and install `@picovoice/porcupine-node`

### Audio Pipeline Not Active
- **Cause**: `setupWakeWordDetection()` not called or microphone permissions denied
- **Fix**: Ensure setup function is called in renderer.js

### IPC Handlers Not Registered
- **Cause**: `setupPorcupineIPCHandlers()` not called in main.js
- **Fix**: Register handlers early in main process

## Integration

Add to `public/index.html`:

```html
<script src="debuggers/wake-word-live-debugger.js"></script>
```

Or load dynamically in DevTools console:

```javascript
const script = document.createElement('script');
script.src = 'debug/WAKE-WORD-DEBUGGER/wake-word-live-debugger.js';
document.head.appendChild(script);
```

## Output Example

```
🎤 WAKE WORD LIVE DEBUGGER
🔍 Running Comprehensive Wake Word Diagnostics...
============================================================

1. Checking API Availability...
✅ API available

2. Checking Service Status...
✅ Service initialized
   Keyword: jarvis
   Sensitivity: 0.5
   Sample Rate: 16000 Hz
   Frame Length: 512 samples

3. Checking Audio Pipeline...
✅ Wake word detection active
✅ AudioContext created
   Sample Rate: 16000 Hz
   State: running
✅ Microphone stream active

4. Checking IPC Handlers...
✅ IPC handlers registered and working

5. Checking Configuration...
✅ PICOVOICE_ACCESS_KEY: Configured
✅ @picovoice/porcupine-node: Installed

6. Checking Event Listeners...
✅ Event listeners should be active

============================================================
📊 DIAGNOSTIC REPORT
============================================================

Checks Passed: 6/6

✅ No issues detected! Wake word detection should be working.
```

