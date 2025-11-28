import { ipcMain } from 'electron';
import { wrapIPCHandler } from './ipc-utils.js';
import log from 'electron-log';

let visionService = null;
let mainWindow = null;
let handlersRegistered = false;

/**
 * Setup Vision IPC handlers
 * TWO-PHASE INITIALIZATION:
 * 1. Phase 1: Called with (null, null) to register IPC handlers EARLY
 * 2. Phase 2: Called with (service, window) to inject actual service
 * 
 * This prevents "No handler registered" errors when renderer loads
 * 
 * @param {VisionService} service - Vision service (null in phase 1)
 * @param {BrowserWindow} window - Main window for events (null in phase 1)
 */
export function setupVisionHandlers(service, window) {
  // Phase 2: Inject service and window
  if (service !== null && window !== null) {
    log.info('🚀 Vision IPC: Phase 2 - Injecting service and window...');
    visionService = service;
    mainWindow = window;
    log.info('✅ Vision IPC: Service injected');
    return;
  }

  // Phase 1: Register handlers early (before service initializes)
  if (handlersRegistered) {
    log.warn('⚠️ Vision IPC: Handlers already registered, skipping...');
    return;
  }

  log.info('🚀 Vision IPC: Phase 1 - Registering handlers early...');
  handlersRegistered = true;

  ipcMain.handle('vision:analyze-image', wrapIPCHandler(async (event, imagePath, prompt, options = {}) => {
    try {
      if (!visionService) {
        return { success: false, error: 'Vision service not initialized' };
      }
      return await visionService.analyzeImage(imagePath, prompt, options);
    } catch (error) {
      log.error('[Vision IPC] Error analyzing image:', error);
      return { success: false, error: error.message };
    }
  }, [
    { name: 'imagePath', type: 'string' },
    { name: 'prompt', type: 'string', optional: true },
    { name: 'options', type: 'object', optional: true }
  ]));

  ipcMain.handle('vision:analyze-base64', wrapIPCHandler(async (event, base64Image, prompt) => {
    try {
      if (!visionService) {
        return { success: false, error: 'Vision service not initialized' };
      }
      return await visionService.analyzeBase64Image(base64Image, prompt);
    } catch (error) {
      log.error('[Vision IPC] Error analyzing base64 image:', error);
      return { success: false, error: error.message };
    }
  }, [
    { name: 'base64Image', type: 'string' },
    { name: 'prompt', type: 'string', optional: true }
  ]));

  ipcMain.handle('vision:capture-screen', wrapIPCHandler(async () => {
    try {
      const { ScreenCaptureService } = await import('../services/hardware/screen-capture-service.js');
      const screenCapture = new ScreenCaptureService();
      return await screenCapture.captureScreen();
    } catch (error) {
      log.error('[Vision IPC] Error capturing screen:', error);
      return { success: false, error: error.message };
    }
  }));

  ipcMain.handle('vision:capture-active-window', wrapIPCHandler(async () => {
    try {
      const { ScreenCaptureService } = await import('../services/hardware/screen-capture-service.js');
      const screenCapture = new ScreenCaptureService();
      return await screenCapture.captureActiveWindow();
    } catch (error) {
      log.error('[Vision IPC] Error capturing active window:', error);
      return { success: false, error: error.message };
    }
  }));

  ipcMain.handle('vision:list-models', wrapIPCHandler(async () => {
    try {
      if (!visionService) {
        return { success: false, error: 'Vision service not initialized' };
      }
      return visionService.listAvailableModels();
    } catch (error) {
      log.error('[Vision IPC] Error listing models:', error);
      return { success: false, error: error.message };
    }
  }));

  ipcMain.handle('vision:switch-model', wrapIPCHandler(async (event, model) => {
    try {
      if (!visionService) {
        return { success: false, error: 'Vision service not initialized' };
      }
      await visionService.switchModel(model);
      return { success: true };
    } catch (error) {
      log.error('[Vision IPC] Error switching model:', error);
      return { success: false, error: error.message };
    }
  }, [{ name: 'model', type: 'string' }]));

  log.info('✅ Vision IPC handlers registered');
}

export function injectVisionService(service, window) {
  visionService = service;
  mainWindow = window;
}
