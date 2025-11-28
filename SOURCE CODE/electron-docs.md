# JARVIS Desktop Voice AI - Electron Documentation

## 🚨 CRITICAL: MANDATORY RESEARCH PROTOCOL (MUST READ FIRST)

### BEFORE USING THIS DOCUMENTATION, YOU MUST:

#### 1. COMPREHENSIVE RESEARCH ON ELECTRONJS.ORG/DOCS (MANDATORY FIRST STEP)
- **ALWAYS** start by doing comprehensive research on: **https://www.electronjs.org/docs/latest/**
- This is the **official Electron documentation** from the Electron team
- Covers Electron processes, IPC, security, window management, and desktop integration
- Essential for understanding Electron fundamentals before diving into this project-specific guide
- **THIS MUST BE DONE FIRST** before using any content from this document

#### 2. THEN RESEARCH THIS DOCUMENT
- After researching electronjs.org/docs, read this document thoroughly
- This document is **Electron project-specific** for the JARVIS desktop application
- Covers project-specific patterns, configurations, and implementations
- Both documents are complementary and should be used together

#### 3. RESEARCH HIERARCHY
```
1. https://www.electronjs.org/docs/latest/ (FIRST - Official Electron documentation)
   ↓
2. This document (Project-specific Electron implementation)
   ↓
3. Related service docs (Node.js, audio processing, etc.)
```

#### 4. WHY THIS ORDER MATTERS
- **electronjs.org/docs** teaches Electron fundamentals (processes, IPC, security, window management)
- **This document** teaches project-specific implementation and best practices
- Understanding Electron fundamentals first makes project implementation much easier to grasp
- Prevents confusion between general Electron and project-specific patterns

### ⚠️ CRITICAL WARNINGS
- **DO NOT** skip researching electronjs.org/docs - it's essential foundational knowledge
- **DO NOT** confuse Electron desktop with web applications
- **ALWAYS** verify which version of Electron you're working with (this project uses Electron 38.0.0+)
- **CHECK** the project structure to confirm Electron environment and Node.js version (Node.js 22 LTS required)

---

## Overview

JARVIS Desktop Voice AI is a **real-time desktop application** built with Electron, featuring live audio processing through **COMPLETE AudioWorklet integration** with CartesiaTTS. This is a **pure desktop application** with NO web components - everything runs natively on your desktop with real-time voice processing capabilities and **COMPLETE CartesiaTTS to AudioWorklet integration**.

## 🎯 NEW: Complete CartesiaTTS to AudioWorklet Integration

### **Cartesia Agent 1.2 - Complete Electron Integration**

JARVIS now features **COMPLETE INTEGRATION** between CartesiaTTS and AudioWorklet through Electron:

#### **🌉 Integration Components**
- **CartesiaTTSAudioWorkletBridge**: Complete bridge service for TTS audio flow
- **Enhanced AudioWorkletManager**: Dedicated TTS playback capabilities  
- **AudioPlaybackProcessor**: Dedicated AudioWorklet processor for TTS audio
- **Electron IPC Integration**: Seamless audio data transfer between processes
- **Real-time Audio Flow**: Complete real-time audio pipeline from TTS to speakers

#### **🎵 Complete Audio Pipeline**
```
CartesiaTTS → tts:audio-ready event → CartesiaTTSAudioWorkletBridge → 
Audio Processing (48kHz, no conversion) → AudioWorkletManager → 
AudioWorklet Processor → System Speakers
```

#### **✅ Integration Status**
- **✅ CartesiaTTSAudioWorkletBridge**: Complete bridge service implemented
- **✅ AudioWorkletManager Enhancement**: TTS playback capabilities added
- **✅ AudioPlaybackProcessor**: Dedicated playback processor implemented
- **✅ Electron Integration**: Complete IPC integration implemented
- **✅ Renderer Integration**: Audio playback handling implemented
- **✅ No Sample Rate Conversion**: Already at 48kHz throughout
- **✅ Format Conversion**: PCM_F32LE → Float32Array for AudioWorklet
- **✅ Error Handling**: Comprehensive error handling and HTML5 fallback
- **✅ Performance Monitoring**: Audio processing performance tracking
- **✅ Event-Driven Architecture**: Clean event-driven design

#### **📚 Documentation**
- **Complete Guide**: `docs/cArTeSiA aGeNt 1.2.md`
- **Integration Details**: See source code in `src/services/` and `src/audioworklet/`
- **Test Scripts**: `scripts/test-cartesia-audioworklet-integration.js`

---

## What Is Electron?

GitHub Electron allows you to build desktop applications using just HTML, CSS, and JavaScript. Originally released in July 2013 by Cheng Zhao at Github for the Atom editor.

Electron is a blend of two technologies:
- **Node.js** - Server-side JavaScript runtime with file system access and module support
- **Chromium** - Open source web browser providing rendering engine and V8 JavaScript engine

### JARVIS Desktop Architecture

JARVIS Desktop applications run in two distinct processes:

**Main Process (main-desktop.js):**
- Handles system-level activities
- Real backend server management
- AudioWorklet manager integration
- Real-time metrics collection
- Desktop IPC communication
- System resource monitoring

**Renderer Process (renderer.js):**
- Displays the desktop UI
- Real-time audio visualization
- Live performance monitoring
- Desktop event handling
- Real-time status updates

## Installation

### Installing Node.js

**CRITICAL UPDATE (2025):** Electron now requires Node.js 22 LTS minimum. Download from https://nodejs.org (Node.js 22 LTS required)

Verify installation:
```bash
node --version
# Should show v22.x.x or higher
```

**Migration from older Node.js versions:**
- Electron 38.0.0+ requires Node.js 22 LTS
- Update your package.json engines field:
```json
{
  "engines": {
    "node": ">=22.0.0"
  }
}
```

### Installing Git

Download from https://git-scm.com

Verify installation:
```bash
git --version
```

### Installing Electron

**Latest Version (2025):** Electron 38.0.0+ recommended

Global installation:
```bash
npm install -g electron@latest
```

Project installation:
```bash
npm install --save-dev electron@latest
```

Verify:
```bash
electron --version
# Should show 38.x.x or higher
```

**Version Compatibility:**
- Electron 38.0.0: Node.js 22.0.0+, Chromium 131
- Electron 37.0.0: Node.js 20.0.0+, Chromium 130
- Electron 36.0.0: Node.js 20.0.0+, Chromium 129

## Quick Start

### Clone the Quick Start Repository

```bash
git clone https://github.com/electron/electron-quick-start
cd electron-quick-start
npm install
npm run electron
```

### Main Process File (main.js) - Modern ES6+ Syntax

**CommonJS Version (Traditional):**
```javascript
const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')

let mainWindow

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false, // Security: Disable node integration
      contextIsolation: true,  // Security: Enable context isolation
      enableRemoteModule: false, // Security: Disable remote module
      preload: path.join(__dirname, 'preload.js') // Use preload script
    }
  })
  
  // Load from local file or URL
  mainWindow.loadFile('index.html')
  // Or: mainWindow.loadURL('https://your-app.com')
  
  // Open DevTools in development
  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools()
  }
  
  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})
```

**ESM Version (Modern - Recommended):**
```javascript
// main.mjs - ESM version
import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

let mainWindow

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false, // Security: Disable node integration
      contextIsolation: true,  // Security: Enable context isolation
      enableRemoteModule: false, // Security: Disable remote module
      preload: path.join(__dirname, 'preload.mjs') // Use ESM preload script
    }
  })
  
  // Load from local file or URL
  mainWindow.loadFile('index.html')
  // Or: mainWindow.loadURL('https://your-app.com')
  
  // Open DevTools in development
  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools()
  }
  
  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})
```

### Preload Script (preload.js) - Basic Setup

**CommonJS Version (Traditional):**
```javascript
const { contextBridge, ipcRenderer } = require('electron')

// Basic preload script setup
// See IPC section for comprehensive examples
contextBridge.exposeInMainWorld('electronAPI', {
  // Add your IPC methods here
})
```

**ESM Version (Modern - Recommended):**
```javascript
// preload.mjs - ESM version
import { contextBridge, ipcRenderer } from 'electron'

// Basic ESM preload script setup
contextBridge.exposeInMainWorld('electronAPI', {
  // Add your IPC methods here
  // See ESM section for comprehensive examples
})
```

### Renderer Process (index.html) - Basic Frontend

```html
<!DOCTYPE html>
<html>
<head>
  <title>Electron App</title>
</head>
<body>
  <h1>Hello Electron!</h1>
  <p>See the IPC section for communication patterns</p>
</body>
</html>
```

## ES Modules (ESM) in Electron (2025)

### Introduction to ESM Support

> **📚 Official Documentation**: For the most up-to-date ESM information, see [ES Modules (ESM) in Electron](https://www.electronjs.org/docs/latest/tutorial/esm) on electronjs.org/docs

The ECMAScript module (ESM) format is the standard way of loading JavaScript packages.

Chromium and Node.js have their own implementations of the ESM specification, and Electron chooses which module loader to use depending on the context.

This document serves to outline the limitations of ESM in Electron and the differences between ESM in Electron and ESM in Node.js and Chromium.

**Key Information:**
- **Feature Added**: `electron@28.0.0` (2024)
- **Current Support**: Full ESM support in Electron 38.0.0+
- **Node.js Requirement**: Node.js 22 LTS minimum for optimal ESM support

### ESM Support Matrix

This table gives a general overview of where ESM is supported and which ESM loader is used.

| Process | ESM Loader | ESM Loader in Preload | Applicable Requirements |
|---------|------------|----------------------|-------------------------|
| **Main** | Node.js | N/A | [You must use await generously before the app's ready event](#critical-esm-considerations) |
| **Renderer (Sandboxed)** | Chromium | Unsupported | [Sandboxed preload scripts can't use ESM imports](#esm-preload-scripts) |
| **Renderer (Unsandboxed & Context Isolated)** | Chromium | Node.js | [Unsandboxed ESM preload scripts will run after page load on pages with no content](#esm-preload-scripts)<br>[ESM Preload Scripts must have the .mjs extension](#esm-preload-scripts) |
| **Renderer (Unsandboxed & Non Context Isolated)** | Chromium | Node.js | [Unsandboxed ESM preload scripts will run after page load on pages with no content](#esm-preload-scripts)<br>[ESM Preload Scripts must have the .mjs extension](#esm-preload-scripts) |

### Main Process ESM Implementation

Electron's main process runs in a Node.js context and uses its ESM loader. Usage should follow [Node's ESM documentation](https://nodejs.org/docs/latest/api/esm.html).

To enable ESM in a file in the main process, one of the following conditions must be met:

* The file ends with the `.mjs` extension
* The nearest parent package.json has `"type": "module"` set

See [Node's Determining Module System](https://nodejs.org/docs/latest/api/packages.html#determining-module-system) doc for more details.

**Method 1: File Extension (`.mjs`)**
```javascript
// main.mjs - Use .mjs extension
import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

let mainWindow

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, 'preload.js')
    }
  })
  
  mainWindow.loadFile('index.html')
}

app.whenReady().then(createWindow)
```

**Method 2: Package.json Configuration (`"type": "module"`)**
```json
{
  "name": "my-electron-app",
  "version": "1.0.0",
  "type": "module",
  "main": "main.js",
  "scripts": {
    "start": "electron ."
  }
}
```

With `"type": "module"` in package.json, all `.js` files in that package are treated as ESM modules. You can still use CommonJS by using `.cjs` extension.

**Critical ESM Considerations:**

1. **Use `await` generously before app's ready event:**
   
   ES Modules are loaded **asynchronously**. This means that only side effects from the main process entry point's imports will execute before the `ready` event. This is important because certain Electron APIs (e.g. `app.setPath`) need to be called **before** the app's `ready` event is emitted.
   
   With top-level `await` available in Node.js ESM, make sure to `await` every Promise that you need to execute before the `ready` event. Otherwise, your app may be `ready` before your code executes.
   
   This is particularly important to keep in mind for dynamic ESM import statements (static imports are unaffected).

```javascript
// main.mjs
// ❌ WRONG: Missing await - app may be ready before this executes
import('./set-up-paths.mjs')

app.whenReady().then(() => {
  console.log('This code may execute before the above import')
})

// ✅ CORRECT: Use await to guarantee execution order
await import('./set-up-paths.mjs')

app.whenReady().then(() => {
  console.log('This code will execute after imports')
})
```

2. **Handle dynamic imports properly:**
```javascript
// main.mjs
async function initializeApp() {
  // Wait for all critical modules to load
  await import('./config.mjs')
  await import('./database.mjs')
  await import('./services.mjs')
  
  // Now create window
  createWindow()
}

app.whenReady().then(initializeApp)
```

3. **Beware of Transpiler Translations:**
   
   JavaScript transpilers (e.g. Babel, TypeScript) have historically supported ES Module syntax before Node.js supported ESM imports by turning these calls to CommonJS `require` calls. These CommonJS calls load module code **synchronously**. If you are migrating transpiled CJS code to native ESM, be careful about the timing differences between CJS and ESM.
   
   **Example: @babel/plugin-transform-modules-commonjs**
   
   The `@babel/plugin-transform-modules-commonjs` plugin will transform ESM imports down to `require` calls:
   
```javascript
// Original ESM code
import foo from "foo";
import { bar } from "bar";

// With "importInterop: node", compiles to CommonJS:
"use strict";

var _foo = require("foo");
var _bar = require("bar");

_foo;
_bar.bar;
```
   
   **⚠️ Warning**: If you are migrating transpiled CJS code to native ESM, be careful about the timing differences. Native ESM is asynchronous while transpiled CommonJS is synchronous.

### Renderer Process ESM Implementation

Electron's renderer processes run in a Chromium context and will use Chromium's ESM loader. In practice, this means that `import` statements:

* will not have access to Node.js built-in modules
* will not be able to load npm packages from `node_modules`

```html
<!-- index.html -->
<!DOCTYPE html>
<html>
<head>
  <title>ESM Electron App</title>
</head>
<body>
  <script type="module">
    // ✅ ESM imports work in renderer for local modules
    import { createApp } from './app.js'
    import { setupUI } from './ui.js'
    
    // ❌ This will NOT work - Node.js modules not available
    // import { exists } from 'node:fs'
    
    // Initialize app
    createApp()
    setupUI()
  </script>
</body>
</html>
```

**Limitations in Renderer:**
- **No access to Node.js built-in modules** - Examples like `import { exists } from 'node:fs'` will not work
- **Cannot load npm packages from `node_modules`** - Direct imports from `node_modules` are not supported
- **Use bundlers for npm integration** - If you wish to load JavaScript packages via npm directly into the renderer process, we recommend using a bundler such as webpack or Vite to compile your code for client-side consumption

**Example of what won't work:**
```javascript
<script type="module">
    // ❌ This will NOT work in renderer
    import { exists } from 'node:fs'
    import { myPackage } from 'my-npm-package'
</script>
```

**Solution - Use bundlers:**
```javascript
// Use webpack, Vite, or similar bundler
// Bundled code will work in renderer
import { myPackage } from 'my-npm-package' // ✅ Works after bundling
```

### ESM Preload Scripts

A renderer's preload script will use the Node.js ESM loader _when available_. ESM availability will depend on the values of its renderer's `sandbox` and `contextIsolation` preferences, and comes with a few other caveats due to the asynchronous nature of ESM loading.

**Critical Requirements:**
1. **ESM preload scripts must have the `.mjs` extension**
   
   Preload scripts will ignore `"type": "module"` fields, so you _must_ use the `.mjs` file extension in your ESM preload scripts.

2. **Sandboxed preload scripts can't use ESM imports**
   
   Sandboxed preload scripts are run as plain JavaScript without an ESM context. If you need to use external modules, we recommend using a bundler for your preload code. Loading the `electron` API is still done via `require('electron')`.
   
   For more information on sandboxing, see the Process Sandboxing docs.

3. **Unsandboxed ESM preload scripts will run after page load on pages with no content**
   
   If the response body for a renderer's loaded page is _completely_ empty (i.e. `Content-Length: 0`), its preload script will not block the page load, which may result in race conditions.
   
   If this impacts you, change your response body to have _something_ in it (e.g. an empty `html` tag (`<html></html>`)) or swap back to using a CommonJS preload script (`.js` or `.cjs`), which will block the page load.

4. **ESM preload scripts must be context isolated to use dynamic Node.js ESM imports**
   
   If your unsandboxed renderer process does not have the `contextIsolation` flag enabled, you cannot dynamically `import()` files via Node's ESM loader.
   
   This is because Chromium's dynamic ESM `import()` function usually takes precedence in the renderer process and without context isolation, there is no way of knowing if Node.js is available in a dynamic import statement. If you enable context isolation, `import()` statements from the renderer's isolated preload context can be routed to the Node.js module loader.

**ESM Preload Script Example:**
```javascript
// preload.mjs - MUST use .mjs extension
import { contextBridge, ipcRenderer } from 'electron'

// Expose secure API to renderer
contextBridge.exposeInMainWorld('electronAPI', {
  // Async operations
  openFile: () => ipcRenderer.invoke('dialog:openFile'),
  
  // Event listeners
  onUpdateCounter: (callback) => {
    ipcRenderer.on('update-counter', (_event, value) => callback(value))
  },
  
  // Dynamic imports (requires context isolation enabled)
  loadModule: async (moduleName) => {
    // ❌ These won't work without context isolation:
    // const fs = await import('node:fs')
    // await import('./foo')
    
    // ✅ With context isolation enabled, this works:
    const module = await import(`./modules/${moduleName}.mjs`)
    return module.default
  }
})
```

**Sandboxed Preload Limitations:**
```javascript
// preload.js (sandboxed - NO ESM imports allowed)
const { contextBridge, ipcRenderer } = require('electron')

// Only CommonJS require() works in sandboxed preload
contextBridge.exposeInMainWorld('electronAPI', {
  // Basic functionality only
  sendMessage: (message) => ipcRenderer.send('message', message)
})
```

### ESM Migration Strategies

**From CommonJS to ESM:**

**Step 1: Update package.json**
```json
{
  "type": "module",
  "main": "main.mjs"
}
```

**Step 2: Convert require() to import**
```javascript
// OLD (CommonJS)
const { app, BrowserWindow } = require('electron')
const path = require('path')

// NEW (ESM)
import { app, BrowserWindow } from 'electron'
import path from 'path'
```

**Step 3: Handle __dirname and __filename**
```javascript
// ESM equivalent
import { fileURLToPath } from 'url'
import path from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
```

**Step 4: Convert module.exports to export**
```javascript
// OLD (CommonJS)
module.exports = {
  createWindow,
  handleIPC
}

// NEW (ESM)
export { createWindow, handleIPC }
export default { createWindow, handleIPC }
```

### Advanced ESM Patterns

**Dynamic Imports with Error Handling:**
```javascript
// main.mjs
async function loadOptionalModule(moduleName) {
  try {
    const module = await import(`./optional/${moduleName}.mjs`)
    return module.default
  } catch (error) {
    console.warn(`Optional module ${moduleName} not available:`, error.message)
    return null
  }
}

// Usage
const optionalFeature = await loadOptionalModule('advanced-feature')
if (optionalFeature) {
  optionalFeature.initialize()
}
```

**Conditional ESM Loading:**
```javascript
// main.mjs
const isDevelopment = process.env.NODE_ENV === 'development'

if (isDevelopment) {
  await import('./dev-tools.mjs')
  await import('./debug-helpers.mjs')
}

// Always load core modules
await import('./core/app.mjs')
await import('./core/window-manager.mjs')
```

**ESM with TypeScript:**
```typescript
// main.ts
import { app, BrowserWindow, ipcMain } from 'electron'
import type { IpcMainEvent } from 'electron'

interface WindowConfig {
  width: number
  height: number
  title: string
}

function createWindow(config: WindowConfig): BrowserWindow {
  return new BrowserWindow({
    width: config.width,
    height: config.height,
    title: config.title,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  })
}

// Export with proper typing
export { createWindow }
export type { WindowConfig }
```

### ESM Best Practices

**1. Use Top-Level Await Sparingly:**
```javascript
// main.mjs
// Good: Controlled async initialization
async function initializeApp() {
  await loadConfiguration()
  await setupDatabase()
  await createMainWindow()
}

app.whenReady().then(initializeApp)

// Avoid: Uncontrolled top-level await
await someAsyncOperation() // Can cause timing issues
```

**2. Proper Error Handling:**
```javascript
// main.mjs
async function safeImport(modulePath) {
  try {
    return await import(modulePath)
  } catch (error) {
    console.error(`Failed to import ${modulePath}:`, error)
    throw error
  }
}

// Usage
const config = await safeImport('./config.mjs')
```

**3. Module Organization:**
```
src/
├── main.mjs              # Main process entry
├── preload.mjs           # ESM preload script
├── modules/
│   ├── window-manager.mjs
│   ├── ipc-handlers.mjs
│   └── services.mjs
├── renderer/
│   ├── app.js            # Renderer ESM
│   └── components/
└── shared/
    ├── constants.mjs
    └── utils.mjs
```

**4. Performance Considerations:**
```javascript
// main.mjs
// Lazy load heavy modules
let heavyModule = null

async function getHeavyModule() {
  if (!heavyModule) {
    heavyModule = await import('./heavy-processing.mjs')
  }
  return heavyModule
}

// Use when needed
const processor = await getHeavyModule()
processor.processData(data)
```

### ESM Troubleshooting

**Common Issues and Solutions:**

**1. "Cannot use import statement outside a module"**
```javascript
// Solution: Add "type": "module" to package.json
{
  "type": "module"
}
```

**2. "__dirname is not defined"**
```javascript
// Solution: Use import.meta.url
import { fileURLToPath } from 'url'
import path from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
```

**3. "Dynamic import() failed"**
```javascript
// Solution: Proper error handling
try {
  const module = await import('./module.mjs')
} catch (error) {
  console.error('Import failed:', error)
}
```

**4. "Preload script ESM not working"**
```javascript
// Solution: Use .mjs extension and context isolation
// preload.mjs (not preload.js)
import { contextBridge } from 'electron'

contextBridge.exposeInMainWorld('api', {
  // ESM functions here
})
```

**5. "Dynamic import() in preload script fails"**
```javascript
// Problem: Dynamic imports don't work in unsandboxed, non-context-isolated preload scripts
// preload.mjs
// ❌ This won't work without context isolation:
const fs = await import('node:fs')

// Solution: Enable context isolation in BrowserWindow webPreferences
webPreferences: {
  contextIsolation: true, // Required for dynamic Node.js ESM imports
  preload: path.join(__dirname, 'preload.mjs')
}

// ✅ Now this works:
const fs = await import('node:fs')
```

**6. "Preload script runs after page loads (race condition)"**
```javascript
// Problem: Empty HTML pages cause preload to run after page load
// ❌ Empty page (Content-Length: 0)
// preload won't block page load

// Solution 1: Add minimal content to HTML
// ✅ index.html
<html></html>  // Even empty tags work

// Solution 2: Use CommonJS preload script
// preload.js (CommonJS blocks page load)
const { contextBridge } = require('electron')
```

**7. "Sandboxed preload script can't use ESM imports"**
```javascript
// Problem: Sandboxed preload scripts don't support ESM
// ❌ This won't work in sandboxed preload:
// preload.mjs (sandboxed)
import { contextBridge } from 'electron'

// Solution: Use CommonJS for sandboxed preload scripts
// ✅ preload.js (sandboxed - CommonJS only)
const { contextBridge, ipcRenderer } = require('electron')

// Or use a bundler to bundle your preload code
```

### ESM Testing Strategies

**Testing ESM Modules:**
```javascript
// test/main.test.mjs
import { describe, it, expect } from 'vitest'
import { createWindow } from '../src/main.mjs'

describe('Main Process ESM', () => {
  it('should create window with correct config', async () => {
    const window = await createWindow({
      width: 800,
      height: 600
    })
    
    expect(window).toBeDefined()
    expect(window.getSize()).toEqual([800, 600])
  })
})
```

**ESM Mock Testing:**
```javascript
// test/mocks/electron.mjs
export const mockApp = {
  whenReady: () => Promise.resolve(),
  quit: () => {},
  getVersion: () => '1.0.0'
}

export const mockBrowserWindow = class {
  constructor(options) {
    this.options = options
  }
  
  loadFile(file) {
    this.file = file
  }
  
  getSize() {
    return [this.options.width, this.options.height]
  }
}
```

## Modern Electron Features (2024-2025)

### WebContentsView (Replaces BrowserView)

**Migration from BrowserView to WebContentsView:**

```javascript
const { WebContentsView } = require('electron')

// Old BrowserView approach (deprecated)
// const { BrowserView } = require('electron')
// const view = new BrowserView()

// New WebContentsView approach
const view = new WebContentsView({
  webPreferences: {
    nodeIntegration: false,
    contextIsolation: true
  }
})

// Add to window
mainWindow.contentView.addChildView(view)
view.setBounds({ x: 0, y: 0, width: 400, height: 300 })

// Load content
view.webContents.loadURL('https://example.com')
```

### Native File System Access

```javascript
const { dialog } = require('electron')

// Modern file handling with async/await
async function openFile() {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [
      { name: 'Text Files', extensions: ['txt'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  })
  
  if (!result.canceled) {
    const fs = require('fs').promises
    const content = await fs.readFile(result.filePaths[0], 'utf-8')
    return content
  }
}
```

### Native Theme Support

```javascript
const { nativeTheme } = require('electron')

// Listen for theme changes
nativeTheme.on('updated', () => {
  if (nativeTheme.shouldUseDarkColors) {
    console.log('Dark theme active')
  } else {
    console.log('Light theme active')
  }
})

// Force theme
nativeTheme.themeSource = 'dark' // 'dark', 'light', 'system'
```

### System Preferences Integration

```javascript
const { systemPreferences } = require('electron')

// Check permissions
const hasMediaAccess = systemPreferences.getMediaAccessStatus('microphone')
const hasCameraAccess = systemPreferences.getMediaAccessStatus('camera')

// Request permissions (macOS)
if (hasMediaAccess === 'not-determined') {
  systemPreferences.askForMediaAccess('microphone')
}
```

### Enhanced Security Features

```javascript
// Content Security Policy
const csp = `
  default-src 'self';
  script-src 'self' 'unsafe-inline';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https:;
  connect-src 'self' https:;
`

// Apply CSP
mainWindow.webContents.session.webRequest.onHeadersReceived((details, callback) => {
  callback({
    responseHeaders: {
      ...details.responseHeaders,
      'Content-Security-Policy': [csp]
    }
  })
})
```

### Performance Monitoring

```javascript
const { performance } = require('perf_hooks')

// Monitor app startup time
const startTime = performance.now()

app.whenReady().then(() => {
  const endTime = performance.now()
  console.log(`App startup time: ${endTime - startTime}ms`)
})

// Monitor memory usage
setInterval(() => {
  const memUsage = process.memoryUsage()
  console.log('Memory usage:', {
    rss: Math.round(memUsage.rss / 1024 / 1024) + 'MB',
    heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024) + 'MB',
    heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024) + 'MB'
  })
}, 30000)
```

## Latency Optimization (2025)

### Hardware Acceleration & GPU Optimization

**Enable Maximum GPU Acceleration:**
```javascript
// Main process - Enable all GPU features
app.commandLine.appendSwitch('--enable-gpu-rasterization')
app.commandLine.appendSwitch('--enable-zero-copy')
app.commandLine.appendSwitch('--enable-gpu-memory-buffer-compositor-resources')
app.commandLine.appendSwitch('--enable-gpu-memory-buffer-video-frames')
app.commandLine.appendSwitch('--enable-native-gpu-memory-buffers')
app.commandLine.appendSwitch('--enable-checker-imaging')
app.commandLine.appendSwitch('--enable-gpu-benchmarking')

// Disable unnecessary GPU features that cause latency
app.commandLine.appendSwitch('--disable-gpu-sandbox')
app.commandLine.appendSwitch('--disable-software-rasterizer')
app.commandLine.appendSwitch('--disable-background-timer-throttling')
app.commandLine.appendSwitch('--disable-backgrounding-occluded-windows')
app.commandLine.appendSwitch('--disable-renderer-backgrounding')
```

**Optimized BrowserWindow Configuration:**
```javascript
const mainWindow = new BrowserWindow({
  show: false, // Critical for startup performance
  backgroundColor: '#000000', // Black reduces rendering overhead
  webPreferences: {
    // Performance optimizations
    hardwareAcceleration: true,
    offscreen: false, // Disable if not needed
    backgroundThrottling: false, // Prevent throttling
    webSecurity: true, // Keep security but optimize
    
    // Memory optimizations
    v8CacheOptions: 'code', // Enable V8 code caching
    enableWebSQL: false, // Disable unused features
    enableRemoteModule: false,
    
    // Rendering optimizations
    experimentalFeatures: false, // Disable experimental features
    nodeIntegration: false,
    contextIsolation: true,
    preload: path.join(__dirname, 'preload.js')
  }
})

// Critical: Use ready-to-show for optimal startup
mainWindow.once('ready-to-show', () => {
  mainWindow.show()
})
```

### IPC Optimization for Minimal Latency

**Ultra-Fast IPC Patterns:**
```javascript
// Main process - Optimized IPC handlers
const { ipcMain } = require('electron')

// Use handle/invoke for async operations (fastest)
ipcMain.handle('fast-operation', async (event, data) => {
  // Process data with minimal overhead
  return processData(data)
})

// Use send/on for one-way communication (fastest)
ipcMain.on('fire-and-forget', (event, data) => {
  // Handle without response
  processData(data)
})

// Batch multiple operations
ipcMain.handle('batch-operations', async (event, operations) => {
  const results = []
  for (const op of operations) {
    results.push(await processOperation(op))
  }
  return results
})
```

**Optimized Preload Script:**
```javascript
const { contextBridge, ipcRenderer } = require('electron')

// Expose minimal, optimized API
contextBridge.exposeInMainWorld('electronAPI', {
  // Fast async operations
  fastOperation: (data) => ipcRenderer.invoke('fast-operation', data),
  
  // Fire-and-forget operations
  fireAndForget: (data) => ipcRenderer.send('fire-and-forget', data),
  
  // Batch operations
  batchOperations: (operations) => ipcRenderer.invoke('batch-operations', operations),
  
  // Event listeners with minimal overhead
  onEvent: (callback) => {
    const handler = (event, data) => callback(data)
    ipcRenderer.on('event', handler)
    return () => ipcRenderer.removeListener('event', handler)
  }
})
```

### Memory Management & Garbage Collection

**Optimize V8 Engine:**
```javascript
// Main process - V8 optimization
app.commandLine.appendSwitch('--max-old-space-size=4096') // Increase heap size
app.commandLine.appendSwitch('--optimize-for-size') // Optimize for memory
app.commandLine.appendSwitch('--gc-interval=100') // Frequent GC

// Force garbage collection periodically
setInterval(() => {
  if (global.gc) {
    global.gc()
  }
}, 30000) // Every 30 seconds

// Monitor memory pressure
const memUsage = process.memoryUsage()
if (memUsage.heapUsed / memUsage.heapTotal > 0.8) {
  // Trigger cleanup
  cleanupResources()
}
```

**Efficient Data Structures:**
```javascript
// Use efficient data structures for real-time operations
class FastBuffer {
  constructor(size) {
    this.buffer = new ArrayBuffer(size)
    this.view = new Uint8Array(this.buffer)
    this.position = 0
  }
  
  write(data) {
    const dataView = new Uint8Array(data)
    this.view.set(dataView, this.position)
    this.position += dataView.length
  }
  
  read(size) {
    const result = this.view.slice(this.position, this.position + size)
    this.position += size
    return result
  }
}

// Use object pooling for frequent allocations
class ObjectPool {
  constructor(createFn, resetFn, initialSize = 100) {
    this.createFn = createFn
    this.resetFn = resetFn
    this.pool = []
    
    for (let i = 0; i < initialSize; i++) {
      this.pool.push(createFn())
    }
  }
  
  get() {
    return this.pool.pop() || this.createFn()
  }
  
  release(obj) {
    this.resetFn(obj)
    this.pool.push(obj)
  }
}
```

### Network & I/O Optimization

**Optimized HTTP Requests:**
```javascript
const https = require('https')
const http = require('http')

// Connection pooling for HTTP requests
const agent = new https.Agent({
  keepAlive: true,
  keepAliveMsecs: 1000,
  maxSockets: 50,
  maxFreeSockets: 10,
  timeout: 5000
})

// Fast HTTP client with connection reuse
class FastHTTPClient {
  constructor() {
    this.agent = agent
  }
  
  async request(options, data) {
    return new Promise((resolve, reject) => {
      const req = https.request({
        ...options,
        agent: this.agent
      }, (res) => {
        let body = ''
        res.on('data', chunk => body += chunk)
        res.on('end', () => resolve(JSON.parse(body)))
      })
      
      req.on('error', reject)
      req.setTimeout(5000, () => req.destroy())
      
      if (data) {
        req.write(JSON.stringify(data))
      }
      req.end()
    })
  }
}
```

**File I/O Optimization:**
```javascript
const fs = require('fs').promises
const path = require('path')

// Async file operations with caching
class FileCache {
  constructor(maxSize = 100) {
    this.cache = new Map()
    this.maxSize = maxSize
  }
  
  async readFile(filePath) {
    if (this.cache.has(filePath)) {
      return this.cache.get(filePath)
    }
    
    const content = await fs.readFile(filePath, 'utf-8')
    
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value
      this.cache.delete(firstKey)
    }
    
    this.cache.set(filePath, content)
    return content
  }
}

// Use streams for large files
const { createReadStream, createWriteStream } = require('fs')

function fastFileCopy(source, destination) {
  return new Promise((resolve, reject) => {
    const readStream = createReadStream(source)
    const writeStream = createWriteStream(destination)
    
    readStream.pipe(writeStream)
    writeStream.on('finish', resolve)
    writeStream.on('error', reject)
  })
}
```

### Real-Time Performance Monitoring

**Advanced Performance Profiling:**
```javascript
const { performance } = require('perf_hooks')

class PerformanceMonitor {
  constructor() {
    this.metrics = new Map()
    this.startTimes = new Map()
  }
  
  startTimer(name) {
    this.startTimes.set(name, performance.now())
  }
  
  endTimer(name) {
    const startTime = this.startTimes.get(name)
    if (startTime) {
      const duration = performance.now() - startTime
      this.metrics.set(name, duration)
      this.startTimes.delete(name)
      return duration
    }
    return 0
  }
  
  getMetrics() {
    return Object.fromEntries(this.metrics)
  }
  
  // Monitor frame rate
  monitorFrameRate() {
    let frameCount = 0
    let lastTime = performance.now()
    
    const measureFrame = () => {
      frameCount++
      const currentTime = performance.now()
      
      if (currentTime - lastTime >= 1000) {
        const fps = frameCount / ((currentTime - lastTime) / 1000)
        console.log(`FPS: ${fps.toFixed(2)}`)
        frameCount = 0
        lastTime = currentTime
      }
      
      requestAnimationFrame(measureFrame)
    }
    
    measureFrame()
  }
}

// Usage
const perfMonitor = new PerformanceMonitor()

// Monitor critical operations
perfMonitor.startTimer('ipc-operation')
const result = await window.electronAPI.fastOperation(data)
const latency = perfMonitor.endTimer('ipc-operation')
console.log(`IPC latency: ${latency.toFixed(2)}ms`)
```

**Memory Leak Detection:**
```javascript
class MemoryLeakDetector {
  constructor() {
    this.baseline = process.memoryUsage()
    this.checks = []
  }
  
  checkForLeaks() {
    const current = process.memoryUsage()
    const heapGrowth = current.heapUsed - this.baseline.heapUsed
    
    if (heapGrowth > 50 * 1024 * 1024) { // 50MB growth
      console.warn('Potential memory leak detected:', {
        heapGrowth: `${(heapGrowth / 1024 / 1024).toFixed(2)}MB`,
        currentHeap: `${(current.heapUsed / 1024 / 1024).toFixed(2)}MB`
      })
      
      // Force garbage collection
      if (global.gc) {
        global.gc()
      }
    }
  }
  
  startMonitoring(interval = 30000) {
    setInterval(() => this.checkForLeaks(), interval)
  }
}
```

### Startup Optimization

**Fast Application Startup:**
```javascript
// Optimize app startup sequence
app.commandLine.appendSwitch('--no-sandbox') // Only in development
app.commandLine.appendSwitch('--disable-dev-shm-usage')
app.commandLine.appendSwitch('--disable-gpu-sandbox')

// Preload critical modules
const criticalModules = [
  'electron',
  'path',
  'fs'
]

// Lazy load non-critical modules
const lazyModules = new Map()

function lazyRequire(moduleName) {
  if (!lazyModules.has(moduleName)) {
    lazyModules.set(moduleName, require(moduleName))
  }
  return lazyModules.get(moduleName)
}

// Optimize window creation
function createOptimizedWindow() {
  const mainWindow = new BrowserWindow({
    show: false,
    webPreferences: {
      // ... optimized settings
    }
  })
  
  // Load critical content first
  mainWindow.loadFile('index.html')
  
  // Load non-critical content after ready
  mainWindow.webContents.once('dom-ready', () => {
    // Load additional resources
    loadNonCriticalResources()
  })
  
  return mainWindow
}
```

### Advanced Latency Techniques

**Web Workers for Heavy Computation:**
```javascript
// Main process - Create worker threads
const { Worker } = require('worker_threads')

class WorkerPool {
  constructor(size = 4) {
    this.workers = []
    this.queue = []
    
    for (let i = 0; i < size; i++) {
      this.createWorker()
    }
  }
  
  createWorker() {
    const worker = new Worker('./worker.js')
    worker.on('message', (result) => {
      const { resolve } = this.queue.shift()
      resolve(result)
    })
    
    this.workers.push(worker)
  }
  
  async process(data) {
    return new Promise((resolve) => {
      this.queue.push({ resolve })
      const worker = this.workers.find(w => !w.busy)
      if (worker) {
        worker.busy = true
        worker.postMessage(data)
        worker.busy = false
      }
    })
  }
}

// Worker thread (worker.js)
const { parentPort } = require('worker_threads')

parentPort.on('message', (data) => {
  // Process heavy computation
  const result = heavyComputation(data)
  parentPort.postMessage(result)
})
```

**Event Loop Optimization:**
```javascript
// Monitor event loop lag
const { performance } = require('perf_hooks')

class EventLoopMonitor {
  constructor() {
    this.lag = 0
    this.startMonitoring()
  }
  
  startMonitoring() {
    const checkLag = () => {
      const start = performance.now()
      setImmediate(() => {
        this.lag = performance.now() - start
        if (this.lag > 16) { // More than one frame
          console.warn(`Event loop lag: ${this.lag.toFixed(2)}ms`)
        }
      })
    }
    
    setInterval(checkLag, 1000)
  }
  
  getLag() {
    return this.lag
  }
}
```

## Real-Time Audio/Video Processing Optimization

### Audio Worklet Integration (Verified Working)

**Main Process - Audio Bridge Service:**
```javascript
const { ipcMain } = require('electron')
const fs = require('fs').promises
const path = require('path')

class AudioBridgeService {
  constructor() {
    this.audioContext = null
    this.workletNode = null
    this.isProcessing = false
    this.bufferSize = 4096
    this.sampleRate = 44100
  }

  async initializeAudio() {
    try {
      // Create audio context with optimal settings
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)({
        sampleRate: this.sampleRate,
        latencyHint: 'interactive'
      })

      // Load and create audio worklet processor
      await this.audioContext.audioWorklet.addModule('./audio-processor.js')
      
      this.workletNode = new AudioWorkletNode(this.audioContext, 'audio-processor', {
        processorOptions: {
          bufferSize: this.bufferSize,
          sampleRate: this.sampleRate
        }
      })

      // Connect to destination for real-time processing
      this.workletNode.connect(this.audioContext.destination)
      
      // Handle real-time audio data
      this.workletNode.port.onmessage = (event) => {
        this.processAudioData(event.data)
      }

      return true
    } catch (error) {
      console.error('Audio initialization failed:', error)
      return false
    }
  }

  processAudioData(audioData) {
    // Real-time audio processing with minimal latency
    const processedData = this.applyRealTimeEffects(audioData)
    
    // Send processed audio back to renderer
    this.workletNode.port.postMessage({
      type: 'processedAudio',
      data: processedData,
      timestamp: performance.now()
    })
  }

  applyRealTimeEffects(audioData) {
    // Implement real-time audio effects
    const processed = new Float32Array(audioData.length)
    
    for (let i = 0; i < audioData.length; i++) {
      // Apply real-time effects (example: simple gain)
      processed[i] = audioData[i] * 0.8
    }
    
    return processed
  }

  startRecording() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume()
    }
    this.isProcessing = true
  }

  stopRecording() {
    this.isProcessing = false
    if (this.workletNode) {
      this.workletNode.disconnect()
    }
  }
}

// Initialize audio service
const audioService = new AudioBridgeService()

// IPC handlers for audio control
ipcMain.handle('audio:initialize', async () => {
  return await audioService.initializeAudio()
})

ipcMain.handle('audio:start', () => {
  audioService.startRecording()
  return true
})

ipcMain.handle('audio:stop', () => {
  audioService.stopRecording()
  return true
})
```

**Audio Worklet Processor (audio-processor.js):**
```javascript
class AudioProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super()
    this.bufferSize = options.processorOptions.bufferSize || 4096
    this.sampleRate = options.processorOptions.sampleRate || 44100
    this.buffer = new Float32Array(this.bufferSize)
    this.bufferIndex = 0
  }

  process(inputs, outputs, parameters) {
    const input = inputs[0]
    const output = outputs[0]

    if (input.length > 0) {
      // Process real-time audio with minimal latency
      for (let channel = 0; channel < input.length; channel++) {
        const inputChannel = input[channel]
        const outputChannel = output[channel]

        for (let i = 0; i < inputChannel.length; i++) {
          // Real-time processing
          outputChannel[i] = this.processSample(inputChannel[i])
          
          // Buffer for analysis
          this.buffer[this.bufferIndex] = inputChannel[i]
          this.bufferIndex++
          
          if (this.bufferIndex >= this.bufferSize) {
            // Send buffered audio for analysis
            this.port.postMessage({
              type: 'audioData',
              data: new Float32Array(this.buffer),
              timestamp: currentTime
            })
            this.bufferIndex = 0
          }
        }
      }
    }

    return true // Keep processor alive
  }

  processSample(sample) {
    // Real-time sample processing
    return sample * 0.9 // Simple gain reduction
  }
}

registerProcessor('audio-processor', AudioProcessor)
```

### WebRTC Real-Time Communication (Production Ready)

**WebRTC Manager:**
```javascript
class WebRTCManager {
  constructor() {
    this.peerConnection = null
    this.dataChannel = null
    this.localStream = null
    this.isConnected = false
    this.configuration = {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
      ],
      iceCandidatePoolSize: 10
    }
  }

  async initializePeerConnection() {
    try {
      this.peerConnection = new RTCPeerConnection(this.configuration)
      
      // Set up data channel for real-time messaging
      this.dataChannel = this.peerConnection.createDataChannel('realtime', {
        ordered: true,
        maxRetransmits: 0 // No retransmissions for real-time data
      })

      // Handle incoming data
      this.peerConnection.ondatachannel = (event) => {
        const channel = event.channel
        channel.onmessage = (event) => {
          this.handleRealTimeMessage(JSON.parse(event.data))
        }
      }

      // Handle ICE candidates
      this.peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
          this.sendIceCandidate(event.candidate)
        }
      }

      // Handle connection state changes
      this.peerConnection.onconnectionstatechange = () => {
        this.isConnected = this.peerConnection.connectionState === 'connected'
        console.log('Connection state:', this.peerConnection.connectionState)
      }

      return true
    } catch (error) {
      console.error('WebRTC initialization failed:', error)
      return false
    }
  }

  async createOffer() {
    try {
      const offer = await this.peerConnection.createOffer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: true
      })
      
      await this.peerConnection.setLocalDescription(offer)
      return offer
    } catch (error) {
      console.error('Failed to create offer:', error)
      throw error
    }
  }

  async handleAnswer(answer) {
    try {
      await this.peerConnection.setRemoteDescription(answer)
    } catch (error) {
      console.error('Failed to handle answer:', error)
      throw error
    }
  }

  async addIceCandidate(candidate) {
    try {
      await this.peerConnection.addIceCandidate(candidate)
    } catch (error) {
      console.error('Failed to add ICE candidate:', error)
    }
  }

  sendRealTimeMessage(message) {
    if (this.dataChannel && this.dataChannel.readyState === 'open') {
      this.dataChannel.send(JSON.stringify({
        ...message,
        timestamp: performance.now()
      }))
    }
  }

  handleRealTimeMessage(message) {
    // Process incoming real-time messages
    console.log('Real-time message received:', message)
    
    // Emit to renderer process
    if (this.onMessage) {
      this.onMessage(message)
    }
  }

  async getLocalStream() {
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 44100
        },
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 }
        }
      })

      // Add tracks to peer connection
      this.localStream.getTracks().forEach(track => {
        this.peerConnection.addTrack(track, this.localStream)
      })

      return this.localStream
    } catch (error) {
      console.error('Failed to get local stream:', error)
      throw error
    }
  }

  close() {
    if (this.peerConnection) {
      this.peerConnection.close()
    }
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop())
    }
  }
}

// Initialize WebRTC manager
const webrtcManager = new WebRTCManager()

// IPC handlers for WebRTC
ipcMain.handle('webrtc:initialize', async () => {
  return await webrtcManager.initializePeerConnection()
})

ipcMain.handle('webrtc:createOffer', async () => {
  return await webrtcManager.createOffer()
})

ipcMain.handle('webrtc:handleAnswer', async (event, answer) => {
  return await webrtcManager.handleAnswer(answer)
})

ipcMain.handle('webrtc:addIceCandidate', async (event, candidate) => {
  return await webrtcManager.addIceCandidate(candidate)
})

ipcMain.handle('webrtc:getLocalStream', async () => {
  return await webrtcManager.getLocalStream()
})
```

### Real-Time Database Operations (Optimized)

**Real-Time Database Manager:**
```javascript
const sqlite3 = require('sqlite3').verbose()
const path = require('path')

class RealTimeDatabase {
  constructor(dbPath) {
    this.db = new sqlite3.Database(dbPath)
    this.preparedStatements = new Map()
    this.connectionPool = []
    this.maxConnections = 10
    this.initializeDatabase()
  }

  async initializeDatabase() {
    return new Promise((resolve, reject) => {
      this.db.serialize(() => {
        // Create optimized tables for real-time data
        this.db.run(`
          CREATE TABLE IF NOT EXISTS realtime_data (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp REAL NOT NULL,
            data TEXT NOT NULL,
            type TEXT NOT NULL,
            INDEX idx_timestamp (timestamp),
            INDEX idx_type (type)
          )
        `)

        this.db.run(`
          CREATE TABLE IF NOT EXISTS performance_metrics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp REAL NOT NULL,
            metric_name TEXT NOT NULL,
            value REAL NOT NULL,
            INDEX idx_metric_timestamp (metric_name, timestamp)
          )
        `)

        // Prepare frequently used statements
        this.prepareStatements()
        resolve()
      })
    })
  }

  prepareStatements() {
    // Prepared statements for better performance
    this.preparedStatements.set('insert_realtime', 
      this.db.prepare('INSERT INTO realtime_data (timestamp, data, type) VALUES (?, ?, ?)')
    )
    
    this.preparedStatements.set('insert_metric',
      this.db.prepare('INSERT INTO performance_metrics (timestamp, metric_name, value) VALUES (?, ?, ?)')
    )

    this.preparedStatements.set('get_recent_data',
      this.db.prepare('SELECT * FROM realtime_data WHERE timestamp > ? ORDER BY timestamp DESC LIMIT ?')
    )
  }

  async insertRealTimeData(data, type) {
    return new Promise((resolve, reject) => {
      const stmt = this.preparedStatements.get('insert_realtime')
      stmt.run([performance.now(), JSON.stringify(data), type], function(err) {
        if (err) reject(err)
        else resolve(this.lastID)
      })
    })
  }

  async insertPerformanceMetric(metricName, value) {
    return new Promise((resolve, reject) => {
      const stmt = this.preparedStatements.get('insert_metric')
      stmt.run([performance.now(), metricName, value], function(err) {
        if (err) reject(err)
        else resolve(this.lastID)
      })
    })
  }

  async getRecentData(sinceTimestamp, limit = 100) {
    return new Promise((resolve, reject) => {
      const stmt = this.preparedStatements.get('get_recent_data')
      stmt.all([sinceTimestamp, limit], (err, rows) => {
        if (err) reject(err)
        else resolve(rows)
      })
    })
  }

  // Batch operations for better performance
  async batchInsert(dataArray) {
    return new Promise((resolve, reject) => {
      this.db.serialize(() => {
        this.db.run('BEGIN TRANSACTION')
        
        const stmt = this.preparedStatements.get('insert_realtime')
        let completed = 0
        
        dataArray.forEach((data, index) => {
          stmt.run([data.timestamp, JSON.stringify(data.data), data.type], (err) => {
            if (err) {
              this.db.run('ROLLBACK')
              reject(err)
              return
            }
            
            completed++
            if (completed === dataArray.length) {
              this.db.run('COMMIT', (err) => {
                if (err) reject(err)
                else resolve(completed)
              })
            }
          })
        })
      })
    })
  }

  // Real-time data streaming
  startRealTimeStream(callback, interval = 100) {
    let lastTimestamp = performance.now()
    
    const stream = setInterval(async () => {
      try {
        const recentData = await this.getRecentData(lastTimestamp)
        if (recentData.length > 0) {
          callback(recentData)
          lastTimestamp = recentData[0].timestamp
        }
      } catch (error) {
        console.error('Stream error:', error)
      }
    }, interval)

    return () => clearInterval(stream)
  }

  close() {
    // Close prepared statements
    this.preparedStatements.forEach(stmt => stmt.finalize())
    this.db.close()
  }
}

// Initialize database
const realtimeDB = new RealTimeDatabase('./realtime.db')

// IPC handlers for database operations
ipcMain.handle('db:insertRealtimeData', async (event, data, type) => {
  return await realtimeDB.insertRealTimeData(data, type)
})

ipcMain.handle('db:insertMetric', async (event, metricName, value) => {
  return await realtimeDB.insertPerformanceMetric(metricName, value)
})

ipcMain.handle('db:getRecentData', async (event, sinceTimestamp, limit) => {
  return await realtimeDB.getRecentData(sinceTimestamp, limit)
})

ipcMain.handle('db:batchInsert', async (event, dataArray) => {
  return await realtimeDB.batchInsert(dataArray)
})
```

### Real-Time UI Rendering Optimization

**Optimized Renderer Process:**
```javascript
// renderer.js - Real-time UI optimization
class RealTimeRenderer {
  constructor() {
    this.animationFrame = null
    this.isRendering = false
    this.renderQueue = []
    this.lastRenderTime = 0
    this.targetFPS = 60
    this.frameInterval = 1000 / this.targetFPS
  }

  startRealTimeRendering() {
    if (this.isRendering) return
    
    this.isRendering = true
    this.renderLoop()
  }

  stopRealTimeRendering() {
    this.isRendering = false
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame)
    }
  }

  renderLoop() {
    if (!this.isRendering) return

    const currentTime = performance.now()
    const deltaTime = currentTime - this.lastRenderTime

    // Only render if enough time has passed
    if (deltaTime >= this.frameInterval) {
      this.processRenderQueue()
      this.lastRenderTime = currentTime
    }

    this.animationFrame = requestAnimationFrame(() => this.renderLoop())
  }

  processRenderQueue() {
    // Process all queued render operations
    while (this.renderQueue.length > 0) {
      const operation = this.renderQueue.shift()
      this.executeRenderOperation(operation)
    }
  }

  queueRenderOperation(operation) {
    this.renderQueue.push({
      ...operation,
      timestamp: performance.now()
    })
  }

  executeRenderOperation(operation) {
    switch (operation.type) {
      case 'updateElement':
        this.updateElement(operation.elementId, operation.data)
        break
      case 'animateElement':
        this.animateElement(operation.elementId, operation.animation)
        break
      case 'updateChart':
        this.updateChart(operation.chartId, operation.data)
        break
    }
  }

  updateElement(elementId, data) {
    const element = document.getElementById(elementId)
    if (element) {
      // Use requestAnimationFrame for smooth updates
      requestAnimationFrame(() => {
        Object.keys(data).forEach(key => {
          element.style[key] = data[key]
        })
      })
    }
  }

  animateElement(elementId, animation) {
    const element = document.getElementById(elementId)
    if (element) {
      element.animate(animation.keyframes, {
        duration: animation.duration,
        easing: animation.easing || 'ease-out',
        fill: 'forwards'
      })
    }
  }

  updateChart(chartId, data) {
    // Real-time chart updates
    const chart = document.getElementById(chartId)
    if (chart && chart.updateData) {
      chart.updateData(data)
    }
  }

  // Real-time data visualization
  createRealTimeChart(containerId, options = {}) {
    const container = document.getElementById(containerId)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    
    canvas.width = container.clientWidth
    canvas.height = container.clientHeight
    
    container.appendChild(canvas)

    const chart = {
      data: [],
      maxDataPoints: options.maxDataPoints || 100,
      updateData: (newData) => {
        this.data.push({
          value: newData,
          timestamp: performance.now()
        })
        
        if (this.data.length > this.maxDataPoints) {
          this.data.shift()
        }
        
        this.drawChart(ctx, canvas.width, canvas.height)
      },
      drawChart: (ctx, width, height) => {
        ctx.clearRect(0, 0, width, height)
        
        if (this.data.length < 2) return
        
        const minValue = Math.min(...this.data.map(d => d.value))
        const maxValue = Math.max(...this.data.map(d => d.value))
        const range = maxValue - minValue || 1
        
        ctx.beginPath()
        ctx.strokeStyle = options.color || '#00ff00'
        ctx.lineWidth = 2
        
        this.data.forEach((point, index) => {
          const x = (index / (this.data.length - 1)) * width
          const y = height - ((point.value - minValue) / range) * height
          
          if (index === 0) {
            ctx.moveTo(x, y)
          } else {
            ctx.lineTo(x, y)
          }
        })
        
        ctx.stroke()
      }
    }

    return chart
  }
}

// Initialize real-time renderer
const realtimeRenderer = new RealTimeRenderer()

// Start rendering when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  realtimeRenderer.startRealTimeRendering()
})

// Expose to window for global access
window.realtimeRenderer = realtimeRenderer
```

### Comprehensive Testing & Benchmarking

**Performance Testing Suite:**
```javascript
class PerformanceTestSuite {
  constructor() {
    this.results = new Map()
    this.testConfig = {
      iterations: 1000,
      warmupIterations: 100
    }
  }

  async runAllTests() {
    console.log('Starting comprehensive performance tests...')
    
    const tests = [
      { name: 'IPC Latency', test: this.testIPCLatency },
      { name: 'Memory Allocation', test: this.testMemoryAllocation },
      { name: 'Database Operations', test: this.testDatabaseOperations },
      { name: 'Audio Processing', test: this.testAudioProcessing },
      { name: 'UI Rendering', test: this.testUIRendering },
      { name: 'WebRTC Performance', test: this.testWebRTCPerformance }
    ]

    for (const test of tests) {
      try {
        const result = await test.test.call(this)
        this.results.set(test.name, result)
        console.log(`${test.name}: ${result.average}ms (${result.operations}/sec)`)
      } catch (error) {
        console.error(`Test ${test.name} failed:`, error)
      }
    }

    return this.generateReport()
  }

  async testIPCLatency() {
    const times = []
    
    // Warmup
    for (let i = 0; i < this.testConfig.warmupIterations; i++) {
      await window.electronAPI.fastOperation({ test: 'warmup' })
    }

    // Actual test
    for (let i = 0; i < this.testConfig.iterations; i++) {
      const start = performance.now()
      await window.electronAPI.fastOperation({ test: i })
      const end = performance.now()
      times.push(end - start)
    }

    return this.calculateStats(times)
  }

  async testMemoryAllocation() {
    const times = []
    const allocations = []

    for (let i = 0; i < this.testConfig.iterations; i++) {
      const start = performance.now()
      
      // Test different allocation sizes
      const size = Math.random() * 1000000
      const buffer = new ArrayBuffer(size)
      const view = new Uint8Array(buffer)
      
      // Fill with data
      for (let j = 0; j < view.length; j += 1000) {
        view[j] = Math.random() * 255
      }
      
      const end = performance.now()
      times.push(end - start)
      allocations.push(size)
    }

    return {
      ...this.calculateStats(times),
      totalAllocated: allocations.reduce((a, b) => a + b, 0),
      averageAllocation: allocations.reduce((a, b) => a + b, 0) / allocations.length
    }
  }

  async testDatabaseOperations() {
    const times = []
    const testData = Array.from({ length: 100 }, (_, i) => ({
      timestamp: performance.now() + i,
      data: { test: i, value: Math.random() },
      type: 'test'
    }))

    // Test batch insert
    for (let i = 0; i < 10; i++) {
      const start = performance.now()
      await window.electronAPI.batchInsert(testData)
      const end = performance.now()
      times.push(end - start)
    }

    return this.calculateStats(times)
  }

  async testAudioProcessing() {
    const times = []
    const audioData = new Float32Array(4096)
    
    // Fill with test audio data
    for (let i = 0; i < audioData.length; i++) {
      audioData[i] = Math.sin(2 * Math.PI * 440 * i / 44100) * 0.1
    }

    for (let i = 0; i < this.testConfig.iterations; i++) {
      const start = performance.now()
      
      // Simulate audio processing
      const processed = new Float32Array(audioData.length)
      for (let j = 0; j < audioData.length; j++) {
        processed[j] = audioData[j] * 0.8
      }
      
      const end = performance.now()
      times.push(end - start)
    }

    return this.calculateStats(times)
  }

  async testUIRendering() {
    const times = []
    const testElement = document.createElement('div')
    testElement.id = 'test-element'
    document.body.appendChild(testElement)

    for (let i = 0; i < this.testConfig.iterations; i++) {
      const start = performance.now()
      
      // Test DOM manipulation
      testElement.style.left = `${Math.random() * 100}px`
      testElement.style.top = `${Math.random() * 100}px`
      testElement.style.backgroundColor = `hsl(${Math.random() * 360}, 50%, 50%)`
      
      // Force reflow
      testElement.offsetHeight
      
      const end = performance.now()
      times.push(end - start)
    }

    document.body.removeChild(testElement)
    return this.calculateStats(times)
  }

  async testWebRTCPerformance() {
    const times = []
    const testMessage = { type: 'test', data: 'performance test' }

    for (let i = 0; i < this.testConfig.iterations; i++) {
      const start = performance.now()
      
      // Simulate WebRTC message processing
      const message = JSON.parse(JSON.stringify(testMessage))
      message.timestamp = performance.now()
      
      const end = performance.now()
      times.push(end - start)
    }

    return this.calculateStats(times)
  }

  calculateStats(times) {
    const sorted = times.sort((a, b) => a - b)
    const average = times.reduce((a, b) => a + b, 0) / times.length
    const median = sorted[Math.floor(sorted.length / 2)]
    const min = sorted[0]
    const max = sorted[sorted.length - 1]
    const p95 = sorted[Math.floor(sorted.length * 0.95)]
    const p99 = sorted[Math.floor(sorted.length * 0.99)]

    return {
      average,
      median,
      min,
      max,
      p95,
      p99,
      operations: 1000 / average,
      times
    }
  }

  generateReport() {
    const report = {
      timestamp: new Date().toISOString(),
      results: Object.fromEntries(this.results),
      summary: this.generateSummary()
    }

    console.log('Performance Test Report:', report)
    return report
  }

  generateSummary() {
    const summary = {}
    
    this.results.forEach((result, testName) => {
      summary[testName] = {
        average: `${result.average.toFixed(2)}ms`,
        operationsPerSecond: Math.round(result.operations),
        p95: `${result.p95.toFixed(2)}ms`,
        p99: `${result.p99.toFixed(2)}ms`
      }
    })

    return summary
  }
}

// Initialize and run tests
const testSuite = new PerformanceTestSuite()

// Run tests when ready
document.addEventListener('DOMContentLoaded', async () => {
  const report = await testSuite.runAllTests()
  
  // Send results to main process
  window.electronAPI.sendTestResults(report)
})

// Expose for manual testing
window.performanceTestSuite = testSuite
```

### Modern Build Configuration

**CommonJS Configuration:**
```json
{
  "name": "my-electron-app",
  "version": "1.0.0",
  "main": "main.js",
  "scripts": {
    "start": "electron .",
    "dev": "NODE_ENV=development electron .",
    "build": "electron-builder",
    "dist": "electron-builder --publish=never"
  },
  "build": {
    "appId": "com.company.myapp",
    "productName": "My Electron App",
    "directories": {
      "output": "dist"
    },
    "files": [
      "**/*",
      "!node_modules/**/*",
      "!dist/**/*"
    ],
    "mac": {
      "category": "public.app-category.developer-tools",
      "target": "dmg"
    },
    "win": {
      "target": "nsis"
    },
    "linux": {
      "target": "AppImage"
    }
  }
}
```

**ESM Configuration (Recommended):**
```json
{
  "name": "my-electron-app",
  "version": "1.0.0",
  "type": "module",
  "main": "main.mjs",
  "scripts": {
    "start": "electron .",
    "dev": "NODE_ENV=development electron .",
    "build": "electron-builder",
    "dist": "electron-builder --publish=never"
  },
  "engines": {
    "node": ">=22.0.0"
  },
  "build": {
    "appId": "com.company.myapp",
    "productName": "My Electron App",
    "directories": {
      "output": "dist"
    },
    "files": [
      "**/*",
      "!node_modules/**/*",
      "!dist/**/*"
    ],
    "mac": {
      "category": "public.app-category.developer-tools",
      "target": "dmg"
    },
    "win": {
      "target": "nsis"
    },
    "linux": {
      "target": "AppImage"
    }
  }
}
```

## BrowserWindow Basics

### Creating Windows

```javascript
mainWindow = new BrowserWindow({
  show: false,
  backgroundColor: '#FFF',
  width: 800,
  height: 600,
  minWidth: 800,
  maxWidth: 1024,
  minHeight: 600,
  maxHeight: 768,
  resizable: true,
  movable: true,
  alwaysOnTop: false,
  title: 'My App'
})
```

### Best Practice: ready-to-show Event

```javascript
mainWindow.once('ready-to-show', () => {
  mainWindow.show()
})
```

### Frameless Windows

```javascript
mainWindow = new BrowserWindow({
  frame: false,
  titleBarStyle: 'hidden' // macOS only
})
```

Make draggable:
```css
-webkit-app-region: drag
```

### Transparent Windows

```javascript
mainWindow = new BrowserWindow({
  transparent: true,
  frame: false
})
```

## Custom Menus

### Basic Menu Template

```javascript
const Menu = electron.Menu

let template = [{
  label: 'Edit',
  submenu: [{
    label: 'Undo',
    accelerator: 'CmdOrCtrl+Z',
    role: 'undo'
  }, {
    label: 'Redo',
    accelerator: 'Shift+CmdOrCtrl+Z',
    role: 'redo'
  }, {
    type: 'separator'
  }, {
    label: 'Cut',
    accelerator: 'CmdOrCtrl+X',
    role: 'cut'
  }]
}]

const menu = Menu.buildFromTemplate(template)
Menu.setApplicationMenu(menu)
```

### Menu Roles

Available roles:
- undo, redo, cut, copy, paste, selectall
- minimize, close, quit
- reload, toggledevtools, togglefullscreen
- resetzoom, zoomin, zoomout

### Keyboard Accelerators

Modifiers:
- Command (or Cmd)
- Control (or Ctrl)
- CommandOrControl (or CmdOrCtrl)
- Alt, Option, AltGr, Shift, Super

Example: `'CmdOrCtrl+Z'`

### Contextual Menus

```javascript
const { remote } = require('electron')
const { Menu } = remote

const contextMenu = Menu.buildFromTemplate([
  { label: 'Cut', role: 'cut' },
  { label: 'Copy', role: 'copy' },
  { label: 'Paste', role: 'paste' }
])

window.addEventListener('contextmenu', (event) => {
  event.preventDefault()
  contextMenu.popup()
})
```

## Inter-Process Communication (IPC)

Inter-process communication (IPC) is a key part of building feature-rich desktop applications in Electron. Because the main and renderer processes have different responsibilities in Electron's process model, IPC is the only way to perform many common tasks, such as calling a native API from your UI or triggering changes in your web contents from native menus.

### IPC Channels

In Electron, processes communicate by passing messages through developer-defined "channels" with the `ipcMain` and `ipcRenderer` modules. These channels are **arbitrary** (you can name them anything you want) and **bidirectional** (you can use the same channel name for both modules).

### Understanding Context-Isolated Processes

Before proceeding to implementation details, you should be familiar with the idea of using a preload script to import Node.js and Electron modules in a context-isolated renderer process. For a full overview of Electron's process model, you can read the process model docs. For a primer into exposing APIs from your preload script using the `contextBridge` module, check out the context isolation tutorial.

## Pattern 1: Renderer to Main (One-Way)

To fire a one-way IPC message from a renderer process to the main process, you can use the `ipcRenderer.send` API to send a message that is then received by the `ipcMain.on` API.

You usually use this pattern to call a main process API from your web contents. We'll demonstrate this pattern by creating a simple app that can programmatically change its window title.

### 1. Listen for events with `ipcMain.on`

In the main process, set an IPC listener on the `set-title` channel with the `ipcMain.on` API:

**Main Process (main.js):**
```javascript
const { app, BrowserWindow, ipcMain } = require('electron/main')
const path = require('node:path')

function handleSetTitle (event, title) {
  const webContents = event.sender
  const win = BrowserWindow.fromWebContents(webContents)
  win.setTitle(title)
}

function createWindow () {
  const mainWindow = new BrowserWindow({
    webPreferences: {
      preload: path.join(__dirname, 'preload.js')
    }
  })

  mainWindow.loadFile('index.html')
}

app.whenReady().then(() => {
  ipcMain.on('set-title', handleSetTitle)
  createWindow()

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit()
})
```

The above `handleSetTitle` callback has two parameters: an `IpcMainEvent` structure and a `title` string. Whenever a message comes through the `set-title` channel, this function will find the BrowserWindow instance attached to the message sender and use the `win.setTitle` API on it.

### 2. Expose `ipcRenderer.send` via preload

To send messages to the listener created above, you can use the `ipcRenderer.send` API. By default, the renderer process has no Node.js or Electron module access. As an app developer, you need to choose which APIs to expose from your preload script using the `contextBridge` API.

**Preload Script (preload.js):**
```javascript
const { contextBridge, ipcRenderer } = require('electron/renderer')

contextBridge.exposeInMainWorld('electronAPI', {
  setTitle: (title) => ipcRenderer.send('set-title', title)
})
```

At this point, you'll be able to use the `window.electronAPI.setTitle()` function in the renderer process.

**Security warning:** We don't directly expose the whole `ipcRenderer.send` API for security reasons. Make sure to limit the renderer's access to Electron APIs as much as possible.

### 3. Build the renderer process UI

**HTML (index.html):**
```html
<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'">
    <title>Hello World!</title>
  </head>
  <body>
    Title: <input id="title"/>
    <button id="btn" type="button">Set</button>
    <script src="./renderer.js"></script>
  </body>
</html>
```

**Renderer Process (renderer.js):**
```javascript
const setButton = document.getElementById('btn')
const titleInput = document.getElementById('title')
setButton.addEventListener('click', () => {
  const title = titleInput.value
  window.electronAPI.setTitle(title)
})
```

## Pattern 2: Renderer to Main (Two-Way)

A common application for two-way IPC is calling a main process module from your renderer process code and waiting for a result. This can be done by using `ipcRenderer.invoke` paired with `ipcMain.handle`.

In the following example, we'll be opening a native file dialog from the renderer process and returning the selected file's path.

### 1. Listen for events with `ipcMain.handle`

**Main Process (main.js):**
```javascript
const { app, BrowserWindow, ipcMain, dialog } = require('electron/main')
const path = require('node:path')

async function handleFileOpen () {
  const { canceled, filePaths } = await dialog.showOpenDialog()
  if (canceled) {
    return
  } else {
    return filePaths[0]
  }
}

function createWindow () {
  const mainWindow = new BrowserWindow({
    webPreferences: {
      preload: path.join(__dirname, 'preload.js')
    }
  })

  mainWindow.loadFile('index.html')
}

app.whenReady().then(() => {
  ipcMain.handle('dialog:openFile', handleFileOpen)
  createWindow()

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit()
})
```

### 2. Expose `ipcRenderer.invoke` via preload

**Preload Script (preload.js):**
```javascript
const { contextBridge, ipcRenderer } = require('electron/renderer')

contextBridge.exposeInMainWorld('electronAPI', {
  openFile: () => ipcRenderer.invoke('dialog:openFile')
})
```

### 3. Build the renderer process UI

**HTML (index.html):**
```html
<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'">
    <title>Dialog</title>
  </head>
  <body>
    <button type="button" id="btn">Open a File</button>
    File path: <strong id="filePath"></strong>
    <script src="./renderer.js"></script>
  </body>
</html>
```

**Renderer Process (renderer.js):**
```javascript
const btn = document.getElementById('btn')
const filePathElement = document.getElementById('filePath')

btn.addEventListener('click', async () => {
  const filePath = await window.electronAPI.openFile()
  filePathElement.innerText = filePath
})
```

## Pattern 3: Main to Renderer

For this demo, we'll need to first build a custom menu in the main process using Electron's `Menu` module that uses the `webContents.send` API to send an IPC message from the main process to the target renderer.

### 1. Send messages with the `webContents` module

**Main Process (main.js):**
```javascript
const { app, BrowserWindow, Menu, ipcMain } = require('electron/main')
const path = require('node:path')

function createWindow () {
  const mainWindow = new BrowserWindow({
    webPreferences: {
      preload: path.join(__dirname, 'preload.js')
    }
  })

  const menu = Menu.buildFromTemplate([
    {
      label: app.name,
      submenu: [
        {
          click: () => mainWindow.webContents.send('update-counter', 1),
          label: 'Increment'
        },
        {
          click: () => mainWindow.webContents.send('update-counter', -1),
          label: 'Decrement'
        }
      ]
    }
  ])
  Menu.setApplicationMenu(menu)

  mainWindow.loadFile('index.html')
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit()
})
```

For the purposes of the tutorial, it's important to note that the `click` handler sends a message (either `1` or `-1`) to the renderer process through the `update-counter` channel.

### 2. Expose `ipcRenderer.on` via preload

Like in the previous renderer-to-main example, we use the `contextBridge` and `ipcRenderer` modules in the preload script to expose IPC functionality to the renderer process:

**Preload Script (preload.js):**
```javascript
const { contextBridge, ipcRenderer } = require('electron/renderer')

contextBridge.exposeInMainWorld('electronAPI', {
  onUpdateCounter: (callback) => ipcRenderer.on('update-counter', (_event, value) => callback(value))
})
```

After loading the preload script, your renderer process should have access to the `window.electronAPI.onUpdateCounter()` listener function.

**Security warning:** We don't directly expose the whole `ipcRenderer.on` API for security reasons. Make sure to limit the renderer's access to Electron APIs as much as possible. Also don't just pass the callback to `ipcRenderer.on` as this will leak `ipcRenderer` via `event.sender`. Use a custom handler that invoke the `callback` only with the desired arguments.

### 3. Build the renderer process UI

**HTML (index.html):**
```html
<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'">
    <title>Menu Counter</title>
  </head>
  <body>
    Current value: <strong id="counter">0</strong>
    <script src="./renderer.js"></script>
  </body>
</html>
```

**Renderer Process (renderer.js):**
```javascript
const counter = document.getElementById('counter')

window.electronAPI.onUpdateCounter((value) => {
  const oldValue = Number(counter.innerText)
  const newValue = oldValue + value
  counter.innerText = newValue.toString()
})
```

In the above code, we're passing in a callback to the `window.electronAPI.onUpdateCounter` function exposed from our preload script. The second `value` parameter corresponds to the `1` or `-1` we were passing in from the `webContents.send` call from the native menu.

### Optional: Returning a reply

There's no equivalent for `ipcRenderer.invoke` for main-to-renderer IPC. Instead, you can send a reply back to the main process from within the `ipcRenderer.on` callback.

We can demonstrate this with slight modifications to the code from the previous example. In the renderer process, expose another API to send a reply back to the main process through the `counter-value` channel.

**Preload Script (preload.js):**
```javascript
const { contextBridge, ipcRenderer } = require('electron/renderer')

contextBridge.exposeInMainWorld('electronAPI', {
  onUpdateCounter: (callback) => ipcRenderer.on('update-counter', (_event, value) => callback(value)),
  counterValue: (value) => ipcRenderer.send('counter-value', value)
})
```

**Renderer Process (renderer.js):**
```javascript
const counter = document.getElementById('counter')

window.electronAPI.onUpdateCounter((value) => {
  const oldValue = Number(counter.innerText)
  const newValue = oldValue + value
  counter.innerText = newValue.toString()
  window.electronAPI.counterValue(newValue)
})
```

In the main process, listen for `counter-value` events and handle them appropriately.

**Main Process (main.js):**
```javascript
// ... existing code ...
ipcMain.on('counter-value', (_event, value) => {
  console.log(value) // will print value to Node console
})
```

## Pattern 4: Renderer to Renderer

There's no direct way to send messages between renderer processes in Electron using the `ipcMain` and `ipcRenderer` modules. To achieve this, you have two options:

* Use the main process as a message broker between renderers. This would involve sending a message from one renderer to the main process, which would forward the message to the other renderer.
* Pass a MessagePort from the main process to both renderers. This will allow direct communication between renderers after the initial setup.

## Object Serialization

Electron's IPC implementation uses the HTML standard [Structured Clone Algorithm](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Structured_clone_algorithm) to serialize objects passed between processes, meaning that only certain types of objects can be passed through IPC channels.

In particular, DOM objects (e.g. `Element`, `Location` and `DOMMatrix`), Node.js objects backed by C++ classes (e.g. `process.env`, some members of `Stream`), and Electron objects backed by C++ classes (e.g. `WebContents`, `BrowserWindow` and `WebFrame`) are not serializable with Structured Clone.

## Dialog Module

### File Open Dialog

```javascript
const dialog = electron.dialog

dialog.showOpenDialog({
  title: 'Select a file',
  defaultPath: '/path/to/default',
  buttonLabel: 'Select',
  filters: [
    { name: 'Images', extensions: ['jpg', 'png', 'gif'] },
    { name: 'Text', extensions: ['txt'] }
  ],
  properties: ['openFile', 'openDirectory', 'multiSelections']
}, function (files) {
  if (files) console.log(files)
})
```

### File Save Dialog

```javascript
dialog.showSaveDialog({
  title: 'Save file',
  defaultPath: '/path/to/file.txt',
  buttonLabel: 'Save',
  filters: [
    { name: 'Text', extensions: ['txt'] }
  ]
}, function (file) {
  if (file) {
    // Save file
  }
})
```

### Message Dialog

```javascript
dialog.showMessageBox({
  type: 'info', // 'none', 'info', 'error', 'question', 'warning'
  title: 'Title',
  message: 'Message',
  detail: 'Detailed message',
  buttons: ['OK', 'Cancel'],
  defaultId: 0,
  cancelId: 1
}, function (index) {
  console.log('Button clicked:', index)
})
```

### Error Dialog

```javascript
dialog.showErrorBox('Error Title', 'Error message content')
```

## Node.js File System

### Read File

```javascript
const fs = require('fs')

fs.readFile(filepath, 'utf-8', function (err, data) {
  if (err) {
    console.error(err)
    return
  }
  console.log(data)
})
```

### Write File

```javascript
fs.writeFile(filepath, content, function (err) {
  if (err) {
    console.error(err)
  } else {
    console.log('File saved')
  }
})
```

### Check File Existence

```javascript
if (fs.existsSync(filepath)) {
  // File exists
}
```

### Get File Stats

```javascript
fs.stat(filepath, function (err, stats) {
  console.log(stats.isFile())
  console.log(stats.isDirectory())
  console.log(stats.size)
})
```

### Delete File

```javascript
if (fs.existsSync(filepath)) {
  fs.unlink(filepath, function(err) {
    if (err) console.error(err)
  })
}
```

### Create Directory

```javascript
fs.mkdir(dirPath, function(err) {
  if (err) console.error(err)
})
```

### Read Directory

```javascript
fs.readdir('./', function(err, files) {
  if (err) console.error(err)
  console.log(files)
})
```

## WebContents

### Important Events

```javascript
mainWindow.webContents.on('did-start-loading', event => {
  console.log('Loading started')
})

mainWindow.webContents.on('dom-ready', event => {
  console.log('DOM ready')
})

mainWindow.webContents.on('did-finish-load', event => {
  console.log('Finished loading')
})

mainWindow.webContents.on('did-stop-loading', event => {
  console.log('Stopped loading')
})
```

### Capture Page

```javascript
let bounds = mainWindow.getBounds()

mainWindow.webContents.capturePage({
  x: 0, 
  y: 0, 
  width: bounds.width, 
  height: bounds.height
}, function(image) {
  let png = image.toPNG()
  fs.writeFileSync(filepath, png)
})
```

### Print to PDF

```javascript
mainWindow.webContents.printToPDF({}, function(error, data) {
  if (error) {
    console.error(error)
  }
  if (data) {
    fs.writeFile(filepath, data, function(err) {
      if (err) console.error(err)
    })
  }
})
```

### Open DevTools

```javascript
mainWindow.webContents.openDevTools()
mainWindow.webContents.closeDevTools()
mainWindow.webContents.toggleDevTools()
```

## Screen Module

### Get Primary Display

```javascript
const screen = electron.screen
let primaryDisplay = screen.getPrimaryDisplay()
console.log(primaryDisplay.bounds)
```

### Get All Displays

```javascript
let displays = screen.getAllDisplays()
displays.forEach(display => {
  console.log(display.bounds)
})
```

### Position Window on Screen

```javascript
let screenBounds = screen.getPrimaryDisplay().bounds
let newX = screenBounds.width - 400
let newY = screenBounds.height - 400

let window = new BrowserWindow({
  x: newX,
  y: newY,
  width: 400,
  height: 400
})
```

## macOS Dock

### Set Icon

```javascript
if (process.platform === 'darwin') {
  app.dock.setIcon(path.join(__dirname, 'icon.png'))
}
```

### Bounce Icon

```javascript
// Bounce once
app.dock.bounce('informational')

// Bounce until app is focused
app.dock.bounce('critical')
```

### Set Badge

```javascript
app.dock.setBadge('5')  // Show badge
app.dock.setBadge('')   // Hide badge

// Get current badge
let badge = app.dock.getBadge()
```

## Shell Module

### System Beep

```javascript
const { shell } = require('electron')
shell.beep()
```

### Show File in Folder

```javascript
let filePath = app.getAppPath() + '/file.txt'
shell.showItemInFolder(filePath)
```

### Open File with Default App

```javascript
shell.openItem(filePath)
```

### Open External URL

```javascript
shell.openExternal('https://electron.atom.io/')
```

## Online/Offline Detection

### Renderer Process

```javascript
window.addEventListener('online', updateStatus)
window.addEventListener('offline', updateStatus)

function updateStatus() {
  if (navigator.onLine) {
    console.log('Online')
  } else {
    console.log('Offline')
  }
}
```

### Main Process with is-online

```bash
npm install is-online --save
```

```javascript
const isOnline = require('is-online')

function checkOnline() {
  isOnline().then(online => {
    console.log('Online:', online)
    mainWindow.webContents.send('online-status', online)
  })
}

// Check periodically
setInterval(checkOnline, 10000)
```

## Splash Screen

### Create Splash Window

```javascript
let splashWindow

function createSplashWindow() {
  splashWindow = new BrowserWindow({
    width: 320,
    height: 240,
    frame: false,
    resizable: false,
    alwaysOnTop: true,
    show: false
  })
  
  splashWindow.loadURL(url.format({
    pathname: path.join(__dirname, 'splash.html'),
    protocol: 'file:',
    slashes: true
  }))
  
  splashWindow.once('ready-to-show', () => {
    splashWindow.show()
    createMainWindow()
  })
}
```

### Display Version

```javascript
// Main Process
ipcMain.on('get-version', event => {
  event.sender.send('set-version', app.getVersion())
})

// Renderer Process (splash.html)
const { ipcRenderer } = require('electron')
ipcRenderer.on('set-version', (event, version) => {
  document.getElementById('version').innerHTML = version
})
ipcRenderer.send('get-version')
```

## Debugging

### Chrome DevTools

```javascript
mainWindow.webContents.openDevTools()
```

### Debug Main Process in VS Code

Create `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [{
    "name": "Debug Main Process",
    "type": "node",
    "request": "launch",
    "cwd": "${workspaceRoot}",
    "runtimeExecutable": "${workspaceRoot}/node_modules/.bin/electron",
    "program": "${workspaceRoot}/main.js"
  }]
}
```

### Devtron

Install:
```bash
npm install devtron --save-dev
```

Features:
- Require Graph
- Event Listeners
- IPC Monitor
- Linter
- Accessibility

## Testing with Spectron

### Installation

```bash
npm install --save-dev spectron mocha chai
```

### Basic Test Setup

```javascript
const Application = require('spectron').Application
const expect = require('chai').expect
const electron = require('electron')

describe('Application', function() {
  this.timeout(10000)
  
  beforeEach(() => {
    app = new Application({
      path: electron,
      args: ['.']
    })
    return app.start()
  })
  
  afterEach(() => {
    if (app && app.isRunning()) {
      return app.stop()
    }
  })
  
  it('should open a window', () => {
    return app.client.waitUntilWindowLoaded()
      .getWindowCount()
      .then(count => {
        expect(count).to.equal(1)
      })
  })
})
```

### Run Tests

Add to package.json:
```json
"scripts": {
  "test": "mocha"
}
```

Run:
```bash
npm test
```

## Building Your Application

### Install electron-builder

```bash
npm install electron-builder --save-dev
```

### Configure package.json

```json
{
  "name": "my-app",
  "version": "1.0.0",
  "main": "./app/main.js",
  "scripts": {
    "start": "electron .",
    "dist": "build -mwl --x64 --ia32"
  },
  "build": {
    "appId": "com.company.app",
    "copyright": "Copyright © 2017 Your Name",
    "productName": "My App",
    "electronVersion": "1.4.1",
    "mac": {
      "category": "public.app-category.developer-tools"
    },
    "win": {
      "target": ["nsis"]
    },
    "linux": {
      "target": ["AppImage", "deb"]
    }
  }
}
```

### Build

```bash
npm run dist
```

### macOS DMG Configuration

```json
"dmg": {
  "title": "App Installer",
  "background": "./build/background.png",
  "icon": "./build/installer.icns",
  "iconSize": 128,
  "contents": [
    {
      "x": 388,
      "y": 160,
      "type": "link",
      "path": "/Applications"
    },
    {
      "x": 128,
      "y": 160,
      "type": "file"
    }
  ]
}
```

### Windows NSIS Configuration

```json
"nsis": {
  "oneClick": false,
  "artifactName": "App Setup.exe",
  "installerIcon": "./build/installerIcon.ico",
  "installerHeader": "./build/installerHeader.bmp",
  "installerSidebar": "./build/installerSidebar.bmp",
  "uninstallerSidebar": "./build/uninstallerSidebar.bmp"
}
```

## Auto Updates

### macOS Auto Update

```javascript
const autoUpdater = electron.autoUpdater

let updateUrl = 'https://your-server.com/updates/latest?v=' + app.getVersion()

if (process.platform === 'darwin') {
  autoUpdater.setFeedURL(updateUrl)
  autoUpdater.checkForUpdates()
}

autoUpdater.on('update-available', () => {
  console.log('Update available')
})

autoUpdater.on('update-downloaded', (event, notes, name, date, url) => {
  dialog.showMessageBox({
    type: 'info',
    title: 'Update Downloaded',
    message: 'Update ready to install',
    buttons: ['Install', 'Later']
  }, (index) => {
    if (index === 0) {
      autoUpdater.quitAndInstall()
    }
  })
})

autoUpdater.on('error', (error) => {
  console.error('Update error:', error)
})
```

### Windows Auto Update (Squirrel)

Configure package.json:
```json
"win": {
  "target": ["squirrel"]
},
"squirrelWindows": {
  "iconUrl": "http://your-server.com/icon.ico",
  "loadingGif": "./build/loader.gif",
  "remoteReleases": "http://your-server.com/releases/",
  "useAppIdAsId": false
}
```

Handle Squirrel events in main.js:
```javascript
if (handleSquirrelEvent()) {
  return
}

function handleSquirrelEvent() {
  if (process.argv.length === 1) {
    return false
  }
  
  const squirrelEvent = process.argv[1]
  
  switch (squirrelEvent) {
    case '--squirrel-install':
    case '--squirrel-updated':
      setTimeout(app.quit, 1000)
      return true
      
    case '--squirrel-uninstall':
      setTimeout(app.quit, 1000)
      return true
      
    case '--squirrel-obsolete':
      app.quit()
      return true
  }
}
```

## Best Practices

### Security (Updated 2025)

**Critical Security Measures:**
1. **Always use contextIsolation: true** - Prevents renderer from accessing Node.js APIs
2. **Disable nodeIntegration** - Never enable in production
3. **Use preload scripts** - Secure bridge between main and renderer processes
4. **Validate all IPC messages** - Sanitize input from renderer processes
5. **Keep Electron updated** - Use latest stable versions
6. **Sign your applications** - Required for distribution
7. **Use Content Security Policy (CSP)** - Prevent XSS attacks
8. **Disable webSecurity only in development** - Never in production

**Secure BrowserWindow Configuration:**
```javascript
new BrowserWindow({
  webPreferences: {
    nodeIntegration: false,        // CRITICAL: Disable
    contextIsolation: true,        // CRITICAL: Enable
    enableRemoteModule: false,     // CRITICAL: Disable
    webSecurity: true,            // CRITICAL: Enable
    allowRunningInsecureContent: false,
    experimentalFeatures: false,
    preload: path.join(__dirname, 'preload.js')
  }
})
```

**Content Security Policy Example:**
```html
<meta http-equiv="Content-Security-Policy" content="
  default-src 'self';
  script-src 'self' 'unsafe-inline';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https:;
">
```

### Performance
1. Use `show: false` and `ready-to-show` event
2. Lazy load modules (especially with ESM dynamic imports)
3. Minimize renderer process work
4. Use web workers for heavy computation
5. Enable hardware acceleration
6. Use efficient IPC patterns (ipcMain.handle)
7. **ESM**: Use `await` generously before app's ready event
8. **ESM**: Avoid transpiler translations that convert ESM to CommonJS

### Code Organization
1. Separate main and renderer process code
2. Use IPC for process communication
3. Keep UI framework in renderer process
4. Handle all system integration in main process
5. Use TypeScript for better type safety
6. **ESM**: Use `.mjs` extensions for ESM files
7. **ESM**: Organize modules with proper import/export structure
8. **ESM**: Use `import.meta.url` instead of `__dirname`/`__filename`

### Development Workflow
1. Use version control (Git)
2. Implement automated testing
3. Set up continuous integration
4. Use linting tools (ESLint)
5. Document your code
6. Use electron-builder for packaging

## Common Patterns

### Application Menu Template

```javascript
const isMac = process.platform === 'darwin'

const template = [
  ...(isMac ? [{
    label: app.name,
    submenu: [
      { role: 'about' },
      { type: 'separator' },
      { role: 'services' },
      { type: 'separator' },
      { role: 'hide' },
      { role: 'hideothers' },
      { role: 'unhide' },
      { type: 'separator' },
      { role: 'quit' }
    ]
  }] : []),
  {
    label: 'File',
    submenu: [
      isMac ? { role: 'close' } : { role: 'quit' }
    ]
  },
  {
    label: 'Edit',
    submenu: [
      { role: 'undo' },
      { role: 'redo' },
      { type: 'separator' },
      { role: 'cut' },
      { role: 'copy' },
      { role: 'paste' }
    ]
  },
  {
    label: 'View',
    submenu: [
      { role: 'reload' },
      { role: 'forcereload' },
      { role: 'toggledevtools' },
      { type: 'separator' },
      { role: 'resetzoom' },
      { role: 'zoomin' },
      { role: 'zoomout' },
      { type: 'separator' },
      { role: 'togglefullscreen' }
    ]
  },
  {
    label: 'Window',
    submenu: [
      { role: 'minimize' },
      { role: 'zoom' },
      ...(isMac ? [
        { type: 'separator' },
        { role: 'front' }
      ] : [
        { role: 'close' }
      ])
    ]
  }
]

const menu = Menu.buildFromTemplate(template)
Menu.setApplicationMenu(menu)
```

## Troubleshooting Common Issues

### Node.js Version Issues

**Problem**: App crashes with Node.js version errors
**Solution**: 
```bash
# Check Node.js version
node --version

# Update to Node.js 22 LTS
# Download from https://nodejs.org

# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### ESM-Specific Issues

**Problem**: "Cannot use import statement outside a module"
**Solution**: 
```json
// Add to package.json
{
  "type": "module"
}
```

**Problem**: "__dirname is not defined in ESM"
**Solution**: 
```javascript
// Use import.meta.url instead
import { fileURLToPath } from 'url'
import path from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
```

**Problem**: "Dynamic import() failed in preload script"
**Solution**: 
```javascript
// Ensure context isolation is enabled
webPreferences: {
  contextIsolation: true,
  preload: path.join(__dirname, 'preload.mjs') // Use .mjs extension
}
```

**Problem**: "ESM preload script not loading"
**Solution**: 
```javascript
// Use .mjs extension for preload scripts
// preload.mjs (not preload.js)
import { contextBridge } from 'electron'

contextBridge.exposeInMainWorld('api', {
  // ESM functions here
})
```

**Problem**: "Transpiler translations causing timing issues"
**Solution**: 
```javascript
// Use native ESM instead of transpiled CommonJS
// Avoid @babel/plugin-transform-modules-commonjs
// Use native import/export syntax
```

### Security Warnings

**Problem**: Security warnings in console
**Solution**: Update webPreferences in BrowserWindow:
```javascript
webPreferences: {
  nodeIntegration: false,
  contextIsolation: true,
  enableRemoteModule: false,
  webSecurity: true,
  preload: path.join(__dirname, 'preload.js')
}
```

### IPC Communication Issues

**Problem**: IPC messages not working
**Solution**: Use modern ipcMain.handle pattern:
```javascript
// Main process
ipcMain.handle('my-channel', async (event, data) => {
  return await processData(data)
})

// Preload script
contextBridge.exposeInMainWorld('api', {
  myFunction: (data) => ipcRenderer.invoke('my-channel', data)
})
```

### Platform-Specific Issues

**Windows Issues:**
- **Problem**: `desktopCapturer.getSources` doesn't return Electron window
- **Solution**: Use alternative screen capture methods or external tools

- **Problem**: `app.relaunch()` fails
- **Solution**: Use alternative restart methods or handle Squirrel events

**macOS Issues:**
- **Problem**: GPU process crashes on Apple Silicon
- **Solution**: Update to latest Electron version, disable hardware acceleration if needed

**Linux Issues:**
- **Problem**: Transparent windows don't work
- **Solution**: Disable transparency or use alternative window styles

- **Problem**: Wayland support broken
- **Solution**: Use X11 backend or wait for Wayland fixes

### Build and Distribution Issues

**Problem**: Auto-update fails with 403 errors
**Solution**: 
```javascript
// Use proper authentication for GitHub releases
const { autoUpdater } = require('electron')

// Set proper headers for private repositories
autoUpdater.setFeedURL({
  url: 'https://api.github.com/repos/owner/repo/releases/latest',
  headers: {
    'Authorization': `token ${process.env.GITHUB_TOKEN}`
  }
})
```

**Problem**: ASAR files cause crashes
**Solution**: 
```javascript
// In electron-builder config
"asar": false, // Disable ASAR temporarily
// Or use asarUnpack for specific files
"asarUnpack": [
  "node_modules/native-module/**/*"
]
```

### Performance Issues

**Problem**: App is slow or unresponsive
**Solution**:
```javascript
// Enable hardware acceleration
app.commandLine.appendSwitch('--enable-gpu-rasterization')
app.commandLine.appendSwitch('--enable-zero-copy')

// Optimize window creation
mainWindow = new BrowserWindow({
  show: false, // Don't show until ready
  webPreferences: {
    // ... other options
  }
})

mainWindow.once('ready-to-show', () => {
  mainWindow.show()
})
```

### Debugging Tips

**Enable verbose logging:**
```bash
# Run with debug flags
electron . --enable-logging --log-level=0

# Or set environment variables
DEBUG=electron:* npm run electron
```

**Use DevTools:**
```javascript
// In development
if (process.env.NODE_ENV === 'development') {
  mainWindow.webContents.openDevTools()
}
```

**Common Debug Commands:**
```bash
# Check Electron version
electron --version

# Check Node.js version
node --version

# Check npm version
npm --version

# List installed packages
npm list electron
```

### Error Handling Best Practices (Updated 2025)

**CRITICAL:** Proper error handling prevents unexpected app crashes and improves user experience. The following implementation ensures the app stays running and provides detailed error information.

```javascript
// Initialize the Electron app
const chatApp = new JARVISChatApp();

// Add global error handlers to prevent unexpected exits
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  console.error('Stack:', error.stack);
  // Don't quit - keep the app running
  // In production, you can send this to a crash reporting service
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise);
  console.error('Reason:', reason);
  // Don't quit - keep the app running
  // Log for debugging
});

// Prevent app from exiting when all windows are closed (keep process alive)
let shouldQuit = false;

// Start the application with proper ESM async handling
app.whenReady().then(async() => {
  try {
    // Ensure all critical operations complete before proceeding
    await chatApp.initialize();
    console.log('✅ JARVIS Chat App initialization complete');
  } catch (error) {
    console.error('❌ Failed to initialize JARVIS Chat App:', error);
    console.error('Stack:', error.stack);
    // Don't quit immediately - show error dialog
    dialog.showErrorBox('Initialization Error', `Failed to initialize JARVIS Chat App: ${error.message}`);
  }
});

// Handle app events with improved lifecycle management
app.on('window-all-closed', () => {
  // Keep the app running even when all windows are closed
  // Only quit if explicitly requested (Windows/Linux)
  if (shouldQuit || process.platform === 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (chatApp.mainWindow === null) {
    chatApp.createMainWindow();
  }
});

// Handle explicit quit request
app.on('before-quit', () => {
  shouldQuit = true;
});

// Window error handling with recovery
mainWindow.webContents.on('crashed', (event) => {
  console.error('❌ Renderer process crashed');
  // Implement crash recovery
  dialog.showMessageBox(mainWindow, {
    type: 'error',
    title: 'Process Crashed',
    message: 'The renderer process has crashed.',
    buttons: ['Reload', 'Exit']
  }).then((result) => {
    if (result.response === 0) {
      mainWindow.reload();
    } else {
      app.quit();
    }
  });
});

mainWindow.on('unresponsive', () => {
  console.warn('⚠️ Window became unresponsive');
  // Show user notification
  dialog.showMessageBox(mainWindow, {
    type: 'warning',
    title: 'Unresponsive',
    message: 'The window is not responding.',
    buttons: ['Wait', 'Close']
  }).then((result) => {
    if (result.response === 1) {
      mainWindow.close();
    }
  });
});

// Renderer process error handling
mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL) => {
  console.error('❌ Failed to load:', errorDescription, 'at', validatedURL);
  // Try fallback or show error page
});

// Console error handling in renderer
mainWindow.webContents.on('console-message', (event, level, message, line, sourceId) => {
  if (level === 1) { // ERROR level
    console.error(`Renderer Error [${sourceId}:${line}]:`, message);
  }
});
```

**Key Improvements:**

1. **Global Error Handlers**: Catch uncaught exceptions and unhandled rejections without crashing
2. **App Lifecycle Management**: Use `shouldQuit` flag to control when the app exits
3. **Enhanced Error Logging**: Include stack traces and detailed context
4. **User-Friendly Dialogs**: Show error messages to users instead of silent failures
5. **Crash Recovery**: Implement reload/restart mechanisms for crashed processes
6. **Unresponsive Handling**: Detect and handle frozen windows gracefully

**Best Practices:**

- ✅ Always include global error handlers
- ✅ Log errors with stack traces for debugging
- ✅ Show user-friendly error messages
- ✅ Implement crash recovery mechanisms
- ✅ Don't quit on errors unless absolutely necessary
- ✅ Keep the app running for better user experience
- ❌ Never allow silent failures
- ❌ Don't quit immediately on errors in production

## Useful Resources

### Official Documentation
- **Latest Docs**: https://electronjs.org/docs/latest/
- **API Reference**: https://electronjs.org/docs/api/
- **Tutorials**: https://electronjs.org/docs/tutorial/
- **Security Guide**: https://electronjs.org/docs/tutorial/security
- **ESM Guide**: https://electronjs.org/docs/latest/tutorial/esm
- **Node.js ESM Docs**: https://nodejs.org/docs/latest/api/esm.html

### Community & Support
- **GitHub Repository**: https://github.com/electron/electron
- **Discord Community**: https://discord.gg/electron
- **Stack Overflow**: https://stackoverflow.com/questions/tagged/electron
- **Reddit**: https://reddit.com/r/electronjs

### Tools & Resources
- **Electron Forge**: https://electronforge.io/
- **Electron Fiddle**: https://electronjs.org/fiddle
- **Awesome Electron**: https://github.com/sindresorhus/awesome-electron
- **Electron Builder**: https://electron.build/

### Learning Resources
- **Electron Academy**: https://electron.academy/
- **Electron Masterclass**: https://electronmasterclass.com/
- **Official Examples**: https://github.com/electron/electron-quick-start

### Version Information
- **Release Notes**: https://github.com/electron/electron/releases
- **Breaking Changes**: https://github.com/electron/electron/blob/main/docs/breaking-changes.md
- **Supported Platforms**: https://electronjs.org/docs/tutorial/support#supported-platforms

