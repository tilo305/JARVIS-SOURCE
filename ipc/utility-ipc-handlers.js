/**
 * Utility IPC Handlers
 * Provides file operations, dialog, logging, and shell functionality
 * 
 * @module UtilityIPCHandlers
 */

import { ipcMain, dialog, shell, BrowserWindow } from 'electron';
import { promises as fs } from 'fs';
import log from 'electron-log';
import { wrapIPCHandler } from './ipc-utils.js';

let handlersRegistered = false;

/**
 * Setup Utility IPC handlers
 * These handlers provide essential file, dialog, log, and shell operations
 */
export function setupUtilityHandlers() {
  if (handlersRegistered) {
    log.warn('⚠️ Utility IPC: Handlers already registered, skipping...');
    return;
  }

  log.info('🚀 Utility IPC: Registering handlers...');
  handlersRegistered = true;

  // === FILE OPERATIONS ===

  /**
   * Select file(s) using native file picker
   */
  ipcMain.handle('file:select', wrapIPCHandler(async (event, options = {}) => {
    try {
      const win = BrowserWindow.fromWebContents(event.sender);
      const result = await dialog.showOpenDialog(win, {
        properties: options.multiple ? ['openFile', 'multiSelections'] : ['openFile'],
        filters: options.filters || []
      });

      if (result.canceled) {
        return { success: false, canceled: true };
      }

      return {
        success: true,
        paths: result.filePaths,
        path: result.filePaths[0]
      };
    } catch (error) {
      log.error('[File IPC] Select error:', error);
      return { success: false, error: error.message };
    }
  }));

  /**
   * Save file using native file picker
   */
  ipcMain.handle('file:save', wrapIPCHandler(async (event, options = {}) => {
    try {
      const win = BrowserWindow.fromWebContents(event.sender);
      const result = await dialog.showSaveDialog(win, {
        defaultPath: options.defaultPath,
        filters: options.filters || [],
        title: options.title || 'Save File'
      });

      if (result.canceled) {
        return { success: false, canceled: true };
      }

      // If content is provided, write the file
      if (options.content !== undefined) {
        await fs.writeFile(result.filePath, options.content, 'utf8');
      }

      return {
        success: true,
        path: result.filePath
      };
    } catch (error) {
      log.error('[File IPC] Save error:', error);
      return { success: false, error: error.message };
    }
  }));

  /**
   * Read file contents
   */
  ipcMain.handle('file:read', wrapIPCHandler(async (event, filePath) => {
    try {
      if (!filePath) {
        return { success: false, error: 'File path is required' };
      }

      const content = await fs.readFile(filePath, 'utf8');
      return { success: true, content };
    } catch (error) {
      log.error('[File IPC] Read error:', error);
      return { success: false, error: error.message };
    }
  }, [{ name: 'filePath', type: 'string' }]));

  /**
   * Write file contents
   */
  ipcMain.handle('file:write', wrapIPCHandler(async (event, filePath, content) => {
    try {
      if (!filePath) {
        return { success: false, error: 'File path is required' };
      }

      await fs.writeFile(filePath, content, 'utf8');
      return { success: true };
    } catch (error) {
      log.error('[File IPC] Write error:', error);
      return { success: false, error: error.message };
    }
  }, [
    { name: 'filePath', type: 'string' },
    { name: 'content', type: 'string' }
  ]));

  // === DIALOG OPERATIONS ===

  /**
   * Show message dialog
   */
  ipcMain.handle('dialog:showMessage', wrapIPCHandler(async (event, options = {}) => {
    try {
      const win = BrowserWindow.fromWebContents(event.sender);
      const result = await dialog.showMessageBox(win, {
        type: options.type || 'info',
        title: options.title || 'Message',
        message: options.message || '',
        detail: options.detail,
        buttons: options.buttons || ['OK'],
        defaultId: options.defaultId || 0,
        cancelId: options.cancelId
      });

      return {
        success: true,
        response: result.response,
        checkboxChecked: result.checkboxChecked
      };
    } catch (error) {
      log.error('[Dialog IPC] Show message error:', error);
      return { success: false, error: error.message };
    }
  }));

  // === LOGGING OPERATIONS ===

  /**
   * Log error message
   */
  ipcMain.handle('log:error', wrapIPCHandler(async (event, data) => {
    try {
      log.error('[Renderer]', data);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }));

  /**
   * Log warning message
   */
  ipcMain.handle('log:warn', wrapIPCHandler(async (event, data) => {
    try {
      log.warn('[Renderer]', data);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }));

  /**
   * Log info message
   */
  ipcMain.handle('log:info', wrapIPCHandler(async (event, data) => {
    try {
      log.info('[Renderer]', data);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }));

  // === SHELL OPERATIONS ===

  /**
   * Open external URL in default browser
   */
  ipcMain.handle('shell:openExternal', wrapIPCHandler(async (event, url) => {
    try {
      if (!url) {
        return { success: false, error: 'URL is required' };
      }

      // Basic URL validation
      try {
        new URL(url);
      } catch {
        return { success: false, error: 'Invalid URL format' };
      }

      await shell.openExternal(url);
      return { success: true };
    } catch (error) {
      log.error('[Shell IPC] Open external error:', error);
      return { success: false, error: error.message };
    }
  }, [{ name: 'url', type: 'string' }]));

  log.info('✅ Utility IPC handlers registered');
}

export default { setupUtilityHandlers };
