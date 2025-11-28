/**
 * System Info Tool
 * Provides system monitoring capabilities using systeminformation library
 */

import os from 'os';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export class SystemInfo {
  constructor() {
    this.platform = os.platform();
    this.systemInfo = null;
    this._initLibraries();
  }

  async _initLibraries() {
    try {
      const { createRequire } = await import('module');
      const require = createRequire(import.meta.url);
      
      try {
        this.systemInfo = require('systeminformation');
        console.log('[SystemInfo] ✅ systeminformation loaded');
      } catch (error) {
        console.log('[SystemInfo] ⚠️ systeminformation not available:', error.message);
      }
    } catch (error) {
      console.log('[SystemInfo] ⚠️ Library initialization error:', error.message);
    }
  }

  async getInfo() {
    try {
      const [cpu, memory, disk, network, osInfo, uptime] = await Promise.all([
        this.getCPU(),
        this.getMemory(),
        this.getDisk(),
        this.getNetwork(),
        this.getOS(),
        this.getUptime()
      ]);

      return {
        success: true,
        system: {
          cpu: cpu.cpu || {},
          memory: memory.memory || {},
          disk: disk.disk || {},
          network: network.network || {},
          os: osInfo.os || {},
          uptime: uptime.uptime || {}
        }
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getCPU() {
    // Try systeminformation first
    if (this.systemInfo) {
      try {
        const [cpuData, cpuLoad] = await Promise.all([
          this.systemInfo.cpu(),
          this.systemInfo.currentLoad()
        ]);
        
        return {
          success: true,
          cpu: {
            manufacturer: cpuData.manufacturer,
            brand: cpuData.brand,
            model: cpuData.model,
            cores: cpuData.cores,
            physicalCores: cpuData.physicalCores,
            speed: cpuData.speed,
            speedGHz: (cpuData.speed / 1000).toFixed(2),
            usage: Math.round(cpuLoad.currentLoad),
            usagePercent: `${Math.round(cpuLoad.currentLoad)}%`,
            perCore: cpuLoad.cpus?.map(c => ({
              load: Math.round(c.load),
              loadPercent: `${Math.round(c.load)}%`
            })) || []
          }
        };
      } catch (error) {
        console.log('[SystemInfo] systeminformation CPU failed, using fallback:', error.message);
      }
    }

    // Fallback to os module
    try {
      const cpus = os.cpus();
      const loadAvg = os.loadavg();
      
      return {
        success: true,
        cpu: {
          model: cpus[0]?.model || 'Unknown',
          cores: cpus.length,
          speed: cpus[0]?.speed || 0,
          speedGHz: ((cpus[0]?.speed || 0) / 1000).toFixed(2),
          usage: Math.round((loadAvg[0] / cpus.length) * 100),
          usagePercent: `${Math.round((loadAvg[0] / cpus.length) * 100)}%`,
          perCore: cpus.map(() => ({ load: 0, loadPercent: '0%' }))
        }
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getMemory() {
    if (this.systemInfo) {
      try {
        const memData = await this.systemInfo.mem();
        
        return {
          success: true,
          memory: {
            total: Math.round(memData.total / 1024 / 1024 / 1024),
            used: Math.round(memData.used / 1024 / 1024 / 1024),
            free: Math.round(memData.free / 1024 / 1024 / 1024),
            usage: Math.round((memData.used / memData.total) * 100),
            usagePercent: `${Math.round((memData.used / memData.total) * 100)}%`,
            unit: 'GB'
          }
        };
      } catch (error) {
        console.log('[SystemInfo] systeminformation memory failed, using fallback:', error.message);
      }
    }

    // Fallback to os module
    try {
      const total = os.totalmem();
      const free = os.freemem();
      const used = total - free;
      
      return {
        success: true,
        memory: {
          total: Math.round(total / 1024 / 1024 / 1024),
          used: Math.round(used / 1024 / 1024 / 1024),
          free: Math.round(free / 1024 / 1024 / 1024),
          usage: Math.round((used / total) * 100),
          usagePercent: `${Math.round((used / total) * 100)}%`,
          unit: 'GB'
        }
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getDisk() {
    if (this.systemInfo) {
      try {
        const diskData = await this.systemInfo.fsSize();
        
        return {
          success: true,
          disk: {
            drives: diskData.map(d => ({
              mount: d.mount,
              type: d.type,
              total: Math.round(d.size / 1024 / 1024 / 1024),
              used: Math.round(d.used / 1024 / 1024 / 1024),
              free: Math.round(d.available / 1024 / 1024 / 1024),
              usage: Math.round((d.used / d.size) * 100),
              usagePercent: `${Math.round((d.used / d.size) * 100)}%`,
              unit: 'GB'
            })),
            count: diskData.length
          }
        };
      } catch (error) {
        console.log('[SystemInfo] systeminformation disk failed, using fallback:', error.message);
      }
    }

    // Fallback - return basic info
    return {
      success: true,
      disk: {
        drives: [],
        count: 0,
        message: 'Disk information requires systeminformation library'
      }
    };
  }

  async getNetwork() {
    if (this.systemInfo) {
      try {
        const [networkInterfaces, networkStats] = await Promise.all([
          this.systemInfo.networkInterfaces(),
          this.systemInfo.networkStats()
        ]);
        
        return {
          success: true,
          network: {
            interfaces: networkInterfaces.map(iface => ({
              name: iface.iface,
              type: iface.type,
              ip4: iface.ip4,
              ip6: iface.ip6,
              mac: iface.mac
            })),
            hostname: os.hostname(),
            stats: networkStats
          }
        };
      } catch (error) {
        console.log('[SystemInfo] systeminformation network failed, using fallback:', error.message);
      }
    }

    // Fallback to os module
    try {
      const interfaces = os.networkInterfaces();
      
      return {
        success: true,
        network: {
          interfaces: Object.keys(interfaces).map(name => ({
            name,
            addresses: interfaces[name]?.map(addr => ({
              address: addr.address,
              family: addr.family,
              internal: addr.internal
            })) || []
          })),
          hostname: os.hostname()
        }
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getOS() {
    try {
      return {
        success: true,
        os: {
          platform: os.platform(),
          arch: os.arch(),
          release: os.release(),
          hostname: os.hostname(),
          type: os.type(),
          version: os.version()
        }
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getUptime() {
    try {
      const uptimeSeconds = os.uptime();
      const days = Math.floor(uptimeSeconds / 86400);
      const hours = Math.floor((uptimeSeconds % 86400) / 3600);
      const minutes = Math.floor((uptimeSeconds % 3600) / 60);
      
      return {
        success: true,
        uptime: {
          seconds: Math.round(uptimeSeconds),
          formatted: `${days}d ${hours}h ${minutes}m`,
          days,
          hours,
          minutes
        }
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getBattery() {
    if (this.systemInfo) {
      try {
        const batteryData = await this.systemInfo.battery();
        
        return {
          success: true,
          battery: {
            percentage: batteryData.percent || 0,
            plugged: batteryData.isCharging || false,
            charging: batteryData.isCharging || false,
            timeRemaining: batteryData.timeRemaining || null,
            maxCapacity: batteryData.maxCapacity || null
          }
        };
      } catch (error) {
        console.log('[SystemInfo] systeminformation battery failed:', error.message);
      }
    }

    // Fallback - battery not available on all systems
    return {
      success: true,
      battery: {
        percentage: null,
        plugged: null,
        message: 'Battery information not available on this system'
      }
    };
  }
}

