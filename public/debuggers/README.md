# Console Debuggers

All debuggers are automatically loaded and available in the DevTools console (F12).

## Available Debuggers

### 1. Wake Word Debugger (`wakeWordDebugger`)
**Purpose**: Monitor and debug Porcupine wake word detection

**Available Commands**:
- `wakeWordDebugger.help()` - Show all available commands
- `wakeWordDebugger.showStatus()` - Show wake word status
- `wakeWordDebugger.verifyConfig()` - Verify configuration
- `wakeWordDebugger.showAudioFlow()` - Display audio routing flow
- `wakeWordDebugger.startMonitoring()` - Start real-time event monitoring
- `wakeWordDebugger.stopMonitoring()` - Stop monitoring
- `wakeWordDebugger.resetStats()` - Reset statistics
- `wakeWordDebugger.runTests()` - Run comprehensive tests

**Usage Example**:
```javascript
wakeWordDebugger.startMonitoring();
// Say the wake word to see detection events
```

---

### 2. Response Accuracy Debugger
**Purpose**: Monitor voice interactions for response accuracy issues

**Features**:
- Automatically tracks all user transcripts → AI responses
- Classifies query types (SIMPLE_INFO, COMMAND, EDUCATIONAL, CONVERSATIONAL)
- Detects incorrect responses in real-time
- Logs issues for analysis

**Available Commands**:
- `window.exportResponseAccuracyLog()` - Export session summary

**Usage**: Automatically active - monitors all voice interactions

---

### 3. Audio Debugger (`AUDIO_DEBUG`)
**Purpose**: Real-time audio processing diagnostics and visualization

**Available Commands**:
- `AUDIO_DEBUG.help()` - Show all available commands
- `AUDIO_DEBUG.contexts()` - Show all AudioContexts
- `AUDIO_DEBUG.resumeAll()` - Resume all AudioContexts
- `AUDIO_DEBUG.suspendAll()` - Suspend all AudioContexts
- `AUDIO_DEBUG.capture.start()` - Start capture monitoring
- `AUDIO_DEBUG.capture.stop()` - Stop capture monitoring
- `AUDIO_DEBUG.capture.stats()` - Show capture statistics
- `AUDIO_DEBUG.capture.visualize()` - Live waveform visualization
- `AUDIO_DEBUG.playback.start()` - Start playback monitoring
- `AUDIO_DEBUG.playback.stop()` - Stop playback monitoring
- `AUDIO_DEBUG.playback.stats()` - Show playback statistics
- `AUDIO_DEBUG.analyze()` - Analyze audio pipeline
- `AUDIO_DEBUG.testCapture()` - Test microphone capture
- `AUDIO_DEBUG.testPlayback()` - Test speaker playback
- `AUDIO_DEBUG.detectIssues()` - Detect audio issues

**Usage Example**:
```javascript
AUDIO_DEBUG.capture.start();
AUDIO_DEBUG.capture.visualize();
```

---

### 4. WebSocket Debugger (`WS_DEBUG`)
**Purpose**: Real-time WebSocket connection monitoring and diagnostics

**Available Commands**:
- `WS_DEBUG.help()` - Show all available commands
- `WS_DEBUG.connections()` - Show all connections
- `WS_DEBUG.active()` - Show active connections
- `WS_DEBUG.stats(id)` - Show connection statistics
- `WS_DEBUG.startMonitor()` - Start live message monitoring
- `WS_DEBUG.stopMonitor()` - Stop live message monitoring
- `WS_DEBUG.messages(limit)` - Show recent messages
- `WS_DEBUG.clearMessages()` - Clear message log
- `WS_DEBUG.analyze(id)` - Analyze connection health
- `WS_DEBUG.detectIssues()` - Detect connection issues
- `WS_DEBUG.throughput(id)` - Show throughput metrics

**Usage Example**:
```javascript
WS_DEBUG.startMonitor();
WS_DEBUG.connections();
```

---

### 5. CSP Debugger (`CSP_DEBUG`)
**Purpose**: Diagnoses and fixes Content Security Policy issues

**Available Commands**:
- `CSP_DEBUG.help()` - Show all available commands
- `CSP_DEBUG.status()` - Show CSP status and issues
- `CSP_DEBUG.violations()` - Show all CSP violations
- `CSP_DEBUG.policy()` - Show current CSP policy
- `CSP_DEBUG.check()` - Check for common CSP issues
- `CSP_DEBUG.fix()` - Generate fixed CSP policy
- `CSP_DEBUG.test(url)` - Test if URL would violate CSP

**Usage Example**:
```javascript
CSP_DEBUG.status();
CSP_DEBUG.violations();
```

---

### 6. VAD Debugger (`vadDebugger`)
**Purpose**: Real-time Voice Activity Detection monitoring and debugging

**Available Commands**:
- `vadDebugger.help()` - Show all available commands
- `vadDebugger.startMonitoring()` - Start real-time RMS monitoring
- `vadDebugger.stopMonitoring()` - Stop monitoring
- `vadDebugger.showStats()` - Show statistics
- `vadDebugger.setThreshold(0.01)` - Set RMS threshold
- `vadDebugger.setSilenceDuration(3000)` - Set silence duration (ms)
- `vadDebugger.enable()` - Enable VAD
- `vadDebugger.disable()` - Disable VAD
- `vadDebugger.showRMSHistory()` - Show RMS history graph
- `vadDebugger.analyze()` - Analyze VAD performance
- `vadDebugger.resetStats()` - Reset statistics

**Usage Example**:
```javascript
vadDebugger.startMonitoring();
// Speak to see RMS values and speech detection
vadDebugger.showRMSHistory();
```

---

## Quick Start

1. Open DevTools (F12)
2. Go to Console tab
3. Run any debugger's `help()` command to see available options
4. Start monitoring with the appropriate debugger

## Integration

All debuggers are automatically loaded when the page loads. They integrate with:
- AudioWorklet processors (VAD, Audio)
- IPC communication (Wake Word)
- WebSocket connections
- Voice API events
- CSP violations

## Notes

- Debuggers are only active in development mode
- Some debuggers require initialization (e.g., VAD debugger needs audioWorkletNode)
- All debuggers log to the console with color-coded output
- Statistics persist during the session until page reload

