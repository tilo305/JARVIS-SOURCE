# UI Loading LIVE Debugger

## Overview

Comprehensive real-time monitoring and diagnostics tool for UI loading issues in the JARVIS application.

## Features

- **Real-time DOM Element Monitoring**: Checks if all required DOM elements are present and visible
- **Script Loading Detection**: Verifies that all required scripts and stylesheets are loaded
- **API Availability Checks**: Monitors preload API availability (voiceAPI, windowAPI, etc.)
- **Renderer Initialization Tracking**: Detects if renderer.js is properly initialized
- **Performance Metrics**: Collects load times, memory usage, and other performance data
- **Error & Warning Tracking**: Captures and reports UI loading errors and warnings
- **Automatic Reporting**: Prints diagnostic reports every 10 seconds

## Usage

### Auto-Start

The debugger automatically starts 1 second after the page loads.

### Manual Control

```javascript
// Start monitoring
uiLoadingLiveDebugger.start();

// Stop monitoring
uiLoadingLiveDebugger.stop();

// Print current diagnostic report
uiLoadingLiveDebugger.printReport();

// Get diagnostics data
const diagnostics = uiLoadingLiveDebugger.getDiagnostics();

// Run single diagnostic check
uiLoadingLiveDebugger.runDiagnostics();
```

## What It Monitors

### Required DOM Elements
- `#status` - Status indicator
- `#messages` - Messages container
- `#mic-button` - Microphone button
- `#text-input` - Text input field
- `#send-button` - Send button
- `#time-display` - Time display

### Required Scripts
- `renderer.js` - Main renderer script
- `styles.css` - Stylesheet

### Required APIs
- `window.voiceAPI` - Voice interaction API
- `window.windowAPI` - Window management API
- `window.electronAPI` - Electron API

### Renderer Functions
- `initializeDOMElements()`
- `initialize()`
- `addMessage()`
- `setStatus()`
- `startListening()`
- `stopListening()`

## Diagnostic Report

The debugger generates comprehensive reports including:

- Overall status (HEALTHY / ISSUES DETECTED)
- Check statistics (total, successful, failed)
- Error and warning counts
- Latest check results
- DOM element status
- Script loading status
- API availability
- Renderer initialization status
- Performance metrics

## Integration

Add to `public/index.html`:

```html
<script src="debuggers/ui-loading-live-debugger.js"></script>
```

Or load from the debug folder:

```html
<script src="../debug/UI-LOADING-DEBUGGER/ui-loading-live-debugger.js"></script>
```

## Troubleshooting

If the UI is not loading:

1. Check the console for diagnostic reports
2. Look for missing DOM elements
3. Verify scripts are loading (check Network tab)
4. Ensure preload APIs are available
5. Check if renderer.js functions are defined

## Version

1.0.0

