/**
 * Run app and check for console errors
 * Executes console error debugger and checks captured-errors.json
 */

import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

const errorsFile = join(projectRoot, 'debug', 'CONSOLE-ERROR-LIVE-DEBUGGER', 'captured-errors.json');

console.log('🔍 Checking for console errors...');
console.log(`📁 Errors file: ${errorsFile}`);

try {
  const errorsData = JSON.parse(readFileSync(errorsFile, 'utf-8'));
  
  console.log('\n📊 ERROR SUMMARY:');
  console.log(`   Timestamp: ${errorsData.timestamp || 'N/A'}`);
  console.log(`   Total Errors: ${errorsData.errors?.length || 0}`);
  console.log(`   Total Warnings: ${errorsData.warnings?.length || 0}`);
  
  if (errorsData.errors && errorsData.errors.length > 0) {
    console.log('\n❌ ERRORS FOUND:');
    errorsData.errors.forEach((error, idx) => {
      console.log(`\n   ${idx + 1}. ${error.type || 'unknown'}`);
      console.log(`      Message: ${error.message}`);
      if (error.fix) {
        console.log(`      Fix: ${error.fix.fix || error.fix}`);
      }
    });
    
    console.log('\n⚠️  Errors detected! Please review and fix them.');
    process.exit(1);
  } else {
    console.log('\n✅ No errors found!');
    process.exit(0);
  }
} catch (error) {
  if (error.code === 'ENOENT') {
    console.log('⚠️  Errors file not found. The app may not have run yet or debugger hasn\'t executed.');
    console.log('   Please run the app and wait for the debugger to execute (10 seconds after load).');
  } else {
    console.error('❌ Error reading errors file:', error.message);
  }
  process.exit(1);
}
