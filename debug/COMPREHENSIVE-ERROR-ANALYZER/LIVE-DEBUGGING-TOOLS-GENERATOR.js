/**
 * Live Debugging Tools Generator
 * 
 * Based on @gHiDrA eNgInEeRiNg.md and @aUdIo PrOcEsSiNg.md
 * 
 * This tool generates comprehensive live debugging tools for specific error types
 * that don't already have debugging tools.
 */

(function() {
  'use strict';
  
  const liveDebuggingToolsGenerator = {
    /**
     * Generate live debugger code for error type
     */
    generateDebuggerCode(errorType, errors) {
      const generators = {
        'runtime_error': this.generateRuntimeErrorDebugger,
        'service_error': this.generateServiceErrorDebugger,
        'audio_error': this.generateAudioErrorDebugger,
        'audioworklet_error': this.generateAudioWorkletErrorDebugger,
        'ipc_error': this.generateIPCErrorDebugger,
        'initialization_error': this.generateInitializationErrorDebugger,
        'syntax_error': this.generateSyntaxErrorDebugger,
        'method_missing': this.generateMethodMissingDebugger,
        'null_reference': this.generateNullReferenceDebugger,
        'analyzer_error': this.generateAnalyzerErrorDebugger
      };
      
      const generator = generators[errorType] || this.generateGenericDebugger;
      return generator.call(this, errorType, errors);
    },
    
    /**
     * Generate runtime error debugger
     * Based on @gHiDrA eNgInEeRiNg.md - Runtime Error Patterns
     */
    generateRuntimeErrorDebugger(errorType, errors) {
      return `/**
 * Runtime Error Live Debugger
 * 
 * Based on: @gHiDrA eNgInEeRiNg.md - Runtime Error Patterns
 * 
 * Detects and debugs:
 * - Missing APIs
 * - Undefined functions
 * - Method not found errors
 * - Null reference errors
 */

(function() {
  'use strict';
  
  const runtimeErrorDebugger = {
    errors: [],
    startTime: Date.now(),
    
    /**
     * Run diagnostics
     */
    async runDiagnostics() {
      console.log('🔍 Runtime Error Debugger: Running diagnostics...');
      
      // Check for missing APIs
      this.checkMissingAPIs();
      
      // Check for undefined functions
      this.checkUndefinedFunctions();
      
      // Check for method not found errors
      this.checkMethodNotFound();
      
      // Check for null references
      this.checkNullReferences();
      
      return this.errors;
    },
    
    checkMissingAPIs() {
      const requiredAPIs = ['voiceAPI', 'wakeWordAPI', 'voiceBridgeAPI', 'ollamaAPI'];
      
      for (const apiName of requiredAPIs) {
        if (!window[apiName]) {
          this.errors.push({
            type: 'missing_api',
            api: apiName,
            message: \`\${apiName} not available\`,
            timestamp: Date.now()
          });
        }
      }
    },
    
    checkUndefinedFunctions() {
      // Check common function availability
      const checks = [
        { obj: window.voiceAPI, name: 'voiceAPI', methods: ['on'] },
        { obj: window.wakeWordAPI, name: 'wakeWordAPI', methods: ['on'] },
        { obj: window.voiceBridgeAPI, name: 'voiceBridgeAPI', methods: ['on'] }
      ];
      
      for (const check of checks) {
        if (check.obj) {
          for (const method of check.methods) {
            if (typeof check.obj[method] !== 'function') {
              this.errors.push({
                type: 'undefined_function',
                object: check.name,
                method: method,
                message: \`\${check.name}.\${method} is not a function\`,
                timestamp: Date.now()
              });
            }
          }
        }
      }
    },
    
    checkMethodNotFound() {
      // Monitor for method not found errors
      const originalError = console.error;
      console.error = (...args) => {
        const message = args.join(' ');
        if (message.includes('is not a function') || message.includes('Cannot read')) {
          this.errors.push({
            type: 'method_not_found',
            message: message,
            timestamp: Date.now()
          });
        }
        originalError.apply(console, args);
      };
    },
    
    checkNullReferences() {
      // Check for common null reference patterns
      if (window.voiceAPI && !window.voiceAPI.on) {
        this.errors.push({
          type: 'null_reference',
          object: 'voiceAPI',
          property: 'on',
          message: 'voiceAPI.on is null or undefined',
          timestamp: Date.now()
        });
      }
    },
    
    getErrors() {
      return [...this.errors];
    },
    
    exportReport() {
      return {
        timestamp: new Date().toISOString(),
        errors: this.errors,
        executionTime: Date.now() - this.startTime
      };
    }
  };
  
  window.runtimeErrorLiveDebugger = runtimeErrorDebugger;
  
  console.log('✅ Runtime Error Live Debugger loaded');
})();
`;
    },
    
    /**
     * Generate audio error debugger
     * Based on @aUdIo PrOcEsSiNg.md - Audio System Architecture
     */
    generateAudioErrorDebugger(errorType, errors) {
      return `/**
 * Audio Error Live Debugger
 * 
 * Based on: @aUdIo PrOcEsSiNg.md - Audio System Architecture
 * 
 * Detects and debugs:
 * - AudioContext state issues
 * - AudioWorklet errors
 * - Audio format errors
 * - Audio processor errors
 */

(function() {
  'use strict';
  
  const audioErrorLiveDebugger = {
    errors: [],
    warnings: [],
    startTime: Date.now(),
    
    /**
     * Run diagnostics
     */
    async runDiagnostics() {
      console.log('🔍 Audio Error Debugger: Running diagnostics...');
      
      // Check AudioContext
      await this.checkAudioContext();
      
      // Check AudioWorklet support
      this.checkAudioWorkletSupport();
      
      // Check audio processors
      await this.checkAudioProcessors();
      
      // Check audio formats
      this.checkAudioFormats();
      
      return this.errors;
    },
    
    async checkAudioContext() {
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) {
          this.errors.push({
            type: 'audio_context_not_supported',
            message: 'AudioContext not supported in this browser',
            timestamp: Date.now()
          });
          return;
        }
        
        const audioContext = new AudioContextClass();
        
        if (audioContext.state === 'suspended') {
          this.warnings.push({
            type: 'audio_context_suspended',
            message: 'AudioContext is suspended - may need user interaction to resume',
            fix: 'Call audioContext.resume() after user interaction',
            timestamp: Date.now()
          });
        }
        
        // Test resume
        if (audioContext.state === 'suspended') {
          try {
            await audioContext.resume();
            console.log('✅ AudioContext resumed successfully');
          } catch (error) {
            this.errors.push({
              type: 'audio_context_resume_failed',
              message: \`Failed to resume AudioContext: \${error.message}\`,
              timestamp: Date.now()
            });
          }
        }
        
        audioContext.close();
      } catch (error) {
        this.errors.push({
          type: 'audio_context_error',
          message: \`AudioContext check failed: \${error.message}\`,
          timestamp: Date.now()
        });
      }
    },
    
    checkAudioWorkletSupport() {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      
      try {
        const audioContext = new AudioContextClass();
        
        if (!audioContext.audioWorklet) {
          this.errors.push({
            type: 'audioworklet_not_supported',
            message: 'AudioWorklet not supported in this browser',
            timestamp: Date.now()
          });
        }
        
        audioContext.close();
      } catch (error) {
        this.errors.push({
          type: 'audioworklet_check_error',
          message: \`AudioWorklet check failed: \${error.message}\`,
          timestamp: Date.now()
        });
      }
    },
    
    async checkAudioProcessors() {
      // Check for audio processor files
      const processorFiles = [
        'audio-capture-processor.js',
        'audio-playback-processor.js'
      ];
      
      for (const file of processorFiles) {
        try {
          const response = await fetch(file);
          if (!response.ok) {
            this.errors.push({
              type: 'audio_processor_file_missing',
              file: file,
              message: \`Audio processor file not found: \${file}\`,
              timestamp: Date.now()
            });
          }
        } catch (error) {
          this.warnings.push({
            type: 'audio_processor_file_check_failed',
            file: file,
            message: \`Could not check processor file: \${file}\`,
            timestamp: Date.now()
          });
        }
      }
    },
    
    checkAudioFormats() {
      // Based on @aUdIo PrOcEsSiNg.md format specifications
      const formatSpecs = {
        capture: { format: 'PCM_S16LE', sampleRate: 16000, channels: 1 },
        playback: { format: 'PCM_F32LE', sampleRate: 48000, channels: 1 }
      };
      
      this.warnings.push({
        type: 'audio_format_specs',
        specs: formatSpecs,
        message: 'Audio format specifications available for validation',
        timestamp: Date.now()
      });
    },
    
    getErrors() {
      return [...this.errors];
    },
    
    getWarnings() {
      return [...this.warnings];
    },
    
    exportReport() {
      return {
        timestamp: new Date().toISOString(),
        errors: this.errors,
        warnings: this.warnings,
        executionTime: Date.now() - this.startTime
      };
    }
  };
  
  window.audioErrorLiveDebugger = audioErrorLiveDebugger;
  
  console.log('✅ Audio Error Live Debugger loaded');
})();
`;
    },
    
    /**
     * Generate generic debugger template
     */
    generateGenericDebugger(errorType, errors) {
      return `/**
 * \${errorType} Live Debugger
 * 
 * Based on: @gHiDrA eNgInEeRiNg.md and @aUdIo PrOcEsSiNg.md
 * 
 * Auto-generated debugging tool for: \${errorType}
 */

(function() {
  'use strict';
  
  const \${errorType}Debugger = {
    errors: [],
    startTime: Date.now(),
    
    async runDiagnostics() {
      console.log('🔍 \${errorType} Debugger: Running diagnostics...');
      // Add specific diagnostics here
      return this.errors;
    },
    
    getErrors() {
      return [...this.errors];
    },
    
    exportReport() {
      return {
        timestamp: new Date().toISOString(),
        errors: this.errors,
        executionTime: Date.now() - this.startTime
      };
    }
  };
  
  window.\${errorType}Debugger = \${errorType}Debugger;
  
  console.log('✅ \${errorType} Debugger loaded');
})();
`;
    }
  };
  
  window.liveDebuggingToolsGenerator = liveDebuggingToolsGenerator;
  
  console.log('✅ Live Debugging Tools Generator loaded');
})();

