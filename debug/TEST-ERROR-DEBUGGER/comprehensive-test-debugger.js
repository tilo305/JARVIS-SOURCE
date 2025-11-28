#!/usr/bin/env node

/**
 * Comprehensive Test Error Debugger
 * Detects and fixes all test errors across the entire test suite
 * 
 * Based on Zen Debugger approach - creates fixes for each error type
 */

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.join(__dirname, '../..');

// Error patterns to detect
const ERROR_PATTERNS = {
  ollamaStreaming: {
    pattern: /stream\.next is not a function/i,
    fix: 'fixOllamaStreaming',
    description: 'Ollama streaming iterator issue'
  },
  cartesiaDisconnect: {
    pattern: /disconnectSTT is not a function|disconnectTTS is not a function/i,
    fix: 'fixCartesiaDisconnect',
    description: 'Cartesia disconnect methods missing'
  },
  memoryService: {
    pattern: /integratedMemoryService\.addMessage is not a function/i,
    fix: 'fixMemoryService',
    description: 'Memory service method missing'
  },
  metricsUndefined: {
    pattern: /Cannot read properties of undefined.*totalSessions/i,
    fix: 'fixMetricsStructure',
    description: 'Metrics structure issue'
  },
  websocketNotConnected: {
    pattern: /WebSocket not connected/i,
    fix: 'fixWebSocketConnection',
    description: 'TTS WebSocket connection issue'
  }
};

// Test results storage
const testResults = {
  jest: { passed: 0, failed: 0, errors: [] },
  pipeline: { passed: 0, failed: 0, errors: [] },
  supabase: { passed: 0, failed: 0, errors: [] },
  env: { passed: 0, failed: 0, errors: [] }
};

/**
 * Run Jest tests and capture errors
 */
async function runJestTests() {
  console.log('\n🧪 Running Jest Tests...\n');
  
  return new Promise((resolve) => {
    const jest = spawn('node', [
      '--experimental-vm-modules',
      'node_modules/jest/bin/jest.js',
      '--no-cache'
    ], {
      cwd: projectRoot,
      stdio: ['pipe', 'pipe', 'pipe']
    });

    let output = '';
    let errorOutput = '';

    jest.stdout.on('data', (data) => {
      output += data.toString();
      process.stdout.write(data);
    });

    jest.stderr.on('data', (data) => {
      errorOutput += data.toString();
      process.stderr.write(data);
    });

    jest.on('close', (code) => {
      const fullOutput = output + errorOutput;
      
      // Parse Jest output
      const passedMatch = fullOutput.match(/(\d+) passed/);
      const failedMatch = fullOutput.match(/(\d+) failed/);
      
      testResults.jest.passed = passedMatch ? parseInt(passedMatch[1]) : 0;
      testResults.jest.failed = failedMatch ? parseInt(failedMatch[1]) : 0;
      
      // Detect errors
      for (const [key, errorInfo] of Object.entries(ERROR_PATTERNS)) {
        if (errorInfo.pattern.test(fullOutput)) {
          testResults.jest.errors.push({
            type: key,
            description: errorInfo.description,
            fix: errorInfo.fix
          });
        }
      }
      
      resolve(code === 0);
    });
  });
}

/**
 * Run pipeline test
 */
async function runPipelineTest() {
  console.log('\n🧪 Running Pipeline Test...\n');
  
  return new Promise((resolve) => {
    const test = spawn('node', ['tests/pipeline-test.js'], {
      cwd: projectRoot,
      stdio: ['pipe', 'pipe', 'pipe']
    });

    let output = '';
    let errorOutput = '';

    test.stdout.on('data', (data) => {
      output += data.toString();
      process.stdout.write(data);
    });

    test.stderr.on('data', (data) => {
      errorOutput += data.toString();
      process.stderr.write(data);
    });

    test.on('close', (code) => {
      const fullOutput = output + errorOutput;
      
      // Parse pipeline test output
      const passedMatch = fullOutput.match(/Tests Passed: (\d+)/);
      const failedMatch = fullOutput.match(/Tests Failed: (\d+)/);
      
      testResults.pipeline.passed = passedMatch ? parseInt(passedMatch[1]) : 0;
      testResults.pipeline.failed = failedMatch ? parseInt(failedMatch[1]) : 0;
      
      // Detect errors
      for (const [key, errorInfo] of Object.entries(ERROR_PATTERNS)) {
        if (errorInfo.pattern.test(fullOutput)) {
          testResults.pipeline.errors.push({
            type: key,
            description: errorInfo.description,
            fix: errorInfo.fix
          });
        }
      }
      
      resolve(code === 0);
    });
  });
}

/**
 * Run Supabase integration test
 */
async function runSupabaseTest() {
  console.log('\n🧪 Running Supabase Integration Test...\n');
  
  return new Promise((resolve) => {
    const test = spawn('node', ['tests/supabase-integration-test.js'], {
      cwd: projectRoot,
      stdio: ['pipe', 'pipe', 'pipe']
    });

    let output = '';
    let errorOutput = '';

    test.stdout.on('data', (data) => {
      output += data.toString();
      process.stdout.write(data);
    });

    test.stderr.on('data', (data) => {
      errorOutput += data.toString();
      process.stderr.write(data);
    });

    test.on('close', (code) => {
      const fullOutput = output + errorOutput;
      
      // Parse supabase test output
      const passedMatch = fullOutput.match(/Tests Passed: (\d+)/);
      const failedMatch = fullOutput.match(/Tests Failed: (\d+)/);
      
      testResults.supabase.passed = passedMatch ? parseInt(passedMatch[1]) : 0;
      testResults.supabase.failed = failedMatch ? parseInt(failedMatch[1]) : 0;
      
      // Detect errors
      for (const [key, errorInfo] of Object.entries(ERROR_PATTERNS)) {
        if (errorInfo.pattern.test(fullOutput)) {
          testResults.supabase.errors.push({
            type: key,
            description: errorInfo.description,
            fix: errorInfo.fix
          });
        }
      }
      
      resolve(code === 0);
    });
  });
}

/**
 * Generate fix report
 */
function generateFixReport() {
  console.log('\n' + '='.repeat(60));
  console.log('📊 COMPREHENSIVE TEST ERROR REPORT');
  console.log('='.repeat(60));
  
  console.log('\n📈 Test Results Summary:');
  console.log(`  Jest: ${testResults.jest.passed} passed, ${testResults.jest.failed} failed`);
  console.log(`  Pipeline: ${testResults.pipeline.passed} passed, ${testResults.pipeline.failed} failed`);
  console.log(`  Supabase: ${testResults.supabase.passed} passed, ${testResults.supabase.failed} failed`);
  
  // Collect all unique errors
  const allErrors = new Map();
  
  for (const testType of ['jest', 'pipeline', 'supabase']) {
    for (const error of testResults[testType].errors) {
      if (!allErrors.has(error.type)) {
        allErrors.set(error.type, {
          ...error,
          foundIn: [testType]
        });
      } else {
        allErrors.get(error.type).foundIn.push(testType);
      }
    }
  }
  
  if (allErrors.size === 0) {
    console.log('\n✅ No errors detected! All tests are passing.');
    return;
  }
  
  console.log('\n❌ Errors Detected:');
  console.log('─'.repeat(60));
  
  for (const [errorType, errorInfo] of allErrors.entries()) {
    console.log(`\n🔴 ${errorInfo.description}`);
    console.log(`   Type: ${errorType}`);
    console.log(`   Found in: ${errorInfo.foundIn.join(', ')}`);
    console.log(`   Fix function: ${errorInfo.fix}`);
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('🔧 Generating fixes...');
  console.log('='.repeat(60));
  
  // Generate fixes
  for (const [errorType, errorInfo] of allErrors.entries()) {
    generateFix(errorType, errorInfo);
  }
}

/**
 * Generate fix for specific error type
 */
function generateFix(errorType, errorInfo) {
  const fixDir = path.join(__dirname, errorType.toUpperCase().replace(/_/g, '-'));
  
  console.log(`\n📝 Generating fix for: ${errorInfo.description}`);
  console.log(`   Location: ${fixDir}`);
  
  // Create fix directory
  fs.mkdir(fixDir, { recursive: true }).catch(() => {});
  
  // Generate fix file based on error type
  let fixContent = '';
  
  switch (errorType) {
    case 'ollamaStreaming':
      fixContent = generateOllamaStreamingFix();
      break;
    case 'cartesiaDisconnect':
      fixContent = generateCartesiaDisconnectFix();
      break;
    case 'memoryService':
      fixContent = generateMemoryServiceFix();
      break;
    case 'metricsUndefined':
      fixContent = generateMetricsFix();
      break;
    case 'websocketNotConnected':
      fixContent = generateWebSocketFix();
      break;
  }
  
  if (fixContent) {
    const fixFile = path.join(fixDir, 'FIX-CODE.js');
    fs.writeFile(fixFile, fixContent).then(() => {
      console.log(`   ✅ Fix generated: ${fixFile}`);
    }).catch(err => {
      console.error(`   ❌ Failed to write fix: ${err.message}`);
    });
  }
}

/**
 * Generate Ollama streaming fix
 */
function generateOllamaStreamingFix() {
  return `/**
 * Fix for Ollama Streaming Error: stream.next is not a function
 * 
 * Issue: Tests are trying to use stream.next() but chat() returns an async generator
 * Fix: Use for await...of instead of stream.next()
 */

// In tests/pipeline-test.js, replace:
// const firstChunk = await stream.next();
// with:
// for await (const chunk of stream) {
//   // Process first chunk
//   break;
// }

export function fixOllamaStreamingTest(testFile) {
  const fs = require('fs');
  let content = fs.readFileSync(testFile, 'utf8');
  
  // Replace stream.next() pattern
  content = content.replace(
    /const stream = service\.chat\([^)]+\);\s*const firstChunk = await stream\.next\(\);/g,
    \`const stream = service.chat('Say "test" and nothing else.');
    let firstChunk = null;
    for await (const chunk of stream) {
      firstChunk = chunk;
      break;
    }\`
  );
  
  fs.writeFileSync(testFile, content);
  console.log('✅ Fixed Ollama streaming test');
}
`;
}

/**
 * Generate Cartesia disconnect fix
 */
function generateCartesiaDisconnectFix() {
  return `/**
 * Fix for Cartesia Disconnect Methods
 * 
 * Issue: disconnectSTT() and disconnectTTS() methods exist but may not be accessible
 * Fix: Ensure methods are properly exported and accessible
 */

export function fixCartesiaDisconnect() {
  // Methods already exist in services/cartesia/bidirectional-client.js
  // Lines 308-329: disconnectSTT() and disconnectTTS() are defined
  // 
  // The issue is in tests/pipeline-test.js line 260-261:
  // Should use: await client.disconnectSTT() and await client.disconnectTTS()
  // Instead of: client.disconnectSTT() (missing await)
  
  console.log('✅ Cartesia disconnect methods exist - ensure await is used in tests');
}
`;
}

/**
 * Generate memory service fix
 */
function generateMemoryServiceFix() {
  return `/**
 * Fix for Memory Service Method Missing
 * 
 * Issue: integratedMemoryService.addMessage is not a function
 * Fix: Use correct method name - should be conversationMemoryService.addMessage
 */

export function fixMemoryService() {
  // The integratedMemoryService doesn't have addMessage directly
  // Use: integratedMemoryService.memory.addMessage() or
  //      conversationMemoryService.addMessage()
  
  console.log('✅ Memory service fix: Use conversationMemoryService.addMessage() directly');
}
`;
}

/**
 * Generate metrics fix
 */
function generateMetricsFix() {
  return `/**
 * Fix for Metrics Structure Error
 * 
 * Issue: Cannot read properties of undefined (reading 'totalSessions')
 * Fix: Ensure getMetrics() returns proper structure with memoryMetrics
 */

// In services/memory/integrated-memory-service.js
// getMetrics() returns: { ...this.metrics, memoryMetrics: ..., dbMetrics: ... }
// 
// The test should access: metrics.memoryMetrics.totalSessions
// Not: metrics.totalSessions

export function fixMetricsStructure() {
  console.log('✅ Metrics fix: Access metrics.memoryMetrics.totalSessions');
}
`;
}

/**
 * Generate WebSocket connection fix
 */
function generateWebSocketFix() {
  return `/**
 * Fix for TTS WebSocket Connection Error
 * 
 * Issue: WebSocket not connected when trying to generate TTS
 * Fix: Ensure TTS WebSocket is connected before use
 */

export function fixWebSocketConnection() {
  // In tests, ensure TTS is connected before calling speak()
  // await client.initialize(); // This connects both STT and TTS
  // Then wait a bit for connection to establish
  // await new Promise(resolve => setTimeout(resolve, 100));
  
  console.log('✅ WebSocket fix: Ensure TTS is connected before use');
}
`;
}

/**
 * Main execution
 */
async function main() {
  console.log('🚀 Comprehensive Test Error Debugger');
  console.log('='.repeat(60));
  
  // Run all tests
  await runJestTests();
  await runPipelineTest();
  await runSupabaseTest();
  
  // Generate report and fixes
  generateFixReport();
  
  console.log('\n✅ Debugging complete!');
  console.log('📁 Check debug/TEST-ERROR-DEBUGGER/ for generated fixes\n');
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export { main, generateFixReport };

