import { ipcMain } from 'electron';
import { wrapIPCHandler } from './ipc-utils.js';
import log from 'electron-log';

let blenderService = null;
let mainWindow = null;
let handlersRegistered = false;

/**
 * Setup Blender IPC handlers
 * TWO-PHASE INITIALIZATION:
 * 1. Phase 1: Called with (null, null) to register IPC handlers EARLY
 * 2. Phase 2: Called with (service, window) to inject actual service
 * 
 * This prevents "No handler registered" errors when renderer loads
 * 
 * @param {BlenderService} service - Blender service (null in phase 1)
 * @param {BrowserWindow} window - Main window for events (null in phase 1)
 */
export function setupBlenderHandlers(service, window) {
  // Phase 2: Inject service and window
  if (service !== null && window !== null) {
    log.info('🚀 Blender IPC: Phase 2 - Injecting service and window...');
    blenderService = service;
    mainWindow = window;
    log.info('✅ Blender IPC: Service injected');
    return;
  }

  // Phase 1: Register handlers early (before service initializes)
  if (handlersRegistered) {
    log.warn('⚠️ Blender IPC: Handlers already registered, skipping...');
    return;
  }

  log.info('🚀 Blender IPC: Phase 1 - Registering handlers early...');
  handlersRegistered = true;

  ipcMain.handle('blender:check-available', wrapIPCHandler(async () => {
    try {
      if (!blenderService) {
        const { BlenderService } = await import('../integrations/blender-service.js');
        blenderService = new BlenderService();
      }
      const result = await blenderService.checkBlenderAvailable();
      return {
        success: true,
        ...result
      };
    } catch (error) {
      log.error('[Blender IPC] Error checking availability:', error);
      return { 
        success: false, 
        error: error.message,
        available: false
      };
    }
  }));

  ipcMain.handle('blender:process-hologram', wrapIPCHandler(async (event, inputPath, outputPath) => {
    try {
      if (!blenderService) {
        const { BlenderService } = await import('../integrations/blender-service.js');
        blenderService = new BlenderService();
      }
      const result = await blenderService.processHologram(inputPath, outputPath);
      return { 
        success: true,
        result
      };
    } catch (error) {
      log.error('[Blender IPC] Error processing hologram:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  }, [
    { name: 'inputPath', type: 'string' },
    { name: 'outputPath', type: 'string' }
  ]));

  ipcMain.handle('blender:get-status', wrapIPCHandler(async () => {
    try {
      if (!blenderService) {
        const { BlenderService } = await import('../integrations/blender-service.js');
        blenderService = new BlenderService();
      }
      const status = blenderService.getStatus();
      return {
        success: true,
        ...status
      };
    } catch (error) {
      log.error('[Blender IPC] Error getting status:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  }));

  ipcMain.handle('blender:cancel', wrapIPCHandler(async () => {
    try {
      if (!blenderService) {
        const { BlenderService } = await import('../integrations/blender-service.js');
        blenderService = new BlenderService();
      }
      if (blenderService) {
        await blenderService.cancel();
      }
      return { 
        success: true 
      };
    } catch (error) {
      log.error('[Blender IPC] Error canceling:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  }));

  log.info('✅ Blender IPC handlers registered');
}

export function injectBlenderService(service, window) {
  blenderService = service;
  mainWindow = window;
  if (blenderService && mainWindow) {
    blenderService.removeAllListeners?.();
  }
}
