# Electron Hang Debugger

Comprehensive LIVE debugging tool for Electron startup hang issues in JARVIS Desktop Voice AI.

## Purpose

This debugger identifies and fixes common causes of Electron app hangs:
- Empty main.js files
- Blocking service initialization
- Missing error handling
- Synchronous operations
- File path issues

## Usage

```bash
node debug/ELECTRON-HANG-DEBUGGER/electron-hang-debugger.js
```

## Features

1. **Main File Analysis**
   - Checks if main.js exists
   - Detects empty files
   - Verifies file structure

2. **Service Initialization Analysis**
   - Detects blocking initialization
   - Identifies missing await
   - Finds sequential blocking calls

3. **Blocking Operations Detection**
   - Synchronous file operations
   - Unhandled promises
   - Missing timeouts

4. **File Path Verification**
   - Checks HTML file paths
   - Verifies preload paths
   - Validates service imports

## Common Issues Fixed

1. **Empty src/main.js** - ✅ Fixed by copying working main.js
2. **Blocking Service Init** - ✅ Fixed by moving to ready-to-show event
3. **No Timeouts** - ✅ Fixed by adding timeout warnings
4. **Missing Error Handling** - ✅ Fixed by wrapping in try-catch

## Based On

- `@gHiDrA eNgInEeRiNg.md` - Reverse engineering and debugging practices
- Electron best practices
- Node.js async/await patterns

