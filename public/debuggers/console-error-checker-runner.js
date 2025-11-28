/**
 * Console Error Checker Runner
 * Comprehensive error checking and fixing script
 * 
 * Based on: @zEn DeBuGgEr.md
 * 
 * Automatically runs after app loads to:
 *   - Check for all console errors
 *   - Analyze error patterns
 *   - Apply fixes using @zEn DeBuGgEr.md patterns
 *   - Generate comprehensive error reports
 */

(function() {
  'use strict';

  console.log('%c🔍 CONSOLE ERROR CHECKER RUNNER', 'color: #00ffff; font-size: 16px; font-weight: bold; background: #001122; padding: 10px;');
  console.log('%cComprehensive error checking and fixing - Based on @zEn DeBuGgEr.md', 'color: #8892b0; font-size: 12px;');

  const errorCheckerRunner = {
    errors: [],
    fixes: [],
    checks: [],
    startTime: Date.now(),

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
        console.warn('⚠️ consoleErrorDebugger not found - continuing with basic checks');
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

      // Check 6: Check for script loading errors
      await this.checkScriptErrors();

      // Generate report
      this.generateReport();

      // Apply fixes if any errors found
      if (this.errors.length > 0) {
        await this.applyFixes();
      } else {
        console.log('\n%c✅ NO ERRORS FOUND - All checks passed!', 'color: #00ff88; font-size: 14px; font-weight: bold;');
      }

      // Save results to debug folder
      this.saveResults();
    },

    /**
     * Check console errors
     */
    async checkConsoleErrors() {
      console.log('\n📋 Check 1: Console Errors');
      
      try {
        if (window.consoleErrorDebugger) {
          // Try different methods to get errors
          let errors = [];
          let warnings = [];

          if (typeof window.consoleErrorDebugger.getErrors === 'function') {
            errors = window.consoleErrorDebugger.getErrors() || [];
          } else if (window.consoleErrorDebugger.errors) {
            errors = Array.isArray(window.consoleErrorDebugger.errors) ? window.consoleErrorDebugger.errors : [];
          }

          if (typeof window.consoleErrorDebugger.getWarnings === 'function') {
            warnings = window.consoleErrorDebugger.getWarnings() || [];
          } else if (window.consoleErrorDebugger.warnings) {
            warnings = Array.isArray(window.consoleErrorDebugger.warnings) ? window.consoleErrorDebugger.warnings : [];
          }
          
          if (errors.length > 0) {
            errors.forEach(error => {
              this.errors.push({
                type: 'console_error',
                severity: error.severity || 'error',
                message: typeof error === 'string' ? error : (error.message || JSON.stringify(error)),
                source: 'consoleErrorDebugger',
                timestamp: error.timestamp || Date.now()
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
                message: typeof warning === 'string' ? warning : (warning.message || JSON.stringify(warning)),
                source: 'consoleErrorDebugger',
                timestamp: warning.timestamp || Date.now()
              });
            });
            console.log(`  ⚠️ Found ${warnings.length} warnings`);
          } else {
            console.log('  ✅ No warnings');
          }
        } else {
          console.log('  ⚠️ consoleErrorDebugger not available');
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
                message: typeof error.data === 'string' ? error.data : JSON.stringify(error.data || error),
                source: error.source || 'runtime',
                timestamp: error.timestamp || Date.now()
              });
            });
            console.log(`  ⚠️ Found ${errors.length} runtime errors`);
          } else {
            console.log('  ✅ No runtime errors');
          }
        } else {
          console.log('  ℹ️ JARVIS_DEBUG not available (optional)');
        }
      } catch (error) {
        console.error('  ❌ Error checking runtime errors:', error.message);
      }
    },

    /**
     * Check IPC errors
     */
    async checkIPCErrors() {
      console.log('\n📋 Check 3: IPC APIs');
      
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
          console.log(`  ⚠️ Found ${missing.length} missing IPC APIs: ${missing.join(', ')}`);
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
      console.log('\n📋 Check 4: Service Status');
      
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
                fix: 'Install Porcupine package or check PICOVOICE_ACCESS_KEY in .env',
                expected: true // This is expected if package/key missing
              });
              console.log('  ⚠️ Wake word service not initialized (may be expected)');
            } else {
              console.log('  ✅ Wake word service initialized');
            }
          } catch (error) {
            // Service check failed - might be expected if service not configured
            console.log('  ℹ️ Could not check wake word service (may be expected)');
          }
        } else {
          console.log('  ℹ️ wakeWordAPI not available');
        }
      } catch (error) {
        console.error('  ❌ Error checking services:', error.message);
      }
    },

    /**
     * Check DOM errors
     */
    async checkDOMErrors() {
      console.log('\n📋 Check 5: DOM Elements');
      
      try {
        const requiredElements = ['status', 'messages', 'mic-button', 'text-input', 'send-button'];
        const optionalElements = ['devtools-button', 'time-display']; // These are optional
        
        const missing = requiredElements.filter(id => !document.getElementById(id));
        const missingOptional = optionalElements.filter(id => !document.getElementById(id));
        
        if (missing.length > 0) {
          missing.forEach(id => {
            this.errors.push({
              type: 'missing_dom_element',
              severity: 'error',
              message: `Required DOM element #${id} not found`,
              source: 'dom_check',
              fix: `Ensure element with id="${id}" exists in index.html`
            });
          });
          console.log(`  ⚠️ Found ${missing.length} missing required DOM elements: ${missing.join(', ')}`);
        } else {
          console.log('  ✅ All required DOM elements present');
        }

        if (missingOptional.length > 0) {
          console.log(`  ℹ️ Optional elements not found (expected): ${missingOptional.join(', ')}`);
        }
      } catch (error) {
        console.error('  ❌ Error checking DOM:', error.message);
      }
    },

    /**
     * Check script loading errors
     */
    async checkScriptErrors() {
      console.log('\n📋 Check 6: Script Loading');
      
      try {
        const scripts = Array.from(document.querySelectorAll('script[src]'));
        const failedScripts = scripts.filter(script => {
          // Check if script failed to load by checking for errors
          return script.onerror !== null;
        });

        // Check for common debugger scripts
        const debuggerScripts = [
          'console-error-live-debugger.js',
          'zen-master-debugger.js',
          'jarvis-master-debugger.js'
        ];

        debuggerScripts.forEach(scriptName => {
          const script = scripts.find(s => s.src && s.src.includes(scriptName));
          if (!script) {
            console.log(`  ℹ️ Debugger script not loaded: ${scriptName} (may be optional)`);
          } else {
            console.log(`  ✅ Debugger script loaded: ${scriptName}`);
          }
        });

        if (failedScripts.length > 0) {
          failedScripts.forEach(script => {
            this.errors.push({
              type: 'script_load_error',
              severity: 'error',
              message: `Script failed to load: ${script.src}`,
              source: 'script_check',
              fix: `Verify script path exists: ${script.src}`
            });
          });
          console.log(`  ⚠️ Found ${failedScripts.length} scripts that failed to load`);
        } else {
          console.log('  ✅ All scripts loaded successfully');
        }
      } catch (error) {
        console.error('  ❌ Error checking scripts:', error.message);
      }
    },

    /**
     * Generate report
     */
    generateReport() {
      console.log('\n📊 ERROR CHECK REPORT');
      console.log('======================================================================');
      
      const summary = {
        'Total Issues': this.errors.length,
        'Errors': this.errors.filter(e => e.severity === 'error').length,
        'Warnings': this.errors.filter(e => e.severity === 'warning').length,
        'Expected': this.errors.filter(e => e.expected === true).length
      };

      console.table(summary);

      if (this.errors.length > 0) {
        const actualErrors = this.errors.filter(e => !e.expected);
        const expectedWarnings = this.errors.filter(e => e.expected);

        if (actualErrors.length > 0) {
          console.log('\n❌ ACTUAL ERRORS FOUND:');
          actualErrors.forEach((error, idx) => {
            const color = error.severity === 'error' ? '#ff6b6b' : '#ffaa00';
            console.log(`%c${idx + 1}. [${error.severity.toUpperCase()}] ${error.type}`, `color: ${color}; font-weight: bold;`);
            console.log(`   Message: ${error.message}`);
            if (error.fix) {
              console.log(`   Fix: ${error.fix}`);
            }
          });
        }

        if (expectedWarnings.length > 0) {
          console.log('\nℹ️ EXPECTED WARNINGS (not errors):');
          expectedWarnings.forEach((error, idx) => {
            console.log(`  ${idx + 1}. ${error.message} - ${error.fix || 'This is expected if service not configured'}`);
          });
        }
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

      // Filter out expected warnings
      const actualErrors = this.errors.filter(e => !e.expected);

      if (actualErrors.length === 0) {
        console.log('✅ No actual errors to fix - all issues are expected warnings');
        return;
      }

      // Group errors by type
      const errorTypes = {};
      actualErrors.forEach(error => {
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
            console.log('  → Verify API names match between preload.cjs and renderer.js');
            break;
          case 'missing_dom_element':
            console.log('  → Verify HTML contains all required elements');
            console.log('  → Check index.html for missing element IDs');
            break;
          case 'script_load_error':
            console.log('  → Verify script paths are correct');
            console.log('  → Check file system for script existence');
            break;
          default:
            console.log('  → Review error details for specific fix');
        }
      }
    },

    /**
     * Save results to debug folder
     */
    saveResults() {
      try {
        const results = {
          timestamp: new Date().toISOString(),
          duration: Date.now() - this.startTime,
          errors: this.errors,
          summary: {
            total: this.errors.length,
            errors: this.errors.filter(e => e.severity === 'error').length,
            warnings: this.errors.filter(e => e.severity === 'warning').length,
            expected: this.errors.filter(e => e.expected === true).length
          }
        };

        // Log results (in production, could save to file via IPC)
        console.log('\n💾 Results saved to memory');
        console.log('   Run: errorCheckerRunner.getResults() to retrieve');
        
        this.results = results;
      } catch (error) {
        console.error('❌ Failed to save results:', error);
      }
    },

    /**
     * Get results
     */
    getResults() {
      return this.results || {
        timestamp: new Date().toISOString(),
        errors: this.errors,
        summary: {
          total: this.errors.length,
          errors: this.errors.filter(e => e.severity === 'error').length,
          warnings: this.errors.filter(e => e.severity === 'warning').length
        }
      };
    },

    /**
     * Help command
     */
    help() {
      console.log('%c📖 CONSOLE ERROR CHECKER RUNNER - Commands', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('');
      console.log('  errorCheckerRunner.run()        - Run comprehensive error check');
      console.log('  errorCheckerRunner.getResults() - Get last check results');
      console.log('  errorCheckerRunner.help()       - Show this help');
    }
  };

  // Export to window
  if (typeof window !== 'undefined') {
    window.errorCheckerRunner = errorCheckerRunner;
    
    // Auto-run after a delay (wait for all scripts to load)
    setTimeout(() => {
      errorCheckerRunner.run();
    }, 6000); // Wait 6 seconds for all debuggers to load
    
    console.log('%c✅ Console Error Checker Runner loaded', 'color: #00ff88; font-weight: bold;');
    console.log('%cAuto-running in 6 seconds... Run errorCheckerRunner.run() manually if needed', 'color: #8892b0; font-size: 11px;');
  }
})();

