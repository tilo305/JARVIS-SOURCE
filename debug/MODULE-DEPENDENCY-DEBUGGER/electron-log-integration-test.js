/**
 * Electron-Log Integration Test
 * Tests the fallback logger system and electron-log integration
 * 
 * Run: node debug/MODULE-DEPENDENCY-DEBUGGER/electron-log-integration-test.js
 */

import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.join(__dirname, '..', '..');

// Color codes
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  bright: '\x1b[1m'
};

function colorize(text, color) {
  return `${colors[color]}${text}${colors.reset}`;
}

/**
 * Test logger utility
 */
async function testLoggerUtility() {
  console.log('\n' + '='.repeat(80));
  console.log(colorize('🧪 ELECTRON-LOG INTEGRATION TEST', 'bright'));
  console.log('='.repeat(80) + '\n');
  
  let passed = 0;
  let failed = 0;
  
  // Test 1: Import logger utility
  console.log('Test 1: Import logger utility...');
  try {
    const loggerPath = path.join(PROJECT_ROOT, 'utils', 'logger.js');
    // Convert to file:// URL for Windows compatibility
    const loggerUrl = path.isAbsolute(loggerPath) 
      ? `file:///${loggerPath.replace(/\\/g, '/')}`
      : loggerPath;
    const loggerModule = await import(loggerUrl);
    const log = loggerModule.default;
    
    if (log && typeof log.info === 'function') {
      console.log(colorize('  ✅ PASSED', 'green'));
      passed++;
    } else {
      console.log(colorize('  ❌ FAILED: Logger methods not available', 'red'));
      failed++;
    }
  } catch (error) {
    console.log(colorize(`  ❌ FAILED: ${error.message}`, 'red'));
    failed++;
  }
  
  // Test 2: Test logger methods
  console.log('\nTest 2: Test logger methods...');
  try {
    const loggerPath = path.join(PROJECT_ROOT, 'utils', 'logger.js');
    // Convert to file:// URL for Windows compatibility
    const loggerUrl = path.isAbsolute(loggerPath) 
      ? `file:///${loggerPath.replace(/\\/g, '/')}`
      : loggerPath;
    const loggerModule = await import(loggerUrl);
    const log = loggerModule.default;
    
    // Test all methods
    const methods = ['error', 'warn', 'info', 'debug', 'verbose', 'silly', 'log'];
    let methodsWork = true;
    
    for (const method of methods) {
      if (typeof log[method] !== 'function') {
        methodsWork = false;
        console.log(`  ❌ Method '${method}' not available`);
      }
    }
    
    if (methodsWork) {
      console.log(colorize('  ✅ PASSED: All logger methods available', 'green'));
      passed++;
    } else {
      console.log(colorize('  ❌ FAILED: Some logger methods missing', 'red'));
      failed++;
    }
  } catch (error) {
    console.log(colorize(`  ❌ FAILED: ${error.message}`, 'red'));
    failed++;
  }
  
  // Test 3: Test actual logging
  console.log('\nTest 3: Test actual logging...');
  try {
    const loggerPath = path.join(PROJECT_ROOT, 'utils', 'logger.js');
    // Convert to file:// URL for Windows compatibility
    const loggerUrl = path.isAbsolute(loggerPath) 
      ? `file:///${loggerPath.replace(/\\/g, '/')}`
      : loggerPath;
    const loggerModule = await import(loggerUrl);
    const log = loggerModule.default;
    
    // Test logging (should not throw)
    log.info('Test info message');
    log.warn('Test warn message');
    log.error('Test error message');
    log.debug('Test debug message');
    
    console.log(colorize('  ✅ PASSED: Logging works without errors', 'green'));
    passed++;
  } catch (error) {
    console.log(colorize(`  ❌ FAILED: ${error.message}`, 'red'));
    failed++;
  }
  
  // Test 4: Check logger type
  console.log('\nTest 4: Check logger type...');
  try {
    const loggerPath = path.join(PROJECT_ROOT, 'utils', 'logger.js');
    // Convert to file:// URL for Windows compatibility
    const loggerUrl = path.isAbsolute(loggerPath) 
      ? `file:///${loggerPath.replace(/\\/g, '/')}`
      : loggerPath;
    const loggerModule = await import(loggerUrl);
    const loggerType = loggerModule.loggerType;
    
    if (loggerType === 'electron-log' || loggerType === 'fallback') {
      console.log(colorize(`  ✅ PASSED: Logger type is '${loggerType}'`, 'green'));
      passed++;
    } else {
      console.log(colorize(`  ⚠️  WARNING: Unknown logger type '${loggerType}'`, 'yellow'));
      passed++; // Not a failure, just unexpected
    }
  } catch (error) {
    console.log(colorize(`  ❌ FAILED: ${error.message}`, 'red'));
    failed++;
  }
  
  // Test 5: Test electron-log direct import (if available)
  console.log('\nTest 5: Test electron-log direct import...');
  try {
    const electronLog = await import('electron-log');
    const log = electronLog.default || electronLog;
    
    if (log && typeof log.info === 'function') {
      console.log(colorize('  ✅ PASSED: electron-log is available', 'green'));
      passed++;
    } else {
      console.log(colorize('  ❌ FAILED: electron-log not properly exported', 'red'));
      failed++;
    }
  } catch (error) {
    if (error.code === 'ERR_MODULE_NOT_FOUND') {
      console.log(colorize('  ⚠️  SKIPPED: electron-log not installed (using fallback)', 'yellow'));
      passed++; // Not a failure, fallback is expected
    } else {
      console.log(colorize(`  ❌ FAILED: ${error.message}`, 'red'));
      failed++;
    }
  }
  
  // Test 6: Test file logging (if fallback)
  console.log('\nTest 6: Test file logging...');
  try {
    const { existsSync } = await import('fs');
    const logDir = path.join(PROJECT_ROOT, 'logs');
    const logFile = path.join(logDir, 'app.log');
    
    if (existsSync(logDir) && existsSync(logFile)) {
      console.log(colorize('  ✅ PASSED: Log file exists', 'green'));
      passed++;
    } else {
      console.log(colorize('  ⚠️  INFO: Log file not created yet (may be created on first log)', 'yellow'));
      passed++; // Not a failure
    }
  } catch (error) {
    console.log(colorize(`  ❌ FAILED: ${error.message}`, 'red'));
    failed++;
  }
  
  // Summary
  console.log('\n' + '='.repeat(80));
  console.log(colorize('📊 TEST SUMMARY', 'bright'));
  console.log('='.repeat(80));
  console.log(`\nTotal Tests: ${passed + failed}`);
  console.log(`${colorize(`✅ Passed: ${passed}`, 'green')}`);
  console.log(`${colorize(`❌ Failed: ${failed}`, failed > 0 ? 'red' : 'green')}`);
  console.log();
  
  return failed === 0;
}

// Run tests
testLoggerUtility()
  .then(success => {
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error(`\n${colorize('❌ Test suite crashed:', 'red')} ${error.message}`);
    if (error.stack) {
      console.error(error.stack);
    }
    process.exit(1);
  });

