import { ipcMain } from 'electron';
import { wrapIPCHandler, safeAudioBufferToArrayBuffer, validateAudioBuffer } from './ipc-utils.js';
import log from 'electron-log';

let porcupineService = null;
let mainWindow = null;
let handlersRegistered = false;

/**
 * Setup Porcupine IPC handlers
 * TWO-PHASE INITIALIZATION (same pattern as Cartesia/Voice Bridge):
 * 1. Phase 1: Called with (ipcMain, { service: null, window: null }) to register IPC handlers EARLY
 * 2. Phase 2: Called with (ipcMain, { service, window }) to inject actual service and setup events
 * 
 * This prevents "No handler registered" errors when renderer loads
 * 
 * @param {IpcMain} ipcMain - Electron IPC main module
 * @param {Object} options - Options object with service and window
 * @param {PorcupineWakeWordService} options.service - Porcupine service (null in phase 1)
 * @param {BrowserWindow} options.window - Main window for events (null in phase 1)
 */
export function setupPorcupineHandlers(ipcMain, { service, window }) {
  // Phase 2: Inject service and window
  if (service !== null && window !== null) {
    log.info('🚀 Porcupine IPC: Phase 2 - Injecting service and window...');
    porcupineService = service;
    mainWindow = window;
    
    // Setup event forwarding
    setupPorcupineEventForwarding(mainWindow, porcupineService);
    
    log.info('✅ Porcupine IPC: Service injected');
    return;
  }

  // Phase 1: Register handlers early (before service initializes)
  if (handlersRegistered) {
    log.warn('⚠️ Porcupine IPC: Handlers already registered, skipping...');
    return;
  }

  log.info('🚀 Porcupine IPC: Phase 1 - Registering handlers early...');
  handlersRegistered = true;

  ipcMain.handle('porcupine:initialize', wrapIPCHandler(async () => {
    if (!porcupineService) {
      log.warn('[Porcupine IPC] Attempted to initialize before service initialized.');
      return { success: false, error: 'Porcupine service not initialized' };
    }
    await porcupineService.initialize();
    return { success: true };
  }));

  ipcMain.handle('porcupine:start', wrapIPCHandler(async () => {
    if (!porcupineService) {
      log.warn('[Porcupine IPC] Attempted to start before service initialized.');
      return { success: false, error: 'Porcupine service not initialized' };
    }
    await porcupineService.start();
    return { success: true };
  }));

  ipcMain.handle('porcupine:stop', wrapIPCHandler(async () => {
    if (!porcupineService) {
      log.warn('[Porcupine IPC] Attempted to stop before service initialized.');
      return { success: false, error: 'Porcupine service not initialized' };
    }
    await porcupineService.stop();
    return { success: true };
  }));

  ipcMain.handle('porcupine:process-audio', wrapIPCHandler(async (event, audioBuffer) => {
    if (!porcupineService) {
      log.warn('[Porcupine IPC] Attempted to process audio before service initialized.');
      return { success: false, error: 'Porcupine service not initialized' };
    }
    if (!audioBuffer) {
      return { success: false, error: 'Audio buffer is required' };
    }

    // Validate buffer integrity (prevents scratchy audio from corrupted buffers)
    const validation = validateAudioBuffer(audioBuffer);
    if (!validation.valid) {
      log.error('[Porcupine IPC] Invalid audio buffer:', validation.error);
      return { success: false, error: `Invalid audio buffer: ${validation.error}` };
    }

    // CRITICAL: Create safe buffer copy to prevent ArrayBuffer transfer corruption
    // See: sCraTcHy.md - Fix 2: Safe ArrayBuffer Transfer
    // This prevents scratchy audio caused by shared buffer neutering
    let safeBuffer;
    try {
      safeBuffer = safeAudioBufferToArrayBuffer(audioBuffer, { createCopy: true });
    } catch (bufferError) {
      log.error('[Porcupine IPC] Buffer conversion error:', bufferError);
      return { success: false, error: `Buffer conversion failed: ${bufferError.message}` };
    }
    
    // Convert ArrayBuffer to Int16Array for Porcupine (requires Int16 PCM @ 16kHz)
    // safeBuffer is now an independent copy, safe to use
    let processedBuffer;
    if (safeBuffer instanceof ArrayBuffer) {
      processedBuffer = new Int16Array(safeBuffer);
    } else if (safeBuffer instanceof Int16Array) {
      // Already Int16Array, but create copy to ensure independence
      processedBuffer = new Int16Array(safeBuffer);
    } else if (Array.isArray(safeBuffer)) {
      processedBuffer = new Int16Array(safeBuffer);
    } else if (Buffer && Buffer.isBuffer(safeBuffer)) {
      processedBuffer = new Int16Array(safeBuffer.buffer, safeBuffer.byteOffset, safeBuffer.length / 2);
    } else {
      return { success: false, error: `Unsupported buffer format after conversion: ${typeof safeBuffer}` };
    }
    
    // Process audio for wake word detection
    await porcupineService.processAudio(processedBuffer);
    return { success: true };
  }, [{ name: 'audioBuffer', type: 'object' }]));

  ipcMain.handle('porcupine:get-status', wrapIPCHandler(async () => {
    if (!porcupineService) {
      return { 
        success: false,
        isInitialized: false,
        initialized: false,
        error: 'Porcupine service not initialized'
      };
    }
    const status = porcupineService.getStatus();
    return {
      success: true,
      isInitialized: status.initialized, // Map initialized to isInitialized for compatibility
      initialized: status.initialized,   // Keep both for backward compatibility
      ...status
    };
  }));

  // Alias for compatibility - porcupine:status -> porcupine:get-status
  ipcMain.handle('porcupine:status', wrapIPCHandler(async () => {
    if (!porcupineService) {
      return { 
        success: false,
        isInitialized: false,
        initialized: false,
        error: 'Porcupine service not initialized'
      };
    }
    const status = porcupineService.getStatus();
    return {
      success: true,
      isInitialized: status.initialized,
      initialized: status.initialized,
      ...status
    };
  }));

  log.info('✅ Porcupine IPC handlers registered');
}

/**
 * Setup event forwarding from Porcupine service to renderer
 * @param {BrowserWindow} window - Main window
 * @param {PorcupineWakeWordService} service - Porcupine service
 */
function setupPorcupineEventForwarding(window, service) {
  if (!window || !service) return;

  service.removeAllListeners?.();
  
  // Wake word detection events
  service.on?.('wake-word:detected', (data) => {
    if (!window.isDestroyed()) {
      window.webContents.send('porcupine:wake-word-detected', data);
    }
  });
  
  service.on?.('wake-word:activated', (data) => {
    if (!window.isDestroyed()) {
      window.webContents.send('porcupine:wake-word-activated', data);
    }
  });
  
  // Initialization events
  service.on?.('wake-word:initialized', (data) => {
    if (!window.isDestroyed()) {
      window.webContents.send('porcupine:initialized', data);
    }
  });
  
  // Also listen for 'initialized' for backward compatibility
  service.on?.('initialized', (data) => {
    if (!window.isDestroyed()) {
      window.webContents.send('porcupine:initialized', data);
    }
  });
  
  // Error events
  service.on?.('error', (error) => {
    if (!window.isDestroyed()) {
      window.webContents.send('porcupine:error', {
        message: error.message || error,
        error: error
      });
    }
  });

  log.info('✅ Porcupine event forwarding configured');
}

export function injectPorcupineService(service, window) {
  // Use Phase 2 of setupPorcupineHandlers
  setupPorcupineHandlers(ipcMain, { service, window });
}

// Alias for compatibility
export const setupPorcupineIPCHandlers = setupPorcupineHandlers;