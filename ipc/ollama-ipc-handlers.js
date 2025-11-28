import log from 'electron-log';

let ollamaService = null;
let mainWindow = null;
let handlersRegistered = false;

/**
 * Setup Ollama IPC handlers (Two-Phase Initialization)
 * Phase 1: Register handlers early (before service initializes)
 * Phase 2: Inject service and window after initialization
 */
export function setupOllamaIPC(ipcMain, { service, window }) {
  // Phase 2: Inject service and window
  if (service !== null && window !== null) {
    ollamaService = service;
    mainWindow = window;
    log.info('✅ Ollama IPC: Service and window injected (Phase 2)');
    
    // Setup event forwarding (Phase 2)
    setupEventForwarding();
    return;
  }

  // Phase 1: Register handlers early (before service initializes)
  if (handlersRegistered) {
    log.warn('⚠️ Ollama IPC: Handlers already registered, skipping Phase 1...');
    return;
  }

  log.info('🚀 Ollama IPC: Phase 1 - Registering handlers early...');
  handlersRegistered = true;
  ollamaService = service;
  mainWindow = window;

  // Model Information
  ipcMain.handle('ollama:model:info', async () => {
    if (!ollamaService) {
      return { error: 'Ollama service not initialized' };
    }
    try {
      return ollamaService.getModelInfo();
    } catch (error) {
      return { error: error.message };
    }
  });

  // Switch model by name
  ipcMain.handle('ollama:model:switch', async (event, modelName) => {
    if (!ollamaService) {
      return { error: 'Ollama service not initialized' };
    }
    try {
      return await ollamaService.switchModel(modelName);
    } catch (error) {
      return { error: error.message };
    }
  });

  // Switch model by type
  ipcMain.handle('ollama:model:switch-type', async (event, modelType) => {
    if (!ollamaService) {
      return { error: 'Ollama service not initialized' };
    }
    try {
      return await ollamaService.switchModelType(modelType);
    } catch (error) {
      return { error: error.message };
    }
  });

  // List available models
  ipcMain.handle('ollama:models:available', async () => {
    if (!ollamaService) {
      return { error: 'Ollama service not initialized' };
    }
    try {
      return await ollamaService.listModels();
    } catch (error) {
      return { error: error.message };
    }
  });

  // Chat with Ollama
  ipcMain.handle('ollama:chat', async (event, message, options) => {
    if (!ollamaService) {
      return { error: 'Ollama service not initialized' };
    }
    try {
      return await ollamaService.chat(message, options);
    } catch (error) {
      return { error: error.message };
    }
  });

  // Get conversation history
  ipcMain.handle('ollama:conversation:history', async (event, limit) => {
    if (!ollamaService) {
      return { error: 'Ollama service not initialized' };
    }
    try {
      return ollamaService.getConversationHistory(limit);
    } catch (error) {
      return { error: error.message };
    }
  });

  // Clear conversation history
  ipcMain.handle('ollama:conversation:clear', async () => {
    if (!ollamaService) {
      return { error: 'Ollama service not initialized' };
    }
    try {
      ollamaService.clearConversationHistory();
      return { success: true };
    } catch (error) {
      return { error: error.message };
    }
  });

  // Get performance metrics
  ipcMain.handle('ollama:metrics:get', async () => {
    if (!ollamaService) {
      return { error: 'Ollama service not initialized' };
    }
    try {
      return ollamaService.getMetrics();
    } catch (error) {
      return { error: error.message };
    }
  });

  // Health check
  ipcMain.handle('ollama:health:check', async () => {
    if (!ollamaService) {
      return { error: 'Ollama service not initialized' };
    }
    try {
      const healthy = await ollamaService.checkHealth();
      return { healthy, timestamp: new Date() };
    } catch (error) {
      return { error: error.message };
    }
  });

  // Parallel execution
  ipcMain.handle('ollama:execute:parallel', async (event, operations) => {
    if (!ollamaService) {
      return { error: 'Ollama service not initialized' };
    }
    try {
      if (ollamaService.agenticFramework && ollamaService.agenticFramework.executeParallel) {
        return await ollamaService.agenticFramework.executeParallel(operations);
      }
      return { error: 'Parallel execution not available' };
    } catch (error) {
      return { error: error.message };
    }
  });

  // Legacy handlers for backward compatibility
  ipcMain.handle('ollama:listModels', async () => {
    if (!ollamaService) {
      return { error: 'Ollama service not initialized' };
    }
    try {
      return await ollamaService.listModels();
    } catch (error) {
      return { error: error.message };
    }
  });

  ipcMain.handle('ollama:switchModel', async (event, model) => {
    if (!ollamaService) {
      return { error: 'Ollama service not initialized' };
    }
    try {
      return await ollamaService.switchModel(model);
    } catch (error) {
      return { error: error.message };
    }
  });

  ipcMain.handle('ollama:getHistory', async (event, limit) => {
    if (!ollamaService) {
      return { error: 'Ollama service not initialized' };
    }
    return ollamaService.getHistory(limit);
  });

  ipcMain.handle('ollama:clearHistory', async () => {
    if (!ollamaService) {
      return { error: 'Ollama service not initialized' };
    }
    ollamaService.clearHistory();
    return { success: true };
  });

  ipcMain.handle('ollama:getMetrics', async () => {
    if (!ollamaService) {
      return { error: 'Ollama service not initialized' };
    }
    return ollamaService.getMetrics();
  });

  log.info('✅ Ollama IPC handlers registered (Phase 1)');
}

/**
 * Setup event forwarding for Ollama service events
 */
function setupEventForwarding() {
  if (!ollamaService || !mainWindow) {
    return;
  }

  // Don't remove all listeners - might break other functionality
  // Instead, check if listeners already exist
  
  // Response events
  ollamaService.on('response', (data) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('ollama:response', data);
    }
  });

  // TTFB events
  ollamaService.on('ttfb', (data) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('ollama:ttfb', data);
    }
  });

  // Token events (streaming)
  ollamaService.on('token', (data) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('ollama:token', data);
    }
  });

  // Sentence events (for TTS)
  ollamaService.on('sentence', (data) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('ollama:sentence', data);
    }
  });

  // Complete events
  ollamaService.on('complete', (data) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('ollama:complete', data);
    }
  });

  // Model switched events
  ollamaService.on('model-switched', (data) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('ollama:model-switched', data);
    }
  });

  ollamaService.on('model:changed', (data) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('ollama:model:changed', data);
    }
  });

  // Ready event (emitted after initialization)
  ollamaService.on('ready', (data) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('ollama:ready', data);
    }
  });

  // Health check events
  ollamaService.on('health_check', (data) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('ollama:health_check', data);
    }
  });

  // Error events
  ollamaService.on('error', (error) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('ollama:error', { error: error.message || error });
    }
  });

  // Agentic framework events
  ollamaService.on('ollama:tool:call', (data) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('ollama:tool:call', data);
    }
  });

  ollamaService.on('ollama:agent:log', (data) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('ollama:agent:log', data);
    }
  });
}

/**
 * Inject actual service (Phase 2: After service initialization)
 * @deprecated Use setupOllamaIPC with service and window parameters instead
 */
export function injectOllamaService(service, window) {
  ollamaService = service;
  mainWindow = window;
  setupEventForwarding();
}

