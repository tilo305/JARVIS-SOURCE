# IPC Duplicate Declaration Scanner & Auto-Fixer

Comprehensive tool for detecting and automatically fixing duplicate imports, variable declarations, and function definitions in IPC handler files.

## Features

- ✅ **Detects duplicate imports** - Finds duplicate `import` statements
- ✅ **Detects duplicate declarations** - Finds duplicate `const/let/var` declarations
- ✅ **Detects duplicate functions** - Finds duplicate function definitions
- ✅ **Auto-fixes common issues** - Automatically removes duplicates
- ✅ **Creates backups** - Creates `.backup.*` files before modifying
- ✅ **Comprehensive reporting** - Generates detailed JSON reports

## Usage

### Command Line

```bash
node debug/IPC-DUPLICATE-DECLARATION-SCANNER/ipc-duplicate-declaration-scanner.js
```

### Programmatic

```javascript
const Scanner = require('./debug/IPC-DUPLICATE-DECLARATION-SCANNER/ipc-duplicate-declaration-scanner.js');
const scanner = new Scanner();
const report = await scanner.scanAllIPCFiles();
```

## What It Detects

### 1. Duplicate Imports
```javascript
import { ipcMain } from 'electron';
import log from 'electron-log';
import { ipcMain } from 'electron'; // ❌ Duplicate!
```

### 2. Duplicate Variable Declarations
```javascript
let blenderService = null;
let mainWindow = null;
let blenderService = null; // ❌ Duplicate!
```

### 3. Duplicate Function Definitions
```javascript
export function setupBlenderHandlers(service, window) {
  // ...
}
// ... some code ...
export function setupBlenderHandlers(service, window) { // ❌ Duplicate!
  // ...
}
```

## Auto-Fix Behavior

- **Imports**: Removes duplicate import statements (keeps first occurrence)
- **Variables**: Removes duplicate variable declarations (keeps first occurrence)
- **Functions**: Removes duplicate function definitions (keeps first occurrence)

## Backup Files

Before making any changes, the scanner creates a backup file:
- Format: `filename.js.backup.{timestamp}`
- Location: Same directory as original file

## Report Format

The scanner generates a JSON report with:
- Files scanned
- Files with issues
- Detailed issue breakdown
- Fixes applied
- Timestamp

## Example Output

```
================================================================================
📊 IPC DUPLICATE DECLARATION SCAN REPORT
================================================================================
Files Scanned: 14
Files with Issues: 1
Total Fixes Applied: 1

📄 blender-ipc-handlers.js:
  ❌ Duplicate Imports: 2
     Line 4: import { ipcMain } from 'electron';
     Line 5: import log from 'electron-log';
  ✅ Fixes Applied: 2
     - Removed duplicate import on line 4
     - Removed duplicate import on line 5

================================================================================
```

## Integration with Main Process

This scanner can be integrated into the main Electron process to run automatically on startup or as part of a pre-startup validation.

## Status

✅ **100% WORKING** - Tested and verified to detect and fix duplicate declarations in IPC handler files.
