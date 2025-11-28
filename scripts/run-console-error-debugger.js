/**
 * Script to run Console Error Live Debugger diagnostics
 * This script can be executed in the Electron DevTools console
 */

// Wait for consoleErrorDebugger to be available
async function runConsoleErrorDebugger() {
  console.log('%c🔍 RUNNING CONSOLE ERROR LIVE DEBUGGER', 'color: #00ffff; font-size: 16px; font-weight: bold;');
  
  // Wait for debugger to be ready
  let attempts = 0;
  const maxAttempts = 50;
  
  while (!window.consoleErrorDebugger && attempts < maxAttempts) {
    await new Promise(resolve => setTimeout(resolve, 100));
    attempts++;
  }
  
  if (!window.consoleErrorDebugger) {
    console.error('❌ Console Error Live Debugger not found');
    console.log('💡 Make sure the app is loaded and debuggers are initialized');
    return;
  }
  
  console.log('✅ Console Error Live Debugger found');
  console.log('📊 Running comprehensive diagnostics...\n');
  
  // Run diagnostics
  await window.consoleErrorDebugger.runDiagnostics();
  
  // List all available debuggers
  console.log('\n');
  window.consoleErrorDebugger.listDebuggers();
  
  // Get all errors from all debuggers
  console.log('\n');
  const allErrors = window.consoleErrorDebugger.getAllDebuggerErrors();
  if (allErrors.length > 0) {
    console.log('%c📋 ERRORS FROM ALL DEBUGGERS:', 'color: #ff6b6b; font-weight: bold;');
    allErrors.forEach(({ debugger: name, errors }) => {
      console.log(`\n${name}: ${errors.length} error(s)`);
      errors.forEach((error, idx) => {
        console.log(`  ${idx + 1}. ${error.message || JSON.stringify(error)}`);
      });
    });
  } else {
    console.log('%c✅ No errors found in any debugger', 'color: #00ff88; font-weight: bold;');
  }
  
  // Export report
  console.log('\n');
  const report = window.consoleErrorDebugger.exportReport();
  
  return report;
}

// Auto-run if in browser context
if (typeof window !== 'undefined') {
  runConsoleErrorDebugger().catch(err => {
    console.error('❌ Failed to run console error debugger:', err);
  });
} else {
  console.log('This script should be run in the Electron DevTools console');
  console.log('Copy and paste the runConsoleErrorDebugger() function into the console');
}

