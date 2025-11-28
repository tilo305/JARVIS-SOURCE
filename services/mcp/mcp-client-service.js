/**
 * MCP (Model Context Protocol) Client Service
 * Manages connections to MCP servers and provides unified interface
 */

import { EventEmitter } from 'events';
import { spawn } from 'child_process';
import log from '../../utils/logger.js';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class MCPClientService extends EventEmitter {
  constructor() {
    super();
    this.servers = new Map(); // serverName -> { process, config, status }
    this.connections = new Map(); // serverName -> connection state
  }

  /**
   * Initialize MCP client service
   */
  async initialize() {
    log.info('[MCP] Initializing MCP Client Service');
    // Load server configurations from mcp-servers directory
    await this.loadServerConfigurations();
    this.emit('initialized');
    return true;
  }

  /**
   * Load server configurations from mcp-servers directory
   */
  async loadServerConfigurations() {
    try {
      const serversPath = path.join(__dirname, '../../mcp-servers');
      const fs = await import('fs/promises');
      
      // Check if mcp-servers directory exists
      try {
        const entries = await fs.readdir(serversPath, { withFileTypes: true });
        
        for (const entry of entries) {
          if (entry.isDirectory()) {
            const serverName = entry.name;
            const serverPath = path.join(serversPath, serverName);
            const configPath = path.join(serverPath, 'server.py');
            
            try {
              await fs.access(configPath);
              
              // Register server configuration
              this.servers.set(serverName, {
                name: serverName,
                path: serverPath,
                configPath: configPath,
                type: 'python',
                status: 'available',
                process: null
              });
              
              log.info(`[MCP] Found server: ${serverName}`);
            } catch (err) {
              // Server directory exists but no server.py found
              log.warn(`[MCP] Server directory ${serverName} found but no server.py`);
            }
          }
        }
      } catch (err) {
        log.warn(`[MCP] Could not read mcp-servers directory: ${err.message}`);
      }
    } catch (error) {
      log.error('[MCP] Error loading server configurations:', error);
    }
  }

  /**
   * List available MCP servers
   */
  listServers() {
    const servers = [];
    for (const [name, config] of this.servers.entries()) {
      servers.push({
        name: name,
        type: config.type,
        status: config.status,
        connected: this.connections.has(name) && this.connections.get(name).connected
      });
    }
    return servers;
  }

  /**
   * Connect to an MCP server
   */
  async connectServer(serverName) {
    if (!this.servers.has(serverName)) {
      throw new Error(`MCP server "${serverName}" not found`);
    }

    const server = this.servers.get(serverName);
    
    if (this.connections.has(serverName)) {
      const conn = this.connections.get(serverName);
      if (conn.connected) {
        log.info(`[MCP] Server ${serverName} already connected`);
        return { success: true, alreadyConnected: true };
      }
    }

    try {
      log.info(`[MCP] Connecting to server: ${serverName}`);
      
      // Start server process
      const serverProcess = spawn('python', [server.configPath], {
        cwd: server.path,
        stdio: ['pipe', 'pipe', 'pipe']
      });

      // Handle server output
      serverProcess.stdout.on('data', (data) => {
        log.debug(`[MCP:${serverName}] stdout:`, data.toString());
      });

      serverProcess.stderr.on('data', (data) => {
        log.warn(`[MCP:${serverName}] stderr:`, data.toString());
      });

      serverProcess.on('error', (error) => {
        log.error(`[MCP:${serverName}] Process error:`, error);
        this.emit('error', { server: serverName, error });
      });

      serverProcess.on('exit', (code) => {
        log.info(`[MCP:${serverName}] Process exited with code ${code}`);
        this.connections.delete(serverName);
        this.emit('server-disconnected', { server: serverName, code });
      });

      // Store connection
      this.connections.set(serverName, {
        connected: true,
        process: serverProcess,
        connectedAt: Date.now()
      });

      server.process = serverProcess;
      server.status = 'connected';

      this.emit('server-connected', { server: serverName });
      
      log.info(`[MCP] Successfully connected to server: ${serverName}`);
      return { success: true, server: serverName };
    } catch (error) {
      log.error(`[MCP] Failed to connect to server ${serverName}:`, error);
      throw error;
    }
  }

  /**
   * Disconnect from an MCP server
   */
  async disconnectServer(serverName) {
    if (!this.connections.has(serverName)) {
      log.warn(`[MCP] Server ${serverName} not connected`);
      return { success: true, alreadyDisconnected: true };
    }

    const connection = this.connections.get(serverName);
    
    try {
      if (connection.process) {
        connection.process.kill();
      }
      
      this.connections.delete(serverName);
      const server = this.servers.get(serverName);
      if (server) {
        server.status = 'available';
        server.process = null;
      }

      this.emit('server-disconnected', { server: serverName });
      log.info(`[MCP] Disconnected from server: ${serverName}`);
      
      return { success: true, server: serverName };
    } catch (error) {
      log.error(`[MCP] Error disconnecting from server ${serverName}:`, error);
      throw error;
    }
  }

  /**
   * Call a tool on an MCP server
   */
  async callTool(serverName, toolName, args = {}) {
    if (!this.connections.has(serverName) || !this.connections.get(serverName).connected) {
      throw new Error(`MCP server "${serverName}" is not connected`);
    }

    // For now, return a placeholder response
    // In a full implementation, this would send JSON-RPC messages to the server
    log.info(`[MCP] Calling tool ${toolName} on server ${serverName} with args:`, args);
    
    return {
      success: true,
      server: serverName,
      tool: toolName,
      result: { message: 'Tool call not yet fully implemented - requires JSON-RPC protocol' }
    };
  }

  /**
   * List tools available on an MCP server
   */
  async listTools(serverName) {
    if (!this.connections.has(serverName) || !this.connections.get(serverName).connected) {
      throw new Error(`MCP server "${serverName}" is not connected`);
    }

    // Placeholder - would query server for available tools
    return {
      success: true,
      server: serverName,
      tools: []
    };
  }

  /**
   * List resources available on an MCP server
   */
  async listResources(serverName) {
    if (!this.connections.has(serverName) || !this.connections.get(serverName).connected) {
      throw new Error(`MCP server "${serverName}" is not connected`);
    }

    // Placeholder - would query server for available resources
    return {
      success: true,
      server: serverName,
      resources: []
    };
  }

  /**
   * Get a resource from an MCP server
   */
  async getResource(serverName, resourceUri) {
    if (!this.connections.has(serverName) || !this.connections.get(serverName).connected) {
      throw new Error(`MCP server "${serverName}" is not connected`);
    }

    // Placeholder - would request resource from server
    return {
      success: true,
      server: serverName,
      resource: resourceUri,
      data: null
    };
  }

  /**
   * Get service status
   */
  getStatus() {
    const connectedServers = [];
    for (const [name, conn] of this.connections.entries()) {
      if (conn.connected) {
        connectedServers.push(name);
      }
    }

    return {
      initialized: true,
      totalServers: this.servers.size,
      connectedServers: connectedServers.length,
      servers: this.listServers()
    };
  }

  /**
   * Cleanup and disconnect all servers
   */
  async destroy() {
    log.info('[MCP] Destroying MCP Client Service');
    
    const disconnectPromises = [];
    for (const serverName of this.connections.keys()) {
      disconnectPromises.push(this.disconnectServer(serverName));
    }
    
    await Promise.all(disconnectPromises);
    this.servers.clear();
    this.connections.clear();
    
    log.info('[MCP] MCP Client Service destroyed');
  }
}

