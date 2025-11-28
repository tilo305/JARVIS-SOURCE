import { ipcMain } from 'electron';
import { wrapIPCHandler } from './ipc-utils.js';
import log from 'electron-log';

let mainWindow = null;
let vadState = {
  enabled: true,
  threshold: 0.01,
  silenceDuration: 3000
};
let handlersRegistered = false;

/**
 * Setup VAD IPC handlers
 * VAD is primarily handled in the frontend AudioWorklet,
 * but these handlers allow backend control and status queries
 * 
 * TWO-PHASE INITIALIZATION (same pattern as Porcupine/Cartesia):
 * 1. Phase 1: Called with null to register IPC handlers EARLY
 * 2. Phase 2: Called with window to update window reference
 */
export function setupVADHandlers(window) {
  // Phase 2: Update window reference
  if (window !== null) {
    mainWindow = window;
    log.info('✅ VAD IPC: Window reference updated');
    return;
  }

  // Phase 1: Register handlers early (before service initializes)
  if (handlersRegistered) {
    log.warn('⚠️ VAD IPC: Handlers already registered, skipping...');
    return;
  }

  log.info('🚀 VAD IPC: Phase 1 - Registering handlers early...');
  handlersRegistered = true;

  // Enable VAD
  ipcMain.handle('vad:enable', wrapIPCHandler(async () => {
    vadState.enabled = true;
    log.info('✅ VAD enabled via IPC');
    
    // Notify renderer to enable VAD
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('vad:enabled', { enabled: true });
      log.info('✅ VAD enabled event sent to renderer');
    }
    
    return {
      success: true,
      enabled: true,
      message: 'VAD enabled'
    };
  }));

  // Disable VAD
  ipcMain.handle('vad:disable', wrapIPCHandler(async () => {
    vadState.enabled = false;
    
    // Notify renderer to disable VAD
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('vad:disabled', { enabled: false });
    }
    
    return {
      success: true,
      enabled: false,
      message: 'VAD disabled'
    };
  }));

  // Get VAD status
  ipcMain.handle('vad:get-status', wrapIPCHandler(async () => {
    log.info(`📊 VAD Status: enabled=${vadState.enabled}, threshold=${vadState.threshold}, silenceDuration=${vadState.silenceDuration}ms`);
    return {
      success: true,
      status: {
        enabled: vadState.enabled,
        threshold: vadState.threshold,
        silenceDuration: vadState.silenceDuration
      }
    };
  }));

  // Set VAD threshold
  ipcMain.handle('vad:set-threshold', wrapIPCHandler(async (event, threshold) => {
    if (typeof threshold !== 'number' || threshold < 0 || threshold > 1) {
      return {
        success: false,
        error: 'Threshold must be a number between 0 and 1'
      };
    }

    vadState.threshold = threshold;
    
    // Notify renderer to update threshold
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('vad:threshold-changed', { threshold });
    }
    
    return {
      success: true,
      threshold,
      message: `VAD threshold set to ${threshold}`
    };
  }, [{ name: 'threshold', type: 'number' }]));

  // Set VAD silence duration
  ipcMain.handle('vad:set-silence-duration', wrapIPCHandler(async (event, duration) => {
    if (typeof duration !== 'number' || duration < 0) {
      return {
        success: false,
        error: 'Duration must be a positive number (milliseconds)'
      };
    }

    vadState.silenceDuration = duration;
    
    // Notify renderer to update duration
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('vad:silence-duration-changed', { duration });
    }
    
    return {
      success: true,
      duration,
      message: `VAD silence duration set to ${duration}ms`
    };
  }, [{ name: 'duration', type: 'number' }]));

  log.info('✅ VAD IPC handlers registered');
}
