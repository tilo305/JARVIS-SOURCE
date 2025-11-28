import { ipcMain, BrowserWindow } from 'electron';
import { wrapIPCHandler } from './ipc-utils.js';
import log from 'electron-log';

let mainWindow = null;
let handlersRegistered = false;

/**
 * Setup System IPC handlers
 * TWO-PHASE INITIALIZATION:
 * 1. Phase 1: Called with null to register IPC handlers EARLY
 * 2. Phase 2: Called with window to update window reference
 * 
 * This prevents "No handler registered" errors when renderer loads
 * 
 * @param {BrowserWindow} window - Main window (null in phase 1)
 */
export function setupSystemHandlers(window) {
  // Phase 2: Update window reference
  if (window !== null) {
    mainWindow = window;
    log.info('✅ System IPC: Window reference updated');
    
    // Setup window state change listeners
    setupWindowStateListeners();
    return;
  }

  // Phase 1: Register handlers early (before window loads)
  if (handlersRegistered) {
    log.warn('⚠️ System IPC: Handlers already registered, skipping...');
    return;
  }

  log.info('🚀 System IPC: Phase 1 - Registering handlers early...');
  handlersRegistered = true;

  // Window Management Handlers
  ipcMain.handle('window:isMaximized', wrapIPCHandler(async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    return win ? win.isMaximized() : false;
  }));

  ipcMain.handle('window:minimize', wrapIPCHandler(async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (win) {
      win.minimize();
    }
    return { success: true };
  }));

  ipcMain.handle('window:maximize', wrapIPCHandler(async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (win) {
      if (win.isMaximized()) {
        win.unmaximize();
      } else {
        win.maximize();
      }
    }
    return { success: true };
  }));

  ipcMain.handle('window:close', wrapIPCHandler(async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (win) {
      win.close();
    }
    return { success: true };
  }));

  ipcMain.handle('window:toggleDevTools', wrapIPCHandler(async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (win) {
      win.webContents.toggleDevTools();
    }
    return { success: true };
  }));

  // System Information Handlers
  ipcMain.handle('system:info', wrapIPCHandler(async () => {
    return {
      platform: process.platform,
      arch: process.arch,
      nodeVersion: process.versions.node,
      electronVersion: process.versions.electron,
      chromeVersion: process.versions.chrome,
      v8Version: process.versions.v8
    };
  }));

  ipcMain.handle('system:get-platform', wrapIPCHandler(async () => {
    return process.platform;
  }));

  ipcMain.handle('system:get-version', wrapIPCHandler(async () => {
    return {
      node: process.versions.node,
      electron: process.versions.electron,
      chrome: process.versions.chrome,
      v8: process.versions.v8
    };
  }));

  // Performance Metrics Handler
  ipcMain.handle('performance:metrics', wrapIPCHandler(async () => {
    const memoryUsage = process.memoryUsage();
    const cpuUsage = process.cpuUsage();
    
    return {
      memory: {
        rss: memoryUsage.rss,
        heapTotal: memoryUsage.heapTotal,
        heapUsed: memoryUsage.heapUsed,
        external: memoryUsage.external,
        arrayBuffers: memoryUsage.arrayBuffers
      },
      cpu: {
        user: cpuUsage.user,
        system: cpuUsage.system
      },
      uptime: process.uptime()
    };
  }));

  log.info('✅ System IPC handlers registered (Phase 1)');
}

/**
 * Update window reference (Phase 2)
 * 
 * @param {BrowserWindow} window - Main window
 */
export function updateWindowReference(window) {
  mainWindow = window;
  log.info('✅ System IPC: Window reference updated');
  setupWindowStateListeners();
}

/**
 * Setup window state change event listeners
 */
function setupWindowStateListeners() {
  if (!mainWindow || mainWindow.isDestroyed()) {
    return;
  }

  // Listen for window state changes and notify renderer
  mainWindow.on('maximize', () => {
    if (!mainWindow.isDestroyed()) {
      mainWindow.webContents.send('window:state-changed', { maximized: true });
    }
  });

  mainWindow.on('unmaximize', () => {
    if (!mainWindow.isDestroyed()) {
      mainWindow.webContents.send('window:state-changed', { maximized: false });
    }
  });

  mainWindow.on('minimize', () => {
    if (!mainWindow.isDestroyed()) {
      mainWindow.webContents.send('window:state-changed', { minimized: true });
    }
  });

  mainWindow.on('restore', () => {
    if (!mainWindow.isDestroyed()) {
      mainWindow.webContents.send('window:state-changed', { minimized: false });
    }
  });
}
