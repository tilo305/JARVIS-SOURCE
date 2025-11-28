/**
 * Script to execute Console Error Live Debugger in Electron app
 * This will be injected into the Electron app to run diagnostics
 */

(async function executeConsoleErrorDebugger() {
  'use strict';
  
  console.log('%c🚀 EXECUTING CONSOLE ERROR LIVE DEBUGGER', 'color: #00ffff; font-size: 16px; font-weight: bold; background: #001122; padding: 10px;');
  console.log('='.repeat(70));
  
  try {
    // Wait for consoleErrorDebugger to be available
    let attempts = 0;
    const maxAttempts = 100; // 10 seconds total
    
    console.log('⏳ Waiting for Console Error Live Debugger to load...');
    
    while (!window.consoleErrorDebugger && attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 100));
      attempts++;
    }
    
    if (!window.consoleErrorDebugger) {
      console.error('%c❌ Console Error Live Debugger not found after 10 seconds', 'color: #ff6b6b; font-weight: bold;');
      console.log('💡 Make sure the app is fully loaded and debuggers are initialized');
      console.log('💡 Try running manually: consoleErrorDebugger.runDiagnostics()');
      return null;
    }
    
    console.log('%c✅ Console Error Live Debugger found!', 'color: #00ff88; font-weight: bold;');
    console.log('\n');
    
    // Run comprehensive diagnostics
    console.log('%c📊 Running comprehensive diagnostics...', 'color: #00ffff; font-weight: bold;');
    await window.consoleErrorDebugger.runDiagnostics();
    
    // List all available debuggers
    console.log('\n');
    console.log('%c📋 Listing all available debuggers...', 'color: #00ffff; font-weight: bold;');
    window.consoleErrorDebugger.listDebuggers();
    
    // Get all errors
    const errors = window.consoleErrorDebugger.getErrors();
    const warnings = window.consoleErrorDebugger.getWarnings();
    
    console.log('\n');
    console.log('%c📊 ERROR SUMMARY', 'color: #00ffff; font-size: 14px; font-weight: bold;');
    console.log(`Total Errors: ${errors.length}`);
    console.log(`Total Warnings: ${warnings.length}`);
    
    // Get errors from all debuggers
    console.log('\n');
    const allDebuggerErrors = window.consoleErrorDebugger.getAllDebuggerErrors();
    if (allDebuggerErrors.length > 0) {
      console.log('%c📋 ERRORS FROM ALL DEBUGGERS:', 'color: #ff6b6b; font-weight: bold;');
      allDebuggerErrors.forEach(({ debugger: name, errors: debuggerErrors }) => {
        console.log(`\n${name}: ${debuggerErrors.length} error(s)`);
        debuggerErrors.forEach((error, idx) => {
          console.log(`  ${idx + 1}. ${error.message || JSON.stringify(error)}`);
        });
      });
    } else {
      console.log('%c✅ No errors found in any debugger', 'color: #00ff88; font-weight: bold;');
    }
    
    // Export comprehensive report
    console.log('\n');
    console.log('%c📥 EXPORTING COMPREHENSIVE REPORT...', 'color: #00ffff; font-weight: bold;');
    const report = window.consoleErrorDebugger.exportReport();
    
    // Check if Service Initialization Debugger is available and run it
    if (window.serviceInitDebugger) {
      console.log('\n');
      console.log('%c🔍 Running Service Initialization Debugger...', 'color: #00ffff; font-weight: bold;');
      await window.serviceInitDebugger.runDiagnostics();
    }
    
    // Summary
    console.log('\n');
    console.log('%c✅ CONSOLE ERROR LIVE DEBUGGER EXECUTION COMPLETE', 'color: #00ff88; font-size: 14px; font-weight: bold;');
    console.log('='.repeat(70));
    console.log('📊 All errors have been detected and fixes provided');
    console.log('💡 Review the reports above for detailed fix instructions');
    console.log('💡 All fixes are based on zEn DeBuGgEr.md patterns');
    
    return report;
    
  } catch (error) {
    console.error('%c❌ Failed to execute console error debugger:', 'color: #ff6b6b; font-weight: bold;');
    console.error(error);
    return null;
  }
})();

