/**
 * File Operations Tool
 * Handles file and folder operations with safety checks
 */

import fs from 'fs/promises';
import path from 'path';
import os from 'os';

export class FileOperations {
  constructor({ safeMode = true } = {}) {
    this.safeMode = safeMode;
    this.platform = os.platform();
    this.restrictedPaths = this._getRestrictedPaths();
  }

  _getRestrictedPaths() {
    if (this.platform === 'win32') {
      return [
        'C:\\Windows',
        'C:\\Windows\\System32',
        'C:\\Program Files',
        'C:\\Program Files (x86)'
      ];
    } else if (this.platform === 'darwin') {
      return ['/System', '/usr', '/bin', '/sbin'];
    } else {
      return ['/usr', '/bin', '/sbin', '/etc', '/sys', '/proc'];
    }
  }

  _isRestricted(filePath) {
    const normalized = path.resolve(filePath).toLowerCase();
    return this.restrictedPaths.some(restricted => 
      normalized.startsWith(path.resolve(restricted).toLowerCase())
    );
  }

  async list({ path: dirPath }) {
    try {
      if (!dirPath) {
        dirPath = this.platform === 'win32' ? 'C:\\' : os.homedir();
      }

      if (this._isRestricted(dirPath) && this.safeMode) {
        return { success: false, error: 'Access to this path is restricted' };
      }

      const entries = await fs.readdir(dirPath, { withFileTypes: true });
      const files = entries.map(entry => ({
        name: entry.name,
        type: entry.isDirectory() ? 'directory' : 'file',
        path: path.join(dirPath, entry.name)
      }));

      return {
        success: true,
        files,
        path: dirPath
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async read({ path: filePath }) {
    try {
      if (this._isRestricted(filePath) && this.safeMode) {
        return { success: false, error: 'Access to this file is restricted' };
      }

      const content = await fs.readFile(filePath, 'utf-8');
      const stats = await fs.stat(filePath);

      return {
        success: true,
        content,
        path: filePath,
        size: stats.size,
        modified: stats.mtime
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async createFolder({ path: dirPath }) {
    try {
      if (this._isRestricted(dirPath) && this.safeMode) {
        return { success: false, error: 'Cannot create folder in restricted path' };
      }

      await fs.mkdir(dirPath, { recursive: true });
      return {
        success: true,
        message: `Created folder: ${dirPath}`
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async delete({ path: filePath }) {
    try {
      if (this._isRestricted(filePath) && this.safeMode) {
        return { success: false, error: 'Cannot delete files in restricted paths' };
      }

      const stats = await fs.stat(filePath);
      if (stats.isDirectory()) {
        await fs.rmdir(filePath, { recursive: true });
      } else {
        await fs.unlink(filePath);
      }

      return {
        success: true,
        message: `Deleted: ${filePath}`
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async copy({ source, destination }) {
    try {
      if (this._isRestricted(source) || this._isRestricted(destination)) {
        if (this.safeMode) {
          return { success: false, error: 'Cannot copy to/from restricted paths' };
        }
      }

      await fs.copyFile(source, destination);
      return {
        success: true,
        message: `Copied ${source} to ${destination}`
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async move({ source, destination }) {
    try {
      if (this._isRestricted(source) || this._isRestricted(destination)) {
        if (this.safeMode) {
          return { success: false, error: 'Cannot move to/from restricted paths' };
        }
      }

      await fs.rename(source, destination);
      return {
        success: true,
        message: `Moved ${source} to ${destination}`
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async rename({ path: filePath, newName }) {
    try {
      if (this._isRestricted(filePath) && this.safeMode) {
        return { success: false, error: 'Cannot rename files in restricted paths' };
      }

      const dir = path.dirname(filePath);
      const newPath = path.join(dir, newName);
      await fs.rename(filePath, newPath);

      return {
        success: true,
        message: `Renamed to: ${newName}`,
        newPath
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

