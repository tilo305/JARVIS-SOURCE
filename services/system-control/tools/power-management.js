/**
 * Power Management Tool
 * Handles system power operations (shutdown, restart, sleep, etc.)
 */

import os from 'os';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export class PowerManagement {
  constructor({ safeMode = true } = {}) {
    this.safeMode = safeMode;
    this.platform = os.platform();
  }

  async shutdown() {
    try {
      if (this.platform === 'win32') {
        await execAsync('shutdown /s /t 0');
      } else if (this.platform === 'darwin') {
        await execAsync('sudo shutdown -h now');
      } else {
        await execAsync('sudo shutdown -h now');
      }

      return {
        success: true,
        message: 'System shutdown initiated'
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async restart() {
    try {
      if (this.platform === 'win32') {
        await execAsync('shutdown /r /t 0');
      } else if (this.platform === 'darwin') {
        await execAsync('sudo shutdown -r now');
      } else {
        await execAsync('sudo reboot');
      }

      return {
        success: true,
        message: 'System restart initiated'
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async sleep() {
    try {
      if (this.platform === 'win32') {
        await execAsync('rundll32.exe powrprof.dll,SetSuspendState 0,1,0');
      } else if (this.platform === 'darwin') {
        await execAsync('pmset sleepnow');
      } else {
        await execAsync('systemctl suspend');
      }

      return {
        success: true,
        message: 'System going to sleep'
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async hibernate() {
    try {
      if (this.platform === 'win32') {
        await execAsync('shutdown /h');
      } else if (this.platform === 'darwin') {
        return { success: false, error: 'Hibernate not supported on macOS' };
      } else {
        await execAsync('systemctl hibernate');
      }

      return {
        success: true,
        message: 'System hibernating'
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async lock() {
    try {
      if (this.platform === 'win32') {
        await execAsync('rundll32.exe user32.dll,LockWorkStation');
      } else if (this.platform === 'darwin') {
        await execAsync('/System/Library/CoreServices/Menu\\ Extras/User.menu/Contents/Resources/CGSession -suspend');
      } else {
        await execAsync('gnome-screensaver-command -l || xlock');
      }

      return {
        success: true,
        message: 'Screen locked'
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async logout() {
    try {
      if (this.platform === 'win32') {
        await execAsync('shutdown /l');
      } else if (this.platform === 'darwin') {
        await execAsync('osascript -e \'tell application "System Events" to log out\'');
      } else {
        await execAsync('gnome-session-quit --logout --no-prompt');
      }

      return {
        success: true,
        message: 'User logout initiated'
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

