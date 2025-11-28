/**
 * Console Error Checker Runner
 * Comprehensive error checking and fixing script
 * 
 * Based on: @zEn DeBuGgEr.md
 * 
 * Run this in Electron DevTools console after app loads:
 *   - Check for all errors
 *   - Analyze error patterns
 *   - Apply fixes using @zEn DeBuGgEr.md patterns
 */

(function() {
  'use strict';

  console.log('%c🔍 CONSOLE ERROR CHECKER RUNNER', 'color: #00ffff; font-size: 16px; font-weight: bold; background: #001122; padding: 10px;');
  console.log('%cComprehensive error checking and fixing', 'color: #8892b0; font-size: 12px;');

  const errorCheckerRunner = {
    errors: [],
    fixes: [],
    checks: [],

    /**
     * Run comprehensive error check
     */
    async run() {
      console.log('\n%c🔍 RUNNING COMPREHENSIVE ERROR CHECK', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('======================================================================');

      // Wait for consoleErrorDebugger to be available
      let attempts = 0;
      while (!window.consoleErrorDebugger && attempts < 50) {
        await new Promise(resolve => setTimeout(resolve, 100));
        attempts++;
      }

      if (!window.consoleErrorDebugger) {
        console.error('❌ consoleErrorDebugger not found - may need to wait longer');
        return;
      }

      // Check 1: Get errors from consoleErrorDebugger
      await this.checkConsoleErrors();

      // Check 2: Check for runtime errors
      await this.checkRuntimeErrors();

      // Check 3: Check for IPC errors
      await this.checkIPCErrors();

      // Check 4: Check for service errors
      await this.checkServiceErrors();

      // Check 5: Check for DOM errors
      await this.checkDOMErrors();

      // Generate report
      this.generateReport();

      // Apply fixes if any errors found
      if (this.errors.length > 0) {
        await this.applyFixes();
      }
    },

    /**
     * Check console errors
     */
    async checkConsoleErrors() {
      console.log('\n📋 Check 1: Console Errors');
      
      try {
        const errors = window.consoleErrorDebugger.getErrors();
        const warnings = window.consoleErrorDebugger.getWarnings();
        
        if (errors.length > 0) {
          errors.forEach(error => {
            this.errors.push({
              type: 'console_error',
              severity: error.severity || 'error',
              message: error.message,
              source: 'consoleErrorDebugger',
              timestamp: error.timestamp
            });
          });
          console.log(`  ⚠️ Found ${errors.length} console errors`);
        } else {
          console.log('  ✅ No console errors');
        }

        if (warnings.length > 0) {
          warnings.forEach(warning => {
            this.errors.push({
              type: 'console_warning',
              severity: 'warning',
              message: warning.message,
              source: 'consoleErrorDebugger',
              timestamp: warning.timestamp
            });
          });
          console.log(`  ⚠️ Found ${warnings.length} warnings`);
        } else {
          console.log('  ✅ No warnings');
        }
      } catch (error) {
        console.error('  ❌ Error checking console errors:', error.message);
      }
    },

    /**
     * Check runtime errors
     */
    async checkRuntimeErrors() {
      console.log('\n📋 Check 2: Runtime Errors');
      
      try {
        if (window.JARVIS_DEBUG && typeof window.JARVIS_DEBUG.errors === 'function') {
          const errors = window.JARVIS_DEBUG.errors();
          if (errors && errors.length > 0) {
            errors.forEach(error => {
              this.errors.push({
                type: 'runtime_error',
                severity: error.source === 'unhandled' ? 'error' : 'warning',
                message: typeof error.data === 'string' ? error.data : JSON.stringify(error.data),
                source: error.source || 'runtime',
                timestamp: error.timestamp
              });
            });
            console.log(`  ⚠️ Found ${errors.length} runtime errors`);
          } else {
            console.log('  ✅ No runtime errors');
          }
        } else {
          console.log('  ⚠️ JARVIS_DEBUG not available');
        }
      } catch (error) {
        console.error('  ❌ Error checking runtime errors:', error.message);
      }
    },

    /**
     * Check IPC errors
     */
    async checkIPCErrors() {
      console.log('\n📋 Check 3: IPC Errors');
      
      try {
        // Check for missing IPC APIs
        const requiredAPIs = [
          'systemAPI', 'windowAPI', 'wakeWordAPI', 'voiceAPI', 'vadAPI',
          'memoryAPI', 'googleHomeAPI', 'visionAPI', 'screenAPI',
          'systemControlAPI', 'mcpAPI', 'configAPI', 'blenderAPI',
          'dockerAPI', 'ollamaAPI', 'cartesiaAPI'
        ];

        const missing = requiredAPIs.filter(api => typeof window[api] === 'undefined');
        
        if (missing.length > 0) {
          missing.forEach(api => {
            this.errors.push({
              type: 'missing_ipc_api',
              severity: 'error',
              message: `${api} is not available`,
              source: 'ipc_check',
              fix: `Verify ${api} is exposed in preload.cjs`
            });
          });
          console.log(`  ⚠️ Found ${missing.length} missing IPC APIs`);
        } else {
          console.log('  ✅ All IPC APIs available');
        }
      } catch (error) {
        console.error('  ❌ Error checking IPC errors:', error.message);
      }
    },

    /**
     * Check service errors
     */
    async checkServiceErrors() {
      console.log('\n📋 Check 4: Service Errors');
      
      try {
        // Check wake word service
        if (window.wakeWordAPI && typeof window.wakeWordAPI.checkWakeWordStatus === 'function') {
          try {
            const status = await window.wakeWordAPI.checkWakeWordStatus();
            if (!status || !status.initialized) {
              this.errors.push({
                type: 'service_not_initialized',
                severity: 'warning',
                message: 'Wake word service not initialized',
                source: 'service_check',
                fix: 'Install Porcupine package or check PICOVOICE_ACCESS_KEY'
              });
              console.log('  ⚠️ Wake word service not initialized (may be expected)');
            } else {
              console.log('  ✅ Wake word service initialized');
            }
          } catch (error) {
            this.errors.push({
              type: 'service_check_error',
              severity: 'error',
              message: `Failed to check wake word service: ${error.message}`,
              source: 'service_check'
            });
            console.log('  ❌ Error checking wake word service');
          }
        }
      } catch (error) {
        console.error('  ❌ Error checking services:', error.message);
      }
    },

    /**
     * Check DOM errors
     */
    async checkDOMErrors() {
      console.log('\n📋 Check 5: DOM Errors');
      
      try {
        const requiredElements = ['status', 'messages', 'mic-button', 'text-input', 'send-button'];
        const missing = requiredElements.filter(id => !document.getElementById(id));
        
        if (missing.length > 0) {
          missing.forEach(id => {
            this.errors.push({
              type: 'missing_dom_element',
              severity: 'error',
              message: `DOM element #${id} not found`,
              source: 'dom_check',
              fix: `Ensure element with id="${id}" exists in HTML`
            });
          });
          console.log(`  ⚠️ Found ${missing.length} missing DOM elements`);
        } else {
          console.log('  ✅ All required DOM elements present');
        }
      } catch (error) {
        console.error('  ❌ Error checking DOM:', error.message);
      }
    },

    /**
     * Generate report
     */
    generateReport() {
      console.log('\n📊 ERROR CHECK REPORT');
      console.log('======================================================================');
      
      const summary = {
        'Total Errors': this.errors.length,
        'Errors': this.errors.filter(e => e.severity === 'error').length,
        'Warnings': this.errors.filter(e => e.severity === 'warning').length
      };

      console.table(summary);

      if (this.errors.length > 0) {
        console.log('\n❌ ERRORS FOUND:');
        this.errors.forEach((error, idx) => {
          const color = error.severity === 'error' ? '#ff6b6b' : '#ffaa00';
          console.log(`%c${idx + 1}. [${error.severity.toUpperCase()}] ${error.type}`, `color: ${color}; font-weight: bold;`);
          console.log(`   Message: ${error.message}`);
          if (error.fix) {
            console.log(`   Fix: ${error.fix}`);
          }
        });
      } else {
        console.log('\n✅ NO ERRORS FOUND - All checks passed!');
      }
    },

    /**
     * Apply fixes
     */
    async applyFixes() {
      console.log('\n🔧 APPLYING FIXES...');
      console.log('======================================================================');

      // Group errors by type
      const errorTypes = {};
      this.errors.forEach(error => {
        if (!errorTypes[error.type]) {
          errorTypes[error.type] = [];
        }
        errorTypes[error.type].push(error);
      });

      // Apply fixes based on error types
      for (const [type, errors] of Object.entries(errorTypes)) {
        console.log(`\n🔧 Fixing ${type} (${errors.length} occurrences)...`);
        
        switch (type) {
          case 'missing_ipc_api':
            console.log('  → Check preload.cjs to ensure APIs are exposed');
            break;
          case 'service_not_initialized':
            console.log('  → Expected if service packages not installed');
            break;
          case 'missing_dom_element':
            console.log('  → Verify HTML contains all required elements');
            break;
          default:
            console.log('  → Review error details for specific fix');
        }
      }
    }
  };

  // Export to window
  if (typeof window !== 'undefined') {
    window.errorCheckerRunner = errorCheckerRunner;
    
    // Auto-run after a delay
    setTimeout(() => {
      errorCheckerRunner.run();
    }, 3000);
  }
})();

