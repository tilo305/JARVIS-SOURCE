import { ipcMain } from 'electron';
import { wrapIPCHandler } from './ipc-utils.js';

let mcpService = null;
let mainWindow = null;
let handlersRegistered = false;

/**
 * Setup MCP IPC handlers (Phase 1: Register with null service)
 */
export function setupMCPHandlers(window) {
  if (window) {
    mainWindow = window;
  }

  if (handlersRegistered) {
    return;
  }

  handlersRegistered = true;

  // Initialize MCP system
  ipcMain.handle('mcp:initialize', wrapIPCHandler(async () => {
    if (!mcpService) {
      return {
        success: false,
        error: 'MCP service not initialized'
      };
    }
    
    try {
      await mcpService.initialize();
      return {
        success: true,
        message: 'MCP system initialized'
      };
    } catch (error) {
      console.error('[MCP] Initialization error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }));

  // List available MCP servers
  ipcMain.handle('mcp:list-servers', wrapIPCHandler(async () => {
    if (!mcpService) {
      return {
        success: false,
        error: 'MCP service not initialized',
        servers: []
      };
    }
    
    try {
      const servers = mcpService.listServers();
      return {
        success: true,
        servers
      };
    } catch (error) {
      console.error('[MCP] List servers error:', error);
      return {
        success: false,
        error: error.message,
        servers: []
      };
    }
  }));

  // Connect to an MCP server
  ipcMain.handle('mcp:connect-server', wrapIPCHandler(async (event, serverName) => {
    if (!mcpService) {
      return {
        success: false,
        error: 'MCP service not initialized'
      };
    }
    
    try {
      const result = await mcpService.connectServer(serverName);
      return {
        success: true,
        ...result
      };
    } catch (error) {
      console.error(`[MCP] Connect server error (${serverName}):`, error);
      return {
        success: false,
        error: error.message
      };
    }
  }, [{ name: 'serverName', type: 'string' }]));

  // Disconnect from an MCP server
  ipcMain.handle('mcp:disconnect-server', wrapIPCHandler(async (event, serverName) => {
    if (!mcpService) {
      return {
        success: false,
        error: 'MCP service not initialized'
      };
    }
    
    try {
      const result = await mcpService.disconnectServer(serverName);
      return {
        success: true,
        ...result
      };
    } catch (error) {
      console.error(`[MCP] Disconnect server error (${serverName}):`, error);
      return {
        success: false,
        error: error.message
      };
    }
  }, [{ name: 'serverName', type: 'string' }]));

  // Call a tool on an MCP server
  ipcMain.handle('mcp:call-tool', wrapIPCHandler(async (event, serverName, toolName, args) => {
    if (!mcpService) {
      return {
        success: false,
        error: 'MCP service not initialized'
      };
    }
    
    try {
      const result = await mcpService.callTool(serverName, toolName, args || {});
      return {
        success: true,
        ...result
      };
    } catch (error) {
      console.error(`[MCP] Call tool error (${serverName}/${toolName}):`, error);
      return {
        success: false,
        error: error.message
      };
    }
  }, [
    { name: 'serverName', type: 'string' },
    { name: 'toolName', type: 'string' },
    { name: 'args', type: 'object', optional: true }
  ]));

  // List tools available on a server
  ipcMain.handle('mcp:list-tools', wrapIPCHandler(async (event, serverName) => {
    if (!mcpService) {
      return {
        success: false,
        error: 'MCP service not initialized',
        tools: []
      };
    }
    
    try {
      const result = await mcpService.listTools(serverName);
      return {
        success: true,
        ...result
      };
    } catch (error) {
      console.error(`[MCP] List tools error (${serverName}):`, error);
      return {
        success: false,
        error: error.message,
        tools: []
      };
    }
  }, [{ name: 'serverName', type: 'string' }]));

  // List resources available on a server
  ipcMain.handle('mcp:list-resources', wrapIPCHandler(async (event, serverName) => {
    if (!mcpService) {
      return {
        success: false,
        error: 'MCP service not initialized',
        resources: []
      };
    }
    
    try {
      const result = await mcpService.listResources(serverName);
      return {
        success: true,
        ...result
      };
    } catch (error) {
      console.error(`[MCP] List resources error (${serverName}):`, error);
      return {
        success: false,
        error: error.message,
        resources: []
      };
    }
  }, [{ name: 'serverName', type: 'string' }]));

  // Get a resource from a server
  ipcMain.handle('mcp:get-resource', wrapIPCHandler(async (event, serverName, resourceUri) => {
    if (!mcpService) {
      return {
        success: false,
        error: 'MCP service not initialized'
      };
    }
    
    try {
      const result = await mcpService.getResource(serverName, resourceUri);
      return {
        success: true,
        ...result
      };
    } catch (error) {
      console.error(`[MCP] Get resource error (${serverName}/${resourceUri}):`, error);
      return {
        success: false,
        error: error.message
      };
    }
  }, [
    { name: 'serverName', type: 'string' },
    { name: 'resourceUri', type: 'string' }
  ]));

  // Get MCP system status
  ipcMain.handle('mcp:get-status', wrapIPCHandler(async () => {
    if (!mcpService) {
      return {
        success: false,
        error: 'MCP service not initialized'
      };
    }
    
    try {
      const status = mcpService.getStatus();
      return {
        success: true,
        status
      };
    } catch (error) {
      console.error('[MCP] Get status error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }));
}

/**
 * Inject MCP service (Phase 2)
 */
export function injectMCPService(service, window) {
  mcpService = service;
  mainWindow = window;
  
  if (mcpService && mainWindow) {
    // Forward MCP service events to renderer
    mcpService.on?.('server-connected', (data) => {
      if (!mainWindow.isDestroyed()) {
        mainWindow.webContents.send('mcp:server-connected', data);
      }
    });
    
    mcpService.on?.('server-disconnected', (data) => {
      if (!mainWindow.isDestroyed()) {
        mainWindow.webContents.send('mcp:server-disconnected', data);
      }
    });
    
    mcpService.on?.('error', (data) => {
      if (!mainWindow.isDestroyed()) {
        mainWindow.webContents.send('mcp:error', data);
      }
    });
    
    mcpService.on?.('initialized', () => {
      if (!mainWindow.isDestroyed()) {
        mainWindow.webContents.send('mcp:initialized', { success: true });
      }
    });
  }
}
