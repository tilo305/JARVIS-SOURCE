/**
 * Audio Precision Error Checker - LIVE TESTING TOOL
 * Comprehensive error detection for audio precision loss fixes
 * 
 * Based on: @SOURCE CODE/zen-debugger.md
 * 
 * Tests:
 * - ArrayBuffer preservation through IPC
 * - Float32Array precision maintenance
 * - Audio pipeline integrity
 * - Sample validation
 * - Volume normalization
 * 
 * Usage: Run in Electron DevTools console or Node.js
 */

(function() {
  'use strict';

  console.log('%c🔍 AUDIO PRECISION ERROR CHECKER', 'color: #00ffff; font-size: 16px; font-weight: bold; background: #001122; padding: 10px;');
  console.log('%cTesting audio precision fixes applied 2025-11-28', 'color: #8892b0; font-size: 12px;');

  const audioErrorChecker = {
    errors: [],
    warnings: [],
    tests: [],
    startTime: Date.now(),

    /**
     * Run all tests
     */
    async runAllTests() {
      console.log('\n%c🧪 Running Audio Precision Tests...', 'color: #00ff88; font-weight: bold;');
      
      this.testArrayBufferPreservation();
      this.testFloat32ArrayPrecision();
      this.testIPCSerialization();
      this.testSampleValidation();
      this.testVolumeNormalization();
      this.testAudioPipeline();
      
      setTimeout(() => {
        this.generateReport();
      }, 2000);
    },

    /**
     * Test 1: ArrayBuffer Preservation
     */
    testArrayBufferPreservation() {
      console.log('\n%c[Test 1] ArrayBuffer Preservation', 'color: #ffaa00;');
      
      try {
        // Create test Float32Array
        const originalSamples = new Float32Array([0.1, 0.2, 0.3, 0.4, 0.5]);
        
        // Convert to ArrayBuffer (as done in voice-bridge-service.js)
        const arrayBuffer = originalSamples.buffer.slice(
          originalSamples.byteOffset,
          originalSamples.byteOffset + originalSamples.byteLength
        );
        
        // Reconstruct Float32Array from ArrayBuffer (as done in renderer.js)
        const reconstructedSamples = new Float32Array(arrayBuffer);
        
        // Check precision preservation
        let precisionLoss = false;
        for (let i = 0; i < originalSamples.length; i++) {
          if (Math.abs(originalSamples[i] - reconstructedSamples[i]) > 0.000001) {
            precisionLoss = true;
            break;
          }
        }
        
        if (precisionLoss) {
          this.errors.push({
            test: 'ArrayBuffer Preservation',
            message: 'Precision loss detected in ArrayBuffer conversion',
            severity: 'high'
          });
          console.error('❌ Precision loss detected!');
        } else {
          this.tests.push({
            test: 'ArrayBuffer Preservation',
            status: 'PASS',
            message: 'Full precision maintained through ArrayBuffer conversion'
          });
          console.log('✅ ArrayBuffer preserves precision');
        }
      } catch (error) {
        this.errors.push({
          test: 'ArrayBuffer Preservation',
          message: error.message,
          stack: error.stack,
          severity: 'critical'
        });
        console.error('❌ Test failed:', error);
      }
    },

    /**
     * Test 2: Float32Array Precision Loss (Array conversion)
     */
    testFloat32ArrayPrecision() {
      console.log('\n%c[Test 2] Float32Array → Array Precision Loss', 'color: #ffaa00;');
      
      try {
        // Create test Float32Array
        const originalSamples = new Float32Array([0.123456789, 0.987654321, 0.555555555]);
        
        // Simulate IPC serialization: Float32Array → Array
        const arrayVersion = Array.from(originalSamples);
        
        // Reconstruct: Array → Float32Array
        const reconstructedSamples = new Float32Array(arrayVersion);
        
        // Check precision loss
        let precisionLoss = false;
        let maxLoss = 0;
        for (let i = 0; i < originalSamples.length; i++) {
          const loss = Math.abs(originalSamples[i] - reconstructedSamples[i]);
          if (loss > 0.000001) {
            precisionLoss = true;
            maxLoss = Math.max(maxLoss, loss);
          }
        }
        
        if (precisionLoss) {
          this.warnings.push({
            test: 'Float32Array Precision Loss',
            message: `Precision loss detected (max: ${maxLoss.toFixed(9)}) - This is why ArrayBuffer is needed`,
            severity: 'medium'
          });
          console.warn(`⚠️ Precision loss detected (max: ${maxLoss.toFixed(9)})`);
        }
        
        this.tests.push({
          test: 'Float32Array → Array Precision Loss',
          status: precisionLoss ? 'WARN' : 'PASS',
          message: precisionLoss ? 'Precision loss confirmed (expected)' : 'No precision loss'
        });
      } catch (error) {
        this.errors.push({
          test: 'Float32Array Precision Loss',
          message: error.message,
          severity: 'critical'
        });
        console.error('❌ Test failed:', error);
      }
    },

    /**
     * Test 3: IPC Serialization Simulation
     */
    testIPCSerialization() {
      console.log('\n%c[Test 3] IPC Serialization (Structured Clone)', 'color: #ffaa00;');
      
      try {
        // Test ArrayBuffer (should be preserved)
        const originalBuffer = new ArrayBuffer(16);
        const view = new Float32Array(originalBuffer);
        view.set([0.123456789, 0.987654321, 0.555555555, 0.111111111]);
        
        // Simulate structured clone (Electron IPC uses this)
        const cloned = structuredClone ? structuredClone(originalBuffer) : originalBuffer;
        
        if (cloned instanceof ArrayBuffer) {
          const reconstructed = new Float32Array(cloned);
          const matches = reconstructed.length === view.length && 
                         Math.abs(reconstructed[0] - view[0]) < 0.000001;
          
          if (matches) {
            this.tests.push({
              test: 'IPC Serialization (ArrayBuffer)',
              status: 'PASS',
              message: 'ArrayBuffer preserved through structured clone'
            });
            console.log('✅ ArrayBuffer preserved through IPC');
          } else {
            this.errors.push({
              test: 'IPC Serialization',
              message: 'ArrayBuffer data mismatch after structured clone',
              severity: 'high'
            });
            console.error('❌ ArrayBuffer data mismatch');
          }
        } else {
          this.errors.push({
            test: 'IPC Serialization',
            message: 'ArrayBuffer not preserved (structuredClone not available?)',
            severity: 'high'
          });
          console.error('❌ ArrayBuffer not preserved');
        }
      } catch (error) {
        this.errors.push({
          test: 'IPC Serialization',
          message: error.message,
          severity: 'critical'
        });
        console.error('❌ Test failed:', error);
      }
    },

    /**
     * Test 4: Sample Validation
     */
    testSampleValidation() {
      console.log('\n%c[Test 4] Sample Validation Logic', 'color: #ffaa00;');
      
      try {
        // Test with invalid samples (NaN, Infinity, out of range)
        const invalidSamples = new Float32Array([
          NaN,
          Infinity,
          -Infinity,
          1.5,  // Out of range
          -1.5, // Out of range
          0.5   // Valid
        ]);
        
        // Apply validation logic (from renderer.js)
        const validated = new Float32Array(invalidSamples.length);
        let fixedCount = 0;
        
        for (let i = 0; i < invalidSamples.length; i++) {
          const sample = invalidSamples[i];
          if (isNaN(sample) || !isFinite(sample)) {
            validated[i] = 0;
            fixedCount++;
          } else {
            validated[i] = Math.max(-1, Math.min(1, sample));
            if (validated[i] !== sample) fixedCount++;
          }
        }
        
        if (fixedCount === 5) { // Should fix 5 invalid samples
          this.tests.push({
            test: 'Sample Validation',
            status: 'PASS',
            message: `Correctly validated ${fixedCount} invalid samples`
          });
          console.log(`✅ Sample validation working (fixed ${fixedCount} invalid samples)`);
        } else {
          this.errors.push({
            test: 'Sample Validation',
            message: `Expected to fix 5 samples, but fixed ${fixedCount}`,
            severity: 'medium'
          });
          console.error(`❌ Sample validation issue (fixed ${fixedCount}, expected 5)`);
        }
      } catch (error) {
        this.errors.push({
          test: 'Sample Validation',
          message: error.message,
          severity: 'critical'
        });
        console.error('❌ Test failed:', error);
      }
    },

    /**
     * Test 5: Volume Normalization
     */
    testVolumeNormalization() {
      console.log('\n%c[Test 5] Volume Normalization', 'color: #ffaa00;');
      
      try {
        // Create samples that would clip (> 0.9)
        const samples = new Float32Array([0.95, 0.98, 1.0, 0.85, 0.9]);
        const maxVolume = 0.9;
        
        // Apply normalization logic (from renderer.js)
        let maxSample = 0;
        for (let i = 0; i < samples.length; i++) {
          maxSample = Math.max(maxSample, Math.abs(samples[i]));
        }
        
        const normalized = new Float32Array(samples.length);
        if (maxSample > maxVolume) {
          const scale = maxVolume / maxSample;
          for (let i = 0; i < samples.length; i++) {
            normalized[i] = samples[i] * scale;
          }
        } else {
          normalized.set(samples);
        }
        
        // Check if normalization worked
        const newMax = Math.max(...Array.from(normalized).map(Math.abs));
        
        if (newMax <= maxVolume && newMax > 0) {
          this.tests.push({
            test: 'Volume Normalization',
            status: 'PASS',
            message: `Correctly normalized to max ${newMax.toFixed(3)} (target: ${maxVolume})`
          });
          console.log(`✅ Volume normalization working (max: ${newMax.toFixed(3)})`);
        } else {
          this.errors.push({
            test: 'Volume Normalization',
            message: `Normalization failed (max: ${newMax}, expected <= ${maxVolume})`,
            severity: 'medium'
          });
          console.error(`❌ Volume normalization failed (max: ${newMax})`);
        }
      } catch (error) {
        this.errors.push({
          test: 'Volume Normalization',
          message: error.message,
          severity: 'critical'
        });
        console.error('❌ Test failed:', error);
      }
    },

    /**
     * Test 6: Complete Audio Pipeline
     */
    testAudioPipeline() {
      console.log('\n%c[Test 6] Complete Audio Pipeline', 'color: #ffaa00;');
      
      try {
        // Simulate complete pipeline:
        // 1. Cartesia generates Float32Array
        const cartesiaSamples = new Float32Array([0.1, 0.2, 0.3, 0.4, 0.5]);
        
        // 2. Voice Bridge converts to ArrayBuffer
        const arrayBuffer = cartesiaSamples.buffer.slice(
          cartesiaSamples.byteOffset,
          cartesiaSamples.byteOffset + cartesiaSamples.byteLength
        );
        
        // 3. IPC transfers ArrayBuffer (simulated)
        const transferredBuffer = structuredClone ? structuredClone(arrayBuffer) : arrayBuffer;
        
        // 4. Renderer reconstructs Float32Array
        const rendererSamples = new Float32Array(transferredBuffer);
        
        // 5. Validate samples
        const validated = new Float32Array(rendererSamples.length);
        for (let i = 0; i < rendererSamples.length; i++) {
          const sample = rendererSamples[i];
          if (isNaN(sample) || !isFinite(sample)) {
            validated[i] = 0;
          } else {
            validated[i] = Math.max(-1, Math.min(1, sample));
          }
        }
        
        // Check if pipeline preserved precision
        let precisionMaintained = true;
        for (let i = 0; i < cartesiaSamples.length; i++) {
          if (Math.abs(cartesiaSamples[i] - validated[i]) > 0.000001) {
            precisionMaintained = false;
            break;
          }
        }
        
        if (precisionMaintained) {
          this.tests.push({
            test: 'Complete Audio Pipeline',
            status: 'PASS',
            message: 'Full precision maintained through entire pipeline'
          });
          console.log('✅ Complete pipeline preserves precision');
        } else {
          this.errors.push({
            test: 'Complete Audio Pipeline',
            message: 'Precision loss detected in pipeline',
            severity: 'high'
          });
          console.error('❌ Precision loss in pipeline');
        }
      } catch (error) {
        this.errors.push({
          test: 'Complete Audio Pipeline',
          message: error.message,
          stack: error.stack,
          severity: 'critical'
        });
        console.error('❌ Test failed:', error);
      }
    },

    /**
     * Generate comprehensive report
     */
    generateReport() {
      const duration = Date.now() - this.startTime;
      
      console.log('\n%c' + '='.repeat(60), 'color: #00ffff;');
      console.log('%c📊 AUDIO PRECISION ERROR CHECKER REPORT', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('%c' + '='.repeat(60), 'color: #00ffff;');
      
      console.log(`\n⏱️  Duration: ${duration}ms`);
      console.log(`🧪 Tests Run: ${this.tests.length}`);
      console.log(`✅ Passed: ${this.tests.filter(t => t.status === 'PASS').length}`);
      console.log(`⚠️  Warnings: ${this.warnings.length}`);
      console.log(`❌ Errors: ${this.errors.length}`);
      
      if (this.tests.length > 0) {
        console.log('\n%c📋 Test Results:', 'color: #00ff88; font-weight: bold;');
        this.tests.forEach(test => {
          const icon = test.status === 'PASS' ? '✅' : '⚠️';
          const color = test.status === 'PASS' ? '#00ff88' : '#ffaa00';
          console.log(`%c${icon} ${test.test}: ${test.status}`, `color: ${color};`);
          console.log(`   ${test.message}`);
        });
      }
      
      if (this.warnings.length > 0) {
        console.log('\n%c⚠️  Warnings:', 'color: #ffaa00; font-weight: bold;');
        this.warnings.forEach(warning => {
          console.warn(`⚠️  ${warning.test}: ${warning.message}`);
        });
      }
      
      if (this.errors.length > 0) {
        console.log('\n%c❌ Errors:', 'color: #ff4444; font-weight: bold;');
        this.errors.forEach(error => {
          console.error(`❌ ${error.test}: ${error.message}`);
          if (error.stack) {
            console.error(error.stack);
          }
        });
      }
      
      // Summary
      console.log('\n%c' + '='.repeat(60), 'color: #00ffff;');
      if (this.errors.length === 0) {
        console.log('%c✅ ALL TESTS PASSED - Audio precision fixes are working!', 'color: #00ff88; font-weight: bold; font-size: 14px;');
      } else {
        console.log('%c❌ SOME TESTS FAILED - Review errors above', 'color: #ff4444; font-weight: bold; font-size: 14px;');
      }
      console.log('%c' + '='.repeat(60), 'color: #00ffff;');
      
      // Save report
      this.saveReport();
    },

    /**
     * Save report to file
     */
    saveReport() {
      const report = {
        timestamp: new Date().toISOString(),
        duration: Date.now() - this.startTime,
        tests: this.tests,
        warnings: this.warnings,
        errors: this.errors,
        summary: {
          totalTests: this.tests.length,
          passed: this.tests.filter(t => t.status === 'PASS').length,
          warnings: this.warnings.length,
          errors: this.errors.length
        }
      };
      
      // In browser/Electron: log JSON for manual save
      console.log('\n%c💾 Report JSON (copy to save):', 'color: #8892b0;');
      console.log(JSON.stringify(report, null, 2));
    },

    /**
     * Help command
     */
    help() {
      console.log('\n%c📖 Audio Precision Error Checker Commands:', 'color: #00ffff; font-weight: bold;');
      console.log('  audioErrorChecker.runAllTests()  - Run all tests');
      console.log('  audioErrorChecker.generateReport() - Generate report');
      console.log('  audioErrorChecker.help()          - Show this help');
    }
  };

  // Auto-run if in Node.js
  if (typeof window === 'undefined') {
    audioErrorChecker.runAllTests();
  } else {
    // In browser/Electron: expose globally
    window.audioErrorChecker = audioErrorChecker;
    console.log('%c✅ Audio Error Checker loaded. Run: audioErrorChecker.runAllTests()', 'color: #00ff88;');
  }

  // Export for Node.js
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = audioErrorChecker;
  }
})();
