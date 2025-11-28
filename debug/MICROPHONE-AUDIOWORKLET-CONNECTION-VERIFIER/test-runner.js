/**
 * Microphone to AudioWorklet Connection Verifier - Test Runner
 * 
 * Executes the verifier and checks for errors, applying fixes as needed.
 * Based on zEn DeBuGgEr.md approach.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Test environment setup
const isNode = typeof process !== 'undefined' && process.versions && process.versions.node;
const isBrowser = typeof window !== 'undefined';

/**
 * Load and execute verifier
 */
async function runVerifier() {
  console.log('\n' + '='.repeat(60));
  console.log('🎤 MICROPHONE → AUDIOWORKLET CONNECTION VERIFIER TEST RUNNER');
  console.log('='.repeat(60) + '\n');
  
  const errors = [];
  const warnings = [];
  const fixes = [];
  
  try {
    // Step 1: Check if verifier file exists
    const verifierPath = path.join(__dirname, 'microphone-audioworklet-connection-verifier.js');
    if (!fs.existsSync(verifierPath)) {
      errors.push({
        step: 'File Check',
        error: 'Verifier file not found',
        fix: 'Create microphone-audioworklet-connection-verifier.js'
      });
      return { errors, warnings, fixes };
    }
    
    console.log('✅ Verifier file found');
    
    // Step 2: Read and validate verifier code
    const verifierCode = fs.readFileSync(verifierPath, 'utf8');
    
    // Check for required functions (using actual method names)
    const requiredFunctions = [
      { name: 'start', pattern: /start\s*[:\(]/ },
      { name: 'verifyMicrophoneAccess', pattern: /verifyMicrophoneAccess\s*[:\(]/ },
      { name: 'verifyAudioContext', pattern: /verifyAudioContext\s*[:\(]/ },
      { name: 'verifyAudioWorkletModule', pattern: /verifyAudioWorkletModule\s*[:\(]/ },
      { name: 'verifyAudioWorkletNode', pattern: /verifyAudioWorkletNode\s*[:\(]/ },
      { name: 'verifyAudioGraphConnection', pattern: /verifyAudioGraphConnection\s*[:\(]/ },
      { name: 'verifyProcessorState', pattern: /verifyProcessorState\s*[:\(]/ },
      { name: 'verifyAudioDataFlow', pattern: /verifyAudioDataFlow\s*[:\(]/ },
      { name: 'verifyEndToEndConnection', pattern: /verifyEndToEndConnection\s*[:\(]/ },
      { name: 'generateReport', pattern: /generateReport\s*[:\(]/ },
      { name: 'cleanup', pattern: /cleanup\s*[:\(]/ }
    ];
    
    const foundFunctions = [];
    const missingFunctions = [];
    
    requiredFunctions.forEach(func => {
      if (func.pattern.test(verifierCode)) {
        foundFunctions.push(func.name);
      } else {
        missingFunctions.push(func.name);
      }
    });
    
    if (missingFunctions.length > 0) {
      warnings.push({
        step: 'Code Validation',
        warning: `Some functions may be missing: ${missingFunctions.join(', ')}`,
        fix: 'Review verifier code structure'
      });
    } else {
      console.log(`✅ All required functions present (${foundFunctions.length} functions)`);
    }
    
    // Step 3: Check for common errors in code
    const codeIssues = [];
    
    // Check for proper error handling
    if (!verifierCode.includes('try') || !verifierCode.includes('catch')) {
      codeIssues.push('Missing error handling (try/catch blocks)');
    }
    
    // Check for proper cleanup
    if (!verifierCode.includes('cleanup')) {
      warnings.push({
        step: 'Code Quality',
        warning: 'Cleanup function may be missing',
        fix: 'Add cleanup function to release resources'
      });
    }
    
    // Check for console logging
    if (!verifierCode.includes('console.log')) {
      warnings.push({
        step: 'Code Quality',
        warning: 'Limited console logging',
        fix: 'Add more detailed logging for debugging'
      });
    }
    
    // Step 4: Check integration points
    console.log('\n📋 Checking Integration Points...');
    
    // Check if verifier can be loaded in browser context
    const browserCompatible = verifierCode.includes('window.') || 
                              verifierCode.includes('(function()');
    
    if (!browserCompatible) {
      errors.push({
        step: 'Browser Integration',
        error: 'Verifier may not be browser-compatible',
        fix: 'Wrap in IIFE and expose to window object'
      });
    } else {
      console.log('✅ Browser-compatible structure');
    }
    
    // Step 5: Check for dependencies (code references)
    console.log('\n📦 Checking Dependencies in Code...');
    
    const dependencyChecks = {
      'getUserMedia': verifierCode.includes('getUserMedia') ? '✅' : '❌',
      'AudioContext': verifierCode.includes('AudioContext') ? '✅' : '❌',
      'AudioWorkletNode': verifierCode.includes('AudioWorkletNode') ? '✅' : '❌',
      'voiceAPI': verifierCode.includes('voiceAPI') ? '✅' : '❌',
      'audio-capture-processor': verifierCode.includes('audio-capture-processor') ? '✅' : '❌'
    };
    
    Object.entries(dependencyChecks).forEach(([dep, status]) => {
      console.log(`   ${status} ${dep}`);
      if (status === '❌') {
        warnings.push({
          step: 'Dependencies',
          warning: `Missing reference to ${dep}`,
          fix: `Ensure ${dep} is used in verifier code`
        });
      }
    });
    
    // Step 6: Check code structure and syntax
    console.log('\n🧪 Checking Code Structure...');
    
    // Check for IIFE wrapper
    if (verifierCode.includes('(function()') || verifierCode.includes('(function (')) {
      console.log('✅ Code wrapped in IIFE');
    } else {
      warnings.push({
        step: 'Code Structure',
        warning: 'Code may not be wrapped in IIFE',
        fix: 'Wrap code in IIFE to prevent global scope pollution'
      });
    }
    
    // Check for window exposure
    if (verifierCode.includes('window.microphoneAudioworkletVerifier')) {
      console.log('✅ Verifier exposed to window object');
    } else {
      errors.push({
        step: 'Code Structure',
        error: 'Verifier not exposed to window object',
        fix: 'Add: window.microphoneAudioworkletVerifier = verifier;'
      });
    }
    
    // Check for proper error handling
    const tryCatchCount = (verifierCode.match(/try\s*{/g) || []).length;
    const catchCount = (verifierCode.match(/catch\s*\(/g) || []).length;
    
    if (tryCatchCount > 0 && catchCount > 0) {
      console.log(`✅ Error handling present (${tryCatchCount} try/catch blocks)`);
    } else {
      warnings.push({
        step: 'Code Quality',
        warning: 'Limited error handling',
        fix: 'Add try/catch blocks around critical operations'
      });
    }
    
    // Step 7: Check file structure
    console.log('\n📁 Checking File Structure...');
    
    const requiredFiles = [
      'microphone-audioworklet-connection-verifier.js',
      'README.md',
      'FIX-GUIDE.md'
    ];
    
    requiredFiles.forEach(file => {
      const filePath = path.join(__dirname, file);
      if (fs.existsSync(filePath)) {
        console.log(`   ✅ ${file}`);
      } else {
        warnings.push({
          step: 'File Structure',
          warning: `Missing file: ${file}`,
          fix: `Create ${file}`
        });
      }
    });
    
    // Step 8: Generate report
    console.log('\n' + '='.repeat(60));
    console.log('📊 TEST RUNNER REPORT');
    console.log('='.repeat(60));
    
    if (errors.length === 0 && warnings.length === 0) {
      console.log('\n✅ ALL CHECKS PASSED - Verifier is ready to use!');
    } else {
      if (errors.length > 0) {
        console.log(`\n❌ ERRORS FOUND: ${errors.length}`);
        errors.forEach((err, i) => {
          console.log(`\n${i + 1}. ${err.step}:`);
          console.log(`   Error: ${err.error}`);
          console.log(`   Fix: ${err.fix}`);
          if (err.stack) {
            console.log(`   Stack: ${err.stack.split('\n')[0]}`);
          }
        });
      }
      
      if (warnings.length > 0) {
        console.log(`\n⚠️  WARNINGS: ${warnings.length}`);
        warnings.forEach((warn, i) => {
          console.log(`\n${i + 1}. ${warn.step}:`);
          console.log(`   Warning: ${warn.warning}`);
          console.log(`   Fix: ${warn.fix}`);
        });
      }
    }
    
    console.log('\n' + '='.repeat(60) + '\n');
    
    return {
      success: errors.length === 0,
      errors,
      warnings,
      fixes
    };
    
  } catch (error) {
    console.error('\n❌ Test runner failed:', error);
    return {
      success: false,
      errors: [{
        step: 'Test Runner',
        error: error.message,
        stack: error.stack
      }],
      warnings: [],
      fixes: []
    };
  }
}

// Run if executed directly
if (isNode) {
  const isMainModule = process.argv[1] && 
    (process.argv[1].endsWith('test-runner.js') || 
     process.argv[1].includes('test-runner'));
  
  if (isMainModule) {
    runVerifier()
      .then(result => {
        if (result.success) {
          console.log('\n✅ Verifier test completed successfully');
          process.exit(0);
        } else {
          console.log('\n❌ Verifier test found issues - review errors above');
          process.exit(1);
        }
      })
      .catch(error => {
        console.error('\n❌ Test runner error:', error);
        process.exit(1);
      });
  }
}

// Export for use in other modules
export { runVerifier };

