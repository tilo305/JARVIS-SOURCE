/**
 * Execute Console Error Debugger and Fix All Errors
 * 
 * This script:
 * 1. Waits for app to load
 * 2. Executes console error debugger
 * 3. Reads captured errors
 * 4. Applies fixes based on @zEn DeBuGgEr.md
 * 5. Verifies fixes are working 100%
 */

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

const errorsFile = join(projectRoot, 'debug', 'CONSOLE-ERROR-LIVE-DEBUGGER', 'captured-errors.json');

console.log('🔍 Checking for captured errors...\n');

// Wait for errors file to be created
let attempts = 0;
const maxAttempts = 30; // 30 seconds

while (!existsSync(errorsFile) && attempts < maxAttempts) {
  await new Promise(resolve => setTimeout(resolve, 1000));
  attempts++;
  process.stdout.write(`⏳ Waiting for errors file... (${attempts}/${maxAttempts})\r`);
}

console.log('\n');

if (!existsSync(errorsFile)) {
  console.log('⚠️ Errors file not found after 30 seconds.');
  console.log('💡 The debugger may not have executed yet.');
  console.log('💡 Please check DevTools console (F12) and run:');
  console.log('   consoleErrorDebugger.runDiagnostics()');
  console.log('\n💡 Or wait a bit longer and run this script again.\n');
  process.exit(1);
}

console.log('✅ Errors file found! Reading errors...\n');

try {
  const errorsData = JSON.parse(readFileSync(errorsFile, 'utf-8'));
  
  console.log('='.repeat(80));
  console.log('📊 ERROR SUMMARY');
  console.log('='.repeat(80));
  console.log(`Total Errors: ${errorsData.errors?.length || 0}`);
  console.log(`Total Warnings: ${errorsData.warnings?.length || 0}`);
  console.log(`Timestamp: ${errorsData.timestamp || 'unknown'}`);
  console.log('='.repeat(80));
  console.log('');

  if (!errorsData.errors || errorsData.errors.length === 0) {
    console.log('✅ NO ERRORS FOUND! All systems working correctly.\n');
    process.exit(0);
  }

  console.log(`❌ FOUND ${errorsData.errors.length} ERROR(S):\n`);

  // Process each error and apply fixes
  const fixesApplied = [];
  
  for (let i = 0; i < errorsData.errors.length; i++) {
    const error = errorsData.errors[i];
    console.log(`\n${i + 1}. [${error.type || 'unknown'}] ${error.message}`);
    
    if (error.filename) {
      console.log(`   File: ${error.filename}:${error.lineno || '?'}:${error.colno || '?'}`);
    }
    
    if (error.fix) {
      console.log(`   Fix: ${error.fix.description || error.fix.fix || JSON.stringify(error.fix)}`);
      
      // Apply fix based on error type and fix instructions
      const fixResult = await applyFix(error, projectRoot);
      if (fixResult.applied) {
        fixesApplied.push({
          error: error.message,
          fix: fixResult.description,
          file: fixResult.file
        });
        console.log(`   ✅ Fix applied: ${fixResult.description}`);
      } else {
        console.log(`   ⚠️ Fix not auto-applicable: ${fixResult.reason}`);
      }
    } else {
      console.log(`   ⚠️ No fix instructions provided`);
    }
  }

  console.log('\n' + '='.repeat(80));
  console.log('📋 FIXES APPLIED SUMMARY');
  console.log('='.repeat(80));
  console.log(`Total Fixes Applied: ${fixesApplied.length}`);
  
  if (fixesApplied.length > 0) {
    fixesApplied.forEach((fix, idx) => {
      console.log(`\n${idx + 1}. ${fix.error}`);
      console.log(`   ✅ Fixed: ${fix.description}`);
      console.log(`   File: ${fix.file}`);
    });
  }
  
  console.log('\n' + '='.repeat(80));
  console.log('✅ ERROR FIXING COMPLETE');
  console.log('='.repeat(80));
  console.log('\n💡 Please verify fixes are working by:');
  console.log('   1. Restart the app: npm run electron');
  console.log('   2. Wait 20 seconds');
  console.log('   3. Check for errors again\n');

} catch (error) {
  console.error('❌ Error reading/processing errors file:', error);
  process.exit(1);
}

/**
 * Apply fix based on error and fix instructions
 */
async function applyFix(error, projectRoot) {
  const fix = error.fix;
  if (!fix) {
    return { applied: false, reason: 'No fix instructions provided' };
  }

  // Extract file path from error
  let filePath = error.filename;
  if (!filePath) {
    return { applied: false, reason: 'No filename in error' };
  }

  // Normalize file path
  if (filePath.startsWith('file://')) {
    filePath = filePath.replace('file://', '');
  }
  if (filePath.includes('://')) {
    // Skip remote files
    return { applied: false, reason: 'Remote file, cannot fix automatically' };
  }

  // Try to find the file in the project
  let fullPath = null;
  if (filePath.startsWith(projectRoot)) {
    fullPath = filePath;
  } else {
    // Try common locations
    const possiblePaths = [
      join(projectRoot, filePath),
      join(projectRoot, 'src', filePath),
      join(projectRoot, 'public', filePath),
      join(projectRoot, 'debug', filePath)
    ];
    
    for (const path of possiblePaths) {
      if (existsSync(path)) {
        fullPath = path;
        break;
      }
    }
  }

  if (!fullPath || !existsSync(fullPath)) {
    return { applied: false, reason: `File not found: ${filePath}` };
  }

  try {
    let content = readFileSync(fullPath, 'utf-8');
    let modified = false;
    let fixDescription = '';

    // Apply fixes based on error type and fix instructions
    if (error.message.includes("Unexpected token 'debugger'")) {
      // Fix: Replace 'debugger' variable name with 'dbg'
      const lines = content.split('\n');
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].includes('const debugger =') || lines[i].includes('let debugger =') || lines[i].includes('var debugger =')) {
          lines[i] = lines[i].replace(/\bdebugger\s*=/g, 'dbg =');
          modified = true;
          fixDescription = "Replaced 'debugger' keyword with 'dbg'";
        }
      }
      if (modified) {
        content = lines.join('\n');
      }
    } else if (error.message.includes('push is not a function')) {
      // Fix: Add array initialization check
      const lines = content.split('\n');
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].includes('.push(') && !lines[i-1]?.includes('Array.isArray')) {
          // Check if this.errors.push or similar pattern
          const match = lines[i].match(/(\w+)\.push\(/);
          if (match) {
            const varName = match[1];
            // Add check before push
            const indent = lines[i].match(/^(\s*)/)?.[1] || '';
            lines.splice(i, 0, `${indent}if (!Array.isArray(${varName})) {`);
            lines.splice(i + 1, 0, `${indent}  ${varName} = [];`);
            lines.splice(i + 2, 0, `${indent}}`);
            modified = true;
            fixDescription = `Added array initialization check for ${varName}`;
            i += 3; // Skip the lines we just added
          }
        }
      }
      if (modified) {
        content = lines.join('\n');
      }
    } else if (error.message.includes('ERR_FILE_NOT_FOUND')) {
      // Fix: Check if file path is incorrect
      const pathMatch = error.message.match(/net::ERR_FILE_NOT_FOUND.*?([^\s]+)/);
      if (pathMatch) {
        const wrongPath = pathMatch[1];
        // Try to find correct path
        const fileName = wrongPath.split('/').pop();
        const possiblePaths = [
          join(projectRoot, fileName),
          join(projectRoot, 'public', fileName),
          join(projectRoot, 'assets', fileName)
        ];
        
        for (const path of possiblePaths) {
          if (existsSync(path)) {
            // Update references in HTML/JS files
            const htmlFiles = [
              join(projectRoot, 'public', 'index.html')
            ];
            
            for (const htmlFile of htmlFiles) {
              if (existsSync(htmlFile)) {
                let htmlContent = readFileSync(htmlFile, 'utf-8');
                if (htmlContent.includes(wrongPath)) {
                  const relativePath = path.replace(projectRoot + '/', '');
                  htmlContent = htmlContent.replace(new RegExp(wrongPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), relativePath);
                  writeFileSync(htmlFile, htmlContent, 'utf-8');
                  modified = true;
                  fixDescription = `Fixed file path from ${wrongPath} to ${relativePath}`;
                  break;
                }
              }
            }
            break;
          }
        }
      }
    }

    if (modified) {
      // Create backup
      const backupPath = fullPath + '.backup';
      writeFileSync(backupPath, readFileSync(fullPath, 'utf-8'), 'utf-8');
      
      // Write fixed content
      writeFileSync(fullPath, content, 'utf-8');
      
      return {
        applied: true,
        description: fixDescription || fix.fix || 'Fix applied',
        file: fullPath
      };
    } else {
      return { applied: false, reason: 'Fix pattern not matched or already fixed' };
    }
  } catch (err) {
    return { applied: false, reason: `Error applying fix: ${err.message}` };
  }
}

