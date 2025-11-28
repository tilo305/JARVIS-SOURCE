/**
 * Permission Manager
 * Manages security permissions for system control actions
 */

import os from 'os';

export class PermissionManager {
  constructor(config = {}) {
    this.config = {
      allowProcessKill: process.env.ALLOW_PROCESS_KILL === 'true',
      allowFileDelete: process.env.ALLOW_FILE_DELETE === 'true',
      allowInputSimulation: process.env.ALLOW_INPUT_SIMULATION === 'true',
      allowPowerControl: process.env.ALLOW_POWER_CONTROL === 'true',
      allowAppLaunch: process.env.ALLOW_APP_LAUNCH !== 'false',
      ...config
    };

    // Restricted paths
    this.restrictedPaths = this._getRestrictedPaths();
  }

  _getRestrictedPaths() {
    const platform = os.platform();
    if (platform === 'win32') {
      return [
        'C:\\Windows',
        'C:\\Windows\\System32',
        'C:\\Program Files',
        'C:\\Program Files (x86)'
      ];
    } else if (platform === 'darwin') {
      return ['/System', '/usr', '/bin', '/sbin'];
    } else {
      return ['/usr', '/bin', '/sbin', '/etc', '/sys', '/proc'];
    }
  }

  async checkPermission(tool, action, parameters = {}) {
    // Default permissions
    const defaultPermissions = {
      window: {
        list: true,
        getActive: true,
        focus: true,
        close: true,
        minimize: true,
        maximize: true,
        restore: true
      },
      process: {
        list: true,
        getByName: true,
        getByPID: true,
        getStats: true,
        kill: this.config.allowProcessKill
      },
      app: {
        launch: this.config.allowAppLaunch
      },
      file: {
        list: true,
        read: true,
        createFolder: true,
        delete: this.config.allowFileDelete,
        copy: true,
        move: true,
        rename: true
      },
      system: {
        getInfo: true,
        getCPU: true,
        getMemory: true,
        getDisk: true,
        getNetwork: true,
        getOS: true,
        getUptime: true,
        getBattery: true
      },
      input: {
        typeText: this.config.allowInputSimulation,
        moveMouse: this.config.allowInputSimulation,
        click: this.config.allowInputSimulation,
        pressKey: this.config.allowInputSimulation,
        keyCombo: this.config.allowInputSimulation,
        screenshot: true,
        scroll: this.config.allowInputSimulation,
        getMousePos: true
      },
      power: {
        shutdown: this.config.allowPowerControl,
        restart: this.config.allowPowerControl,
        sleep: true,
        hibernate: this.config.allowPowerControl,
        lock: true,
        logout: this.config.allowPowerControl
      }
    };

    // Check tool permissions
    if (!defaultPermissions[tool]) {
      return false;
    }

    if (!defaultPermissions[tool][action]) {
      return false;
    }

    // Check path restrictions for file operations
    if (tool === 'file' && (action === 'delete' || action === 'move' || action === 'copy')) {
      const path = parameters.path || parameters.source || parameters.destination;
      if (path) {
        const normalizedPath = this._normalizePath(path);
        for (const restricted of this.restrictedPaths) {
          if (normalizedPath.startsWith(this._normalizePath(restricted))) {
            return false;
          }
        }
      }
    }

    return true;
  }

  _normalizePath(path) {
    return path.replace(/\\/g, '/').toLowerCase();
  }

  getToolPermissions(tool) {
    const permissions = {
      window: { list: true, getActive: true, focus: true, close: true, minimize: true, maximize: true, restore: true },
      process: {
        list: true,
        getByName: true,
        getByPID: true,
        getStats: true,
        kill: this.config.allowProcessKill
      },
      app: { launch: this.config.allowAppLaunch },
      file: {
        list: true,
        read: true,
        createFolder: true,
        delete: this.config.allowFileDelete,
        copy: true,
        move: true,
        rename: true
      },
      system: {
        getInfo: true,
        getCPU: true,
        getMemory: true,
        getDisk: true,
        getNetwork: true,
        getOS: true,
        getUptime: true,
        getBattery: true
      },
      input: {
        typeText: this.config.allowInputSimulation,
        moveMouse: this.config.allowInputSimulation,
        click: this.config.allowInputSimulation,
        pressKey: this.config.allowInputSimulation,
        keyCombo: this.config.allowInputSimulation,
        screenshot: true,
        scroll: this.config.allowInputSimulation,
        getMousePos: true
      },
      power: {
        shutdown: this.config.allowPowerControl,
        restart: this.config.allowPowerControl,
        sleep: true,
        hibernate: this.config.allowPowerControl,
        lock: true,
        logout: this.config.allowPowerControl
      }
    };

    return permissions[tool] || {};
  }

  getConfig() {
    return {
      allowProcessKill: this.config.allowProcessKill,
      allowFileDelete: this.config.allowFileDelete,
      allowInputSimulation: this.config.allowInputSimulation,
      allowPowerControl: this.config.allowPowerControl,
      allowAppLaunch: this.config.allowAppLaunch,
      restrictedPaths: this.restrictedPaths
    };
  }
}

