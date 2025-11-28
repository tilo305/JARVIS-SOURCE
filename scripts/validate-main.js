#!/usr/bin/env node
/**
 * Preflight Guard Script for main.js
 * 
 * Validates that src/main.js exists and contains valid code before Electron launches.
 * This prevents silent hangs when the file is accidentally cleared or corrupted.
 * 
 * Usage: node scripts/validate-main.js
 * 
 * Exit codes:
 * - 0: Validation passed
 * - 1: File missing or invalid
 */

import { readFileSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');
const mainJsPath = join(projectRoot, 'src', 'main.js');

// Minimum file size (bytes) - main.js should be at least 5KB
const MIN_FILE_SIZE = 5000;

// Required keywords that must exist in main.js
const REQUIRED_KEYWORDS = [
  'import',
  'electron',
  'app.whenReady',
  'BrowserWindow',
  'createMainWindow'
];

// Required exports (if any)
const REQUIRED_EXPORTS = [
  'mainWindow',
  'services'
];

function validateMainJs() {
  console.log('🔍 Validating src/main.js...\n');

  // Check 1: File exists
  try {
    const stats = statSync(mainJsPath);
    console.log('✅ File exists');
  } catch (error) {
    console.error('❌ CRITICAL: src/main.js does not exist!');
    console.error(`   Expected path: ${mainJsPath}`);
    console.error('\n💡 Run: npm run restore-main');
    process.exit(1);
  }

  // Check 2: File size
  const stats = statSync(mainJsPath);
  const fileSize = stats.size;
  
  if (fileSize < MIN_FILE_SIZE) {
    console.error(`❌ CRITICAL: src/main.js is too small (${fileSize} bytes < ${MIN_FILE_SIZE} bytes)`);
    console.error('   File appears to be empty or corrupted!');
    console.error('\n💡 Run: npm run restore-main');
    process.exit(1);
  }
  console.log(`✅ File size valid (${fileSize} bytes)`);

  // Check 3: Read and validate content
  let content;
  try {
    content = readFileSync(mainJsPath, 'utf-8');
  } catch (error) {
    console.error('❌ CRITICAL: Cannot read src/main.js');
    console.error(`   Error: ${error.message}`);
    process.exit(1);
  }

  // Check 4: Not empty (after trimming whitespace)
  const trimmedContent = content.trim();
  if (trimmedContent.length === 0) {
    console.error('❌ CRITICAL: src/main.js is empty (only whitespace)');
    console.error('\n💡 Run: npm run restore-main');
    process.exit(1);
  }
  console.log('✅ File contains content');

  // Check 5: Required keywords
  const missingKeywords = REQUIRED_KEYWORDS.filter(keyword => !content.includes(keyword));
  if (missingKeywords.length > 0) {
    console.error(`❌ CRITICAL: Missing required keywords: ${missingKeywords.join(', ')}`);
    console.error('   File appears to be corrupted or incomplete!');
    console.error('\n💡 Run: npm run restore-main');
    process.exit(1);
  }
  console.log('✅ Required keywords present');

  // Check 6: Required exports
  const missingExports = REQUIRED_EXPORTS.filter(exp => !content.includes(`export`) || !content.includes(exp));
  if (missingExports.length > 0) {
    console.warn(`⚠️  Warning: Some expected exports may be missing: ${missingExports.join(', ')}`);
    // Don't exit for missing exports, just warn
  } else {
    console.log('✅ Required exports present');
  }

  // Check 7: Basic syntax validation (check for balanced braces)
  const openBraces = (content.match(/{/g) || []).length;
  const closeBraces = (content.match(/}/g) || []).length;
  if (Math.abs(openBraces - closeBraces) > 10) {
    console.warn(`⚠️  Warning: Significant brace imbalance (${openBraces} open, ${closeBraces} close)`);
    console.warn('   File may have syntax errors');
  } else {
    console.log('✅ Basic syntax structure valid');
  }

  // Check 8: Check for obvious corruption patterns
  // Only check if file is suspiciously small or clearly empty
  if (trimmedContent.length < 100) {
    // Check if it's only whitespace or very minimal content
    const nonWhitespace = trimmedContent.replace(/\s/g, '');
    if (nonWhitespace.length < 50) {
      console.error('❌ CRITICAL: File appears corrupted (too small and minimal)');
      console.error('\n💡 Run: npm run restore-main');
      process.exit(1);
    }
  }
  
  // Check for files that end with just undefined/null (corruption indicator)
  const lastLines = content.trim().split('\n').slice(-3).join('\n');
  if (lastLines.match(/^(undefined|null)\s*;?\s*$/m) && trimmedContent.length < 200) {
    console.error('❌ CRITICAL: File appears corrupted (ends with undefined/null)');
    console.error('\n💡 Run: npm run restore-main');
    process.exit(1);
  }

  console.log('\n✅ All validations passed! src/main.js is ready.');
  return true;
}

// Run validation
try {
  validateMainJs();
  process.exit(0);
} catch (error) {
  console.error('\n❌ Validation failed with error:', error.message);
  console.error('\n💡 Run: npm run restore-main');
  process.exit(1);
}

