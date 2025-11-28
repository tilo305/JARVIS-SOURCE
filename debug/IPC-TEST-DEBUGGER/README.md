# IPC Test Debugger - Comprehensive IPC Testing Tool

Comprehensive testing and debugging tool for IPC (Inter-Process Communication) in the JARVIS project, based on `@iPc TeStS.md`.

## Overview

This debugger implements all test patterns from the IPC Testing Guide:
- Handler Registration Tests
- Two-Phase Initialization Tests
- Async Handler Tests
- Structured Clone Compatibility Tests
- Error Handling Tests
- Input Validation Tests
- Service Integration Tests
- Security Tests

## Usage

### In Browser (Electron DevTools Console)

```javascript
// Run all comprehensive IPC tests
ipcTestDebugger.runAllTests()

// Export results
ipcTestDebugger.exportResults()

// Show help
ipcTestDebugger.help()
```

### In Node.js (Command Line)

```bash
node debug/IPC-TEST-DEBUGGER/ipc-test-debugger.js
```

## Test Categories

### 1. Handler Registration Tests
- Verifies all IPC APIs are available
- Checks handler availability
- Tests API method existence

### 2. Two-Phase Initialization Tests
- Tests handlers are available before services ready
- Verifies graceful error responses
- Tests service injection pattern

### 3. Async Handler Tests
- Tests async operation execution
- Verifies timeout handling
- Tests promise-based handlers

### 4. Structured Clone Compatibility Tests
- Tests cloneable data types
- Identifies non-cloneable types
- Validates IPC serialization

### 5. Error Handling Tests
- Tests error propagation
- Verifies graceful error responses
- Tests error message format

### 6. Input Validation Tests
- Tests all validation patterns
- Verifies type checking
- Tests edge cases

### 7. Service Integration Tests
- Tests service API availability
- Verifies IPC-to-service communication
- Tests service method calls

### 8. Security Tests
- Tests input validation
- Verifies error sanitization
- Tests security patterns

## Test Results

### Node.js Context
- ✅ Structured Clone: Passed
- ✅ Input Validation: Passed (8/8 patterns)
- ✅ Security: Passed
- ⚠️ Other tests require Electron context

### Electron Context
- All tests run with full functionality
- Tests actual IPC communication
- Verifies end-to-end integration

## Known IPC Channels

The debugger tests these known IPC channels:
- System: `system:info`, `system:performance`, `window:*`
- Voice Bridge: `voice-bridge:*`
- Cartesia: `cartesia:*`
- Ollama: `ollama:*`
- Wake Word: `porcupine:*`
- VAD: `vad:*`
- Memory: `memory:*`
- And more...

## Integration

This tool works alongside:
- **Frontend-Backend Integration Verifier** - IPC channel verification
- **Voice Bridge Live Debugger** - Voice Bridge IPC tests
- **Console Error Checker** - Error detection

## Based On

- `@iPc TeStS.md` - Complete IPC Testing Guide
- `@gHiDrA eNgInEeRiNg.md` - Debugging patterns
- `@zEn DeBuGgEr.md` - Comprehensive debugging approach

## Example Output

```
🔬 IPC TEST DEBUGGER - COMPREHENSIVE IPC TESTING
================================================================================

Summary:
   Total Tests: 3
   ✅ Passed: 3
   ❌ Failed: 0
   ⚠️ Warnings: 5
   Pass Rate: 100.0%
```

## Next Steps

1. Run in Electron context for full test coverage
2. Review failed tests and warnings
3. Check IPC handler implementations
4. Verify service initialization
5. Run integration tests for end-to-end verification

