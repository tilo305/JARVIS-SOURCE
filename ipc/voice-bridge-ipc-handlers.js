import log from 'electron-log';

let voiceBridgeService = null;
let mainWindow = null;
let handlersRegistered = false;

/**
 * Setup Voice Bridge IPC handlers (Two-Phase Initialization)
 * Phase 1: Register handlers early (before service initializes)
 * Phase 2: Inject service and window after initialization
 */
export function setupVoiceBridgeIPC(ipcMain, { service, window }) {
  // Phase 2: Inject service and window
  if (service !== null && window !== null) {
    voiceBridgeService = service;
    mainWindow = window;
    log.info('✅ Voice Bridge IPC: Service and window injected (Phase 2)');
    return;
  }

  // Phase 1: Register handlers early (before service initializes)
  if (handlersRegistered) {
    log.warn('⚠️ Voice Bridge IPC: Handlers already registered, skipping Phase 1...');
    return;
  }

  log.info('🚀 Voice Bridge IPC: Phase 1 - Registering handlers early...');
  handlersRegistered = true;

  ipcMain.handle('voice-bridge:initialize', async () => {
    if (!voiceBridgeService) {
      return { error: 'Voice Bridge service not initialized' };
    }
    try {
      await voiceBridgeService.initialize();
      return { success: true };
    } catch (error) {
      return { error: error.message };
    }
  });

  ipcMain.handle('voice-bridge:start-listening', async () => {
    if (!voiceBridgeService) {
      return { error: 'Voice Bridge service not initialized' };
    }
    try {
      await voiceBridgeService.startListening();
      return { success: true };
    } catch (error) {
      return { error: error.message };
    }
  });

  ipcMain.handle('voice-bridge:stop-listening', async () => {
    if (!voiceBridgeService) {
      return { error: 'Voice Bridge service not initialized' };
    }
    try {
      await voiceBridgeService.stopListening();
      return { success: true };
    } catch (error) {
      return { error: error.message };
    }
  });

  ipcMain.handle('voice-bridge:process-text', async (event, text) => {
    if (!voiceBridgeService) {
      return { error: 'Voice Bridge service not initialized' };
    }
    try {
      return await voiceBridgeService.processText(text);
    } catch (error) {
      return { error: error.message };
    }
  });

  ipcMain.handle('voice-bridge:interrupt', async () => {
    if (!voiceBridgeService) {
      return { error: 'Voice Bridge service not initialized' };
    }
    await voiceBridgeService.interrupt();
    return { success: true };
  });

  ipcMain.handle('voice-bridge:generate-wake-word-greeting', async () => {
    if (!voiceBridgeService) {
      return { error: 'Voice Bridge service not initialized' };
    }
    try {
      const result = await voiceBridgeService.generateAndSpeakWakeWordGreeting();
      return { success: true, greeting: result?.greeting };
    } catch (error) {
      return { error: error.message };
    }
  });

  // Alias for backward compatibility
  ipcMain.handle('voice-bridge:wake-word-greeting', async () => {
    if (!voiceBridgeService) {
      return { error: 'Voice Bridge service not initialized' };
    }
    try {
      const result = await voiceBridgeService.generateAndSpeakWakeWordGreeting();
      return { success: true, greeting: result?.greeting };
    } catch (error) {
      return { error: error.message };
    }
  });

  ipcMain.handle('voice-bridge:get-status', async () => {
    if (!voiceBridgeService) {
      return { error: 'Voice Bridge service not initialized' };
    }
    try {
      return { success: true, status: voiceBridgeService.getStatus() };
    } catch (error) {
      return { error: error.message };
    }
  });

  log.info('✅ Voice Bridge IPC handlers registered (Phase 1)');
}

/**
 * Inject actual service (Phase 2)
 */
export function injectVoiceBridgeService(service, window) {
  voiceBridgeService = service;
  mainWindow = window;

  if (voiceBridgeService) {
    voiceBridgeService.removeAllListeners();
    
    voiceBridgeService.on('transcript', (data) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('voice-bridge:transcript', data);
      }
    });

    voiceBridgeService.on('response', (data) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('voice-bridge:response', data);
      }
    });

    voiceBridgeService.on('error', (error) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('voice-bridge:error', error);
      }
    });

    // Ollama-specific events for debuggers
    voiceBridgeService.on('ollama-response', (data) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('voice-bridge:ollama-response', data);
      }
    });

    voiceBridgeService.on('ollama-token', (data) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('voice-bridge:ollama-token', data);
      }
    });

    voiceBridgeService.on('ollama-sentence', (data) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('voice-bridge:ollama-sentence', data);
      }
    });
  }
}

