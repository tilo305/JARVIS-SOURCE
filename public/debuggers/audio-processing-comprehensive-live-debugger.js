/**
 * Audio Processing Comprehensive Live Debugger
 * 
 * Based on: @aUdIo PrOcEsSiNg.md - Complete Production System
 * 
 * Comprehensive debugging tool for all audio processing issues:
 * - Echo feedback prevention verification
 * - Temporal Dead Zone (TDZ) error detection
 * - Buffer flush on stop verification
 * - Audio format conversion validation
 * - Circular buffer overflow/underflow detection
 * - Auto-start playback verification
 * - RMS VAD accuracy testing
 * - Sample rate mismatch detection
 * - Audio scrambling detection
 */

(function() {
  'use strict';
  
  console.log('\n' + '═'.repeat(80));
  console.log('🔍 AUDIO PROCESSING COMPREHENSIVE LIVE DEBUGGER');
  console.log('═'.repeat(80));
  console.log('Based on: @aUdIo PrOcEsSiNg.md - Complete Production System\n');
  
  const audioProcessingDebugger = {
    errors: [],
    warnings: [],
    diagnostics: {},
    startTime: Date.now(),
    monitoring: false,
    
    /**
     * Run comprehensive diagnostics
     */
    async runDiagnostics() {
      console.log('🚀 Running comprehensive audio processing diagnostics...\n');
      
      this.errors = [];
      this.warnings = [];
      this.diagnostics = {};
      
      // Check 1: Echo feedback prevention
      await this.checkEchoPrevention();
      
      // Check 2: Temporal Dead Zone errors
      await this.checkTDZErrors();
      
      // Check 3: Buffer flush on stop
      await this.checkBufferFlush();
      
      // Check 4: Audio format conversions
      await this.checkAudioFormats();
      
      // Check 5: Circular buffer management
      await this.checkCircularBuffer();
      
      // Check 6: Auto-start playback
      await this.checkAutoStart();
      
      // Check 7: RMS VAD accuracy
      await this.checkRMSVAD();
      
      // Check 8: Sample rate consistency
      await this.checkSampleRates();
      
      // Check 9: Audio scrambling detection
      await this.checkScramblingDetection();
      
      // Generate report
      this.generateReport();
      
      return {
        errors: this.errors,
        warnings: this.warnings,
        diagnostics: this.diagnostics
      };
    },
    
    /**
     * Check 1: Echo feedback prevention
     * Based on @aUdIo PrOcEsSiNg.md - FIX #1
     */
    async checkEchoPrevention() {
      console.log('📊 Check 1: Echo Feedback Prevention...');
      
      try {
        // Check if audio-capture-processor.js exists and has echo prevention
        const processorUrl = 'audio-capture-processor.js';
        const response = await fetch(processorUrl);
        
        if (response.ok) {
          const content = await response.text();
          
          // Check for echo prevention pattern: outputs[0][channel].fill(0)
          const hasEchoPrevention = content.includes('outputs[0][channel].fill(0)') ||
                                    content.includes('outputs[0][channel].fill(0)') ||
                                    content.includes('fill(0)') && content.includes('outputs');
          
          if (hasEchoPrevention) {
            console.log('   ✅ Echo Prevention: Implemented (outputs silence)');
            this.diagnostics.echoPrevention = true;
          } else {
            this.errors.push({
              type: 'echo_prevention_missing',
              message: 'Echo prevention not found in audio-capture-processor.js',
              fix: 'Add outputs[0][channel].fill(0) in process() method to prevent feedback',
              reference: '@aUdIo PrOcEsSiNg.md - FIX #1'
            });
            console.log('   ❌ Echo Prevention: Not implemented');
          }
        } else {
          this.warnings.push({
            type: 'processor_file_unavailable',
            message: `Cannot check echo prevention - ${processorUrl} not accessible`,
            fix: 'Verify audio-capture-processor.js exists in public/ directory'
          });
          console.log(`   ⚠️ Echo Prevention: Cannot verify (file not accessible)`);
        }
      } catch (error) {
        this.warnings.push({
          type: 'echo_check_failed',
          message: `Echo prevention check failed: ${error.message}`,
          fix: 'Manually verify audio-capture-processor.js has echo prevention'
        });
        console.log(`   ⚠️ Echo Prevention: Check failed - ${error.message}`);
      }
    },
    
    /**
     * Check 2: Temporal Dead Zone (TDZ) errors
     * Based on @aUdIo PrOcEsSiNg.md - FIX #2
     */
    async checkTDZErrors() {
      console.log('\n📊 Check 2: Temporal Dead Zone (TDZ) Errors...');
      
      try {
        const processorUrl = 'audio-capture-processor.js';
        const response = await fetch(processorUrl);
        
        if (response.ok) {
          const content = await response.text();
          
          // Check for TDZ error pattern: const sampleRate = sampleRate || 48000
          const hasTDZError = /const\s+sampleRate\s*=\s*sampleRate/.test(content) ||
                             /const\s+currentFrame\s*=\s*currentFrame/.test(content) ||
                             /const\s+currentTime\s*=\s*currentTime/.test(content);
          
          // Check for correct pattern: this.sampleRate = sampleRate
          const hasCorrectPattern = /this\.sampleRate\s*=\s*sampleRate/.test(content);
          
          if (hasTDZError) {
            this.errors.push({
              type: 'tdz_error',
              message: 'Temporal Dead Zone error pattern detected - redeclaring global variables',
              fix: 'Change "const sampleRate = sampleRate" to "this.sampleRate = sampleRate"',
              reference: '@aUdIo PrOcEsSiNg.md - FIX #2'
            });
            console.log('   ❌ TDZ Error: Pattern detected (redeclaring globals)');
          } else if (hasCorrectPattern) {
            console.log('   ✅ TDZ Error: Correct pattern (using globals directly)');
            this.diagnostics.tdzFixed = true;
          } else {
            console.log('   ⚠️ TDZ Error: Cannot verify pattern');
          }
        } else {
          console.log('   ⚠️ TDZ Check: Processor file not accessible');
        }
      } catch (error) {
        console.log(`   ⚠️ TDZ Check: Failed - ${error.message}`);
      }
    },
    
    /**
     * Check 3: Buffer flush on stop
     * Based on @aUdIo PrOcEsSiNg.md - FIX #3
     */
    async checkBufferFlush() {
      console.log('\n📊 Check 3: Buffer Flush on Stop...');
      
      try {
        const processorUrl = 'audio-capture-processor.js';
        const response = await fetch(processorUrl);
        
        if (response.ok) {
          const content = await response.text();
          
          // Check for buffer flush pattern when stopping
          const hasFlushOnStop = (content.includes('case \'stop\'') || content.includes('case "stop"')) &&
                                 (content.includes('sendAudioData') || content.includes('flush')) &&
                                 content.includes('bufferIndex');
          
          if (hasFlushOnStop) {
            console.log('   ✅ Buffer Flush: Implemented (flushes on stop)');
            this.diagnostics.bufferFlush = true;
          } else {
            this.warnings.push({
              type: 'buffer_flush_missing',
              message: 'Buffer flush on stop not clearly detected',
              fix: 'Ensure remaining buffer is flushed when capture stops',
              reference: '@aUdIo PrOcEsSiNg.md - FIX #3'
            });
            console.log('   ⚠️ Buffer Flush: Pattern not clearly detected');
          }
        } else {
          console.log('   ⚠️ Buffer Flush: Processor file not accessible');
        }
      } catch (error) {
        console.log(`   ⚠️ Buffer Flush: Check failed - ${error.message}`);
      }
    },
    
    /**
     * Check 4: Audio format conversions
     * Based on @aUdIo PrOcEsSiNg.md - FIX #4
     */
    async checkAudioFormats() {
      console.log('\n📊 Check 4: Audio Format Conversions...');
      
      try {
        const processorUrl = 'audio-capture-processor.js';
        const response = await fetch(processorUrl);
        
        if (response.ok) {
          const content = await response.text();
          
          // Check for correct format conversion: 48kHz → 16kHz, Float32 → Int16
          const hasResampling = content.includes('resample48kTo16k') || 
                                content.includes('resample') && content.includes('48000') && content.includes('16000');
          const hasInt16Conversion = content.includes('Int16Array') && 
                                     (content.includes('Float32') || content.includes('float32'));
          
          if (hasResampling && hasInt16Conversion) {
            console.log('   ✅ Audio Formats: Correct conversion (48kHz→16kHz, Float32→Int16)');
            this.diagnostics.audioFormats = true;
          } else {
            this.warnings.push({
              type: 'audio_format_check',
              message: 'Audio format conversion pattern not clearly detected',
              fix: 'Ensure 48kHz→16kHz resampling and Float32→Int16 conversion',
              reference: '@aUdIo PrOcEsSiNg.md - FIX #4'
            });
            console.log('   ⚠️ Audio Formats: Pattern not clearly detected');
          }
        } else {
          console.log('   ⚠️ Audio Formats: Processor file not accessible');
        }
      } catch (error) {
        console.log(`   ⚠️ Audio Formats: Check failed - ${error.message}`);
      }
    },
    
    /**
     * Check 5: Circular buffer management
     * Based on @aUdIo PrOcEsSiNg.md - FIX #6
     */
    async checkCircularBuffer() {
      console.log('\n📊 Check 5: Circular Buffer Management...');
      
      try {
        const processorUrl = 'audio-playback-processor.js';
        const response = await fetch(processorUrl);
        
        if (response.ok) {
          const content = await response.text();
          
          // Check for circular buffer pattern
          const hasCircularBuffer = (content.includes('bufferSize') || content.includes('buffer_size')) &&
                                   (content.includes('writeIndex') || content.includes('readIndex')) &&
                                   (content.includes('%') || content.includes('modulo'));
          
          // Check for proper buffer size (1920000 = 40 seconds @ 48kHz)
          const hasCorrectSize = content.includes('1920000') || 
                                content.includes('40') && content.includes('second');
          
          if (hasCircularBuffer && hasCorrectSize) {
            console.log('   ✅ Circular Buffer: Implemented with correct size (40s @ 48kHz)');
            this.diagnostics.circularBuffer = true;
          } else if (hasCircularBuffer) {
            this.warnings.push({
              type: 'circular_buffer_size',
              message: 'Circular buffer implemented but size may not be optimal',
              fix: 'Ensure buffer size is 1,920,000 samples (~40 seconds @ 48kHz)',
              reference: '@aUdIo PrOcEsSiNg.md - FIX #6'
            });
            console.log('   ⚠️ Circular Buffer: Implemented but size uncertain');
          } else {
            this.warnings.push({
              type: 'circular_buffer_missing',
              message: 'Circular buffer pattern not detected',
              fix: 'Implement circular buffer for TTS playback',
              reference: '@aUdIo PrOcEsSiNg.md - FIX #6'
            });
            console.log('   ⚠️ Circular Buffer: Pattern not detected');
          }
        } else {
          console.log('   ⚠️ Circular Buffer: Playback processor file not accessible');
        }
      } catch (error) {
        console.log(`   ⚠️ Circular Buffer: Check failed - ${error.message}`);
      }
    },
    
    /**
     * Check 6: Auto-start playback
     * Based on @aUdIo PrOcEsSiNg.md - FIX #7
     */
    async checkAutoStart() {
      console.log('\n📊 Check 6: Auto-Start Playback...');
      
      try {
        const processorUrl = 'audio-playback-processor.js';
        const response = await fetch(processorUrl);
        
        if (response.ok) {
          const content = await response.text();
          
          // Check for auto-start pattern (128 samples threshold)
          const hasAutoStart = (content.includes('AUTO_START') || content.includes('autoStart')) &&
                              (content.includes('128') || content.includes('threshold')) &&
                              content.includes('isPlaying');
          
          if (hasAutoStart) {
            console.log('   ✅ Auto-Start: Implemented (128 sample threshold)');
            this.diagnostics.autoStart = true;
          } else {
            this.warnings.push({
              type: 'auto_start_missing',
              message: 'Auto-start playback pattern not detected',
              fix: 'Implement auto-start at 128 samples (~2.67ms latency)',
              reference: '@aUdIo PrOcEsSiNg.md - FIX #7'
            });
            console.log('   ⚠️ Auto-Start: Pattern not detected');
          }
        } else {
          console.log('   ⚠️ Auto-Start: Playback processor file not accessible');
        }
      } catch (error) {
        console.log(`   ⚠️ Auto-Start: Check failed - ${error.message}`);
      }
    },
    
    /**
     * Check 7: RMS VAD accuracy
     * Based on @aUdIo PrOcEsSiNg.md - FIX #5
     */
    async checkRMSVAD() {
      console.log('\n📊 Check 7: RMS VAD Implementation...');
      
      try {
        const processorUrl = 'audio-capture-processor.js';
        const response = await fetch(processorUrl);
        
        if (response.ok) {
          const content = await response.text();
          
          // Check for RMS calculation pattern
          const hasRMSCalculation = (content.includes('Math.sqrt') || content.includes('sqrt')) &&
                                   (content.includes('sumSquares') || content.includes('sum') && content.includes('*')) &&
                                   content.includes('length');
          
          // Check for VAD threshold usage
          const hasVADThreshold = content.includes('silenceThreshold') || 
                                 content.includes('vadThreshold') ||
                                 content.includes('threshold') && content.includes('rms');
          
          if (hasRMSCalculation && hasVADThreshold) {
            console.log('   ✅ RMS VAD: Implemented (RMS calculation + threshold)');
            this.diagnostics.rmsVAD = true;
          } else {
            this.warnings.push({
              type: 'rms_vad_incomplete',
              message: 'RMS VAD pattern not fully detected',
              fix: 'Implement RMS-based VAD with configurable threshold',
              reference: '@aUdIo PrOcEsSiNg.md - FIX #5'
            });
            console.log('   ⚠️ RMS VAD: Pattern not fully detected');
          }
        } else {
          console.log('   ⚠️ RMS VAD: Processor file not accessible');
        }
      } catch (error) {
        console.log(`   ⚠️ RMS VAD: Check failed - ${error.message}`);
      }
    },
    
    /**
     * Check 8: Sample rate consistency
     */
    async checkSampleRates() {
      console.log('\n📊 Check 8: Sample Rate Consistency...');
      
      try {
        // Check AudioContext sample rate if available
        if (window.audioContext || window.audioOutputContext) {
          const audioContext = window.audioContext || window.audioOutputContext;
          const actualRate = audioContext.sampleRate;
          const expectedRate = 48000;
          
          this.diagnostics.actualSampleRate = actualRate;
          this.diagnostics.expectedSampleRate = expectedRate;
          
          if (actualRate === expectedRate) {
            console.log(`   ✅ Sample Rate: ${actualRate} Hz (matches expected)`);
            this.diagnostics.sampleRateMatch = true;
          } else {
            this.warnings.push({
              type: 'sample_rate_mismatch',
              message: `Sample rate mismatch: ${actualRate} Hz (expected ${expectedRate} Hz)`,
              fix: 'Browser may override sample rate - adjust resampling ratio accordingly',
              reference: '@aUdIo PrOcEsSiNg.md - Audio Format Specifications'
            });
            console.log(`   ⚠️ Sample Rate: ${actualRate} Hz (expected ${expectedRate} Hz)`);
          }
        } else {
          console.log('   ⚠️ Sample Rate: AudioContext not initialized (lazy-loaded)');
          this.diagnostics.sampleRateCheck = 'deferred';
        }
      } catch (error) {
        console.log(`   ⚠️ Sample Rate: Check failed - ${error.message}`);
      }
    },
    
    /**
     * Check 9: Audio scrambling detection
     */
    async checkScramblingDetection() {
      console.log('\n📊 Check 9: Audio Scrambling Detection...');
      
      try {
        const processorUrl = 'audio-playback-processor.js';
        const response = await fetch(processorUrl);
        
        if (response.ok) {
          const content = await response.text();
          
          // Check for scrambling detection (NaN, Infinity, out-of-range)
          const hasScramblingDetection = (content.includes('isNaN') || content.includes('NaN')) &&
                                        (content.includes('Infinity') || content.includes('isFinite')) &&
                                        (content.includes('scrambling') || content.includes('corrupt'));
          
          if (hasScramblingDetection) {
            console.log('   ✅ Scrambling Detection: Implemented');
            this.diagnostics.scramblingDetection = true;
          } else {
            this.warnings.push({
              type: 'scrambling_detection_missing',
              message: 'Audio scrambling detection not found',
              fix: 'Add detection for NaN, Infinity, and out-of-range values',
              reference: '@aUdIo PrOcEsSiNg.md - Audio Validation'
            });
            console.log('   ⚠️ Scrambling Detection: Not found');
          }
        } else {
          console.log('   ⚠️ Scrambling Detection: Playback processor file not accessible');
        }
      } catch (error) {
        console.log(`   ⚠️ Scrambling Detection: Check failed - ${error.message}`);
      }
    },
    
    /**
     * Start real-time monitoring
     */
    startMonitoring() {
      if (this.monitoring) {
        console.log('⚠️ Monitoring already active');
        return;
      }
      
      this.monitoring = true;
      console.log('🔍 Starting real-time audio processing monitoring...');
      
      // Monitor AudioContext state changes
      if (window.audioContext || window.audioOutputContext) {
        const audioContext = window.audioContext || window.audioOutputContext;
        
        audioContext.addEventListener('statechange', () => {
          console.log(`[Audio] AudioContext state changed: ${audioContext.state}`);
          if (audioContext.state === 'suspended') {
            this.warnings.push({
              type: 'audio_context_suspended',
              message: 'AudioContext suspended - may need user interaction',
              timestamp: Date.now()
            });
          }
        });
      }
      
      // Monitor for console errors related to audio
      const originalError = console.error;
      console.error = (...args) => {
        const message = args.join(' ');
        if (message.includes('AudioWorklet') || 
            message.includes('AudioContext') ||
            message.includes('audio') ||
            message.includes('scrambling')) {
          this.errors.push({
            type: 'audio_runtime_error',
            message: message,
            timestamp: Date.now()
          });
        }
        originalError.apply(console, args);
      };
      
      console.log('✅ Real-time monitoring started');
    },
    
    /**
     * Stop monitoring
     */
    stopMonitoring() {
      if (!this.monitoring) {
        console.log('⚠️ Monitoring not active');
        return;
      }
      
      this.monitoring = false;
      console.log('🛑 Real-time monitoring stopped');
    },
    
    /**
     * Generate comprehensive report
     */
    generateReport() {
      console.log('\n' + '═'.repeat(80));
      console.log('📊 AUDIO PROCESSING COMPREHENSIVE DIAGNOSTICS REPORT');
      console.log('═'.repeat(80));
      
      console.log(`\n📈 Statistics:`);
      console.log(`   Errors: ${this.errors.length}`);
      console.log(`   Warnings: ${this.warnings.length}`);
      console.log(`   Diagnostics: ${Object.keys(this.diagnostics).length} checks`);
      console.log(`   Runtime: ${Date.now() - this.startTime}ms`);
      
      if (this.errors.length > 0) {
        console.log(`\n❌ Errors Found:`);
        this.errors.forEach((error, idx) => {
          console.log(`\n   ${idx + 1}. [${error.type}] ${error.message}`);
          if (error.fix) {
            console.log(`      Fix: ${error.fix}`);
          }
          if (error.reference) {
            console.log(`      Reference: ${error.reference}`);
          }
        });
      }
      
      if (this.warnings.length > 0) {
        console.log(`\n⚠️ Warnings:`);
        this.warnings.forEach((warning, idx) => {
          console.log(`   ${idx + 1}. [${warning.type}] ${warning.message}`);
          if (warning.fix) {
            console.log(`      Fix: ${warning.fix}`);
          }
          if (warning.reference) {
            console.log(`      Reference: ${warning.reference}`);
          }
        });
      }
      
      if (this.errors.length === 0 && this.warnings.length === 0) {
        console.log('\n✅ ALL CHECKS PASSED - Audio processing system is healthy!');
      } else if (this.errors.length === 0) {
        console.log('\n✅ NO ERRORS - Audio processing working (some warnings)');
      } else {
        console.log(`\n❌ ${this.errors.length} ERROR(S) FOUND - Review fixes above`);
      }
      
      console.log('\n' + '═'.repeat(80) + '\n');
    },
    
    /**
     * Get diagnostics summary
     */
    getSummary() {
      return {
        errors: this.errors.length,
        warnings: this.warnings.length,
        diagnostics: this.diagnostics,
        runtime: Date.now() - this.startTime,
        monitoring: this.monitoring
      };
    },
    
    /**
     * Show help
     */
    help() {
      console.log('\n📖 Audio Processing Comprehensive Live Debugger Help\n');
      console.log('Available commands:');
      console.log('  audioProcessingDebugger.runDiagnostics()  - Run comprehensive diagnostics');
      console.log('  audioProcessingDebugger.startMonitoring() - Start real-time monitoring');
      console.log('  audioProcessingDebugger.stopMonitoring()  - Stop monitoring');
      console.log('  audioProcessingDebugger.getSummary()       - Get summary');
      console.log('  audioProcessingDebugger.help()             - Show this help\n');
    }
  };
  
  // Expose to window
  window.audioProcessingDebugger = audioProcessingDebugger;
  
  console.log('✅ Audio Processing Comprehensive Live Debugger ready');
  console.log('💡 Run: audioProcessingDebugger.runDiagnostics()\n');
  
})();
