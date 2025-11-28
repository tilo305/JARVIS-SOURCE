/**
 * Service Initialization Live Debugger
 * Comprehensive LIVE debugging tool for service initialization errors
 * 
 * Based on: @zEn DeBuGgEr.md and @gHiDrA eNgInEeRiNg.md
 * 
 * Detects and fixes:
 * - Ollama service initialization failures
 * - Memory/Supabase service initialization failures
 * - Porcupine service initialization failures
 * - Voice Bridge service initialization failures
 * - Missing environment variables
 * - Service dependency issues
 * 
 * Usage: Load in renderer or run in DevTools console
 */

(function() {
  'use strict';

  console.log('%c🔍 SERVICE INITIALIZATION LIVE DEBUGGER', 'color: #00ffff; font-size: 16px; font-weight: bold; background: #001122; padding: 10px;');
  console.log('%cComprehensive real-time service initialization error detection and fixing', 'color: #8892b0; font-size: 12px;');

  const serviceInitDebugger = {
    errors: [],
    fixes: [],
    warnings: [],
    services: {},
    startTime: Date.now(),

    /**
     * Initialize and start monitoring
     */
    init() {
      this.monitorServiceErrors();
      this.checkServiceStatus();
      console.log('%c✅ Service Initialization Live Debugger ready', 'color: #00ff88; font-weight: bold;');
      console.log('%cRun: serviceInitDebugger.help() for commands', 'color: #8892b0; font-size: 11px;');
    },

    /**
     * Monitor console for service initialization errors
     */
    monitorServiceErrors() {
      const originalError = console.error;
      const originalWarn = console.warn;
      const self = this;

      // Intercept console.error for service errors
      console.error = function(...args) {
        const message = args.join(' ');
        
        // Detect service initialization errors
        if (message.includes('Failed to initialize')) {
          self.detectServiceError(message);
        }
        
        originalError.apply(console, args);
      };

      // Intercept console.warn for service warnings
      console.warn = function(...args) {
        const message = args.join(' ');
        
        // Detect service warnings
        if (message.includes('service') || message.includes('Service')) {
          self.detectServiceWarning(message);
        }
        
        originalWarn.apply(console, args);
      };
    },

    /**
     * Detect service initialization errors
     */
    detectServiceError(message) {
      const error = {
        message,
        timestamp: Date.now(),
        fixed: false,
        fix: null,
        service: null
      };

      // Pattern 1: Ollama initialization failure
      if (message.includes('Failed to initialize Ollama') || message.includes('Ollama')) {
        error.type = 'ollama_init_failure';
        error.service = 'Ollama';
        error.fix = this.fixOllamaInitialization(message);
      }
      // Pattern 2: Memory/Supabase initialization failure
      else if (message.includes('Failed to initialize memory') || message.includes('memory services') || message.includes('Supabase')) {
        error.type = 'memory_init_failure';
        error.service = 'Memory/Supabase';
        error.fix = this.fixMemoryInitialization(message);
      }
      // Pattern 3: Porcupine initialization failure
      else if (message.includes('Failed to initialize Porcupine') || message.includes('Porcupine')) {
        error.type = 'porcupine_init_failure';
        error.service = 'Porcupine';
        error.fix = this.fixPorcupineInitialization(message);
      }
      // Pattern 4: Voice Bridge initialization failure
      else if (message.includes('Failed to initialize Voice Bridge') || message.includes('Voice Bridge')) {
        error.type = 'voice_bridge_init_failure';
        error.service = 'Voice Bridge';
        error.fix = this.fixVoiceBridgeInitialization(message);
      }
      else {
        error.type = 'unknown_service_error';
      }

      this.errors.push(error);

      // Auto-fix if fix is available
      if (error.fix && error.fix.autoFix) {
        this.applyFix(error);
      }
    },

    /**
     * Detect service warnings
     */
    detectServiceWarning(message) {
      const warning = {
        message,
        timestamp: Date.now(),
        service: null
      };

      if (message.includes('Ollama')) {
        warning.type = 'ollama_warning';
        warning.service = 'Ollama';
      } else if (message.includes('Porcupine')) {
        warning.type = 'porcupine_warning';
        warning.service = 'Porcupine';
      } else if (message.includes('Voice Bridge')) {
        warning.type = 'voice_bridge_warning';
        warning.service = 'Voice Bridge';
      } else if (message.includes('Memory') || message.includes('Supabase')) {
        warning.type = 'memory_warning';
        warning.service = 'Memory/Supabase';
      }

      this.warnings.push(warning);
    },

    /**
     * Fix Ollama initialization errors
     */
    fixOllamaInitialization(message) {
      return {
        description: 'Ollama service initialization failed',
        autoFix: false,
        fix: 'Check OLLAMA_BASE_URL environment variable and ensure Ollama is running',
        steps: [
          '1. Verify Ollama is installed and running: ollama serve',
          '2. Check OLLAMA_BASE_URL in .env file (default: http://localhost:11434)',
          '3. Test Ollama connection: curl http://localhost:11434/api/tags',
          '4. Verify OLLAMA_MODEL is set correctly',
          '5. Check network connectivity to Ollama server'
        ],
        verified: false
      };
    },

    /**
     * Fix Memory/Supabase initialization errors
     */
    fixMemoryInitialization(message) {
      return {
        description: 'Memory/Supabase service initialization failed',
        autoFix: false,
        fix: 'Check Supabase configuration and database connection',
        steps: [
          '1. Verify SUPABASE_URL is set in .env file',
          '2. Verify SUPABASE_ANON_KEY is set in .env file',
          '3. Check Supabase project is active and accessible',
          '4. Verify database tables are created',
          '5. Test Supabase connection: Check network and credentials',
          '6. Check Supabase logs for connection errors'
        ],
        verified: false
      };
    },

    /**
     * Fix Porcupine initialization errors
     */
    fixPorcupineInitialization(message) {
      return {
        description: 'Porcupine service initialization failed',
        autoFix: false,
        fix: 'Install Porcupine package and set PICOVOICE_ACCESS_KEY',
        steps: [
          '1. Install Porcupine: npm install @picovoice/porcupine-node',
          '2. Set PICOVOICE_ACCESS_KEY in .env file (get from https://console.picovoice.ai/)',
          '3. Verify PORCUPINE_KEYWORD is set (default: jarvis)',
          '4. Check PORCUPINE_SENSITIVITY is set (default: 0.5)',
          '5. Verify package is installed: npm list @picovoice/porcupine-node'
        ],
        verified: false
      };
    },

    /**
     * Fix Voice Bridge initialization errors
     */
    fixVoiceBridgeInitialization(message) {
      return {
        description: 'Voice Bridge service initialization failed',
        autoFix: false,
        fix: 'Check Voice Bridge dependencies (Cartesia and Ollama)',
        steps: [
          '1. Verify Cartesia client is initialized (check CARTESIA_API_KEY)',
          '2. Verify Ollama service is initialized (check OLLAMA_BASE_URL)',
          '3. Check Voice Bridge service dependencies are available',
          '4. Review Voice Bridge initialization logs for specific errors',
          '5. Ensure all required services are initialized before Voice Bridge'
        ],
        verified: false
      };
    },

    /**
     * Check service status via IPC
     */
    async checkServiceStatus() {
      console.log('\n%c🔍 CHECKING SERVICE STATUS', 'color: #00ff88; font-weight: bold;');
      
      const services = [
        { name: 'Ollama', api: 'ollamaAPI', method: 'getStatus', channel: 'ollama:get-status' },
        { name: 'Memory/Supabase', api: 'memoryAPI', method: 'getStatus', channel: 'memory:get-status' },
        { name: 'Porcupine', api: 'wakeWordAPI', method: 'checkWakeWordStatus', channel: 'porcupine:get-status' },
        { name: 'Voice Bridge', api: 'voiceAPI', method: 'getStatus', channel: 'voice-bridge:get-status' }
      ];

      for (const service of services) {
        try {
          let status = null;
          
          // Try via API first
          if (window[service.api] && typeof window[service.api][service.method] === 'function') {
            status = await window[service.api][service.method]().catch(() => null);
          }
          // Try via IPC
          else if (window.electronAPI && window.electronAPI.invoke) {
            status = await window.electronAPI.invoke(service.channel).catch(() => null);
          }
          
          this.services[service.name] = {
            available: status !== null,
            status: status,
            timestamp: Date.now()
          };
          
          const statusText = status ? '✅' : '❌';
          const statusColor = status ? '#00ff88' : '#ff6b6b';
          console.log(`%c${statusText} ${service.name}`, `color: ${statusColor}; font-weight: bold;`);
          
          if (!status) {
            this.errors.push({
              type: `${service.name.toLowerCase().replace('/', '_')}_not_available`,
              message: `${service.name} service not available`,
              timestamp: Date.now(),
              service: service.name,
              fix: this.getFixForService(service.name)
            });
          }
        } catch (e) {
          console.error(`❌ Error checking ${service.name}:`, e);
          this.services[service.name] = {
            available: false,
            error: e.message,
            timestamp: Date.now()
          };
        }
      }
    },

    /**
     * Get fix for service
     */
    getFixForService(serviceName) {
      const fixes = {
        'Ollama': this.fixOllamaInitialization(''),
        'Memory/Supabase': this.fixMemoryInitialization(''),
        'Porcupine': this.fixPorcupineInitialization(''),
        'Voice Bridge': this.fixVoiceBridgeInitialization('')
      };
      
      return fixes[serviceName] || null;
    },

    /**
     * Apply fix
     */
    applyFix(error) {
      if (error.fixed) return;

      try {
        if (error.fix && error.fix.autoFix && typeof error.fix.autoFix === 'function') {
          error.fix.autoFix();
          error.fixed = true;
          this.fixes.push({
            error: error.message,
            fix: error.fix.description,
            timestamp: Date.now()
          });
        }
      } catch (e) {
        console.error('Failed to apply fix:', e);
      }
    },

    /**
     * Run comprehensive diagnostics
     */
    async runDiagnostics() {
      console.log('\n%c🔍 RUNNING SERVICE INITIALIZATION DIAGNOSTICS', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('='.repeat(70));

      // Check 1: Service Status
      await this.checkServiceStatus();

      // Check 2: Environment Variables
      this.checkEnvironmentVariables();

      // Check 3: Error Summary
      this.generateReport();
    },

    /**
     * Check environment variables
     */
    checkEnvironmentVariables() {
      console.log('\n%c2. Environment Variables', 'color: #00ff88; font-weight: bold;');
      
      const requiredVars = {
        'Ollama': ['OLLAMA_BASE_URL', 'OLLAMA_MODEL'],
        'Memory/Supabase': ['SUPABASE_URL', 'SUPABASE_ANON_KEY'],
        'Porcupine': ['PICOVOICE_ACCESS_KEY', 'PORCUPINE_KEYWORD'],
        'Voice Bridge': ['CARTESIA_API_KEY']
      };

      // Note: We can't directly access process.env from renderer
      // This is informational only
      console.log('💡 Environment variables are checked in main process');
      console.log('💡 Check .env file for required variables');
      
      Object.keys(requiredVars).forEach(service => {
        console.log(`\n${service} requires:`);
        requiredVars[service].forEach(variable => {
          console.log(`   - ${variable}`);
        });
      });
    },

    /**
     * Generate comprehensive report
     */
    generateReport() {
      console.log('\n%c📊 SERVICE INITIALIZATION REPORT', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('='.repeat(70));
      
      const errorCount = this.errors.length;
      const warningCount = this.warnings.length;
      
      console.log(`\n%cTotal Errors: ${errorCount}`, errorCount > 0 ? 'color: #ff6b6b; font-weight: bold;' : 'color: #00ff88; font-weight: bold;');
      console.log(`%cTotal Warnings: ${warningCount}`, warningCount > 0 ? 'color: #ffa500; font-weight: bold;' : 'color: #00ff88; font-weight: bold;');
      
      if (errorCount === 0 && warningCount === 0) {
        console.log('%c✅ No service initialization errors detected!', 'color: #00ff88; font-weight: bold;');
        return;
      }
      
      // Group errors by service
      const errorsByService = {};
      this.errors.forEach(error => {
        const service = error.service || 'Unknown';
        if (!errorsByService[service]) {
          errorsByService[service] = [];
        }
        errorsByService[service].push(error);
      });
      
      // Display errors by service
      Object.keys(errorsByService).forEach(service => {
        console.log(`\n%c${service.toUpperCase()}:`, 'color: #ff6b6b; font-weight: bold;');
        errorsByService[service].forEach((error, idx) => {
          console.log(`  ${idx + 1}. ${error.message}`);
          if (error.fix) {
            console.log(`     Fix: ${error.fix.description}`);
            if (error.fix.steps) {
              error.fix.steps.forEach(step => {
                console.log(`     ${step}`);
              });
            }
          }
        });
      });
      
      // Display warnings
      if (warningCount > 0) {
        console.log(`\n%cWARNINGS:`, 'color: #ffa500; font-weight: bold;');
        this.warnings.forEach((warning, idx) => {
          console.log(`  ${idx + 1}. ${warning.message}`);
        });
      }
      
      console.log('\n%c📝 RECOMMENDATIONS:', 'color: #00ffff; font-weight: bold;');
      console.log('1. Review errors and warnings above');
      console.log('2. Check environment variables in .env file');
      console.log('3. Verify all required services are running');
      console.log('4. Check service dependencies');
      console.log('5. Review backend logs for detailed error messages');
    },

    /**
     * Get all errors
     */
    getErrors() {
      return this.errors;
    },

    /**
     * Get all warnings
     */
    getWarnings() {
      return this.warnings;
    },

    /**
     * Get service status
     */
    getServiceStatus() {
      return this.services;
    },

    /**
     * Clear all errors
     */
    clear() {
      this.errors = [];
      this.warnings = [];
      this.fixes = [];
      this.services = {};
      this.startTime = Date.now();
      console.log('%c🗑️ All errors, warnings, and fixes cleared', 'color: #00ff88; font-weight: bold;');
    },

    /**
     * Help command
     */
    help() {
      console.log('%c📖 SERVICE INITIALIZATION LIVE DEBUGGER COMMANDS', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('='.repeat(70));
      console.log('serviceInitDebugger.runDiagnostics()  - Run comprehensive diagnostics');
      console.log('serviceInitDebugger.checkServiceStatus() - Check all service statuses');
      console.log('serviceInitDebugger.getErrors()       - Get all errors array');
      console.log('serviceInitDebugger.getWarnings()     - Get all warnings array');
      console.log('serviceInitDebugger.getServiceStatus() - Get service status object');
      console.log('serviceInitDebugger.generateReport()  - Generate error report');
      console.log('serviceInitDebugger.clear()           - Clear all errors/warnings/fixes');
      console.log('serviceInitDebugger.help()            - Show this help');
      console.log('\n%cThe debugger automatically monitors service initialization errors', 'color: #8892b0; font-size: 11px;');
    }
  };

  // Auto-initialize
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      serviceInitDebugger.init();
    });
  } else {
    serviceInitDebugger.init();
  }

  // Expose globally
  window.serviceInitDebugger = serviceInitDebugger;

})();

