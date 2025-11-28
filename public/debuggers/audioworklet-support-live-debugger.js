/**
 * AudioWorklet Support Live Debugger
 * 
 * Based on: @aUdIo PrOcEsSiNg.md - AudioWorklet Deep Dive
 * 
 * Detects and debugs:
 * - AudioWorklet API availability
 * - AudioContext creation issues
 * - AudioWorklet processor loading errors
 * - Secure context requirements
 * - Browser compatibility issues
 */

(function() {
  'use strict';
  
  console.log('\n' + '═'.repeat(80));
  console.log('🔍 AUDIOWORKLET SUPPORT LIVE DEBUGGER');
  console.log('═'.repeat(80));
  console.log('Based on: @aUdIo PrOcEsSiNg.md\n');
  
  const audioworkletSupportDebugger = {
    errors: [],
    warnings: [],
    diagnostics: {},
    startTime: Date.now(),
    
    /**
     * Run comprehensive diagnostics
     */
    async runDiagnostics() {
      console.log('🚀 Running AudioWorklet support diagnostics...\n');
      
      this.errors = [];
      this.warnings = [];
      this.diagnostics = {};
      
      // Check 1: AudioContext support
      await this.checkAudioContextSupport();
      
      // Check 2: AudioWorklet support
      await this.checkAudioWorkletSupport();
      
      // Check 3: Secure context
      this.checkSecureContext();
      
      // Check 4: Browser compatibility
      this.checkBrowserCompatibility();
      
      // Check 5: Processor file availability
      await this.checkProcessorFiles();
      
      // Generate report
      this.generateReport();
      
      return {
        errors: this.errors,
        warnings: this.warnings,
        diagnostics: this.diagnostics
      };
    },
    
    /**
     * Check AudioContext support
     */
    async checkAudioContextSupport() {
      console.log('📊 Check 1: AudioContext Support...');
      
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        
        if (!AudioContextClass) {
          this.errors.push({
            type: 'audio_context_not_supported',
            message: 'AudioContext not supported in this browser',
            fix: 'Update browser or use fallback audio processing'
          });
          console.log('   ❌ AudioContext: Not supported');
          return;
        }
        
        console.log('   ✅ AudioContext: Supported');
        this.diagnostics.audioContextSupported = true;
        
        // Test creating AudioContext
        try {
          const testCtx = new AudioContextClass();
          this.diagnostics.audioContextCreatable = true;
          this.diagnostics.defaultSampleRate = testCtx.sampleRate;
          console.log(`   ✅ AudioContext: Can create (sample rate: ${testCtx.sampleRate} Hz)`);
          
          // Check state
          this.diagnostics.initialState = testCtx.state;
          console.log(`   ✅ AudioContext: Initial state = ${testCtx.state}`);
          
          testCtx.close();
        } catch (error) {
          this.errors.push({
            type: 'audio_context_creation_failed',
            message: `Failed to create AudioContext: ${error.message}`,
            fix: 'Check browser permissions and secure context'
          });
          console.log(`   ❌ AudioContext: Creation failed - ${error.message}`);
        }
        
      } catch (error) {
        this.errors.push({
          type: 'audio_context_check_failed',
          message: `Check failed: ${error.message}`,
          fix: 'Browser may not support Web Audio API'
        });
        console.log(`   ❌ AudioContext: Check failed - ${error.message}`);
      }
    },
    
    /**
     * Check AudioWorklet support (FIXED - correct method)
     */
    async checkAudioWorkletSupport() {
      console.log('\n📊 Check 2: AudioWorklet Support...');
      
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        
        if (!AudioContextClass) {
          this.errors.push({
            type: 'audioworklet_not_supported',
            message: 'AudioContext not available - AudioWorklet cannot be checked',
            fix: 'Browser does not support Web Audio API'
          });
          console.log('   ❌ AudioWorklet: Cannot check (AudioContext not available)');
          return;
        }
        
        // CRITICAL FIX: Create test context to check audioWorklet property
        // This is the correct way - cannot access prototype.audioWorklet directly
        try {
          const testCtx = new AudioContextClass();
          
          if ('audioWorklet' in testCtx) {
            this.diagnostics.audioWorkletSupported = true;
            console.log('   ✅ AudioWorklet: Supported');
            
            // Check if audioWorklet is actually functional
            if (testCtx.audioWorklet && typeof testCtx.audioWorklet.addModule === 'function') {
              this.diagnostics.audioWorkletFunctional = true;
              console.log('   ✅ AudioWorklet: Functional (addModule available)');
            } else {
              this.warnings.push({
                type: 'audioworklet_partial_support',
                message: 'AudioWorklet property exists but may not be fully functional',
                fix: 'Test with actual processor module loading'
              });
              console.log('   ⚠️ AudioWorklet: Property exists but functionality uncertain');
            }
          } else {
            this.errors.push({
              type: 'audioworklet_not_supported',
              message: 'AudioWorklet not supported in this browser',
              fix: 'Use fallback audio processing or update browser'
            });
            console.log('   ❌ AudioWorklet: Not supported');
          }
          
          testCtx.close();
          
        } catch (error) {
          this.errors.push({
            type: 'audioworklet_check_failed',
            message: `Failed to check AudioWorklet: ${error.message}`,
            fix: 'Browser may not support AudioWorklet or secure context required'
          });
          console.log(`   ❌ AudioWorklet: Check failed - ${error.message}`);
        }
        
      } catch (error) {
        this.errors.push({
          type: 'audioworklet_check_error',
          message: `Error checking AudioWorklet: ${error.message}`,
          fix: 'Check browser compatibility'
        });
        console.log(`   ❌ AudioWorklet: Error - ${error.message}`);
      }
    },
    
    /**
     * Check secure context requirement
     */
    checkSecureContext() {
      console.log('\n📊 Check 3: Secure Context...');
      
      const isSecure = window.isSecureContext || (location.protocol === 'https:') || 
                      (location.protocol === 'file:') || (location.hostname === 'localhost');
      
      if (isSecure) {
        this.diagnostics.secureContext = true;
        console.log('   ✅ Secure Context: Available');
      } else {
        this.errors.push({
          type: 'insecure_context',
          message: 'Not running in secure context - AudioWorklet requires HTTPS or localhost',
          fix: 'Use HTTPS or run on localhost/file:// protocol'
        });
        console.log('   ❌ Secure Context: Not available (AudioWorklet requires secure context)');
      }
    },
    
    /**
     * Check browser compatibility
     */
    checkBrowserCompatibility() {
      console.log('\n📊 Check 4: Browser Compatibility...');
      
      const userAgent = navigator.userAgent;
      this.diagnostics.userAgent = userAgent;
      
      // Check for known compatible browsers
      const isChrome = /Chrome/.test(userAgent) && !/Edge/.test(userAgent);
      const isEdge = /Edge/.test(userAgent);
      const isFirefox = /Firefox/.test(userAgent);
      const isSafari = /Safari/.test(userAgent) && !/Chrome/.test(userAgent);
      
      this.diagnostics.browser = {
        chrome: isChrome,
        edge: isEdge,
        firefox: isFirefox,
        safari: isSafari
      };
      
      if (isChrome || isEdge) {
        console.log('   ✅ Browser: Chrome/Edge (full AudioWorklet support)');
      } else if (isFirefox) {
        console.log('   ✅ Browser: Firefox (AudioWorklet supported since v76)');
      } else if (isSafari) {
        console.log('   ⚠️ Browser: Safari (AudioWorklet supported since Safari 14.1)');
        this.warnings.push({
          type: 'safari_compatibility',
          message: 'Safari has limited AudioWorklet support - test thoroughly',
          fix: 'Test AudioWorklet functionality in Safari'
        });
      } else {
        console.log('   ⚠️ Browser: Unknown/Unsupported');
        this.warnings.push({
          type: 'unknown_browser',
          message: 'Unknown browser - AudioWorklet support uncertain',
          fix: 'Test AudioWorklet functionality'
        });
      }
    },
    
    /**
     * Check processor files availability
     */
    async checkProcessorFiles() {
      console.log('\n📊 Check 5: Processor Files...');
      
      const processorFiles = [
        'audio-capture-processor.js',
        'audio-playback-processor.js'
      ];
      
      for (const file of processorFiles) {
        try {
          const response = await fetch(file, { method: 'HEAD' });
          if (response.ok) {
            console.log(`   ✅ ${file}: Available`);
            this.diagnostics[file] = 'available';
          } else {
            console.log(`   ❌ ${file}: Not found (${response.status})`);
            this.errors.push({
              type: 'processor_file_missing',
              message: `Processor file not found: ${file}`,
              fix: `Ensure ${file} exists in public/ directory`
            });
            this.diagnostics[file] = 'missing';
          }
        } catch (error) {
          console.log(`   ⚠️ ${file}: Check failed - ${error.message}`);
          this.warnings.push({
            type: 'processor_file_check_failed',
            message: `Could not check ${file}: ${error.message}`,
            fix: 'Verify file exists and is accessible'
          });
          this.diagnostics[file] = 'unknown';
        }
      }
    },
    
    /**
     * Generate comprehensive report
     */
    generateReport() {
      console.log('\n' + '═'.repeat(80));
      console.log('📊 AUDIOWORKLET SUPPORT DIAGNOSTICS REPORT');
      console.log('═'.repeat(80));
      
      console.log(`\n📈 Statistics:`);
      console.log(`   Errors: ${this.errors.length}`);
      console.log(`   Warnings: ${this.warnings.length}`);
      console.log(`   Runtime: ${Date.now() - this.startTime}ms`);
      
      if (this.errors.length > 0) {
        console.log(`\n❌ Errors Found:`);
        this.errors.forEach((error, idx) => {
          console.log(`\n   ${idx + 1}. [${error.type}] ${error.message}`);
          if (error.fix) {
            console.log(`      Fix: ${error.fix}`);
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
        });
      }
      
      if (this.errors.length === 0 && this.warnings.length === 0) {
        console.log('\n✅ ALL CHECKS PASSED - AudioWorklet fully supported!');
      } else if (this.errors.length === 0) {
        console.log('\n✅ NO ERRORS - AudioWorklet supported (some warnings)');
      } else {
        console.log(`\n❌ ${this.errors.length} ERROR(S) FOUND - AudioWorklet may not work correctly`);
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
        audioContextSupported: this.diagnostics.audioContextSupported || false,
        audioWorkletSupported: this.diagnostics.audioWorkletSupported || false,
        secureContext: this.diagnostics.secureContext || false,
        runtime: Date.now() - this.startTime
      };
    },
    
    /**
     * Show help
     */
    help() {
      console.log('\n📖 AudioWorklet Support Live Debugger Help\n');
      console.log('Available commands:');
      console.log('  audioworkletSupportDebugger.runDiagnostics()  - Run full diagnostics');
      console.log('  audioworkletSupportDebugger.getSummary()       - Get summary');
      console.log('  audioworkletSupportDebugger.help()             - Show this help\n');
    }
  };
  
  // Expose to window
  window.audioworkletSupportDebugger = audioworkletSupportDebugger;
  
  console.log('✅ AudioWorklet Support Live Debugger ready');
  console.log('💡 Run: audioworkletSupportDebugger.runDiagnostics()\n');
  
})();
