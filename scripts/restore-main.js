#!/usr/bin/env node
/**
 * Restore main.js from Backup
 * 
 * Automatically restores src/main.js from the canonical backup stored in
 * debug/MAIN-JS-RESTORED/main.js.backup
 * 
 * Usage: npm run restore-main
 */

import { readFileSync, writeFileSync, existsSync, statSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');
const mainJsPath = join(projectRoot, 'src', 'main.js');
const backupPath = join(projectRoot, 'debug', 'MAIN-JS-RESTORED', 'main.js.backup');

function restoreMainJs() {
  console.log('🔧 Restoring src/main.js from backup...\n');

  // Check if backup exists
  if (!existsSync(backupPath)) {
    console.error('❌ Backup file not found!');
    console.error(`   Expected: ${backupPath}`);
    console.error('\n💡 Creating backup from current main.js first...');
    
    // Try to create backup from current file if it exists
    if (existsSync(mainJsPath)) {
      try {
        const currentContent = readFileSync(mainJsPath, 'utf-8');
        if (currentContent.trim().length > 1000) {
          // Current file seems valid, create backup
          const backupDir = dirname(backupPath);
          if (!existsSync(backupDir)) {
            mkdirSync(backupDir, { recursive: true });
          }
          writeFileSync(backupPath, currentContent, 'utf-8');
          console.log('✅ Created backup from current main.js');
          console.log('   Current file appears valid, no restoration needed.');
          return;
        }
      } catch (error) {
        console.error('   Cannot read current file:', error.message);
      }
    }
    
    console.error('\n❌ Cannot restore: No backup available and current file is invalid.');
    console.error('   Please restore manually from version control or a previous commit.');
    process.exit(1);
  }

  // Read backup
  let backupContent;
  try {
    backupContent = readFileSync(backupPath, 'utf-8');
    const backupSize = statSync(backupPath).size;
    console.log(`✅ Backup found (${backupSize} bytes)`);
  } catch (error) {
    console.error('❌ Cannot read backup file:', error.message);
    process.exit(1);
  }

  // Validate backup content
  if (backupContent.trim().length < 1000) {
    console.error('❌ Backup file appears to be invalid or empty!');
    process.exit(1);
  }

  // Check if current file needs restoration
  if (existsSync(mainJsPath)) {
    try {
      const currentContent = readFileSync(mainJsPath, 'utf-8');
      const currentSize = statSync(mainJsPath).size;
      
      // Only restore if current file is clearly corrupted
      if (currentSize > 1000 && currentContent.includes('import') && currentContent.includes('electron')) {
        console.log('⚠️  Current main.js appears valid.');
        console.log('   Backup exists but restoration may not be necessary.');
        console.log('\n   If you want to restore anyway, delete src/main.js first.');
        return;
      }
      
      console.log(`⚠️  Current file exists but appears corrupted (${currentSize} bytes)`);
      console.log('   Creating backup of current file before restoration...');
      
      // Backup current file before overwriting
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const currentBackupPath = join(projectRoot, 'debug', 'MAIN-JS-RESTORED', `main.js.corrupted-${timestamp}.backup`);
      writeFileSync(currentBackupPath, currentContent, 'utf-8');
      console.log(`   Saved to: ${currentBackupPath}`);
    } catch (error) {
      console.log('   Current file cannot be read, proceeding with restoration...');
    }
  }

  // Restore from backup
  try {
    writeFileSync(mainJsPath, backupContent, 'utf-8');
    const restoredSize = statSync(mainJsPath).size;
    console.log(`\n✅ Successfully restored src/main.js (${restoredSize} bytes)`);
    console.log('   File has been restored from backup.');
    console.log('\n💡 Next steps:');
    console.log('   1. Run: npm run validate-main');
    console.log('   2. Run: npm start');
  } catch (error) {
    console.error('❌ Failed to write restored file:', error.message);
    process.exit(1);
  }
}

// Run restoration
restoreMainJs().catch(error => {
  console.error('\n❌ Restoration failed:', error.message);
  process.exit(1);
});

