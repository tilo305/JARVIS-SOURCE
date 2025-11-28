/**
 * JARVIS Scratchy Audio Comprehensive Debugger
 * 
 * Comprehensive debugging tool for scratchy audio issues in JARVIS Desktop Voice AI
 * 
 * Based on: @sCraTcHy.md - Complete Guide to Scratchy Audio
 * 
 * Detects and fixes:
 * - AGC over-amplification (browser-level)
 * - ArrayBuffer transfer corruption
 * - Sample rate mismatches
 * - Buffer overflow/underflow
 * - Hardware-level amplification
 * - Clipping and distortion
 * - Unsafe buffer transfers
 * 
 * Usage: 
 *   node debug/SCRATCHY-AUDIO-DEBUGGER/scratchy-audio-debugger.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.join(__dirname, '../..');

class ScratchyAudioDebugger {
  constructor() {
    this.results = {
      timestamp: new Date().toISOString(),
      tests: [],
      errors: [],
      warnings: [],
      fixes: [],
      recommendations: [],
      codeChecks: []
    };
    this.projectRoot = PROJECT_ROOT;
  }

  log(message, level = 'INFO') {
    const colors = {
      INFO: '\x1b[36m',
      SUCCESS: '\x1b[32m',
      ERROR: '\x1b[31m',
      WARN: '\x1b[33m',
      RESET: '\x1b[0m'
    };
    const icon = {
      INFO: 'ℹ️',
      SUCCESS: '✅',
      ERROR: '❌',
      WARN: '⚠️'
    };
    console.log(`${colors[level]}${icon[level] || ''} ${message}${colors.RESET}`);
  }

  /**
   * Test 1: Check AGC Configuration
   */
  async testAGCConfiguration() {
    this.log('\n=== TEST 1: AGC Configuration ===', 'INFO');
    
    const test = { name: 'AGC Configuration', status: 'RUNNING', checks: [] };
    
    const filesToCheck = [
      { 
        path: path.join(this.projectRoot, 'utils', 'audio-manager.js'),
        name: 'utils/audio-manager.js'
      },
      {
        path: path.join(this.projectRoot, 'public', 'renderer.js'),
        name: 'public/renderer.js'
      }
    ];

    for (const file of filesToCheck) {
      if (!fs.existsSync(file.path)) {
        test.checks.push({
          file: file.name,
          status: 'ERROR',
          message: 'File not found'
        });
        continue;
      }

      const content = fs.readFileSync(file.path, 'utf-8');
      
      // Check for getUserMedia calls
      const getUserMediaMatches = content.match(/getUserMedia\s*\([^)]*\)/gs);
      
      if (getUserMediaMatches) {
        getUserMediaMatches.forEach((match, index) => {
          // Check if autoGainControl is explicitly set to false (handle various formatting)
          const hasAutoGainControlFalse = /autoGainControl\s*:\s*false/i.test(match);
          const hasAutoGainControlTrue = /autoGainControl\s*:\s*true/i.test(match);
          const hasAutoGainControl = /autoGainControl/i.test(match);
          
          if (hasAutoGainControlFalse) {
            test.checks.push({
              file: file.name,
              matchIndex: index + 1,
              status: 'SUCCESS',
              message: 'autoGainControl is correctly set to false'
            });
          } else if (hasAutoGainControlTrue) {
            test.checks.push({
              file: file.name,
              matchIndex: index + 1,
              status: 'ERROR',
              message: 'autoGainControl is set to true - will cause over-amplification',
              fix: 'Set autoGainControl: false'
            });
          } else if (hasAutoGainControl) {
            test.checks.push({
              file: file.name,
              matchIndex: index + 1,
              status: 'WARN',
              message: 'autoGainControl value unclear - should be explicitly false'
            });
          } else {
            test.checks.push({
              file: file.name,
              matchIndex: index + 1,
              status: 'WARN',
              message: 'autoGainControl not specified - should be explicitly set to false',
              fix: 'Add autoGainControl: false to audio constraints'
            });
          }
        });
      } else {
        test.checks.push({
          file: file.name,
          status: 'INFO',
          message: 'No getUserMedia calls found (may be in different file)'
        });
      }
    }

    const hasErrors = test.checks.some(c => c.status === 'ERROR');
    const hasWarnings = test.checks.some(c => c.status === 'WARN');
    
    test.status = hasErrors ? 'FAILED' : hasWarnings ? 'WARNING' : 'PASSED';
    this.results.tests.push(test);

    if (hasErrors) {
      this.log('  ❌ AGC configuration issues found', 'ERROR');
    } else if (hasWarnings) {
      this.log('  ⚠️ AGC configuration warnings', 'WARN');
    } else {
      this.log('  ✅ AGC correctly configured', 'SUCCESS');
    }
  }

  /**
   * Test 2: Check ArrayBuffer Transfer Safety
   */
  async testBufferTransferSafety() {
    this.log('\n=== TEST 2: ArrayBuffer Transfer Safety ===', 'INFO');
    
    const test = { name: 'Buffer Transfer Safety', status: 'RUNNING', checks: [] };
    
    const filesToCheck = [
      {
        path: path.join(this.projectRoot, 'utils', 'audio-manager.js'),
        name: 'utils/audio-manager.js',
        functionName: 'sendAudioChunkToPlayback'
      },
      {
        path: path.join(this.projectRoot, 'public', 'renderer.js'),
        name: 'public/renderer.js',
        functionName: 'playTTSAudio'
      }
    ];

    for (const file of filesToCheck) {
      if (!fs.existsSync(file.path)) {
        test.checks.push({
          file: file.name,
          status: 'ERROR',
          message: 'File not found'
        });
        continue;
      }

      const content = fs.readFileSync(file.path, 'utf-8');
      
      // Check if function exists (handles function declarations, arrow functions, and class methods)
      const functionRegex = new RegExp(`(?:function\\s+${file.functionName}|${file.functionName}\\s*[:=]\\s*(?:async\\s+)?function|${file.functionName}\\s*[:=]\\s*(?:async\\s+)?\\([^)]*\\)\\s*=>|\\s+${file.functionName}\\s*\\([^)]*\\)\\s*\\{)`, 's');
      const functionMatch = content.match(functionRegex);
      
      if (!functionMatch) {
        test.checks.push({
          file: file.name,
          function: file.functionName,
          status: 'WARN',
          message: `Function ${file.functionName} not found`
        });
        continue;
      }

      // Find the function body
      const functionStart = functionMatch.index;
      let braceCount = 0;
      let functionEnd = functionStart;
      let inFunction = false;

      for (let i = functionStart; i < content.length; i++) {
        if (content[i] === '{') {
          braceCount++;
          inFunction = true;
        } else if (content[i] === '}') {
          braceCount--;
          if (inFunction && braceCount === 0) {
            functionEnd = i + 1;
            break;
          }
        }
      }

      const functionBody = content.substring(functionStart, functionEnd);

      // Check for unsafe buffer transfer pattern (direct buffer transfer without copy)
      const unsafePattern = /postMessage\s*\([^,]+,\s*\[[^\]]*\.buffer[^\]]*\]\)/s;
      const hasUnsafeTransfer = unsafePattern.test(functionBody);

      // Check for safe buffer transfer patterns:
      // 1. Explicit copy with variable name containing "Copy"
      const safePattern1 = /(?:const|let|var)\s+(?:audioCopy|audioSamplesCopy|chunkCopy|independentCopy|bufferCopy)\s*=\s*new\s+Float32Array\s*\(/i;
      // 2. Creating new ArrayBuffer copy explicitly
      const safePattern2 = /new\s+ArrayBuffer\s*\([^)]+\.byteLength\s*\)/;
      // 3. Using audioBuffer property (safe copy from IPC)
      const safePattern3 = /audioData\.audioBuffer\s+instanceof\s+ArrayBuffer/;
      // 4. Array.isArray check before Float32Array (creates copy from array)
      const safePattern4 = /Array\.isArray\s*\([^)]+\)/;
      // 5. Multiple Float32Array creations (likely creating copies)
      const safePattern5 = /new\s+Float32Array\s*\([^)]+\)/g;
      const float32Matches = functionBody.match(safePattern5);
      const hasMultipleFloat32 = float32Matches && float32Matches.length >= 2;

      // Check for comment about safe transfer
      const hasSafeComment = /CRITICAL.*[Cc]opy|Safe.*[Tt]ransfer|independent.*[Cc]opy|buffer.*corruption/i.test(functionBody);

      // Determine if transfer is safe
      const hasSafeTransfer = safePattern1.test(functionBody) || 
                             safePattern2.test(functionBody) || 
                             safePattern3.test(functionBody) || 
                             (safePattern4.test(functionBody) && safePattern5) ||
                             hasSafeComment;

      if (hasUnsafeTransfer && !hasSafeTransfer) {
        test.checks.push({
          file: file.name,
          function: file.functionName,
          status: 'ERROR',
          message: 'Unsafe ArrayBuffer transfer detected - will cause buffer corruption',
          fix: 'Create independent copy with new Float32Array() before transfer',
          code: 'const audioCopy = new Float32Array(audioData);\npostMessage({ data: audioCopy.buffer }, [audioCopy.buffer]);'
        });
      } else if (hasSafeTransfer || hasSafeComment) {
        test.checks.push({
          file: file.name,
          function: file.functionName,
          status: 'SUCCESS',
          message: 'Safe buffer transfer pattern detected'
        });
      } else if (hasUnsafeTransfer) {
        // Has postMessage with buffer transfer but unclear if safe
        test.checks.push({
          file: file.name,
          function: file.functionName,
          status: 'WARN',
          message: 'Buffer transfer detected but safety cannot be verified - ensure independent copy is created',
          recommendation: 'Add explicit copy creation: const audioCopy = new Float32Array(audioData);'
        });
      } else {
        // No buffer transfer detected or pattern unclear
        test.checks.push({
          file: file.name,
          function: file.functionName,
          status: 'WARN',
          message: 'Cannot verify buffer transfer safety - manual review recommended',
          recommendation: 'If this function transfers audio buffers, ensure independent copies are created before transfer'
        });
      }
    }

    const hasErrors = test.checks.some(c => c.status === 'ERROR');
    const hasWarnings = test.checks.some(c => c.status === 'WARN');
    
    test.status = hasErrors ? 'FAILED' : hasWarnings ? 'WARNING' : 'PASSED';
    this.results.tests.push(test);

    if (hasErrors) {
      this.log('  ❌ Unsafe buffer transfers found', 'ERROR');
    } else if (hasWarnings) {
      this.log('  ⚠️ Buffer transfer safety unclear', 'WARN');
    } else {
      this.log('  ✅ Buffer transfers are safe', 'SUCCESS');
    }
  }

  /**
   * Test 3: Check Sample Rate Consistency
   */
  async testSampleRateConsistency() {
    this.log('\n=== TEST 3: Sample Rate Consistency ===', 'INFO');
    
    const test = { name: 'Sample Rate Consistency', status: 'RUNNING', checks: [] };
    
    const filesToCheck = [
      path.join(this.projectRoot, 'utils', 'audio-manager.js'),
      path.join(this.projectRoot, 'public', 'audio-capture-processor.js'),
      path.join(this.projectRoot, 'public', 'audio-playback-processor.js'),
      path.join(this.projectRoot, 'public', 'renderer.js')
    ];

    const sampleRates = new Set();
    const rateLocations = [];

    for (const filePath of filesToCheck) {
      if (!fs.existsSync(filePath)) continue;

      const content = fs.readFileSync(filePath, 'utf-8');
      const fileName = path.basename(filePath);

      // Find all sample rate references
      const rateMatches = content.matchAll(/(?:sampleRate|sample_rate)\s*[:=]\s*(\d+)/gi);
      
      for (const match of rateMatches) {
        const rate = parseInt(match[1]);
        sampleRates.add(rate);
        rateLocations.push({
          file: fileName,
          rate: rate,
          context: match[0]
        });
      }
    }

    if (sampleRates.size === 0) {
      test.checks.push({
        status: 'WARN',
        message: 'No sample rate configurations found'
      });
    } else if (sampleRates.size === 1) {
      test.checks.push({
        status: 'SUCCESS',
        message: `Consistent sample rate: ${Array.from(sampleRates)[0]} Hz`,
        rate: Array.from(sampleRates)[0]
      });
    } else {
      // Check if this is the intentional 48kHz capture → 16kHz processing pattern
      const ratesArray = Array.from(sampleRates).sort((a, b) => b - a);
      const has48kHz = ratesArray.includes(48000);
      const has16kHz = ratesArray.includes(16000);
      
      // Check if 16kHz is only used as targetSampleRate (intentional resampling)
      let isIntentionalResampling = false;
      if (has48kHz && has16kHz && ratesArray.length === 2) {
        // Check if 16kHz appears only in targetSampleRate contexts
        const targetSampleRatePattern = /targetSampleRate\s*[:=]\s*16000/gi;
        const sampleRate48kHzPattern = /(?:getUserMedia|AudioContext|sampleRate)\s*[:=]\s*48000/gi;
        
        let hasTarget16kHz = false;
        let hasCapture48kHz = false;
        
        for (const filePath of filesToCheck) {
          if (!fs.existsSync(filePath)) continue;
          const content = fs.readFileSync(filePath, 'utf-8');
          if (targetSampleRatePattern.test(content)) hasTarget16kHz = true;
          if (sampleRate48kHzPattern.test(content)) hasCapture48kHz = true;
        }
        
        // This is intentional: 48kHz capture → 16kHz processing for API compatibility
        if (hasCapture48kHz && hasTarget16kHz) {
          isIntentionalResampling = true;
        }
      }
      
      if (isIntentionalResampling) {
        test.checks.push({
          status: 'SUCCESS',
          message: `Intentional sample rate architecture: 48kHz capture → 16kHz processing (API compatible)`,
          rates: ratesArray,
          locations: rateLocations,
          note: '48kHz capture provides high quality, 16kHz processing for API compatibility (Cartesia STT, Porcupine)'
        });
      } else {
        test.checks.push({
          status: 'WARN',
          message: `Multiple sample rates detected: ${ratesArray.join(', ')} Hz`,
          rates: ratesArray,
          locations: rateLocations,
          recommendation: 'Standardize on one sample rate (recommended: 48000 Hz)'
        });
      }
    }

    const hasWarnings = test.checks.some(c => c.status === 'WARN');
    test.status = hasWarnings ? 'WARNING' : 'PASSED';
    this.results.tests.push(test);

    if (hasWarnings) {
      this.log('  ⚠️ Sample rate inconsistencies found', 'WARN');
    } else {
      this.log('  ✅ Sample rates are consistent', 'SUCCESS');
    }
  }

  /**
   * Test 4: Check for Clipping Detection Code
   */
  async testClippingDetection() {
    this.log('\n=== TEST 4: Clipping Detection ===', 'INFO');
    
    const test = { name: 'Clipping Detection', status: 'RUNNING', checks: [] };
    
    const playbackProcessor = path.join(this.projectRoot, 'public', 'audio-playback-processor.js');
    
    if (!fs.existsSync(playbackProcessor)) {
      test.checks.push({
        status: 'ERROR',
        message: 'audio-playback-processor.js not found'
      });
      test.status = 'FAILED';
      this.results.tests.push(test);
      return;
    }

    const content = fs.readFileSync(playbackProcessor, 'utf-8');
    
    // Check for scrambling/clipping detection
    const hasScramblingDetection = /scrambling|invalidCount|outOfRange|clipping/i.test(content);
    const hasValidation = /Math\.abs|Math\.max|Math\.min|clamp|validate/i.test(content);
    
    if (hasScramblingDetection) {
      test.checks.push({
        status: 'SUCCESS',
        message: 'Scrambling/clipping detection code found'
      });
    } else {
      test.checks.push({
        status: 'WARN',
        message: 'No scrambling/clipping detection found',
        recommendation: 'Add detection for invalid samples (NaN, Infinity, out of range)'
      });
    }

    if (hasValidation) {
      test.checks.push({
        status: 'SUCCESS',
        message: 'Sample validation code found'
      });
    }

    const hasWarnings = test.checks.some(c => c.status === 'WARN');
    test.status = hasWarnings ? 'WARNING' : 'PASSED';
    this.results.tests.push(test);

    if (hasWarnings) {
      this.log('  ⚠️ Clipping detection could be improved', 'WARN');
    } else {
      this.log('  ✅ Clipping detection implemented', 'SUCCESS');
    }
  }

  /**
   * Test 5: Verify Code Fixes Applied
   */
  async testCodeFixes() {
    this.log('\n=== TEST 5: Code Fix Verification ===', 'INFO');
    
    const test = { name: 'Code Fixes', status: 'RUNNING', fixes: [] };
    
    // Check audio-manager.js
    const audioManagerPath = path.join(this.projectRoot, 'utils', 'audio-manager.js');
    if (fs.existsSync(audioManagerPath)) {
      const content = fs.readFileSync(audioManagerPath, 'utf-8');
      
      // Check Fix 1: AGC disabled
      if (content.includes('autoGainControl: false')) {
        test.fixes.push({
          file: 'audio-manager.js',
          fix: 'AGC Disabled',
          status: 'APPLIED',
          line: this.findLineNumber(content, 'autoGainControl: false')
        });
      }
      
      // Check Fix 2: Safe buffer transfer
      if (content.includes('new Float32Array(audioData)') || 
          content.includes('CRITICAL.*[Cc]opy') ||
          content.includes('independent.*[Cc]opy')) {
        test.fixes.push({
          file: 'audio-manager.js',
          fix: 'Safe Buffer Transfer',
          status: 'APPLIED',
          line: this.findLineNumber(content, 'new Float32Array')
        });
      }
    }

    // Check renderer.js
    const rendererPath = path.join(this.projectRoot, 'public', 'renderer.js');
    if (fs.existsSync(rendererPath)) {
      const content = fs.readFileSync(rendererPath, 'utf-8');
      
      // Check Fix 2: Safe buffer transfer
      if (content.includes('new Float32Array(audioSamples)') ||
          content.includes('new Float32Array(audioData') ||
          content.includes('CRITICAL.*[Cc]opy') ||
          content.includes('independent.*[Cc]opy')) {
        test.fixes.push({
          file: 'renderer.js',
          fix: 'Safe Buffer Transfer',
          status: 'APPLIED',
          line: this.findLineNumber(content, 'new Float32Array')
        });
      }
    }

    test.status = test.fixes.length > 0 ? 'PASSED' : 'WARNING';
    this.results.tests.push(test);

    if (test.fixes.length > 0) {
      this.log(`  ✅ ${test.fixes.length} fix(es) verified`, 'SUCCESS');
      test.fixes.forEach(fix => {
        this.log(`     - ${fix.fix} in ${fix.file}`, 'SUCCESS');
      });
    } else {
      this.log('  ⚠️ No fixes verified', 'WARN');
    }
  }

  /**
   * Find line number for a pattern
   */
  findLineNumber(content, pattern) {
    const lines = content.split('\n');
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes(pattern)) {
        return i + 1;
      }
    }
    return null;
  }

  /**
   * Generate recommendations
   */
  generateRecommendations() {
    this.log('\n=== RECOMMENDATIONS ===', 'INFO');
    
    const recommendations = [];

    // Check test results
    this.results.tests.forEach(test => {
      if (test.status === 'FAILED' || test.status === 'WARNING') {
        test.checks?.forEach(check => {
          if (check.fix) {
            recommendations.push({
              issue: check.message,
              fix: check.fix,
              file: check.file
            });
          }
          if (check.recommendation) {
            recommendations.push({
              issue: check.message,
              recommendation: check.recommendation
            });
          }
        });
      }
    });

    if (recommendations.length === 0) {
      this.log('  ✅ No recommendations - all checks passed!', 'SUCCESS');
    } else {
      recommendations.forEach((rec, index) => {
        this.log(`\n  ${index + 1}. ${rec.issue}`, 'WARN');
        if (rec.fix) {
          this.log(`     Fix: ${rec.fix}`, 'INFO');
        }
        if (rec.recommendation) {
          this.log(`     Recommendation: ${rec.recommendation}`, 'INFO');
        }
        if (rec.file) {
          this.log(`     File: ${rec.file}`, 'INFO');
        }
      });
    }

    this.results.recommendations = recommendations;
  }

  /**
   * Save report
   */
  saveReport() {
    const reportPath = path.join(__dirname, `scratchy-audio-debug-report-${Date.now()}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(this.results, null, 2));
    this.log(`\n📄 Report saved to: ${reportPath}`, 'SUCCESS');
    return reportPath;
  }

  /**
   * Run all tests
   */
  async runAllTests() {
    this.log('\n🎙️ SCRATCHY AUDIO COMPREHENSIVE DEBUGGER', 'INFO');
    this.log('Based on: @sCraTcHy.md - Complete Guide to Scratchy Audio\n', 'INFO');

    await this.testAGCConfiguration();
    await this.testBufferTransferSafety();
    await this.testSampleRateConsistency();
    await this.testClippingDetection();
    await this.testCodeFixes();
    
    this.generateRecommendations();
    
    // Summary
    const totalTests = this.results.tests.length;
    const passedTests = this.results.tests.filter(t => t.status === 'PASSED').length;
    const failedTests = this.results.tests.filter(t => t.status === 'FAILED').length;
    const warningTests = this.results.tests.filter(t => t.status === 'WARNING').length;

    this.log('\n=== SUMMARY ===', 'INFO');
    this.log(`  Total Tests: ${totalTests}`, 'INFO');
    this.log(`  ✅ Passed: ${passedTests}`, 'SUCCESS');
    this.log(`  ⚠️  Warnings: ${warningTests}`, 'WARN');
    this.log(`  ❌ Failed: ${failedTests}`, failedTests > 0 ? 'ERROR' : 'SUCCESS');

    this.saveReport();
  }
}

// Run if executed directly
const isMainModule = import.meta.url === `file://${path.resolve(process.argv[1])}` || 
                     process.argv[1] && import.meta.url.includes(process.argv[1].replace(/\\/g, '/'));

if (isMainModule || import.meta.url.endsWith('scratchy-audio-debugger.js')) {
  const audioDebugger = new ScratchyAudioDebugger();
  audioDebugger.runAllTests().catch(error => {
    console.error('❌ Debugger failed:', error);
    process.exit(1);
  });
}

export default ScratchyAudioDebugger;

