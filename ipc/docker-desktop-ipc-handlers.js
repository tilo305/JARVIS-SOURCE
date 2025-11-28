import { ipcMain } from 'electron';
import { wrapIPCHandler } from './ipc-utils.js';
import log from 'electron-log';

let dockerDesktopService = null;
let mainWindow = null;
let handlersRegistered = false;

/**
 * Setup Docker Desktop IPC handlers
 * TWO-PHASE INITIALIZATION:
 * 1. Phase 1: Called with (null, null) to register IPC handlers EARLY
 * 2. Phase 2: Called with (service, window) to inject actual service
 * 
 * This prevents "No handler registered" errors when renderer loads
 * 
 * @param {DockerDesktopService} service - Docker Desktop service (null in phase 1)
 * @param {BrowserWindow} window - Main window for events (null in phase 1)
 */
export function setupDockerDesktopHandlers(service, window) {
  // Phase 2: Inject service and window
  if (service !== null && window !== null) {
    log.info('🚀 Docker Desktop IPC: Phase 2 - Injecting service and window...');
    dockerDesktopService = service;
    mainWindow = window;
    log.info('✅ Docker Desktop IPC: Service injected');
    return;
  }

  // Phase 1: Register handlers early (before service initializes)
  if (handlersRegistered) {
    log.warn('⚠️ Docker Desktop IPC: Handlers already registered, skipping...');
    return;
  }

  log.info('🚀 Docker Desktop IPC: Phase 1 - Registering handlers early...');
  handlersRegistered = true;

  ipcMain.handle('docker-desktop:check-available', wrapIPCHandler(async () => {
    try {
      if (!dockerDesktopService) {
        // Create service on demand
        const { DockerDesktopService } = await import('../integrations/docker-desktop-service.js');
        dockerDesktopService = new DockerDesktopService();
      }
      return await dockerDesktopService.checkAvailable();
    } catch (error) {
      log.error('[Docker Desktop IPC] Error checking availability:', error);
      return { 
        success: false, 
        error: error.message,
        available: false
      };
    }
  }));

  ipcMain.handle('docker-desktop:list-containers', wrapIPCHandler(async () => {
    try {
      if (!dockerDesktopService) {
        const { DockerDesktopService } = await import('../integrations/docker-desktop-service.js');
        dockerDesktopService = new DockerDesktopService();
      }
      return await dockerDesktopService.listContainers();
    } catch (error) {
      log.error('[Docker Desktop IPC] Error listing containers:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  }));

  ipcMain.handle('docker-desktop:create-mcp-server', wrapIPCHandler(async (event, config) => {
    try {
      if (!dockerDesktopService) {
        const { DockerDesktopService } = await import('../integrations/docker-desktop-service.js');
        dockerDesktopService = new DockerDesktopService();
      }
      return await dockerDesktopService.createMCPServer(config);
    } catch (error) {
      log.error('[Docker Desktop IPC] Error creating MCP server:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  }, [{ name: 'config', type: 'object' }]));

  log.info('✅ Docker Desktop IPC handlers registered');
}

export function injectDockerDesktopService(service, window) {
  dockerDesktopService = service;
  mainWindow = window;
  if (dockerDesktopService && mainWindow) {
    dockerDesktopService.removeAllListeners?.();
  }
}

