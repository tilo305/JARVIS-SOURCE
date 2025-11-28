# Comprehensive Fix Guide for ERR_MODULE_NOT_FOUND: electron-log

## Problem

Error: `ERR_MODULE_NOT_FOUND: Cannot find package 'electron-log' imported from main.js`

## Root Causes

1. **Missing node_modules**: Dependencies haven't been installed
2. **Missing package**: electron-log specifically not installed
3. **Module resolution issue**: Package installed but can't be resolved
4. **Version mismatch**: Package version incompatible

## Solutions (In Order of Preference)

### Solution 1: Install All Dependencies (RECOMMENDED)

```bash
# From project root
npm install
```

This installs all dependencies listed in `package.json`, including `electron-log`.

**Verification:**
```bash
# Check if electron-log is installed
ls node_modules/electron-log
```

### Solution 2: Install Specific Package

```bash
npm install electron-log
```

### Solution 3: Use Auto-Fix Tool

```bash
node debug/MODULE-DEPENDENCY-DEBUGGER/auto-fix-dependencies.js
```

This tool:
- Detects missing packages
- Automatically installs them
- Verifies installation

### Solution 4: Use Fallback Logger (Already Implemented)

The project now uses `utils/logger.js` which:
- Automatically falls back if electron-log is missing
- Uses console + file logging
- No code changes needed

**Files already updated:**
- `main.js`
- `utils/error-handlers.js`
- `utils/performance-monitoring.js`
- `services/mcp/mcp-client-service.js`
- `services/ai/voice-bridge-service.js`

## Debugging Tools

### 1. Module Dependency Debugger

Interactive tool for diagnosing issues:

```bash
node debug/MODULE-DEPENDENCY-DEBUGGER/module-dependency-debugger.js
```

**Commands:**
- `diagnose` - Diagnose electron-log issue
- `check-all` - Check all dependencies
- `test` - Test module resolution
- `fix` - Auto-fix missing dependencies

### 2. Live Module Test Suite

Comprehensive test of all dependencies:

```bash
node debug/MODULE-DEPENDENCY-DEBUGGER/live-module-test.js
```

Generates report: `module-test-report.json`

### 3. Integration Test

Test the logger utility:

```bash
node debug/MODULE-DEPENDENCY-DEBUGGER/electron-log-integration-test.js
```

## Step-by-Step Fix Process

### Step 1: Diagnose

```bash
node debug/MODULE-DEPENDENCY-DEBUGGER/module-dependency-debugger.js
# Type: diagnose
```

This will show:
- If electron-log is in package.json
- If node_modules exists
- If electron-log is installed
- Where it's imported

### Step 2: Check All Dependencies

```bash
node debug/MODULE-DEPENDENCY-DEBUGGER/module-dependency-debugger.js
# Type: check-all
```

Shows all missing packages.

### Step 3: Fix

**Option A: Auto-fix (Recommended)**
```bash
node debug/MODULE-DEPENDENCY-DEBUGGER/auto-fix-dependencies.js
```

**Option B: Manual fix**
```bash
npm install
```

### Step 4: Verify

```bash
node debug/MODULE-DEPENDENCY-DEBUGGER/live-module-test.js
```

Should show all tests passing.

### Step 5: Test Application

```bash
npm start
```

Application should start without errors.

## Prevention

### 1. Always Run npm install

After cloning or pulling:
```bash
npm install
```

### 2. Use the Logger Utility

Always import from `utils/logger.js`:
```javascript
import log from './utils/logger.js';
```

Not directly:
```javascript
// ❌ Don't do this
import log from 'electron-log';
```

### 3. Check Dependencies Regularly

```bash
node debug/MODULE-DEPENDENCY-DEBUGGER/module-dependency-debugger.js
# Type: check-all
```

## Troubleshooting

### Issue: npm install fails

**Possible causes:**
- Network issues
- Node.js version incompatible
- npm cache corrupted

**Fixes:**
```bash
# Clear npm cache
npm cache clean --force

# Check Node.js version (requires >= 18.0.0)
node --version

# Try with verbose output
npm install --verbose
```

### Issue: Package installed but still not found

**Possible causes:**
- Module resolution path issue
- Package.json not in sync
- node_modules corrupted

**Fixes:**
```bash
# Delete and reinstall
rm -rf node_modules package-lock.json
npm install

# Verify package.json
cat package.json | grep electron-log
```

### Issue: Application still crashes

**Possible causes:**
- Files not updated to use logger utility
- Import path incorrect

**Fixes:**
1. Check which files import electron-log:
   ```bash
   grep -r "import.*electron-log" .
   ```

2. Update to use logger utility:
   ```javascript
   // Change from:
   import log from 'electron-log';
   
   // To:
   import log from './utils/logger.js';
   // or
   import log from '../../utils/logger.js';
   ```

## Files That Need Updating

If you see errors in these files, update them:

- `src/main.js` ✅ (Already updated)
- `src/ipc/porcupine-ipc-handlers.js` ⚠️ (Needs update)
- `src/services/hardware/porcupineWakeWord.js` ⚠️ (Needs update)
- `services/ai/agentic-ollama-service.js` ✅ (Has fallback)
- `services/ai/ollama-server-manager.js` ✅ (Has fallback)
- `services/mcp/mcp-client-service.js` ✅ (Already updated)
- `services/ai/voice-bridge-service.js` ✅ (Already updated)
- `utils/error-handlers.js` ✅ (Already updated)
- `utils/performance-monitoring.js` ✅ (Already updated)

## Verification Checklist

- [ ] `node_modules` directory exists
- [ ] `electron-log` in `node_modules/electron-log`
- [ ] `package.json` lists `electron-log`
- [ ] All files use `utils/logger.js` or have fallback
- [ ] Tests pass: `node debug/MODULE-DEPENDENCY-DEBUGGER/live-module-test.js`
- [ ] Application starts: `npm start`

## Quick Reference

```bash
# Diagnose issue
node debug/MODULE-DEPENDENCY-DEBUGGER/module-dependency-debugger.js

# Test all modules
node debug/MODULE-DEPENDENCY-DEBUGGER/live-module-test.js

# Auto-fix
node debug/MODULE-DEPENDENCY-DEBUGGER/auto-fix-dependencies.js

# Test logger
node debug/MODULE-DEPENDENCY-DEBUGGER/electron-log-integration-test.js

# Install dependencies
npm install
```

## Support

If issues persist:
1. Run diagnostic tool
2. Check generated reports
3. Review error messages
4. Verify Node.js version (>= 18.0.0)
5. Check npm version

