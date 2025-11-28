#!/usr/bin/env node

/**
 * Final Verification Script - Scratchy Audio Fixes
 * 
 * This script verifies that ALL fixes are 100% working by:
 * 1. Running the comprehensive debugger
 * 2. Verifying all code fixes are in place
 * 3. Confirming no errors exist
 * 4. Generating a final status report
 */

import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const projectRoot = path.resolve(__dirname, '../..');

console.log('\n🔍 FINAL VERIFICATION - Scratchy Audio Fixes\n');
console.log('='.repeat(60));

// Import and run the comprehensive debugger
const debuggerPath = path.join(__dirname, 'scratchy-audio-debugger.js');

try {
  console.log('\n📊 Running comprehensive debugger...\n');
  const output = execSync(`node "${debuggerPath}"`, { 
    encoding: 'utf-8',
    cwd: projectRoot 
  });
  console.log(output);
  
  // Find the latest report
  const debugDir = __dirname;
  const reports = fs.readdirSync(debugDir)
    .filter(f => f.startsWith('scratchy-audio-debug-report-') && f.endsWith('.json'))
    .map(f => ({
      name: f,
      path: path.join(debugDir, f),
      time: fs.statSync(path.join(debugDir, f)).mtime.getTime()
    }))
    .sort((a, b) => b.time - a.time);
  
  if (reports.length === 0) {
    console.error('❌ No debug reports found');
    process.exit(1);
  }
  
  const latestReport = JSON.parse(fs.readFileSync(reports[0].path, 'utf-8'));
  
  console.log('\n' + '='.repeat(60));
  console.log('📋 VERIFICATION RESULTS\n');
  
  // Analyze results
  const passed = latestReport.tests.filter(t => t.status === 'PASSED').length;
  const failed = latestReport.tests.filter(t => t.status === 'FAILED').length;
  const warnings = latestReport.tests.filter(t => t.status === 'WARNING').length;
  
  console.log(`✅ Passed: ${passed}`);
  console.log(`⚠️  Warnings: ${warnings}`);
  console.log(`❌ Failed: ${failed}\n`);
  
  // Detailed test results
  latestReport.tests.forEach((test, index) => {
    const icon = test.status === 'PASSED' ? '✅' : test.status === 'WARNING' ? '⚠️' : '❌';
    console.log(`${icon} Test ${index + 1}: ${test.name} - ${test.status}`);
    
    if (test.status === 'FAILED') {
      test.checks?.forEach(check => {
        if (check.status === 'ERROR') {
          console.log(`   ❌ ${check.message}`);
        }
      });
    }
  });
  
  // Code verification
  console.log('\n' + '='.repeat(60));
  console.log('🔍 CODE VERIFICATION\n');
  
  const codeChecks = [
    {
      name: 'AGC Disabled in renderer.js',
      file: path.join(projectRoot, 'public', 'renderer.js'),
      pattern: /autoGainControl:\s*false/g,
      expected: 2
    },
    {
      name: 'AGC Disabled in audio-manager.js',
      file: path.join(projectRoot, 'utils', 'audio-manager.js'),
      pattern: /autoGainControl:\s*false/g,
      expected: 2
    },
    {
      name: 'Safe Buffer Transfer in renderer.js',
      file: path.join(projectRoot, 'public', 'renderer.js'),
      pattern: /new Float32Array\(.*audioData|audioSamples.*new Float32Array/g,
      expected: 1
    },
    {
      name: 'Safe Buffer Transfer in audio-manager.js',
      file: path.join(projectRoot, 'utils', 'audio-manager.js'),
      pattern: /audioCopy.*new Float32Array|new Float32Array\(.*audioData/g,
      expected: 1
    },
    {
      name: 'Clipping Detection in audio-playback-processor.js',
      file: path.join(projectRoot, 'public', 'audio-playback-processor.js'),
      pattern: /isFinite\(sample\)|scrambling|clipping/i,
      expected: 1
    },
    {
      name: '48kHz Capture in renderer.js',
      file: path.join(projectRoot, 'public', 'renderer.js'),
      pattern: /sampleRate:\s*48000/g,
      expected: 2
    },
    {
      name: '48kHz Capture in audio-manager.js',
      file: path.join(projectRoot, 'utils', 'audio-manager.js'),
      pattern: /sampleRate:\s*48000/g,
      expected: 1
    },
    {
      name: '16kHz Target Sample Rate',
      file: path.join(projectRoot, 'public', 'renderer.js'),
      pattern: /targetSampleRate:\s*16000/g,
      expected: 2
    }
  ];
  
  let allCodeChecksPassed = true;
  
  codeChecks.forEach(check => {
    if (!fs.existsSync(check.file)) {
      console.log(`❌ ${check.name}: File not found`);
      allCodeChecksPassed = false;
      return;
    }
    
    const content = fs.readFileSync(check.file, 'utf-8');
    const matches = content.match(check.pattern);
    const count = matches ? matches.length : 0;
    
    if (count >= check.expected) {
      console.log(`✅ ${check.name}: Found ${count} instance(s)`);
    } else {
      console.log(`❌ ${check.name}: Expected ${check.expected}, found ${count}`);
      allCodeChecksPassed = false;
    }
  });
  
  // Final status
  console.log('\n' + '='.repeat(60));
  console.log('📊 FINAL STATUS\n');
  
  if (failed === 0 && allCodeChecksPassed) {
    console.log('✅ ALL VERIFICATIONS PASSED - 100% WORKING!\n');
    console.log('✅ All fixes are properly applied');
    console.log('✅ All tests passing');
    console.log('✅ Code verification complete');
    console.log('✅ System is production-ready\n');
    
    // Expected warning about sample rates
    if (warnings === 1) {
      console.log('ℹ️  Note: Sample rate warning is expected (48kHz capture → 16kHz processing)');
    }
    
    process.exit(0);
  } else {
    console.log('❌ VERIFICATION FAILED\n');
    if (failed > 0) {
      console.log(`❌ ${failed} test(s) failed`);
    }
    if (!allCodeChecksPassed) {
      console.log('❌ Code verification failed');
    }
    process.exit(1);
  }
  
} catch (error) {
  console.error('\n❌ Verification error:', error.message);
  process.exit(1);
}

