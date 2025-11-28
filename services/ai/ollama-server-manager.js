/**
 * Ollama Server Manager - Standalone
 * Automatically starts and manages the Ollama server process
 * 
 * @version 1.0.0
 */

import { spawn, execSync } from 'child_process';
import { EventEmitter } from 'events';
import { existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

// Optional logging
let log = console;
try {
  const electronLog = await import('electron-log');
  log = electronLog.default || console;
} catch (e) {
  log = console;
}

export class OllamaServerManager extends EventEmitter {
  constructor(options = {}) {
    super();
    
    this.config = {
      baseUrl: options.baseUrl || process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
      autoStart: options.autoStart !== false,
      checkInterval: options.checkInterval || 5000,
      startTimeout: options.startTimeout || 30000,
      ...options
    };
    
    this.serverProcess = null;
    this.isRunning = false;
    this.isStarting = false;
    this.healthCheckInterval = null;
    this.serverPid = null;
    this.ollamaPath = null;
    
    const url = new URL(this.config.baseUrl);
    this.host = url.hostname;
    this.port = url.port || '11434';
    
    // Detect Ollama installation path for Windows
    this.ollamaPath = this.findOllamaPath();
  }
  
  /**
   * Find Ollama executable path (Windows-specific detection)
   */
  findOllamaPath() {
    if (process.platform === 'win32') {
      // Common Windows installation paths for Ollama
      const possiblePaths = [
        // User's Local AppData (most common)
        join(homedir(), 'AppData', 'Local', 'Programs', 'Ollama', 'ollama.exe'),
        // Program Files
        join('C:', 'Program Files', 'Ollama', 'ollama.exe'),
        join('C:', 'Program Files (x86)', 'Ollama', 'ollama.exe'),
        // User's AppData Roaming
        join(homedir(), 'AppData', 'Roaming', 'Ollama', 'ollama.exe'),
        // Direct in user directory
        join(homedir(), 'ollama.exe'),
      ];
      
      // Check if ollama is in PATH first
      try {
        execSync('where ollama', { stdio: 'ignore' });
        return 'ollama'; // Found in PATH
      } catch (e) {
        // Not in PATH, check common locations
      }
      
      // Check common installation paths
      for (const path of possiblePaths) {
        if (existsSync(path)) {
          log.info(`[Ollama Server] ✅ Found Ollama at: ${path}`);
          return path;
        }
      }
      
      log.warn('[Ollama Server] ⚠️ Ollama not found in common Windows locations');
      return null;
    }
    
    // For non-Windows, just use 'ollama' command (should be in PATH)
    return 'ollama';
  }
  
  /**
   * Check if Ollama server is already running
   */
  async checkIfRunning() {
    try {
      const response = await fetch(`${this.config.baseUrl}/api/tags`, {
        signal: AbortSignal.timeout(2000)
      });
      
      if (response.ok) {
        log.info('[Ollama Server] ✅ Server already running');
        this.isRunning = true;
        this.emit('ready');
        return true;
      }
      
      return false;
    } catch (error) {
      return false;
    }
  }
  
  /**
   * Start Ollama server
   */
  async start() {
    if (this.isRunning || this.isStarting) {
      log.info('[Ollama Server] ⏭️  Server already running or starting, skipping...');
      return true;
    }
    
    const alreadyRunning = await this.checkIfRunning();
    if (alreadyRunning) {
      return true;
    }
    
    if (!this.config.autoStart) {
      log.info('[Ollama Server] 🔴 Auto-start disabled');
      return false;
    }
    
    this.isStarting = true;
    log.info('[Ollama Server] 🚀 Starting Ollama server...');
    
    try {
      // Use detected path or fallback to 'ollama' command
      let command = this.ollamaPath || 'ollama';
      let args = ['serve'];
      
      // For Windows, if we found a specific path, use it
      if (process.platform === 'win32' && this.ollamaPath && this.ollamaPath !== 'ollama') {
        log.info(`[Ollama Server] Using Ollama from: ${this.ollamaPath}`);
      }
      
      this.serverProcess = spawn(command, args, {
        detached: false,
        stdio: ['ignore', 'pipe', 'pipe'],
        shell: process.platform === 'win32' // Use shell on Windows for better compatibility
      });
      
      this.serverPid = this.serverProcess.pid;
      log.info(`[Ollama Server] 📦 Process started (PID: ${this.serverPid})`);
      
      this.serverProcess.stdout.on('data', (data) => {
        const output = data.toString().trim();
        if (output) {
          log.info(`[Ollama Server] ${output}`);
        }
      });
      
      this.serverProcess.stderr.on('data', (data) => {
        const output = data.toString().trim();
        if (output) {
          if (output.toLowerCase().includes('error')) {
            log.error(`[Ollama Server] ${output}`);
          } else {
            log.info(`[Ollama Server] ${output}`);
          }
        }
      });
      
      this.serverProcess.on('exit', (code, signal) => {
        log.info(`[Ollama Server] Process exited (code: ${code}, signal: ${signal})`);
        this.isRunning = false;
        this.isStarting = false;
        this.serverProcess = null;
        this.serverPid = null;
        
        if (code !== 0 && code !== null) {
          this.emit('error', new Error(`Ollama server exited with code ${code}`));
        } else {
          this.emit('exit');
        }
      });
      
      this.serverProcess.on('error', (error) => {
        log.error(`[Ollama Server] Failed to start: ${error.message}`);
        this.isStarting = false;
        this.serverProcess = null;
        this.serverPid = null;
        this.emit('error', error);
        
        if (error.code === 'ENOENT') {
          log.error('[Ollama Server] ❌ Ollama is not installed or not in PATH');
          if (process.platform === 'win32') {
            log.error('[Ollama Server] 📥 Windows x64 Installation Instructions:');
            log.error('[Ollama Server]   1. Download Ollama for Windows: https://ollama.com/download/windows');
            log.error('[Ollama Server]   2. Run the installer (OllamaSetup.exe)');
            log.error('[Ollama Server]   3. Ollama will be installed to: %LOCALAPPDATA%\\Programs\\Ollama');
            log.error('[Ollama Server]   4. The installer should add Ollama to your PATH automatically');
            log.error('[Ollama Server]   5. Restart this application after installation');
            log.error('[Ollama Server]   6. Verify installation: Open PowerShell and run: ollama --version');
            log.error('[Ollama Server]   7. Pull your model: ollama pull llama3.1:8b-instruct-q8_0');
          } else {
            log.error('[Ollama Server] Install from: https://ollama.com/download');
          }
        }
      });
      
      await this.waitForServer(this.config.startTimeout);
      
      return true;
      
    } catch (error) {
      log.error(`[Ollama Server] ❌ Failed to start: ${error.message}`);
      this.isStarting = false;
      this.emit('error', error);
      return false;
    }
  }
  
  /**
   * Wait for server to be ready
   */
  async waitForServer(timeout = 30000) {
    const startTime = Date.now();
    const checkInterval = 1000;
    
    return new Promise((resolve, reject) => {
      const checkHealth = async () => {
        try {
          const response = await fetch(`${this.config.baseUrl}/api/tags`, {
            signal: AbortSignal.timeout(1000)
          });
          
          if (response.ok) {
            this.isRunning = true;
            this.isStarting = false;
            log.info('[Ollama Server] ✅ Server is ready!');
            this.emit('ready');
            resolve(true);
            return;
          }
        } catch (error) {
          // Server not ready yet
        }
        
        if (Date.now() - startTime > timeout) {
          this.isStarting = false;
          log.error(`[Ollama Server] ❌ Timeout waiting for server to start (${timeout}ms)`);
          reject(new Error(`Server failed to start within ${timeout}ms`));
          return;
        }
        
        setTimeout(checkHealth, checkInterval);
      };
      
      checkHealth();
    });
  }
  
  /**
   * Stop Ollama server
   */
  async stop() {
    if (!this.serverProcess) {
      log.info('[Ollama Server] ⏭️  No server process to stop');
      return;
    }
    
    log.info('[Ollama Server] 🛑 Stopping Ollama server...');
    
    try {
      if (this.healthCheckInterval) {
        clearInterval(this.healthCheckInterval);
        this.healthCheckInterval = null;
      }
      
      if (this.serverPid) {
        if (process.platform === 'win32') {
          spawn('taskkill', ['/F', '/T', '/PID', this.serverPid.toString()], {
            stdio: 'ignore'
          });
        } else {
          process.kill(this.serverPid, 'SIGTERM');
          
          setTimeout(() => {
            if (this.serverProcess) {
              process.kill(this.serverPid, 'SIGKILL');
            }
          }, 5000);
        }
      }
      
      if (this.serverProcess) {
        await new Promise((resolve) => {
          if (!this.serverProcess) {
            resolve();
            return;
          }
          
          this.serverProcess.once('exit', () => {
            resolve();
          });
          
          setTimeout(() => {
            resolve();
          }, 5000);
        });
      }
      
      this.isRunning = false;
      this.serverProcess = null;
      this.serverPid = null;
      
      log.info('[Ollama Server] ✅ Server stopped');
      this.emit('stopped');
      
    } catch (error) {
      log.error(`[Ollama Server] Error stopping server: ${error.message}`);
      this.emit('error', error);
    }
  }
  
  /**
   * Get server status
   */
  async getStatus() {
    return {
      isRunning: this.isRunning,
      isStarting: this.isStarting,
      pid: this.serverPid,
      baseUrl: this.config.baseUrl,
      autoStart: this.config.autoStart
    };
  }
}

export default OllamaServerManager;

