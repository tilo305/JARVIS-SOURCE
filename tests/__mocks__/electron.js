/**
 * Electron Mock for Jest Tests
 * Provides mock implementations of Electron modules
 */

import { jest } from '@jest/globals';

const mockIpcMain = {
  handle: jest.fn(),
  on: jest.fn(),
  removeHandler: jest.fn(),
  removeAllListeners: jest.fn()
};

class MockBrowserWindow {
  constructor(options) {
    this.webContents = {
      send: jest.fn(),
      on: jest.fn(),
      executeJavaScript: jest.fn().mockResolvedValue(undefined),
      openDevTools: jest.fn(),
      loadFile: jest.fn(),
      loadURL: jest.fn()
    };
    this.on = jest.fn();
    this.once = jest.fn();
    this.show = jest.fn();
    this.hide = jest.fn();
    this.close = jest.fn();
    this.isDestroyed = jest.fn().mockReturnValue(false);
    this.isVisible = jest.fn().mockReturnValue(true);
  }
}

const mockApp = {
  whenReady: jest.fn().mockResolvedValue(undefined),
  isPackaged: false,
  on: jest.fn(),
  quit: jest.fn(),
  getPath: jest.fn().mockReturnValue('/mock/path')
};

const mockSession = {
  defaultSession: {
    webRequest: {
      onHeadersReceived: jest.fn()
    }
  }
};

// ES Module exports (primary)
export const ipcMain = mockIpcMain;
export const BrowserWindow = MockBrowserWindow;
export const app = mockApp;
export const session = mockSession;

