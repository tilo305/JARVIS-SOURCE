# CSP Live Debugger

Comprehensive LIVE debugging tool for Content Security Policy (CSP) issues in JARVIS Desktop Voice AI.

## Purpose

This debugger identifies and fixes CSP security warnings:
- Missing CSP configuration
- Insecure CSP policies
- Development vs production CSP differences
- HTML meta tag CSP
- Main process session CSP

## Usage

```bash
node debug/CSP-LIVE-DEBUGGER/csp-live-debugger.js
```

## Features

1. **HTML CSP Analysis**
   - Checks for CSP meta tag
   - Detects unsafe-eval usage
   - Validates CSP syntax

2. **Main Process CSP Analysis**
   - Checks for session CSP setup
   - Verifies webRequest.onHeadersReceived
   - Detects environment-aware policies

3. **Preload Script CSP Context**
   - Verifies preload script exists
   - Checks CSP context isolation

4. **Comprehensive Testing** ✅ NEW
   - Service status testing
   - Configuration validation
   - Directive parsing and validation
   - Security issue detection
   - Complete test runner

## Common Issues Fixed

1. **Missing CSP** - ✅ Fixed by adding session CSP setup
2. **Unsafe-eval Warning** - ✅ Expected in development, suppressed
3. **No Main Process CSP** - ✅ Fixed by adding setupCSP() function
4. **Service Status Test Errors** - ✅ Fixed by adding testServiceStatus() method
5. **Configuration Test Errors** - ✅ Fixed by adding testConfiguration() method

## Based On

- `@cSp DoCs.md` - Content Security Policy documentation
- Electron security best practices
- CSP implementation patterns

## Fix Applied

- ✅ CSP configuration added to `src/main.js`
- ✅ Environment-aware policies (dev vs prod)
- ✅ Security warnings suppressed in development
- ✅ Production policy secure (no unsafe-eval)
- ✅ Test methods added to CSP debugger console
- ✅ Comprehensive test runner implemented

## Console Usage

### In Browser Console (F12)

```javascript
// Run all tests
await CSP_DEBUG.runTests();

// Test service status
await CSP_DEBUG.testServiceStatus();

// Test configuration
await CSP_DEBUG.testConfiguration();

// View violations
CSP_DEBUG.showViolations();

// View statistics
CSP_DEBUG.showStats();

// Get help
CSP_DEBUG.help();
```

### Test Methods

1. **`testServiceStatus()`** - Checks if CSP is configured and active
   - Checks meta tag CSP
   - Checks HTTP header CSP
   - Detects CSP via violation events
   - Handles Electron session CSP

2. **`testConfiguration()`** - Validates CSP configuration
   - Parses CSP directives
   - Validates required directives
   - Checks for security issues
   - Provides detailed validation results

3. **`runTests()`** - Runs all tests and provides summary
   - Runs all tests sequentially
   - Shows pass/fail counts
   - Returns comprehensive results

