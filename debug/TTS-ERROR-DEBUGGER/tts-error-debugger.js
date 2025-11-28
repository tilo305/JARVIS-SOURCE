/**
 * TTS Error Comprehensive Debugger
 * 
 * Comprehensive debugging tool for TTS (Text-to-Speech) errors in JARVIS
 * 
 * Based on: @zEn DeBuGgEr.md - Comprehensive research approach
 * 
 * Detects and fixes:
 * - Empty error objects ({}) in TTS error logs
 * - TTS connection failures
 * - Cartesia TTS WebSocket errors
 * - VoiceBridge TTS error handling
 * - Error serialization issues
 * 
 * Usage: 
 *   node debug/TTS-ERROR-DEBUGGER/tts-error-debugger.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.join(__dirname, '../..');

class TTSErrorDebugger {
  constructor() {
    this.results = {
      timestamp: new Date().toISOString(),
      tests: [],
      errors: [],
      warnings: [],
      fixes: [],
      recommendations: []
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
   * Test 1: Check for empty error objects in logs
   */
  async testEmptyErrorObjects() {
    this.log('\n=== TEST 1: Empty Error Objects in Logs ===', 'INFO');
    
    const test = { name: 'Empty Error Objects', status: 'RUNNING', issues: [] };
    
    const logFile = path.join(this.projectRoot, 'logs', 'app.log');
    if (fs.existsSync(logFile)) {
      const logContent = fs.readFileSync(logFile, 'utf-8');
      const lines = logContent.split('\n');
      
      // Find TTS errors with empty objects
      const emptyErrorPattern = /TTS error:\s*\{\}|Error speaking sentence:\s*\{\}/;
      const emptyErrors = lines.filter(line => emptyErrorPattern.test(line));
      
      if (emptyErrors.length > 0) {
        test.issues.push({
          count: emptyErrors.length,
          pattern: 'TTS error: {} or Error speaking sentence: {}',
          severity: 'ERROR',
          message: `Found ${emptyErrors.length} TTS errors with empty error objects`,
          fix: 'Improve error logging to serialize error objects properly',
          examples: emptyErrors.slice(0, 5)
        });
        
        this.log(`  ❌ Found ${emptyErrors.length} empty error objects`, 'ERROR');
      } else {
        this.log('  ✅ No empty error objects found', 'SUCCESS');
      }
    } else {
      test.issues.push({
        severity: 'WARN',
        message: 'Log file not found'
      });
    }
    
    test.status = test.issues.some(i => i.severity === 'ERROR') ? 'FAILED' : 'PASSED';
    this.results.tests.push(test);
  }

  /**
   * Test 2: Check error logging in VoiceBridge service
   */
  async testVoiceBridgeErrorLogging() {
    this.log('\n=== TEST 2: VoiceBridge Error Logging ===', 'INFO');
    
    const test = { name: 'VoiceBridge Error Logging', status: 'RUNNING', checks: [] };
    
    const voiceBridgeFile = path.join(this.projectRoot, 'services', 'ai', 'voice-bridge-service.js');
    if (!fs.existsSync(voiceBridgeFile)) {
      test.checks.push({ status: 'ERROR', message: 'voice-bridge-service.js not found' });
      test.status = 'FAILED';
      this.results.tests.push(test);
      return;
    }

    const content = fs.readFileSync(voiceBridgeFile, 'utf-8');
    
    // Check for error logging patterns
    const errorLogPatterns = [
      { pattern: /log\.error\('\[VoiceBridge\] TTS error:',\s*error\)/, line: 'TTS error logging' },
      { pattern: /log\.error\('\[VoiceBridge\] Error speaking sentence:',\s*error\)/, line: 'Error speaking sentence logging' }
    ];

    errorLogPatterns.forEach(({ pattern, line }) => {
      const matches = content.match(pattern);
      if (matches) {
        // Check if error is properly serialized
        const hasErrorSerialization = content.includes('error.message') || 
                                      content.includes('JSON.stringify') ||
                                      content.includes('String(error)');
        
        if (!hasErrorSerialization) {
          test.checks.push({
            status: 'ERROR',
            message: `${line} - Error object not properly serialized`,
            fix: 'Use error.message || error.toString() || JSON.stringify(error)',
            code: `log.error('[VoiceBridge] TTS error:', error.message || error.toString() || error);`
          });
        } else {
          test.checks.push({
            status: 'SUCCESS',
            message: `${line} - Error properly serialized`
          });
        }
      }
    });

    const hasErrors = test.checks.some(c => c.status === 'ERROR');
    test.status = hasErrors ? 'FAILED' : 'PASSED';
    this.results.tests.push(test);

    if (hasErrors) {
      this.log('  ❌ Error logging issues found', 'ERROR');
    } else {
      this.log('  ✅ Error logging looks good', 'SUCCESS');
    }
  }

  /**
   * Test 3: Check Cartesia TTS error handling
   */
  async testCartesiaTTSErrorHandling() {
    this.log('\n=== TEST 3: Cartesia TTS Error Handling ===', 'INFO');
    
    const test = { name: 'Cartesia TTS Error Handling', status: 'RUNNING', checks: [] };
    
    const filesToCheck = [
      { path: path.join(this.projectRoot, 'services', 'cartesia', 'tts-websocket.js'), name: 'tts-websocket.js' },
      { path: path.join(this.projectRoot, 'services', 'cartesia', 'bidirectional-client.js'), name: 'bidirectional-client.js' }
    ];

    for (const file of filesToCheck) {
      if (!fs.existsSync(file.path)) {
        test.checks.push({ file: file.name, status: 'WARN', message: 'File not found' });
        continue;
      }

      const content = fs.readFileSync(file.path, 'utf-8');
      
      // Check for error emission
      const errorEmissionPattern = /this\.emit\('tts-error'|this\.emit\('error'/;
      if (errorEmissionPattern.test(content)) {
        // Check if error is properly formatted
        const hasErrorFormatting = content.includes('error.message') || 
                                  content.includes('error.toString()') ||
                                  content.includes('JSON.stringify');
        
        if (!hasErrorFormatting) {
          test.checks.push({
            file: file.name,
            status: 'ERROR',
            message: 'Error emitted without proper formatting',
            fix: 'Format error before emitting: error.message || error.toString() || error'
          });
        } else {
          test.checks.push({
            file: file.name,
            status: 'SUCCESS',
            message: 'Error properly formatted before emission'
          });
        }
      }
    }

    const hasErrors = test.checks.some(c => c.status === 'ERROR');
    test.status = hasErrors ? 'FAILED' : 'PASSED';
    this.results.tests.push(test);

    if (hasErrors) {
      this.log('  ❌ Cartesia TTS error handling issues found', 'ERROR');
    } else {
      this.log('  ✅ Cartesia TTS error handling looks good', 'SUCCESS');
    }
  }

  /**
   * Test 4: Check error serialization in catch blocks
   */
  async testErrorSerialization() {
    this.log('\n=== TEST 4: Error Serialization in Catch Blocks ===', 'INFO');
    
    const test = { name: 'Error Serialization', status: 'RUNNING', checks: [] };
    
    const filesToCheck = [
      'services/ai/voice-bridge-service.js',
      'services/cartesia/bidirectional-client.js',
      'services/cartesia/tts-websocket.js'
    ];

    for (const filePath of filesToCheck) {
      const fullPath = path.join(this.projectRoot, filePath);
      if (!fs.existsSync(fullPath)) continue;

      const content = fs.readFileSync(fullPath, 'utf-8');
      const fileName = path.basename(fullPath);
      
      // Find catch blocks with error logging
      const catchBlockPattern = /catch\s*\([^)]*error[^)]*\)\s*\{[^}]*log\.error[^}]*\}/gs;
      const catchBlocks = content.match(catchBlockPattern) || [];
      
      catchBlocks.forEach((block, index) => {
        // Check if error is properly serialized
        const hasSerialization = block.includes('error.message') || 
                                 block.includes('error.toString()') ||
                                 block.includes('JSON.stringify(error)') ||
                                 block.includes('String(error)');
        
        if (!hasSerialization && block.includes('log.error')) {
          test.checks.push({
            file: fileName,
            catchBlock: index + 1,
            status: 'ERROR',
            message: 'Error logged without serialization',
            fix: 'Add error.message || error.toString() || error to log statement',
            example: block.substring(0, 200)
          });
        }
      });
    }

    const hasErrors = test.checks.some(c => c.status === 'ERROR');
    test.status = hasErrors ? 'FAILED' : 'PASSED';
    this.results.tests.push(test);

    if (hasErrors) {
      this.log(`  ❌ Found ${test.checks.length} catch blocks with serialization issues`, 'ERROR');
    } else {
      this.log('  ✅ Error serialization looks good', 'SUCCESS');
    }
  }

  /**
   * Generate fixes
   */
  generateFixes() {
    this.log('\n=== GENERATING FIXES ===', 'INFO');
    
    const fixes = [];
    
    // Fix 1: Improve error logging in VoiceBridge
    fixes.push({
      file: 'services/ai/voice-bridge-service.js',
      issue: 'Empty error objects in logs',
      fix: 'Improve error serialization in log.error calls',
      code: `
// BEFORE:
log.error('[VoiceBridge] TTS error:', error);

// AFTER:
log.error('[VoiceBridge] TTS error:', {
  message: error?.message || error?.toString() || 'Unknown error',
  stack: error?.stack,
  error: error
});
      `.trim(),
      lines: [190, 262]
    });

    // Fix 2: Improve error emission
    fixes.push({
      file: 'services/ai/voice-bridge-service.js',
      issue: 'Error emitted without proper formatting',
      fix: 'Format error before emitting',
      code: `
// BEFORE:
this.emit('voice:error', { source: 'tts', error: error.message || error });

// AFTER:
this.emit('voice:error', { 
  source: 'tts', 
  error: error?.message || error?.toString() || 'Unknown TTS error',
  details: error
});
      `.trim(),
      lines: [191]
    });

    this.results.fixes = fixes;
    
    fixes.forEach((fix, index) => {
      this.log(`\n  Fix ${index + 1}: ${fix.issue}`, 'INFO');
      this.log(`     File: ${fix.file}`, 'INFO');
      this.log(`     Lines: ${fix.lines.join(', ')}`, 'INFO');
    });
  }

  /**
   * Save report
   */
  saveReport() {
    const reportPath = path.join(__dirname, `tts-error-debug-report-${Date.now()}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(this.results, null, 2));
    this.log(`\n📄 Report saved to: ${reportPath}`, 'SUCCESS');
    return reportPath;
  }

  /**
   * Run all tests
   */
  async runAllTests() {
    this.log('\n🎙️ TTS ERROR COMPREHENSIVE DEBUGGER', 'INFO');
    this.log('Based on: @zEn DeBuGgEr.md - Comprehensive research approach\n', 'INFO');

    await this.testEmptyErrorObjects();
    await this.testVoiceBridgeErrorLogging();
    await this.testCartesiaTTSErrorHandling();
    await this.testErrorSerialization();
    
    this.generateFixes();
    
    // Summary
    const totalTests = this.results.tests.length;
    const passedTests = this.results.tests.filter(t => t.status === 'PASSED').length;
    const failedTests = this.results.tests.filter(t => t.status === 'FAILED').length;

    this.log('\n=== SUMMARY ===', 'INFO');
    this.log(`  Total Tests: ${totalTests}`, 'INFO');
    this.log(`  ✅ Passed: ${passedTests}`, 'SUCCESS');
    this.log(`  ❌ Failed: ${failedTests}`, failedTests > 0 ? 'ERROR' : 'SUCCESS');
    this.log(`  🔧 Fixes Generated: ${this.results.fixes.length}`, 'INFO');

    this.saveReport();
  }
}

// Run if executed directly
const isMainModule = import.meta.url === `file://${path.resolve(process.argv[1])}` || 
                     process.argv[1] && import.meta.url.includes(process.argv[1].replace(/\\/g, '/'));

if (isMainModule || import.meta.url.endsWith('tts-error-debugger.js')) {
  const ttsErrorDebugger = new TTSErrorDebugger();
  ttsErrorDebugger.runAllTests().catch(error => {
    console.error('❌ Debugger failed:', error);
    process.exit(1);
  });
}

export default TTSErrorDebugger;

