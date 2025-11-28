/**
 * System Control IPC Handler Live Debugger
 * 
 * Comprehensive debugging tool for System Control IPC handler registration issues
 * Specifically fixes: "No handler registered for 'system-control:isSystemCommand'"
 * 
 * Based on: @gHiDrA eNgInEeRiNg.md and @zEn DeBuGgEr.md patterns
 */

(function() {
  'use strict';

  console.log('%c🔧 SYSTEM CONTROL IPC HANDLER DEBUGGER INITIALIZED', 'color: #00ff88; font-size: 16px; font-weight: bold; background: #001122; padding: 10px;');

  const SystemControlIPCHandlerDebugger = {
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    monitoring: false,
    diagnostics: {
      handlerRegistration: null,
      preloadAPI: null,
      serviceStatus: null,
      errors: [],
      fixes: []
    },

    /**
     * Run comprehensive diagnostics
     */
    async runDiagnostics() {
      console.log('%c🔍 Running System Control IPC Handler Diagnostics...', 'color: #00d9ff; font-weight: bold;');
      console.log('='.repeat(70));
      
      const results = {
        timestamp: new Date().toISOString(),
        handlerRegistration: await this.checkHandlerRegistration(),
        preloadAPI: await this.checkPreloadAPI(),
        serviceStatus: await this.checkServiceStatus(),
        errorAnalysis: await this.analyzeErrors(),
        fixes: await this.suggestFixes()
      };

      this.diagnostics = results;
      this.printDiagnostics(results);
      return results;
    },

    /**
     * Check if IPC handlers are registered
     */
    async checkHandlerRegistration() {
      console.log('%c📋 Checking IPC Handler Registration...', 'color: #00d9ff; font-weight: bold;');
      
      const handlers = [
        'system-control:execute',
        'system-control:isSystemCommand'
      ];

      const results = {};
      
      for (const handler of handlers) {
        try {
          // Test handler by attempting to invoke it
          if (handler === 'system-control:isSystemCommand') {
            // Test the isSystemCommand handler
            if (typeof window.systemControlAPI !== 'undefined' && 
                typeof window.systemControlAPI.isSystemCommand === 'function') {
              const testResult = await window.systemControlAPI.isSystemCommand('test command');
              
              // Check if we got "No handler registered" error
              if (testResult.error && testResult.error.includes('No handler registered')) {
                results[handler] = {
                  registered: false,
                  error: testResult.error,
                  status: '❌ NOT REGISTERED',
                  critical: true
                };
                this.diagnostics.errors.push({
                  handler,
                  error: testResult.error,
                  timestamp: new Date().toISOString()
                });
              } else if (testResult.error && testResult.error.includes('not initialized')) {
                results[handler] = {
                  registered: true,
                  serviceInitialized: false,
                  error: testResult.error,
                  status: '⚠️ REGISTERED BUT SERVICE NOT INITIALIZED',
                  critical: false
                };
              } else {
                results[handler] = {
                  registered: true,
                  serviceInitialized: true,
                  status: '✅ REGISTERED AND WORKING',
                  critical: false
                };
              }
            } else {
              results[handler] = {
                registered: false,
                error: 'systemControlAPI.isSystemCommand not available',
                status: '❌ API NOT AVAILABLE',
                critical: true
              };
            }
          } else if (handler === 'system-control:execute') {
            // For execute, we can't safely test without actually executing
            // So we check if the API method exists
            if (typeof window.systemControlAPI !== 'undefined' && 
                typeof window.systemControlAPI.execute === 'function') {
              results[handler] = {
                registered: true,
                status: '✅ API METHOD AVAILABLE',
                critical: false,
                note: 'Cannot test without executing command'
              };
            } else {
              results[handler] = {
                registered: false,
                error: 'systemControlAPI.execute not available',
                status: '❌ API NOT AVAILABLE',
                critical: true
              };
            }
          }
        } catch (error) {
          results[handler] = {
            registered: false,
            error: error.message,
            status: '❌ ERROR CHECKING HANDLER',
            critical: true
          };
          this.diagnostics.errors.push({
            handler,
            error: error.message,
            timestamp: new Date().toISOString()
          });
        }
      }

      return results;
    },

    /**
     * Check Preload API availability
     */
    async checkPreloadAPI() {
      console.log('%c📋 Checking Preload API...', 'color: #00d9ff; font-weight: bold;');
      
      if (typeof window.systemControlAPI === 'undefined') {
        return {
          available: false,
          error: 'systemControlAPI not found in window object',
          critical: true
        };
      }

      const api = window.systemControlAPI;
      const methods = ['execute', 'isSystemCommand', 'on', 'removeListener'];
      const available = {};

      for (const method of methods) {
        available[method] = typeof api[method] === 'function';
      }

      const allAvailable = Object.values(available).every(v => v === true);

      return {
        available: true,
        methods: available,
        allMethodsAvailable: allAvailable,
        critical: !allAvailable
      };
    },

    /**
     * Check service status
     */
    async checkServiceStatus() {
      console.log('%c📋 Checking Service Status...', 'color: #00d9ff; font-weight: bold;');
      
      try {
        if (typeof window.systemControlAPI === 'undefined') {
          return {
            initialized: false,
            error: 'systemControlAPI not available',
            critical: true
          };
        }

        // Try to call isSystemCommand to check if service is initialized
        const testResult = await window.systemControlAPI.isSystemCommand('test');
        
        if (testResult.error && testResult.error.includes('not initialized')) {
          return {
            initialized: false,
            error: 'System Control service not initialized',
            critical: false,
            note: 'Handler is registered but service needs to be initialized'
          };
        } else if (testResult.error && testResult.error.includes('No handler registered')) {
          return {
            initialized: false,
            error: 'IPC handler not registered',
            critical: true
          };
        } else {
          return {
            initialized: true,
            status: 'Service is initialized and working'
          };
        }
      } catch (error) {
        return {
          initialized: false,
          error: error.message,
          critical: true
        };
      }
    },

    /**
     * Analyze errors and provide detailed information
     */
    async analyzeErrors() {
      console.log('%c📋 Analyzing Errors...', 'color: #00d9ff; font-weight: bold;');
      
      const analysis = {
        totalErrors: this.diagnostics.errors.length,
        criticalErrors: [],
        warnings: [],
        recommendations: []
      };

      // Check for "No handler registered" errors
      const noHandlerErrors = this.diagnostics.errors.filter(e => 
        e.error && e.error.includes('No handler registered')
      );

      if (noHandlerErrors.length > 0) {
        analysis.criticalErrors.push({
          type: 'HANDLER_NOT_REGISTERED',
          count: noHandlerErrors.length,
          handlers: noHandlerErrors.map(e => e.handler),
          description: 'IPC handlers are not registered in the main process',
          fix: 'Ensure setupSystemControlIPC is called in main.js before window loads'
        });
      }

      // Check for service not initialized errors
      const serviceErrors = this.diagnostics.errors.filter(e =>
        e.error && e.error.includes('not initialized')
      );

      if (serviceErrors.length > 0) {
        analysis.warnings.push({
          type: 'SERVICE_NOT_INITIALIZED',
          count: serviceErrors.length,
          description: 'Handlers are registered but service is not initialized',
          fix: 'Service will be initialized during service initialization phase'
        });
      }

      // Generate recommendations
      if (analysis.criticalErrors.length > 0) {
        analysis.recommendations.push({
          priority: 'HIGH',
          action: 'Fix IPC handler registration in main.js',
          details: 'Ensure setupSystemControlIPC is called in the early IPC registration phase'
        });
      }

      return analysis;
    },

    /**
     * Suggest fixes based on diagnostics
     */
    async suggestFixes() {
      console.log('%c📋 Generating Fix Suggestions...', 'color: #00d9ff; font-weight: bold;');
      
      const fixes = [];

      // Check handler registration
      const handlerCheck = await this.checkHandlerRegistration();
      const isSystemCommandHandler = handlerCheck['system-control:isSystemCommand'];
      
      if (isSystemCommandHandler && !isSystemCommandHandler.registered) {
        fixes.push({
          id: 'fix-1',
          title: 'Register system-control:isSystemCommand Handler',
          description: 'The handler is not registered in the main process',
          steps: [
            '1. Verify setupSystemControlIPC is called in main.js setupIPCHandlers() function (Phase 1)',
            '2. Ensure it\'s called in the early IPC registration phase (before window loads)',
            '3. Check that ipcMain.handle is called with correct channel name',
            '4. Verify the handler function is properly wrapped with wrapIPCHandler'
          ],
          code: `
// In src/main.js, ensure this is called early:
const systemControlModule = await import('../ipc/system-control-ipc-handlers.js');
systemControlModule.setupSystemControlIPC(ipcMain, { service: null, window: null });
          `,
          priority: 'CRITICAL'
        });
      }

      // Check preload API
      const preloadCheck = await this.checkPreloadAPI();
      if (!preloadCheck.available) {
        fixes.push({
          id: 'fix-2',
          title: 'Fix Preload API Exposure',
          description: 'systemControlAPI is not exposed in preload.cjs',
          steps: [
            '1. Verify preload.cjs exposes systemControlAPI',
            '2. Check that isSystemCommand method is defined',
            '3. Ensure IPC channel name matches: system-control:isSystemCommand'
          ],
          priority: 'HIGH'
        });
      }

      // Check service initialization
      const serviceCheck = await this.checkServiceStatus();
      if (!serviceCheck.initialized && serviceCheck.error && 
          !serviceCheck.error.includes('No handler registered')) {
        fixes.push({
          id: 'fix-3',
          title: 'Initialize System Control Service',
          description: 'Service is not initialized but handler is registered',
          steps: [
            '1. Wait for service initialization phase',
            '2. Verify SystemControlService is instantiated',
            '3. Check that service is injected into IPC handlers in Phase 2'
          ],
          priority: 'MEDIUM'
        });
      }

      this.diagnostics.fixes = fixes;
      return fixes;
    },

    /**
     * Print diagnostics results
     */
    printDiagnostics(results) {
      console.log('\n');
      console.log('%c📊 DIAGNOSTICS RESULTS', 'color: #00ff88; font-size: 14px; font-weight: bold;');
      console.log('='.repeat(70));

      // Handler Registration
      console.log('\n%c📋 IPC Handler Registration:', 'color: #00d9ff; font-weight: bold;');
      if (results.handlerRegistration) {
        Object.entries(results.handlerRegistration).forEach(([handler, status]) => {
          const statusColor = status.registered ? '#00ff88' : '#ff6b6b';
          const statusIcon = status.registered ? '✅' : '❌';
          console.log(`  ${statusIcon} ${handler}: ${status.status || 'UNKNOWN'}`);
          if (status.error) {
            console.log(`     Error: ${status.error}`);
          }
        });
      }

      // Preload API
      console.log('\n%c📋 Preload API:', 'color: #00d9ff; font-weight: bold;');
      if (results.preloadAPI) {
        console.log(`  Available: ${results.preloadAPI.available ? '✅' : '❌'}`);
        if (results.preloadAPI.methods) {
          Object.entries(results.preloadAPI.methods).forEach(([method, available]) => {
            console.log(`    ${method}: ${available ? '✅' : '❌'}`);
          });
        }
      }

      // Service Status
      console.log('\n%c📋 Service Status:', 'color: #00d9ff; font-weight: bold;');
      if (results.serviceStatus) {
        console.log(`  Initialized: ${results.serviceStatus.initialized ? '✅' : '❌'}`);
        if (results.serviceStatus.error) {
          console.log(`  Error: ${results.serviceStatus.error}`);
        }
      }

      // Error Analysis
      console.log('\n%c📋 Error Analysis:', 'color: #00d9ff; font-weight: bold;');
      if (results.errorAnalysis) {
        console.log(`  Total Errors: ${results.errorAnalysis.totalErrors}`);
        console.log(`  Critical Errors: ${results.errorAnalysis.criticalErrors.length}`);
        console.log(`  Warnings: ${results.errorAnalysis.warnings.length}`);
        
        if (results.errorAnalysis.criticalErrors.length > 0) {
          console.log('\n  %c🚨 CRITICAL ERRORS:', 'color: #ff6b6b; font-weight: bold;');
          results.errorAnalysis.criticalErrors.forEach((error, idx) => {
            console.log(`    ${idx + 1}. ${error.type}: ${error.description}`);
            console.log(`       Fix: ${error.fix}`);
          });
        }
      }

      // Fixes
      console.log('\n%c📋 Suggested Fixes:', 'color: #00d9ff; font-weight: bold;');
      if (results.fixes && results.fixes.length > 0) {
        results.fixes.forEach((fix, idx) => {
          const priorityColor = fix.priority === 'CRITICAL' ? '#ff6b6b' : 
                               fix.priority === 'HIGH' ? '#ffa500' : '#00d9ff';
          console.log(`\n  ${idx + 1}. %c${fix.title} (${fix.priority})`, `color: ${priorityColor}; font-weight: bold;`);
          console.log(`     ${fix.description}`);
          if (fix.steps) {
            fix.steps.forEach(step => console.log(`     ${step}`));
          }
          if (fix.code) {
            console.log(`     Code:`);
            console.log(fix.code);
          }
        });
      } else {
        console.log('  ✅ No fixes needed - all handlers are registered correctly!');
      }

      console.log('\n' + '='.repeat(70));
    },

    /**
     * Export report
     */
    exportReport() {
      return {
        timestamp: new Date().toISOString(),
        version: this.version,
        diagnostics: this.diagnostics
      };
    }
  };

  // Expose to window
  window.systemControlIPCHandlerDebugger = SystemControlIPCHandlerDebugger;

  // Auto-run diagnostics if requested
  if (window.autoRunSystemControlIPCDebugger !== false) {
    setTimeout(() => {
      SystemControlIPCHandlerDebugger.runDiagnostics().catch(err => {
        console.error('❌ System Control IPC Handler Debugger failed:', err);
      });
    }, 1000);
  }

  console.log('✅ System Control IPC Handler Debugger ready');
  console.log('   Run: systemControlIPCHandlerDebugger.runDiagnostics()');
})();

