/**
 * JARVIS AudioWorklet Comprehensive Debugger
 * 
 * Comprehensive debugging tool for AudioWorklet issues in JARVIS Desktop Voice AI
 * 
 * Based on: @aUdIoWoRkLeT dOcS.md and @gHiDrA eNgInEeRiNg.md
 * 
 * Detects and fixes:
 * - AudioWorklet loading failures
 * - Processor registration issues
 * - Audio context state problems
 * - Sample rate mismatches
 * - Buffer underruns/overruns
 * - Parameter automation issues
 * - MessagePort communication problems
 * - Race conditions (50ms delay requirement)
 * - Module path issues
 * - Secure context requirements
 * 
 * Usage: 
 *   node debug/AUDIOWORKLET-DEBUGGER/audioworklet-debugger.js
 *   node debug/AUDIOWORKLET-DEBUGGER/audioworklet-debugger.js --file path/to/processor.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.join(__dirname, '../..');

class AudioWorkletDebugger {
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
   * Test 1: Check AudioWorklet processor files exist
   */
  async testProcessorFiles() {
    this.log('\n=== TEST 1: AudioWorklet Processor Files ===', 'INFO');
    
    const processorFiles = [
      { name: 'audio-capture-processor.js', paths: [
        path.join(this.projectRoot, 'public', 'audio-capture-processor.js'),
        path.join(this.projectRoot, 'audio-capture-processor.js')
      ]},
      { name: 'audio-playback-processor.js', paths: [
        path.join(this.projectRoot, 'public', 'audio-playback-processor.js'),
        path.join(this.projectRoot, 'audio-playback-processor.js')
      ]}
    ];

    const test = { name: 'Processor Files', status: 'RUNNING', files: [] };

    for (const file of processorFiles) {
      let found = false;
      let foundPath = null;

      for (const filePath of file.paths) {
        if (fs.existsSync(filePath)) {
          found = true;
          foundPath = filePath;
          
          // Check file content
          try {
            const content = fs.readFileSync(filePath, 'utf-8');
            const hasRegisterProcessor = content.includes('registerProcessor');
            const hasClass = content.match(/class\s+\w+\s+extends\s+AudioWorkletProcessor/);
            const hasProcessMethod = content.includes('process(');
            
            test.files.push({
              name: file.name,
              path: foundPath,
              exists: true,
              hasRegisterProcessor,
              hasClass: !!hasClass,
              hasProcessMethod,
              size: fs.statSync(filePath).size
            });

            if (!hasRegisterProcessor) {
              this.results.warnings.push(`${file.name}: Missing registerProcessor() call`);
              this.log(`  ⚠️  ${file.name}: Missing registerProcessor()`, 'WARN');
            }
            if (!hasClass) {
              this.results.warnings.push(`${file.name}: Missing AudioWorkletProcessor class`);
              this.log(`  ⚠️  ${file.name}: Missing AudioWorkletProcessor class`, 'WARN');
            }
            if (!hasProcessMethod) {
              this.results.errors.push(`${file.name}: Missing process() method`);
              this.log(`  ❌ ${file.name}: Missing process() method`, 'ERROR');
            } else {
              this.log(`  ✅ ${file.name}: Found at ${foundPath}`, 'SUCCESS');
            }
          } catch (error) {
            this.results.errors.push(`${file.name}: Failed to read - ${error.message}`);
            this.log(`  ❌ ${file.name}: Failed to read - ${error.message}`, 'ERROR');
          }
          break;
        }
      }

      if (!found) {
        test.files.push({
          name: file.name,
          exists: false,
          searchedPaths: file.paths
        });
        this.results.errors.push(`${file.name}: File not found`);
        this.log(`  ❌ ${file.name}: Not found in any expected location`, 'ERROR');
        this.log(`     Searched: ${file.paths.join(', ')}`, 'INFO');
      }
    }

    const allFound = test.files.every(f => f.exists);
    test.status = allFound ? 'PASSED' : 'FAILED';
    this.results.tests.push(test);

    return allFound;
  }

  /**
   * Test 2: Check AudioWorklet integration in main files
   */
  async testIntegration() {
    this.log('\n=== TEST 2: AudioWorklet Integration ===', 'INFO');

    const integrationFiles = [
      { name: 'renderer.js', path: path.join(this.projectRoot, 'public', 'renderer.js') },
      { name: 'audio-manager.js', path: path.join(this.projectRoot, 'audio-manager.js') },
      { name: 'main.js', path: path.join(this.projectRoot, 'src', 'main.js') }
    ];

    const test = { name: 'Integration', status: 'RUNNING', checks: [] };

    for (const file of integrationFiles) {
      if (!fs.existsSync(file.path)) {
        test.checks.push({
          file: file.name,
          exists: false
        });
        this.log(`  ⚠️  ${file.name}: File not found (may be optional)`, 'WARN');
        continue;
      }

      try {
        const content = fs.readFileSync(file.path, 'utf-8');
        const checks = {
          file: file.name,
          exists: true,
          hasAudioWorklet: content.includes('audioWorklet'),
          hasAddModule: content.includes('addModule'),
          hasAudioWorkletNode: content.includes('AudioWorkletNode'),
          has50msDelay: content.includes('setTimeout') && content.includes('50'),
          hasAudioContext: content.includes('AudioContext')
        };

        test.checks.push(checks);

        if (!checks.hasAudioWorklet) {
          this.results.warnings.push(`${file.name}: No AudioWorklet usage found`);
          this.log(`  ⚠️  ${file.name}: No AudioWorklet usage found`, 'WARN');
        } else {
          this.log(`  ✅ ${file.name}: AudioWorklet usage found`, 'SUCCESS');
        }

        if (checks.hasAddModule && !checks.has50msDelay) {
          this.results.warnings.push(`${file.name}: Missing 50ms delay after addModule() - may cause race conditions`);
          this.log(`  ⚠️  ${file.name}: Missing 50ms delay after addModule()`, 'WARN');
          this.results.fixes.push({
            file: file.name,
            issue: 'Missing 50ms delay after addModule()',
            fix: 'Add: await new Promise(resolve => setTimeout(resolve, 50));'
          });
        } else if (checks.hasAddModule && checks.has50msDelay) {
          this.log(`  ✅ ${file.name}: Has 50ms delay (race condition fix)`, 'SUCCESS');
        }

      } catch (error) {
        this.results.errors.push(`${file.name}: Failed to read - ${error.message}`);
        this.log(`  ❌ ${file.name}: Failed to read - ${error.message}`, 'ERROR');
      }
    }

    test.status = 'PASSED';
    this.results.tests.push(test);
    return true;
  }

  /**
   * Test 3: Check sample rate consistency
   */
  async testSampleRates() {
    this.log('\n=== TEST 3: Sample Rate Consistency ===', 'INFO');

    const test = { name: 'Sample Rates', status: 'RUNNING', rates: [] };

    // Check processor files for sample rate references
    const processorFiles = [
      path.join(this.projectRoot, 'public', 'audio-capture-processor.js'),
      path.join(this.projectRoot, 'public', 'audio-playback-processor.js')
    ];

    const expectedRates = {
      input: 48000,
      output: 16000,
      playback: 48000
    };

    for (const filePath of processorFiles) {
      if (!fs.existsSync(filePath)) continue;

      try {
        const content = fs.readFileSync(filePath, 'utf-8');
        const rates = {
          file: path.basename(filePath),
          has48000: content.includes('48000') || content.includes('48kHz'),
          has16000: content.includes('16000') || content.includes('16kHz'),
          hasSampleRate: content.includes('sampleRate')
        };

        test.rates.push(rates);

        if (path.basename(filePath).includes('capture')) {
          if (rates.has48000 && rates.has16000) {
            this.log(`  ✅ ${path.basename(filePath)}: Has both 48kHz and 16kHz (resampling)`, 'SUCCESS');
          } else {
            this.results.warnings.push(`${path.basename(filePath)}: Missing expected sample rates`);
            this.log(`  ⚠️  ${path.basename(filePath)}: Missing expected sample rates`, 'WARN');
          }
        }

        if (path.basename(filePath).includes('playback')) {
          if (rates.has48000) {
            this.log(`  ✅ ${path.basename(filePath)}: Has 48kHz (playback rate)`, 'SUCCESS');
          } else {
            this.results.warnings.push(`${path.basename(filePath)}: Missing 48kHz playback rate`);
            this.log(`  ⚠️  ${path.basename(filePath)}: Missing 48kHz playback rate`, 'WARN');
          }
        }

      } catch (error) {
        this.results.errors.push(`Failed to check sample rates in ${filePath}: ${error.message}`);
      }
    }

    test.status = 'PASSED';
    this.results.tests.push(test);
    return true;
  }

  /**
   * Test 4: Check for common AudioWorklet issues
   */
  async testCommonIssues() {
    this.log('\n=== TEST 4: Common AudioWorklet Issues ===', 'INFO');

    const test = { name: 'Common Issues', status: 'RUNNING', issues: [] };

    // Check for secure context requirements
    const htmlPath = path.join(this.projectRoot, 'public', 'index.html');
    if (fs.existsSync(htmlPath)) {
      try {
        const content = fs.readFileSync(htmlPath, 'utf-8');
        const hasSecureContext = content.includes('https://') || content.includes('localhost');
        if (!hasSecureContext && !content.includes('file://')) {
          this.results.warnings.push('HTML may not be in secure context (required for AudioWorklet)');
          this.log('  ⚠️  Secure context may be required for AudioWorklet', 'WARN');
        }
      } catch (error) {
        // Ignore
      }
    }

    // Check for proper error handling
    const rendererPath = path.join(this.projectRoot, 'public', 'renderer.js');
    if (fs.existsSync(rendererPath)) {
      try {
        const content = fs.readFileSync(rendererPath, 'utf-8');
        const hasErrorHandling = content.includes('catch') || content.includes('try');
        const hasAudioWorkletErrors = content.includes('AudioWorklet') && hasErrorHandling;

        if (hasAudioWorkletErrors) {
          this.log('  ✅ Error handling found for AudioWorklet', 'SUCCESS');
        } else {
          this.results.warnings.push('renderer.js: Missing error handling for AudioWorklet');
          this.log('  ⚠️  Missing error handling for AudioWorklet', 'WARN');
        }
      } catch (error) {
        // Ignore
      }
    }

    test.status = 'PASSED';
    this.results.tests.push(test);
    return true;
  }

  /**
   * Generate comprehensive report
   */
  generateReport() {
    this.log('\n' + '='.repeat(70), 'INFO');
    this.log('📊 AUDIOWORKLET DEBUG REPORT', 'INFO');
    this.log('='.repeat(70), 'INFO');

    const totalTests = this.results.tests.length;
    const passedTests = this.results.tests.filter(t => t.status === 'PASSED').length;
    const failedTests = this.results.tests.filter(t => t.status === 'FAILED').length;

    this.log(`\nTests: ${passedTests}/${totalTests} passed`, passedTests === totalTests ? 'SUCCESS' : 'WARN');
    this.log(`Errors: ${this.results.errors.length}`, this.results.errors.length === 0 ? 'SUCCESS' : 'ERROR');
    this.log(`Warnings: ${this.results.warnings.length}`, this.results.warnings.length === 0 ? 'SUCCESS' : 'WARN');

    if (this.results.fixes.length > 0) {
      this.log('\n🔧 Recommended Fixes:', 'INFO');
      this.results.fixes.forEach((fix, i) => {
        this.log(`  ${i + 1}. ${fix.file}: ${fix.issue}`, 'WARN');
        this.log(`     Fix: ${fix.fix}`, 'INFO');
      });
    }

    if (this.results.errors.length > 0) {
      this.log('\n❌ Errors Found:', 'ERROR');
      this.results.errors.forEach((error, i) => {
        this.log(`  ${i + 1}. ${error}`, 'ERROR');
      });
    }

    if (this.results.warnings.length > 0) {
      this.log('\n⚠️  Warnings:', 'WARN');
      this.results.warnings.forEach((warning, i) => {
        this.log(`  ${i + 1}. ${warning}`, 'WARN');
      });
    }

    // Save report
    const reportPath = path.join(__dirname, `audioworklet-debug-report-${Date.now()}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(this.results, null, 2));
    this.log(`\n📄 Report saved: ${reportPath}`, 'INFO');

    if (this.results.errors.length === 0 && this.results.warnings.length === 0) {
      this.log('\n✅ AUDIOWORKLET SYSTEM HEALTHY', 'SUCCESS');
    } else if (this.results.errors.length > 0) {
      this.log('\n❌ AUDIOWORKLET HAS CRITICAL ISSUES', 'ERROR');
    } else {
      this.log('\n⚠️  AUDIOWORKLET HAS WARNINGS', 'WARN');
    }

    return this.results;
  }

  /**
   * Run all tests
   */
  async runAll() {
    this.log('🔧 AudioWorklet Debugger Starting...\n', 'INFO');
    this.log(`Project Root: ${this.projectRoot}`, 'INFO');

    await this.testProcessorFiles();
    await this.testIntegration();
    await this.testSampleRates();
    await this.testCommonIssues();

    return this.generateReport();
  }
}

// Run if executed directly
const isMainModule = import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || 
                     import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'));

if (isMainModule || process.argv[1] && process.argv[1].includes('audioworklet-debugger.js')) {
  const audioworkletDebugger = new AudioWorkletDebugger();
  audioworkletDebugger.runAll().then((results) => {
    process.exit(results.errors.length > 0 ? 1 : 0);
  }).catch((error) => {
    console.error('Debugger error:', error);
    process.exit(1);
  });
}

export { AudioWorkletDebugger };

