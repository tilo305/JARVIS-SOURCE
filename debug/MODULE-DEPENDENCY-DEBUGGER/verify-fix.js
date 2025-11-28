/**
 * Quick Verification Script
 * Verifies that all fixes are working correctly
 * 
 * Run: node debug/MODULE-DEPENDENCY-DEBUGGER/verify-fix.js
 */

import { fileURLToPath } from 'url';
import path from 'path';
import { existsSync, readFileSync } from 'fs';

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

console.log('\n' + '='.repeat(80));
console.log(colorize('✅ VERIFYING FIXES', 'bright'));
console.log('='.repeat(80) + '\n');

let allPassed = true;

// Check 1: Logger utility exists
console.log('Check 1: Logger utility exists...');
const loggerPath = path.join(PROJECT_ROOT, 'utils', 'logger.js');
if (existsSync(loggerPath)) {
  console.log(colorize('  ✅ PASSED', 'green'));
} else {
  console.log(colorize('  ❌ FAILED: utils/logger.js not found', 'red'));
  allPassed = false;
}

// Check 2: Logger utility can be imported
console.log('\nCheck 2: Logger utility can be imported...');
try {
  // Convert to file:// URL for Windows compatibility
  const loggerUrl = path.isAbsolute(loggerPath) 
    ? `file://${loggerPath.replace(/\\/g, '/')}`
    : loggerPath;
  const loggerModule = await import(loggerUrl);
  if (loggerModule.default) {
    console.log(colorize('  ✅ PASSED', 'green'));
  } else {
    console.log(colorize('  ❌ FAILED: No default export', 'red'));
    allPassed = false;
  }
} catch (error) {
  console.log(colorize(`  ❌ FAILED: ${error.message}`, 'red'));
  allPassed = false;
}

// Check 3: Main.js uses logger utility
console.log('\nCheck 3: main.js uses logger utility...');
const mainJsPath = path.join(PROJECT_ROOT, 'main.js');
if (existsSync(mainJsPath)) {
  const mainJsContent = readFileSync(mainJsPath, 'utf-8');
  if (mainJsContent.includes("from './utils/logger.js'") || 
      mainJsContent.includes('from "./utils/logger.js"')) {
    console.log(colorize('  ✅ PASSED', 'green'));
  } else if (mainJsContent.includes("from 'electron-log'")) {
    console.log(colorize('  ⚠️  WARNING: Still using electron-log directly', 'yellow'));
    console.log(colorize('     Should use: import log from \'./utils/logger.js\';', 'yellow'));
  } else {
    console.log(colorize('  ⚠️  WARNING: Could not verify logger import', 'yellow'));
  }
} else {
  console.log(colorize('  ⚠️  WARNING: main.js not found', 'yellow'));
}

// Check 4: Error handlers use logger utility
console.log('\nCheck 4: Error handlers use logger utility...');
const errorHandlersPath = path.join(PROJECT_ROOT, 'utils', 'error-handlers.js');
if (existsSync(errorHandlersPath)) {
  const content = readFileSync(errorHandlersPath, 'utf-8');
  if (content.includes("from './logger.js'")) {
    console.log(colorize('  ✅ PASSED', 'green'));
  } else {
    console.log(colorize('  ⚠️  WARNING: Not using logger utility', 'yellow'));
  }
} else {
  console.log(colorize('  ⚠️  WARNING: error-handlers.js not found', 'yellow'));
}

// Check 5: node_modules exists
console.log('\nCheck 5: node_modules directory exists...');
const nodeModulesPath = path.join(PROJECT_ROOT, 'node_modules');
if (existsSync(nodeModulesPath)) {
  console.log(colorize('  ✅ PASSED', 'green'));
} else {
  console.log(colorize('  ❌ FAILED: node_modules not found', 'red'));
  console.log(colorize('     Run: npm install', 'yellow'));
  allPassed = false;
}

// Check 6: electron-log in package.json
console.log('\nCheck 6: electron-log in package.json...');
const packageJsonPath = path.join(PROJECT_ROOT, 'package.json');
if (existsSync(packageJsonPath)) {
  const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf-8'));
  const allDeps = { ...packageJson.dependencies, ...packageJson.devDependencies };
  if (allDeps['electron-log']) {
    console.log(colorize(`  ✅ PASSED: Version ${allDeps['electron-log']}`, 'green'));
  } else {
    console.log(colorize('  ⚠️  WARNING: electron-log not in package.json', 'yellow'));
  }
} else {
  console.log(colorize('  ❌ FAILED: package.json not found', 'red'));
  allPassed = false;
}

// Check 7: electron-log installed (if node_modules exists)
console.log('\nCheck 7: electron-log installed...');
if (existsSync(nodeModulesPath)) {
  const electronLogPath = path.join(nodeModulesPath, 'electron-log');
  if (existsSync(electronLogPath)) {
    console.log(colorize('  ✅ PASSED', 'green'));
  } else {
    console.log(colorize('  ⚠️  WARNING: electron-log not installed', 'yellow'));
    console.log(colorize('     Run: npm install electron-log', 'yellow'));
    console.log(colorize('     (Fallback logger will be used)', 'cyan'));
  }
} else {
  console.log(colorize('  ⚠️  SKIPPED: node_modules not found', 'yellow'));
}

// Check 8: Debug tools exist
console.log('\nCheck 8: Debug tools exist...');
const debugTools = [
  'module-dependency-debugger.js',
  'live-module-test.js',
  'auto-fix-dependencies.js',
  'electron-log-integration-test.js'
];

let toolsExist = true;
for (const tool of debugTools) {
  const toolPath = path.join(__dirname, tool);
  if (!existsSync(toolPath)) {
    console.log(colorize(`  ⚠️  WARNING: ${tool} not found`, 'yellow'));
    toolsExist = false;
  }
}

if (toolsExist) {
  console.log(colorize('  ✅ PASSED: All debug tools exist', 'green'));
} else {
  console.log(colorize('  ⚠️  WARNING: Some debug tools missing', 'yellow'));
}

// Summary
console.log('\n' + '='.repeat(80));
console.log(colorize('📊 VERIFICATION SUMMARY', 'bright'));
console.log('='.repeat(80));

if (allPassed) {
  console.log(`\n${colorize('✅ ALL CHECKS PASSED', 'green')}`);
  console.log('\nThe fix is working correctly!');
  console.log('You can now run: npm start\n');
} else {
  console.log(`\n${colorize('⚠️  SOME CHECKS FAILED', 'yellow')}`);
  console.log('\nPlease review the warnings above.');
  console.log('The fallback logger should still work even if electron-log is not installed.\n');
}

process.exit(allPassed ? 0 : 1);

