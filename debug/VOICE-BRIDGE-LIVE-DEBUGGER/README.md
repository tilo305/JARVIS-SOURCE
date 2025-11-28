# Voice Bridge LIVE Debugger

Comprehensive real-time testing and debugging tool for Voice Bridge service.

## Overview

This debugger implements all test patterns from `vOiCe BriDgE tEsTs.md` to comprehensively test Voice Bridge functionality:

1. **Initialization Tests** - Two-phase IPC handler registration
2. **IPC Communication Tests** - Handler availability and error responses
3. **Service Integration Tests** - STT, LLM, TTS connections
4. **Data Flow Tests** - Transcript extraction and format transformations
5. **Event System Tests** - Event forwarding from services to UI
6. **Error Handling Tests** - Graceful degradation and error propagation
7. **Async Operations Tests** - Proper async/await handling
8. **Complete Flow Tests** - End-to-end integration

## Usage

### In Browser/Renderer

1. Open DevTools console
2. The debugger auto-initializes on page load
3. Run tests:

```javascript
// Run all tests
voiceBridgeDebugger.runAllTests()

// Run specific test category
voiceBridgeDebugger.testInitialization()
voiceBridgeDebugger.testIPC()
voiceBridgeDebugger.testServiceIntegration()
voiceBridgeDebugger.testDataFlow()
voiceBridgeDebugger.testEvents()
voiceBridgeDebugger.testErrorHandling()
voiceBridgeDebugger.testAsyncOperations()
voiceBridgeDebugger.testCompleteFlow()

// Show help
voiceBridgeDebugger.help()
```

### In Node.js/Electron Main

```javascript
const voiceBridgeDebugger = require('./voice-bridge-live-debugger.js');
voiceBridgeDebugger.init();
voiceBridgeDebugger.runAllTests();
```

## Test Categories

### 1. Initialization Tests

Tests the two-phase initialization pattern:
- Handlers registered early (before services initialize)
- Service injection works correctly
- Handler availability before service ready
- Proper error responses when service not ready

### 2. IPC Communication Tests

Tests IPC handler functionality:
- Handler registration timing
- Handler availability before service ready
- Proper error responses
- Handler execution with valid service
- All handlers registered

### 3. Service Integration Tests

Tests service connections:
- STT service connection
- LLM service connection
- TTS service connection
- Service health checks
- Graceful degradation with partial services

### 4. Data Flow Tests

Tests data transformations:
- Transcript extraction from object format
- Transcript passthrough for string format
- LLM request formatting
- TTS input formatting
- Data type validation

### 5. Event System Tests

Tests event forwarding:
- Event emission from services
- Event forwarding to UI
- Event name mapping
- Event data transformation
- Multiple listeners support

### 6. Error Handling Tests

Tests error handling:
- Service unavailable errors
- Network errors
- Timeout errors
- Invalid data errors
- Error propagation to UI

### 7. Async Operations Tests

Tests async/await handling:
- Handlers await async operations
- No race conditions
- Proper error handling in async context

### 8. Complete Flow Tests

Tests end-to-end integration:
- Complete conversation flow
- Steps executed in order
- Data flows correctly
- Events emitted at right times

## Output

The debugger provides:
- ✅ Passed tests (green)
- ❌ Failed tests (red)
- ⚠️ Warnings (yellow)
- Detailed error messages
- Test summary with statistics

## Based On

- `vOiCe BriDgE tEsTs.md` - Comprehensive test patterns and best practices
- Two-phase initialization pattern
- Graceful degradation patterns
- Event-driven architecture patterns
- Error handling best practices

## Integration

This debugger is designed to work with:
- Electron IPC system
- Voice Bridge service
- Cartesia STT/TTS
- Ollama LLM
- Event forwarding system

## Notes

- Some tests require services to be initialized
- Tests that require actual service calls may return warnings if services aren't ready
- All tests are non-destructive and safe to run
- Tests can be run multiple times

## Troubleshooting

If tests fail:
1. Check if Voice Bridge service is initialized
2. Verify IPC handlers are registered
3. Check service connections (STT, LLM, TTS)
4. Review error messages for specific issues
5. Check console for detailed error information

