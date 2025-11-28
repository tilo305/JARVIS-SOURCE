/**
 * Window Control Tool
 * Manages windows using active-win and node-window-manager libraries
 */

import os from 'os';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export class WindowControl {
  constructor() {
    this.platform = os.platform();
    this.activeWin = null;
    this.windowManager = null;
    this._initLibraries();
  }

  async _initLibraries() {
    try {
      const { createRequire } = await import('module');
      const require = createRequire(import.meta.url);
      
      try {
        this.activeWin = require('active-win');
        console.log('[WindowControl] ✅ active-win loaded');
      } catch (error) {
        console.log('[WindowControl] ⚠️ active-win not available:', error.message);
      }

      try {
        const WindowManager = require('node-window-manager');
        this.windowManager = new WindowManager();
        console.log('[WindowControl] ✅ node-window-manager loaded');
      } catch (error) {
        console.log('[WindowControl] ⚠️ node-window-manager not available:', error.message);
      }
    } catch (error) {
      console.log('[WindowControl] ⚠️ Library initialization error:', error.message);
    }
  }

  async list() {
    try {
      if (this.windowManager) {
        try {
          const windows = this.windowManager.getWindows();
          return {
            success: true,
            windows: windows.map(w => ({
              id: w.id,
              name: w.name || w.title,
              title: w.title || w.name,
              bounds: w.bounds,
              owner: w.owner?.name,
              pid: w.owner?.processId
            }))
          };
        } catch (error) {
          console.log('[WindowControl] node-window-manager list failed, using fallback:', error.message);
        }
      }

      // Fallback to platform-specific methods
      return await this._listPlatformSpecific();
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async _listPlatformSpecific() {
    try {
      if (this.platform === 'win32') {
        const { stdout } = await execAsync('powershell "Get-Process | Where-Object {$_.MainWindowTitle} | Select-Object MainWindowTitle,Id | ConvertTo-Json"');
        const processes = JSON.parse(stdout);
        return {
          success: true,
          windows: processes.map(p => ({
            title: p.MainWindowTitle,
            pid: p.Id,
            name: p.MainWindowTitle
          }))
        };
      } else {
        // Linux/macOS fallback
        return {
          success: true,
          windows: [],
          message: 'Window listing requires node-window-manager on this platform'
        };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getActive() {
    // Try active-win first
    if (this.activeWin) {
      try {
        const window = await this.activeWin();
        if (window) {
          return {
            success: true,
            title: window.title,
            owner: window.owner?.name || window.owner?.processName,
            pid: window.owner?.processId,
            bounds: window.bounds,
            platform: window.platform,
            active: true
          };
        }
      } catch (error) {
        console.log('[WindowControl] active-win failed, using fallback:', error.message);
      }
    }
    
    // Fallback to platform-specific methods
    try {
      if (this.platform === 'win32') {
        const { stdout } = await execAsync('powershell "(Get-Process | Where-Object {$_.MainWindowTitle -ne \'\'}).MainWindowTitle | Select-Object -First 1"');
        return {
          success: true,
          title: stdout.trim(),
          active: true
        };
      } else {
        return {
          success: true,
          message: 'Active window detection requires active-win library on this platform'
        };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async focus({ name }) {
    try {
      if (this.windowManager) {
        try {
          const windows = this.windowManager.getWindows();
          const window = windows.find(w => 
            (w.name && w.name.toLowerCase().includes(name.toLowerCase())) ||
            (w.title && w.title.toLowerCase().includes(name.toLowerCase()))
          );

          if (window) {
            await this.windowManager.bringToFront(window.id);
            return {
              success: true,
              message: `Focused window: ${window.name || window.title}`
            };
          }
        } catch (error) {
          console.log('[WindowControl] node-window-manager focus failed, using fallback:', error.message);
        }
      }

      // Fallback
      return {
        success: false,
        error: `Window not found or focus not supported: ${name}`
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async close({ name }) {
    try {
      if (this.windowManager) {
        try {
          const windows = this.windowManager.getWindows();
          const window = windows.find(w => 
            (w.name && w.name.toLowerCase().includes(name.toLowerCase())) ||
            (w.title && w.title.toLowerCase().includes(name.toLowerCase()))
          );

          if (window) {
            await this.windowManager.closeWindow(window.id);
            return {
              success: true,
              message: `Closed window: ${window.name || window.title}`
            };
          }
        } catch (error) {
          console.log('[WindowControl] node-window-manager close failed, using fallback:', error.message);
        }
      }

      return {
        success: false,
        error: `Window not found or close not supported: ${name}`
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async minimize({ name }) {
    try {
      if (this.windowManager) {
        try {
          const windows = this.windowManager.getWindows();
          const window = windows.find(w => 
            (w.name && w.name.toLowerCase().includes(name.toLowerCase())) ||
            (w.title && w.title.toLowerCase().includes(name.toLowerCase()))
          );

          if (window) {
            await this.windowManager.minimizeWindow(window.id);
            return {
              success: true,
              message: `Minimized window: ${window.name || window.title}`
            };
          }
        } catch (error) {
          console.log('[WindowControl] node-window-manager minimize failed:', error.message);
        }
      }

      return {
        success: false,
        error: `Window not found or minimize not supported: ${name}`
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async maximize({ name }) {
    try {
      if (this.windowManager) {
        try {
          const windows = this.windowManager.getWindows();
          const window = windows.find(w => 
            (w.name && w.name.toLowerCase().includes(name.toLowerCase())) ||
            (w.title && w.title.toLowerCase().includes(name.toLowerCase()))
          );

          if (window) {
            await this.windowManager.maximizeWindow(window.id);
            return {
              success: true,
              message: `Maximized window: ${window.name || window.title}`
            };
          }
        } catch (error) {
          console.log('[WindowControl] node-window-manager maximize failed:', error.message);
        }
      }

      return {
        success: false,
        error: `Window not found or maximize not supported: ${name}`
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async restore({ name }) {
    try {
      if (this.windowManager) {
        try {
          const windows = this.windowManager.getWindows();
          const window = windows.find(w => 
            (w.name && w.name.toLowerCase().includes(name.toLowerCase())) ||
            (w.title && w.title.toLowerCase().includes(name.toLowerCase()))
          );

          if (window) {
            await this.windowManager.restoreWindow(window.id);
            return {
              success: true,
              message: `Restored window: ${window.name || window.title}`
            };
          }
        } catch (error) {
          console.log('[WindowControl] node-window-manager restore failed:', error.message);
        }
      }

      return {
        success: false,
        error: `Window not found or restore not supported: ${name}`
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

