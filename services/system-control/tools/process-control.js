/**
 * Process Control Tool
 * Manages running processes using ps-node library
 */

import os from 'os';
import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';

const execAsync = promisify(exec);

export class ProcessControl {
  constructor() {
    this.platform = os.platform();
    this.psNode = null;
    this._initLibraries();
  }

  async _initLibraries() {
    try {
      const { createRequire } = await import('module');
      const require = createRequire(import.meta.url);
      
      try {
        this.psNode = require('ps-node');
        console.log('[ProcessControl] ✅ ps-node loaded');
      } catch (error) {
        console.log('[ProcessControl] ⚠️ ps-node not available:', error.message);
      }
    } catch (error) {
      console.log('[ProcessControl] ⚠️ Library initialization error:', error.message);
    }
  }

  async list() {
    // Try ps-node first
    if (this.psNode) {
      try {
        return new Promise((resolve, reject) => {
          this.psNode.lookup({}, (err, processes) => {
            if (err) {
              // Fall through to platform-specific methods
              this._listPlatformSpecific().then(resolve).catch(reject);
              return;
            }
            
            const formatted = processes.map(p => ({
              name: p.name || p.command,
              pid: p.pid,
              cpu: p.cpu || 0,
              memory: p.memory || 0,
              memoryMB: Math.round((p.memory || 0) / 1024 / 1024),
              command: p.command,
              ppid: p.ppid
            }));
            
            resolve({
              success: true,
              processes: formatted
            });
          });
        });
      } catch (error) {
        console.log('[ProcessControl] ps-node error, using fallback:', error.message);
      }
    }

    // Fallback to platform-specific methods
    return await this._listPlatformSpecific();
  }

  async _listPlatformSpecific() {
    try {
      if (this.platform === 'win32') {
        const { stdout } = await execAsync('powershell "Get-Process | Select-Object Name,Id,CPU,WorkingSet | ConvertTo-Json"');
        const processes = JSON.parse(stdout);
        return {
          success: true,
          processes: processes.map(p => ({
            name: p.Name,
            pid: p.Id,
            cpu: p.CPU || 0,
            memory: p.WorkingSet || 0,
            memoryMB: Math.round((p.WorkingSet || 0) / 1024 / 1024)
          }))
        };
      } else {
        const { stdout } = await execAsync('ps -eo pid,comm,%cpu,rss --no-headers');
        const lines = stdout.trim().split('\n');
        const processes = lines.map(line => {
          const parts = line.trim().split(/\s+/);
          return {
            pid: parseInt(parts[0]),
            name: parts[1],
            cpu: parseFloat(parts[2]) || 0,
            memory: parseInt(parts[3]) * 1024 || 0,
            memoryMB: Math.round((parseInt(parts[3]) || 0) / 1024)
          };
        });
        return { success: true, processes };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getByName({ name }) {
    const listResult = await this.list();
    if (!listResult.success) {
      return listResult;
    }

    const matching = listResult.processes.filter(p => 
      p.name.toLowerCase().includes(name.toLowerCase())
    );

    if (matching.length === 0) {
      return { success: false, error: `Process not found: ${name}` };
    }

    return {
      success: true,
      process: matching[0],
      allMatches: matching
    };
  }

  async getByPID({ pid }) {
    const listResult = await this.list();
    if (!listResult.success) {
      return listResult;
    }

    const process = listResult.processes.find(p => p.pid === parseInt(pid));

    if (!process) {
      return { success: false, error: `Process not found with PID: ${pid}` };
    }

    return { success: true, process };
  }

  async kill({ name }) {
    try {
      const processResult = await this.getByName({ name });
      if (!processResult.success || !processResult.process) {
        return { success: false, error: `Process not found: ${name}` };
      }

      const pid = processResult.process.pid;

      if (this.platform === 'win32') {
        await execAsync(`taskkill /PID ${pid} /F`);
      } else {
        await execAsync(`kill -9 ${pid}`);
      }

      return {
        success: true,
        message: `Killed process: ${name} (PID: ${pid})`
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async killPID({ pid }) {
    try {
      if (this.platform === 'win32') {
        await execAsync(`taskkill /PID ${pid} /F`);
      } else {
        await execAsync(`kill -9 ${pid}`);
      }

      return {
        success: true,
        message: `Killed process with PID: ${pid}`
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getStats({ name }) {
    const processResult = await this.getByName({ name });
    if (!processResult.success) {
      return processResult;
    }

    return {
      success: true,
      stats: {
        name: processResult.process.name,
        pid: processResult.process.pid,
        cpu: processResult.process.cpu,
        memory: processResult.process.memory,
        memoryMB: processResult.process.memoryMB
      }
    };
  }
}

