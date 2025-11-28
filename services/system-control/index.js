/**
 * System Control Service
 * Main orchestrator for PC control operations
 * Integrates tools, security, and routing
 */

import { EventEmitter } from 'events';
// Import all tool classes
import { WindowControl } from './tools/window-control.js';
import { ProcessControl } from './tools/process-control.js';
import { ApplicationLauncher } from './tools/application-launcher.js';
import { FileOperations } from './tools/file-operations.js';
import { SystemInfo } from './tools/system-info.js';
import { InputControl } from './tools/input-control.js';
import { PowerManagement } from './tools/power-management.js';
import { PermissionManager } from './security/permission-manager.js';
import { SystemCommandRouter } from './system-command-router.js';
import { getSystemControlDebugger } from './utils/console-debugger.js';

export class SystemControlService extends EventEmitter {
  constructor(config = {}) {
    super();
    
    this.config = {
      enableLogging: config.enableLogging !== false,
      enablePermissions: config.enablePermissions !== false,
      safeMode: config.safeMode !== false,
      ...config
    };
    
    // Initialize console debugger
    this.debugger = getSystemControlDebugger();
    
    // Initialize 7 specialized tools
    this.tools = {
      window: new WindowControl(),
      process: new ProcessControl(),
      app: new ApplicationLauncher(),
      file: new FileOperations({ safeMode: this.config.safeMode }),
      system: new SystemInfo(),
      input: new InputControl(),
      power: new PowerManagement({ safeMode: this.config.safeMode })
    };
    
    // Initialize security
    this.permissions = new PermissionManager(config.permissionConfig || {});
    
    // Initialize command router
    this.router = new SystemCommandRouter({
      tools: this.tools,
      permissions: this.permissions
    });
    
    // Command history
    this.commandHistory = [];
    this.maxHistory = config.maxHistory || 1000;
    
    // Rate limiting
    this.lastCommand = Date.now();
    this.minDelay = config.minDelay || 100; // Minimum 100ms between commands
    
    console.log('[SystemControl] Service initialized with 7 tools');
  }

  /**
   * Execute system command from natural language
   */
  async executeCommand(command, context = {}) {
    const startTime = Date.now();
    
    // Log command received
    this.debugger.logCommand(command);
    
    try {
      // Rate limiting
      await this.enforceRateLimit();
      
      // Route command to tool and action
      const route = await this.router.route(command);
      
      // Log routing result
      this.debugger.logRouting(command, route);
      
      if (!route) {
        this.emit('command_error', {
          command,
          error: 'Could not understand command'
        });
        
        return {
          success: false,
          error: 'Could not understand command. Try rephrasing or check available commands.'
        };
      }
      
      // Check permissions
      if (this.config.enablePermissions) {
        const hasPermission = await this.permissions.checkPermission(
          route.tool,
          route.action,
          route.parameters
        );
        
        // Log permission check
        this.debugger.logPermission(route.tool, route.action, hasPermission, route.parameters);
        
        if (!hasPermission) {
          this.emit('permission_denied', {
            command,
            route
          });
          
          return {
            success: false,
            error: `Permission denied for action: ${route.tool}.${route.action}`,
            requiresPermission: true,
            route
          };
        }
      }
      
      // Execute tool action
      const tool = this.tools[route.tool];
      
      if (!tool) {
        throw new Error(`Tool not found: ${route.tool}`);
      }
      
      if (typeof tool[route.action] !== 'function') {
        throw new Error(`Action not found: ${route.tool}.${route.action}`);
      }
      
      // Log execution start
      this.debugger.logExecutionStart(route.tool, route.action);
      
      const result = await tool[route.action](route.parameters);
      
      const latency = Date.now() - startTime;
      
      // Log execution result
      this.debugger.logExecutionResult(result.success, result, latency);
      
      // Add to history
      this.addToHistory({
        timestamp: new Date(),
        command,
        route,
        result: result.success ? 'success' : 'failure',
        latency,
        context
      });
      
      // Emit success event
      if (result.success) {
        this.emit('command_executed', {
          command,
          route,
          result,
          latency
        });
      } else {
        this.emit('command_error', {
          command,
          route,
          error: result.error,
          latency
        });
      }
      
      return {
        success: result.success,
        result,
        route,
        latency
      };
      
    } catch (error) {
      const latency = Date.now() - startTime;
      
      // Log error
      this.debugger.logError(error, `Command: ${command}`);
      
      this.emit('command_error', {
        command,
        error: error.message,
        latency
      });
      
      console.error('[SystemControl] Execution error:', error);
      
      return {
        success: false,
        error: error.message,
        latency
      };
    }
  }

  /**
   * Check if a command is a system control command
   */
  async isSystemCommand(command) {
    const route = await this.router.route(command);
    return route !== null && route.confidence > 0.5;
  }

  /**
   * Get list of available tools and actions
   */
  getCapabilities() {
    const capabilities = {};
    
    for (const [toolName, tool] of Object.entries(this.tools)) {
      // Get all public methods (actions)
      const actions = Object.getOwnPropertyNames(Object.getPrototypeOf(tool))
        .filter(name => name !== 'constructor' && typeof tool[name] === 'function' && !name.startsWith('_'));
        
      capabilities[toolName] = {
        actions,
        permissions: this.permissions.getToolPermissions(toolName),
        examples: this.router.getExamples(toolName)
      };
    }
    
    return {
      tools: Object.keys(this.tools),
      capabilities,
      permissions: this.permissions.getConfig()
    };
  }

  /**
   * Get command execution history
   */
  getHistory(limit = 100) {
    return this.commandHistory.slice(-limit);
  }

  /**
   * Get statistics
   */
  getStats() {
    const stats = {
      totalCommands: this.commandHistory.length,
      successfulCommands: this.commandHistory.filter(h => h.result === 'success').length,
      failedCommands: this.commandHistory.filter(h => h.result === 'failure').length,
      averageLatency: 0,
      toolUsage: {}
    };
    
    // Calculate average latency
    if (this.commandHistory.length > 0) {
      const totalLatency = this.commandHistory.reduce((sum, h) => sum + (h.latency || 0), 0);
      stats.averageLatency = Math.round(totalLatency / this.commandHistory.length);
    }
    
    // Calculate tool usage
    for (const entry of this.commandHistory) {
      const tool = entry.route?.tool;
      if (tool) {
        stats.toolUsage[tool] = (stats.toolUsage[tool] || 0) + 1;
      }
    }
    
    return stats;
  }

  /**
   * Internal: Add entry to command history
   */
  addToHistory(entry) {
    this.commandHistory.push(entry);
    
    // Limit history size
    if (this.commandHistory.length > this.maxHistory) {
      this.commandHistory.shift();
    }
  }

  /**
   * Internal: Enforce rate limiting
   */
  async enforceRateLimit() {
    const now = Date.now();
    const elapsed = now - this.lastCommand;
    
    if (elapsed < this.minDelay) {
      await new Promise(resolve => setTimeout(resolve, this.minDelay - elapsed));
    }
    
    this.lastCommand = Date.now();
  }

  /**
   * Shutdown service
   */
  async shutdown() {
    console.log('[SystemControl] Shutting down service');
    this.removeAllListeners();
    this.commandHistory = [];
  }

  /**
   * Clear command history
   */
  clearHistory() {
    this.commandHistory = [];
  }
}

// Export all classes
export { WindowControl } from './tools/window-control.js';
export { ProcessControl } from './tools/process-control.js';
export { ApplicationLauncher } from './tools/application-launcher.js';
export { FileOperations } from './tools/file-operations.js';
export { SystemInfo } from './tools/system-info.js';
export { InputControl } from './tools/input-control.js';
export { PowerManagement } from './tools/power-management.js';
export { PermissionManager } from './security/permission-manager.js';
export { SystemCommandRouter } from './system-command-router.js';
