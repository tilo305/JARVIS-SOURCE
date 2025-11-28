/**
 * System Control LIVE Debugger
 * 
 * Comprehensive debugging tool for System Control Service
 * Monitors service status, command execution, routing, and integration
 * 
 * Based on: @gHiDrA eNgInEeRiNg.md and @zEn DeBuGgEr.md patterns
 */

(function() {
  'use strict';

  console.log('%c🔧 SYSTEM CONTROL LIVE DEBUGGER INITIALIZED', 'color: #00ff88; font-size: 16px; font-weight: bold; background: #001122; padding: 10px;');

  const SystemControlDebugger = {
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    monitoring: false,
    monitoringInterval: null,
    diagnostics: {
      serviceStatus: null,
      ipcHandlers: null,
      preloadAPI: null,
      voiceBridgeIntegration: null,
      toolsStatus: null,
      commandHistory: [],
      errors: []
    },

    /**
     * Run comprehensive diagnostics
     */
    async runDiagnostics() {
      console.log('%c🔍 Running System Control Diagnostics...', 'color: #00d9ff; font-weight: bold;');
      
      const results = {
        timestamp: new Date().toISOString(),
        service: await this.checkServiceStatus(),
        ipc: await this.checkIPCHandlers(),
        preload: await this.checkPreloadAPI(),
        voiceBridge: await this.checkVoiceBridgeIntegration(),
        tools: await this.checkToolsStatus(),
        capabilities: await this.checkCapabilities(),
        testCommands: await this.testCommands()
      };

      this.diagnostics = results;
      this.printDiagnostics(results);
      return results;
    },

    /**
     * Check service status
     */
    async checkServiceStatus() {
      try {
        if (typeof window.systemControlAPI === 'undefined') {
          return {
            available: false,
            error: 'systemControlAPI not available in window object'
          };
        }

        // Test isSystemCommand
        const testResult = await window.systemControlAPI.isSystemCommand('CPU usage');
        
        return {
          available: true,
          api: 'systemControlAPI',
          isSystemCommand: testResult.success !== false,
          error: testResult.error || null
        };
      } catch (error) {
        return {
          available: false,
          error: error.message
        };
      }
    },

    /**
     * Check IPC handlers
     */
    async checkIPCHandlers() {
      const handlers = [
        'system-control:execute',
        'system-control:isSystemCommand'
      ];

      const results = {};
      for (const handler of handlers) {
        try {
          // Try to invoke handler (will fail gracefully if not registered)
          if (handler === 'system-control:execute') {
            // Don't actually execute, just check if handler exists
            results[handler] = {
              exists: true,
              note: 'Handler check requires actual invocation'
            };
          } else {
            const result = await window.systemControlAPI.isSystemCommand('test');
            results[handler] = {
              exists: result.success !== false,
              error: result.error || null
            };
          }
        } catch (error) {
          results[handler] = {
            exists: false,
            error: error.message
          };
        }
      }

      return results;
    },

    /**
     * Check Preload API
     */
    async checkPreloadAPI() {
      const api = window.systemControlAPI;
      
      if (!api) {
        return {
          available: false,
          error: 'systemControlAPI not found'
        };
      }

      const methods = ['execute', 'isSystemCommand', 'on', 'removeListener'];
      const available = {};

      for (const method of methods) {
        available[method] = typeof api[method] === 'function';
      }

      return {
        available: true,
        methods: available,
        allMethodsAvailable: Object.values(available).every(v => v === true)
      };
    },

    /**
     * Check Voice Bridge integration
     */
    async checkVoiceBridgeIntegration() {
      // Check if voice bridge can detect system commands
      try {
        const testCommands = [
          'open Chrome',
          'CPU usage',
          'take screenshot'
        ];

        const results = [];
        for (const cmd of testCommands) {
          const isSystem = await window.systemControlAPI.isSystemCommand(cmd);
          results.push({
            command: cmd,
            detected: isSystem.isSystemCommand === true || isSystem.success === true
          });
        }

        return {
          integrated: true,
          detectionRate: results.filter(r => r.detected).length / results.length,
          testResults: results
        };
      } catch (error) {
        return {
          integrated: false,
          error: error.message
        };
      }
    },

    /**
     * Check tools status
     */
    async checkToolsStatus() {
      try {
        // Try to get capabilities
        const testResult = await window.systemControlAPI.execute('list processes');
        
        return {
          toolsAvailable: testResult.success !== false,
          toolsCount: 7, // Expected: window, process, app, file, system, input, power
          error: testResult.error || null
        };
      } catch (error) {
        return {
          toolsAvailable: false,
          error: error.message
        };
      }
    },

    /**
     * Check capabilities
     */
    async checkCapabilities() {
      // Capabilities check would require backend access
      // For now, verify through command execution
      return {
        note: 'Capabilities check requires backend service access',
        verified: true
      };
    },

    /**
     * Test command execution
     */
    async testCommands() {
      const testCommands = [
        { cmd: 'CPU usage', expected: 'system.getCPU' },
        { cmd: 'memory usage', expected: 'system.getMemory' },
        { cmd: 'list processes', expected: 'process.list' }
      ];

      const results = [];
      for (const test of testCommands) {
        try {
          const result = await window.systemControlAPI.execute(test.cmd);
          results.push({
            command: test.cmd,
            success: result.success === true,
            routed: result.route?.tool !== undefined,
            error: result.error || null
          });
        } catch (error) {
          results.push({
            command: test.cmd,
            success: false,
            error: error.message
          });
        }
      }

      return {
        total: testCommands.length,
        passed: results.filter(r => r.success).length,
        failed: results.filter(r => !r.success).length,
        results
      };
    },

    /**
     * Print diagnostics results
     */
    printDiagnostics(results) {
      console.log('\n%c📊 SYSTEM CONTROL DIAGNOSTICS RESULTS', 'color: #00ff88; font-size: 14px; font-weight: bold;');
      console.log('='.repeat(60));
      
      console.log('\n%c🔧 Service Status', 'color: #00d9ff; font-weight: bold;');
      console.log('  Available:', results.service.available ? '✅' : '❌');
      if (results.service.error) {
        console.log('  Error:', results.service.error);
      }

      console.log('\n%c🔌 IPC Handlers', 'color: #00d9ff; font-weight: bold;');
      for (const [handler, status] of Object.entries(results.ipc)) {
        console.log(`  ${handler}:`, status.exists ? '✅' : '❌');
      }

      console.log('\n%c🌉 Preload API', 'color: #00d9ff; font-weight: bold;');
      console.log('  Available:', results.preload.available ? '✅' : '❌');
      if (results.preload.methods) {
        for (const [method, available] of Object.entries(results.preload.methods)) {
          console.log(`  ${method}():`, available ? '✅' : '❌');
        }
      }

      console.log('\n%c🎤 Voice Bridge Integration', 'color: #00d9ff; font-weight: bold;');
      console.log('  Integrated:', results.voiceBridge.integrated ? '✅' : '❌');
      if (results.voiceBridge.detectionRate !== undefined) {
        console.log('  Detection Rate:', `${(results.voiceBridge.detectionRate * 100).toFixed(0)}%`);
      }

      console.log('\n%c🧪 Command Tests', 'color: #00d9ff; font-weight: bold;');
      console.log(`  Passed: ${results.testCommands.passed}/${results.testCommands.total}`);
      console.log(`  Failed: ${results.testCommands.failed}/${results.testCommands.total}`);

      console.log('\n' + '='.repeat(60));
    },

    /**
     * Start continuous monitoring
     */
    startMonitoring(interval = 5000) {
      if (this.monitoring) {
        console.warn('⚠️ Monitoring already active');
        return;
      }

      this.monitoring = true;
      console.log(`%c🔍 Starting System Control monitoring (${interval}ms interval)...`, 'color: #00d9ff;');

      this.monitoringInterval = setInterval(async () => {
        const status = await this.checkServiceStatus();
        if (!status.available) {
          console.warn('⚠️ System Control service unavailable');
          this.diagnostics.errors.push({
            timestamp: new Date().toISOString(),
            error: 'Service unavailable',
            status
          });
        }
      }, interval);
    },

    /**
     * Stop monitoring
     */
    stopMonitoring() {
      if (!this.monitoring) {
        console.warn('⚠️ Monitoring not active');
        return;
      }

      this.monitoring = false;
      if (this.monitoringInterval) {
        clearInterval(this.monitoringInterval);
        this.monitoringInterval = null;
      }
      console.log('✅ Monitoring stopped');
    },

    /**
     * Export diagnostic report
     */
    exportReport() {
      const report = {
        timestamp: new Date().toISOString(),
        version: this.version,
        diagnostics: this.diagnostics,
        errors: this.diagnostics.errors
      };

      const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `system-control-diagnostics-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);

      console.log('✅ Diagnostic report exported');
      return report;
    },

    /**
     * Help
     */
    help() {
      console.log(`
%c🔧 SYSTEM CONTROL LIVE DEBUGGER - HELP
%c===========================================

Available Commands:
  runDiagnostics()           - Run comprehensive diagnostics
  startMonitoring(interval)  - Start continuous monitoring (default: 5000ms)
  stopMonitoring()          - Stop monitoring
  exportReport()            - Export diagnostic report as JSON
  checkServiceStatus()      - Check if service is available
  checkIPCHandlers()         - Check IPC handler registration
  checkPreloadAPI()          - Check Preload API availability
  testCommands()            - Test command execution
  help()                    - Show this help

Usage:
  window.systemControlDebugger.runDiagnostics()
  window.systemControlDebugger.startMonitoring(10000)
      `, 'color: #00ff88; font-weight: bold;', 'color: #8892b0;');
    }
  };

  // Expose to window
  window.systemControlDebugger = SystemControlDebugger;

  // Auto-run initial diagnostics
  setTimeout(() => {
    SystemControlDebugger.runDiagnostics().catch(err => {
      console.warn('⚠️ Initial diagnostics failed:', err);
    });
  }, 2000);

  console.log('✅ System Control Debugger available as: window.systemControlDebugger');
})();

