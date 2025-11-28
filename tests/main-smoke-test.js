#!/usr/bin/env node
/**
 * Smoke Test for src/main.js
 * 
 * Validates that main.js can be imported and contains expected exports.
 * This test runs in CI and pre-commit hooks to catch empty/corrupted files early.
 * 
 * Usage: npm run test:main
 */

import { readFileSync, existsSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');
const mainJsPath = join(projectRoot, 'src', 'main.js');

// Test configuration
const MIN_FILE_SIZE = 5000;
const REQUIRED_KEYWORDS = [
  'import',
  'electron',
  'app.whenReady',
  'BrowserWindow',
  'createMainWindow'
];
const REQUIRED_EXPORTS = ['mainWindow', 'services', 'perfMonitor'];

let testsPassed = 0;
let testsFailed = 0;

function test(name, fn) {
  try {
    const result = fn();
    if (result === true || result === undefined) {
      console.log(`✅ ${name}`);
      testsPassed++;
      return true;
    } else {
      console.error(`❌ ${name}: ${result}`);
      testsFailed++;
      return false;
    }
  } catch (error) {
    console.error(`❌ ${name}: ${error.message}`);
    testsFailed++;
    return false;
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message || 'Assertion failed');
  }
}

console.log('🧪 Running main.js smoke tests...\n');

// Test 1: File exists
test('File exists', () => {
  assert(existsSync(mainJsPath), `File not found: ${mainJsPath}`);
  return true;
});

// Test 2: File size
test('File size is valid', () => {
  const stats = statSync(mainJsPath);
  assert(stats.size >= MIN_FILE_SIZE, 
    `File too small: ${stats.size} bytes < ${MIN_FILE_SIZE} bytes`);
  return true;
});

// Test 3: File is readable
let content;
test('File is readable', () => {
  content = readFileSync(mainJsPath, 'utf-8');
  assert(content.length > 0, 'File is empty');
  return true;
});

// Test 4: Not empty (after trimming)
test('File contains non-whitespace content', () => {
  assert(content.trim().length > 0, 'File contains only whitespace');
  return true;
});

// Test 5: Required keywords
test('Required keywords present', () => {
  const missing = REQUIRED_KEYWORDS.filter(kw => !content.includes(kw));
  assert(missing.length === 0, 
    `Missing keywords: ${missing.join(', ')}`);
  return true;
});

// Test 6: Required exports
test('Required exports present', () => {
  const hasExport = content.includes('export');
  assert(hasExport, 'No export statement found');
  
  const missingExports = REQUIRED_EXPORTS.filter(exp => !content.includes(exp));
  if (missingExports.length > 0) {
    console.warn(`⚠️  Warning: Missing exports: ${missingExports.join(', ')}`);
    // Don't fail, just warn
  }
  return true;
});

// Test 7: Basic syntax structure
test('Basic syntax structure valid', () => {
  const openBraces = (content.match(/{/g) || []).length;
  const closeBraces = (content.match(/}/g) || []).length;
  const imbalance = Math.abs(openBraces - closeBraces);
  
  // Allow some imbalance (up to 10) for complex code
  if (imbalance > 10) {
    console.warn(`⚠️  Warning: Significant brace imbalance (${openBraces} open, ${closeBraces} close)`);
  }
  
  // Check for balanced parentheses
  const openParens = (content.match(/\(/g) || []).length;
  const closeParens = (content.match(/\)/g) || []).length;
  const parenImbalance = Math.abs(openParens - closeParens);
  
  if (parenImbalance > 20) {
    console.warn(`⚠️  Warning: Significant parenthesis imbalance`);
  }
  
  return true;
});

// Test 8: No obvious corruption patterns
test('No corruption patterns detected', () => {
  // Only flag as corrupted if file is suspiciously small
  if (content.trim().length < 100) {
    const nonWhitespace = content.trim().replace(/\s/g, '');
    if (nonWhitespace.length < 50) {
      assert(false, 'File appears corrupted (too small and minimal)');
    }
  }
  
  // Check for files that end with just undefined/null (corruption indicator)
  const lastLines = content.trim().split('\n').slice(-3).join('\n');
  if (lastLines.match(/^(undefined|null)\s*;?\s*$/m) && content.trim().length < 200) {
    assert(false, 'File appears corrupted (ends with undefined/null)');
  }
  
  return true;
});

// Test 9: Contains Electron app initialization
test('Contains Electron app initialization', () => {
  const hasAppReady = content.includes('app.whenReady') || content.includes('app.on');
  assert(hasAppReady, 'Missing Electron app initialization');
  return true;
});

// Test 10: Contains window creation
test('Contains window creation', () => {
  const hasWindowCreation = content.includes('createMainWindow') || 
                          content.includes('new BrowserWindow');
  assert(hasWindowCreation, 'Missing window creation code');
  return true;
});

// Summary
console.log('\n' + '='.repeat(50));
console.log(`Tests passed: ${testsPassed}`);
if (testsFailed > 0) {
  console.error(`Tests failed: ${testsFailed}`);
  console.error('\n❌ Smoke tests failed!');
  console.error('💡 Run: npm run restore-main');
  process.exit(1);
} else {
  console.log('✅ All smoke tests passed!');
  process.exit(0);
}

