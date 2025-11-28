/**
 * Cartesia Disconnect Debugger
 * Live debugging tool for Cartesia IPC disconnect issues
 * 
 * ISSUES ADDRESSED:
 * - TypeError: cartesiaClient.disconnect is not a function
 * - Method name mismatch (disconnect vs destroy)
 * - Async cleanup errors
 * 
 * Access via: window.CARTESIA_DISCONNECT_DEBUG in F12 console
 */

class CartesiaDisconnectDebugger {
  constructor() {
    this.errors = [];
    this.warnings = [];
    this.fixes = [];
    this.testResults = [];
    this.init();
  }
  
  init() {
    console.log('%c🔌 Cartesia Disconnect Debugger Loaded', 'color: #ff6b6b; font-weight: bold;');
    console.log('%c   Use CARTESIA_DISCONNECT_DEBUG.help() for available commands', 'color: #8892b0;');
    
    // Auto-detect issues on load
    this.detectIssues();
  }
  
  help() {
    console.log('%c📖 Cartesia Disconnect Debugger - Available Commands:', 'color: #ff6b6b; font-weight: bold;');
    console.log(`
%cCore Methods:
  .detectIssues()          - Detect all disconnect-related issues
  .testDisconnect()        - Test disconnect functionality
  .testDestroy()           - Test destroy method (correct method)
  .verifyMethods()         - Verify available methods on client
  .checkIPC()              - Check IPC handler registration
  .getReport()             - Get comprehensive diagnostic report

%cDiagnostic Methods:
  .getErrors()             - Get all detected errors
  .getWarnings()           - Get all warnings
  .getFixes()              - Get suggested fixes
  .getTestResults()        - Get test execution results

%cUtility Methods:
  .clear()                 - Clear all logs and results
  .export()                - Export diagnostic report as JSON
    `, 'color: #4fc3f7;', 'color: #81c784;', 'color: #ffb74d;');
  }
  
  /**
   * Detect all disconnect-related issues
   */
  async detectIssues() {
    this.errors = [];
    this.warnings = [];
    this.fixes = [];
    
    console.log('%c🔍 Detecting Cartesia disconnect issues...', 'color: #4fc3f7;');
    
    // Check 1: API availability
    if (!window.cartesiaAPI) {
      this.errors.push({
        type: 'API_UNAVAILABLE',
        message: 'Cartesia API not available in window object',
        severity: 'high',
        fix: 'Ensure Cartesia IPC handlers are registered and service is initialized'
      });
      console.error('%c❌ Cartesia API not available', 'color: #ff4444;');
      return;
    }
    
    // Check 2: Disconnect method availability
    if (typeof window.cartesiaAPI.disconnect !== 'function') {
      this.warnings.push({
        type: 'DISCONNECT_METHOD_MISSING',
        message: 'disconnect() method not available on cartesiaAPI',
        severity: 'medium',
        note: 'This is expected - the correct method is destroy() in the service'
      });
    }
    
    // Check 3: Verify IPC handler
    try {
      const status = await window.cartesiaAPI.getStatus();
      if (status && status.success) {
        console.log('%c✅ Cartesia IPC handler is working', 'color: #00ff88;');
      } else {
        this.errors.push({
          type: 'IPC_HANDLER_ERROR',
          message: 'Cartesia IPC handler returned error',
          severity: 'high',
          details: status
        });
      }
    } catch (error) {
      this.errors.push({
        type: 'IPC_HANDLER_EXCEPTION',
        message: 'Exception when calling Cartesia IPC handler',
        severity: 'high',
        error: error.message,
        stack: error.stack
      });
    }
    
    // Check 4: Method name verification
    this.verifyMethods();
    
    console.log('%c✅ Issue detection complete', 'color: #00ff88;');
    console.log(`   Found ${this.errors.length} errors, ${this.warnings.length} warnings`);
  }
  
  /**
   * Verify available methods on Cartesia client
   */
  async verifyMethods() {
    console.log('%c🔍 Verifying Cartesia client methods...', 'color: #4fc3f7;');
    
    try {
      // Check if we can get status (indicates IPC is working)
      const status = await window.cartesiaAPI.getStatus();
      
      if (status && status.success) {
        console.log('%c✅ Cartesia IPC is accessible', 'color: #00ff88;');
        console.log('%c📊 Status:', 'color: #4fc3f7;', status.status);
        
        // Note: We can't directly access the service object from renderer
        // But we can verify the IPC handler works correctly
        this.fixes.push({
          type: 'METHOD_VERIFICATION',
          message: 'IPC handler is working correctly',
          note: 'The disconnect() error was fixed by using destroy() method in IPC handler',
          location: 'ipc/cartesia-ipc-handlers.js',
          lines: [195, 111, 619]
        });
      }
    } catch (error) {
      this.errors.push({
        type: 'METHOD_VERIFICATION_FAILED',
        message: 'Failed to verify methods',
        error: error.message
      });
    }
  }
  
  /**
   * Test disconnect functionality
   */
  async testDisconnect() {
    console.log('%c🧪 Testing disconnect functionality...', 'color: #4fc3f7;');
    
    const testResult = {
      timestamp: Date.now(),
      test: 'disconnect',
      success: false,
      error: null,
      details: {}
    };
    
    try {
      if (!window.cartesiaAPI) {
        throw new Error('Cartesia API not available');
      }
      
      // First, check if connected
      const statusBefore = await window.cartesiaAPI.getStatus();
      testResult.details.statusBefore = statusBefore;
      
      if (statusBefore && statusBefore.success) {
        console.log('%c📊 Status before disconnect:', 'color: #4fc3f7;', statusBefore.status);
      }
      
      // Attempt disconnect
      const result = await window.cartesiaAPI.disconnect();
      testResult.details.result = result;
      
      if (result && result.success) {
        testResult.success = true;
        console.log('%c✅ Disconnect test passed', 'color: #00ff88;');
        
        // Check status after
        const statusAfter = await window.cartesiaAPI.getStatus();
        testResult.details.statusAfter = statusAfter;
        console.log('%c📊 Status after disconnect:', 'color: #4fc3f7;', statusAfter);
      } else {
        testResult.error = result?.error || 'Disconnect returned failure';
        console.error('%c❌ Disconnect test failed:', 'color: #ff4444;', result);
      }
      
    } catch (error) {
      testResult.error = error.message;
      testResult.stack = error.stack;
      console.error('%c❌ Disconnect test exception:', 'color: #ff4444;', error);
      
      // Check if it's the specific disconnect() method error
      if (error.message && error.message.includes('disconnect is not a function')) {
        this.errors.push({
          type: 'DISCONNECT_METHOD_ERROR',
          message: 'disconnect() method not found - this should be fixed in IPC handler',
          severity: 'high',
          fix: 'IPC handler should call destroy() instead of disconnect()',
          location: 'ipc/cartesia-ipc-handlers.js:195'
        });
      }
    }
    
    this.testResults.push(testResult);
    return testResult;
  }
  
  /**
   * Test destroy method (correct method)
   */
  async testDestroy() {
    console.log('%c🧪 Testing destroy method (correct method)...', 'color: #4fc3f7;');
    
    const testResult = {
      timestamp: Date.now(),
      test: 'destroy',
      success: false,
      error: null,
      details: {}
    };
    
    try {
      // Note: destroy() is not exposed via IPC, it's called internally
      // This test verifies that disconnect IPC handler works correctly
      const statusBefore = await window.cartesiaAPI.getStatus();
      testResult.details.statusBefore = statusBefore;
      
      // Test disconnect (which internally calls destroy())
      const result = await window.cartesiaAPI.disconnect();
      testResult.details.result = result;
      
      if (result && result.success) {
        testResult.success = true;
        console.log('%c✅ Destroy method test passed (via disconnect IPC)', 'color: #00ff88;');
      } else {
        testResult.error = result?.error || 'Disconnect IPC handler failed';
        console.error('%c❌ Destroy method test failed:', 'color: #ff4444;', result);
      }
      
    } catch (error) {
      testResult.error = error.message;
      testResult.stack = error.stack;
      console.error('%c❌ Destroy method test exception:', 'color: #ff4444;', error);
    }
    
    this.testResults.push(testResult);
    return testResult;
  }
  
  /**
   * Check IPC handler registration
   */
  async checkIPC() {
    console.log('%c🔍 Checking IPC handler registration...', 'color: #4fc3f7;');
    
    const checks = {
      apiAvailable: !!window.cartesiaAPI,
      methodsAvailable: {},
      handlersWorking: false
    };
    
    if (window.cartesiaAPI) {
      // Check available methods
      const methods = ['connect', 'disconnect', 'getStatus', 'getStats'];
      methods.forEach(method => {
        checks.methodsAvailable[method] = typeof window.cartesiaAPI[method] === 'function';
      });
      
      // Test handler
      try {
        const status = await window.cartesiaAPI.getStatus();
        checks.handlersWorking = status && status.success;
      } catch (error) {
        checks.error = error.message;
      }
    }
    
    console.log('%c📊 IPC Handler Check Results:', 'color: #4fc3f7;', checks);
    return checks;
  }
  
  /**
   * Get comprehensive diagnostic report
   */
  getReport() {
    const report = {
      timestamp: Date.now(),
      errors: this.errors,
      warnings: this.warnings,
      fixes: this.fixes,
      testResults: this.testResults,
      summary: {
        totalErrors: this.errors.length,
        totalWarnings: this.warnings.length,
        totalFixes: this.fixes.length,
        totalTests: this.testResults.length,
        testsPassed: this.testResults.filter(t => t.success).length,
        testsFailed: this.testResults.filter(t => !t.success).length
      }
    };
    
    console.log('%c📊 Cartesia Disconnect Diagnostic Report', 'color: #ff6b6b; font-weight: bold;');
    console.table(report.summary);
    
    if (report.errors.length > 0) {
      console.log('%c❌ Errors:', 'color: #ff4444; font-weight: bold;');
      report.errors.forEach((error, i) => {
        console.log(`%c  ${i + 1}. ${error.type}: ${error.message}`, 'color: #ff4444;');
        if (error.fix) {
          console.log(`     Fix: ${error.fix}`, 'color: #ffaa00;');
        }
      });
    }
    
    if (report.warnings.length > 0) {
      console.log('%c⚠️ Warnings:', 'color: #ffaa00; font-weight: bold;');
      report.warnings.forEach((warning, i) => {
        console.log(`%c  ${i + 1}. ${warning.type}: ${warning.message}`, 'color: #ffaa00;');
      });
    }
    
    if (report.fixes.length > 0) {
      console.log('%c✅ Fixes Applied:', 'color: #00ff88; font-weight: bold;');
      report.fixes.forEach((fix, i) => {
        console.log(`%c  ${i + 1}. ${fix.type}: ${fix.message}`, 'color: #00ff88;');
        if (fix.location) {
          console.log(`     Location: ${fix.location}`, 'color: #8892b0;');
        }
      });
    }
    
    return report;
  }
  
  /**
   * Get errors
   */
  getErrors() {
    return this.errors;
  }
  
  /**
   * Get warnings
   */
  getWarnings() {
    return this.warnings;
  }
  
  /**
   * Get fixes
   */
  getFixes() {
    return this.fixes;
  }
  
  /**
   * Get test results
   */
  getTestResults() {
    return this.testResults;
  }
  
  /**
   * Clear all logs and results
   */
  clear() {
    this.errors = [];
    this.warnings = [];
    this.fixes = [];
    this.testResults = [];
    console.log('%c🧹 Cleared all debugger logs', 'color: #4fc3f7;');
  }
  
  /**
   * Export diagnostic report as JSON
   */
  export() {
    const report = this.getReport();
    const json = JSON.stringify(report, null, 2);
    console.log('%c📄 Diagnostic Report (JSON):', 'color: #4fc3f7;');
    console.log(json);
    return json;
  }
}

// Initialize and expose globally
if (typeof window !== 'undefined') {
  window.CARTESIA_DISCONNECT_DEBUG = new CartesiaDisconnectDebugger();
  console.log('%c✅ Cartesia Disconnect Debugger ready!', 'color: #00ff88;');
  console.log('%c   Use CARTESIA_DISCONNECT_DEBUG.help() for commands', 'color: #8892b0;');
}

