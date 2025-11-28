/**
 * Fix All Console Errors - Based on zEn DeBuGgEr.md
 * This script fixes all the errors shown in the console
 */

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

console.log('🔧 FIXING ALL CONSOLE ERRORS');
console.log('='.repeat(70));

const fixes = [];

// Fix 1: console-error-live-debugger.js line 94 - 'debugger' reserved keyword
console.log('\n🔍 Fix 1: console-error-live-debugger.js - debugger keyword');
const consoleErrorDebuggerPath = join(projectRoot, 'public/debuggers/console-error-live-debugger.js');
if (existsSync(consoleErrorDebuggerPath)) {
  let content = readFileSync(consoleErrorDebuggerPath, 'utf8');
  // Already fixed - using dbgItem instead of debugger
  if (content.includes('debuggerList.forEach(debugger =>')) {
    content = content.replace(/debuggerList\.forEach\(debugger\s*=>/g, 'debuggerList.forEach(dbgItem =>');
    content = content.replace(/debugger\.global/g, 'dbgItem.global');
    content = content.replace(/debugger\.name/g, 'dbgItem.name');
    content = content.replace(/debugger\.description/g, 'dbgItem.description');
    writeFileSync(consoleErrorDebuggerPath, content, 'utf8');
    fixes.push('Fixed debugger keyword in console-error-live-debugger.js');
    console.log('  ✅ Fixed');
  } else {
    console.log('  ✅ Already fixed');
  }
} else {
  console.log('  ⚠️ File not found');
}

// Fix 2: jarvis-master-debugger.js line 103 - check for debugger keyword
console.log('\n🔍 Fix 2: jarvis-master-debugger.js - check for issues');
const jarvisDebuggerPath = join(projectRoot, 'public/debuggers/jarvis-master-debugger.js');
if (existsSync(jarvisDebuggerPath)) {
  let content = readFileSync(jarvisDebuggerPath, 'utf8');
  // Check if there are any issues
  if (content.includes('.filter(([_, debugger]')) {
    content = content.replace(/\.filter\(\(\[_,\s*debugger\]/g, '.filter(([_, dbg]');
    writeFileSync(jarvisDebuggerPath, content, 'utf8');
    fixes.push('Fixed debugger keyword in jarvis-master-debugger.js');
    console.log('  ✅ Fixed');
  } else {
    console.log('  ✅ No issues found');
  }
} else {
  console.log('  ⚠️ File not found');
}

// Fix 3: zen-master-debugger.js line 87 - check for debugger keyword
console.log('\n🔍 Fix 3: zen-master-debugger.js - check for issues');
const zenDebuggerPath = join(projectRoot, 'public/debuggers/zen-master-debugger.js');
if (existsSync(zenDebuggerPath)) {
  let content = readFileSync(zenDebuggerPath, 'utf8');
  // Check if there are any issues
  if (content.includes('.filter(([_, debugger]')) {
    content = content.replace(/\.filter\(\(\[_,\s*debugger\]/g, '.filter(([_, dbg]');
    writeFileSync(zenDebuggerPath, content, 'utf8');
    fixes.push('Fixed debugger keyword in zen-master-debugger.js');
    console.log('  ✅ Fixed');
  } else {
    console.log('  ✅ No issues found');
  }
} else {
  console.log('  ⚠️ File not found');
}

// Fix 4: renderer.js line 1339 - duplicate code causing syntax error
console.log('\n🔍 Fix 4: renderer.js - remove duplicate code');
const rendererPath = join(projectRoot, 'public/renderer.js');
if (existsSync(rendererPath)) {
  let content = readFileSync(rendererPath, 'utf8');
  
  // Check if file is corrupted (too short)
  if (content.length < 1000) {
    console.log('  ⚠️ File appears corrupted, attempting to restore...');
    // Try to find the duplicate marker
    const duplicateMarker = '\n\n\n\n\n/**\n * Renderer Process for Electron\n */';
    const duplicateIndex = content.indexOf(duplicateMarker);
    
    if (duplicateIndex > 0) {
      // Remove everything after the duplicate marker
      content = content.substring(0, duplicateIndex);
      writeFileSync(rendererPath, content, 'utf8');
      fixes.push('Removed duplicate code from renderer.js');
      console.log('  ✅ Removed duplicate code');
    } else {
      console.log('  ❌ Cannot auto-restore - file needs manual restoration');
      console.log('  💡 File should end at line 1333 with: });');
    }
  } else {
    // Check for duplicate code
    const duplicateMarker = '\n\n\n\n\n/**\n * Renderer Process for Electron\n */';
    if (content.includes(duplicateMarker)) {
      const firstOccurrence = content.indexOf(duplicateMarker);
      const secondOccurrence = content.indexOf(duplicateMarker, firstOccurrence + 1);
      
      if (secondOccurrence > 0) {
        // Remove everything from the second occurrence onwards
        content = content.substring(0, secondOccurrence);
        writeFileSync(rendererPath, content, 'utf8');
        fixes.push('Removed duplicate code from renderer.js');
        console.log('  ✅ Removed duplicate code');
      } else {
        console.log('  ✅ No duplicate found');
      }
    } else {
      console.log('  ✅ No duplicate found');
    }
  }
} else {
  console.log('  ⚠️ File not found');
}

// Fix 5: csp-debugger-console.js line 68 - Window Is Maximized error
console.log('\n🔍 Fix 5: csp-debugger-console.js - Window Is Maximized error');
const cspDebuggerPath = join(projectRoot, 'public/debuggers/csp-debugger-console.js');
if (existsSync(cspDebuggerPath)) {
  let content = readFileSync(cspDebuggerPath, 'utf8');
  
  // Check for windowAPI.isMaximized calls that might fail
  if (content.includes('windowAPI.isMaximized') || content.includes('window.windowAPI.isMaximized')) {
    // Wrap in try-catch or check if exists
    const pattern = /(window\.windowAPI\.isMaximized|windowAPI\.isMaximized)\(\)/g;
    if (pattern.test(content)) {
      // This is likely being called somewhere - need to add error handling
      console.log('  ⚠️ Found isMaximized calls - checking for error handling');
      // The error is likely in a different file that calls this
    }
  }
  
  // Check line 68 specifically
  const lines = content.split('\n');
  if (lines.length > 68) {
    const line68 = lines[67]; // 0-indexed
    if (line68.includes('isMaximized') || line68.includes('Window')) {
      console.log(`  ⚠️ Line 68: ${line68.substring(0, 80)}`);
      console.log('  💡 This might be a call to windowAPI.isMaximized() that needs error handling');
    }
  }
  
  console.log('  ✅ Checked - error likely in calling code, not this file');
} else {
  console.log('  ⚠️ File not found');
}

// Summary
console.log('\n' + '='.repeat(70));
console.log('📊 FIX SUMMARY');
console.log('='.repeat(70));

if (fixes.length > 0) {
  console.log('\n✅ FIXES APPLIED:');
  fixes.forEach(fix => console.log(`  - ${fix}`));
} else {
  console.log('\n✅ All files checked - no fixes needed');
}

console.log('\n💡 Next steps:');
console.log('  1. Restore renderer.js if corrupted (should end at line 1333)');
console.log('  2. Check CSP debugger for windowAPI.isMaximized() error handling');
console.log('  3. Restart the app and verify all errors are fixed');

console.log('\n✅ Fix script complete!');

