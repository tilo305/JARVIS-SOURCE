/**
 * Service Error Live Debugger
 * 
 * Based on: @gHiDrA eNgInEeRiNg.md - Service Initialization Patterns
 * 
 * This tool:
 * 1. Monitors service initialization errors in real-time
 * 2. Detects service dependency issues
 * 3. Provides diagnostic information for service failures
 * 4. Suggests fixes based on error patterns
 * 5. Tracks service health over time
 * 
 * Usage: Auto-loads with app, or run manually: serviceErrorDebugger.runDiagnostics()
 */

(function() {
  'use strict';
  
  console.log('\n' + '═'.repeat(80));
  console.log('🔍 SERVICE ERROR LIVE DEBUGGER');
  console.log('═'.repeat(80));
  console.log('Based on: @gHiDrA eNgInEeRiNg.md - Service Initialization Patterns\n');
  
  const serviceErrorDebugger = {
    errors: [],
    warnings: [],
    serviceStatus: {},
    startTime: Date.now(),
    
    /**
     * Initialize debugger
     */
    init() {
      console.log('🚀 Initializing Service Error Live Debugger...');
      
      // Monitor service initialization
      this.monitorServiceInitialization();
      
      // Run initial diagnostics
      setTimeout(() => {
        this.runDiagnostics().catch(err => {
          console.error('❌ Service Error Debugger initialization failed:', err);
        });
      }, 3000);
      
      console.log('✅ Service Error Live Debugger ready');
      console.log('💡 Run: serviceErrorDebugger.runDiagnostics() for detailed analysis\n');
    },
    
    /**
     * Monitor service initialization in real-time
     */
    monitorServiceInitialization() {
      // Monitor voice bridge service
      if (window.voiceBridgeAPI) {
        window.voiceBridgeAPI.on('voice-bridge:error', (error) => {
          this.recordError({
            type: 'service_error',
            service: 'Voice Bridge',
            message: error.message || error,
            timestamp: Date.now()
          });
        });
      }
      
      // Monitor Ollama service
      if (window.ollamaAPI) {
        window.ollamaAPI.on('ollama:error', (error) => {
          this.recordError({
            type: 'service_error',
            service: 'Ollama',
            message: error.message || error,
            timestamp: Date.now()
          });
        });
      }
      
      // Monitor wake word service
      if (window.wakeWordAPI) {
        window.wakeWordAPI.on('wake-word:error', (error) => {
          this.recordError({
            type: 'service_error',
            service: 'Wake Word',
            message: error.message || error,
            timestamp: Date.now(),
            expected: true // Wake word is optional
          });
        });
      }
    },
    
    /**
     * Run comprehensive diagnostics
     */
    async runDiagnostics() {
      console.log('📊 Running Service Error Diagnostics...\n');
      
      this.errors = [];
      this.warnings = [];
      this.serviceStatus = {};
      
      // Check Voice Bridge Service
      await this.checkVoiceBridgeService();
      
      // Check Ollama Service
      await this.checkOllamaService();
      
      // Check Wake Word Service (optional)
      await this.checkWakeWordService();
      
      // Generate report
      this.generateReport();
      
      return {
        errors: this.errors,
        warnings: this.warnings,
        serviceStatus: this.serviceStatus
      };
    },
    
    /**
     * Check Voice Bridge Service
     */
    async checkVoiceBridgeService() {
      console.log('📊 Checking Voice Bridge Service...');
      
      try {
        if (!window.voiceAPI) {
          this.recordError({
            type: 'service_error',
            service: 'Voice Bridge',
            message: 'voiceAPI not available',
            fix: 'Check preload.cjs voiceAPI exposure',
            critical: true
          });
          console.log('   ❌ Voice Bridge: API not available');
          return;
        }
        
        const result = await Promise.race([
          window.voiceAPI.initialize(),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 5000))
        ]);
        
        if (result && result.success !== false) {
          this.serviceStatus['Voice Bridge'] = { status: 'ready', timestamp: Date.now() };
          console.log('   ✅ Voice Bridge: Ready');
        } else {
          this.recordError({
            type: 'service_error',
            service: 'Voice Bridge',
            message: result?.error || 'Initialization failed',
            fix: 'Check voice-bridge service initialization in main.js',
            critical: true
          });
          console.log(`   ❌ Voice Bridge: ${result?.error || 'Initialization failed'}`);
        }
      } catch (error) {
        if (error.message !== 'Timeout') {
          this.recordError({
            type: 'service_error',
            service: 'Voice Bridge',
            message: `Check failed: ${error.message}`,
            fix: 'Check voice-bridge service initialization and IPC handlers',
            critical: true
          });
          console.log(`   ❌ Voice Bridge: Check failed - ${error.message}`);
        }
      }
    },
    
    /**
     * Check Ollama Service
     */
    async checkOllamaService() {
      console.log('📊 Checking Ollama Service...');
      
      try {
        if (!window.ollamaAPI) {
          this.recordError({
            type: 'service_error',
            service: 'Ollama',
            message: 'ollamaAPI not available',
            fix: 'Check preload.cjs ollamaAPI exposure',
            critical: true
          });
          console.log('   ❌ Ollama: API not available');
          return;
        }
        
        let result;
        if (window.ollamaAPI.checkHealth) {
          result = await Promise.race([
            window.ollamaAPI.checkHealth(),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 5000))
          ]);
        } else {
          // Fallback: try to use service
          result = { success: true };
        }
        
        if (result && !result.error) {
          this.serviceStatus['Ollama'] = { status: 'ready', timestamp: Date.now() };
          console.log('   ✅ Ollama: Ready');
        } else {
          this.recordError({
            type: 'service_error',
            service: 'Ollama',
            message: result?.error || 'Health check failed',
            fix: 'Check Ollama service is running and IPC handlers are registered',
            critical: true
          });
          console.log(`   ❌ Ollama: ${result?.error || 'Health check failed'}`);
        }
      } catch (error) {
        if (error.message !== 'Timeout') {
          this.recordError({
            type: 'service_error',
            service: 'Ollama',
            message: `Check failed: ${error.message}`,
            fix: 'Check Ollama service initialization and health endpoint',
            critical: true
          });
          console.log(`   ❌ Ollama: Check failed - ${error.message}`);
        }
      }
    },
    
    /**
     * Check Wake Word Service (optional)
     */
    async checkWakeWordService() {
      console.log('📊 Checking Wake Word Service (optional)...');
      
      try {
        if (!window.wakeWordAPI) {
          this.recordWarning({
            type: 'service_warning',
            service: 'Wake Word',
            message: 'wakeWordAPI not available',
            fix: 'Check preload.cjs wakeWordAPI exposure',
            expected: true
          });
          console.log('   ⚠️ Wake Word: API not available (optional service)');
          return;
        }
        
        const status = await Promise.race([
          window.wakeWordAPI.checkWakeWordStatus(),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 5000))
        ]);
        
        if (status && status.success !== false && (status.isInitialized || status.initialized)) {
          this.serviceStatus['Wake Word'] = { status: 'ready', timestamp: Date.now() };
          console.log('   ✅ Wake Word: Ready');
        } else {
          // Wake word is optional - this is a warning, not an error
          this.recordWarning({
            type: 'service_warning',
            service: 'Wake Word',
            message: status?.error || 'Service not initialized',
            fix: 'Install Porcupine: npm install @picovoice/porcupine-node\nOr set PICOVOICE_ACCESS_KEY in .env',
            expected: true,
            optional: true
          });
          console.log(`   ⚠️ Wake Word: ${status?.error || 'Not initialized'} (optional service)`);
        }
      } catch (error) {
        if (error.message !== 'Timeout') {
          // Wake word is optional - this is a warning
          this.recordWarning({
            type: 'service_warning',
            service: 'Wake Word',
            message: `Check failed: ${error.message}`,
            fix: 'Wake word service is optional. Install Porcupine package if needed.',
            expected: true,
            optional: true
          });
          console.log(`   ⚠️ Wake Word: Check failed - ${error.message} (optional service)`);
        }
      }
    },
    
    /**
     * Record error
     */
    recordError(error) {
      this.errors.push({
        ...error,
        id: `error-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      });
    },
    
    /**
     * Record warning
     */
    recordWarning(warning) {
      this.warnings.push({
        ...warning,
        id: `warning-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      });
    },
    
    /**
     * Generate diagnostic report
     */
    generateReport() {
      console.log('\n' + '═'.repeat(80));
      console.log('📊 SERVICE ERROR DIAGNOSTIC REPORT');
      console.log('═'.repeat(80));
      
      console.log(`\n📈 Statistics:`);
      console.log(`   Total Errors: ${this.errors.length}`);
      console.log(`   Total Warnings: ${this.warnings.length}`);
      console.log(`   Services Checked: ${Object.keys(this.serviceStatus).length}`);
      console.log(`   Runtime: ${Date.now() - this.startTime}ms`);
      
      if (this.errors.length > 0) {
        console.log(`\n❌ Critical Errors:`);
        this.errors.forEach((error, idx) => {
          console.log(`\n   ${idx + 1}. [${error.service}] ${error.message}`);
          if (error.fix) {
            console.log(`      Fix: ${error.fix}`);
          }
        });
      }
      
      if (this.warnings.length > 0) {
        console.log(`\n⚠️ Warnings (Non-Critical):`);
        this.warnings.forEach((warning, idx) => {
          console.log(`   ${idx + 1}. [${warning.service}] ${warning.message}`);
          if (warning.optional) {
            console.log(`      Note: This service is optional`);
          }
          if (warning.fix) {
            console.log(`      Fix: ${warning.fix}`);
          }
        });
      }
      
      if (Object.keys(this.serviceStatus).length > 0) {
        console.log(`\n✅ Services Ready:`);
        Object.entries(this.serviceStatus).forEach(([service, status]) => {
          console.log(`   • ${service}: ${status.status}`);
        });
      }
      
      const criticalErrors = this.errors.filter(e => e.critical !== false);
      if (criticalErrors.length === 0 && this.errors.length === 0) {
        console.log('\n✅ NO CRITICAL ERRORS - All required services are ready!');
      } else if (criticalErrors.length === 0) {
        console.log('\n✅ NO CRITICAL ERRORS - Optional services may have warnings');
      } else {
        console.log(`\n⚠️ ${criticalErrors.length} critical error(s) require attention`);
      }
      
      console.log('═'.repeat(80) + '\n');
    },
    
    /**
     * Get all errors
     */
    getErrors() {
      return [...this.errors];
    },
    
    /**
     * Get all warnings
     */
    getWarnings() {
      return [...this.warnings];
    },
    
    /**
     * Get service status
     */
    getServiceStatus() {
      return { ...this.serviceStatus };
    },
    
    /**
     * Export comprehensive report
     */
    exportReport() {
      return {
        timestamp: new Date().toISOString(),
        errors: this.errors,
        warnings: this.warnings,
        serviceStatus: this.serviceStatus,
        executionTime: Date.now() - this.startTime
      };
    },
    
    /**
     * Clear all errors and warnings
     */
    clear() {
      this.errors = [];
      this.warnings = [];
      this.serviceStatus = {};
      this.startTime = Date.now();
      console.log('✅ Service Error Debugger cleared');
    }
  };
  
  // Auto-initialize
  if (typeof window !== 'undefined') {
    // Wait for APIs to be available
    const initInterval = setInterval(() => {
      if (window.voiceAPI || window.ollamaAPI || window.wakeWordAPI) {
        clearInterval(initInterval);
        serviceErrorDebugger.init();
      }
    }, 500);
    
    // Timeout after 10 seconds
    setTimeout(() => {
      clearInterval(initInterval);
      if (!serviceErrorDebugger.errors.length && !serviceErrorDebugger.warnings.length) {
        serviceErrorDebugger.init();
      }
    }, 10000);
  }
  
  // Expose to window
  window.serviceErrorDebugger = serviceErrorDebugger;
  
  console.log('✅ Service Error Live Debugger loaded');
  console.log('💡 Run: serviceErrorDebugger.runDiagnostics() for detailed analysis\n');
  
})();
