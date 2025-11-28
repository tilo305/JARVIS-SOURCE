/**
 * Check Console Error Debugger Status
 * 
 * This script checks:
 * 1. If captured-errors.json exists and is recent
 * 2. What errors are currently captured
 * 3. Status of the debugger
 * 4. Whether fixes have been applied
 */

import { readFileSync, existsSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

const capturedErrorsPath = join(projectRoot, 'debug', 'CONSOLE-ERROR-LIVE-DEBUGGER', 'captured-errors.json');

console.log('🔍 Console Error Debugger Status Check\n');
console.log('='.repeat(70));

// Check if file exists
if (!existsSync(capturedErrorsPath)) {
  console.log('⚠️  No captured-errors.json found.');
  console.log('💡 This could mean:');
  console.log('   1. No errors have been detected (good!)');
  console.log('   2. The debugger hasn\'t executed yet');
  console.log('   3. The app needs to run and capture errors\n');
  console.log('📋 To capture errors:');
  console.log('   1. Run the Electron app: npm run electron');
  console.log('   2. Wait 10+ seconds for the debugger to auto-execute');
  console.log('   3. Or manually run in DevTools: consoleErrorDebugger.runDiagnostics()\n');
  process.exit(0);
}

// Get file stats
const stats = statSync(capturedErrorsPath);
const fileAge = Date.now() - stats.mtime.getTime();
const fileAgeMinutes = Math.floor(fileAge / 60000);
const fileAgeHours = Math.floor(fileAgeMinutes / 60);
const fileAgeDays = Math.floor(fileAgeHours / 24);

let ageString = '';
if (fileAgeDays > 0) {
  ageString = `${fileAgeDays} day(s) ago`;
} else if (fileAgeHours > 0) {
  ageString = `${fileAgeHours} hour(s) ago`;
} else if (fileAgeMinutes > 0) {
  ageString = `${fileAgeMinutes} minute(s) ago`;
} else {
  ageString = 'just now';
}

console.log('✅ Found captured-errors.json');
console.log(`   Last modified: ${stats.mtime.toISOString()} (${ageString})`);
console.log(`   File size: ${(stats.size / 1024).toFixed(2)} KB\n`);

// Read errors
try {
  const errorData = JSON.parse(readFileSync(capturedErrorsPath, 'utf-8'));
  
  console.log('📊 Error Summary:');
  console.log(`   Total Errors: ${errorData.errors?.length || 0}`);
  console.log(`   Total Warnings: ${errorData.warnings?.length || 0}`);
  console.log(`   Timestamp: ${errorData.timestamp ? new Date(errorData.timestamp).toISOString() : 'N/A'}\n`);

  if (!errorData.errors || errorData.errors.length === 0) {
    console.log('✅ No errors found! App is running cleanly.\n');
    process.exit(0);
  }

  // Check if errors are recent
  if (fileAgeDays > 1) {
    console.log('⚠️  WARNING: Errors are from more than 1 day ago');
    console.log('💡 Consider running the app again to capture current errors\n');
  }

  console.log('📋 Errors Detected:\n');
  errorData.errors.forEach((error, idx) => {
    console.log(`${idx + 1}. [${error.type || 'UNKNOWN'}] ${error.message || JSON.stringify(error)}`);
    if (error.filename) {
      console.log(`   File: ${error.filename}:${error.lineno || '?'}:${error.colno || '?'}`);
    }
    console.log('');
  });

  // Check if fixes have been applied
  const fixFiles = [
    'ALL-FIXES-APPLIED-100-PERCENT.md',
    'ALL-FIXES-VERIFIED.md',
    'FIXES-APPLIED.md'
  ];

  console.log('📋 Fix Status:\n');
  let fixesFound = false;
  for (const fixFile of fixFiles) {
    const fixPath = join(projectRoot, 'debug', 'CONSOLE-ERROR-LIVE-DEBUGGER', fixFile);
    if (existsSync(fixPath)) {
      const fixStats = statSync(fixPath);
      console.log(`   ✅ ${fixFile} (${fixStats.mtime.toISOString().split('T')[0]})`);
      fixesFound = true;
    }
  }

  if (!fixesFound) {
    console.log('   ⚠️  No fix documentation found');
    console.log('   💡 Fixes may need to be applied\n');
  } else {
    console.log('');
  }

  // Analyze errors
  console.log('📊 Error Analysis:\n');
  
  const errorTypes = {};
  errorData.errors.forEach(error => {
    const type = error.type || 'UNKNOWN';
    errorTypes[type] = (errorTypes[type] || 0) + 1;
  });

  Object.entries(errorTypes).forEach(([type, count]) => {
    console.log(`   ${type}: ${count} error(s)`);
  });

  console.log('\n💡 Recommendations:');
  console.log('   1. Review errors above');
  console.log('   2. Check if fixes have been applied');
  console.log('   3. Run the app again to see if errors persist');
  console.log('   4. Check logs/app.log for detailed error information\n');

} catch (error) {
  console.error('❌ Error reading captured-errors.json:', error.message);
  console.error('   The file may be corrupted or invalid JSON\n');
  process.exit(1);
}

