/**
 * IPC Handler Phase Initialization LIVE Debugger
 * 
 * Comprehensive debugging tool for IPC handler registration issues:
 * - Porcupine IPC handler registration errors
 * - Cartesia IPC multiple connection attempts
 * - Phase 1/Phase 2 initialization verification
 * - Real-time error detection and fixes
 * 
 * Based on: @gHiDrA eNgInEeRiNg.md and @aUdIoWoRkLeT dOcS.md patterns
 * 
 * Features:
 * - Real-time IPC handler registration monitoring
 * - Phase 1/Phase 2 initialization tracking
 * - Automatic error detection and reporting
 * - Fix verification
 * - Comprehensive error categorization
 */

(function() {
  'use strict';

  console.log('%c🔍 IPC HANDLER PHASE INIT DEBUGGER INITIALIZED', 'color: #00ff88; font-size: 16px; font-weight: bold; background: #001122; padding: 10px;');

  const IPCHandlerPhaseDebugger = {
    errors: [],
    warnings: [],
    fixes: [],
    registeredHandlers: new Map(),
    phase1Handlers: new Set(),
    phase2Handlers: new Set(),
    handlerCalls: new Map(),
    
    /**
     * Initialize the debugger
     */
    async init() {
      console.log('%c🚀 Initializing IPC Handler Phase Init Debugger...', 'color: #00d9ff; font-weight: bold;');
      
      // Monitor IPC handler registrations
      this.monitorIPCHandlerRegistrations();
      
      // Monitor IPC handler calls
      this.monitorIPCHandlerCalls();
      
      // Check for existing errors
      await this.checkExistingErrors();
      
      // Verify handler registrations
      await this.verifyHandlerRegistrations();
      
      console.log('%c✅ IPC Handler Phase Init Debugger ready', 'color: #00ff88; font-weight: bold;');
    },

    /**
     * Monitor IPC handler registrations
     */
    monitorIPCHandlerRegistrations() {
      // Override console methods to catch registration logs
      const originalLog = console.log;
      const originalWarn = console.warn;
      const originalError = console.error;
      
      console.log = (...args) => {
        const message = args.join(' ');
        
        // Detect Phase 1 registrations
        if (message.includes('Phase 1 - Registering handlers early')) {
          const handlerName = this.extractHandlerName(message);
          if (handlerName) {
            this.phase1Handlers.add(handlerName);
            this.registeredHandlers.set(handlerName, { phase: 1, registered: true, timestamp: Date.now() });
            console.log(`%c✅ Phase 1 registered: ${handlerName}`, 'color: #00ff88;');
          }
        }
        
        // Detect Phase 2 injections
        if (message.includes('Phase 2 - Injecting')) {
          const handlerName = this.extractHandlerName(message);
          if (handlerName) {
            this.phase2Handlers.add(handlerName);
            const handler = this.registeredHandlers.get(handlerName);
            if (handler) {
              handler.phase2 = true;
              handler.phase2Timestamp = Date.now();
            } else {
              this.registeredHandlers.set(handlerName, { phase: 2, phase2: true, timestamp: Date.now() });
            }
            console.log(`%c✅ Phase 2 injected: ${handlerName}`, 'color: #00ff88;');
          }
        }
        
        originalLog.apply(console, args);
      };
      
      console.warn = (...args) => {
        const message = args.join(' ');
        
        // Detect "No handler registered" errors
        if (message.includes('No handler registered')) {
          const handlerName = this.extractHandlerNameFromError(message);
          this.errors.push({
            type: 'handler_not_registered',
            handler: handlerName,
            message: message,
            timestamp: Date.now()
          });
          console.error(`%c❌ Handler not registered: ${handlerName}`, 'color: #ff4444; font-weight: bold;');
        }
        
        // Detect "No client available" warnings
        if (message.includes('No client available yet')) {
          const handlerName = this.extractHandlerName(message);
          this.warnings.push({
            type: 'client_not_available',
            handler: handlerName,
            message: message,
            timestamp: Date.now()
          });
          console.warn(`%c⚠️ Client not available: ${handlerName}`, 'color: #ffaa00;');
        }
        
        originalWarn.apply(console, args);
      };
      
      console.error = (...args) => {
        const message = args.join(' ');
        
        // Detect IPC handler errors
        if (message.includes('Error occurred in handler for')) {
          const handlerName = this.extractHandlerNameFromError(message);
          this.errors.push({
            type: 'handler_error',
            handler: handlerName,
            message: message,
            timestamp: Date.now()
          });
          console.error(`%c❌ Handler error: ${handlerName}`, 'color: #ff4444; font-weight: bold;');
        }
        
        originalError.apply(console, args);
      };
    },

    /**
     * Monitor IPC handler calls
     */
    monitorIPCHandlerCalls() {
      // This would need to be implemented in the Electron main process
      // For now, we'll track based on console messages
    },

    /**
     * Extract handler name from log message
     */
    extractHandlerName(message) {
      const patterns = [
        /(Porcupine|Cartesia|Ollama|Voice Bridge|System|Google Home|Vision|System Control|VAD|MCP|Blender|Docker|Supabase|Config) IPC/i,
        /(porcupine|cartesia|ollama|voice-bridge|system|google-home|vision|system-control|vad|mcp|blender|docker|supabase|config):/i
      ];
      
      for (const pattern of patterns) {
        const match = message.match(pattern);
        if (match) {
          return match[1].toLowerCase().replace(/\s+/g, '-');
        }
      }
      
      return null;
    },

    /**
     * Extract handler name from error message
     */
    extractHandlerNameFromError(message) {
      const match = message.match(/handler for '([^']+)'/);
      return match ? match[1] : null;
    },

    /**
     * Check for existing errors
     */
    async checkExistingErrors() {
      console.log('%c🔍 Checking for existing errors...', 'color: #00d9ff;');
      
      // Check console for errors
      const consoleErrors = this.getConsoleErrors();
      this.errors.push(...consoleErrors);
      
      // Check for missing handlers
      const missingHandlers = await this.checkMissingHandlers();
      this.errors.push(...missingHandlers);
      
      if (this.errors.length > 0) {
        console.warn(`%c⚠️ Found ${this.errors.length} errors`, 'color: #ffaa00; font-weight: bold;');
      }
    },

    /**
     * Get console errors
     */
    getConsoleErrors() {
      const errors = [];
      
      // Check if we're in Electron renderer
      if (typeof window !== 'undefined' && window.electron) {
        // Errors would be caught by our overridden console methods
      }
      
      return errors;
    },

    /**
     * Check for missing handlers
     */
    async checkMissingHandlers() {
      const missingHandlers = [];
      const requiredHandlers = [
        'porcupine:status',
        'porcupine:initialize',
        'porcupine:start',
        'porcupine:stop',
        'cartesia:connect',
        'cartesia:initialize',
        'cartesia:status',
        'ollama:generate',
        'voice-bridge:initialize'
      ];
      
      // In Electron, we can't directly check if handlers are registered
      // But we can check if they're being called and failing
      for (const handler of requiredHandlers) {
        const handlerName = handler.split(':')[0];
        const registered = this.registeredHandlers.get(handlerName);
        
        if (!registered || !registered.registered) {
          missingHandlers.push({
            type: 'handler_missing',
            handler: handler,
            message: `Handler ${handler} may not be registered`,
            timestamp: Date.now()
          });
        }
      }
      
      return missingHandlers;
    },

    /**
     * Verify handler registrations
     */
    async verifyHandlerRegistrations() {
      console.log('%c🔍 Verifying handler registrations...', 'color: #00d9ff;');
      
      const verificationResults = {
        phase1: [],
        phase2: [],
        missing: [],
        errors: []
      };
      
      // Check Phase 1 registrations
      const expectedPhase1Handlers = [
        'porcupine',
        'cartesia',
        'ollama',
        'voice-bridge',
        'system'
      ];
      
      for (const handler of expectedPhase1Handlers) {
        const registered = this.registeredHandlers.get(handler);
        if (registered && registered.phase === 1) {
          verificationResults.phase1.push(handler);
        } else {
          verificationResults.missing.push(handler);
        }
      }
      
      // Check Phase 2 injections
      for (const handler of expectedPhase1Handlers) {
        const registered = this.registeredHandlers.get(handler);
        if (registered && registered.phase2) {
          verificationResults.phase2.push(handler);
        }
      }
      
      // Report results
      console.log(`%c✅ Phase 1 registered: ${verificationResults.phase1.length}/${expectedPhase1Handlers.length}`, 
        verificationResults.phase1.length === expectedPhase1Handlers.length ? 'color: #00ff88;' : 'color: #ffaa00;');
      console.log(`%c✅ Phase 2 injected: ${verificationResults.phase2.length}/${expectedPhase1Handlers.length}`, 
        verificationResults.phase2.length === expectedPhase1Handlers.length ? 'color: #00ff88;' : 'color: #ffaa00;');
      
      if (verificationResults.missing.length > 0) {
        console.warn(`%c⚠️ Missing handlers: ${verificationResults.missing.join(', ')}`, 'color: #ffaa00;');
      }
      
      return verificationResults;
    },

    /**
     * Generate fixes for detected errors
     */
    generateFixes() {
      console.log('%c🔧 Generating fixes...', 'color: #00d9ff; font-weight: bold;');
      
      const fixes = [];
      
      // Fix for "No handler registered" errors
      const handlerNotRegisteredErrors = this.errors.filter(e => e.type === 'handler_not_registered');
      for (const error of handlerNotRegisteredErrors) {
        fixes.push({
          type: 'handler_registration',
          handler: error.handler,
          fix: `Ensure ${error.handler} handler is registered in Phase 1 before renderer loads`,
          code: this.generateHandlerRegistrationFix(error.handler),
          priority: 'high'
        });
      }
      
      // Fix for "No client available" warnings
      const clientNotAvailableWarnings = this.warnings.filter(w => w.type === 'client_not_available');
      for (const warning of clientNotAvailableWarnings) {
        fixes.push({
          type: 'client_initialization',
          handler: warning.handler,
          fix: `Ensure ${warning.handler} client is injected in Phase 2 before connect calls`,
          code: this.generateClientInitializationFix(warning.handler),
          priority: 'medium'
        });
      }
      
      this.fixes = fixes;
      
      if (fixes.length > 0) {
        console.log(`%c✅ Generated ${fixes.length} fixes`, 'color: #00ff88; font-weight: bold;');
      }
      
      return fixes;
    },

    /**
     * Generate handler registration fix code
     */
    generateHandlerRegistrationFix(handlerName) {
      const handlerMap = {
        'porcupine': {
          file: 'ipc/porcupine-ipc-handlers.js',
          function: 'setupPorcupineHandlers',
          call: `setupPorcupineHandlers(ipcMain, { service: null, window: null });`
        },
        'cartesia': {
          file: 'ipc/cartesia-ipc-handlers.js',
          function: 'setupCartesiaIPC',
          call: `setupCartesiaIPC(ipcMain, { service: null, window: null });`
        }
      };
      
      const handler = handlerMap[handlerName];
      if (!handler) return null;
      
      return {
        file: handler.file,
        fix: `// In src/main.js, ensure Phase 1 registration:\n${handler.call}`,
        verification: `// Verify handler is registered before window loads`
      };
    },

    /**
     * Generate client initialization fix code
     */
    generateClientInitializationFix(handlerName) {
      const handlerMap = {
        'cartesia': {
          file: 'src/main.js',
          function: 'injectCartesiaService',
          call: `injectCartesiaService(cartesiaClient, mainWindow);`
        }
      };
      
      const handler = handlerMap[handlerName];
      if (!handler) return null;
      
      return {
        file: handler.file,
        fix: `// In src/main.js, ensure Phase 2 injection after window is ready:\n${handler.call}`,
        verification: `// Verify client is injected before renderer tries to connect`
      };
    },

    /**
     * Generate comprehensive report
     */
    generateReport() {
      const report = {
        timestamp: new Date().toISOString(),
        summary: {
          totalErrors: this.errors.length,
          totalWarnings: this.warnings.length,
          totalFixes: this.fixes.length,
          registeredHandlers: this.registeredHandlers.size,
          phase1Handlers: this.phase1Handlers.size,
          phase2Handlers: this.phase2Handlers.size
        },
        errors: this.errors,
        warnings: this.warnings,
        fixes: this.fixes,
        registeredHandlers: Array.from(this.registeredHandlers.entries()).map(([name, data]) => ({
          name,
          ...data
        }))
      };
      
      console.log('%c📊 COMPREHENSIVE REPORT GENERATED', 'color: #00ff88; font-size: 14px; font-weight: bold;');
      console.table(report.summary);
      
      return report;
    },

    /**
     * Export debugger for external use
     */
    export() {
      return {
        errors: this.errors,
        warnings: this.warnings,
        fixes: this.fixes,
        registeredHandlers: this.registeredHandlers,
        phase1Handlers: this.phase1Handlers,
        phase2Handlers: this.phase2Handlers,
        generateReport: () => this.generateReport(),
        generateFixes: () => this.generateFixes(),
        verifyHandlerRegistrations: () => this.verifyHandlerRegistrations()
      };
    }
  };

  // Initialize on load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      IPCHandlerPhaseDebugger.init();
    });
  } else {
    IPCHandlerPhaseDebugger.init();
  }

  // Export to window for debugging
  if (typeof window !== 'undefined') {
    window.IPCHandlerPhaseDebugger = IPCHandlerPhaseDebugger.export();
  }

  // Auto-generate report after 5 seconds
  setTimeout(() => {
    IPCHandlerPhaseDebugger.generateFixes();
    IPCHandlerPhaseDebugger.generateReport();
  }, 5000);

})();

