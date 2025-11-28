/**
 * IPC Syntax Error LIVE Debugger (Renderer Process)
 * 
 * Real-time syntax error detection and duplicate declaration scanner
 * that runs in the browser/renderer process to catch errors as they occur.
 * 
 * Features:
 * - Monitors console for syntax errors
 * - Detects duplicate declaration errors from IPC handlers
 * - Auto-suggests fixes
 * - Real-time error reporting
 * - Integration with existing debuggers
 */

(function() {
  'use strict';

  console.log('%c🔍 IPC Syntax Error LIVE Debugger loaded', 'color: #00ff88; font-weight: bold; font-size: 14px; background: #001122; padding: 5px;');

  const IPCSyntaxErrorLiveDebugger = {
    errors: [],
    warnings: [],
    fixes: [],
    isMonitoring: false,

    /**
     * Start monitoring for syntax errors
     */
    start() {
      if (this.isMonitoring) {
        console.warn('%c⚠️ IPC Syntax Error Debugger already monitoring', 'color: #ffaa00;');
        return;
      }

      this.isMonitoring = true;
      console.log('%c✅ IPC Syntax Error LIVE Debugger started', 'color: #00ff88; font-weight: bold;');

      // Monitor console errors
      this.monitorConsoleErrors();
      
      // Monitor IPC errors
      this.monitorIPCErrors();
      
      // Check for duplicate declaration errors in logs
      this.monitorDuplicateDeclarationErrors();
    },

    /**
     * Stop monitoring
     */
    stop() {
      this.isMonitoring = false;
      console.log('%c⏹️ IPC Syntax Error LIVE Debugger stopped', 'color: #ffaa00;');
    },

    /**
     * Monitor console for syntax errors
     */
    monitorConsoleErrors() {
      const originalError = console.error;
      const self = this;

      console.error = function(...args) {
        // Call original
        originalError.apply(console, args);

        // Check for syntax errors
        const errorMsg = args.join(' ');
        
        if (errorMsg.includes('already been declared') || 
            errorMsg.includes('SyntaxError') ||
            errorMsg.includes('Identifier') && errorMsg.includes('already')) {
          self.handleSyntaxError({
            type: 'duplicate-declaration',
            message: errorMsg,
            timestamp: new Date().toISOString(),
            stack: new Error().stack
          });
        }
      };

      // Also monitor window.onerror
      window.addEventListener('error', (event) => {
        if (event.message.includes('already been declared') ||
            event.message.includes('SyntaxError')) {
          this.handleSyntaxError({
            type: 'syntax-error',
            message: event.message,
            filename: event.filename,
            lineno: event.lineno,
            colno: event.colno,
            timestamp: new Date().toISOString()
          });
        }
      });
    },

    /**
     * Monitor IPC-related errors
     */
    monitorIPCErrors() {
      // Monitor IPC handler registration errors
      if (window.electron?.ipcRenderer) {
        // Listen for IPC errors (if available)
        window.electron.ipcRenderer.on('ipc:error', (event, errorData) => {
          if (errorData?.message?.includes('already been declared')) {
            this.handleSyntaxError({
              type: 'ipc-duplicate-declaration',
              message: errorData.message,
              file: errorData.file,
              timestamp: new Date().toISOString()
            });
          }
        });
      }

      // Monitor for IPC handler setup failures
      if (window.voiceAPI) {
        // Watch for errors when IPC handlers are accessed
        const originalInvoke = window.electron?.ipcRenderer?.invoke;
        if (originalInvoke) {
          const self = this;
          window.electron.ipcRenderer.invoke = function(...args) {
            return originalInvoke.apply(window.electron.ipcRenderer, args)
              .catch(error => {
                if (error?.message?.includes('already been declared') ||
                    error?.message?.includes('SyntaxError')) {
                  self.handleSyntaxError({
                    type: 'ipc-handler-error',
                    message: error.message,
                    channel: args[0],
                    timestamp: new Date().toISOString()
                  });
                }
                throw error;
              });
          };
        }
      }
    },

    /**
     * Monitor for duplicate declaration errors in console logs
     */
    monitorDuplicateDeclarationErrors() {
      // Check logs periodically for errors
      setInterval(() => {
        // This would check recent console logs if accessible
        // In a real implementation, you'd track console output
      }, 5000);
    },

    /**
     * Handle detected syntax error
     */
    handleSyntaxError(errorData) {
      // Avoid duplicate reports
      const errorKey = `${errorData.type}-${errorData.message}`;
      if (this.errors.find(e => e.key === errorKey)) {
        return;
      }

      errorData.key = errorKey;
      errorData.id = Date.now();
      this.errors.push(errorData);

      // Generate fix suggestion
      const fix = this.generateFixSuggestion(errorData);
      if (fix) {
        errorData.suggestedFix = fix;
        this.fixes.push({
          errorId: errorData.id,
          fix: fix
        });
      }

      // Report error
      this.reportError(errorData, fix);
    },

    /**
     * Generate fix suggestion for error
     */
    generateFixSuggestion(errorData) {
      if (errorData.message.includes('already been declared')) {
        // Extract identifier name
        const match = errorData.message.match(/Identifier '([^']+)' has already been declared/);
        if (match) {
          const identifier = match[1];
          
          // Determine type of fix needed
          if (identifier === 'ipcMain') {
            return {
              type: 'remove-duplicate-import',
              identifier: identifier,
              description: `Remove duplicate import of '${identifier}' from IPC handler file`,
              steps: [
                '1. Open the IPC handler file',
                `2. Find duplicate "import { ${identifier} } from 'electron'" statements`,
                '3. Remove all duplicate imports, keeping only the first one',
                '4. Save and restart the application'
              ],
              automatic: false
            };
          } else {
            return {
              type: 'remove-duplicate-declaration',
              identifier: identifier,
              description: `Remove duplicate declaration of '${identifier}'`,
              steps: [
                `1. Search for all declarations of '${identifier}'`,
                '2. Remove duplicate declarations, keeping only the first one',
                '3. Save and restart the application'
              ],
              automatic: false
            };
          }
        }
      }

      return null;
    },

    /**
     * Report error to console
     */
    reportError(errorData, fix) {
      console.group('%c❌ IPC Syntax Error Detected', 'color: #ff6b6b; font-weight: bold; font-size: 14px;');
      console.error('%cError:', 'color: #ff6b6b; font-weight: bold;', errorData.message);
      console.error('%cType:', 'color: #ffaa00;', errorData.type);
      console.error('%cTimestamp:', 'color: #8892b0;', errorData.timestamp);
      
      if (errorData.file) {
        console.error('%cFile:', 'color: #8892b0;', errorData.file);
      }
      if (errorData.lineno) {
        console.error('%cLine:', 'color: #8892b0;', errorData.lineno);
      }

      if (fix) {
        console.group('%c💡 Suggested Fix:', 'color: #00d9ff; font-weight: bold;');
        console.log(`%c${fix.description}`, 'color: #00ff88;');
        console.group('%cSteps:', 'color: #00d9ff;');
        fix.steps.forEach(step => {
          console.log(`%c${step}`, 'color: #8892b0;');
        });
        console.groupEnd();
        console.groupEnd();
      }

      console.groupEnd();

      // Show notification
      this.showNotification(errorData, fix);
    },

    /**
     * Show visual notification
     */
    showNotification(errorData, fix) {
      // Create notification element
      const notification = document.createElement('div');
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #1e1e1e;
        border: 2px solid #ff6b6b;
        border-radius: 8px;
        padding: 15px;
        max-width: 400px;
        z-index: 10000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.5);
        font-family: 'Courier New', monospace;
        font-size: 12px;
      `;

      notification.innerHTML = `
        <div style="color: #ff6b6b; font-weight: bold; margin-bottom: 10px;">
          ❌ IPC Syntax Error
        </div>
        <div style="color: #ffffff; margin-bottom: 10px;">
          ${errorData.message.substring(0, 100)}${errorData.message.length > 100 ? '...' : ''}
        </div>
        ${fix ? `
          <div style="color: #00d9ff; margin-top: 10px; font-size: 11px;">
            💡 ${fix.description}
          </div>
        ` : ''}
        <button id="close-notification" style="
          margin-top: 10px;
          padding: 5px 10px;
          background: #ff6b6b;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
        ">Close</button>
      `;

      document.body.appendChild(notification);

      // Auto-remove after 10 seconds
      setTimeout(() => {
        if (notification.parentNode) {
          notification.remove();
        }
      }, 10000);

      // Close button
      notification.querySelector('#close-notification').addEventListener('click', () => {
        notification.remove();
      });
    },

    /**
     * Get error report
     */
    getReport() {
      return {
        errors: this.errors,
        warnings: this.warnings,
        fixes: this.fixes,
        timestamp: new Date().toISOString()
      };
    },

    /**
     * Print error report
     */
    printReport() {
      console.group('%c📊 IPC Syntax Error Report', 'color: #00d9ff; font-weight: bold; font-size: 16px;');
      console.log(`Total Errors: ${this.errors.length}`);
      console.log(`Total Warnings: ${this.warnings.length}`);
      console.log(`Total Fixes Suggested: ${this.fixes.length}`);
      console.log('');
      
      if (this.errors.length > 0) {
        console.group('%cErrors:', 'color: #ff6b6b; font-weight: bold;');
        this.errors.forEach((error, index) => {
          console.group(`%cError ${index + 1}:`, 'color: #ff6b6b;');
          console.error('Message:', error.message);
          console.error('Type:', error.type);
          console.error('Timestamp:', error.timestamp);
          if (error.suggestedFix) {
            console.log('💡 Suggested Fix:', error.suggestedFix.description);
          }
          console.groupEnd();
        });
        console.groupEnd();
      }

      console.groupEnd();
    },

    /**
     * Clear all errors
     */
    clear() {
      this.errors = [];
      this.warnings = [];
      this.fixes = [];
      console.log('%c🧹 IPC Syntax Error Debugger cleared', 'color: #00ff88;');
    },

    /**
     * Help command
     */
    help() {
      console.log('%c📚 IPC Syntax Error LIVE Debugger - Commands', 'color: #00d9ff; font-weight: bold; font-size: 14px;');
      console.log('');
      console.log('%cAvailable Commands:', 'color: #00ff88; font-weight: bold;');
      console.log('  ipcSyntaxDebugger.start()        - Start monitoring for errors');
      console.log('  ipcSyntaxDebugger.stop()         - Stop monitoring');
      console.log('  ipcSyntaxDebugger.printReport()  - Print error report');
      console.log('  ipcSyntaxDebugger.getReport()    - Get error report (JSON)');
      console.log('  ipcSyntaxDebugger.clear()        - Clear all errors');
      console.log('  ipcSyntaxDebugger.help()         - Show this help');
    }
  };

  // Auto-start if configured
  if (window.autoStartIPCSyntaxDebugger !== false) {
    // Wait a bit for console to be ready
    setTimeout(() => {
      IPCSyntaxErrorLiveDebugger.start();
    }, 1000);
  }

  // Expose to window
  window.ipcSyntaxErrorDebugger = IPCSyntaxErrorLiveDebugger;

  console.log('%c✅ IPC Syntax Error LIVE Debugger ready', 'color: #00ff88;');
  console.log('%c💡 Run: ipcSyntaxErrorDebugger.help() for commands', 'color: #8892b0; font-size: 11px;');
})();
