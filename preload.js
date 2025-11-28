/**
 * Electron Preload Script (ESM Version)
 * 
 * ⚠️ DEPRECATED: This file is not currently used by the application.
 * The application uses preload.cjs which loads src/preload.cjs
 * 
 * This file is kept for reference/compatibility purposes.
 * For the actual preload implementation, see: src/preload.cjs
 * 
 * @deprecated Use preload.cjs instead
 * @see src/preload.cjs for the active preload implementation
 */

import { contextBridge, ipcRenderer } from 'electron';

console.warn('⚠️ preload.js (ESM) is deprecated. The app uses preload.cjs instead.');
console.warn('⚠️ See src/preload.cjs for the active implementation.');

// Legacy electronAPI for backward compatibility only
// This maintains the old structure in case any code still references it
contextBridge.exposeInMainWorld('electronAPI', {
  // System APIs
  system: {
    getPlatform: () => ipcRenderer.invoke('system:get-platform'),
    getVersion: () => ipcRenderer.invoke('system:get-version')
  },

  // Ollama APIs
  ollama: {
    chat: (message, options) => ipcRenderer.invoke('ollama:chat', { message, options }),
    getModels: () => ipcRenderer.invoke('ollama:models:available'),
    getHistory: () => ipcRenderer.invoke('ollama:conversation:history')
  },

  // Cartesia APIs
  cartesia: {
    startListening: () => ipcRenderer.invoke('cartesia:stt:start'),
    stopListening: () => ipcRenderer.invoke('cartesia:stt:stop'),
    sendAudio: (audioBuffer) => ipcRenderer.invoke('cartesia:stt:sendAudio', audioBuffer),
    speak: (text) => ipcRenderer.invoke('cartesia:tts:speak', text),
    cancelSpeech: () => ipcRenderer.invoke('cartesia:tts:cancel')
  },

  // Voice Bridge APIs
  voiceBridge: {
    initialize: () => ipcRenderer.invoke('voice-bridge:initialize'),
    startListening: () => ipcRenderer.invoke('voice-bridge:start-listening'),
    stopListening: () => ipcRenderer.invoke('voice-bridge:stop-listening'),
    processText: (text) => ipcRenderer.invoke('voice-bridge:process-text', text),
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
    executeCommand: (command, context) => ipcRenderer.invoke('google-home:execute-command', command, context),
    getDevices: (filter) => ipcRenderer.invoke('google-home:list-devices', filter),
    getAuthStatus: () => ipcRenderer.invoke('google-home:get-auth-url')
  },

  // Vision APIs
  vision: {
    initialize: () => Promise.resolve({ success: true }),
    analyzeImage: (imagePath, prompt, options) => ipcRenderer.invoke('vision:analyze-image', imagePath, prompt, options),
    analyzeBase64: (base64Image, prompt, options) => ipcRenderer.invoke('vision:analyze-base64', base64Image, prompt, options)
  },

  // Screen Capture APIs
  screen: {
    capture: (options) => ipcRenderer.invoke('vision:capture-screen', options),
    captureWindow: (options) => ipcRenderer.invoke('vision:capture-active-window', options)
  },

  // Porcupine Wake Word APIs
  porcupine: {
    processAudio: (audioBuffer) => ipcRenderer.invoke('porcupine:process-audio', audioBuffer),
    getStatus: () => ipcRenderer.invoke('porcupine:get-status')
  },

  // Settings APIs
  settingsAPI: {
    get: (key) => ipcRenderer.invoke('settings:get', key),
    set: (key, value) => ipcRenderer.invoke('settings:set', key, value),
    delete: (key) => ipcRenderer.invoke('settings:delete', key),
    clear: () => ipcRenderer.invoke('settings:clear'),
    initialize: () => ipcRenderer.invoke('settings:initialize')
  },

  // Event listeners (legacy format)
  on: (channel, callback) => {
    const validChannels = [
      'cartesia:status',
      'cartesia:stt:transcript-interim',
      'cartesia:stt:transcript-final',
      'cartesia:tts:audio-chunk',
      'ollama:response',
      'voice-bridge:lifecycle',
      'voice-bridge:transcript',
      'voice-bridge:response',
      'memory:message',
      'google-home:device-updated',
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

console.log('⚠️ Deprecated preload.js loaded - For full API access, the app uses preload.cjs');
