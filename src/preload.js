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

  // Wake word detection (forward to wakeWordAPI)
  sendAudioToWakeWord: async (audioBuffer) => {
    try {
      if (!window.wakeWordAPI) {
        console.warn('⚠️ wakeWordAPI not available - wake word detection disabled');
        return { success: false, error: 'wakeWordAPI not available' };
      }
      if (typeof window.wakeWordAPI.sendAudioToWakeWord !== 'function') {
        console.warn('⚠️ wakeWordAPI.sendAudioToWakeWord not available');
        return { success: false, error: 'sendAudioToWakeWord method not available' };
      }
      return await window.wakeWordAPI.sendAudioToWakeWord(audioBuffer);
    } catch (error) {
      console.error('❌ voiceAPI.sendAudioToWakeWord error:', error);
      return { success: false, error: error.message };
    }
  },

  checkWakeWordStatus: async () => {
    try {
      if (!window.wakeWordAPI) {
        console.warn('⚠️ wakeWordAPI not available - wake word detection disabled');
        return { success: false, error: 'wakeWordAPI not available' };
      }
      if (typeof window.wakeWordAPI.checkWakeWordStatus !== 'function') {
        console.warn('⚠️ wakeWordAPI.checkWakeWordStatus not available');
        return { success: false, error: 'checkWakeWordStatus method not available' };
      }
      return await window.wakeWordAPI.checkWakeWordStatus();
    } catch (error) {
      console.error('❌ voiceAPI.checkWakeWordStatus error:', error);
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
        
        callback(transformedData);
      });
      
      // Return unsubscribe function
      return () => {
        ipcRenderer.removeAllListeners(backendEvent);
      };
    } else if (event.startsWith('wake-word:')) {
      // Forward wake word events to wakeWordAPI
      return window.wakeWordAPI.on(event, callback);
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
    };

    const backendEvent = eventMap[event];
    if (backendEvent) {
      ipcRenderer.removeAllListeners(backendEvent);
    } else if (event.startsWith('wake-word:')) {
      window.wakeWordAPI.removeListener(event, callback);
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
  generateWakeWordGreeting: () => ipcRenderer.invoke('voice-bridge:generate-wake-word-greeting'),
  
  on: (event, callback) => {
    const channel = `voice-bridge:${event}`;
    ipcRenderer.on(channel, (_, data) => callback(data));
    return () => ipcRenderer.removeAllListeners(channel);
  },
});

console.log('✅ Preload: Real-time voice APIs exposed to renderer');

