/**
 * Application Launcher Tool
 * Launches applications by name or path
 */

import os from 'os';
import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';

const execAsync = promisify(exec);

export class ApplicationLauncher {
  constructor() {
    this.platform = os.platform();
    this.appRegistry = this._buildAppRegistry();
  }

  _buildAppRegistry() {
    // Common application mappings
    const registry = {
      'chrome': {
        win32: 'chrome.exe',
        darwin: 'Google Chrome',
        linux: 'google-chrome'
      },
      'notepad': {
        win32: 'notepad.exe',
        darwin: 'TextEdit',
        linux: 'gedit'
      },
      'calculator': {
        win32: 'calc.exe',
        darwin: 'Calculator',
        linux: 'gnome-calculator'
      },
      'explorer': {
        win32: 'explorer.exe',
        darwin: 'Finder',
        linux: 'nautilus'
      }
    };

    return registry;
  }

  async launch({ name, path: appPath, args = [] }) {
    try {
      // If path provided, use it directly
      if (appPath) {
        return await this._launchByPath(appPath, args);
      }

      // Try to find in registry
      const normalizedName = name.toLowerCase().trim();
      const registryEntry = this.appRegistry[normalizedName];

      if (registryEntry && registryEntry[this.platform]) {
        const appName = registryEntry[this.platform];
        return await this._launchByName(appName, args);
      }

      // Try to launch by name directly
      return await this._launchByName(name, args);
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async _launchByName(name, args = []) {
    try {
      if (this.platform === 'win32') {
        // Windows: try start command
        const command = args.length > 0 
          ? `start "" "${name}" ${args.join(' ')}`
          : `start "" "${name}"`;
        await execAsync(command);
        return {
          success: true,
          message: `Launched application: ${name}`
        };
      } else if (this.platform === 'darwin') {
        // macOS: use open command
        const command = args.length > 0
          ? `open -a "${name}" ${args.join(' ')}`
          : `open -a "${name}"`;
        await execAsync(command);
        return {
          success: true,
          message: `Launched application: ${name}`
        };
      } else {
        // Linux: try to find in PATH
        await execAsync(name);
        return {
          success: true,
          message: `Launched application: ${name}`
        };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async _launchByPath(appPath, args = []) {
    try {
      if (this.platform === 'win32') {
        const command = args.length > 0
          ? `start "" "${appPath}" ${args.join(' ')}`
          : `start "" "${appPath}"`;
        await execAsync(command);
      } else if (this.platform === 'darwin') {
        const command = args.length > 0
          ? `open "${appPath}" ${args.join(' ')}`
          : `open "${appPath}"`;
        await execAsync(command);
      } else {
        const command = args.length > 0
          ? `"${appPath}" ${args.join(' ')}`
          : `"${appPath}"`;
        await execAsync(command);
      }

      return {
        success: true,
        message: `Launched application from path: ${appPath}`
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

