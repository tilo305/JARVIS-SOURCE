# Module Dependency Debugger

Comprehensive debugging tools for diagnosing and fixing `ERR_MODULE_NOT_FOUND` errors, specifically for `electron-log` and other missing dependencies.

## Tools Included

### 1. Module Dependency Debugger (`module-dependency-debugger.js`)

Interactive command-line tool for diagnosing module resolution issues.

**Usage:**
```bash
node debug/MODULE-DEPENDENCY-DEBUGGER/module-dependency-debugger.js
```

**Commands:**
- `diagnose` - Diagnose electron-log issue specifically
- `check-all` - Check all dependencies in package.json
- `test` - Test module resolution for critical packages
- `fix` - Auto-fix missing dependencies
- `report` - Generate fix report
- `help` - Show help menu

**Features:**
- Scans all JS files for imports
- Checks package.json for dependencies
- Verifies node_modules installation
- Provides specific fix recommendations
- Interactive command-line interface

### 2. Live Module Test Suite (`live-module-test.js`)

Comprehensive test suite that tests module resolution for all dependencies.

**Usage:**
```bash
node debug/MODULE-DEPENDENCY-DEBUGGER/live-module-test.js
```

**Features:**
- Tests all packages in package.json
- Provides detailed pass/fail results
- Generates JSON report
- Shows load times and export information
- Color-coded output

### 3. Auto-Fix Dependencies (`auto-fix-dependencies.js`)

Automatically installs missing dependencies.

**Usage:**
```bash
# Fix all missing dependencies
node debug/MODULE-DEPENDENCY-DEBUGGER/auto-fix-dependencies.js

# Fix specific package
node debug/MODULE-DEPENDENCY-DEBUGGER/auto-fix-dependencies.js electron-log
```

**Features:**
- Detects missing packages
- Automatically runs `npm install`
- Verifies installation
- Provides detailed feedback

### 4. Electron-Log Fallback (`electron-log-fallback.js`)

Fallback logger system when electron-log is not available.

**Usage:**
```javascript
import log from './utils/logger.js';
log.info('Message');
```

**Features:**
- Automatic fallback to console + file logging
- Same API as electron-log
- No code changes needed
- Logs to `logs/app.log`

## Common Issues and Fixes

### Issue: `ERR_MODULE_NOT_FOUND: Cannot find package 'electron-log'`

**Root Causes:**
1. `node_modules` directory doesn't exist
2. `electron-log` package not installed
3. Package installed but module resolution failing

**Fixes:**

1. **Install all dependencies:**
   ```bash
   npm install
   ```

2. **Install specific package:**
   ```bash
   npm install electron-log
   ```

3. **Use auto-fix tool:**
   ```bash
   node debug/MODULE-DEPENDENCY-DEBUGGER/auto-fix-dependencies.js
   ```

4. **Use fallback logger (automatic):**
   - The project now uses `utils/logger.js` which automatically falls back
   - No code changes needed if using the logger utility

## Debugging Workflow

### Step 1: Diagnose the Issue
```bash
node debug/MODULE-DEPENDENCY-DEBUGGER/module-dependency-debugger.js
# Type: diagnose
```

### Step 2: Check All Dependencies
```bash
node debug/MODULE-DEPENDENCY-DEBUGGER/module-dependency-debugger.js
# Type: check-all
```

### Step 3: Test Module Resolution
```bash
node debug/MODULE-DEPENDENCY-DEBUGGER/live-module-test.js
```

### Step 4: Auto-Fix
```bash
node debug/MODULE-DEPENDENCY-DEBUGGER/auto-fix-dependencies.js
```

### Step 5: Verify
```bash
node debug/MODULE-DEPENDENCY-DEBUGGER/module-dependency-debugger.js
# Type: test
```

## Integration with Project

The project has been updated to use a fallback logger system:

1. **All files now import from `utils/logger.js`:**
   ```javascript
   import log from './utils/logger.js';
   ```

2. **Automatic fallback:**
   - If `electron-log` is available, it's used
   - If not, falls back to console + file logging
   - No code changes needed

3. **Files updated:**
   - `main.js`
   - `utils/error-handlers.js`
   - `utils/performance-monitoring.js`
   - All other files should be updated similarly

## Log Files

When using the fallback logger, logs are written to:
- `logs/app.log` - All log messages

## Testing

Run the comprehensive test suite:
```bash
node debug/MODULE-DEPENDENCY-DEBUGGER/live-module-test.js
```

This will:
- Test all dependencies
- Generate a report
- Save results to `module-test-report.json`

## Troubleshooting

### Issue: Debugger can't find package.json
- Ensure you're running from project root
- Check that `package.json` exists

### Issue: npm install fails
- Check Node.js version (requires >= 18.0.0)
- Check npm version
- Try clearing npm cache: `npm cache clean --force`
- Try deleting `node_modules` and `package-lock.json` and reinstalling

### Issue: Module still not found after install
- Verify package is in `package.json`
- Check `node_modules` directory exists
- Try restarting the application
- Check for typos in package name

## Best Practices

1. **Always run `npm install` after cloning:**
   ```bash
   npm install
   ```

2. **Use the logger utility:**
   ```javascript
   import log from './utils/logger.js';
   ```

3. **Check dependencies regularly:**
   ```bash
   node debug/MODULE-DEPENDENCY-DEBUGGER/module-dependency-debugger.js
   ```

4. **Run tests before committing:**
   ```bash
   node debug/MODULE-DEPENDENCY-DEBUGGER/live-module-test.js
   ```

## Support

For issues or questions:
1. Run the diagnostic tool
2. Check the generated reports
3. Review the error messages
4. Check Node.js and npm versions

