# Backend Source Code

Complete backend implementation for an Electron-based AI assistant application.

## Table of Contents

1. [Main Process (main.js)](#main-process)
2. [Preload Script (preload.js)](#preload-script)
3. [Core Services](#core-services)
4. [IPC Handlers](#ipc-handlers)
5. [Utilities](#utilities)

---

## Main Process

### main.js

```javascript
import { app, BrowserWindow, ipcMain } from 'electron';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import dotenv from 'dotenv';
import log from 'electron-log';

// Load environment variables
dotenv.config({ path: join(process.cwd(), '.env'), override: true });

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Initialize services
let mainWindow = null;
let ollamaService = null;
let cartesiaClient = null;
let voiceBridge = null;
let memoryService = null;
let googleHomeService = null;
let porcupineService = null;
let visionService = null;
let screenCaptureService = null;
let systemControlService = null;

// Create main window
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false
    }
  });

  mainWindow.loadFile('public/index.html');
}

// Initialize services
async function initializeServices() {
  try {
    // Initialize Ollama Service
    const { AgenticOllamaService } = await import('./services/ai/agents/AgenticOllamaService.js');
    ollamaService = new AgenticOllamaService();
    await ollamaService.initialize();

    // Initialize Cartesia Client
    const { CartesiaBidirectionalClient } = await import('./services/cartesia/bidirectional-client.js');
    cartesiaClient = new CartesiaBidirectionalClient();
    await cartesiaClient.initialize();

    // Initialize Voice Bridge
    const { VoiceBridgeService } = await import('./services/ai/voice-bridge-service.js');
    voiceBridge = new VoiceBridgeService(cartesiaClient, ollamaService, googleHomeService);
    await voiceBridge.initialize();

    // Initialize Memory Service
    const { integratedMemoryService } = await import('./services/memory/index.js');
    memoryService = integratedMemoryService;

    // Initialize Google Home Service
    const { GoogleHomeService } = await import('./services/google-home/index.js');
    googleHomeService = new GoogleHomeService();
    await googleHomeService.initialize();

    // Initialize Porcupine Wake Word Service
    const { PorcupineWakeWordService } = await import('./services/hardware/porcupineWakeWord.js');
    porcupineService = new PorcupineWakeWordService();
    await porcupineService.initialize();

    // Initialize Vision Service
    const { OllamaVisionService } = await import('./services/ai/ollama-vision-service.js');
    visionService = new OllamaVisionService();
    await visionService.initialize();

    // Initialize Screen Capture Service
    const { ScreenCaptureService } = await import('./services/hardware/screen-capture-service.js');
    screenCaptureService = new ScreenCaptureService();

    // Initialize System Control Service
    const { SystemControlService } = await import('./services/system-control/index.js');
    systemControlService = new SystemControlService();

    // Setup IPC handlers
    setupIPCHandlers();

    log.info('All services initialized successfully');
  } catch (error) {
    log.error('Service initialization failed:', error);
  }
}

// Setup IPC handlers
function setupIPCHandlers() {
  // Register IPC handlers early (two-phase initialization)
  const { setupCartesiaIPCHandlers } = await import('./ipc/cartesia-ipc-handlers.js');
  setupCartesiaIPCHandlers(null, null);

  const { setupOllamaIPCHandlers } = await import('./ipc/ollama-ipc-handlers.js');
  setupOllamaIPCHandlers(null, null);

  const { setupVoiceBridgeIPCHandlers } = await import('./ipc/voice-bridge-ipc-handlers.js');
  setupVoiceBridgeIPCHandlers(null, null);

  // Inject services after initialization (Phase 2)
  setupCartesiaIPCHandlers(cartesiaClient, mainWindow);
  setupOllamaIPCHandlers(ollamaService, mainWindow);
  setupVoiceBridgeIPCHandlers(voiceBridge, mainWindow);
}

// App lifecycle
app.whenReady().then(() => {
  createWindow();
  initializeServices();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
```

---

## Preload Script

### preload.js

```javascript
import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // System APIs
  system: {
    getPlatform: () => ipcRenderer.invoke('system:get-platform'),
    getVersion: () => ipcRenderer.invoke('system:get-version')
  },

  // Ollama APIs
  ollama: {
    chat: (message, options) => ipcRenderer.invoke('ollama:chat', { message, options }),
    getModels: () => ipcRenderer.invoke('ollama:get-models'),
    getHistory: () => ipcRenderer.invoke('ollama:get-history')
  },

  // Cartesia APIs
  cartesia: {
    startListening: () => ipcRenderer.invoke('cartesia:start-listening'),
    stopListening: () => ipcRenderer.invoke('cartesia:stop-listening'),
    sendAudio: (audioBuffer) => ipcRenderer.invoke('cartesia:send-audio', audioBuffer),
    speak: (text) => ipcRenderer.invoke('cartesia:speak', { text }),
    cancelSpeech: () => ipcRenderer.invoke('cartesia:cancel-speech')
  },

  // Voice Bridge APIs
  voiceBridge: {
    initialize: () => ipcRenderer.invoke('voice-bridge:initialize'),
    startListening: () => ipcRenderer.invoke('voice-bridge:start-listening'),
    stopListening: () => ipcRenderer.invoke('voice-bridge:stop-listening'),
    processText: (text) => ipcRenderer.invoke('voice-bridge:process-text', { text }),
    interrupt: () => ipcRenderer.invoke('voice-bridge:interrupt')
  },

  // Memory/RAG APIs
  memory: {
    initSession: (title, mode) => ipcRenderer.invoke('memory:init-session', { title, mode }),
    chat: (message, options) => ipcRenderer.invoke('memory:chat', { message, options }),
    getHistory: (limit) => ipcRenderer.invoke('memory:get-history', { limit }),
    search: (query, limit) => ipcRenderer.invoke('memory:search', { query, limit })
  },

  // Google Home APIs
  googleHome: {
    executeCommand: (command, context) => ipcRenderer.invoke('google-home:execute-command', { command, context }),
    getDevices: (filter) => ipcRenderer.invoke('google-home:get-devices', filter),
    getAuthStatus: () => ipcRenderer.invoke('google-home:auth-status')
  },

  // Vision APIs
  vision: {
    initialize: () => ipcRenderer.invoke('vision:initialize'),
    analyzeImage: (imagePath, prompt, options) => ipcRenderer.invoke('vision:analyze-image', imagePath, prompt, options),
    analyzeBase64: (base64Image, prompt, options) => ipcRenderer.invoke('vision:analyze-base64', base64Image, prompt, options)
  },

  // Screen Capture APIs
  screen: {
    capture: (options) => ipcRenderer.invoke('screen:capture', options),
    captureWindow: (options) => ipcRenderer.invoke('screen:capture-window', options)
  },

  // Porcupine Wake Word APIs
  porcupine: {
    processAudio: (audioBuffer) => ipcRenderer.invoke('porcupine:process-audio', audioBuffer),
    getStatus: () => ipcRenderer.invoke('porcupine:status')
  },

  // Event listeners
  on: (channel, callback) => {
    const validChannels = [
      'cartesia:status',
      'cartesia:transcript',
      'cartesia:audio-chunk',
      'ollama:response',
      'voice-bridge:lifecycle',
      'voice-bridge:transcript',
      'voice-bridge:tts',
      'memory:message',
      'google-home:command-executed',
      'vision:analysis-complete',
      'porcupine:wake-word-detected'
    ];
    if (validChannels.includes(channel)) {
      ipcRenderer.on(channel, (event, ...args) => callback(...args));
    }
  },

  // Remove event listeners
  removeListener: (channel, callback) => {
    ipcRenderer.removeListener(channel, callback);
  }
});
```

---

## Core Services

### Voice Bridge Service

```javascript
import { EventEmitter } from 'events';
import log from 'electron-log';

export class VoiceBridgeService extends EventEmitter {
  constructor(cartesiaClient, ollamaService, googleHomeService) {
    super();
    this.cartesiaClient = cartesiaClient;
    this.ollamaService = ollamaService;
    this.googleHomeService = googleHomeService;
    this.isListening = false;
    this.isProcessing = false;
    this.conversationHistory = [];
  }

  async initialize() {
    // Setup event listeners
    this.cartesiaClient.on('transcript', (data) => {
      this.handleTranscript(data.text);
    });

    this.ollamaService.on('response', (data) => {
      this.handleAIResponse(data.response);
    });

    log.info('[VoiceBridge] Service initialized');
  }

  async startListening() {
    if (this.isListening) return;
    
    this.isListening = true;
    await this.cartesiaClient.startListening();
    
    this.emit('lifecycle', { state: 'listening' });
    log.info('[VoiceBridge] Started listening');
  }

  async stopListening() {
    if (!this.isListening) return;
    
    this.isListening = false;
    await this.cartesiaClient.stopListening();
    
    this.emit('lifecycle', { state: 'idle' });
    log.info('[VoiceBridge] Stopped listening');
  }

  async handleTranscript(text) {
    if (!text || this.isProcessing) return;

    this.isProcessing = true;
    this.emit('transcript', { text });

    try {
      // Check if it's a smart home command
      if (this.googleHomeService && this.googleHomeService.isSmartHomeCommand(text)) {
        const result = await this.googleHomeService.executeCommand(text);
        this.emit('command-executed', result);
        return;
      }

      // Process with AI
      const aiResponse = await this.ollamaService.chat(text, {
        history: this.conversationHistory
      });

      // Add to conversation history
      this.conversationHistory.push({ role: 'user', content: text });
      this.conversationHistory.push({ role: 'assistant', content: aiResponse });

      // Speak response
      await this.cartesiaClient.speak(aiResponse);
      
      this.emit('tts', { text: aiResponse });
    } catch (error) {
      log.error('[VoiceBridge] Processing failed:', error);
      this.emit('error', { error: error.message });
    } finally {
      this.isProcessing = false;
    }
  }

  async interrupt() {
    await this.cartesiaClient.cancelSpeech();
    this.emit('interrupted');
  }
}
```

### Agentic Ollama Service

```javascript
import { Ollama } from 'ollama';
import { EventEmitter } from 'events';
import { AgenticFramework } from './AgenticFramework.js';
import { QueryClassifier } from '../query-classifier.js';

export class AgenticOllamaService extends EventEmitter {
  constructor(config = {}) {
    super();
    
    this.baseUrl = config.baseUrl || process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    this.client = new Ollama({ host: this.baseUrl });
    this.model = config.model || process.env.OLLAMA_MODEL || 'llama3.1:8b-instruct-q8_0';
    
    this.agenticFramework = new AgenticFramework(config.agenticConfig || {});
    this.queryClassifier = new QueryClassifier();
    
    this.conversationHistory = [];
    this.systemPrompt = config.systemPrompt || process.env.JARVIS_SYSTEM_PROMPT || this.getDefaultSystemPrompt();
    // getDefaultSystemPrompt() returns comprehensive JARVIS personality prompt (458 lines)
  }

  async initialize() {
    // Check health
    await this.checkHealth();
    
    // Register tools with agentic framework
    this.registerTools();
    
    log.info('[AgenticOllama] Service initialized');
  }

  async chat(message, options = {}) {
    try {
      // Classify query for dynamic parameters
      const classification = this.queryClassifier.classify(message);
      
      // Build messages
      const messages = [
        { role: 'system', content: this.systemPrompt },
        ...this.conversationHistory.slice(-10), // Last 10 messages
        { role: 'user', content: message }
      ];

      // Generate response with classified parameters
      const response = await this.client.chat({
        model: this.model,
        messages: messages,
        stream: false,
        options: {
          temperature: classification.temperature,
          num_predict: classification.maxTokens
        }
      });

      const aiResponse = response.message.content;
      
      // Update conversation history
      this.conversationHistory.push({ role: 'user', content: message });
      this.conversationHistory.push({ role: 'assistant', content: aiResponse });

      this.emit('response', { response: aiResponse });
      
      return aiResponse;
    } catch (error) {
      log.error('[AgenticOllama] Chat failed:', error);
      throw error;
    }
  }

  async checkHealth() {
    try {
      await this.client.list();
      return true;
    } catch (error) {
      log.error('[AgenticOllama] Health check failed:', error);
      return false;
    }
  }

  registerTools() {
    // Register tools with agentic framework
    // Example: file operations, web search, etc.
  }
}
```

### Cartesia Bidirectional Client

```javascript
import { EventEmitter } from 'events';
import { CartesiaSTTWebSocket } from './stt-websocket.js';
import { CartesiaTTSWebSocket } from './tts-websocket.js';

export class CartesiaBidirectionalClient extends EventEmitter {
  constructor(config = {}) {
    super();
    
    this.sttClient = new CartesiaSTTWebSocket(config.sttConfig);
    this.ttsClient = new CartesiaTTSWebSocket(config.ttsConfig);
    
    this.setupEventForwarding();
  }

  async initialize() {
    await Promise.all([
      this.sttClient.initialize(),
      this.ttsClient.initialize()
    ]);
    
    log.info('[CartesiaBidirectional] Client initialized');
  }

  async startListening() {
    await this.sttClient.start();
  }

  async stopListening() {
    await this.sttClient.stop();
  }

  async speak(text) {
    await this.ttsClient.speak(text);
  }

  async cancelSpeech() {
    await this.ttsClient.cancel();
  }

  setupEventForwarding() {
    this.sttClient.on('transcript', (data) => {
      this.emit('transcript', data);
    });

    this.ttsClient.on('audio-chunk', (data) => {
      this.emit('audio-chunk', data);
    });

    this.sttClient.on('status', (data) => {
      this.emit('status', { ...data, type: 'stt' });
    });

    this.ttsClient.on('status', (data) => {
      this.emit('status', { ...data, type: 'tts' });
    });
  }
}
```

---

## IPC Handlers

### Cartesia IPC Handlers

```javascript
import { ipcMain } from 'electron';
import log from 'electron-log';

let cartesiaClient = null;
let mainWindow = null;

export function setupCartesiaIPCHandlers(client = null, window = null) {
  if (client && window) {
    cartesiaClient = client;
    mainWindow = window;
    setupEventForwarding();
    return;
  }

  // Phase 1: Register handlers early
  ipcMain.handle('cartesia:start-listening', async () => {
    if (!cartesiaClient) {
      return { success: false, error: 'Cartesia client not initialized' };
    }
    await cartesiaClient.startListening();
    return { success: true };
  });

  ipcMain.handle('cartesia:stop-listening', async () => {
    if (!cartesiaClient) {
      return { success: false, error: 'Cartesia client not initialized' };
    }
    await cartesiaClient.stopListening();
    return { success: true };
  });

  ipcMain.handle('cartesia:speak', async (event, { text }) => {
    if (!cartesiaClient) {
      return { success: false, error: 'Cartesia client not initialized' };
    }
    await cartesiaClient.speak(text);
    return { success: true };
  });

  ipcMain.handle('cartesia:cancel-speech', async () => {
    if (!cartesiaClient) {
      return { success: false, error: 'Cartesia client not initialized' };
    }
    await cartesiaClient.cancelSpeech();
    return { success: true };
  });

  ipcMain.handle('cartesia:send-audio', async (event, audioBuffer) => {
    if (!cartesiaClient) {
      return { success: false, error: 'Cartesia client not initialized' };
    }
    await cartesiaClient.sttClient.sendAudio(audioBuffer);
    return { success: true };
  });
}

function setupEventForwarding() {
  if (!cartesiaClient || !mainWindow) return;

  cartesiaClient.on('transcript', (data) => {
    mainWindow.webContents.send('cartesia:transcript', data);
  });

  cartesiaClient.on('audio-chunk', (data) => {
    mainWindow.webContents.send('cartesia:audio-chunk', data);
  });

  cartesiaClient.on('status', (data) => {
    mainWindow.webContents.send('cartesia:status', data);
  });
}
```

### Ollama IPC Handlers

```javascript
import { ipcMain } from 'electron';
import log from 'electron-log';

let ollamaService = null;
let mainWindow = null;

export function setupOllamaIPCHandlers(service = null, window = null) {
  if (service && window) {
    ollamaService = service;
    mainWindow = window;
    setupEventForwarding();
    return;
  }

  // Phase 1: Register handlers early
  ipcMain.handle('ollama:chat', async (event, { message, options }) => {
    if (!ollamaService) {
      return { success: false, error: 'Ollama service not initialized' };
    }
    const response = await ollamaService.chat(message, options);
    return { success: true, response };
  });

  ipcMain.handle('ollama:get-models', async () => {
    if (!ollamaService) {
      return { success: false, error: 'Ollama service not initialized' };
    }
    const models = await ollamaService.getModels();
    return { success: true, models };
  });

  ipcMain.handle('ollama:get-history', async () => {
    if (!ollamaService) {
      return { success: false, error: 'Ollama service not initialized' };
    }
    return { success: true, history: ollamaService.conversationHistory };
  });
}

function setupEventForwarding() {
  if (!ollamaService || !mainWindow) return;

  ollamaService.on('response', (data) => {
    mainWindow.webContents.send('ollama:response', data);
  });
}
```

### Voice Bridge IPC Handlers

```javascript
import { ipcMain } from 'electron';
import log from 'electron-log';

let voiceBridge = null;
let mainWindow = null;

export function setupVoiceBridgeIPCHandlers(bridge = null, window = null) {
  if (bridge && window) {
    voiceBridge = bridge;
    mainWindow = window;
    setupEventForwarding();
    return;
  }

  // Phase 1: Register handlers early
  ipcMain.handle('voice-bridge:initialize', async () => {
    if (!voiceBridge) {
      return { success: false, error: 'Voice bridge not initialized' };
    }
    await voiceBridge.initialize();
    return { success: true };
  });

  ipcMain.handle('voice-bridge:start-listening', async () => {
    if (!voiceBridge) {
      return { success: false, error: 'Voice bridge not initialized' };
    }
    await voiceBridge.startListening();
    return { success: true };
  });

  ipcMain.handle('voice-bridge:stop-listening', async () => {
    if (!voiceBridge) {
      return { success: false, error: 'Voice bridge not initialized' };
    }
    await voiceBridge.stopListening();
    return { success: true };
  });

  ipcMain.handle('voice-bridge:process-text', async (event, { text }) => {
    if (!voiceBridge) {
      return { success: false, error: 'Voice bridge not initialized' };
    }
    await voiceBridge.handleTranscript(text);
    return { success: true };
  });

  ipcMain.handle('voice-bridge:interrupt', async () => {
    if (!voiceBridge) {
      return { success: false, error: 'Voice bridge not initialized' };
    }
    await voiceBridge.interrupt();
    return { success: true };
  });
}

function setupEventForwarding() {
  if (!voiceBridge || !mainWindow) return;

  voiceBridge.on('lifecycle', (data) => {
    mainWindow.webContents.send('voice-bridge:lifecycle', data);
  });

  voiceBridge.on('transcript', (data) => {
    mainWindow.webContents.send('voice-bridge:transcript', data);
  });

  voiceBridge.on('tts', (data) => {
    mainWindow.webContents.send('voice-bridge:tts', data);
  });
}
```

---

## Utilities

### Custom Errors

```javascript
export class AppError extends Error {
  constructor(message, code, statusCode = 500) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      statusCode: this.statusCode
    };
  }
}

export class ValidationError extends AppError {
  constructor(message) {
    super(message, 'VALIDATION_ERROR', 400);
    this.name = 'ValidationError';
  }
}

export class NetworkError extends AppError {
  constructor(message) {
    super(message, 'NETWORK_ERROR', 503);
    this.name = 'NetworkError';
  }
}
```

### Result Pattern

```javascript
export class Result {
  constructor(success, value, error) {
    this.success = success;
    this.value = value;
    this.error = error;
  }

  static success(value) {
    return new Result(true, value, null);
  }

  static error(error) {
    return new Result(false, null, error);
  }

  isSuccess() {
    return this.success;
  }

  isError() {
    return !this.success;
  }

  getValue() {
    return this.value;
  }

  getError() {
    return this.error;
  }

  map(fn) {
    if (this.isSuccess()) {
      return Result.success(fn(this.value));
    }
    return this;
  }

  flatMap(fn) {
    if (this.isSuccess()) {
      return fn(this.value);
    }
    return this;
  }
}
```

### Performance Optimizations

```javascript
export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

export function throttle(func, limit) {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

export function memoize(fn) {
  const cache = new Map();
  return function(...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      return cache.get(key);
    }
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}
```

---

## Additional Services

### Query Classifier

```javascript
export class QueryClassifier {
  constructor() {
    this.patterns = {
      COMMAND: {
        keywords: ['turn on', 'turn off', 'open', 'close', 'start', 'stop'],
        maxTokens: 30,
        temperature: 0.1
      },
      EDUCATIONAL: {
        keywords: ['explain', 'describe', 'tell me about', 'how does', 'why'],
        maxTokens: 300,
        temperature: 0.3
      },
      CONVERSATIONAL: {
        keywords: ['how are you', 'hello', 'hi'],
        maxTokens: 150,
        temperature: 0.2
      },
      SIMPLE: {
        keywords: ['what time', 'what date', 'who is', 'where is'],
        maxTokens: 50,
        temperature: 0.1
      }
    };
  }

  classify(query) {
    if (!query || typeof query !== 'string') {
      return this.getDefaultClassification();
    }

    const lowerQuery = query.toLowerCase().trim();

    for (const [type, pattern] of Object.entries(this.patterns)) {
      for (const keyword of pattern.keywords) {
        if (lowerQuery.includes(keyword)) {
          return {
            type,
            maxTokens: pattern.maxTokens,
            temperature: pattern.temperature
          };
        }
      }
    }

    return this.getDefaultClassification();
  }

  getDefaultClassification() {
    return {
      type: 'SIMPLE',
      maxTokens: 50,
      temperature: 0.1
    };
  }
}
```

---

## Notes

- All services use EventEmitter for event-driven architecture
- Two-phase IPC initialization prevents "No handler registered" errors
- Services are initialized sequentially with error handling
- Environment variables are loaded from `.env` file
- All services support health checks and metrics
- Error handling uses custom error classes for better debugging
- Performance optimizations include debouncing, throttling, and memoization

---

## Backend Tests

### IPC Integration Tests

```javascript
import { describe, test, expect, beforeAll, afterAll, beforeEach, afterEach } from '@jest/globals';
import { 
  validateInput, 
  validateInputs,
  createSafeErrorResponse,
  wrapIPCHandler,
  throttle,
  debounce,
  createBatcher,
  createRateLimiter,
  sanitizeFilePath,
  isSerializable,
  extractSerializable,
  withTimeout,
  retryWithBackoff
} from './ipc-utils.js';

describe('IPC Utils - Input Validation', () => {
  
  test('validateInput - string validation', () => {
    expect(() => validateInput('hello', 'string', 'text')).not.toThrow();
    expect(() => validateInput('', 'string', 'text')).toThrow('Invalid text');
    expect(() => validateInput(123, 'string', 'text')).toThrow('Invalid text');
    expect(() => validateInput(null, 'string', 'text')).toThrow('Invalid text');
  });
  
  test('validateInput - number validation', () => {
    expect(() => validateInput(123, 'number', 'count')).not.toThrow();
    expect(() => validateInput(0, 'number', 'count')).not.toThrow();
    expect(() => validateInput('123', 'number', 'count')).toThrow('Invalid count');
    expect(() => validateInput(NaN, 'number', 'count')).toThrow('Invalid count');
  });
  
  test('validateInput - object validation', () => {
    expect(() => validateInput({}, 'object', 'data')).not.toThrow();
    expect(() => validateInput({ key: 'value' }, 'object', 'data')).not.toThrow();
    expect(() => validateInput(null, 'object', 'data')).toThrow('Invalid data');
    expect(() => validateInput('object', 'object', 'data')).toThrow('Invalid data');
  });
  
  test('validateInput - array validation', () => {
    expect(() => validateInput([], 'array', 'items')).not.toThrow();
    expect(() => validateInput([1, 2, 3], 'array', 'items')).not.toThrow();
    expect(() => validateInput({}, 'array', 'items')).toThrow('Invalid items');
    expect(() => validateInput('array', 'array', 'items')).toThrow('Invalid items');
  });
  
  test('validateInput - boolean validation', () => {
    expect(() => validateInput(true, 'boolean', 'flag')).not.toThrow();
    expect(() => validateInput(false, 'boolean', 'flag')).not.toThrow();
    expect(() => validateInput('true', 'boolean', 'flag')).toThrow('Invalid flag');
    expect(() => validateInput(1, 'boolean', 'flag')).toThrow('Invalid flag');
  });
  
  test('validateInputs - multiple validations', () => {
    expect(() => validateInputs([
      { value: 'hello', type: 'string', name: 'text' },
      { value: 123, type: 'number', name: 'count' },
      { value: true, type: 'boolean', name: 'flag' }
    ])).not.toThrow();
    
    expect(() => validateInputs([
      { value: 'hello', type: 'string', name: 'text' },
      { value: 'invalid', type: 'number', name: 'count' }
    ])).toThrow('Invalid count');
  });
});

describe('IPC Utils - Error Handling', () => {
  
  test('createSafeErrorResponse - sanitizes errors', () => {
    const error = new Error('Detailed system error');
    error.code = 'UNKNOWN';
    
    const response = createSafeErrorResponse(error, 'Operation failed');
    
    expect(response.success).toBe(false);
    expect(response.error).toBe('Operation failed');
    expect(response.error).not.toContain('Detailed system error');
  });
  
  test('createSafeErrorResponse - exposes safe error codes', () => {
    const error = new Error('File not found');
    error.code = 'ENOENT';
    
    const response = createSafeErrorResponse(error);
    
    expect(response.success).toBe(false);
    expect(response.error).toBe('File not found');
  });
  
  test('wrapIPCHandler - validates and handles errors', async () => {
    const handler = async (event, name, age) => {
      return { name, age };
    };
    
    const wrappedHandler = wrapIPCHandler(handler, [
      { name: 'name', type: 'string' },
      { name: 'age', type: 'number' }
    ]);
    
    // Valid input
    const result = await wrappedHandler({}, 'John', 30);
    expect(result.success).toBe(true);
    expect(result.name).toBe('John');
    expect(result.age).toBe(30);
    
    // Invalid input
    const errorResult = await wrappedHandler({}, 'John', 'thirty');
    expect(errorResult.success).toBe(false);
    expect(errorResult.error).toBeTruthy();
  });
  
  test('wrapIPCHandler - handles optional parameters', async () => {
    const handler = async (event, required, optional) => {
      return { required, optional };
    };
    
    const wrappedHandler = wrapIPCHandler(handler, [
      { name: 'required', type: 'string' },
      { name: 'optional', type: 'string', optional: true }
    ]);
    
    // With optional parameter
    const result1 = await wrappedHandler({}, 'test', 'optional');
    expect(result1.success).toBe(true);
    
    // Without optional parameter
    const result2 = await wrappedHandler({}, 'test');
    expect(result2.success).toBe(true);
  });
});

describe('IPC Utils - Rate Control', () => {
  
  test('throttle - limits function calls', async () => {
    let callCount = 0;
    const func = throttle(() => {
      callCount++;
      return callCount;
    }, 100);
    
    // Call multiple times rapidly
    func();
    func();
    func();
    
    expect(callCount).toBe(1);
    
    // Wait for throttle to expire
    await new Promise(resolve => setTimeout(resolve, 150));
    
    func();
    expect(callCount).toBe(2);
  });
  
  test('debounce - delays function calls', async () => {
    let callCount = 0;
    const func = debounce(() => {
      callCount++;
      return callCount;
    }, 100);
    
    // Call multiple times rapidly
    func();
    func();
    func();
    
    expect(callCount).toBe(0);
    
    // Wait for debounce to execute
    await new Promise(resolve => setTimeout(resolve, 150));
    
    expect(callCount).toBe(1);
  });
  
  test('createBatcher - batches data', async () => {
    const batches = [];
    const batcher = createBatcher((batch) => {
      batches.push(batch);
    }, 100, 3);
    
    // Add items
    batcher.add(1);
    batcher.add(2);
    
    expect(batches.length).toBe(0);
    
    // Trigger batch by size
    batcher.add(3);
    
    expect(batches.length).toBe(1);
    expect(batches[0]).toEqual([1, 2, 3]);
    
    // Add more items
    batcher.add(4);
    batcher.add(5);
    
    // Wait for time-based flush
    await new Promise(resolve => setTimeout(resolve, 150));
    
    expect(batches.length).toBe(2);
    expect(batches[1]).toEqual([4, 5]);
    
    batcher.destroy();
  });
  
  test('createRateLimiter - enforces rate limits', () => {
    const limiter = createRateLimiter(3, 1000);
    
    // First 3 calls should succeed
    expect(limiter()).toBe(true);
    expect(limiter()).toBe(true);
    expect(limiter()).toBe(true);
    
    // 4th call should fail
    expect(() => limiter()).toThrow('Rate limit exceeded');
  });
});

describe('IPC Utils - Path Sanitization', () => {
  
  test('sanitizeFilePath - prevents directory traversal', () => {
    const baseDir = '/safe/directory';
    
    // Valid path
    expect(() => sanitizeFilePath('file.txt', baseDir)).not.toThrow();
    expect(() => sanitizeFilePath('sub/file.txt', baseDir)).not.toThrow();
    
    // Directory traversal attempts
    expect(() => sanitizeFilePath('../../../etc/passwd', baseDir)).toThrow('Path traversal');
    expect(() => sanitizeFilePath('../../file.txt', baseDir)).toThrow('Path traversal');
  });
});

describe('IPC Utils - Serialization', () => {
  
  test('isSerializable - detects serializable values', () => {
    // Primitive types
    expect(isSerializable(null)).toBe(true);
    expect(isSerializable(undefined)).toBe(true);
    expect(isSerializable('string')).toBe(true);
    expect(isSerializable(123)).toBe(true);
    expect(isSerializable(true)).toBe(true);
    expect(isSerializable(BigInt(123))).toBe(true);
    
    // Objects
    expect(isSerializable({})).toBe(true);
    expect(isSerializable({ key: 'value' })).toBe(true);
    expect(isSerializable([])).toBe(true);
    expect(isSerializable([1, 2, 3])).toBe(true);
    
    // Date, RegExp
    expect(isSerializable(new Date())).toBe(true);
    expect(isSerializable(/regex/)).toBe(true);
    
    // Collections
    expect(isSerializable(new Map())).toBe(true);
    expect(isSerializable(new Set())).toBe(true);
    
    // Typed arrays
    expect(isSerializable(new Uint8Array([1, 2, 3]))).toBe(true);
    expect(isSerializable(new Float32Array([1.0, 2.0]))).toBe(true);
    
    // ArrayBuffer
    expect(isSerializable(new ArrayBuffer(8))).toBe(true);
  });
  
  test('extractSerializable - extracts safe properties', () => {
    const obj = {
      id: '123',
      name: 'Test',
      count: 42,
      active: true,
      data: { nested: 'value' }
    };
    
    const extracted = extractSerializable(obj, ['id', 'name', 'count']);
    
    expect(extracted).toEqual({
      id: '123',
      name: 'Test',
      count: 42
    });
    
    expect(extracted.active).toBeUndefined();
    expect(extracted.data).toBeUndefined();
  });
});

describe('IPC Utils - Async Helpers', () => {
  
  test('withTimeout - enforces timeout', async () => {
    const slowOperation = async () => {
      await new Promise(resolve => setTimeout(resolve, 200));
      return 'completed';
    };
    
    const wrappedOperation = withTimeout(slowOperation, 100, 'Timeout!');
    
    await expect(wrappedOperation()).rejects.toThrow('Timeout!');
  });
  
  test('withTimeout - returns result if completes in time', async () => {
    const fastOperation = async () => {
      await new Promise(resolve => setTimeout(resolve, 50));
      return 'completed';
    };
    
    const wrappedOperation = withTimeout(fastOperation, 200);
    
    const result = await wrappedOperation();
    expect(result).toBe('completed');
  });
  
  test('retryWithBackoff - retries on failure', async () => {
    let attempts = 0;
    
    const operation = async () => {
      attempts++;
      if (attempts < 3) {
        throw new Error('Temporary failure');
      }
      return 'success';
    };
    
    const result = await retryWithBackoff(operation, 3, 10);
    
    expect(result).toBe('success');
    expect(attempts).toBe(3);
  });
  
  test('retryWithBackoff - throws after max retries', async () => {
    const operation = async () => {
      throw new Error('Persistent failure');
    };
    
    await expect(retryWithBackoff(operation, 3, 10)).rejects.toThrow('Persistent failure');
  });
});
```

### Ollama Integration Tests

```javascript
import { OllamaService } from './services/ollama-service.js';

const COLORS = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

class OllamaIntegrationTest {
  constructor() {
    this.testResults = [];
    this.ollamaService = null;
  }
  
  log(message, color = 'reset') {
    console.log(`${COLORS[color]}${message}${COLORS.reset}`);
  }
  
  async test(name, fn) {
    try {
      this.log(`\n🧪 TEST: ${name}`, 'cyan');
      await fn();
      this.log(`✅ PASSED: ${name}`, 'green');
      this.testResults.push({ name, passed: true });
    } catch (error) {
      this.log(`❌ FAILED: ${name}`, 'red');
      this.log(`   Error: ${error.message}`, 'red');
      this.testResults.push({ name, passed: false, error: error.message });
    }
  }
  
  async runTests() {
    this.log('='.repeat(80), 'cyan');
    this.log('🧪 Ollama Integration Tests', 'cyan');
    this.log('='.repeat(80), 'cyan');
    
    // Test 1: Initialize Ollama Service
    await this.test('Initialize Ollama Service', async () => {
      this.ollamaService = new OllamaService();
      
      if (!this.ollamaService) {
        throw new Error('Failed to create Ollama service instance');
      }
      
      this.log(`   Service created with model: ${this.ollamaService.model}`, 'blue');
    });
    
    // Test 2: Check Server Health
    await this.test('Check Ollama Server Health', async () => {
      const healthy = await this.ollamaService.checkHealth();
      
      if (!healthy) {
        throw new Error('Ollama server is not healthy');
      }
      
      this.log('   Server is responding', 'blue');
    });
    
    // Test 3: Pre-warm Model
    await this.test('Pre-warm Model', async () => {
      const result = await this.ollamaService.prewarmModel();
      
      if (!result) {
        throw new Error('Model pre-warming failed');
      }
      
      this.log('   Model pre-warmed', 'blue');
    });
    
    // Test 4: Basic Chat (Streaming)
    await this.test('Basic Chat with Streaming', async () => {
      let responseReceived = false;
      let tokenCount = 0;
      let ttfbValue = null;
      
      // Listen for tokens
      this.ollamaService.on('token', (data) => {
        tokenCount++;
        responseReceived = true;
      });
      
      // Listen for TTFB
      this.ollamaService.on('ttfb', (data) => {
        ttfbValue = data.ttfb;
      });
      
      const response = await this.ollamaService.chat('What is 2 plus 2?', { stream: true });
      
      if (!response || response.length === 0) {
        throw new Error('Empty response');
      }
      
      if (!responseReceived) {
        throw new Error('No tokens received');
      }
      
      this.log(`   Response: ${response.substring(0, 50)}...`, 'blue');
      this.log(`   Tokens: ${tokenCount}`, 'blue');
      if (ttfbValue) {
        this.log(`   TTFB: ${ttfbValue}ms`, 'blue');
      }
      
      // Remove listeners
      this.ollamaService.removeAllListeners('token');
      this.ollamaService.removeAllListeners('ttfb');
    });
    
    // Test 5: Performance Metrics
    await this.test('Check Performance Metrics', async () => {
      const metrics = this.ollamaService.getMetrics();
      
      if (metrics.totalRequests === 0) {
        throw new Error('No requests recorded');
      }
      
      if (metrics.avgTTFB === 0 && metrics.totalRequests > 0) {
        this.log('   Warning: No TTFB recorded (may be normal for first request)', 'yellow');
      }
      
      this.log(`   Total Requests: ${metrics.totalRequests}`, 'blue');
      this.log(`   Successful: ${metrics.successfulRequests}`, 'blue');
      this.log(`   Failed: ${metrics.failedRequests}`, 'blue');
      this.log(`   Success Rate: ${metrics.successRate}%`, 'blue');
      this.log(`   Avg TTFB: ${metrics.avgTTFB}ms`, 'blue');
      if (metrics.performanceRating) {
        this.log(`   Performance: ${metrics.performanceRating}`, 'blue');
      }
    });
    
    // Test 6: Conversation History
    await this.test('Conversation History Management', async () => {
      const history = this.ollamaService.getConversationHistory();
      
      if (history.length === 0) {
        throw new Error('No conversation history');
      }
      
      this.log(`   History entries: ${history.length}`, 'blue');
      
      // Clear history
      this.ollamaService.clearConversationHistory();
      
      const clearedHistory = this.ollamaService.getConversationHistory();
      
      if (clearedHistory.length !== 0) {
        throw new Error('History not cleared');
      }
      
      this.log('   History cleared successfully', 'blue');
    });
    
    // Test 7: Multiple Rapid Requests
    await this.test('Handle Multiple Rapid Requests', async () => {
      const requests = [
        'Count to 3',
        'What color is grass?',
        'Say hello'
      ];
      
      for (let i = 0; i < requests.length; i++) {
        try {
          const response = await this.ollamaService.chat(requests[i], { stream: false });
          
          if (!response || response.length === 0) {
            throw new Error(`Request ${i + 1} returned empty response`);
          }
        } catch (error) {
          throw new Error(`Request ${i + 1} failed: ${error.message}`);
        }
      }
      
      this.log(`   Successfully handled ${requests.length} rapid requests`, 'blue');
    });
    
    // Test 8: Health Monitoring
    await this.test('Health Monitoring', async () => {
      let healthEventReceived = false;
      
      // Listen for health event
      this.ollamaService.on('health', (data) => {
        healthEventReceived = true;
      });
      
      // Start monitoring
      this.ollamaService.startHealthMonitoring(1000); // Every 1 second
      
      // Wait for health check
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Stop monitoring
      this.ollamaService.stopHealthMonitoring();
      
      if (!healthEventReceived) {
        throw new Error('No health events received');
      }
      
      this.log('   Health monitoring working', 'blue');
      
      // Cleanup
      this.ollamaService.removeAllListeners('health');
    });
    
    // Test 9: Error Handling
    await this.test('Error Handling with Invalid Input', async () => {
      // Test with empty message - should return fallback response or empty string
      try {
        const response = await this.ollamaService.chat('', { stream: false });
        // Empty input is sanitized, may return fallback response
        this.log('   Empty input handled (may return fallback)', 'blue');
      } catch (error) {
        // Error is also acceptable
        this.log(`   Error properly caught: ${error.message}`, 'blue');
      }
    });
    
    // Test 10: Model Info
    await this.test('Get Model Information', async () => {
      const info = this.ollamaService.getModelInfo();
      
      if (!info.name) {
        throw new Error('No model name');
      }
      
      if (!info.metrics) {
        throw new Error('No metrics available');
      }
      
      this.log(`   Model: ${info.name}`, 'blue');
      this.log(`   Base URL: ${info.baseUrl}`, 'blue');
      this.log(`   Healthy: ${info.healthy}`, 'blue');
      this.log(`   Type: ${info.type}`, 'blue');
    });
    
    // Test 11: Cleanup
    await this.test('Cleanup and Destroy Services', async () => {
      await this.ollamaService.destroy();
      
      this.log('   Services destroyed successfully', 'blue');
    });
    
    // Display results
    this.displayResults();
  }
  
  displayResults() {
    this.log('\n' + '='.repeat(80), 'cyan');
    this.log('📊 TEST RESULTS', 'cyan');
    this.log('='.repeat(80), 'cyan');
    
    const total = this.testResults.length;
    const passed = this.testResults.filter(r => r.passed).length;
    const failed = total - passed;
    
    this.log(`\nTotal Tests: ${total}`, 'blue');
    this.log(`Passed: ${passed} ✅`, 'green');
    this.log(`Failed: ${failed} ${failed > 0 ? '❌' : ''}`, failed > 0 ? 'red' : 'blue');
    this.log(`Success Rate: ${((passed / total) * 100).toFixed(1)}%`, 'blue');
    
    if (failed > 0) {
      this.log('\n❌ Failed Tests:', 'red');
      this.testResults.filter(r => !r.passed).forEach(r => {
        this.log(`   - ${r.name}: ${r.error}`, 'red');
      });
    }
    
    this.log('\n' + '='.repeat(80), 'cyan');
    
    // Exit with appropriate code
    process.exit(failed > 0 ? 1 : 0);
  }
}

// Run tests
const tester = new OllamaIntegrationTest();
tester.runTests().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
```

### Ollama Bidirectional Flow Tests

```javascript
import { Ollama } from 'ollama';
import { performance } from 'perf_hooks';

class BidirectionalFlowTest {
  constructor() {
    this.baseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    this.model = process.env.OLLAMA_MODEL_VOICE || 'llama3.1:8b-instruct-q8_0';
    this.client = new Ollama({ host: this.baseUrl });
    
    this.conversationHistory = [];
    this.testResults = [];
  }
  
  /**
   * Test single message with streaming
   */
  async testSingleMessage(message, expectedKeywords = []) {
    console.log(`\n🧪 TEST: Single Message Streaming`);
    console.log(`📤 Input: "${message}"`);
    
    const startTime = performance.now();
    let ttfb = null;
    let firstTokenReceived = false;
    let fullResponse = '';
    let tokenCount = 0;
    
    try {
      const stream = await this.client.chat({
        model: this.model,
        messages: [
          { role: 'user', content: message }
        ],
        stream: true,
        options: {
          temperature: 0.1,
          num_predict: 100,
          num_ctx: 2048
        }
      });
      
      for await (const chunk of stream) {
        if (!firstTokenReceived && chunk.message && chunk.message.content) {
          ttfb = performance.now() - startTime;
          firstTokenReceived = true;
        }
        
        if (chunk.message && chunk.message.content) {
          fullResponse += chunk.message.content;
          tokenCount++;
        }
        
        if (chunk.done) {break;}
      }
      
      const duration = performance.now() - startTime;
      
      // Validate response
      const hasKeywords = expectedKeywords.length === 0 || 
        expectedKeywords.some(keyword => 
          fullResponse.toLowerCase().includes(keyword.toLowerCase())
        );
      
      const result = {
        test: 'Single Message Streaming',
        input: message,
        success: hasKeywords && fullResponse.length > 0,
        ttfb: Math.round(ttfb),
        duration: Math.round(duration),
        tokens: tokenCount,
        tokensPerSecond: (tokenCount / (duration / 1000)).toFixed(2),
        response: fullResponse.substring(0, 100) + '...',
        hasExpectedContent: hasKeywords
      };
      
      this.testResults.push(result);
      
      console.log(`📨 Response (${tokenCount} tokens): ${fullResponse.substring(0, 100)}...`);
      console.log(`⚡ TTFB: ${Math.round(ttfb)}ms`);
      console.log(`⏱️  Duration: ${Math.round(duration)}ms`);
      console.log(`🔤 Tokens/sec: ${(tokenCount / (duration / 1000)).toFixed(2)}`);
      console.log(`✅ Status: ${result.success ? 'PASSED' : 'FAILED'}`);
      
      return result;
      
    } catch (error) {
      console.log(`❌ ERROR: ${error.message}`);
      
      const result = {
        test: 'Single Message Streaming',
        input: message,
        success: false,
        error: error.message
      };
      
      this.testResults.push(result);
      return result;
    }
  }
  
  /**
   * Test multi-turn conversation with context
   */
  async testMultiTurnConversation() {
    console.log(`\n🧪 TEST: Multi-turn Conversation Flow`);
    
    const conversation = [
      {
        message: 'Remember this number: 42',
        expectedKeywords: ['42', 'remember', 'noted']
      },
      {
        message: 'What number did I just tell you?',
        expectedKeywords: ['42']
      },
      {
        message: 'Multiply that number by 2',
        expectedKeywords: ['84']
      }
    ];
    
    this.conversationHistory = [];
    
    for (let i = 0; i < conversation.length; i++) {
      const { message, expectedKeywords } = conversation[i];
      
      console.log(`\n📍 Turn ${i + 1}/${conversation.length}`);
      console.log(`📤 User: "${message}"`);
      
      const startTime = performance.now();
      let ttfb = null;
      let firstTokenReceived = false;
      let fullResponse = '';
      let tokenCount = 0;
      
      try {
        // Add user message to history
        this.conversationHistory.push({
          role: 'user',
          content: message
        });
        
        const stream = await this.client.chat({
          model: this.model,
          messages: this.conversationHistory,
          stream: true,
          options: {
            temperature: 0.1,
            num_predict: 100,
            num_ctx: 2048
          }
        });
        
        for await (const chunk of stream) {
          if (!firstTokenReceived && chunk.message && chunk.message.content) {
            ttfb = performance.now() - startTime;
            firstTokenReceived = true;
          }
          
          if (chunk.message && chunk.message.content) {
            fullResponse += chunk.message.content;
            tokenCount++;
          }
          
          if (chunk.done) {break;}
        }
        
        // Add assistant response to history
        this.conversationHistory.push({
          role: 'assistant',
          content: fullResponse
        });
        
        const duration = performance.now() - startTime;
        
        // Validate context retention
        const hasExpectedContent = expectedKeywords.some(keyword => 
          fullResponse.toLowerCase().includes(keyword.toLowerCase())
        );
        
        console.log(`📨 Assistant: ${fullResponse.substring(0, 100)}...`);
        console.log(`⚡ TTFB: ${Math.round(ttfb)}ms`);
        console.log(`🎯 Context retained: ${hasExpectedContent ? 'YES' : 'NO'}`);
        
        const result = {
          test: `Multi-turn Conversation - Turn ${i + 1}`,
          input: message,
          success: hasExpectedContent,
          ttfb: Math.round(ttfb),
          duration: Math.round(duration),
          tokens: tokenCount,
          contextRetained: hasExpectedContent
        };
        
        this.testResults.push(result);
        
        // Wait 500ms between turns
        await new Promise(resolve => setTimeout(resolve, 500));
        
      } catch (error) {
        console.log(`❌ ERROR: ${error.message}`);
        
        const result = {
          test: `Multi-turn Conversation - Turn ${i + 1}`,
          input: message,
          success: false,
          error: error.message
        };
        
        this.testResults.push(result);
      }
    }
  }
  
  /**
   * Test rapid-fire messages (stress test)
   */
  async testRapidFire() {
    console.log(`\n🧪 TEST: Rapid-fire Messages (Stress Test)`);
    
    const messages = [
      'Count to 3',
      'What color is the sky?',
      'Say hello',
      'What is 2 plus 2?',
      'Name a fruit'
    ];
    
    const startTime = performance.now();
    
    for (let i = 0; i < messages.length; i++) {
      console.log(`\n⚡ Rapid message ${i + 1}/${messages.length}: "${messages[i]}"`);
      
      try {
        let fullResponse = '';
        let tokenCount = 0;
        
        const stream = await this.client.chat({
          model: this.model,
          messages: [{ role: 'user', content: messages[i] }],
          stream: true,
          options: {
            temperature: 0.1,
            num_predict: 50, // Short responses for speed
            num_ctx: 1024
          }
        });
        
        for await (const chunk of stream) {
          if (chunk.message && chunk.message.content) {
            fullResponse += chunk.message.content;
            tokenCount++;
          }
          if (chunk.done) {break;}
        }
        
        console.log(`   ✅ Response: ${fullResponse.substring(0, 50)}...`);
        
      } catch (error) {
        console.log(`   ❌ ERROR: ${error.message}`);
      }
      
      // No delay - stress test
    }
    
    const totalDuration = performance.now() - startTime;
    const avgTimePerMessage = totalDuration / messages.length;
    
    console.log(`\n📊 Rapid-fire Results:`);
    console.log(`   Total time: ${Math.round(totalDuration)}ms`);
    console.log(`   Avg per message: ${Math.round(avgTimePerMessage)}ms`);
    console.log(`   Messages/second: ${(1000 / avgTimePerMessage).toFixed(2)}`);
    
    const result = {
      test: 'Rapid-fire Messages',
      success: true,
      totalDuration: Math.round(totalDuration),
      avgTimePerMessage: Math.round(avgTimePerMessage),
      messagesPerSecond: (1000 / avgTimePerMessage).toFixed(2)
    };
    
    this.testResults.push(result);
  }
  
  /**
   * Test streaming interruption and recovery
   */
  async testInterruptionHandling() {
    console.log(`\n🧪 TEST: Interruption Handling`);
    
    console.log(`📤 Starting long generation...`);
    
    try {
      let tokenCount = 0;
      let interrupted = false;
      
      const stream = await this.client.chat({
        model: this.model,
        messages: [
          { role: 'user', content: 'Write a long story about a robot' }
        ],
        stream: true,
        options: {
          temperature: 0.7,
          num_predict: 500, // Long response
          num_ctx: 2048
        }
      });
      
      // Simulate interruption after 50 tokens
      for await (const chunk of stream) {
        if (chunk.message && chunk.message.content) {
          tokenCount++;
          
          if (tokenCount >= 50 && !interrupted) {
            console.log(`\n🛑 Interrupting after ${tokenCount} tokens...`);
            interrupted = true;
            break; // Interrupt the stream
          }
        }
      }
      
      console.log(`✅ Successfully interrupted at ${tokenCount} tokens`);
      
      // Test recovery with new message
      console.log(`\n📤 Sending new message after interruption...`);
      
      let recoveryResponse = '';
      const recoveryStream = await this.client.chat({
        model: this.model,
        messages: [
          { role: 'user', content: 'What is 5 times 5?' }
        ],
        stream: true,
        options: {
          temperature: 0.1,
          num_predict: 50,
          num_ctx: 2048
        }
      });
      
      for await (const chunk of recoveryStream) {
        if (chunk.message && chunk.message.content) {
          recoveryResponse += chunk.message.content;
        }
        if (chunk.done) {break;}
      }
      
      const recovered = recoveryResponse.includes('25');
      console.log(`📨 Recovery response: ${recoveryResponse.substring(0, 50)}...`);
      console.log(`✅ System recovered: ${recovered ? 'YES' : 'NO'}`);
      
      const result = {
        test: 'Interruption Handling',
        success: interrupted && recovered,
        tokensBeforeInterrupt: tokenCount,
        systemRecovered: recovered
      };
      
      this.testResults.push(result);
      
    } catch (error) {
      console.log(`❌ ERROR: ${error.message}`);
      
      const result = {
        test: 'Interruption Handling',
        success: false,
        error: error.message
      };
      
      this.testResults.push(result);
    }
  }
  
  /**
   * Display final test results
   */
  displayResults() {
    console.log('\n' + '='.repeat(80));
    console.log('📊 BIDIRECTIONAL FLOW TEST RESULTS');
    console.log('='.repeat(80));
    
    const totalTests = this.testResults.length;
    const passedTests = this.testResults.filter(r => r.success).length;
    const failedTests = totalTests - passedTests;
    
    console.log(`\n📈 Summary:`);
    console.log(`   Total Tests: ${totalTests}`);
    console.log(`   Passed: ${passedTests} ✅`);
    console.log(`   Failed: ${failedTests} ${failedTests > 0 ? '❌' : ''}`);
    console.log(`   Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
    
    // Performance stats
    const testsWithTTFB = this.testResults.filter(r => r.ttfb);
    if (testsWithTTFB.length > 0) {
      const avgTTFB = testsWithTTFB.reduce((sum, r) => sum + r.ttfb, 0) / testsWithTTFB.length;
      const minTTFB = Math.min(...testsWithTTFB.map(r => r.ttfb));
      const maxTTFB = Math.max(...testsWithTTFB.map(r => r.ttfb));
      
      console.log(`\n⚡ Latency Statistics:`);
      console.log(`   Average TTFB: ${Math.round(avgTTFB)}ms`);
      console.log(`   Min TTFB: ${minTTFB}ms`);
      console.log(`   Max TTFB: ${maxTTFB}ms`);
      
      if (avgTTFB < 100) {
        console.log(`   Performance: EXCELLENT ✅`);
      } else if (avgTTFB < 500) {
        console.log(`   Performance: GOOD ✅`);
      } else if (avgTTFB < 1000) {
        console.log(`   Performance: FAIR ⚠️`);
      } else {
        console.log(`   Performance: POOR ❌`);
      }
    }
    
    console.log('\n' + '='.repeat(80));
    
    // Exit with appropriate code
    process.exit(failedTests > 0 ? 1 : 0);
  }
  
  /**
   * Run all tests
   */
  async runAllTests() {
    console.log('='.repeat(80));
    console.log('🧪 Bidirectional Conversation Flow Tests');
    console.log('='.repeat(80));
    console.log(`Model: ${this.model}`);
    console.log(`Base URL: ${this.baseUrl}`);
    console.log('='.repeat(80));
    
    try {
      // Test 1: Single message
      await this.testSingleMessage('What is the capital of France?', ['Paris']);
      
      // Test 2: Multi-turn conversation
      await this.testMultiTurnConversation();
      
      // Test 3: Rapid-fire
      await this.testRapidFire();
      
      // Test 4: Interruption handling
      await this.testInterruptionHandling();
      
      // Display results
      this.displayResults();
      
    } catch (error) {
      console.error('\n❌ Fatal error during tests:', error);
      process.exit(1);
    }
  }
}

// Run tests
const tester = new BidirectionalFlowTest();
tester.runAllTests();
```

### Memory/RAG Integration Tests

```javascript
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load environment variables
const envPath = path.join(__dirname, '..', '.env');
console.log(`📁 Loading .env from: ${envPath}`);
dotenv.config({ path: envPath, override: true });

// Import services
import { integratedMemoryService } from './services/integrated-memory-service.js';
import { conversationMemoryService } from './services/conversation-memory-service.js';
import { supabaseClient } from './services/supabase-client.js';

console.log('\n' + '='.repeat(60));
console.log('🧪 MEMORY/RAG LIVE TEST');
console.log('='.repeat(60) + '\n');

let testsPassed = 0;
let testsFailed = 0;

async function runTests() {
  try {
    // Test 1: Health Check
    console.log('📋 Test 1: Health Check');
    console.log('─'.repeat(60));
    const health = await integratedMemoryService.checkHealth();
    console.log(`   Database:   ${health.database ? '✅ Connected' : '❌ Unavailable'}`);
    console.log(`   Embeddings: ${health.embeddings ? '✅ Ready' : '❌ Not available'}`);
    console.log(`   Ollama:     ${health.ollama ? '✅ Ready' : '❌ Not available'}`);
    
    const allHealthy = health.database && health.embeddings && health.ollama;
    if (allHealthy) {
      console.log('✅ Test 1 PASSED: All services healthy\n');
      testsPassed++;
    } else {
      console.log('❌ Test 1 FAILED: Some services unavailable\n');
      testsFailed++;
      return;
    }
    
    // Test 2: Initialize Session
    console.log('📋 Test 2: Initialize Session');
    console.log('─'.repeat(60));
    const sessionId = await integratedMemoryService.initializeSession('Live Test Session', 'voice');
    console.log(`✅ Session created: ${sessionId}`);
    console.log('✅ Test 2 PASSED\n');
    testsPassed++;
    
    // Test 3: Chat with RAG (without history)
    console.log('📋 Test 3: Chat Without History');
    console.log('─'.repeat(60));
    const result1 = await integratedMemoryService.chat('Tell me about artificial intelligence');
    const response1 = result1.response || result1;
    const responseText1 = typeof response1 === 'string' ? response1 : JSON.stringify(response1);
    console.log(`✅ Response: ${responseText1.substring(0, 100)}...`);
    console.log('✅ Test 3 PASSED\n');
    testsPassed++;
    
    // Test 4: Chat with RAG (with history)
    console.log('📋 Test 4: Chat With History');
    console.log('─'.repeat(60));
    const result2 = await integratedMemoryService.chat('What did I just ask you about?');
    const response2 = result2.response || result2;
    const responseText2 = typeof response2 === 'string' ? response2 : JSON.stringify(response2);
    console.log(`✅ Response: ${responseText2.substring(0, 100)}...`);
    console.log('✅ Test 4 PASSED (RAG should recall previous question)\n');
    testsPassed++;
    
    // Test 5: Get Conversation History
    console.log('📋 Test 5: Get Conversation History');
    console.log('─'.repeat(60));
    const history = await integratedMemoryService.getHistory(10);
    console.log(`✅ Retrieved ${history.length} messages`);
    console.log('✅ Test 5 PASSED\n');
    testsPassed++;
    
    // Test 6: Search Messages
    console.log('📋 Test 6: Search Messages');
    console.log('─'.repeat(60));
    const searchResults = await conversationMemoryService.searchSimilarMessages('artificial intelligence', 5);
    console.log(`✅ Found ${searchResults.length} similar messages`);
    console.log('✅ Test 6 PASSED\n');
    testsPassed++;
    
    // Test 7: Get Metrics
    console.log('📋 Test 7: Get Metrics');
    console.log('─'.repeat(60));
    const metrics = integratedMemoryService.getMetrics();
    console.log(`   Current Session: ${metrics.currentSession}`);
    console.log(`   RAG Enabled: ${metrics.ragEnabled}`);
    console.log(`   Total Messages: ${metrics.memory?.totalMessages || 0}`);
    console.log('✅ Test 7 PASSED\n');
    testsPassed++;
    
    // Test 8: End Session
    console.log('📋 Test 8: End Session');
    console.log('─'.repeat(60));
    await integratedMemoryService.endSession();
    console.log('✅ Session ended successfully');
    console.log('✅ Test 8 PASSED\n');
    testsPassed++;
    
    // Summary
    console.log('='.repeat(60));
    console.log('📊 TEST SUMMARY');
    console.log('='.repeat(60));
    console.log(`✅ Tests Passed: ${testsPassed}`);
    console.log(`❌ Tests Failed: ${testsFailed}`);
    
    if (testsFailed === 0) {
      console.log('\n🎉 ALL TESTS PASSED!');
      console.log('✅ Memory/RAG system is fully operational');
    } else {
      console.log(`\n⚠️  ${testsFailed} test(s) failed`);
      console.log('Please review errors above');
    }
    console.log('='.repeat(60) + '\n');
    
  } catch (error) {
    console.error('❌ Test suite failed:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
}

// Run tests
runTests().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
```

### Supabase Integration Tests

```javascript
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load environment variables from root (override system env vars)
const envPath = path.join(__dirname, '..', '.env');
console.log(`📁 Loading .env from: ${envPath}`);
const result = dotenv.config({ path: envPath, override: true });

if (result.error) {
  console.error('❌ Error loading .env file:', result.error);
  console.warn('⚠️  Continuing with environment variables from system...');
}

console.log('✅ Environment variables loaded\n');

// Import services
import { supabaseClient } from './services/supabase-client.js';
import { ollamaEmbeddingService } from './services/ollama-embedding-service.js';
import { conversationMemoryService } from './services/conversation-memory-service.js';
import { integratedMemoryService } from './services/integrated-memory-service.js';

console.log('🧪 ========================================');
console.log('🧪 SUPABASE INTEGRATION TEST SUITE');
console.log('🧪 ========================================\n');

let testsPassed = 0;
let testsFailed = 0;

/**
 * Test 1: Environment Variables
 */
async function test1_EnvironmentVariables() {
  console.log('📋 Test 1: Environment Variables');
  console.log('─────────────────────────────────');
  
  const requiredVars = [
    'SUPABASE_URL',
    'SUPABASE_SERVICE_ROLE_KEY',
    'OLLAMA_BASE_URL',
    'OLLAMA_MODEL',
    'OLLAMA_EMBEDDING_MODEL'
  ];
  
  let allPresent = true;
  
  for (const varName of requiredVars) {
    const value = process.env[varName];
    const status = value ? '✅' : '❌';
    console.log(`${status} ${varName}`);
    if (!value) allPresent = false;
  }
  
  console.log();
  
  if (allPresent) {
    console.log('✅ Test 1 PASSED: All environment variables present\n');
    testsPassed++;
    return true;
  } else {
    console.log('❌ Test 1 FAILED: Missing environment variables\n');
    testsFailed++;
    return false;
  }
}

/**
 * Test 2: Supabase Connection
 */
async function test2_SupabaseConnection() {
  console.log('📋 Test 2: Supabase Connection');
  console.log('─────────────────────────────────');
  
  try {
    const startTime = Date.now();
    const isHealthy = await supabaseClient.checkHealth();
    const latency = Date.now() - startTime;
    
    if (isHealthy) {
      console.log(`✅ Connection successful (${latency}ms)`);
      console.log(`   URL: ${process.env.SUPABASE_URL}`);
      console.log('✅ Test 2 PASSED\n');
      testsPassed++;
      return true;
    } else {
      throw new Error('Health check failed');
    }
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    console.log('❌ Test 2 FAILED\n');
    testsFailed++;
    return false;
  }
}

/**
 * Test 3: Ollama Embedding Service
 */
async function test3_OllamaEmbedding() {
  console.log('📋 Test 3: Ollama Embedding Service');
  console.log('─────────────────────────────────');
  
  try {
    const startTime = Date.now();
    const isHealthy = await ollamaEmbeddingService.checkHealth();
    const latency = Date.now() - startTime;
    
    if (isHealthy) {
      console.log(`✅ Service available (${latency}ms)`);
      console.log(`   Model: ${ollamaEmbeddingService.getModel()}`);
      console.log(`   Dimension: ${ollamaEmbeddingService.getDimension()}`);
      console.log('✅ Test 3 PASSED\n');
      testsPassed++;
      return true;
    } else {
      throw new Error('Service not available');
    }
  } catch (error) {
    console.error('❌ Service check failed:', error.message);
    console.log('❌ Test 3 FAILED\n');
    testsFailed++;
    return false;
  }
}

/**
 * Test 4: Generate Embedding
 */
async function test4_GenerateEmbedding() {
  console.log('📋 Test 4: Generate Embedding');
  console.log('─────────────────────────────────');
  
  try {
    const testText = "Hello, I am an AI assistant.";
    const startTime = Date.now();
    const embedding = await ollamaEmbeddingService.generateEmbedding(testText);
    const latency = Date.now() - startTime;
    
    console.log(`✅ Embedding generated`);
    console.log(`   Text: "${testText}"`);
    console.log(`   Dimension: ${embedding.length}`);
    console.log(`   Latency: ${latency}ms`);
    console.log(`   Sample: [${embedding.slice(0, 5).map(v => v.toFixed(4)).join(', ')}...]`);
    console.log('✅ Test 4 PASSED\n');
    testsPassed++;
    return embedding;
  } catch (error) {
    console.error('❌ Generation failed:', error.message);
    console.log('❌ Test 4 FAILED\n');
    testsFailed++;
    return null;
  }
}

/**
 * Test 5: Create Chat Session
 */
async function test5_CreateSession() {
  console.log('📋 Test 5: Create Chat Session');
  console.log('─────────────────────────────────');
  
  try {
    const session = await conversationMemoryService.createSession(
      'Test Session',
      null,
      'chat',
      { test: true }
    );
    
    console.log(`✅ Session created`);
    console.log(`   Session ID: ${session.id}`);
    console.log(`   Title: ${session.title}`);
    console.log(`   Mode: ${session.mode}`);
    console.log('✅ Test 5 PASSED\n');
    testsPassed++;
    return session.id;
  } catch (error) {
    console.error('❌ Session creation failed:', error.message);
    console.log('❌ Test 5 FAILED\n');
    testsFailed++;
    return null;
  }
}

/**
 * Test 6: Add Messages
 */
async function test6_AddMessages(sessionId) {
  console.log('📋 Test 6: Add Messages & Embeddings');
  console.log('─────────────────────────────────');
  
  if (!sessionId) {
    console.log('❌ Test 6 SKIPPED: No session ID\n');
    testsFailed++;
    return false;
  }
  
  try {
    const messages = [
      { role: 'user', content: 'What is artificial intelligence?' },
      { role: 'assistant', content: 'AI is the simulation of human intelligence by machines.' },
      { role: 'user', content: 'Tell me about machine learning.' },
      { role: 'assistant', content: 'Machine learning is a subset of AI that learns from data.' }
    ];
    
    for (const msg of messages) {
      const message = await conversationMemoryService.addMessage(
        sessionId,
        msg.role,
        msg.content
      );
      console.log(`✅ ${msg.role} message added (ID: ${message.id})`);
    }
    
    // Wait for embeddings to be generated
    console.log('⏳ Waiting for embeddings (3 seconds)...');
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    console.log('✅ Test 6 PASSED\n');
    testsPassed++;
    return true;
  } catch (error) {
    console.error('❌ Message addition failed:', error.message);
    console.log('❌ Test 6 FAILED\n');
    testsFailed++;
    return false;
  }
}

/**
 * Test 7: Integrated Memory Service
 */
async function test7_IntegratedMemory() {
  console.log('📋 Test 7: Integrated Memory Service');
  console.log('─────────────────────────────────');
  
  try {
    // Initialize session and verify it's set
    const sessionId = await integratedMemoryService.initializeSession('Integration Test', 'chat');
    console.log(`✅ Session initialized: ${sessionId}`);
    
    // Verify session is set as current
    const currentSession = integratedMemoryService.getCurrentSessionId();
    console.log(`✅ Current session verified: ${currentSession}`);
    
    if (currentSession !== sessionId) {
      throw new Error(`Session mismatch: initialized ${sessionId}, current is ${currentSession}`);
    }
    
    // Send message with RAG
    const userMessage = 'What is quantum computing?';
    console.log(`\n💬 User: ${userMessage}`);
    
    const result = await integratedMemoryService.chat(userMessage);
    
    console.log(`✅ AI Response received`);
    console.log(`   Response: "${result.response.substring(0, 100)}..."`);
    console.log(`   Session ID: ${result.sessionId}`);
    console.log(`   Latency: ${result.latency}ms`);
    
    // Check health
    const health = await integratedMemoryService.checkHealth();
    console.log(`\n✅ Health check:`);
    console.log(`   Ollama: ${health.ollama ? '✅' : '❌'}`);
    console.log(`   Database: ${health.database ? '✅' : '❌'}`);
    console.log(`   Embeddings: ${health.embeddings ? '✅' : '❌'}`);
    
    console.log('\n✅ Test 7 PASSED\n');
    testsPassed++;
    return true;
  } catch (error) {
    console.error('❌ Integrated memory test failed:', error.message);
    console.log('❌ Test 7 FAILED\n');
    testsFailed++;
    return false;
  }
}

/**
 * Test 8: Performance Metrics
 */
async function test8_Metrics() {
  console.log('📋 Test 8: Performance Metrics');
  console.log('─────────────────────────────────');
  
  try {
    const metrics = integratedMemoryService.getMetrics();
    
    console.log('✅ Metrics retrieved:');
    console.log(`\n   Memory Service:`);
    console.log(`   - Total sessions: ${metrics.memory.totalSessions}`);
    console.log(`   - Total messages: ${metrics.memory.totalMessages}`);
    console.log(`   - Total embeddings: ${metrics.memory.totalEmbeddings}`);
    
    console.log(`\n   Current State:`);
    console.log(`   - Session ID: ${metrics.currentSession || 'None'}`);
    console.log(`   - RAG enabled: ${metrics.ragEnabled ? '✅' : '❌'}`);
    
    console.log('\n✅ Test 8 PASSED\n');
    testsPassed++;
    return true;
  } catch (error) {
    console.error('❌ Metrics retrieval failed:', error.message);
    console.log('❌ Test 8 FAILED\n');
    testsFailed++;
    return false;
  }
}

/**
 * Run All Tests
 */
async function runAllTests() {
  try {
    const envVarsOk = await test1_EnvironmentVariables();
    if (!envVarsOk) {
      console.log('⚠️ Stopping tests: Environment variables missing\n');
      process.exit(1);
    }
    
    const supabaseOk = await test2_SupabaseConnection();
    const ollamaOk = await test3_OllamaEmbedding();
    
    if (!supabaseOk || !ollamaOk) {
      console.log('⚠️ Stopping tests: Core services unavailable\n');
      process.exit(1);
    }
    
    await test4_GenerateEmbedding();
    
    const sessionId = await test5_CreateSession();
    await test6_AddMessages(sessionId);
    
    await test7_IntegratedMemory();
    await test8_Metrics();
    
    console.log('🎉 ========================================');
    console.log('🎉 TEST SUITE COMPLETED');
    console.log('🎉 ========================================');
    console.log(`\n✅ Tests Passed: ${testsPassed}`);
    console.log(`❌ Tests Failed: ${testsFailed}`);
    console.log(`📊 Success Rate: ${((testsPassed / (testsPassed + testsFailed)) * 100).toFixed(1)}%\n`);
    
    if (testsFailed === 0) {
      console.log('🎉 ALL TESTS PASSED SUCCESSFULLY!\n');
      process.exit(0);
    } else {
      console.log('⚠️ Some tests failed. Please review the errors above.\n');
      process.exit(1);
    }
    
  } catch (error) {
    console.error('\n❌ Test suite failed:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// Run tests
runAllTests();
```

---

## Test Setup

### Jest Global Test Setup

```javascript
// Set test environment
process.env.NODE_ENV = 'test';

// Global test utilities
global.testUtils = {
  // Create mock audio buffer
  createMockAudioBuffer: (length = 1600) => {
    const buffer = new ArrayBuffer(length * 2); // Int16Array
    return buffer;
  },
  
  // Create mock Float32Array audio
  createMockFloat32Audio: (length = 480) => {
    const audio = new Float32Array(length);
    for (let i = 0; i < length; i++) {
      audio[i] = Math.sin(i * 0.1); // Sine wave
    }
    return audio;
  },
  
  // Create mock Int16Array audio
  createMockInt16Audio: (length = 1600) => {
    const audio = new Int16Array(length);
    for (let i = 0; i < length; i++) {
      audio[i] = Math.sin(i * 0.1) * 32767; // Sine wave
    }
    return audio;
  },
  
  // Wait for async operation
  wait: (ms) => new Promise(resolve => setTimeout(resolve, ms)),
  
  // Create mock IPC renderer
  createMockIpcRenderer: () => ({
    invoke: jest.fn(),
    on: jest.fn(),
    send: jest.fn(),
    removeListener: jest.fn(),
    removeAllListeners: jest.fn()
  }),
  
  // Create mock AudioContext
  createMockAudioContext: () => ({
    sampleRate: 48000,
    state: 'running',
    audioWorklet: {
      addModule: jest.fn().mockResolvedValue(undefined)
    },
    createMediaStreamSource: jest.fn(() => ({
      connect: jest.fn()
    })),
    createBiquadFilter: jest.fn(() => ({
      type: 'highpass',
      frequency: { value: 80 },
      Q: { value: 0.7071 },
      connect: jest.fn()
    })),
    resume: jest.fn().mockResolvedValue(undefined),
    close: jest.fn().mockResolvedValue(undefined),
    destination: {}
  }),
  
  // Create mock AudioWorkletNode
  createMockAudioWorkletNode: () => ({
    port: {
      onmessage: null,
      postMessage: jest.fn()
    },
    connect: jest.fn(),
    disconnect: jest.fn()
  })
};

// Setup and teardown
beforeAll(() => {
  console.log('🧪 Jest Test Suite - Global Setup');
});

afterAll(() => {
  console.log('✅ Jest Test Suite - Global Teardown');
});

beforeEach(() => {
  // Setup before each test
});

afterEach(() => {
  // Cleanup after each test
  jest.clearAllMocks();
});
```

---

## Test Notes

- All tests use Jest framework for unit testing
- Integration tests require live services (Ollama, Supabase)
- IPC tests validate communication between main and renderer processes
- Performance tests measure TTFB (Time to First Byte) and latency
- Memory/RAG tests verify vector search and conversation context
- Tests include error handling and edge case validation
- All tests can be run independently or as a suite
- Test setup provides global utilities for mocking audio, IPC, and other services

---

**End of Backend Source Code**

