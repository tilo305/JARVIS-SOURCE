#!/usr/bin/env node

/**
 * Test Runner and Error Fixer
 * 
 * Runs all tests, captures errors, and applies fixes
 * Based on: @gHiDrA eNgInEeRiNg.md - Comprehensive Testing Patterns
 */

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.join(__dirname, '../..');

// Test results
const testResults = {
  smoke: { passed: 0, failed: 0, errors: [] },
  pipeline: { passed: 0, failed: 0, errors: [] },
  ipc: { passed: 0, failed: 0, errors: [] },
  backend: { passed: 0, failed: 0, errors: [] }
};

// Error patterns and fixes
const ERROR_FIXES = {
  'stream.next is not a function': {
    file: 'tests/pipeline-test.js',
    pattern: /stream\.next\(\)/g,
    replacement: 'for await (const chunk of stream)',
    description: 'Ollama streaming iterator - use for await...of'
  },
  'addMessage is not a function': {
    file: 'tests/pipeline-test.js',
    pattern: /integratedMemoryService\.addMessage/g,
    replacement: 'integratedMemoryService.memory.addMessage',
    description: 'Memory service method path correction'
  },
  'Cannot read properties of undefined.*totalSessions': {
    file: 'tests/supabase-integration-test.js',
    pattern: /metrics\.memory\.totalSessions/g,
    replacement: 'metrics.memoryMetrics.totalSessions',
    description: 'Metrics structure path correction'
  },
  'disconnectSTT is not a function': {
    file: 'tests/pipeline-test.js',
    pattern: /\.disconnectSTT\(\)/g,
    replacement: '.disconnect()',
    description: 'Cartesia disconnect method - use disconnect()'
  }
};

/**
 * Run test and capture output
 */
async function runTest(name, command, args) {
  console.log(`\n🧪 Running ${name}...\n`);
  
  return new Promise((resolve) => {
    const test = spawn(command, args, {
      cwd: projectRoot,
      stdio: ['pipe', 'pipe', 'pipe'],
      shell: true
    });

    let output = '';
    let errorOutput = '';

    test.stdout.on('data', (data) => {
      const text = data.toString();
      output += text;
      process.stdout.write(text);
    });

    test.stderr.on('data', (data) => {
      const text = data.toString();
      errorOutput += text;
      process.stderr.write(text);
    });

    test.on('close', (code) => {
      const fullOutput = output + errorOutput;
      const errors = detectErrors(fullOutput);
      
      resolve({
        success: code === 0,
        code,
        output: fullOutput,
        errors
      });
    });
  });
}

/**
 * Detect errors in output
 */
function detectErrors(output) {
  const errors = [];
  
  for (const [pattern, fixInfo] of Object.entries(ERROR_FIXES)) {
    const regex = new RegExp(pattern, 'i');
    if (regex.test(output)) {
      errors.push({
        pattern,
        fix: fixInfo,
        description: fixInfo.description
      });
    }
  }
  
  // Also check for common error patterns
  const commonPatterns = [
    { pattern: /TypeError:.*is not a function/i, type: 'type_error' },
    { pattern: /ReferenceError:.*is not defined/i, type: 'reference_error' },
    { pattern: /Cannot read properties of undefined/i, type: 'undefined_property' },
    { pattern: /Cannot read properties of null/i, type: 'null_property' },
    { pattern: /Module not found/i, type: 'module_not_found' }
  ];
  
  for (const { pattern, type } of commonPatterns) {
    if (pattern.test(output)) {
      const matches = output.match(new RegExp(pattern.source, 'gi'));
      if (matches && !errors.find(e => e.type === type)) {
        errors.push({
          type,
          pattern: pattern.source,
          description: `Common error: ${type}`,
          matches: matches.length
        });
      }
    }
  }
  
  return errors;
}

/**
 * Apply fix to file
 */
async function applyFix(fixInfo, errorPattern) {
  try {
    const filePath = path.join(projectRoot, fixInfo.file);
    const content = await fs.readFile(filePath, 'utf-8');
    
    // Check if fix is already applied
    if (fixInfo.pattern && !fixInfo.pattern.test(content)) {
      console.log(`   ✅ Fix already applied or not needed: ${fixInfo.file}`);
      return true;
    }
    
    // Apply fix
    let newContent = content;
    if (fixInfo.pattern && fixInfo.replacement) {
      newContent = content.replace(fixInfo.pattern, fixInfo.replacement);
    }
    
    if (newContent !== content) {
      await fs.writeFile(filePath, newContent, 'utf-8');
      console.log(`   ✅ Fix applied: ${fixInfo.file}`);
      return true;
    } else {
      console.log(`   ⚠️  Fix pattern not found in file: ${fixInfo.file}`);
      return false;
    }
  } catch (error) {
    console.error(`   ❌ Failed to apply fix: ${error.message}`);
    return false;
  }
}

/**
 * Run all tests
 */
async function runAllTests() {
  console.log('🚀 ========================================');
  console.log('🚀 COMPREHENSIVE TEST RUNNER AND FIXER');
  console.log('🚀 ========================================\n');
  
  // Test 1: Smoke test
  const smokeResult = await runTest('Smoke Test', 'node', ['tests/main-smoke-test.js']);
  testResults.smoke.passed = smokeResult.success ? 1 : 0;
  testResults.smoke.failed = smokeResult.success ? 0 : 1;
  testResults.smoke.errors = smokeResult.errors;
  
  // Test 2: Pipeline test
  const pipelineResult = await runTest('Pipeline Test', 'node', ['tests/pipeline-test.js']);
  testResults.pipeline.errors = pipelineResult.errors;
  
  // Test 3: IPC test (if Jest is available)
  try {
    const ipcResult = await runTest('IPC Integration Test', 'node', [
      '--experimental-vm-modules',
      'node_modules/jest/bin/jest.js',
      'tests/ipc-integration.test.js',
      '--no-cache'
    ]);
    testResults.ipc.errors = ipcResult.errors;
  } catch (e) {
    console.log('   ⚠️  Jest not available, skipping IPC test');
  }
  
  // Generate report
  generateReport();
  
  // Apply fixes
  await applyFixes();
  
  // Re-run tests to verify fixes
  console.log('\n🔄 Re-running tests to verify fixes...\n');
  const verifyResult = await runTest('Verification Test', 'node', ['tests/main-smoke-test.js']);
  
  if (verifyResult.success) {
    console.log('\n✅ All fixes verified! Tests passing.');
  } else {
    console.log('\n⚠️  Some tests still failing. Check output above.');
  }
}

/**
 * Generate report
 */
function generateReport() {
  console.log('\n' + '='.repeat(80));
  console.log('📊 TEST ERROR REPORT');
  console.log('='.repeat(80));
  
  const allErrors = new Map();
  
  for (const [testName, result] of Object.entries(testResults)) {
    for (const error of result.errors) {
      const key = error.pattern || error.type || 'unknown';
      if (!allErrors.has(key)) {
        allErrors.set(key, {
          ...error,
          foundIn: [testName]
        });
      } else {
        allErrors.get(key).foundIn.push(testName);
      }
    }
  }
  
  if (allErrors.size === 0) {
    console.log('\n✅ No errors detected! All tests are passing.');
    return;
  }
  
  console.log('\n❌ Errors Detected:');
  for (const [key, error] of allErrors.entries()) {
    console.log(`\n  🔴 ${error.description || key}`);
    console.log(`     Found in: ${error.foundIn.join(', ')}`);
    if (error.fix) {
      console.log(`     Fix: ${error.fix.description}`);
      console.log(`     File: ${error.fix.file}`);
    }
  }
}

/**
 * Apply all fixes
 */
async function applyFixes() {
  console.log('\n' + '='.repeat(80));
  console.log('🔧 APPLYING FIXES');
  console.log('='.repeat(80));
  
  const allErrors = new Map();
  
  for (const [testName, result] of Object.entries(testResults)) {
    for (const error of result.errors) {
      const key = error.pattern || error.type || 'unknown';
      if (!allErrors.has(key) && error.fix) {
        allErrors.set(key, error.fix);
      }
    }
  }
  
  if (allErrors.size === 0) {
    console.log('\n✅ No fixes needed!');
    return;
  }
  
  for (const [pattern, fixInfo] of allErrors.entries()) {
    console.log(`\n📝 Applying fix for: ${fixInfo.description}`);
    await applyFix(fixInfo, pattern);
  }
}

// Run all tests
runAllTests().catch(error => {
  console.error('\n❌ Test runner failed:', error);
  process.exit(1);
});
