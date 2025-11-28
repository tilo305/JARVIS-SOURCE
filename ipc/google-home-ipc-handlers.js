import { ipcMain } from 'electron';
import { wrapIPCHandler } from './ipc-utils.js';
import log from 'electron-log';

let googleHomeService = null;
let mainWindow = null;
let handlersRegistered = false;

/**
 * Setup Google Home IPC handlers
 * TWO-PHASE INITIALIZATION:
 * 1. Phase 1: Called with (null, null) to register IPC handlers EARLY
 * 2. Phase 2: Called with (service, window) to inject actual service
 * 
 * This prevents "No handler registered" errors when renderer loads
 * 
 * @param {GoogleHomeService} service - Google Home service (null in phase 1)
 * @param {BrowserWindow} window - Main window for events (null in phase 1)
 */
export function setupGoogleHomeHandlers(service, window) {
  // Phase 2: Inject service and window
  if (service !== null && window !== null) {
    log.info('🚀 Google Home IPC: Phase 2 - Injecting service and window...');
    googleHomeService = service;
    mainWindow = window;
    setupEventForwarding();
    log.info('✅ Google Home IPC: Service injected');
    return;
  }

  // Phase 1: Register handlers early (before service initializes)
  if (handlersRegistered) {
    log.warn('⚠️ Google Home IPC: Handlers already registered, skipping...');
    return;
  }

  log.info('🚀 Google Home IPC: Phase 1 - Registering handlers early...');
  handlersRegistered = true;

  ipcMain.handle('google-home:initialize', wrapIPCHandler(async () => {
    try {
      if (!googleHomeService) {
        log.warn('[Google Home IPC] Attempted to initialize before service initialized.');
        return { success: false, error: 'Google Home service not initialized' };
      }
      await googleHomeService.initialize();
      return { success: true };
    } catch (error) {
      log.error('[Google Home IPC] Error initializing:', error);
      return { success: false, error: error.message };
    }
  }));

  ipcMain.handle('google-home:get-auth-url', wrapIPCHandler(async () => {
    try {
      if (!googleHomeService) {
        return { success: false, error: 'Google Home service not initialized' };
      }
      const url = await googleHomeService.getAuthUrl();
      return { success: true, url };
    } catch (error) {
      log.error('[Google Home IPC] Error getting auth URL:', error);
      return { success: false, error: error.message };
    }
  }));

  ipcMain.handle('google-home:handle-auth-callback', wrapIPCHandler(async (event, code) => {
    try {
      if (!googleHomeService) {
        return { success: false, error: 'Google Home service not initialized' };
      }
      return await googleHomeService.handleAuthCallback(code);
    } catch (error) {
      log.error('[Google Home IPC] Error handling auth callback:', error);
      return { success: false, error: error.message };
    }
  }, [{ name: 'code', type: 'string' }]));

  ipcMain.handle('google-home:list-devices', wrapIPCHandler(async () => {
    try {
      if (!googleHomeService) {
        return { success: false, error: 'Google Home service not initialized' };
      }
      return await googleHomeService.listDevices();
    } catch (error) {
      log.error('[Google Home IPC] Error listing devices:', error);
      return { success: false, error: error.message };
    }
  }));

  ipcMain.handle('google-home:execute-command', wrapIPCHandler(async (event, command, context = {}) => {
    try {
      if (!googleHomeService) {
        return { success: false, error: 'Google Home service not initialized' };
      }
      return await googleHomeService.executeCommand(command, context);
    } catch (error) {
      log.error('[Google Home IPC] Error executing command:', error);
      return { success: false, error: error.message };
    }
  }, [
    { name: 'command', type: 'string' },
    { name: 'context', type: 'object', optional: true }
  ]));

  log.info('✅ Google Home IPC handlers registered');
}

/**
 * Setup event forwarding from service to renderer
 */
function setupEventForwarding() {
  if (!googleHomeService || !mainWindow) return;

  googleHomeService.removeAllListeners?.();
  googleHomeService.on?.('device-updated', (data) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('google-home:device-updated', data);
    }
  });
}

export function injectGoogleHomeService(service, window) {
  googleHomeService = service;
  mainWindow = window;
  if (googleHomeService && mainWindow) {
    googleHomeService.removeAllListeners?.();
    googleHomeService.on?.('device-updated', (data) => {
      mainWindow.webContents.send('google-home:device-updated', data);
    });
  }
}
