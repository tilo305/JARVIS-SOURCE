# Electron IPC (Inter-Process Communication) Documentation

**Source:** [Electron Official IPC Tutorial](https://www.electronjs.org/docs/latest/tutorial/ipc)  
**Last Updated:** November 11, 2025  
**Project:** JARVIS-ETERNITY

---

## Table of Contents

1. [Overview](#overview)
2. [IPC Fundamentals](#ipc-fundamentals)
3. [Pattern 1: Renderer to Main (One-Way)](#pattern-1-renderer-to-main-one-way)
4. [Pattern 2: Renderer to Main (Two-Way)](#pattern-2-renderer-to-main-two-way)
5. [Pattern 3: Main to Renderer](#pattern-3-main-to-renderer)
6. [Pattern 4: Renderer to Renderer](#pattern-4-renderer-to-renderer)
7. [Object Serialization](#object-serialization)
8. [Security Best Practices](#security-best-practices)
9. [Common Use Cases](#common-use-cases)
10. [Troubleshooting](#troubleshooting)

---

## Overview

**Inter-Process Communication (IPC)** is a key part of building feature-rich desktop applications in Electron. Because the main and renderer processes have different responsibilities in Electron's process model, IPC is the **only way** to perform many common tasks, such as:

- Calling a native API from your UI
- Triggering changes in your web contents from native menus
- Reading/writing files from the renderer
- Opening native dialogs
- Managing application state across processes

### Why IPC is Necessary

Electron's architecture separates:
- **Main Process**: Runs Node.js, controls application lifecycle, creates windows
- **Renderer Process**: Runs web pages, isolated from Node.js for security

IPC bridges these two worlds securely.

---

## IPC Fundamentals

### Core Modules

#### `ipcMain` (Main Process)
- **Purpose**: Listen for messages from renderer processes
- **Import**: `const { ipcMain } = require('electron/main')`
- **Key Methods**:
  - `ipcMain.on(channel, listener)` - One-way communication
  - `ipcMain.handle(channel, handler)` - Two-way communication (async)
  - `ipcMain.removeListener(channel, listener)` - Remove listener
  - `ipcMain.removeHandler(channel)` - Remove handler

#### `ipcRenderer` (Renderer Process)
- **Purpose**: Send messages to main process and receive messages
- **Import**: `const { ipcRenderer } = require('electron/renderer')`
- **Key Methods**:
  - `ipcRenderer.send(channel, ...args)` - One-way send
  - `ipcRenderer.invoke(channel, ...args)` - Two-way request (returns Promise)
  - `ipcRenderer.on(channel, listener)` - Listen for messages from main
  - `ipcRenderer.once(channel, listener)` - Listen once

#### `webContents` (Main Process)
- **Purpose**: Send messages from main to renderer
- **Key Methods**:
  - `webContents.send(channel, ...args)` - Send to renderer
  - `BrowserWindow.webContents.send()` - Send to specific window

### IPC Channels

Channels are **arbitrary strings** that identify message types:
- You can name them anything: `'set-title'`, `'file:open'`, `'update-counter'`
- Channels are **bidirectional**: same name can be used in both directions
- Use consistent naming conventions (e.g., `'module:action'`)

### Context Isolation & Preload Scripts

**CRITICAL SECURITY REQUIREMENT:**

⚠️ **NEVER expose `ipcRenderer` directly to renderer code!**

Always use a **preload script** with `contextBridge` to expose specific APIs:

```javascript
// preload.js
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  // Expose only what's needed
  setTitle: (title) => ipcRenderer.send('set-title', title),
  openFile: () => ipcRenderer.invoke('dialog:openFile')
})
```

Why?
- **Security**: Prevents renderer from accessing all of Node.js
- **Control**: Limits what renderer can do
- **Safety**: Protects against XSS attacks

---

## Pattern 1: Renderer to Main (One-Way)

**Use Case**: Fire-and-forget messages (no response needed)

**Example**: Setting window title from renderer

### Implementation

#### Step 1: Main Process - Listen with `ipcMain.on`

```javascript
// main.js
const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('node:path')

function handleSetTitle(event, title) {
  const webContents = event.sender
  const win = BrowserWindow.fromWebContents(webContents)
  win.setTitle(title)
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    webPreferences: {
      preload: path.join(__dirname, 'preload.js')
    }
  })
  mainWindow.loadFile('index.html')
}

app.whenReady().then(() => {
  // Register IPC handler
  ipcMain.on('set-title', handleSetTitle)
  createWindow()
})
```

**Key Points:**
- Handler receives `(event, ...args)`
- `event.sender` is the `webContents` that sent the message
- Can get `BrowserWindow` from `webContents`

#### Step 2: Preload Script - Expose API

```javascript
// preload.js
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  setTitle: (title) => ipcRenderer.send('set-title', title)
})
```

**Security Notes:**
- Don't expose raw `ipcRenderer.send`
- Validate/sanitize inputs if needed
- Limit exposed functionality

#### Step 3: Renderer Process - Call API

```javascript
// renderer.js
const setButton = document.getElementById('btn')
const titleInput = document.getElementById('title')

setButton.addEventListener('click', () => {
  const title = titleInput.value
  window.electronAPI.setTitle(title) // Exposed from preload
})
```

```html
<!-- index.html -->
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

### Use Cases for One-Way IPC

- Setting window properties
- Logging/analytics
- Triggering background tasks
- Updating app state (no response needed)
- Sending notifications

---

## Pattern 2: Renderer to Main (Two-Way)

**Use Case**: Call main process and wait for result

**Example**: Opening native file dialog and getting selected file path

### Implementation

#### Step 1: Main Process - Handle with `ipcMain.handle`

```javascript
// main.js
const { app, BrowserWindow, ipcMain, dialog } = require('electron')
const path = require('node:path')

async function handleFileOpen() {
  const { canceled, filePaths } = await dialog.showOpenDialog()
  if (!canceled) {
    return filePaths[0]
  }
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    webPreferences: {
      preload: path.join(__dirname, 'preload.js')
    }
  })
  mainWindow.loadFile('index.html')
}

app.whenReady().then(() => {
  // Register async handler
  ipcMain.handle('dialog:openFile', handleFileOpen)
  createWindow()
})
```

**Key Points:**
- Handler can be `async` or return a `Promise`
- Return value is sent back to renderer
- Errors are propagated back

#### Step 2: Preload Script - Expose Async API

```javascript
// preload.js
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  openFile: () => ipcRenderer.invoke('dialog:openFile')
})
```

**Important:**
- `ipcRenderer.invoke()` returns a `Promise`
- Always return the Promise to renderer

#### Step 3: Renderer Process - Await Result

```javascript
// renderer.js
const btn = document.getElementById('btn')
const filePathElement = document.getElementById('filePath')

btn.addEventListener('click', async () => {
  const filePath = await window.electronAPI.openFile()
  filePathElement.innerText = filePath
})
```

```html
<!-- index.html -->
<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8">
    <title>Dialog</title>
  </head>
  <body>
    <button id="btn" type="button">Open a File</button>
    File path: <strong id="filePath"></strong>
    <script src='./renderer.js'></script>
  </body>
</html>
```

### Use Cases for Two-Way IPC

- Opening native dialogs (file, save, message)
- Reading files
- Database queries
- API calls from main process
- Getting system information
- Performing calculations in main process

### Legacy Approaches (Avoid These)

#### ❌ Using `ipcRenderer.send` (Old Pattern)

```javascript
// DON'T USE - Legacy pattern
// renderer.js
const button = document.getElementById('button')
const input = document.getElementById('input')

button.addEventListener('click', () => {
  ipcRenderer.send('asynchronous-message', input.value)
})

ipcRenderer.on('asynchronous-reply', (_event, arg) => {
  console.log(arg) // received from main
})

// main.js
ipcMain.on('asynchronous-message', (event, arg) => {
  event.reply('asynchronous-reply', arg) // reply back
})
```

**Why avoid?**
- More code, more complexity
- No built-in Promise support
- Harder to track request/response pairs
- Use `invoke/handle` instead!

#### ❌ Using `ipcRenderer.sendSync` (Blocking)

```javascript
// DON'T USE - Blocks entire renderer
const result = ipcRenderer.sendSync('synchronous-message', 'ping')
console.log(result) // prints "pong"

// main.js
ipcMain.on('synchronous-message', (event, arg) => {
  event.returnValue = 'pong'
})
```

**Why avoid?**
- **BLOCKS** entire renderer process
- **Terrible UX**: UI freezes
- **Performance**: Kills app responsiveness
- Use `invoke/handle` instead!

---

## Pattern 3: Main to Renderer

**Use Case**: Send messages from main to renderer (e.g., menu actions, notifications)

**Example**: Update counter from application menu

### Implementation

#### Step 1: Main Process - Send with `webContents.send`

```javascript
// main.js
const { app, BrowserWindow, Menu, ipcMain } = require('electron')
const path = require('node:path')

function createWindow() {
  const mainWindow = new BrowserWindow({
    webPreferences: {
      preload: path.join(__dirname, 'preload.js')
    }
  })

  // Create custom menu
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

  // Optional: Listen for reply
  ipcMain.on('counter-value', (_event, value) => {
    console.log(value) // Logs current counter value
  })
}

app.whenReady().then(() => {
  createWindow()
})
```

**Key Points:**
- Use `webContents.send(channel, ...args)` to send to renderer
- Can send to specific window: `mainWindow.webContents.send()`
- Can send to all windows by iterating `BrowserWindow.getAllWindows()`

#### Step 2: Preload Script - Expose Listener

```javascript
// preload.js
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  onUpdateCounter: (callback) => ipcRenderer.on('update-counter', (_event, value) => callback(value)),
  counterValue: (value) => ipcRenderer.send('counter-value', value) // Optional: send reply
})
```

**Security Notes:**
- Don't expose raw `ipcRenderer.on` (leaks `ipcRenderer` via `event.sender`)
- Wrap callback to only pass desired arguments
- Validate callback input

#### Step 3: Renderer Process - Listen for Messages

```javascript
// renderer.js
const counter = document.getElementById('counter')

window.electronAPI.onUpdateCounter((value) => {
  const oldValue = Number(counter.innerText)
  const newValue = oldValue + value
  counter.innerText = newValue.toString()
  
  // Optional: Send reply back to main
  window.electronAPI.counterValue(newValue)
})
```

```html
<!-- index.html -->
<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8">
    <title>Menu Counter</title>
  </head>
  <body>
    Current value: <strong id="counter">0</strong>
    <script src="./renderer.js"></script>
  </body>
</html>
```

### Alternative: Direct Listener in Preload

For simple cases, you can handle updates directly in preload:

```javascript
// preload.js (Alternative approach)
const { ipcRenderer } = require('electron')

window.addEventListener('DOMContentLoaded', () => {
  const counter = document.getElementById('counter')
  ipcRenderer.on('update-counter', (_event, value) => {
    const oldValue = Number(counter.innerText)
    const newValue = oldValue + value
    counter.innerText = newValue
  })
})
```

**Trade-offs:**
- ✅ Simpler code
- ❌ Less flexible (can't interact with renderer code)
- ❌ Tight coupling to DOM structure

### Use Cases for Main-to-Renderer IPC

- Menu actions
- Global shortcuts
- System notifications
- Progress updates
- Real-time data updates
- Application state changes
- Window management events

---

## Pattern 4: Renderer to Renderer

**Challenge**: No direct IPC between renderer processes

### Solution 1: Main Process as Message Broker

Use main process to forward messages:

```javascript
// main.js
const { ipcMain, BrowserWindow } = require('electron')

// Renderer 1 sends message
ipcMain.on('renderer-message', (event, data) => {
  // Forward to all other windows
  BrowserWindow.getAllWindows().forEach((win) => {
    if (win.webContents !== event.sender) {
      win.webContents.send('renderer-message', data)
    }
  })
})
```

```javascript
// preload.js
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  sendToRenderers: (data) => ipcRenderer.send('renderer-message', data),
  onRendererMessage: (callback) => ipcRenderer.on('renderer-message', (_event, data) => callback(data))
})
```

**Use Cases:**
- Broadcasting state updates
- Syncing data across windows
- Multi-window applications

### Solution 2: MessagePort (Direct Communication)

For more complex scenarios, use `MessagePort` for direct renderer-to-renderer communication:

```javascript
// main.js
const { ipcMain, BrowserWindow, MessageChannelMain } = require('electron')

function createWindows() {
  const window1 = new BrowserWindow({ /* ... */ })
  const window2 = new BrowserWindow({ /* ... */ })

  // Create message channel
  const { port1, port2 } = new MessageChannelMain()

  // Send ports to renderers
  window1.webContents.postMessage('port', null, [port1])
  window2.webContents.postMessage('port', null, [port2])
}
```

```javascript
// preload.js
const { ipcRenderer } = require('electron')

ipcRenderer.on('port', (event) => {
  const port = event.ports[0]
  
  // Send messages directly
  port.postMessage('Hello from renderer!')
  
  // Receive messages
  port.on('message', (event) => {
    console.log('Received:', event.data)
  })
  
  port.start()
})
```

**Advantages:**
- Direct communication (no main process bottleneck)
- Better performance for high-frequency messages
- More complex to set up

---

## Object Serialization

### Structured Clone Algorithm

Electron uses the HTML standard **Structured Clone Algorithm** to serialize objects passed through IPC.

### Supported Types ✅

- Primitives: `string`, `number`, `boolean`, `null`, `undefined`, `bigint`, `symbol`
- Plain objects: `{}`, `{ key: value }`
- Arrays: `[]`, `[1, 2, 3]`
- Typed Arrays: `Uint8Array`, `Float32Array`, etc.
- `Date`, `RegExp`, `Map`, `Set`
- `ArrayBuffer`, `Blob`, `File`
- Error objects (limited properties)

### NOT Serializable ❌

**DOM Objects:**
- `Element`, `HTMLElement`
- `Document`, `Window`
- `Location`, `DOMMatrix`

**Node.js Objects (C++ backed):**
- `process.env` (object is fine, but not the proxy)
- `Stream` instances (some members)
- `Buffer` (use `Uint8Array` instead or convert)

**Electron Objects (C++ backed):**
- `WebContents`
- `BrowserWindow`
- `WebFrame`
- `NativeImage` (use data URL or buffer)

### Solutions for Non-Serializable Objects

#### 1. Extract Serializable Data

```javascript
// ❌ BAD - Can't send Window object
ipcRenderer.send('window-info', window)

// ✅ GOOD - Send specific properties
ipcRenderer.send('window-info', {
  width: window.innerWidth,
  height: window.innerHeight,
  url: window.location.href
})
```

#### 2. Use IDs/References

```javascript
// Main process
const windows = new Map()

ipcMain.handle('create-window', (event) => {
  const win = new BrowserWindow({ /* ... */ })
  const id = win.id
  windows.set(id, win)
  return id // Send ID, not window object
})

ipcMain.handle('close-window', (event, id) => {
  const win = windows.get(id)
  if (win) {
    win.close()
    windows.delete(id)
  }
})
```

#### 3. Convert to Serializable Format

```javascript
// ❌ BAD - Buffer is partially backed by C++
ipcRenderer.invoke('process-buffer', buffer)

// ✅ GOOD - Convert to Uint8Array
ipcRenderer.invoke('process-buffer', new Uint8Array(buffer))

// Or use ArrayBuffer
ipcRenderer.invoke('process-buffer', buffer.buffer)
```

#### 4. Use File Paths

```javascript
// ❌ BAD - Can't send File object in all cases
ipcRenderer.invoke('process-file', fileObject)

// ✅ GOOD - Send file path
ipcRenderer.invoke('process-file', fileObject.path)
```

### Debugging Serialization Issues

If you get an error like:
```
Error: An object could not be cloned
```

**Steps to debug:**
1. Log the object: `console.log(JSON.stringify(object, null, 2))`
2. Check for circular references
3. Identify DOM/Native objects
4. Extract only serializable properties
5. Use `try/catch` around IPC calls

---

## Security Best Practices

### 1. Never Expose Raw IPC Modules

❌ **DANGEROUS:**
```javascript
// preload.js - DON'T DO THIS!
window.ipcRenderer = require('electron').ipcRenderer
```

**Why?** Renderer can call ANY IPC channel, access Node.js, compromise security.

✅ **SAFE:**
```javascript
// preload.js
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  specificFunction: () => ipcRenderer.invoke('specific-channel')
})
```

### 2. Validate All Input

```javascript
// main.js
ipcMain.handle('save-file', async (event, filePath, data) => {
  // Validate input
  if (typeof filePath !== 'string' || !filePath) {
    throw new Error('Invalid file path')
  }
  
  if (!data) {
    throw new Error('No data provided')
  }
  
  // Check path is safe (not system directories)
  const safePath = path.join(app.getPath('userData'), path.basename(filePath))
  
  // Write file
  await fs.promises.writeFile(safePath, data)
  return safePath
})
```

### 3. Sanitize File Paths

```javascript
// main.js
const path = require('node:path')
const { app } = require('electron')

ipcMain.handle('read-user-file', async (event, fileName) => {
  // NEVER trust user input directly
  // ❌ BAD: await fs.readFile(fileName)
  
  // ✅ GOOD: Restrict to safe directory
  const safeDir = app.getPath('userData')
  const safePath = path.join(safeDir, path.basename(fileName))
  
  // Verify path is still within safe directory (prevent ../ attacks)
  if (!safePath.startsWith(safeDir)) {
    throw new Error('Invalid path')
  }
  
  return await fs.promises.readFile(safePath, 'utf8')
})
```

### 4. Enable Context Isolation

```javascript
// main.js
const mainWindow = new BrowserWindow({
  webPreferences: {
    contextIsolation: true, // ✅ Always true (default in Electron 12+)
    nodeIntegration: false, // ✅ Always false (default)
    sandbox: true,          // ✅ Enable sandbox
    preload: path.join(__dirname, 'preload.js')
  }
})
```

### 5. Use Content Security Policy (CSP)

```html
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'">
```

### 6. Limit Exposed APIs

Only expose what's **absolutely necessary**:

```javascript
// ✅ GOOD - Specific, limited API
contextBridge.exposeInMainWorld('electronAPI', {
  openFile: () => ipcRenderer.invoke('dialog:openFile'),
  saveFile: (data) => ipcRenderer.invoke('dialog:saveFile', data)
})

// ❌ BAD - Too permissive
contextBridge.exposeInMainWorld('electronAPI', {
  invoke: (channel, ...args) => ipcRenderer.invoke(channel, ...args) // Danger!
})
```

### 7. Handle Errors Properly

```javascript
// renderer.js
try {
  const result = await window.electronAPI.dangerousOperation()
} catch (error) {
  console.error('Operation failed:', error.message)
  // Show user-friendly error
}

// main.js
ipcMain.handle('dangerous-operation', async (event) => {
  try {
    // Do work
    return result
  } catch (error) {
    console.error('Main process error:', error)
    // Return safe error message (don't expose system details)
    throw new Error('Operation failed. Please try again.')
  }
})
```

### 8. Use TypeScript for Type Safety

```typescript
// preload.d.ts
interface ElectronAPI {
  openFile: () => Promise<string>
  saveFile: (data: string) => Promise<void>
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
```

---

## Common Use Cases

### 1. File Operations

```javascript
// main.js
const { ipcMain, dialog } = require('electron')
const fs = require('node:fs/promises')

ipcMain.handle('file:open', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog()
  if (canceled) return null
  const content = await fs.readFile(filePaths[0], 'utf8')
  return { path: filePaths[0], content }
})

ipcMain.handle('file:save', async (event, { path, content }) => {
  await fs.writeFile(path, content, 'utf8')
  return true
})

// preload.js
contextBridge.exposeInMainWorld('fileAPI', {
  open: () => ipcRenderer.invoke('file:open'),
  save: (path, content) => ipcRenderer.invoke('file:save', { path, content })
})
```

### 2. Database Operations

```javascript
// main.js
const { ipcMain } = require('electron')
const sqlite3 = require('sqlite3')

let db

ipcMain.handle('db:query', async (event, sql, params) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err)
      else resolve(rows)
    })
  })
})

// preload.js
contextBridge.exposeInMainWorld('database', {
  query: (sql, params) => ipcRenderer.invoke('db:query', sql, params)
})
```

### 3. System Information

```javascript
// main.js
const { ipcMain, app } = require('electron')
const os = require('node:os')

ipcMain.handle('system:info', async () => {
  return {
    platform: process.platform,
    arch: process.arch,
    version: app.getVersion(),
    memory: os.totalmem(),
    cpus: os.cpus().length
  }
})

// preload.js
contextBridge.exposeInMainWorld('system', {
  getInfo: () => ipcRenderer.invoke('system:info')
})
```

### 4. Window Management

```javascript
// main.js
const { ipcMain, BrowserWindow } = require('electron')

ipcMain.on('window:minimize', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  win.minimize()
})

ipcMain.on('window:maximize', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  if (win.isMaximized()) {
    win.unmaximize()
  } else {
    win.maximize()
  }
})

ipcMain.on('window:close', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  win.close()
})

// preload.js
contextBridge.exposeInMainWorld('windowAPI', {
  minimize: () => ipcRenderer.send('window:minimize'),
  maximize: () => ipcRenderer.send('window:maximize'),
  close: () => ipcRenderer.send('window:close')
})
```

### 5. Progress Updates

```javascript
// main.js
const { ipcMain } = require('electron')

ipcMain.handle('task:long-running', async (event, data) => {
  const total = 100
  
  for (let i = 0; i <= total; i++) {
    // Send progress update
    event.sender.send('task:progress', { current: i, total })
    
    // Simulate work
    await new Promise(resolve => setTimeout(resolve, 100))
  }
  
  return 'Task complete!'
})

// preload.js
contextBridge.exposeInMainWorld('taskAPI', {
  runTask: (data) => ipcRenderer.invoke('task:long-running', data),
  onProgress: (callback) => ipcRenderer.on('task:progress', (_event, data) => callback(data))
})

// renderer.js
const progressBar = document.getElementById('progress')

window.taskAPI.onProgress(({ current, total }) => {
  progressBar.value = current
  progressBar.max = total
})

await window.taskAPI.runTask(data)
```

### 6. Store/Settings Management

```javascript
// main.js
const { ipcMain, app } = require('electron')
const fs = require('node:fs/promises')
const path = require('node:path')

const settingsPath = path.join(app.getPath('userData'), 'settings.json')

ipcMain.handle('settings:get', async (event, key) => {
  try {
    const data = await fs.readFile(settingsPath, 'utf8')
    const settings = JSON.parse(data)
    return key ? settings[key] : settings
  } catch (error) {
    return key ? undefined : {}
  }
})

ipcMain.handle('settings:set', async (event, key, value) => {
  let settings = {}
  try {
    const data = await fs.readFile(settingsPath, 'utf8')
    settings = JSON.parse(data)
  } catch (error) {
    // File doesn't exist yet
  }
  
  settings[key] = value
  await fs.writeFile(settingsPath, JSON.stringify(settings, null, 2))
  return true
})

// preload.js
contextBridge.exposeInMainWorld('settings', {
  get: (key) => ipcRenderer.invoke('settings:get', key),
  set: (key, value) => ipcRenderer.invoke('settings:set', key, value)
})
```

---

## Troubleshooting

### Common Issues

#### 1. "ipcRenderer is not defined"

**Problem**: Trying to use `ipcRenderer` in renderer without proper preload.

**Solution**:
```javascript
// main.js - Set preload script
const mainWindow = new BrowserWindow({
  webPreferences: {
    preload: path.join(__dirname, 'preload.js')
  }
})

// preload.js - Expose via contextBridge
contextBridge.exposeInMainWorld('electronAPI', {
  send: (channel, data) => ipcRenderer.send(channel, data)
})
```

#### 2. "contextBridge is not defined"

**Problem**: Context isolation is disabled.

**Solution**:
```javascript
// main.js - Enable context isolation
const mainWindow = new BrowserWindow({
  webPreferences: {
    contextIsolation: true, // Must be true
    preload: path.join(__dirname, 'preload.js')
  }
})
```

#### 3. "An object could not be cloned"

**Problem**: Trying to send non-serializable object.

**Solution**: Extract serializable properties:
```javascript
// ❌ BAD
ipcRenderer.send('data', document.getElementById('div'))

// ✅ GOOD
const element = document.getElementById('div')
ipcRenderer.send('data', {
  id: element.id,
  text: element.textContent,
  html: element.innerHTML
})
```

#### 4. No Response from `ipcMain.handle`

**Problem**: Handler not registered or wrong channel name.

**Debug**:
```javascript
// main.js
ipcMain.handle('my-channel', async (event, data) => {
  console.log('Handler called with:', data)
  return 'response'
})

// renderer.js
try {
  const result = await window.electronAPI.invoke('my-channel', data)
  console.log('Got result:', result)
} catch (error) {
  console.error('IPC failed:', error)
}
```

#### 5. Memory Leaks from Listeners

**Problem**: Not removing IPC listeners.

**Solution**:
```javascript
// main.js
const listener = (event, data) => { /* ... */ }

ipcMain.on('channel', listener)

// Later, cleanup
ipcMain.removeListener('channel', listener)

// Or use once for one-time listeners
ipcMain.once('channel', listener)
```

#### 6. Renderer Frozen by `sendSync`

**Problem**: Using `ipcRenderer.sendSync` blocks UI.

**Solution**: Use `invoke/handle` instead:
```javascript
// ❌ BAD - Blocks renderer
const result = ipcRenderer.sendSync('get-data')

// ✅ GOOD - Non-blocking
const result = await ipcRenderer.invoke('get-data')
```

#### 7. Race Conditions

**Problem**: Multiple IPC calls with shared state.

**Solution**: Use async/await and proper state management:
```javascript
// main.js
let state = { count: 0 }

ipcMain.handle('increment', async () => {
  // Atomic operation
  state.count++
  return state.count
})

// Or use mutex/locks for complex operations
const { Mutex } = require('async-mutex')
const mutex = new Mutex()

ipcMain.handle('complex-operation', async () => {
  const release = await mutex.acquire()
  try {
    // Do work
    return result
  } finally {
    release()
  }
})
```

---

## Performance Tips

### 1. Batch Multiple Updates

```javascript
// ❌ BAD - Many IPC calls
for (let i = 0; i < 1000; i++) {
  ipcRenderer.send('update', i)
}

// ✅ GOOD - Single batched call
const updates = []
for (let i = 0; i < 1000; i++) {
  updates.push(i)
}
ipcRenderer.send('batch-update', updates)
```

### 2. Throttle/Debounce High-Frequency Events

```javascript
// renderer.js
let timeout
window.addEventListener('mousemove', (event) => {
  clearTimeout(timeout)
  timeout = setTimeout(() => {
    window.electronAPI.trackMouse(event.clientX, event.clientY)
  }, 100) // Send max every 100ms
})
```

### 3. Use Appropriate IPC Pattern

- **One-way (`send/on`)**: Fire-and-forget, no response needed
- **Two-way (`invoke/handle`)**: Need response
- **Main-to-renderer (`webContents.send`)**: Notifications, updates

### 4. Minimize Data Transfer

```javascript
// ❌ BAD - Sending entire large object
ipcRenderer.invoke('update', largeObject)

// ✅ GOOD - Send only what changed
ipcRenderer.invoke('update', { id: obj.id, name: obj.name })
```

### 5. Use Streams for Large Files

For files > 100MB, consider chunking or using streams instead of loading entire file into memory.

---

## JARVIS-ETERNITY Integration Examples

### Voice Bridge IPC Pattern

```javascript
// main.js
const { ipcMain } = require('electron')

ipcMain.handle('voice:start-recording', async (event) => {
  // Start voice capture
  return { success: true }
})

ipcMain.handle('voice:stop-recording', async (event) => {
  // Stop voice capture, get audio data
  return { audioData: buffer }
})

ipcMain.on('voice:audio-chunk', (event, chunk) => {
  // Process audio chunk in real-time
})

// preload.js
contextBridge.exposeInMainWorld('voiceAPI', {
  startRecording: () => ipcRenderer.invoke('voice:start-recording'),
  stopRecording: () => ipcRenderer.invoke('voice:stop-recording'),
  sendAudioChunk: (chunk) => ipcRenderer.send('voice:audio-chunk', chunk),
  onResponse: (callback) => ipcRenderer.on('voice:response', (_event, data) => callback(data))
})
```

### Cartesia TTS Integration

```javascript
// main.js
ipcMain.handle('tts:speak', async (event, text, options) => {
  // Send text to Cartesia TTS service
  const audioBuffer = await cartesiaService.synthesize(text, options)
  return audioBuffer
})

ipcMain.handle('tts:stop', async (event) => {
  await cartesiaService.stop()
  return { success: true }
})

// preload.js
contextBridge.exposeInMainWorld('ttsAPI', {
  speak: (text, options) => ipcRenderer.invoke('tts:speak', text, options),
  stop: () => ipcRenderer.invoke('tts:stop'),
  onProgress: (callback) => ipcRenderer.on('tts:progress', (_event, data) => callback(data))
})
```

### Ollama LLM Integration

```javascript
// main.js
ipcMain.handle('llm:chat', async (event, message, options) => {
  const response = await ollamaService.chat(message, options)
  return response
})

ipcMain.handle('llm:stream-chat', async (event, message, options) => {
  // Stream response back to renderer
  for await (const chunk of ollamaService.streamChat(message, options)) {
    event.sender.send('llm:chunk', chunk)
  }
  return { done: true }
})

// preload.js
contextBridge.exposeInMainWorld('llmAPI', {
  chat: (message, options) => ipcRenderer.invoke('llm:chat', message, options),
  streamChat: (message, options) => ipcRenderer.invoke('llm:stream-chat', message, options),
  onChunk: (callback) => ipcRenderer.on('llm:chunk', (_event, chunk) => callback(chunk))
})
```

---

## Additional Resources

### Official Documentation
- [Electron IPC Tutorial](https://www.electronjs.org/docs/latest/tutorial/ipc)
- [ipcMain API](https://www.electronjs.org/docs/latest/api/ipc-main)
- [ipcRenderer API](https://www.electronjs.org/docs/latest/api/ipc-renderer)
- [contextBridge API](https://www.electronjs.org/docs/latest/api/context-bridge)
- [webContents API](https://www.electronjs.org/docs/latest/api/web-contents)

### Related Electron Docs
- [Process Model](https://www.electronjs.org/docs/latest/tutorial/process-model)
- [Context Isolation](https://www.electronjs.org/docs/latest/tutorial/context-isolation)
- [Security Best Practices](https://www.electronjs.org/docs/latest/tutorial/security)
- [MessagePorts](https://www.electronjs.org/docs/latest/tutorial/message-ports)

### Project-Specific Files
- `ELECTRON/eLeCtRoN dOcS.md` - Main Electron documentation
- `src/ipc/voice-bridge-ipc-handlers.js` - Voice IPC handlers
- `src/preload.js` - Main preload script
- `src/main.js` - Main process

---

## Summary

### Key Takeaways

1. **IPC is Essential**: Only way to communicate between main and renderer processes
2. **Security First**: Always use preload + contextBridge, never expose raw modules
3. **Four Main Patterns**:
   - Renderer → Main (one-way): `send/on`
   - Renderer → Main (two-way): `invoke/handle`
   - Main → Renderer: `webContents.send/on`
   - Renderer ↔ Renderer: Via main or MessagePorts
4. **Serialization Limits**: Only structured-cloneable objects can be sent
5. **Avoid Legacy Patterns**: Don't use `sendSync`, prefer `invoke/handle` over `send/reply`

### Quick Reference

```javascript
// RENDERER TO MAIN (ONE-WAY)
ipcRenderer.send('channel', data)
ipcMain.on('channel', (event, data) => { /* ... */ })

// RENDERER TO MAIN (TWO-WAY)
await ipcRenderer.invoke('channel', data)
ipcMain.handle('channel', async (event, data) => { return result })

// MAIN TO RENDERER
webContents.send('channel', data)
ipcRenderer.on('channel', (event, data) => { /* ... */ })

// PRELOAD (EXPOSE API)
contextBridge.exposeInMainWorld('api', {
  method: (...args) => ipcRenderer.invoke('channel', ...args)
})
```

---

**End of iPc DoCs.md**

**Version:** 1.0.0  
**Last Updated:** November 11, 2025  
**Maintained by:** JARVIS-ETERNITY Development Team








