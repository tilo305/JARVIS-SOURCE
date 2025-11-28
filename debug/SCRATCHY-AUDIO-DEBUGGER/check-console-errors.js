/**
 * Quick Console Error Checker
 * Checks for console errors in the application
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.join(__dirname, '../..');

console.log('\n🔍 Checking for Console Errors...\n');

// Check log files
const logFile = path.join(PROJECT_ROOT, 'logs', 'app.log');
if (fs.existsSync(logFile)) {
  const logContent = fs.readFileSync(logFile, 'utf-8');
  const lines = logContent.split('\n');
  
  const errors = lines.filter(line => 
    line.includes('[ERROR]') || 
    line.includes('ERROR') || 
    line.includes('❌') ||
    line.toLowerCase().includes('error')
  );
  
  const warnings = lines.filter(line => 
    line.includes('[WARNING]') || 
    line.includes('WARNING') || 
    line.includes('⚠️') ||
    line.toLowerCase().includes('warning')
  );
  
  console.log(`📄 Log File: ${logFile}`);
  console.log(`   Total lines: ${lines.length}`);
  console.log(`   ❌ Errors: ${errors.length}`);
  console.log(`   ⚠️  Warnings: ${warnings.length}\n`);
  
  if (errors.length > 0) {
    console.log('❌ RECENT ERRORS:');
    errors.slice(-10).forEach((error, idx) => {
      console.log(`   ${idx + 1}. ${error.substring(0, 150)}`);
    });
  }
  
  if (warnings.length > 0) {
    console.log('\n⚠️  RECENT WARNINGS:');
    warnings.slice(-10).forEach((warning, idx) => {
      console.log(`   ${idx + 1}. ${warning.substring(0, 150)}`);
    });
  }
  
  if (errors.length === 0 && warnings.length === 0) {
    console.log('✅ No errors or warnings found in log file!');
  }
} else {
  console.log('⚠️  Log file not found:', logFile);
}

// Check for common error patterns in code
console.log('\n📋 Checking for Common Error Patterns in Code...\n');

const filesToCheck = [
  'src/main.js',
  'public/renderer.js',
  'audio-manager.js',
  'preload.cjs'
];

filesToCheck.forEach(file => {
  const filePath = path.join(PROJECT_ROOT, file);
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf-8');
    
    // Check for console.error calls
    const errorCalls = (content.match(/console\.error/g) || []).length;
    const warnCalls = (content.match(/console\.warn/g) || []).length;
    
    if (errorCalls > 0 || warnCalls > 0) {
      console.log(`   ${file}:`);
      if (errorCalls > 0) console.log(`      console.error calls: ${errorCalls}`);
      if (warnCalls > 0) console.log(`      console.warn calls: ${warnCalls}`);
    }
  }
});

console.log('\n💡 To check errors in real-time:');
console.log('   1. Open Electron DevTools (Ctrl+Shift+I)');
console.log('   2. Run: consoleErrorDebugger.runDiagnostics()');
console.log('   3. Check: consoleErrorDebugger.errors');
console.log('   4. Export: consoleErrorDebugger.exportLog()\n');

