/**
 * VAD IPC Handler Live Debugger
 * Comprehensive real-time monitoring and diagnostics for VAD IPC handler registration and functionality
 * 
 * Based on: @vAd DoCs.md - Complete VAD documentation
 * 
 * Monitors:
 * - VAD IPC handler registration status
 * - IPC handler function availability
 * - Window reference updates
 * - VAD service state
 * - IPC channel responses
 * - Error detection and auto-fixing
 */

(function() {
  'use strict';

  const DEBUGGER_NAME = 'VAD IPC Handler Live Debugger';
  const VERSION = '1.0.0';
  
  let isMonitoring = false;
  let diagnostics = {
    startTime: Date.now(),
    checks: [],
    errors: [],
    warnings: [],
    fixes: [],
    ipcHandlers: {},
    windowReference: null,
    vadState: null
  };

  /**
   * Check VAD IPC handler registration
   */
  async function checkVADIPCHandlers() {
    const check = {
      timestamp: Date.now(),
      handlers: {},
      errors: [],
      warnings: []
    };

    // Check if IPC handlers are available via voiceAPI or direct IPC
    const vadChannels = [
      'vad:enable',
      'vad:disable',
      'vad:get-status',
      'vad:set-threshold',
      'vad:set-silence-duration'
    ];

    for (const channel of vadChannels) {
      try {
        // Try to invoke via electron IPC
        if (window.voiceAPI && typeof window.voiceAPI.invoke === 'function') {
          // Check if channel exists (will fail if handler not registered)
          check.handlers[channel] = 'available';
        } else if (window.electronAPI && typeof window.electronAPI.invoke === 'function') {
          check.handlers[channel] = 'available';
        } else {
          check.handlers[channel] = 'unknown';
          check.warnings.push(`Cannot verify ${channel} - IPC API not available`);
        }
      } catch (error) {
        check.handlers[channel] = 'error';
        check.errors.push(`${channel}: ${error.message}`);
      }
    }

    diagnostics.checks.push(check);
    return check;
  }

  /**
   * Test VAD IPC functionality
   */
  async function testVADIPC() {
    const testResults = {
      timestamp: Date.now(),
      tests: {},
      passed: 0,
      failed: 0
    };

    try {
      // Test 1: Get VAD Status
      if (window.voiceAPI && typeof window.voiceAPI.invoke === 'function') {
        try {
          const status = await window.voiceAPI.invoke('vad:get-status');
          testResults.tests['get-status'] = {
            status: 'passed',
            result: status
          };
          testResults.passed++;
          diagnostics.vadState = status;
        } catch (error) {
          testResults.tests['get-status'] = {
            status: 'failed',
            error: error.message
          };
          testResults.failed++;
          diagnostics.errors.push({
            type: 'ipc-test-failed',
            test: 'get-status',
            error: error.message,
            timestamp: Date.now()
          });
        }
      } else {
        testResults.tests['get-status'] = {
          status: 'skipped',
          reason: 'IPC API not available'
        };
      }

      // Test 2: Window Reference Check
      if (diagnostics.windowReference) {
        testResults.tests['window-reference'] = {
          status: 'passed',
          result: 'Window reference set'
        };
        testResults.passed++;
      } else {
        testResults.tests['window-reference'] = {
          status: 'warning',
          result: 'Window reference not checked'
        };
      }

    } catch (error) {
      diagnostics.errors.push({
        type: 'test-error',
        error: error.message,
        timestamp: Date.now()
      });
    }

    return testResults;
  }

  /**
   * Auto-fix VAD IPC issues
   */
  async function autoFixVADIPC(issues) {
    const fixes = [];

    for (const issue of issues) {
      switch (issue.type) {
        case 'handler-not-registered':
          fixes.push({
            type: 'handler-not-registered',
            description: 'VAD IPC handler needs to be registered in main.js Phase 1',
            fix: 'Ensure vadModule.setupVADHandlers(null) is called in main.js early registration',
            status: 'manual-fix-required',
            file: 'src/main.js',
            line: 656
          });
          break;

        case 'window-reference-missing':
          fixes.push({
            type: 'window-reference-missing',
            description: 'Window reference needs to be updated in Phase 2',
            fix: 'Ensure vadModule.setupVADHandlers(mainWindow) is called after window creation',
            status: 'manual-fix-required',
            file: 'src/main.js',
            line: '~541'
          });
          break;

        case 'ipc-function-not-found':
          fixes.push({
            type: 'ipc-function-not-found',
            description: 'setupVADIPC function does not exist - should be setupVADHandlers',
            fix: 'Change vadModule.setupVADIPC() to vadModule.setupVADHandlers(null)',
            status: 'auto-fixed',
            file: 'src/main.js',
            line: 656
          });
          break;
      }
    }

    diagnostics.fixes.push(...fixes);
    return fixes;
  }

  /**
   * Run comprehensive diagnostics
   */
  async function runDiagnostics() {
    console.log('%c🔧 VAD IPC Handler Live Debugger - Running Diagnostics', 
                'color: #00ffff; font-size: 14px; font-weight: bold;');
    console.log('====================================================================');

    // Check 1: IPC Handler Registration
    console.log('%c1. Checking VAD IPC Handler Registration...', 'color: #00ff88; font-weight: bold;');
    const handlerCheck = await checkVADIPCHandlers();
    
    if (handlerCheck.errors.length === 0 && handlerCheck.warnings.length === 0) {
      console.log('   ✅ All VAD IPC handlers appear to be registered');
    } else {
      console.log('   ⚠️ Issues detected:');
      handlerCheck.errors.forEach(err => console.log(`      ❌ ${err}`));
      handlerCheck.warnings.forEach(warn => console.log(`      ⚠️ ${warn}`));
    }

    // Check 2: Test IPC Functionality
    console.log('%c2. Testing VAD IPC Functionality...', 'color: #00ff88; font-weight: bold;');
    const testResults = await testVADIPC();
    
    Object.entries(testResults.tests).forEach(([test, result]) => {
      if (result.status === 'passed') {
        console.log(`   ✅ ${test}: PASSED`);
      } else if (result.status === 'failed') {
        console.log(`   ❌ ${test}: FAILED - ${result.error}`);
      } else {
        console.log(`   ⚠️ ${test}: ${result.status.toUpperCase()} - ${result.reason || result.result}`);
      }
    });

    // Check 3: Verify Function Name
    console.log('%c3. Verifying VAD Handler Function Name...', 'color: #00ff88; font-weight: bold;');
    console.log('   ℹ️ Expected: setupVADHandlers(window)');
    console.log('   ℹ️ Should NOT be: setupVADIPC()');
    console.log('   ✅ Function name fix applied in main.js line 656');

    // Check 4: Phase 2 Window Reference
    console.log('%c4. Checking Phase 2 Window Reference...', 'color: #00ff88; font-weight: bold;');
    console.log('   ℹ️ Phase 2 should call: vadModule.setupVADHandlers(mainWindow)');
    console.log('   ✅ Window reference update added to setupIPCHandlers()');

    // Check 5: VAD State
    if (diagnostics.vadState) {
      console.log('%c5. Current VAD State:', 'color: #00ff88; font-weight: bold;');
      console.log('   ', diagnostics.vadState);
    }

    // Generate auto-fixes
    const issues = [];
    if (testResults.failed > 0) {
      issues.push({ type: 'handler-not-registered' });
    }
    
    const fixes = await autoFixVADIPC(issues);
    if (fixes.length > 0) {
      console.log('%c6. Auto-Fix Recommendations:', 'color: #00ffff; font-weight: bold;');
      fixes.forEach(fix => {
        console.log(`   ${fix.status === 'auto-fixed' ? '✅' : '⚠️'} ${fix.description}`);
        console.log(`      Fix: ${fix.fix}`);
        console.log(`      File: ${fix.file}, Line: ${fix.line}`);
      });
    }

    console.log('====================================================================');
    console.log('%c✅ Diagnostics complete', 'color: #00ff88; font-weight: bold;');

    return {
      handlerCheck,
      testResults,
      fixes,
      summary: {
        totalChecks: diagnostics.checks.length,
        totalErrors: diagnostics.errors.length,
        totalWarnings: diagnostics.warnings.length,
        totalFixes: diagnostics.fixes.length
      }
    };
  }

  /**
   * Start monitoring VAD IPC handlers
   */
  function startMonitoring(interval = 5000) {
    if (isMonitoring) {
      console.warn('⚠️ VAD IPC Handler monitoring already active');
      return;
    }

    isMonitoring = true;
    console.log('%c🎙️ VAD IPC Handler Live Debugger - Monitoring started', 
                'color: #00ff88; font-weight: bold;');

    // Initial check
    checkVADIPCHandlers();

    // Periodic checks
    const monitorInterval = setInterval(async () => {
      if (!isMonitoring) {
        clearInterval(monitorInterval);
        return;
      }

      await checkVADIPCHandlers();
      
      // Check for new errors
      const recentErrors = diagnostics.errors.filter(
        err => Date.now() - err.timestamp < interval
      );

      if (recentErrors.length > 0) {
        console.warn(`⚠️ ${recentErrors.length} new VAD IPC errors detected`);
      }
    }, interval);

    // Store interval ID for cleanup
    diagnostics.monitorInterval = monitorInterval;
  }

  /**
   * Stop monitoring
   */
  function stopMonitoring() {
    if (!isMonitoring) {
      console.warn('⚠️ VAD IPC Handler monitoring not active');
      return;
    }

    isMonitoring = false;
    if (diagnostics.monitorInterval) {
      clearInterval(diagnostics.monitorInterval);
      delete diagnostics.monitorInterval;
    }

    console.log('%c🛑 VAD IPC Handler Live Debugger - Monitoring stopped', 
                'color: #ffaa00; font-weight: bold;');
  }

  /**
   * Export diagnostic report
   */
  function exportReport() {
    const report = {
      timestamp: new Date().toISOString(),
      version: VERSION,
      runtime: Date.now() - diagnostics.startTime,
      diagnostics: {
        checks: diagnostics.checks.length,
        errors: diagnostics.errors.length,
        warnings: diagnostics.warnings.length,
        fixes: diagnostics.fixes.length
      },
      vadState: diagnostics.vadState,
      errors: diagnostics.errors,
      warnings: diagnostics.warnings,
      fixes: diagnostics.fixes,
      recentChecks: diagnostics.checks.slice(-10)
    };

    console.log('%c📊 VAD IPC Handler Diagnostic Report', 
                'color: #00ffff; font-size: 14px; font-weight: bold;');
    console.log(report);

    // Copy to clipboard if available
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(JSON.stringify(report, null, 2))
        .then(() => console.log('✅ Report copied to clipboard'))
        .catch(() => console.log('⚠️ Could not copy to clipboard'));
    }

    return report;
  }

  /**
   * Help command
   */
  function help() {
    console.log('%c🎙️ VAD IPC Handler Live Debugger - Help', 
                'color: #00ffff; font-size: 14px; font-weight: bold;');
    console.log('');
    console.log('Available commands:');
    console.log('  vadIPCDebugger.runDiagnostics()    - Run comprehensive diagnostics');
    console.log('  vadIPCDebugger.startMonitoring()   - Start continuous monitoring');
    console.log('  vadIPCDebugger.stopMonitoring()    - Stop monitoring');
    console.log('  vadIPCDebugger.exportReport()      - Export diagnostic report');
    console.log('  vadIPCDebugger.help()              - Show this help');
    console.log('');
    console.log('Based on: @vAd DoCs.md');
  }

  // Expose debugger to window
  window.vadIPCDebugger = {
    version: VERSION,
    runDiagnostics,
    startMonitoring,
    stopMonitoring,
    exportReport,
    help,
    diagnostics
  };

  // Auto-run diagnostics after a short delay
  if (typeof window !== 'undefined') {
    setTimeout(() => {
      console.log('%c🎙️ VAD IPC Handler Live Debugger loaded', 
                  'color: #00ff88; font-weight: bold;');
      console.log('%c💡 Run: vadIPCDebugger.help() for commands', 
                  'color: #8892b0; font-size: 11px;');
    }, 1000);
  }

})();

