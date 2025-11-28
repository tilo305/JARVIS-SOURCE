# CSP Security Fixes Generated

Generated: 2025-11-23T22:25:47.457Z

## Issues Found

### 1. UNSAFE_EVAL
- **Severity**: CRITICAL
- **File**: public/index.html
- **Message**: CSP contains unsafe-eval directive (security risk)
- **Fix**: Remove unsafe-eval from production builds, use nonces for development

### 2. UNSAFE_INLINE
- **Severity**: MEDIUM
- **File**: public/index.html
- **Message**: CSP contains unsafe-inline directive
- **Fix**: Use nonces or hashes instead of unsafe-inline

### 3. DEV_CSP_IN_PROD
- **Severity**: WARNING
- **File**: public/index.html
- **Message**: Development CSP policy detected (may be intentional)

### 4. UNSAFE_EVAL_MAIN
- **Severity**: CRITICAL
- **File**: main.js
- **Message**: Main process CSP contains unsafe-eval
- **Fix**: Use environment-based CSP (dev vs prod)

### 5. SECURITY_WARNINGS_DISABLED
- **Severity**: WARNING
- **File**: main.js
- **Message**: Security warnings are disabled


## Recommended Fixes

### 1. HTML_CSP_UPDATE
**File**: public/index.html

**Description**: Update HTML with environment-aware CSP

**Implementation**:

```javascript
<!-- Content Security Policy -->
<!-- Development: Includes unsafe-eval for DevTools -->
<!-- Production: Secure policy without unsafe-eval -->
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline' blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: blob:; connect-src 'self' ws://localhost:* wss://api.example.com https://api.example.com http://localhost:11434; media-src 'self' blob: data:; font-src 'self' data: https://fonts.gstatic.com; object-src 'none'; base-uri 'self'; form-action 'self'">
<!-- Note: In production builds, this should be replaced with production CSP -->
```

### 2. MAIN_PROCESS_CSP
**File**: src/main.js

**Description**: Add CSP session configuration in main process

**Implementation**:

```javascript
// CSP Configuration for Electron
function setupCSP() {
  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
  
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    const devCSP = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-eval' 'unsafe-inline' blob:",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: blob:",
      "connect-src 'self' ws://localhost:* wss://api.example.com https://api.example.com http://localhost:11434",
      "media-src 'self' blob: data:",
      "font-src 'self' data: https://fonts.gstatic.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'"
    ].join('; ');

    const prodCSP = [
      "default-src 'self'",
      "script-src 'self' blob:",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: https:",
      "connect-src 'self' wss://api.example.com https://api.example.com",
      "media-src 'self' blob: data:",
      "font-src 'self' data: https://fonts.gstatic.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "upgrade-insecure-requests"
    ].join('; ');

    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [isDev ? devCSP : prodCSP]
      }
    });
  });

  // Only disable warnings in development
  if (isDev) {
    process.env.ELECTRON_DISABLE_SECURITY_WARNINGS = 'true';
  }
}
```

### 3. CSP_UTILITY
**File**: utils/csp-helper.js

**Description**: Create CSP utility for environment-based policies

**Implementation**:

```javascript
/**
 * CSP Helper Utility
 * Provides environment-aware Content Security Policy configuration
 */

export class CSPHelper {
  /**
   * Get CSP policy for current environment
   */
  static getPolicy(environment = 'development') {
    const isDev = environment === 'development';
    
    if (isDev) {
      return [
        "default-src 'self'",
        "script-src 'self' 'unsafe-eval' 'unsafe-inline' blob:",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "img-src 'self' data: blob:",
        "connect-src 'self' ws://localhost:* wss://api.example.com https://api.example.com http://localhost:11434",
        "media-src 'self' blob: data:",
        "font-src 'self' data: https://fonts.gstatic.com",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'"
      ].join('; ');
    } else {
      return [
        "default-src 'self'",
        "script-src 'self' blob:",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "img-src 'self' data: https:",
        "connect-src 'self' wss://api.example.com https://api.example.com",
        "media-src 'self' blob: data:",
        "font-src 'self' data: https://fonts.gstatic.com",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "upgrade-insecure-requests"
      ].join('; ');
    }
  }

  /**
   * Validate CSP policy
   */
  static validate(policy) {
    const required = ['default-src', 'script-src', 'style-src'];
    const directives = policy.split(';').map(d => d.trim().split(' ')[0]);
    
    const missing = required.filter(req => !directives.includes(req));
    
    return {
      valid: missing.length === 0,
      missing,
      warnings: policy.includes("'unsafe-eval'") 
        ? ['Policy contains unsafe-eval (security risk)'] 
        : []
    };
  }
}
```

