/**
 * Cartesia IPC Handlers for Electron
 * Bridges renderer process with Cartesia WebSocket services
 * 
 * FEATURES:
 * - Bidirectional audio streaming
 * - WebSocket control (connect, disconnect, status)
 * - Audio data passthrough (binary)
 * - Event forwarding to renderer
 * - Error handling and recovery
 * 
 * @module CartesiaIPCHandlers
 * @version 1.0.0
 */

import { CartesiaBidirectionalClient } from '../services/cartesia/bidirectional-client.js';

// Note: This requires Electron. If not using Electron, remove ipcMain imports
// and replace with your own IPC mechanism or remove this file entirely.

// Global Cartesia client instance
let cartesiaClient = null;
let mainWindow = null;
let handlersRegistered = false; // Track if handlers are already registered

/**
 * Setup Cartesia IPC handlers (Phase 1)
 * Compatible with existing main.js pattern
 * 
 * @param {IpcMain} ipcMain - Electron IPC main module
 * @param {Object} options - Options object with service and window (both null in phase 1)
 */
export function setupCartesiaIPC(ipcMain, { service, window }) {
  // Call internal initialization with proper parameters
  initializeCartesiaIPC(ipcMain, window, service);
}

/**
 * Initialize Cartesia IPC handlers
 * TWO-PHASE INITIALIZATION:
 * 1. Phase 1: Called with (null, null) to register IPC handlers EARLY
 * 2. Phase 2: Called with (window, client) to inject actual client and setup events
 * 
 * This prevents "No handler registered" errors when renderer loads
 * 
 * @param {IpcMain} ipcMain - Electron IPC main module
 * @param {BrowserWindow} window - Main window instance (null in phase 1)
 * @param {CartesiaBidirectionalClient} existingClient - Existing Cartesia client (null in phase 1)
 */
function initializeCartesiaIPC(ipcMain, window, existingClient = null) {
  // Phase 2: Inject client and window
  if (window !== null && existingClient !== null) {
    console.log('🚀 Cartesia IPC: Phase 2 - Injecting client and window...');
    mainWindow = window;
    cartesiaClient = existingClient;
    
    // Setup event forwarding for existing client
    setupEventForwarding();
    console.log('✅ Cartesia IPC: Client injected and event forwarding active');
    return;
  }
  
  // Phase 1: Register handlers early (before services initialize)
  if (handlersRegistered) {
    console.warn('⚠️ Cartesia IPC: Handlers already registered, skipping...');
    return;
  }
  
  console.log('🚀 Cartesia IPC: Phase 1 - Registering handlers early...');
  handlersRegistered = true;
  
  // Handlers are registered below - they will return proper errors if client not ready yet
  
  // === CONNECTION MANAGEMENT ===
  
  /**
   * Initialize Cartesia client
   * CRITICAL FIX: If client already exists, just return status
   * Only create new client if one wasn't provided
   */
  ipcMain.handle('cartesia:initialize', async (event, config) => {
    try {
      console.log('🚀 Cartesia IPC: Initializing client...');
      
      // CRITICAL FIX: If client already exists and initialized, just return status
      if (cartesiaClient && cartesiaClient.isInitialized) {
        console.log('✅ Cartesia IPC: Client already initialized, returning status');
        return {
          success: true,
          status: cartesiaClient.getStatus(),
        };
      }
      
      // If client exists but not initialized, initialize it
      if (cartesiaClient && !cartesiaClient.isInitialized) {
        console.log('🔌 Cartesia IPC: Initializing existing client...');
        await cartesiaClient.initialize();
        
        console.log('✅ Cartesia IPC: Client initialized');
        return {
          success: true,
          status: cartesiaClient.getStatus(),
        };
      }
      
      // FALLBACK: Create new client if none provided (should not happen with fix)
      console.warn('⚠️ Cartesia IPC: Creating new client (fallback)');
      
      if (cartesiaClient) {
        console.warn('⚠️ Cartesia IPC: Client already exists, destroying old instance');
        await cartesiaClient.destroy();
      }
      
      // Create new client
      cartesiaClient = new CartesiaBidirectionalClient(config);
      
      // Setup event forwarding
      setupEventForwarding();
      
      // Initialize connections
      await cartesiaClient.initialize();
      
      console.log('✅ Cartesia IPC: Client initialized');
      
      return {
        success: true,
        status: cartesiaClient.getStatus(),
      };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Initialization failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  /**
   * Connect Cartesia client (alias for initialize)
   * CRITICAL FIX: This handler is called by preload.cjs voiceAPI.initialize()
   * It uses the same logic as cartesia:initialize
   */
  ipcMain.handle('cartesia:connect', async (event, config) => {
    try {
      console.log('🚀 Cartesia IPC: Connect called (delegating to initialize)...');
      
      // Use same logic as initialize handler
      if (cartesiaClient && cartesiaClient.isInitialized) {
        console.log('✅ Cartesia IPC: Client already initialized, returning status');
        return {
          success: true,
          status: cartesiaClient.getStatus(),
        };
      }
      
      if (cartesiaClient && !cartesiaClient.isInitialized) {
        console.log('🔌 Cartesia IPC: Initializing existing client...');
        await cartesiaClient.initialize();
        
        console.log('✅ Cartesia IPC: Client initialized');
        return {
          success: true,
          status: cartesiaClient.getStatus(),
        };
      }
      
      // If no client exists yet, return error (client should be injected in Phase 2)
      console.warn('⚠️ Cartesia IPC: No client available yet (will be injected in Phase 2)');
      return {
        success: false,
        error: 'Cartesia client not initialized yet. Please wait for service initialization.',
      };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Connect failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  /**
   * Disconnect Cartesia client
   */
  ipcMain.handle('cartesia:disconnect', async () => {
    try {
      if (!cartesiaClient) {
        return { success: true, message: 'No client to disconnect' };
      }
      
      console.info('🔌 Cartesia IPC: Disconnecting client...');
      
      await cartesiaClient.destroy();
      cartesiaClient = null;
      
      console.info('✅ Cartesia IPC: Client disconnected');
      
      return { success: true };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Disconnect failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  /**
   * Get connection status
   */
  ipcMain.handle('cartesia:status', async () => {
    try {
      if (!cartesiaClient) {
        return {
          success: true,
          status: {
            initialized: false,
            stt: { connected: false },
            tts: { connected: false },
          },
        };
      }
      
      return {
        success: true,
        status: cartesiaClient.getStatus(),
      };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Status check failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  /**
   * Get statistics
   */
  ipcMain.handle('cartesia:stats', async () => {
    try {
      if (!cartesiaClient) {
        return {
          success: true,
          stats: {},
        };
      }
      
      return {
        success: true,
        stats: cartesiaClient.getStats(),
      };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Stats retrieval failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  // === STT OPERATIONS ===
  
  /**
   * Start listening
   */
  ipcMain.handle('cartesia:stt:start', async () => {
    try {
      if (!cartesiaClient) {
        throw new Error('Client not initialized');
      }
      
      // CRITICAL FIX: MUST await async function!
      // Without await, returns Promise object (not cloneable via IPC)
      const result = await cartesiaClient.startListening();
      
      return { success: result };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Start listening failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  /**
   * Stop listening
   */
  ipcMain.handle('cartesia:stt:stop', async () => {
    try {
      if (!cartesiaClient) {
        throw new Error('Client not initialized');
      }
      
      // CRITICAL FIX: MUST await async function!
      // Without await, returns Promise object (not cloneable via IPC)
      const result = await cartesiaClient.stopListening();
      
      return { success: result };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Stop listening failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  /**
   * Send audio data to STT
   * Handles binary ArrayBuffer from renderer
   */
  ipcMain.handle('cartesia:stt:sendAudio', async (event, audioBuffer) => {
    try {
      if (!cartesiaClient) {
        throw new Error('Client not initialized');
      }
      
      // audioBuffer is ArrayBuffer from renderer
      const result = cartesiaClient.sendAudio(audioBuffer);
      
      return { success: result };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Send audio failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  /**
   * Send audio data to STT (alias for cartesia:stt:sendAudio)
   * Used by voiceAPI.sendAudio() in preload.cjs
   */
  ipcMain.handle('cartesia:send-audio', async (event, audioBuffer) => {
    try {
      if (!cartesiaClient) {
        throw new Error('Client not initialized');
      }
      
      // audioBuffer is ArrayBuffer from renderer
      const result = cartesiaClient.sendAudio(audioBuffer);
      
      return { success: result };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Send audio failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  /**
   * Finalize STT (flush buffer)
   */
  ipcMain.handle('cartesia:stt:finalize', async () => {
    try {
      if (!cartesiaClient) {
        throw new Error('Client not initialized');
      }
      
      const result = cartesiaClient.finalize();
      
      return { success: result };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Finalize failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  /**
   * Get transcript
   */
  ipcMain.handle('cartesia:stt:getTranscript', async () => {
    try {
      if (!cartesiaClient) {
        throw new Error('Client not initialized');
      }
      
      const transcript = cartesiaClient.getTranscript();
      
      return {
        success: true,
        transcript,
      };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Get transcript failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  /**
   * Clear transcript
   */
  ipcMain.handle('cartesia:stt:clearTranscript', async () => {
    try {
      if (!cartesiaClient) {
        throw new Error('Client not initialized');
      }
      
      cartesiaClient.clearTranscript();
      
      return { success: true };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Clear transcript failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  // === TTS OPERATIONS ===
  
  /**
   * Generate speech
   */
  ipcMain.handle('cartesia:tts:speak', async (event, text, options) => {
    try {
      if (!cartesiaClient) {
        throw new Error('Client not initialized');
      }
      
      const contextId = await cartesiaClient.speak(text, options);
      
      return {
        success: true,
        contextId,
      };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Speak failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  /**
   * Cancel speech
   */
  ipcMain.handle('cartesia:tts:cancel', async () => {
    try {
      if (!cartesiaClient) {
        throw new Error('Client not initialized');
      }
      
      const result = await cartesiaClient.cancelSpeech();
      
      return { success: result };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Cancel speech failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  console.log('✅ Cartesia IPC: Handlers registered (awaiting client injection)');
}

/**
 * Setup event forwarding from Cartesia client to renderer
 */
function setupEventForwarding() {
  if (!cartesiaClient || !mainWindow) {
    return;
  }
  
  // === Connection Events ===
  
  cartesiaClient.on('ready', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('cartesia:ready');
    }
  });
  
  cartesiaClient.on('disconnected', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('cartesia:disconnected');
    }
  });
  
  // === STT Events ===
  
  cartesiaClient.on('stt-connected', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('cartesia:stt:connected');
    }
  });
  
  cartesiaClient.on('stt-disconnected', (data) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('cartesia:stt:disconnected', data);
    }
  });
  
  cartesiaClient.on('transcript-interim', (transcript) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      // Send transcript with consistent format
      mainWindow.webContents.send('cartesia:stt:transcript-interim', {
        text: typeof transcript === 'string' ? transcript : transcript.text,
        timestamp: Date.now()
      });
    }
  });
  
  cartesiaClient.on('transcript-final', (transcript) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      // Send transcript with consistent format
      mainWindow.webContents.send('cartesia:stt:transcript-final', {
        text: typeof transcript === 'string' ? transcript : transcript.text,
        timestamp: Date.now()
      });
    }
  });
  
  cartesiaClient.on('stt-error', (error) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('cartesia:stt:error', {
        message: error.message,
        stack: error.stack,
      });
    }
  });
  
  // === TTS Events ===
  
  cartesiaClient.on('tts-connected', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('cartesia:tts:connected');
    }
  });
  
  cartesiaClient.on('tts-disconnected', (data) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('cartesia:tts:disconnected', data);
    }
  });
  
  cartesiaClient.on('tts-generating', (data) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('cartesia:tts:generating', data);
    }
  });
  
  cartesiaClient.on('tts-done', (data) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('cartesia:tts:done', data);
    }
  });
  
  cartesiaClient.on('tts-error', (error) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('cartesia:tts:error', {
        message: error.message,
        stack: error.stack,
      });
    }
  });
  
  /**
   * Audio chunk forwarding (binary data)
   * CRITICAL: Convert Float32Array to ArrayBuffer for IPC
   */
  cartesiaClient.on('audio-chunk', (data) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      // data.samples is Float32Array - convert to ArrayBuffer
      const arrayBuffer = data.samples.buffer.slice(
        data.samples.byteOffset,
        data.samples.byteOffset + data.samples.byteLength
      );
      
      mainWindow.webContents.send('cartesia:tts:audio-chunk', {
        audioBuffer: arrayBuffer,
        sampleRate: data.sampleRate,
        encoding: data.encoding,
        contextId: data.contextId,
      });
    }
  });
  
  // === Flow Events ===
  
  cartesiaClient.on('listening-started', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('cartesia:listening-started');
    }
  });
  
  cartesiaClient.on('listening-stopped', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('cartesia:listening-stopped');
    }
  });
  
  cartesiaClient.on('speech-canceled', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('cartesia:speech-canceled');
    }
  });
  
  cartesiaClient.on('interruption', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('cartesia:interruption');
    }
  });
  
  console.log('✅ Cartesia IPC: Event forwarding setup complete');
}

/**
 * Cleanup Cartesia IPC handlers
 */
export async function cleanupCartesiaIPC() {
  console.log('🧹 Cartesia IPC: Cleaning up...');
  
  if (cartesiaClient) {
    try {
      await cartesiaClient.destroy();
    } catch (error) {
      console.error('❌ Cartesia IPC: Error during cleanup:', error);
    }
    cartesiaClient = null;
  }
  
  mainWindow = null;
  
  console.log('✅ Cartesia IPC: Cleanup complete');
}

/**
 * Inject actual service (Phase 2)
 * Compatible with existing main.js pattern
 * 
 * @param {CartesiaBidirectionalClient} service - Cartesia bidirectional client
 * @param {BrowserWindow} window - Main window instance
 */
export function injectCartesiaService(service, window) {
  mainWindow = window;
  cartesiaClient = service;
  
  // Setup event forwarding for existing client
  setupEventForwarding();
  console.log('✅ Cartesia IPC: Client injected and event forwarding active');
}
export default {
  setupCartesiaIPC,
  injectCartesiaService,
  cleanupCartesiaIPC,
};

