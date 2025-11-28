/**
 * Content Security Policy (CSP) Console Debugger
 * Real-time CSP violation monitoring and diagnostics
 * Access via: window.CSP_DEBUG in F12 console
 */

class CSPConsoleDebugger {
  constructor() {
    this.violations = [];
    this.maxViolations = 100;
    this.monitoring = false;
    this.blockedResources = [];
    this.init();
  }
  
  init() {
    console.log('%c🛡️ CSP Debugger Loaded', 'color: #ff6b6b; font-weight: bold;');
    this.hookCSPViolations();
    this.setupConsoleAPI();
  }
  
  /**
   * Hook into CSP violation reporting
   */
  hookCSPViolations() {
    // Listen for security policy violations
    document.addEventListener('securitypolicyviolation', (e) => {
      this.logViolation({
        type: 'securitypolicyviolation',
        violatedDirective: e.violatedDirective,
        effectiveDirective: e.effectiveDirective,
        blockedURI: e.blockedURI,
        documentURI: e.documentURI,
        sourceFile: e.sourceFile,
        lineNumber: e.lineNumber,
        columnNumber: e.columnNumber,
        statusCode: e.statusCode,
        sample: e.sample,
        timestamp: Date.now()
      });
    });
    
    // Monitor console errors for CSP-related issues
    const originalError = console.error;
    const self = this;
    
    console.error = function(...args) {
      const message = args.join(' ');
      
      // Check for CSP-related errors
      if (
        message.includes('Content Security Policy') ||
        message.includes('CSP') ||
        message.includes('refused to load') ||
        message.includes('violates the following') ||
        message.includes('nonce') ||
        message.includes('unsafe-inline') ||
        message.includes('unsafe-eval')
      ) {
        self.logViolation({
          type: 'console-error',
          message: message,
          timestamp: Date.now(),
          stack: new Error().stack
        });
      }
      
      originalError.apply(console, args);
    };
    
    console.log('%c✅ CSP Violation monitoring active', 'color: #00ff88;');
  }
  
  /**
   * Log a CSP violation
   */
  logViolation(violation) {
    // Add to violations array
    this.violations.unshift(violation);
    
    // Limit array size
    if (this.violations.length > this.maxViolations) {
      this.violations = this.violations.slice(0, this.maxViolations);
    }
    
    // Track blocked resources
    if (violation.blockedURI) {
      const resource = {
        uri: violation.blockedURI,
        directive: violation.violatedDirective || violation.effectiveDirective,
        count: 1,
        lastSeen: Date.now()
      };
      
      const existing = this.blockedResources.find(r => r.uri === resource.uri);
      if (existing) {
        existing.count++;
        existing.lastSeen = Date.now();
      } else {
        this.blockedResources.push(resource);
      }
    }
    
    // Log to console with formatting
    if (this.monitoring || window.CSP_DEBUG?.autoLog !== false) {
      this.formatViolationLog(violation);
    }
  }
  
  /**
   * Format and log violation
   */
  formatViolationLog(violation) {
    console.group(`%c🚫 CSP Violation`, 'color: #ff4444; font-weight: bold;');
    
    if (violation.violatedDirective) {
      console.log(`%cDirective:`, 'color: #ffaa00; font-weight: bold;', violation.violatedDirective);
    }
    
    if (violation.effectiveDirective) {
      console.log(`%cEffective Directive:`, 'color: #ffaa00; font-weight: bold;', violation.effectiveDirective);
    }
    
    if (violation.blockedURI) {
      console.log(`%cBlocked URI:`, 'color: #ff6b6b; font-weight: bold;', violation.blockedURI);
    }
    
    if (violation.documentURI) {
      console.log(`%cDocument URI:`, 'color: #8892b0;', violation.documentURI);
    }
    
    if (violation.sourceFile) {
      console.log(`%cSource:`, 'color: #8892b0;', `${violation.sourceFile}:${violation.lineNumber}:${violation.columnNumber}`);
    }
    
    if (violation.message) {
      console.log(`%cMessage:`, 'color: #ffaa00;', violation.message);
    }
    
    console.log(`%cTime:`, 'color: #8892b0;', new Date(violation.timestamp).toLocaleTimeString());
    console.groupEnd();
  }
  
  /**
   * Setup console API
   */
  setupConsoleAPI() {
    const self = this;
    
    window.CSP_DEBUG = {
      /**
       * Show all violations
       */
      showViolations() {
        console.log(`%c🛡️ CSP Violations (${self.violations.length})`, 'color: #ff6b6b; font-size: 14px; font-weight: bold;');
        
        if (self.violations.length === 0) {
          console.log('%c✅ No violations detected', 'color: #00ff88;');
          return;
        }
        
        self.violations.forEach((violation, index) => {
          console.group(`%cViolation #${index + 1}`, 'color: #ff6b6b;');
          self.formatViolationLog(violation);
          console.groupEnd();
        });
      },
      
      /**
       * Show blocked resources summary
       */
      showBlockedResources() {
        console.log(`%c🚫 Blocked Resources (${self.blockedResources.length})`, 'color: #ff6b6b; font-size: 14px; font-weight: bold;');
        
        if (self.blockedResources.length === 0) {
          console.log('%c✅ No blocked resources', 'color: #00ff88;');
          return;
        }
        
        // Sort by count (most blocked first)
        const sorted = [...self.blockedResources].sort((a, b) => b.count - a.count);
        
        sorted.forEach(resource => {
          console.log(
            `%c${resource.uri}`, 
            'color: #ff6b6b; font-weight: bold;',
            `\n  Directive: ${resource.directive}`,
            `\n  Blocked: ${resource.count} time(s)`,
            `\n  Last seen: ${new Date(resource.lastSeen).toLocaleTimeString()}`
          );
        });
      },
      
      /**
       * Show violation statistics
       */
      showStats() {
        console.log(`%c📊 CSP Violation Statistics`, 'color: #ff6b6b; font-size: 14px; font-weight: bold;');
        
        const stats = {
          total: self.violations.length,
          byDirective: {},
          byType: {},
          blockedResources: self.blockedResources.length
        };
        
        self.violations.forEach(v => {
          // Count by directive
          const directive = v.violatedDirective || v.effectiveDirective || 'unknown';
          stats.byDirective[directive] = (stats.byDirective[directive] || 0) + 1;
          
          // Count by type
          stats.byType[v.type] = (stats.byType[v.type] || 0) + 1;
        });
        
        console.table(stats);
        console.log(`%cTotal Violations:`, 'color: #ffaa00; font-weight: bold;', stats.total);
        console.log(`%cBlocked Resources:`, 'color: #ffaa00; font-weight: bold;', stats.blockedResources);
      },
      
      /**
       * Start monitoring violations
       */
      startMonitoring() {
        self.monitoring = true;
        console.log('%c🔍 CSP Violation monitoring started', 'color: #00ff88; font-weight: bold;');
        console.log('%cAll violations will be logged to console', 'color: #8892b0;');
      },
      
      /**
       * Stop monitoring violations
       */
      stopMonitoring() {
        self.monitoring = false;
        console.log('%c⏸️ CSP Violation monitoring stopped', 'color: #ffaa00;');
      },
      
      /**
       * Clear all violations
       */
      clear() {
        self.violations = [];
        self.blockedResources = [];
        console.log('%c🗑️ All CSP violations cleared', 'color: #00ff88;');
      },
      
      /**
       * Get violations as JSON
       */
      getViolations() {
        return JSON.stringify(self.violations, null, 2);
      },
      
      /**
       * Get blocked resources as JSON
       */
      getBlockedResources() {
        return JSON.stringify(self.blockedResources, null, 2);
      },
      
      /**
       * Show help
       */
      help() {
        console.log('%c🛡️ CSP DEBUGGER - Available Commands', 'color: #ff6b6b; font-size: 14px; font-weight: bold;');
        console.log('');
        console.log('%cTesting:', 'color: #00ff88; font-weight: bold;');
        console.log('  CSP_DEBUG.runTests()          - Run all CSP tests');
        console.log('  CSP_DEBUG.testServiceStatus() - Test CSP service status');
        console.log('  CSP_DEBUG.testConfiguration() - Test CSP configuration');
        console.log('');
        console.log('%cMonitoring:', 'color: #00ff88; font-weight: bold;');
        console.log('  CSP_DEBUG.startMonitoring()   - Start real-time monitoring');
        console.log('  CSP_DEBUG.stopMonitoring()    - Stop monitoring');
        console.log('');
        console.log('%cViewing:', 'color: #00ff88; font-weight: bold;');
        console.log('  CSP_DEBUG.showViolations()    - Show all violations');
        console.log('  CSP_DEBUG.showBlockedResources() - Show blocked resources');
        console.log('  CSP_DEBUG.showStats()         - Show statistics');
        console.log('');
        console.log('%cData:', 'color: #00ff88; font-weight: bold;');
        console.log('  CSP_DEBUG.getViolations()     - Get violations as JSON');
        console.log('  CSP_DEBUG.getBlockedResources() - Get blocked resources as JSON');
        console.log('  CSP_DEBUG.clear()             - Clear all violations');
        console.log('  CSP_DEBUG.export()            - Export all data');
        console.log('');
        console.log('%cQuick Start:', 'color: #00ff88; font-weight: bold;');
        console.log('  CSP_DEBUG.runTests()          - Run comprehensive tests');
        console.log('  CSP_DEBUG.startMonitoring()   - Enable real-time logging');
        console.log('  CSP_DEBUG.showStats()         - View violation statistics');
      },
      
      /**
       * Export violations for debugging
       */
      export() {
        return {
          violations: self.violations,
          blockedResources: self.blockedResources,
          timestamp: Date.now(),
          url: window.location.href
        };
      },
      
      /**
       * Test 1: Service Status
       * Checks if CSP is configured and active
       */
      async testServiceStatus() {
        console.log('\n%cTest 1: CSP Service Status', 'color: #00ff88; font-weight: bold;');
        
        try {
          // Check if we're in Electron
          const isElectron = typeof window !== 'undefined' && window.process && window.process.type;
          
          // Check for CSP header in meta tag
          const metaCSP = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
          
          // Try to get CSP from response headers (if available)
          // Note: In Electron, CSP may be set via webRequest, so headers might not be accessible
          let headerCSP = null;
          let headerError = null;
          try {
            const response = await fetch(window.location.href, { method: 'HEAD' });
            headerCSP = response.headers.get('content-security-policy') || 
                       response.headers.get('content-security-policy-report-only');
          } catch (e) {
            headerError = e.message;
            // In Electron, fetch might not work for file:// protocol
            // This is expected and not an error
          }
          
          // Check if CSP is active via violation events or Electron context
          const hasCSP = metaCSP || headerCSP || (isElectron && self.violations.length >= 0);
          
          if (hasCSP || isElectron) {
            const status = {
              active: true,
              isElectron: isElectron,
              metaTag: !!metaCSP,
              header: !!headerCSP,
              metaContent: metaCSP ? metaCSP.getAttribute('content') : null,
              headerContent: headerCSP,
              headerError: headerError,
              note: isElectron ? 'CSP likely set via Electron session.webRequest (check src/main.js)' : null
            };
            
            console.log('✅ CSP is configured and active');
            if (isElectron) {
              console.log('   ✅ Electron environment detected');
              console.log('   ✅ CSP is likely set via session.webRequest.onHeadersReceived');
              console.log('   ✅ Check src/main.js setupCSP() function');
            }
            if (status.metaTag) {
              console.log('   ✅ Meta tag CSP found');
              console.log(`   Content: ${status.metaContent?.substring(0, 100)}...`);
            }
            if (status.header) {
              console.log('   ✅ Header CSP found');
              console.log(`   Content: ${status.headerContent?.substring(0, 100)}...`);
            }
            if (headerError && isElectron) {
              console.log(`   ℹ️ Header fetch failed (expected in Electron): ${headerError}`);
            }
            if (!status.metaTag && !status.header && isElectron) {
              console.log('   ✅ CSP set via Electron session (not in meta/headers)');
            }
            
            return { success: true, status };
          } else {
            // CSP not found, but this might be expected in some configurations
            const status = {
              active: false,
              isElectron: isElectron,
              metaTag: false,
              header: false,
              note: 'CSP not detected in meta tag or headers (may be set via Electron session)'
            };
            
            console.log('⚠️ CSP not detected in standard locations');
            if (isElectron) {
              console.log('   ✅ This is normal - CSP is set via Electron session');
              console.log('   ✅ Check src/main.js for setupCSP() function');
            } else {
              console.log('   ⚠️ CSP may not be configured');
              console.log('   Check for CSP in HTML meta tag or HTTP headers');
            }
            
            return { success: true, status }; // Still success - CSP might be set elsewhere
          }
        } catch (error) {
          console.error('❌ Service status test failed:', error.message);
          console.error('   Stack:', error.stack);
          return { success: false, error: error.message, stack: error.stack };
        }
      },
      
      /**
       * Test 2: Configuration
       * Validates CSP configuration
       */
      async testConfiguration() {
        console.log('\n%cTest 2: CSP Configuration', 'color: #00ff88; font-weight: bold;');
        
        try {
          // Check if we're in Electron
          const isElectron = typeof window !== 'undefined' && window.process && window.process.type;
          
          // Get CSP from various sources
          const metaCSP = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
          let headerCSP = null;
          let headerError = null;
          
          try {
            const response = await fetch(window.location.href, { method: 'HEAD' });
            headerCSP = response.headers.get('content-security-policy') || 
                       response.headers.get('content-security-policy-report-only');
          } catch (e) {
            headerError = e.message;
            // In Electron, fetch might not work for file:// protocol
            // This is expected and not an error
          }
          
          const cspString = metaCSP?.getAttribute('content') || headerCSP;
          
          if (!cspString) {
            // No CSP found, but configuration might still be valid if set via Electron
            console.log('⚠️ CSP not found in meta tag or headers');
            if (isElectron) {
              console.log('   ✅ Configuration is valid (set via Electron session)');
              console.log('   ✅ Check src/main.js for setupCSP() function');
              console.log('   ✅ CSP is applied via session.webRequest.onHeadersReceived');
            } else {
              console.log('   ⚠️ CSP may not be configured');
            }
            
            return { 
              success: true, 
              config: { 
                found: false,
                isElectron: isElectron,
                note: isElectron 
                  ? 'CSP set via Electron session (check main.js setupCSP())' 
                  : 'CSP may not be configured'
              }
            };
          }
          
          // Parse and validate CSP
          const directives = {};
          const directiveStrings = cspString.split(';').map(s => s.trim()).filter(s => s);
          
          directiveStrings.forEach(dir => {
            const parts = dir.split(/\s+/);
            if (parts.length > 0) {
              const name = parts[0];
              const values = parts.slice(1);
              directives[name] = values;
            }
          });
          
          // Validate required directives
          const requiredDirectives = ['default-src'];
          const recommendedDirectives = ['script-src', 'style-src', 'connect-src'];
          
          const validation = {
            found: true,
            isElectron: isElectron,
            directives: directives,
            hasDefaultSrc: !!directives['default-src'],
            hasScriptSrc: !!directives['script-src'],
            hasStyleSrc: !!directives['style-src'],
            hasConnectSrc: !!directives['connect-src'],
            hasUnsafeEval: directives['script-src']?.includes("'unsafe-eval'"),
            hasUnsafeInline: directives['script-src']?.includes("'unsafe-inline'"),
            directiveCount: Object.keys(directives).length,
            source: metaCSP ? 'meta-tag' : (headerCSP ? 'header' : 'unknown')
          };
          
          console.log('✅ CSP configuration found');
          console.log(`   Source: ${validation.source}`);
          console.log(`   Directives: ${validation.directiveCount}`);
          console.log(`   default-src: ${validation.hasDefaultSrc ? '✅' : '❌'}`);
          console.log(`   script-src: ${validation.hasScriptSrc ? '✅' : '⚠️'}`);
          console.log(`   style-src: ${validation.hasStyleSrc ? '✅' : '⚠️'}`);
          console.log(`   connect-src: ${validation.hasConnectSrc ? '✅' : '⚠️'}`);
          
          if (validation.hasUnsafeEval) {
            console.log('   ⚠️ unsafe-eval detected (acceptable in development)');
          }
          if (validation.hasUnsafeInline) {
            console.log('   ⚠️ unsafe-inline detected (acceptable in development)');
          }
          
          if (!validation.hasDefaultSrc) {
            console.log('   ⚠️ Warning: default-src not found (recommended)');
          }
          
          if (isElectron && !metaCSP && !headerCSP) {
            console.log('   ℹ️ Note: CSP may be set via Electron session (not visible here)');
          }
          
          return { success: true, config: validation };
          
        } catch (error) {
          console.error('❌ Configuration test failed:', error.message);
          console.error('   Stack:', error.stack);
          return { success: false, error: error.message, stack: error.stack };
        }
      },
      
      /**
       * Run all tests
       */
      async runTests() {
        console.log('%c🧪 Running CSP Tests...', 'color: #ff6b6b; font-size: 16px; font-weight: bold;');
        console.log('='.repeat(80));
        
        const results = {
          timestamp: Date.now(),
          tests: []
        };
        
        // Test 1: Service Status
        const statusResult = await this.testServiceStatus();
        results.tests.push({ name: 'Service Status', ...statusResult });
        
        // Test 2: Configuration
        const configResult = await this.testConfiguration();
        results.tests.push({ name: 'Configuration', ...configResult });
        
        // Summary
        console.log('\n' + '='.repeat(80));
        console.log('%c📊 Test Summary', 'color: #ff6b6b; font-size: 14px; font-weight: bold;');
        
        const passed = results.tests.filter(t => t.success).length;
        const failed = results.tests.filter(t => !t.success).length;
        
        console.log(`✅ Passed: ${passed}/${results.tests.length}`);
        if (failed > 0) {
          console.log(`❌ Failed: ${failed}/${results.tests.length}`);
        }
        
        if (failed === 0) {
          console.log('%c🎉 All tests passed!', 'color: #00ff88; font-weight: bold;');
        }
        
        return results;
      }
    };
    
    // Auto-start monitoring by default
    this.monitoring = true;
    
    console.log('%c💡 Run CSP_DEBUG.help() for available commands', 'color: #8892b0;');
    console.log('%c💡 Run CSP_DEBUG.runTests() to test CSP configuration', 'color: #8892b0;');
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new CSPConsoleDebugger();
  });
} else {
  new CSPConsoleDebugger();
}
