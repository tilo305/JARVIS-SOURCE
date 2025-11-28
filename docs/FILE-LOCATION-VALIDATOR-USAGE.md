# File Location Validator - Usage Guide

**Script:** `scripts/validate-file-locations.js`  
**Purpose:** Ensures all files are saved in their correct locations according to the project structure rules

---

## Quick Start

### Validate All Files
```bash
npm run validate-files
```

### Validate Only Changed Files (Git)
```bash
npm run validate-files:changed
```

### Validate and Fix Issues (with confirmation)
```bash
npm run validate-files:fix
```

### Direct Script Usage
```bash
# Validate all files
node scripts/validate-file-locations.js

# Validate only changed files
node scripts/validate-file-locations.js --check-changed

# Validate and fix (with confirmation prompts)
node scripts/validate-file-locations.js --fix
```

---

## What It Checks

### 1. Root Level Files
Validates that configuration, documentation, and entry point files are in the root directory:
- `.cursorrules`, `.env`, `.gitignore`, etc.
- `README.md`, `FIXES.md`, `LICENSE`
- `preload.cjs`, `preload.js`

### 2. Directory Structure
Validates files are in their designated directories:
- `ipc/` - IPC handlers with `*-ipc-handlers.js` naming
- `services/` - Service implementations organized by category
- `public/` - Renderer files (UI)
- `public/debuggers/` - Debugger tools with `*-debugger.js` naming
- `docs/` - Documentation organized by category
- `debug/` - Fix documentation in issue-specific folders
- `SOURCE CODE/` - Protected documentation (kebab-case naming)
- `tests/` - Test files
- `utils/` - Utility functions
- `scripts/` - Build/verification scripts
- `integrations/` - Integration services
- `mcp-servers/` - MCP server implementations

### 3. Naming Conventions
Validates file naming follows project standards:
- IPC handlers: `*-ipc-handlers.js`
- Debuggers: `*-debugger.js`
- Integration services: `*-service.js`
- Test files: `*.test.js`
- SOURCE CODE docs: `kebab-case.md`

### 4. Protected Files
Ensures protected files/folders are not deleted:
- `SOURCE CODE/` folder and all contents

---

## Output Format

### ✅ Valid Files
Files that are in the correct location and follow naming conventions.

### ❌ Violations
Files with location or naming issues that need to be fixed:
```
1. ipc/my-handler.js
   Issue: IPC handler file naming violation
   Expected: Format: *-ipc-handlers.js (e.g., my-feature-ipc-handlers.js)
   Actual: my-handler.js
```

### 💡 Suggestions
Files that might be better organized in a different location:
```
1. docs/test-file.md
   Consider moving to: tests/
   Reason: File might be better organized in suggested location
```

---

## Fix Mode

When using `--fix` flag, the script will:
1. Show all violations
2. Ask for confirmation before fixing
3. Automatically move files to correct locations (where possible)
4. Report what was fixed

**Note:** The fix mode is conservative - it only fixes clear-cut violations and asks for confirmation first.

---

## Integration with Git

### Check Before Committing
You can use this script as a pre-commit hook to ensure files are in correct locations before committing:

```bash
# Check only changed files
npm run validate-files:changed
```

### Add to Pre-commit Hook
Add to `.git/hooks/pre-commit`:
```bash
#!/bin/bash
npm run validate-files:changed
```

---

## Examples

### Example 1: Validate All Files
```bash
$ npm run validate-files

🔍 FILE LOCATION VALIDATOR

Validating file locations against project structure...

📂 Scanning project files...

Found 523 files to validate

================================================================================
VALIDATION RESULTS
================================================================================

✅ Valid files: 520
❌ Violations found: 3

1. ipc/my-handler.js
   Issue: IPC handler file naming violation
   Expected: Format: *-ipc-handlers.js
   Actual: my-handler.js

2. public/my-debug.js
   Issue: Debugger file naming violation
   Expected: Format: *-debugger.js
   Actual: my-debug.js

3. docs/My File.md
   Issue: SOURCE CODE file naming violation (must be kebab-case)
   Expected: Format: kebab-case.md
   Actual: My File.md

================================================================================
⚠️  Found 3 issue(s) to address
```

### Example 2: Fix Violations
```bash
$ npm run validate-files:fix

... (validation output) ...

================================================================================
FIX MODE
================================================================================

Would you like to fix 3 violation(s)? (y/n): y
✅ Fixed: ipc/my-handler.js → ipc/my-handler-ipc-handlers.js
✅ Fixed: public/my-debug.js → public/debuggers/my-debug-debugger.js

✨ Fixed 2 file(s)
```

---

## Troubleshooting

### Script Reports False Positives
- Some files might be intentionally in non-standard locations
- Check the file's purpose before moving it
- Use suggestions as guidance, not strict rules

### Cannot Fix Some Files
- Files that already exist at target location cannot be moved
- Files in use by the system might need manual fixing
- Check file permissions

### Performance
- Validating all files can take time on large projects
- Use `--check-changed` to validate only modified files
- Script skips `node_modules/`, `.git/`, and other ignored directories

---

## Related Documentation

- **Project Structure Guide:** `docs/PROJECT-STRUCTURE-FILE-LOCATION-GUIDE.md`
- **Project Rules:** `.cursorrules`
- **Contributing Guide:** `docs/CONTRIBUTING.md`

---

**Last Updated:** 2025-11-27

