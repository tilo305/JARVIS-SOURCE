let systemControlService = null;
let mainWindow = null;
let handlersRegistered = false;

/**
 * Setup System Control IPC handlers (Phase 1)
 * Uses two-phase initialization to prevent duplicate handler registration
 */
export function setupSystemControlIPC(ipcMain, { service, window }) {
  // Phase 2: Inject service and window
  if (service !== null && window !== null) {
    systemControlService = service;
    mainWindow = window;
    return;
  }
  
  // Phase 1: Register handlers early (before service initializes)
  if (handlersRegistered) {
    return; // Handlers already registered, skip
  }
  
  handlersRegistered = true;
  systemControlService = service;
  mainWindow = window;

  ipcMain.handle('system-control:execute', async (event, command, context) => {
    if (!systemControlService) {
      return { error: 'System Control service not initialized' };
    }
    try {
      return await systemControlService.executeCommand(command, context);
    } catch (error) {
      return { error: error.message };
    }
  });

  ipcMain.handle('system-control:isSystemCommand', async (event, command) => {
    if (!systemControlService) {
      return { error: 'System Control service not initialized' };
    }
    return systemControlService.isSystemCommand(command);
  });
}

/**
 * Inject actual service (Phase 2)
 */
export function injectSystemControlService(service, window) {
  systemControlService = service;
  mainWindow = window;
}

