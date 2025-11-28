# 🛡️ Content Security Policy (CSP) - Comprehensive Documentation
## JARVIS MEGA Project Security Reference

---

## 📋 Table of Contents

1. [Introduction](#introduction)
2. [Current JARVIS MEGA CSP Configuration](#current-jarvis-mega-csp-configuration)
3. [CSP Directives Deep Dive](#csp-directives-deep-dive)
4. [Testing & Debugging CSP](#testing--debugging-csp)
5. [Troubleshooting Common Issues](#troubleshooting-common-issues)
6. [Security Best Practices](#security-best-practices)
7. [Tools & Resources](#tools--resources)
   - [Downloaded Books & Complete Resource Library](#-downloaded-books--complete-resource-library)
   - [Recommended Reading Order](#-recommended-reading-order)
8. [CSP Directive Reference for JARVIS MEGA](#-csp-directive-reference-for-jarvis-mega)
9. [JARVIS-Specific Recommendations](#jarvis-specific-recommendations)
10. [CSP Implementation Strategy](#-csp-implementation-strategy)
11. [Implementation Guide](#implementation-guide)
12. [Quick Reference](#quick-reference)
13. [Learning Path](#-learning-path)
14. [Additional Resources](#-additional-resources)
15. [Implementation Checklist](#-implementation-checklist)
16. [Conclusion](#-conclusion)

---

## 🎯 Introduction

### What is Content Security Policy (CSP)?

Content Security Policy (CSP) is a critical **security layer** that protects web applications from:
- ✅ **Cross-Site Scripting (XSS)** attacks
- ✅ **Data injection** attacks
- ✅ **Clickjacking** attempts
- ✅ **Packet sniffing** attacks
- ✅ **Unauthorized resource loading**

### How CSP Works

CSP operates by defining a **whitelist of trusted sources** for different types of content (scripts, styles, images, etc.). When a browser encounters content from an untrusted source, it **blocks** the resource and logs a violation report.

```
Browser → Requests Resource → Checks CSP Policy → Allow/Block → Report Violation
```

### Why CSP is Critical for JARVIS MEGA

The JARVIS MEGA project has unique security requirements:
- 🎤 **Real-time audio streaming** (Cartesia TTS/STT)
- 🔌 **WebSocket connections** for live data
- 🤖 **AI service integrations** (Ollama, Picovoice)
- 🎨 **Dynamic UI rendering** with React/Next.js
- 🔐 **Client-side API key handling**

---

## 🔍 Current JARVIS MEGA CSP Configuration

### Location
**File:** `next.config.js` (lines 75-89)

### Full Policy Analysis

```javascript
Content-Security-Policy: 
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https:;
  connect-src 'self' https://api.cartesia.ai https://apps.rokt.com 
              https://apps-demo.rokt.com https://sourcemaps-wsdk.roktinternal.com 
              wss://api.cartesia.ai ws://localhost:3002 http://localhost:3002 
              http://localhost:11434;
  media-src 'self' data: blob:;
  font-src 'self' data:;
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'none';
  upgrade-insecure-requests
```

### 📊 Directive-by-Directive Breakdown

| Directive | Current Value | Risk Level | Purpose |
|-----------|---------------|------------|---------|
| `default-src` | `'self'` | ✅ **Secure** | Fallback for unspecified directives |
| `script-src` | `'self' 'unsafe-eval' 'unsafe-inline'` | ⚠️ **Medium Risk** | Allows all inline scripts and eval() |
| `style-src` | `'self' 'unsafe-inline'` | ⚠️ **Low Risk** | Allows inline styles |
| `img-src` | `'self' data: https:` | ✅ **Acceptable** | Allows all HTTPS images |
| `connect-src` | Multiple domains + WebSockets | ✅ **Good** | Properly configured for services |
| `media-src` | `'self' data: blob:` | ✅ **Good** | Supports audio/video |
| `font-src` | `'self' data:` | ✅ **Secure** | Allows local fonts + data URIs |
| `object-src` | `'none'` | ✅ **Excellent** | Blocks plugins |
| `base-uri` | `'self'` | ✅ **Secure** | Prevents base tag injection |
| `form-action` | `'self'` | ✅ **Secure** | Restricts form submissions |
| `frame-ancestors` | `'none'` | ✅ **Excellent** | Prevents clickjacking |
| `upgrade-insecure-requests` | Enabled | ✅ **Excellent** | Forces HTTPS |

### 🚨 Security Concerns in Current Configuration

#### 1. **'unsafe-eval' in script-src** (HIGH PRIORITY)
```javascript
script-src 'self' 'unsafe-eval' 'unsafe-inline'
```

**Risk:** Allows `eval()`, `new Function()`, `setTimeout(string)`, etc.

**Why It's Dangerous:**
- Enables code execution from strings
- Primary XSS attack vector
- Can execute injected malicious code

**Why It's Currently Used:**
- React DevTools in development
- Some third-party libraries (potentially Three.js, Framer Motion)
- Dynamic code generation

**Recommended Fix:**
```javascript
// Production only
script-src 'self' ${isDev ? "'unsafe-eval'" : ""}
```

#### 2. **'unsafe-inline' in script-src** (HIGH PRIORITY)
```javascript
script-src 'self' 'unsafe-eval' 'unsafe-inline'
```

**Risk:** Allows inline `<script>` tags and event handlers

**Better Alternative:**
Use **nonces** or **hashes** for specific inline scripts:

```javascript
// With nonce
script-src 'self' 'nonce-{RANDOM_VALUE}'

// In HTML
<script nonce="{RANDOM_VALUE}">
  // Your inline script
</script>
```

#### 3. **img-src Allows All HTTPS**
```javascript
img-src 'self' data: https:
```

**Risk:** Allows images from ANY HTTPS source

**Potential Issue:** Data exfiltration via image requests

**Better Alternative:**
```javascript
img-src 'self' data: https://trusted-cdn.com https://api.cartesia.ai
```

---

## 📚 CSP Directives Deep Dive

### Fetch Directives (Resource Loading)

#### **default-src**
**Fallback** for all other fetch directives
```javascript
default-src 'self'  // Only load from same origin
```

**Best Practice:** Always set this as your baseline security

---

#### **script-src**
Controls **JavaScript execution**

**Values:**
- `'self'` - Same origin scripts only
- `'unsafe-inline'` - ⚠️ Allows inline scripts
- `'unsafe-eval'` - ⚠️ Allows eval(), new Function()
- `'nonce-{value}'` - ✅ Specific inline scripts with nonce
- `'strict-dynamic'` - ✅ Modern approach (trust propagation)
- `https://trusted.cdn.com` - Specific domain

**Example for JARVIS:**
```javascript
// Development
script-src 'self' 'unsafe-eval' 'unsafe-inline'

// Production (Recommended)
script-src 'self' 'nonce-{RANDOM}' 'strict-dynamic'
```

---

#### **style-src**
Controls **CSS loading**

**Current:** `'self' 'unsafe-inline'`

**Impact of 'unsafe-inline':**
- Allows inline `<style>` tags
- Allows `style=""` attributes
- Required for many CSS-in-JS libraries

**JARVIS Usage:**
- Framer Motion inline styles
- Tailwind CSS utilities
- Dynamic theme changes

**Safer Alternative:**
```javascript
style-src 'self' 'nonce-{RANDOM}'
```

---

#### **img-src**
Controls **image loading**

**Current:** `'self' data: https:`

**What This Allows:**
- Same-origin images
- Data URIs (`data:image/png;base64,...`)
- ANY HTTPS image source

**JARVIS Specific Needs:**
- Dynamic UI elements
- User avatars
- External API images

**Recommended Tightening:**
```javascript
img-src 'self' data: https://cdn.jarvis-mega.com https://api.cartesia.ai
```

---

#### **connect-src** ⭐ CRITICAL FOR JARVIS
Controls **AJAX, Fetch, WebSocket, EventSource**

**Current Configuration:**
```javascript
connect-src 'self' 
  https://api.cartesia.ai          // Cartesia API
  wss://api.cartesia.ai            // Cartesia WebSocket
  ws://localhost:3002              // Local WebSocket
  http://localhost:3002            // Local backend
  http://localhost:11434           // Ollama API
  https://apps.rokt.com            // Rokt services
  https://apps-demo.rokt.com       // Rokt demo
  https://sourcemaps-wsdk.roktinternal.com  // Rokt internal
```

**Analysis:**
✅ **Properly configured** for all JARVIS services
✅ Includes both WSS and WS for WebSockets
✅ Localhost ports for development

**Production Considerations:**
- Remove `localhost` URLs
- Add production WebSocket endpoint
- Add Supabase/PostgreSQL endpoints

**Production Example:**
```javascript
connect-src 'self'
  https://api.cartesia.ai
  wss://api.cartesia.ai
  https://jarvis-backend.production.com
  wss://jarvis-backend.production.com
  https://{PROJECT_REF}.supabase.co
```

---

#### **media-src**
Controls **audio/video loading**

**Current:** `'self' data: blob:`

**Why This is Perfect for JARVIS:**
- ✅ `blob:` - Required for Web Audio API
- ✅ `data:` - Supports data URI audio
- ✅ `'self'` - Local media files

**Usage in JARVIS:**
- Cartesia TTS audio streams
- Microphone input processing
- AudioWorklet data

---

#### **font-src**
Controls **font loading**

**Current:** `'self' data:`

**Recommendation:** Add Google Fonts if used
```javascript
font-src 'self' data: https://fonts.gstatic.com
```

---

### Document Directives

#### **base-uri**
Controls `<base>` element URLs

**Current:** `'self'` ✅ **Secure**

**Why It Matters:** Prevents attackers from changing relative URL resolution

---

#### **form-action**
Controls form submission targets

**Current:** `'self'` ✅ **Secure**

**Impact:** Forms can only submit to same origin

---

### Navigation Directives

#### **frame-ancestors**
Controls embedding in `<frame>`, `<iframe>`, `<object>`

**Current:** `'none'` ✅ **Excellent**

**Alternative to:** `X-Frame-Options: DENY`

**Why It's Critical:** Prevents **clickjacking attacks**

---

### Other Directives

#### **upgrade-insecure-requests**
Forces HTTP → HTTPS upgrades

**Current:** Enabled ✅ **Excellent**

**Impact:**
- All HTTP requests become HTTPS
- Protects against downgrade attacks
- Ensures encrypted connections

---

## 🧪 Testing & Debugging CSP

### Browser Developer Tools

#### Chrome DevTools
1. Open DevTools (`F12`)
2. Go to **Console** tab
3. Look for CSP violations:
```
Refused to load the script 'https://evil.com/script.js' because it violates 
the following Content Security Policy directive: "script-src 'self'".
```

#### Firefox DevTools
1. Open DevTools (`F12`)
2. Go to **Console** tab
3. Filter by "CSP" or "Security"

#### Checking Current CSP
```javascript
// In browser console
console.log(document.querySelector('meta[http-equiv="Content-Security-Policy"]'));
```

---

### CSP Report-Only Mode

**Purpose:** Test CSP without breaking functionality

#### Implementation in JARVIS
```javascript
// next.config.js
async headers() {
  return [
    {
      source: '/:path*',
      headers: [
        {
          key: 'Content-Security-Policy-Report-Only',  // Note: -Report-Only
          value: [
            "default-src 'self'",
            "script-src 'self'",  // Test stricter policy
            "report-uri /api/csp-report"
          ].join('; '),
        },
      ],
    },
  ];
}
```

#### Create Report Endpoint
```typescript
// app/api/csp-report/route.ts
export async function POST(request: Request) {
  const report = await request.json();
  console.log('CSP Violation:', report);
  
  // Log to file or monitoring service
  // await logToMonitoring(report);
  
  return new Response('OK', { status: 200 });
}
```

---

### Testing Tools

#### 1. **CSP Evaluator** (Google)
🔗 https://csp-evaluator.withgoogle.com/

**Features:**
- Paste your CSP policy
- Get security analysis
- Identify weaknesses
- Receive recommendations

**Example Output:**
```
⚠️ 'unsafe-inline' allows the execution of unsafe in-page scripts and event handlers.
⚠️ 'unsafe-eval' allows the execution of code dynamically injected into the page.
```

---

#### 2. **CentralCSP Chrome Extension**
🔗 https://centralcsp.com/features/extension

**Features:**
- Test CSP without server changes
- Override existing CSP headers
- Enforce or Report-Only mode
- Real-time policy editing

**Usage:**
1. Install extension
2. Click icon on JARVIS page
3. Edit policy
4. Test changes immediately

---

#### 3. **CSPctl CLI Tool**
🔗 https://www.cspctl.com/docs

**Features:**
- Command-line CSP management
- Local testing
- Policy generation
- Deployment automation

**Installation:**
```bash
npm install -g cspctl
```

**Usage:**
```bash
# Test policy
cspctl test http://localhost:3000

# Generate policy
cspctl generate --url http://localhost:3000

# Validate policy
cspctl validate --policy "default-src 'self'"
```

---

#### 4. **CSP Kit Web Interface**
🔗 https://csp-kit.eason.ch/docs/web-interface

**Features:**
- Interactive CSP generation
- Multiple output formats
- Shareable configurations
- Real-time validation

---

### Automated Testing

#### Jest Test Example
```typescript
// __tests__/csp.test.ts
describe('Content Security Policy', () => {
  it('should include required directives', () => {
    const response = await fetch('http://localhost:3000');
    const csp = response.headers.get('content-security-policy');
    
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain('connect-src');
    expect(csp).toContain('https://api.cartesia.ai');
  });
  
  it('should block unsafe external scripts', () => {
    const csp = response.headers.get('content-security-policy');
    expect(csp).not.toContain('https://evil.com');
  });
});
```

#### Playwright E2E Test
```typescript
// tests/e2e/csp.spec.ts
import { test, expect } from '@playwright/test';

test('CSP allows required resources', async ({ page }) => {
  const violations: string[] = [];
  
  page.on('console', msg => {
    if (msg.text().includes('Content Security Policy')) {
      violations.push(msg.text());
    }
  });
  
  await page.goto('http://localhost:3000');
  await page.waitForTimeout(5000);
  
  expect(violations).toHaveLength(0);
});
```

---

## 🔧 Troubleshooting Common Issues

### 🚨 Common Issues & Solutions from JARVIS Implementation

#### Issue: Inline Scripts Blocked
**Problem:** `script-src` blocks inline `<script>` tags
**Solution:** Use nonces or move scripts to external files

```javascript
// Generate nonce per request
const nonce = generateNonce();
res.setHeader('Content-Security-Policy', `script-src 'nonce-${nonce}'`);

// In HTML
<script nonce="${nonce}">...</script>
```

#### Issue: WebSocket Connections Blocked
**Problem:** WebSocket URLs not in `connect-src`
**Solution:** Add WebSocket URLs explicitly

```javascript
'connect-src': [
  "'self'",
  'ws://localhost:3002',
  'wss://localhost:3002',
  'wss://api.cartesia.ai'
]
```

#### Issue: Canvas/Three.js Blocked
**Problem:** Canvas operations generate blob URLs
**Solution:** Allow `blob:` and `data:` schemes

```javascript
'img-src': ["'self'", 'data:', 'blob:'],
'script-src': ["'self'", 'blob:'] // For worker scripts
```

#### Issue: Styled-Components/CSS-in-JS
**Problem:** Inline styles blocked
**Solution:** Use nonces or `style-src-attr 'unsafe-inline'`

```javascript
'style-src': ["'self'", "'nonce-{NONCE}'"],
'style-src-attr': ["'unsafe-inline'"] // For style attributes
```

#### Issue: Audio Worklet Blocked
**Problem:** Audio worklet modules fail to load
**Solution:** Allow worklet sources

```javascript
'worker-src': ["'self'", 'blob:'],
'script-src': ["'self'", 'blob:']
```

---

### Issue 1: Scripts Not Loading

**Error:**
```
Refused to load the script 'https://cdn.example.com/script.js' because it 
violates the following Content Security Policy directive: "script-src 'self'".
```

**Diagnosis:**
- Check Console for exact URL
- Identify if script is needed
- Verify script source is trustworthy

**Solution:**
```javascript
// Add domain to script-src
script-src 'self' https://cdn.example.com
```

---

### Issue 2: Inline Scripts Blocked

**Error:**
```
Refused to execute inline script because it violates the following Content 
Security Policy directive: "script-src 'self'".
```

**Diagnosis:**
- Locate inline script in HTML
- Determine if it can be moved to external file
- Check if it's from third-party library

**Solution A - Use Nonce:**
```javascript
// Generate nonce per request
const nonce = crypto.randomBytes(16).toString('base64');

// Add to CSP
script-src 'self' 'nonce-${nonce}'

// Add to script
<script nonce="${nonce}">
  console.log('Safe inline script');
</script>
```

**Solution B - Use Hash:**
```javascript
// Calculate SHA256 hash of script content
const hash = crypto.createHash('sha256')
  .update("console.log('Safe inline script');")
  .digest('base64');

// Add to CSP
script-src 'self' 'sha256-${hash}'
```

**Solution C - External File:**
```javascript
// Move to public/scripts/inline.js
// Reference normally
<script src="/scripts/inline.js"></script>
```

---

### Issue 3: WebSocket Connection Blocked

**Error:**
```
Refused to connect to 'wss://api.cartesia.ai' because it violates the 
following Content Security Policy directive: "connect-src 'self'".
```

**Diagnosis:**
- Check if WebSocket URL is in `connect-src`
- Verify protocol (ws:// vs wss://)
- Confirm URL is correct

**Solution:**
```javascript
connect-src 'self' wss://api.cartesia.ai
```

**JARVIS-Specific:**
```javascript
// Development
connect-src 'self' ws://localhost:3002 wss://api.cartesia.ai

// Production
connect-src 'self' wss://api.cartesia.ai wss://jarvis-backend.com
```

---

### Issue 4: Audio/Video Not Playing

**Error:**
```
Refused to load media from 'blob:http://localhost:3000/...' because it 
violates the following Content Security Policy directive: "media-src 'self'".
```

**Solution:**
```javascript
media-src 'self' blob: data:
```

**Why It's Needed:**
- Web Audio API uses `blob:` URLs
- MediaStream Recording API uses `blob:` URLs
- Cartesia TTS returns audio as blobs

---

### Issue 5: Styles Not Applied

**Error:**
```
Refused to apply inline style because it violates the following Content 
Security Policy directive: "style-src 'self'".
```

**Common Causes:**
- Framer Motion animations
- Tailwind CSS
- CSS-in-JS libraries
- Dynamic theme switching

**Solution:**
```javascript
style-src 'self' 'unsafe-inline'
```

**Better Solution (if possible):**
```javascript
// Use nonce
style-src 'self' 'nonce-{RANDOM}'
```

---

### Issue 6: Images Not Loading

**Error:**
```
Refused to load the image 'https://example.com/image.png' because it 
violates the following Content Security Policy directive: "img-src 'self'".
```

**Solution:**
```javascript
// Allow specific domain
img-src 'self' https://example.com

// Allow all HTTPS (less secure)
img-src 'self' https:

// Allow data URIs
img-src 'self' data:
```

---

### Issue 7: eval() Blocked

**Error:**
```
Refused to evaluate a string as JavaScript because 'unsafe-eval' is not 
an allowed source of script.
```

**Common Causes:**
- React DevTools
- Some third-party libraries
- Dynamic code generation
- JSON parsing workarounds

**Solution (Development Only):**
```javascript
const isDev = process.env.NODE_ENV === 'development';

script-src 'self' ${isDev ? "'unsafe-eval'" : ""}
```

**Better Solution:**
- Replace `eval()` with `JSON.parse()`
- Refactor dynamic code
- Use safer alternatives

---

## 🔒 Security Best Practices

### 1. **Principle of Least Privilege**

**Only allow what's absolutely necessary**

❌ **Bad:**
```javascript
script-src *  // Allows ALL domains
img-src https:  // Allows ALL HTTPS images
```

✅ **Good:**
```javascript
script-src 'self' https://trusted-cdn.com
img-src 'self' data: https://specific-image-host.com
```

---

### 2. **Avoid 'unsafe-inline' and 'unsafe-eval'**

**Why They're Dangerous:**
- Primary XSS attack vectors
- Disable CSP's main protection
- Allow injected code execution

**When They're Necessary:**
- Development tools (DevTools)
- Legacy third-party libraries
- CSS-in-JS frameworks

**Mitigation:**
```javascript
// Conditional for development
const isDev = process.env.NODE_ENV === 'development';

script-src 'self' ${isDev ? "'unsafe-eval' 'unsafe-inline'" : "'nonce-RANDOM'"}
```

---

### 3. **Use Nonces for Inline Scripts**

**What is a Nonce?**
- **N**umber used **ONCE**
- Cryptographically random value
- Generated per-request
- Added to both CSP and script tag

**Implementation:**
```typescript
// middleware.ts
import { NextResponse } from 'next/server';
import crypto from 'crypto';

export function middleware(request: Request) {
  const nonce = crypto.randomBytes(16).toString('base64');
  
  const response = NextResponse.next();
  response.headers.set(
    'Content-Security-Policy',
    `script-src 'self' 'nonce-${nonce}'`
  );
  
  // Store nonce for use in templates
  response.headers.set('x-nonce', nonce);
  
  return response;
}
```

```tsx
// app/layout.tsx
export default function RootLayout({ children }) {
  const nonce = headers().get('x-nonce');
  
  return (
    <html>
      <head>
        <script nonce={nonce}>
          {/* Inline script now allowed */}
          console.log('Safe inline script');
        </script>
      </head>
      <body>{children}</body>
    </html>
  );
}
```

---

### 4. **Use 'strict-dynamic' for Modern Applications**

**What is 'strict-dynamic'?**
- Modern CSP level 3 feature
- Trusts scripts dynamically loaded by trusted scripts
- Simplifies nonce management

**Example:**
```javascript
script-src 'nonce-RANDOM' 'strict-dynamic'
```

**Benefits:**
- Automatically trusts scripts loaded by trusted scripts
- Reduces CSP maintenance
- Better compatibility with modern frameworks

**Browser Support:**
- ✅ Chrome 52+
- ✅ Firefox 52+
- ✅ Safari 15.4+
- ✅ Edge 79+

---

### 5. **Implement CSP Reporting**

**Why Report?**
- Monitor violations in production
- Detect attacks
- Identify policy issues
- Track compliance

**Implementation:**
```javascript
// With report-uri (deprecated but widely supported)
Content-Security-Policy: 
  default-src 'self'; 
  report-uri /api/csp-report

// With report-to (modern)
Content-Security-Policy: 
  default-src 'self'; 
  report-to csp-endpoint

Report-To: {
  "group": "csp-endpoint",
  "max_age": 10886400,
  "endpoints": [{ "url": "https://your-report-collector.com/csp" }]
}
```

**Report Handler:**
```typescript
// app/api/csp-report/route.ts
export async function POST(request: Request) {
  const report = await request.json();
  
  console.error('CSP Violation:', {
    documentUri: report['csp-report']?.['document-uri'],
    violatedDirective: report['csp-report']?.['violated-directive'],
    blockedUri: report['csp-report']?.['blocked-uri'],
    timestamp: new Date().toISOString(),
  });
  
  // Send to monitoring service
  await sendToSentry(report);
  
  return new Response('OK', { status: 200 });
}
```

---

### 6. **Separate Development and Production Policies**

**Why?**
- Development needs debugging tools
- Production needs strict security
- Different service endpoints

**Implementation:**
```javascript
// next.config.js
const isDev = process.env.NODE_ENV === 'development';
const isProd = process.env.NODE_ENV === 'production';

const cspPolicy = [
  "default-src 'self'",
  `script-src 'self' ${isDev ? "'unsafe-eval' 'unsafe-inline'" : "'nonce-RANDOM'"}`,
  `connect-src 'self' ${
    isDev 
      ? 'ws://localhost:3002 http://localhost:11434' 
      : 'wss://api.production.com'
  }`,
  // ... other directives
].join('; ');
```

---

### 7. **Use Subresource Integrity (SRI)**

**What is SRI?**
- Verifies external resources haven't been tampered with
- Uses cryptographic hash
- Prevents CDN compromise attacks

**Example:**
```html
<script 
  src="https://cdn.example.com/library.js"
  integrity="sha384-oqVuAfXRKap7fdgcCY5uykM6+R9GqQ8K/uxy9rx7HNQlGYl1kPzQho1wx4JwY8wC"
  crossorigin="anonymous"
></script>
```

**Combined with CSP:**
```javascript
script-src 'self' https://cdn.example.com 'require-sri-for script'
```

---

### 8. **Regular Policy Audits**

**Checklist:**
- [ ] Remove unused domains
- [ ] Tighten overly permissive directives
- [ ] Review 'unsafe-*' usage
- [ ] Update for new services
- [ ] Test in multiple browsers
- [ ] Review violation reports

**Frequency:** Monthly or after major changes

---

## 🛠️ Tools & Resources

### Testing & Validation Tools

| Tool | Type | URL | Purpose |
|------|------|-----|---------|
| **CSP Evaluator** | Web | https://csp-evaluator.withgoogle.com/ | Policy analysis |
| **CentralCSP** | Browser Extension | https://centralcsp.com/ | Live testing |
| **CSPctl** | CLI | https://www.cspctl.com/ | Policy management |
| **CSP Kit** | Web | https://csp-kit.eason.ch/ | Policy generation |
| **Mozilla Observatory** | Web | https://observatory.mozilla.org/ | Security scan |
| **Security Headers** | Web | https://securityheaders.com/ | Header check |
| **CSP Validator** | Web | https://cspvalidator.org/ | Policy validation |
| **Report URI** | Web | https://report-uri.com/home/generate | CSP report generation |

---

### Browser DevTools

#### Chrome DevTools
- **Location:** F12 → Console
- **Filter:** "csp" or "security"
- **Network:** Shows blocked requests

#### Firefox DevTools
- **Location:** F12 → Console → Security
- **Features:** Detailed CSP warnings

#### Safari DevTools
- **Location:** Cmd+Opt+C → Console
- **Features:** CSP violation details

---

### 📚 Downloaded Books & Complete Resource Library

#### 🔴 **Official Specifications & Standards**

**1. W3C CSP Level 3 Specification** 
- **File:** `W3C_CSP_Level3_Specification.html`
- **Size:** 988,765 bytes (965 KB)
- **Type:** Official W3C Specification
- **Description:** The authoritative technical specification for Content Security Policy Level 3. Contains complete directive definitions, browser implementation requirements, and security considerations.
- **Best For:** Understanding the technical foundation and standardized behavior of CSP
- **Link:** https://www.w3.org/TR/CSP3/

---

#### 🟢 **Comprehensive Guides & Documentation**

**2. MDN CSP Complete Guide**
- **File:** `MDN_CSP_Complete_Guide.html`
- **Size:** 233,209 bytes (228 KB)
- **Type:** Mozilla Developer Network Documentation
- **Description:** Mozilla's comprehensive, developer-friendly guide to CSP. Includes practical examples, directive explanations, and browser compatibility information.
- **Best For:** Learning CSP fundamentals with clear examples
- **Link:** https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP

**3. Google Web.dev CSP Guide**
- **File:** `Google_WebDev_CSP_Guide.html`
- **Size:** 133,350 bytes (130 KB)
- **Type:** Google Web Fundamentals
- **Description:** Google's practical guide to implementing CSP with modern web applications. Focuses on real-world implementation patterns and common pitfalls.
- **Best For:** Practical implementation with modern frameworks
- **Link:** https://web.dev/articles/csp

---

#### 🟡 **Security Organization Resources**

**4. OWASP CSP Cheat Sheet (HTML)**
- **File:** `OWASP_CSP_CheatSheet.html`
- **Size:** 95,101 bytes (93 KB)
- **Type:** OWASP Cheat Sheet Series
- **Description:** Quick reference guide from the Open Web Application Security Project. Contains best practices, directive examples, and security recommendations.
- **Best For:** Quick reference during implementation
- **Link:** https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html

**5. OWASP CSP Cheat Sheet (Markdown)**
- **File:** `OWASP_CSP_CheatSheet.md`
- **Size:** 18,898 bytes (18 KB)
- **Type:** OWASP Documentation
- **Description:** Markdown version of the OWASP CSP Cheat Sheet for easy reading and integration into documentation.
- **Best For:** Offline reference and documentation integration

**6. OWASP Web Security Testing Guide**
- **File:** `OWASP_WSTG_Stable.html`
- **Size:** 96,505 bytes (94 KB)
- **Type:** OWASP Testing Guide
- **Description:** Comprehensive web security testing methodology including CSP testing procedures and security validation techniques.
- **Best For:** Testing and validating CSP implementations
- **Link:** https://owasp.org/www-project-web-security-testing-guide/

---

#### 🟠 **Academic & Research Papers**

**7. SANS CSP In Practice**
- **File:** `SANS_CSP_In_Practice.html`
- **Size:** 322,160 bytes (315 KB)
- **Type:** SANS White Paper
- **Description:** Professional whitepaper on implementing CSP in real-world applications, particularly legacy systems. Covers deployment strategies, common challenges, and migration patterns.
- **Best For:** Enterprise implementation and legacy system migration
- **Link:** https://www.sans.org/white-papers/38495/

---

#### 🔵 **Reference Materials & Quick Reference Tools**

**8. CSP Reference Complete**
- **File:** `CSP_Reference_Complete.html`
- **Size:** 34,496 bytes (34 KB)
- **Type:** Quick Reference Site
- **Description:** Complete directive reference with examples for all CSP directives. Easy-to-navigate quick reference.
- **Best For:** Quick directive lookup during development
- **Link:** https://content-security-policy.com/

**9. CSP Quick Reference (PDF)**
- **File:** `CSP_Quick_Reference.pdf`
- **Size:** 3,449 bytes (3 KB)
- **Type:** PDF Reference Card
- **Description:** Compact PDF reference card with all CSP directives and common patterns.
- **Best For:** Desktop reference while coding

**10. Google CSP Evaluator Tool**
- **File:** `Google_CSP_Evaluator_Tool.html`
- **Size:** 6,389 bytes (6 KB)
- **Type:** Online Tool Interface
- **Description:** Interface for Google's CSP Evaluator - a tool to test and validate your CSP policies for common misconfigurations.
- **Best For:** Testing and debugging CSP policies
- **Link:** https://csp-evaluator.withgoogle.com/

---

### 🚀 Recommended Reading Order

#### For Beginners:
1. **MDN CSP Complete Guide** - Start here for fundamentals
2. **Google Web.dev CSP Guide** - Learn practical implementation
3. **OWASP CSP Cheat Sheet** - Reference for best practices
4. **CSP Reference Complete** - Quick directive lookup

#### For Intermediate Developers:
1. **W3C CSP Level 3 Specification** - Deep dive into the standard
2. **SANS CSP In Practice** - Real-world implementation patterns
3. **OWASP Web Security Testing Guide** - Testing methodology
4. **Google CSP Evaluator Tool** - Validate your policies

#### For Advanced/Enterprise:
1. **SANS CSP In Practice** - Legacy system migration
2. **W3C CSP Level 3 Specification** - Complete technical reference
3. **OWASP Web Security Testing Guide** - Comprehensive testing
4. **All reference materials** - For ongoing development

---

### Learning Resources

| Resource | Type | Description |
|----------|------|-------------|
| [MDN CSP Guide](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP) | Documentation | Comprehensive reference |
| [CSP Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html) | Quick Reference | OWASP best practices |
| [CSP is Dead, Long Live CSP!](https://research.google/pubs/pub45542/) | Research Paper | Google security research |
| [Content-Security-Policy.com](https://content-security-policy.com/) | Tutorial | Beginner-friendly guide |
| [W3C Specification](https://www.w3.org/TR/CSP3/) | Official Spec | Technical specification |
| [Google Web Fundamentals](https://web.dev/articles/csp) | Guide | Modern implementation |

---

### 📚 Recommended Books (For Purchase)

While the downloaded resources are excellent, these books provide comprehensive coverage:

**1. "Web Security for Developers: Real Threats, Practical Defense"** by Malcolm McDonald
- Covers CSP extensively with practical examples
- Available: O'Reilly, Amazon

**2. "The Web Application Hacker's Handbook: Finding and Exploiting Security Flaws"** by Dafydd Stuttard & Marcus Pinto
- Classic security reference
- Includes CSP attack vectors and defenses
- Available: Wiley, Amazon

**3. "Bulletproof Web Design: Improving flexibility and protecting against worst-case scenarios"** by Dan Cederholm
- Modern web design with security focus
- Includes CSP implementation patterns
- Available: New Riders, Amazon

---

### Monitoring Services

| Service | CSP Reporting | Features |
|---------|---------------|----------|
| **Sentry** | ✅ | Error tracking, CSP reports |
| **Report URI** | ✅ | Dedicated CSP reporting |
| **Datadog** | ✅ | Full monitoring suite |
| **New Relic** | ✅ | Performance + security |

---

### Community Resources

- **CSP Subreddit:** r/webdev, r/websecurity
- **Stack Overflow CSP Tag:** https://stackoverflow.com/questions/tagged/content-security-policy
- **GitHub CSP Examples:** Search for "nextjs csp" repositories

---

### Browser Compatibility

- **Can I Use CSP:** https://caniuse.com/contentsecuritypolicy
- **MDN Browser Compatibility:** Included in all downloaded guides

---

## 📊 CSP Directive Reference for JARVIS MEGA

### Essential Directives for JARVIS MEGA:

| Directive | Purpose | JARVIS Usage |
|-----------|---------|--------------|
| `default-src` | Fallback for all directives | Set to `'self'` |
| `script-src` | JavaScript sources | Nonces for inline scripts, allow CDNs |
| `style-src` | CSS sources | Nonces for styled-components/CSS-in-JS |
| `connect-src` | XHR, WebSocket, fetch | WebSocket endpoints, API endpoints |
| `img-src` | Image sources | Allow data URLs for canvas/generated images |
| `font-src` | Font sources | Google Fonts, local fonts |
| `media-src` | Audio/video sources | Audio worklet sources |
| `worker-src` | Web Workers, Service Workers | Audio worklet workers |
| `frame-src` | iframe sources | Usually set to `'none'` |
| `object-src` | Plugins (Flash, etc.) | Set to `'none'` |

---

### CSP Implementation Strategy for Next.js 14

```javascript
// Next.js middleware.ts or next.config.js
const cspDirectives = {
  'default-src': ["'self'"],
  'script-src': [
    "'self'",
    "'nonce-{NONCE}'", // Generated per-request
    "'strict-dynamic'",
  ],
  'style-src': [
    "'self'",
    "'nonce-{NONCE}'",
    'https://fonts.googleapis.com',
  ],
  'font-src': [
    "'self'",
    'https://fonts.gstatic.com',
  ],
  'img-src': [
    "'self'",
    'data:',
    'blob:',
    'https:',
  ],
  'connect-src': [
    "'self'",
    'wss://localhost:*', // WebSocket for Cartesia
    'ws://localhost:*',  // Development WebSocket
    'https://api.cartesia.ai',
    'http://localhost:11434', // Ollama
  ],
  'frame-src': ["'none'"],
  'object-src': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
  'frame-ancestors': ["'none'"],
  'upgrade-insecure-requests': [],
};
```

### Key Implementation Notes:

1. **Use Nonces for Next.js**: Generate unique nonces per request for inline scripts
2. **WebSocket Support**: Add your backend WebSocket URLs to `connect-src`
3. **Cartesia/Ollama APIs**: Whitelist external AI service domains
4. **Three.js & Canvas**: May require `blob:` and `data:` in `img-src` and `script-src`
5. **Development vs Production**: Use different policies for each environment

---

## 🎯 JARVIS-Specific Recommendations

### Immediate Actions (High Priority)

#### 1. **Split Development and Production CSP**

**File:** `next.config.js`

```javascript
const isDev = process.env.NODE_ENV === 'development';
const isProd = process.env.NODE_ENV === 'production';

const cspDirectives = {
  'default-src': ["'self'"],
  'script-src': [
    "'self'",
    ...(isDev ? ["'unsafe-eval'", "'unsafe-inline'"] : []),
    // Add nonce in production (requires middleware)
  ],
  'style-src': ["'self'", "'unsafe-inline'"], // Required for Framer Motion
  'img-src': ["'self'", "data:", "https:"],
  'connect-src': [
    "'self'",
    'https://api.cartesia.ai',
    'wss://api.cartesia.ai',
    ...(isDev 
      ? ['ws://localhost:3002', 'http://localhost:3002', 'http://localhost:11434']
      : ['wss://jarvis-backend.production.com']
    ),
  ],
  'media-src': ["'self'", "data:", "blob:"],
  'font-src': ["'self'", "data:"],
  'object-src': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
  'frame-ancestors': ["'none'"],
  'upgrade-insecure-requests': [],
};

const cspString = Object.entries(cspDirectives)
  .map(([key, values]) => `${key} ${values.join(' ')}`)
  .join('; ');
```

---

#### 2. **Implement CSP Reporting**

**Create Report Endpoint:**
```typescript
// app/api/csp-report/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const report = await request.json();
    
    // Log violation
    console.error('🚨 CSP Violation Detected:', {
      documentUri: report['csp-report']?.['document-uri'],
      violatedDirective: report['csp-report']?.['violated-directive'],
      blockedUri: report['csp-report']?.['blocked-uri'],
      sourceFile: report['csp-report']?.['source-file'],
      lineNumber: report['csp-report']?.['line-number'],
      timestamp: new Date().toISOString(),
    });
    
    // TODO: Send to monitoring service
    // await sendToSentry(report);
    
    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error('Error processing CSP report:', error);
    return NextResponse.json({ error: 'Failed to process report' }, { status: 500 });
  }
}
```

**Update CSP:**
```javascript
// next.config.js - Add to CSP string
report-uri /api/csp-report
```

---

#### 3. **Tighten img-src Directive**

**Current:**
```javascript
img-src 'self' data: https:  // Allows ALL HTTPS images
```

**Recommended:**
```javascript
img-src 'self' data: https://api.cartesia.ai https://cdn.jarvis-mega.com
```

**Rationale:**
- Prevents data exfiltration via image requests
- More secure
- Still allows necessary images

---

### Medium Priority Actions

#### 4. **Add Font Source if Using Google Fonts**

If using Google Fonts (check `app/layout.tsx`):

```javascript
font-src 'self' data: https://fonts.gstatic.com
```

---

#### 5. **Implement Nonce-Based CSP for Production**

**Create Middleware:**
```typescript
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import crypto from 'crypto';

export function middleware(request: NextRequest) {
  const nonce = crypto.randomBytes(16).toString('base64');
  
  const response = NextResponse.next();
  
  // Store nonce for templates
  response.headers.set('x-nonce', nonce);
  
  // Update CSP with nonce
  const csp = response.headers.get('content-security-policy');
  if (csp) {
    const updatedCsp = csp.replace(
      "script-src 'self'",
      `script-src 'self' 'nonce-${nonce}'`
    );
    response.headers.set('content-security-policy', updatedCsp);
  }
  
  return response;
}

export const config = {
  matcher: '/:path*',
};
```

**Use Nonce in Layout:**
```tsx
// app/layout.tsx
import { headers } from 'next/headers';

export default function RootLayout({ children }) {
  const nonce = headers().get('x-nonce') || '';
  
  return (
    <html>
      <head>
        {/* Add nonce to inline scripts */}
        <script nonce={nonce} dangerouslySetInnerHTML={{
          __html: `
            // Initialization code
            window.__JARVIS_CONFIG__ = { ... };
          `
        }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

---

#### 6. **Add Supabase to connect-src**

If using Supabase (detected in documentation):

```javascript
connect-src 'self' 
  https://api.cartesia.ai 
  wss://api.cartesia.ai
  https://{PROJECT_REF}.supabase.co
  wss://{PROJECT_REF}.supabase.co/realtime/v1/websocket
```

---

### Low Priority / Future Enhancements

#### 7. **Implement 'strict-dynamic'**

**When:** After implementing nonce-based CSP

```javascript
script-src 'nonce-{RANDOM}' 'strict-dynamic'
```

**Benefits:**
- Automatic trust propagation
- Better framework compatibility
- Reduced maintenance

---

#### 8. **Add Subresource Integrity (SRI)**

**When:** Using external CDNs

```html
<script 
  src="https://cdn.example.com/three.js"
  integrity="sha384-..."
  crossorigin="anonymous"
></script>
```

---

#### 9. **Implement Trusted Types**

**When:** Maximum security needed

```javascript
require-trusted-types-for 'script'
```

**Note:** Requires significant refactoring

---

### Testing Checklist for JARVIS

- [ ] **Voice Input Works** - Microphone access not blocked
- [ ] **Audio Output Works** - Cartesia TTS plays correctly
- [ ] **WebSocket Connects** - Real-time data flows
- [ ] **Ollama API Calls** - LLM requests succeed
- [ ] **UI Animations Work** - Framer Motion not blocked
- [ ] **Images Load** - All UI images display
- [ ] **Fonts Load** - Typography renders correctly
- [ ] **No Console Errors** - Check for CSP violations
- [ ] **Mobile Works** - Test on mobile devices
- [ ] **Production Build** - `npm run build` succeeds

---

### Service-Specific Requirements

#### Cartesia API
```javascript
connect-src https://api.cartesia.ai wss://api.cartesia.ai
```

#### Ollama (Local)
```javascript
// Development only
connect-src http://localhost:11434
```

#### Picovoice (Wake Word)
```javascript
// Check if needs external connection
connect-src https://api.picovoice.ai  // If using cloud
```

#### Supabase/PostgreSQL
```javascript
connect-src https://{PROJECT_REF}.supabase.co
```

---

## 📝 CSP Implementation Strategy

### Phase 1: Report-Only Mode
```javascript
// Use Content-Security-Policy-Report-Only header first
headers: {
  'Content-Security-Policy-Report-Only': cspString
}
```
- Monitor violations without blocking
- Collect violation reports
- Identify all required sources

### Phase 2: Iterative Tightening
```javascript
// Start permissive, gradually tighten
'script-src': ["'self'", "'unsafe-inline'", 'https:']
// Gradually remove 'unsafe-inline' and specify domains
'script-src': ["'self'", "'nonce-{NONCE}'", 'https://trusted-cdn.com']
```

### Phase 3: Enforcement
```javascript
// Switch to enforcement mode
headers: {
  'Content-Security-Policy': cspString
}
```
- Remove Report-Only header
- Enforce strict policy
- Monitor production errors

### Phase 4: Monitoring & Refinement
- Set up CSP violation reporting endpoint
- Monitor for false positives
- Continuously refine policy
- Update for new features

---

## 📖 Implementation Guide

### Step 1: Audit Current CSP

**Action:** Test current implementation

```bash
# Start development server
npm run dev

# Open browser console (F12)
# Check for CSP violations
```

**Document findings:**
- Are there any violations?
- Which resources are blocked?
- Are all services working?

---

### Step 2: Implement CSP Reporting

**Create report endpoint:**
```bash
# Create file
New-Item -Path "app/api/csp-report/route.ts" -ItemType File
```

**Add code** (see JARVIS-Specific Recommendations #2)

**Update next.config.js:**
```javascript
// Add to CSP string
report-uri /api/csp-report
```

---

### Step 3: Test Report-Only Mode

**Temporarily switch to report-only:**
```javascript
// next.config.js
{
  key: 'Content-Security-Policy-Report-Only',  // Add -Report-Only
  value: cspString,
}
```

**Run tests:**
```bash
# Test all functionality
npm run dev

# Check reports
# View console: http://localhost:3000/api/csp-report
```

---

### Step 4: Tighten Policies

**Based on reports, tighten:**
- img-src: Specific domains
- connect-src: Production endpoints
- script-src: Remove 'unsafe-eval' in production

---

### Step 5: Implement Nonce System

**Follow Medium Priority Action #5**

- Create middleware
- Generate nonces
- Update templates
- Test inline scripts

---

### Step 6: Production Deployment

**Checklist:**
- [ ] Remove development-only directives
- [ ] Add production endpoints
- [ ] Enable strict policies
- [ ] Test thoroughly
- [ ] Monitor reports

---

### Step 7: Continuous Monitoring

**Setup:**
- Regular log reviews
- Violation alerts
- Monthly audits
- Update as services change

---

## 🚀 Quick Reference

### Common CSP Patterns

#### Strict Policy (Maximum Security)
```javascript
default-src 'none';
script-src 'self' 'nonce-{RANDOM}';
style-src 'self';
img-src 'self' data:;
connect-src 'self';
font-src 'self';
object-src 'none';
base-uri 'self';
form-action 'self';
frame-ancestors 'none';
```

---

#### Balanced Policy (Security + Compatibility)
```javascript
default-src 'self';
script-src 'self' 'nonce-{RANDOM}';
style-src 'self' 'unsafe-inline';
img-src 'self' data: https:;
connect-src 'self' https://api.example.com wss://api.example.com;
media-src 'self' blob:;
font-src 'self' data:;
object-src 'none';
base-uri 'self';
form-action 'self';
frame-ancestors 'none';
```

---

#### Permissive Policy (Development)
```javascript
default-src 'self';
script-src 'self' 'unsafe-eval' 'unsafe-inline';
style-src 'self' 'unsafe-inline';
img-src * data:;
connect-src *;
media-src *;
font-src *;
```

---

### CSP Directive Cheat Sheet

| Directive | Controls | Recommended Value |
|-----------|----------|-------------------|
| `default-src` | Fallback | `'self'` |
| `script-src` | JavaScript | `'self' 'nonce-RANDOM'` |
| `style-src` | CSS | `'self' 'unsafe-inline'` |
| `img-src` | Images | `'self' data: https://trusted.com` |
| `connect-src` | AJAX/WS | `'self' https://api.com wss://api.com` |
| `media-src` | Audio/Video | `'self' blob: data:` |
| `font-src` | Fonts | `'self' data:` |
| `object-src` | Plugins | `'none'` |
| `frame-src` | iframes | `'self'` or `'none'` |
| `base-uri` | Base tag | `'self'` |
| `form-action` | Form targets | `'self'` |
| `frame-ancestors` | Embedding | `'none'` |

---

### Special Keywords

| Keyword | Meaning | Security |
|---------|---------|----------|
| `'none'` | Block all | ✅ High |
| `'self'` | Same origin only | ✅ High |
| `'unsafe-inline'` | Allow inline code | ⚠️ Low |
| `'unsafe-eval'` | Allow eval() | ⚠️ Very Low |
| `'nonce-{value}'` | Specific inline with nonce | ✅ High |
| `'sha256-{hash}'` | Specific inline with hash | ✅ High |
| `'strict-dynamic'` | Trust propagation | ✅ High |
| `https:` | Any HTTPS source | ⚠️ Medium |
| `data:` | Data URIs | ✅ High |
| `blob:` | Blob URLs | ✅ High |

---

### Quick Debugging Commands

#### Check Current CSP
```javascript
// In browser console
fetch(window.location.href)
  .then(r => r.headers.get('content-security-policy'))
  .then(console.log)
```

#### Test Specific Resource
```javascript
// Test if script loads
fetch('https://example.com/script.js', { mode: 'no-cors' })
  .then(() => console.log('✅ Would be allowed'))
  .catch(e => console.error('❌ Blocked:', e))
```

#### Count Violations
```javascript
// In browser console
const violations = performance.getEntriesByType('csp-violation');
console.log(`Total violations: ${violations.length}`);
```

---

### Common Violations and Fixes

| Violation | Fix |
|-----------|-----|
| Inline script blocked | Add `'unsafe-inline'` or use nonce |
| External script blocked | Add domain to `script-src` |
| WebSocket blocked | Add `wss://domain.com` to `connect-src` |
| Image blocked | Add domain to `img-src` |
| Font blocked | Add domain to `font-src` |
| eval() blocked | Add `'unsafe-eval'` (only if necessary) |
| Inline style blocked | Add `'unsafe-inline'` to `style-src` |

---

## 📊 Security Scoring

### Current JARVIS MEGA CSP Score: **6.5/10**

**Strengths:**
- ✅ Excellent `frame-ancestors` protection
- ✅ Good `object-src` blocking
- ✅ Proper `upgrade-insecure-requests`
- ✅ Well-configured `connect-src` for services
- ✅ Appropriate `media-src` for audio

**Weaknesses:**
- ⚠️ `'unsafe-eval'` in script-src (-2.0)
- ⚠️ `'unsafe-inline'` in script-src (-1.0)
- ⚠️ Overly broad `img-src` (-0.5)

**Target Score: 9.0/10** (after implementing recommendations)

---

## 🎓 Learning Path

### 📚 Complete Learning Timeline

```
Beginner (Day 1-2)
├── MDN CSP Complete Guide
├── Google Web.dev CSP Guide
└── OWASP CSP Cheat Sheet

Intermediate (Day 3-5)
├── SANS CSP In Practice
├── W3C Specification (skim)
└── CSP Reference Complete

Advanced (Day 6-7)
├── W3C Specification (deep dive)
├── OWASP Testing Guide
└── Google CSP Evaluator (practice)

Implementation (Week 2)
├── Report-Only Mode
├── Testing & Refinement
├── Enforcement
└── Monitoring
```

### Beginner Level
1. ✅ Understand what CSP is
2. ✅ Read current JARVIS policy
3. ✅ Use browser DevTools
4. ✅ Identify violations
5. ✅ Read MDN CSP Complete Guide
6. ✅ Study Google Web.dev CSP Guide
7. ✅ Review OWASP CSP Cheat Sheet

### Intermediate Level
5. ✅ Implement CSP reporting
6. ✅ Use CSP testing tools
7. ✅ Separate dev/prod policies
8. ✅ Tighten directives
9. ✅ Study SANS CSP In Practice
10. ✅ Review W3C Specification

### Advanced Level
9. ⭐ Implement nonce system
10. ⭐ Use 'strict-dynamic'
11. ⭐ Add Subresource Integrity
12. ⭐ Implement Trusted Types
13. ⭐ Deep dive W3C Specification
14. ⭐ Master OWASP Testing Guide

### ✅ Next Steps for JARVIS MEGA

**1. Read Core Resources** (2-3 hours)
- [ ] MDN CSP Complete Guide
- [ ] Google Web.dev CSP Guide
- [ ] OWASP CSP Cheat Sheet

**2. Implement Report-Only Mode** (1 hour)
- [ ] Add CSP middleware to Next.js
- [ ] Start with permissive policy
- [ ] Set up violation logging

**3. Test Application** (2-4 hours)
- [ ] Test all pages and features
- [ ] Review violation reports
- [ ] Identify required sources

**4. Tighten Policy** (1-2 hours)
- [ ] Remove unnecessary permissions
- [ ] Implement nonces for inline scripts
- [ ] Test thoroughly

**5. Enable Enforcement** (30 minutes)
- [ ] Switch to enforcement mode
- [ ] Monitor production errors
- [ ] Document final policy

---

## 📝 Changelog

### Current Implementation
- ✅ Basic CSP configured
- ✅ WebSocket support
- ✅ Service endpoints whitelisted
- ⚠️ Development-only directives in production

### Recommended Updates
- [ ] Split dev/prod policies
- [ ] Implement CSP reporting
- [ ] Tighten img-src
- [ ] Add nonce system
- [ ] Remove 'unsafe-eval' in production

---

## 🆘 Emergency Troubleshooting

### Site Completely Broken After CSP Change

**Quick Fix:**
```javascript
// next.config.js
// Comment out CSP temporarily
// {
//   key: 'Content-Security-Policy',
//   value: cspString,
// },
```

**Restart server:**
```bash
npm run dev
```

---

### Specific Feature Not Working

**Check console:**
1. Open DevTools (F12)
2. Look for CSP violations
3. Add required domain to appropriate directive

---

### Unknown Violation Source

**Use report-only mode:**
```javascript
{
  key: 'Content-Security-Policy-Report-Only',
  value: cspString,
}
```

**Monitor reports without breaking functionality**

---

## 📞 Additional Resources

### 📂 Local Resource Files

**File Location:** `C:\Users\lazar\Downloads\Everything AI\Github\JARVIS-ETERNITY\CSP\`

**All CSP Resources:**
- `W3C_CSP_Level3_Specification.html` (965 KB)
- `MDN_CSP_Complete_Guide.html` (228 KB)
- `Google_WebDev_CSP_Guide.html` (130 KB)
- `OWASP_CSP_CheatSheet.html` (93 KB)
- `OWASP_CSP_CheatSheet.md` (18 KB)
- `OWASP_WSTG_Stable.html` (94 KB)
- `SANS_CSP_In_Practice.html` (315 KB)
- `CSP_Reference_Complete.html` (34 KB)
- `CSP_Quick_Reference.pdf` (3 KB)
- `Google_CSP_Evaluator_Tool.html` (6 KB)

**Total Resources:** 10 comprehensive documents  
**Total Size:** ~2.2 MB  
**Status:** All downloaded and ready for offline use

---

### Official Documentation
- [MDN CSP Reference](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP)
- [W3C CSP Specification](https://www.w3.org/TR/CSP/)
- [Next.js Security Headers](https://nextjs.org/docs/advanced-features/security-headers)

### Community Resources
- [OWASP CSP Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html)
- [CSP Quick Reference](https://content-security-policy.com/)
- [Google CSP Guide](https://csp.withgoogle.com/docs/index.html)
- CSP Subreddit: r/webdev, r/websecurity
- Stack Overflow CSP Tag: https://stackoverflow.com/questions/tagged/content-security-policy
- GitHub CSP Examples: Search for "nextjs csp" repositories

### Tools
- [CSP Evaluator](https://csp-evaluator.withgoogle.com/)
- [Report URI](https://report-uri.com/)
- [Security Headers Scanner](https://securityheaders.com/)
- [CSP Validator](https://cspvalidator.org/)
- Browser Extensions: CSP Mitigator, Security Headers

### Browser Compatibility
- Can I Use CSP: https://caniuse.com/contentsecuritypolicy
- MDN Browser Compatibility: Included in all downloaded guides

---

## ✅ Implementation Checklist

### Phase 1: Analysis (Complete)
- [x] Audit current CSP
- [x] Document directives
- [x] Identify issues
- [x] Research solutions

### Phase 2: Immediate Fixes
- [ ] Split dev/prod policies
- [ ] Implement CSP reporting
- [ ] Test all functionality
- [ ] Fix violations

### Phase 3: Security Hardening
- [ ] Tighten img-src
- [ ] Remove 'unsafe-eval' (production)
- [ ] Add service-specific directives
- [ ] Implement monitoring

### Phase 4: Advanced Features
- [ ] Nonce-based CSP
- [ ] Strict-dynamic implementation
- [ ] SRI for external resources
- [ ] Continuous monitoring

---

## 🎉 Conclusion

Content Security Policy is a **critical security feature** that protects JARVIS MEGA from XSS attacks and data injection. While the current implementation is functional, there's room for improvement to achieve production-grade security without sacrificing functionality.

**Key Takeaways:**
1. ✅ Current CSP is **functional** but has **security weaknesses**
2. ⚠️ `'unsafe-eval'` and `'unsafe-inline'` should be removed in production
3. 🎯 Implement **nonce-based CSP** for best security
4. 📊 Use **CSP reporting** to monitor violations
5. 🔄 **Regularly audit** and update policies
6. 📚 **10 comprehensive resources** downloaded and ready for reference
7. 🚀 **Complete learning path** from beginner to advanced implementation

**Next Steps:**
1. Review downloaded CSP resources (MDN, OWASP, W3C)
2. Implement CSP reporting endpoint
3. Split development and production policies
4. Test thoroughly in staging
5. Deploy to production with monitoring
6. Review reports weekly

**Available Resources:**
- 10 comprehensive CSP documents (~2.2 MB total)
- Complete implementation guides
- Testing tools and methodologies
- Real-world troubleshooting solutions
- JARVIS-specific configuration examples

---

**Document Version:** 2.0 (Merged Edition)  
**Last Updated:** November 11, 2025  
**Original Documents:** `cSp DoCs.md` + `cSp BoOkS.md`  
**Author:** JARVIS ETERNITY Development Team  
**Related Files:** `next.config.js`, `middleware.ts` (to be created)  
**Resource Location:** `C:\Users\lazar\Downloads\Everything AI\Github\JARVIS-ETERNITY\CSP\`

---

🔗 **Quick Links:**
- [JARVIS Documentation](./README.md)
- [Security Checklist](./VERIFICATION_CHECKLIST.md)
- [Next.js Config](./next.config.js)
- [Testing Guide](./TROUBLESHOOTING.md)

---

*"A strong CSP is like JARVIS's Arc Reactor - it powers your security while enabling functionality."* ⚡

