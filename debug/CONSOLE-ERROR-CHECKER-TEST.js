/**
 * Console Error Checker Test Script
 * Simulates running consoleErrorDebugger checks
 * 
 * Run this to test the console error checker
 */

// Wait for app to load, then check console errors
setTimeout(() => {
  console.log('\n%c🔍 TESTING CONSOLE ERROR CHECKER', 'color: #00ffff; font-size: 16px; font-weight: bold;');
  console.log('======================================================================\n');

  // Check if consoleErrorDebugger is available
  if (typeof window !== 'undefined' && window.consoleErrorDebugger) {
    console.log('✅ consoleErrorDebugger is available');
    
    // Run diagnostics
    console.log('\n📊 Running Diagnostics...');
    window.consoleErrorDebugger.runDiagnostics();
    
    // Check errors
    console.log('\n📋 Checking Errors...');
    const errors = window.consoleErrorDebugger.getErrors();
    console.log(`Total errors: ${errors.length}`);
    
    if (errors.length > 0) {
      console.log('\n❌ ERRORS FOUND:');
      errors.forEach((error, idx) => {
        console.log(`${idx + 1}. [${error.type}] ${error.message}`);
      });
    } else {
      console.log('✅ No errors found');
    }
    
    // Check warnings
    console.log('\n⚠️ Checking Warnings...');
    const warnings = window.consoleErrorDebugger.getWarnings();
    console.log(`Total warnings: ${warnings.length}`);
    
    if (warnings.length > 0) {
      console.log('\n⚠️ WARNINGS FOUND:');
      warnings.forEach((warning, idx) => {
        console.log(`${idx + 1}. [${warning.type || 'warning'}] ${warning.message}`);
      });
    } else {
      console.log('✅ No warnings found');
    }
    
    // Get statistics
    console.log('\n📊 Getting Statistics...');
    const stats = window.consoleErrorDebugger.getStatistics();
    console.table(stats);
    
  } else {
    console.error('❌ consoleErrorDebugger not available');
  }
}, 5000); // Wait 5 seconds for app to fully load

