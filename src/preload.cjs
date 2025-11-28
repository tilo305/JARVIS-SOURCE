/**
 * Electron Preload Script
 * Exposes secure APIs to renderer process
 * 
 * SECURITY:
 * - Context isolation enabled
 * - Only expose specific APIs
 * - No direct Node.js access in renderer
 * 
 * MODULE SYSTEM: CommonJS (required for Electron preload scripts)
 */

const { contextBridge, ipcRenderer } = require('electron');
const envLoader = require('../utils/env-loader.cjs');

envLoader.loadEnv({ silent: true });

function getRendererEnv() {
  return envLoader.getFrontendEnv();
}

contextBridge.exposeInMainWorld('envAPI', {
  get: (key, fallback) => {
    const env = getRendererEnv();
    if (Object.prototype.hasOwnProperty.call(env, key)) {
      return env[key];
    }
    return fallback;
  },
  has: (key) => {
    const env = getRendererEnv();
    return Object.prototype.hasOwnProperty.call(env, key);
  },
  all: () => ({ ...getRendererEnv() }),
  keys: () => Object.keys(getRendererEnv())
});

// === SYSTEM APIs ===
contextBridge.exposeInMainWorld('systemAPI', {
  getInfo: () => ipcRenderer.invoke('system:info'),
  getPerformanceMetrics: () => ipcRenderer.invoke('performance:metrics'),
});

// === WINDOW MANAGEMENT APIs ===
contextBridge.exposeInMainWorld('windowAPI', {
  minimize: () => ipcRenderer.send('window:minimize'),
  maximize: () => ipcRenderer.send('window:maximize'),
  close: () => ipcRenderer.send('window:close'),
  isMaximized: () => ipcRenderer.invoke('window:isMaximized'),
  toggleDevTools: () => ipcRenderer.invoke('window:toggleDevTools'),
  
  onStateChanged: (callback) => {
    ipcRenderer.on('window:state-changed', (event, state) => callback(state));
    return () => ipcRenderer.removeAllListeners('window:state-changed');
  },
});

// === FILE APIs ===
contextBridge.exposeInMainWorld('fileAPI', {
  selectFile: (options) => ipcRenderer.invoke('file:select', options),
  saveFile: (options) => ipcRenderer.invoke('file:save', options),
  read: (filePath) => ipcRenderer.invoke('file:read', filePath),
  write: (filePath, content) => ipcRenderer.invoke('file:write', filePath, content),
});

// === SETTINGS APIs ===
contextBridge.exposeInMainWorld('settingsAPI', {
  get: (key) => ipcRenderer.invoke('settings:get', key),
  set: (key, value) => ipcRenderer.invoke('settings:set', key, value),
  delete: (key) => ipcRenderer.invoke('settings:delete', key),
  clear: () => ipcRenderer.invoke('settings:clear'),
});

// === DIALOG APIs ===
contextBridge.exposeInMainWorld('dialogAPI', {
  showMessage: (options) => ipcRenderer.invoke('dialog:showMessage', options),
});

// === LOGGING APIs ===
contextBridge.exposeInMainWorld('logAPI', {
  error: (data) => ipcRenderer.invoke('log:error', data),
  warn: (data) => ipcRenderer.invoke('log:warn', data),
  info: (data) => ipcRenderer.invoke('log:info', data),
});

// === SHELL APIs ===
contextBridge.exposeInMainWorld('shellAPI', {
  openExternal: (url) => ipcRenderer.invoke('shell:openExternal', url),
});

// === CARTESIA APIs ===
// Direct access to Cartesia TTS/STT services
contextBridge.exposeInMainWorld('cartesiaAPI', {
  // Connection management
  initialize: (config) => ipcRenderer.invoke('cartesia:initialize', config),
  connect: (config) => ipcRenderer.invoke('cartesia:connect', config),
  disconnect: () => ipcRenderer.invoke('cartesia:disconnect'),
  getStatus: () => ipcRenderer.invoke('cartesia:status'),
  getStats: () => ipcRenderer.invoke('cartesia:stats'),
  
  // STT (Speech-to-Text) operations
  stt: {
    start: () => ipcRenderer.invoke('cartesia:stt:start'),
    stop: () => ipcRenderer.invoke('cartesia:stt:stop'),
    sendAudio: (audioBuffer) => ipcRenderer.invoke('cartesia:stt:sendAudio', audioBuffer),
    finalize: () => ipcRenderer.invoke('cartesia:stt:finalize'),
    getTranscript: () => ipcRenderer.invoke('cartesia:stt:getTranscript'),
    clearTranscript: () => ipcRenderer.invoke('cartesia:stt:clearTranscript'),
  },
  
  // TTS (Text-to-Speech) operations
  tts: {
    speak: (text, options) => ipcRenderer.invoke('cartesia:tts:speak', text, options),
    cancel: () => ipcRenderer.invoke('cartesia:tts:cancel'),
  },
  
  // Event listeners
  on: (event, callback) => {
    const eventMap = {
      'ready': 'cartesia:ready',
      'disconnected': 'cartesia:disconnected',
      'stt:connected': 'cartesia:stt:connected',
      'stt:disconnected': 'cartesia:stt:disconnected',
      'stt:transcript-interim': 'cartesia:stt:transcript-interim',
      'stt:transcript-final': 'cartesia:stt:transcript-final',
      'stt:error': 'cartesia:stt:error',
      'tts:connected': 'cartesia:tts:connected',
      'tts:disconnected': 'cartesia:tts:disconnected',
      'tts:generating': 'cartesia:tts:generating',
      'tts:done': 'cartesia:tts:done',
      'tts:error': 'cartesia:tts:error',
      'tts:audio-chunk': 'cartesia:tts:audio-chunk',
      'listening-started': 'cartesia:listening-started',
      'listening-stopped': 'cartesia:listening-stopped',
      'speech-canceled': 'cartesia:speech-canceled',
      'interruption': 'cartesia:interruption',
    };
    
    const channel = eventMap[event] || `cartesia:${event}`;
    ipcRenderer.on(channel, (_, data) => callback(data));
    return () => ipcRenderer.removeAllListeners(channel);
  },
  
  removeListener: (event) => {
    const eventMap = {
      'ready': 'cartesia:ready',
      'disconnected': 'cartesia:disconnected',
      'stt:connected': 'cartesia:stt:connected',
      'stt:disconnected': 'cartesia:stt:disconnected',
      'stt:transcript-interim': 'cartesia:stt:transcript-interim',
      'stt:transcript-final': 'cartesia:stt:transcript-final',
      'stt:error': 'cartesia:stt:error',
      'tts:connected': 'cartesia:tts:connected',
      'tts:disconnected': 'cartesia:tts:disconnected',
      'tts:generating': 'cartesia:tts:generating',
      'tts:done': 'cartesia:tts:done',
      'tts:error': 'cartesia:tts:error',
      'tts:audio-chunk': 'cartesia:tts:audio-chunk',
      'listening-started': 'cartesia:listening-started',
      'listening-stopped': 'cartesia:listening-stopped',
      'speech-canceled': 'cartesia:speech-canceled',
      'interruption': 'cartesia:interruption',
    };
    
    const channel = eventMap[event] || `cartesia:${event}`;
    ipcRenderer.removeAllListeners(channel);
  },
});

// === WAKE WORD APIs ===
contextBridge.exposeInMainWorld('wakeWordAPI', {
  // Send audio to Porcupine for wake word detection
  sendAudioToWakeWord: async (audioBuffer) => {
    try {
      await ipcRenderer.invoke('porcupine:process-audio', audioBuffer);
      return { success: true };
    } catch (error) {
      console.error('❌ wakeWordAPI.sendAudioToWakeWord error:', error);
      return { success: false, error: error.message };
    }
  },

  // Check wake word service status
  checkWakeWordStatus: async () => {
    try {
      const status = await ipcRenderer.invoke('porcupine:get-status');
      return status;
    } catch (error) {
      console.error('❌ wakeWordAPI.checkWakeWordStatus error:', error);
      return { success: false, error: error.message };
    }
  },

  // Event handling - unified event listener
  on: (event, callback) => {
    // Map frontend events to backend events
    const eventMap = {
      'wake-word:detected': 'porcupine:wake-word-detected',
      'wake-word:activated': 'porcupine:wake-word-activated',
      'wake-word:initialized': 'porcupine:initialized',
      'wake-word:error': 'porcupine:error',
    };
    
    const backendEvent = eventMap[event];
    
    if (backendEvent) {
      ipcRenderer.on(backendEvent, (_, data) => {
        callback(data);
      });
    } else {
      console.warn(`Unknown wake word event: ${event}`);
    }
  },

  // Remove event listener
  removeListener: (event, callback) => {
    const eventMap = {
      'wake-word:detected': 'porcupine:wake-word-detected',
      'wake-word:activated': 'porcupine:wake-word-activated',
      'wake-word:initialized': 'porcupine:initialized',
      'wake-word:error': 'porcupine:error',
    };
    
    const backendEvent = eventMap[event];
    if (backendEvent) {
      ipcRenderer.removeAllListeners(backendEvent);
    }
  },
});

// === REAL-TIME VOICE API ===
// Comprehensive API for live, real-time voice interaction
contextBridge.exposeInMainWorld('voiceAPI', {
  // Initialize voice services
  initialize: async () => {
    try {
      // Initialize voice bridge
      const bridgeResult = await ipcRenderer.invoke('voice-bridge:initialize');
      // Initialize Cartesia connection
      const cartesiaResult = await ipcRenderer.invoke('cartesia:connect');
      return { success: true, bridge: bridgeResult, cartesia: cartesiaResult };
    } catch (error) {
      console.error('❌ voiceAPI.initialize error:', error);
      return { success: false, error: error.message };
    }
  },

  // Send audio chunk for real-time STT processing
  sendAudio: async (audioBuffer) => {
    try {
      await ipcRenderer.invoke('cartesia:send-audio', audioBuffer);
      return { success: true };
    } catch (error) {
      console.error('❌ voiceAPI.sendAudio error:', error);
      return { success: false, error: error.message };
    }
  },

  // Start real-time listening (continuous mode)
  startListening: async () => {
    try {
      await ipcRenderer.invoke('voice-bridge:start-listening');
      return { success: true };
    } catch (error) {
      console.error('❌ voiceAPI.startListening error:', error);
      return { success: false, error: error.message };
    }
  },

  // End speech (signal end of user input)
  endSpeech: async () => {
    try {
      await ipcRenderer.invoke('cartesia:stt:stop');
      return { success: true };
    } catch (error) {
      console.error('❌ voiceAPI.endSpeech error:', error);
      return { success: false, error: error.message };
    }
  },

  // Send text message (bypass voice input)
  sendTextMessage: async (text, isStreaming = false) => {
    try {
      const result = await ipcRenderer.invoke('voice-bridge:process-text', text);
      return { success: true, result };
    } catch (error) {
      console.error('❌ voiceAPI.sendTextMessage error:', error);
      return { success: false, error: error.message };
    }
  },

  // Interrupt current AI response
  interrupt: async () => {
    try {
      await ipcRenderer.invoke('voice-bridge:interrupt');
      await ipcRenderer.invoke('cartesia:tts:cancel');
      return { success: true };
    } catch (error) {
      console.error('❌ voiceAPI.interrupt error:', error);
      return { success: false, error: error.message };
    }
  },

  // Close/cleanup voice services
  close: async () => {
    try {
      await ipcRenderer.invoke('voice-bridge:stop-listening');
      await ipcRenderer.invoke('cartesia:disconnect');
      return { success: true };
    } catch (error) {
      console.error('❌ voiceAPI.close error:', error);
      return { success: false, error: error.message };
    }
  },

  // Wake word detection - use IPC directly (can't access window.wakeWordAPI in preload context)
  sendAudioToWakeWord: async (audioBuffer) => {
    try {
      // CRITICAL FIX: Use ipcRenderer.invoke directly instead of window.wakeWordAPI
      // because window APIs are not available in preload context
      await ipcRenderer.invoke('porcupine:process-audio', audioBuffer);
      return { success: true };
    } catch (error) {
      console.error('⚠️ voiceAPI.sendAudioToWakeWord error:', error);
      return { success: false, error: error.message };
    }
  },

  checkWakeWordStatus: async () => {
    try {
      // CRITICAL FIX: Use ipcRenderer.invoke directly instead of window.wakeWordAPI
      // because window APIs are not available in preload context
      const status = await ipcRenderer.invoke('porcupine:get-status');
      return status;
    } catch (error) {
      console.error('⚠️ voiceAPI.checkWakeWordStatus error:', error);
      return { success: false, error: error.message };
    }
  },

  generateWakeWordGreeting: async () => {
    try {
      return await ipcRenderer.invoke('voice-bridge:wake-word-greeting');
    } catch (error) {
      console.error('⚠️ voiceAPI.generateWakeWordGreeting error:', error);
      return { success: false, error: error.message };
    }
  },

  // Real-time event listeners
  on: (event, callback) => {
    // Map frontend events to backend IPC events
    const eventMap = {
      // Voice Bridge events
      'voice:bridge:ready': 'voice-bridge:lifecycle',
      'voice:stt:interim': 'cartesia:transcript',
      'voice:stt:complete': 'voice-bridge:transcript',
      'voice:ai:speaking': 'voice-bridge:response',
      'voice:ai:done': 'voice-bridge:response',
      'voice:tts:audio': 'cartesia:audio',
      'voice:error': 'voice-bridge:error',
      // Ollama and TTS events (CRITICAL FIX)
      'voice:ollama:response': 'ollama:response',
      'voice:tts:generating': 'cartesia:tts:generating',
      'voice:tts:done': 'cartesia:tts:done',
      // Wake word events
      'wake-word:detected': 'porcupine:wake-word-detected',
      'wake-word:activated': 'porcupine:wake-word-activated',
      'wake-word:initialized': 'porcupine:initialized',
      'wake-word:error': 'porcupine:error',
    };

    const backendEvent = eventMap[event];
    
    if (backendEvent) {
      ipcRenderer.on(backendEvent, (_, data) => {
        // Transform data if needed for frontend compatibility
        let transformedData = data;
        
        // Transform Cartesia transcript events (interim STT)
        if (event === 'voice:stt:interim') {
          transformedData = {
            text: data.text || data.transcript,
            transcript: data.transcript || data.text,
            isFinal: data.isFinal || false,
            ...data
          };
        }
        
        // Transform voice bridge transcript events (complete STT)
        if (event === 'voice:stt:complete') {
          transformedData = {
            text: data.text || data.transcript,
            transcript: data.transcript || data.text,
            isFinal: true,
            ...data
          };
        }
        
        // Transform voice bridge response events (AI speaking)
        if (event === 'voice:ai:speaking') {
          transformedData = {
            text: data.text || data.response || data.sentence,
            response: data.response || data.text || data.sentence,
            sentence: data.sentence || data.text || data.response,
            ...data
          };
        }
        
        // Transform voice bridge response done (AI done)
        if (event === 'voice:ai:done') {
          transformedData = {
            done: true,
            text: data.text || data.response || '',
            response: data.response || data.text || '',
            ...data
          };
        }
        
        // Transform Cartesia audio events (TTS audio chunks)
        // CRITICAL FIX: Preserve audioBuffer for high-precision audio playback
        // This prevents scratchy/static audio caused by precision loss in IPC serialization
        if (event === 'voice:tts:audio') {
          transformedData = {
            audioBuffer: data.audioBuffer, // High-precision ArrayBuffer (preserved through IPC)
            audio: data.audio || data.data || data,
            audioData: data.audioData || data.audio || data.data || data,
            format: data.format,
            sampleRate: data.sampleRate,
            timestamp: data.timestamp,
            ...data // Include all other properties
          };
        }
        
        // Transform Ollama response events
        if (event === 'voice:ollama:response') {
          transformedData = {
            text: data.text || data.response || '',
            response: data.response || data.text || '',
            done: data.done || false,
            ...data
          };
        }
        
        // Transform TTS generating events (from Cartesia)
        if (event === 'voice:tts:generating') {
          transformedData = {
            generating: true,
            text: data.text || '',
            ...data
          };
        }
        
        // Transform TTS done events (from Cartesia)
        if (event === 'voice:tts:done') {
          transformedData = {
            done: true,
            text: data.text || '',
            ...data
          };
        }
        
        callback(transformedData);
      });
      
      // Return unsubscribe function
      return () => {
        ipcRenderer.removeAllListeners(backendEvent);
      };
    } else if (event.startsWith('wake-word:')) {
      // CRITICAL FIX: Handle wake word events directly via IPC
      // because window.wakeWordAPI is not available in preload context
      const wakeWordEventMap = {
        'wake-word:detected': 'porcupine:wake-word-detected',
        'wake-word:activated': 'porcupine:wake-word-activated',
        'wake-word:initialized': 'porcupine:initialized',
        'wake-word:error': 'porcupine:error',
      };
      
      const backendEvent = wakeWordEventMap[event];
      if (backendEvent) {
        ipcRenderer.on(backendEvent, (_, data) => callback(data));
        return () => ipcRenderer.removeAllListeners(backendEvent);
      }
      console.warn(`Unknown wake word event: ${event}`);
      return () => {};
    } else {
      console.warn(`Unknown voice event: ${event}`);
    }
  },

  // Remove event listener
  removeListener: (event, callback) => {
    const eventMap = {
      'voice:bridge:ready': 'voice-bridge:lifecycle',
      'voice:stt:interim': 'cartesia:transcript',
      'voice:stt:complete': 'voice-bridge:transcript',
      'voice:ai:speaking': 'voice-bridge:response',
      'voice:ai:done': 'voice-bridge:response',
      'voice:tts:audio': 'cartesia:audio',
      'voice:error': 'voice-bridge:error',
      // Ollama and TTS events (CRITICAL FIX)
      'voice:ollama:response': 'ollama:response',
      'voice:tts:generating': 'cartesia:tts:generating',
      'voice:tts:done': 'cartesia:tts:done',
    };

    const backendEvent = eventMap[event];
    if (backendEvent) {
      ipcRenderer.removeAllListeners(backendEvent);
    } else if (event.startsWith('wake-word:')) {
      // CRITICAL FIX: Handle wake word event removal directly via IPC
      // because window.wakeWordAPI is not available in preload context
      const wakeWordEventMap = {
        'wake-word:detected': 'porcupine:wake-word-detected',
        'wake-word:activated': 'porcupine:wake-word-activated',
        'wake-word:initialized': 'porcupine:initialized',
        'wake-word:error': 'porcupine:error',
      };
      
      const wakeWordBackendEvent = wakeWordEventMap[event];
      if (wakeWordBackendEvent) {
        ipcRenderer.removeAllListeners(wakeWordBackendEvent);
      }
    }
  },
});

// === VOICE BRIDGE API (for advanced usage) ===
contextBridge.exposeInMainWorld('voiceBridgeAPI', {
  initialize: () => ipcRenderer.invoke('voice-bridge:initialize'),
  startListening: () => ipcRenderer.invoke('voice-bridge:start-listening'),
  stopListening: () => ipcRenderer.invoke('voice-bridge:stop-listening'),
  processText: (text) => ipcRenderer.invoke('voice-bridge:process-text', text),
  interrupt: () => ipcRenderer.invoke('voice-bridge:interrupt'),
  generateWakeWordGreeting: () => ipcRenderer.invoke('voice-bridge:wake-word-greeting'),
  
  on: (event, callback) => {
    const channel = `voice-bridge:${event}`;
    ipcRenderer.on(channel, (_, data) => callback(data));
    return () => ipcRenderer.removeAllListeners(channel);
  },
});

// === OLLAMA API ===
// Direct access to Ollama AI services (CRITICAL - Used by renderer.js)
contextBridge.exposeInMainWorld('ollamaAPI', {
  // Model operations
  getModelInfo: () => ipcRenderer.invoke('ollama:model:info'),
  switchModel: (modelName) => ipcRenderer.invoke('ollama:model:switch', modelName),
  switchModelType: (modelType) => ipcRenderer.invoke('ollama:model:switch-type', modelType),
  listModels: () => ipcRenderer.invoke('ollama:models:available'),
  
  // Chat operations
  chat: (message, options) => ipcRenderer.invoke('ollama:chat', message, options),
  
  // Conversation management
  getHistory: (limit) => ipcRenderer.invoke('ollama:conversation:history', limit),
  clearHistory: () => ipcRenderer.invoke('ollama:conversation:clear'),
  
  // Metrics and health
  getMetrics: () => ipcRenderer.invoke('ollama:metrics:get'),
  checkHealth: () => ipcRenderer.invoke('ollama:health:check'),
  
  // Advanced operations
  executeParallel: (operations) => ipcRenderer.invoke('ollama:execute:parallel', operations),
  
  // Event listeners (CRITICAL - Used by renderer.js)
  on: (event, callback) => {
    const eventMap = {
      'ready': 'ollama:ready',
      'response': 'ollama:response',
      'token': 'ollama:token',
      'sentence': 'ollama:sentence',
      'complete': 'ollama:complete',
      'ttfb': 'ollama:ttfb',
      'model-switched': 'ollama:model-switched',
      'model:changed': 'ollama:model:changed',
      'health_check': 'ollama:health_check',
      'error': 'ollama:error',
      'tool:call': 'ollama:tool:call',
      'agent:log': 'ollama:agent:log',
    };
    
    const channel = eventMap[event] || `ollama:${event}`;
    ipcRenderer.on(channel, (_, data) => callback(data));
    return () => ipcRenderer.removeAllListeners(channel);
  },
  
  removeListener: (event) => {
    const eventMap = {
      'ready': 'ollama:ready',
      'response': 'ollama:response',
      'token': 'ollama:token',
      'sentence': 'ollama:sentence',
      'complete': 'ollama:complete',
      'ttfb': 'ollama:ttfb',
      'model-switched': 'ollama:model-switched',
      'model:changed': 'ollama:model:changed',
      'health_check': 'ollama:health_check',
      'error': 'ollama:error',
    };
    
    const channel = eventMap[event] || `ollama:${event}`;
    ipcRenderer.removeAllListeners(channel);
  },
});

// === MEMORY/SUPABASE API ===
// RAG-enabled conversation memory with Supabase backend
contextBridge.exposeInMainWorld('memoryAPI', {
  // Session management
  initSession: (title, mode) => ipcRenderer.invoke('memory:init-session', { title, mode }),
  endSession: () => ipcRenderer.invoke('memory:end-session'),
  getSession: () => ipcRenderer.invoke('memory:get-session'),
  setSession: (sessionId) => ipcRenderer.invoke('memory:set-session', { sessionId }),
  listSessions: (userId, limit) => ipcRenderer.invoke('memory:list-sessions', { userId, limit }),
  deleteSession: (sessionId) => ipcRenderer.invoke('memory:delete-session', { sessionId }),
  
  // Chat operations
  chat: (message, options) => ipcRenderer.invoke('memory:chat', { message, options }),
  getHistory: (limit) => ipcRenderer.invoke('memory:get-history', { limit }),
  search: (query, limit) => ipcRenderer.invoke('memory:search', { query, limit }),
  addMessage: (role, content, metadata) => ipcRenderer.invoke('memory:add-message', { role, content, metadata }),
  
  // RAG configuration
  setRAG: (enabled) => ipcRenderer.invoke('memory:set-rag', { enabled }),
  getContext: (query, recentLimit, similarLimit, threshold) => 
    ipcRenderer.invoke('memory:get-context', { query, recentLimit, similarLimit, threshold }),
  
  // System status
  checkHealth: () => ipcRenderer.invoke('memory:check-health'),
  getMetrics: () => ipcRenderer.invoke('memory:get-metrics'),
  getStatus: () => ipcRenderer.invoke('memory:get-status'),
});

// === MCP API ===
// Model Context Protocol server management
contextBridge.exposeInMainWorld('mcpAPI', {
  initialize: () => ipcRenderer.invoke('mcp:initialize'),
  listServers: () => ipcRenderer.invoke('mcp:list-servers'),
  connectServer: (serverName) => ipcRenderer.invoke('mcp:connect-server', serverName),
  disconnectServer: (serverName) => ipcRenderer.invoke('mcp:disconnect-server', serverName),
  callTool: (serverName, toolName, args) => ipcRenderer.invoke('mcp:call-tool', serverName, toolName, args),
  listTools: (serverName) => ipcRenderer.invoke('mcp:list-tools', serverName),
  listResources: (serverName) => ipcRenderer.invoke('mcp:list-resources', serverName),
  getResource: (serverName, resourceUri) => ipcRenderer.invoke('mcp:get-resource', serverName, resourceUri),
  getStatus: () => ipcRenderer.invoke('mcp:get-status'),
  
  // Event listeners
  on: (event, callback) => {
    const eventMap = {
      'server-connected': 'mcp:server-connected',
      'server-disconnected': 'mcp:server-disconnected',
      'initialized': 'mcp:initialized',
      'error': 'mcp:error',
    };
    
    const channel = eventMap[event] || `mcp:${event}`;
    ipcRenderer.on(channel, (_, data) => callback(data));
    return () => ipcRenderer.removeAllListeners(channel);
  },
});

// === VISION API ===
// Vision analysis and screen capture
contextBridge.exposeInMainWorld('visionAPI', {
  analyzeImage: (imagePath, prompt, options) => 
    ipcRenderer.invoke('vision:analyze-image', imagePath, prompt, options),
  analyzeBase64: (base64Image, prompt) => 
    ipcRenderer.invoke('vision:analyze-base64', base64Image, prompt),
  captureScreen: () => ipcRenderer.invoke('vision:capture-screen'),
  captureActiveWindow: () => ipcRenderer.invoke('vision:capture-active-window'),
  listModels: () => ipcRenderer.invoke('vision:list-models'),
  switchModel: (model) => ipcRenderer.invoke('vision:switch-model', model),
});

// === SYSTEM CONTROL API ===
// System command execution
contextBridge.exposeInMainWorld('systemControlAPI', {
  execute: (command, context) => ipcRenderer.invoke('system-control:execute', command, context),
  isSystemCommand: (command) => ipcRenderer.invoke('system-control:isSystemCommand', command),
});

// === VAD API ===
// Voice Activity Detection control
contextBridge.exposeInMainWorld('vadAPI', {
  enable: () => ipcRenderer.invoke('vad:enable'),
  disable: () => ipcRenderer.invoke('vad:disable'),
  getStatus: () => ipcRenderer.invoke('vad:get-status'),
  setThreshold: (threshold) => ipcRenderer.invoke('vad:set-threshold', threshold),
  setSilenceDuration: (duration) => ipcRenderer.invoke('vad:set-silence-duration', duration),
  
  // Event listeners
  on: (event, callback) => {
    const eventMap = {
      'enabled': 'vad:enabled',
      'disabled': 'vad:disabled',
      'threshold-changed': 'vad:threshold-changed',
      'silence-duration-changed': 'vad:silence-duration-changed',
    };
    
    const channel = eventMap[event] || `vad:${event}`;
    ipcRenderer.on(channel, (_, data) => callback(data));
    return () => ipcRenderer.removeAllListeners(channel);
  },
});

// === CONFIG API ===
// Safe configuration access (no secrets exposed)
contextBridge.exposeInMainWorld('configAPI', {
  getSafe: () => ipcRenderer.invoke('config:get-safe'),
  checkService: (serviceName) => ipcRenderer.invoke('config:check-service', serviceName),
  listConfigured: () => ipcRenderer.invoke('config:list-configured'),
});

// === BLENDER API ===
// Blender 3D integration
contextBridge.exposeInMainWorld('blenderAPI', {
  checkAvailable: () => ipcRenderer.invoke('blender:check-available'),
  processHologram: (inputPath, outputPath) => 
    ipcRenderer.invoke('blender:process-hologram', inputPath, outputPath),
  getStatus: () => ipcRenderer.invoke('blender:get-status'),
  cancel: () => ipcRenderer.invoke('blender:cancel'),
});

// === DOCKER API ===
// Docker Desktop integration
contextBridge.exposeInMainWorld('dockerAPI', {
  checkAvailable: () => ipcRenderer.invoke('docker-desktop:check-available'),
  listContainers: () => ipcRenderer.invoke('docker-desktop:list-containers'),
  createMCPServer: (config) => ipcRenderer.invoke('docker-desktop:create-mcp-server', config),
});

// === GOOGLE HOME API ===
// Google Home / Nest smart home integration
contextBridge.exposeInMainWorld('googleHomeAPI', {
  initialize: () => ipcRenderer.invoke('google-home:initialize'),
  getAuthUrl: () => ipcRenderer.invoke('google-home:get-auth-url'),
  handleAuthCallback: (code) => ipcRenderer.invoke('google-home:handle-auth-callback', code),
  listDevices: () => ipcRenderer.invoke('google-home:list-devices'),
  executeCommand: (command, context) => ipcRenderer.invoke('google-home:execute-command', command, context),
  
  // Event listeners
  on: (event, callback) => {
    const eventMap = {
      'device-updated': 'google-home:device-updated',
    };
    
    const channel = eventMap[event] || `google-home:${event}`;
    ipcRenderer.on(channel, (_, data) => callback(data));
    return () => ipcRenderer.removeAllListeners(channel);
  },
});

console.log('✅ Preload: Real-time voice APIs exposed to renderer');
console.log('✅ Preload: Cartesia API exposed to renderer');
console.log('✅ Preload: Wake word API exposed to renderer');
console.log('✅ Preload: Ollama API exposed to renderer');
console.log('✅ Preload: Memory/Supabase API exposed to renderer');
console.log('✅ Preload: MCP API exposed to renderer');
console.log('✅ Preload: Vision API exposed to renderer');
console.log('✅ Preload: System Control API exposed to renderer');
console.log('✅ Preload: VAD API exposed to renderer');
console.log('✅ Preload: Config API exposed to renderer');
console.log('✅ Preload: Blender API exposed to renderer');
console.log('✅ Preload: Docker API exposed to renderer');
console.log('✅ Preload: Google Home API exposed to renderer');

