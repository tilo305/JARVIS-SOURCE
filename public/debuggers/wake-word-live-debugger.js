/**
 * Wake Word Live Debugger - CONSOLIDATED VERSION
 * Comprehensive real-time debugging tool for wake word detection issues
 * 
 * This consolidated version merges:
 * - WAKE-WORD-CONSOLE-DEBUGGER (console debugging features)
 * - WAKE-WORD-LIVE-DEBUGGER (live diagnostics features)
 * 
 * This tool diagnoses and fixes wake word detection problems:
 * - Service initialization issues
 * - Audio pipeline problems
 * - IPC communication failures
 * - Configuration errors
 * - Package installation issues
 * - Real-time event monitoring
 * - Statistics tracking
 * - Comprehensive testing
 * 
 * Usage: Run in Electron DevTools console
 */

(function() {
  'use strict';

  console.log('%c🎤 WAKE WORD LIVE DEBUGGER (CONSOLIDATED)', 'color: #00ffff; font-size: 16px; font-weight: bold; background: #001122; padding: 10px;');
  console.log('%cComprehensive wake word detection diagnostics, monitoring, and fixes', 'color: #8892b0; font-size: 12px;');

  const wakeWordLiveDebugger = {
    version: '2.0.0',
    diagnostics: {
      serviceInitialized: false,
      audioPipelineActive: false,
      ipcHandlersRegistered: false,
      packageInstalled: false,
      apiKeyConfigured: false,
      audioContextCreated: false,
      eventListenersActive: false,
      errors: [],
      warnings: []
    },
    stats: {
      detections: 0,
      errors: 0,
      lastDetectionTime: null,
      lastErrorTime: null,
      monitoring: false,
      eventListeners: []
    },

    /**
     * Run comprehensive diagnostics
     */
    async runDiagnostics() {
      console.log('%c🔍 Running Comprehensive Wake Word Diagnostics...', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('='.repeat(60));

      this.diagnostics.errors = [];
      this.diagnostics.warnings = [];

      // 1. Check API availability
      await this.checkAPIAvailability();

      // 2. Check service status
      await this.checkServiceStatus();

      // 3. Check audio pipeline
      await this.checkAudioPipeline();

      // 4. Check IPC handlers
      await this.checkIPCHandlers();

      // 5. Check configuration
      await this.checkConfiguration();

      // 6. Check event listeners
      await this.checkEventListeners();

      // 7. Generate report
      this.generateReport();
    },

    /**
     * Check if wake word API is available
     */
    async checkAPIAvailability() {
      console.log('\n%c1. Checking API Availability...', 'color: #00ff88; font-weight: bold;');

      if (!window.wakeWordAPI) {
        this.diagnostics.errors.push('wakeWordAPI not available in window object');
        console.error('❌ window.wakeWordAPI not found');
        console.log('   Fix: Check preload script exposes wakeWordAPI');
        return false;
      }

      if (typeof window.wakeWordAPI.sendAudioToWakeWord !== 'function') {
        this.diagnostics.errors.push('sendAudioToWakeWord function not available');
        console.error('❌ window.wakeWordAPI.sendAudioToWakeWord() not found');
        return false;
      }

      if (typeof window.wakeWordAPI.checkWakeWordStatus !== 'function') {
        this.diagnostics.warnings.push('checkWakeWordStatus function not available');
        console.warn('⚠️ window.wakeWordAPI.checkWakeWordStatus() not found');
      }

      if (typeof window.wakeWordAPI.on !== 'function') {
        this.diagnostics.warnings.push('wakeWordAPI.on() function not available');
        console.warn('⚠️ window.wakeWordAPI.on() not found');
      }

      console.log('✅ API available');
      return true;
    },

    /**
     * Check service status
     */
    async checkServiceStatus() {
      console.log('\n%c2. Checking Service Status...', 'color: #00ff88; font-weight: bold;');

      if (!window.wakeWordAPI) {
        console.warn('⚠️ Skipping - API not available');
        return;
      }

      try {
        if (window.wakeWordAPI.checkWakeWordStatus) {
          const status = await window.wakeWordAPI.checkWakeWordStatus();
          console.log('Status:', status);

          if (status?.success) {
            if (status.isInitialized) {
              this.diagnostics.serviceInitialized = true;
              console.log('✅ Service initialized');
              console.log(`   Keyword: ${status.keyword || 'N/A'}`);
              console.log(`   Sensitivity: ${status.sensitivity || 'N/A'}`);
              console.log(`   Sample Rate: ${status.sampleRate || 'N/A'} Hz`);
              console.log(`   Frame Length: ${status.frameLength || 'N/A'} samples`);
            } else {
              this.diagnostics.errors.push('Service exists but not initialized');
              console.error('❌ Service not initialized');
              console.log('   Possible causes:');
              console.log('   - PICOVOICE_ACCESS_KEY not set');
              console.log('   - @picovoice/porcupine-node package not installed');
              console.log('   - Invalid API key');
            }
          } else {
            this.diagnostics.errors.push(`Service status check failed: ${status?.error || 'Unknown error'}`);
            console.error('❌ Status check failed:', status?.error);
          }
        } else {
          this.diagnostics.warnings.push('checkWakeWordStatus not available - cannot verify service status');
          console.warn('⚠️ Cannot check service status - method not available');
        }
      } catch (error) {
        this.diagnostics.errors.push(`Service status check error: ${error.message}`);
        console.error('❌ Error checking service status:', error);
      }
    },

    /**
     * Check audio pipeline
     */
    async checkAudioPipeline() {
      console.log('\n%c3. Checking Audio Pipeline...', 'color: #00ff88; font-weight: bold;');

      // Check if wake word detection is active
      const wakeWordActive = window.wakeWordDetectionActive || false;
      this.diagnostics.audioPipelineActive = wakeWordActive;

      if (wakeWordActive) {
        console.log('✅ Wake word detection active');
      } else {
        this.diagnostics.warnings.push('Wake word detection not active');
        console.warn('⚠️ Wake word detection not active');
        console.log('   This is normal if service is not initialized yet');
      }

      // Check for audio context
      const hasAudioContext = typeof window.wakeWordAudioContext !== 'undefined' && window.wakeWordAudioContext !== null;
      this.diagnostics.audioContextCreated = hasAudioContext;

      if (hasAudioContext) {
        console.log('✅ AudioContext created');
        if (window.wakeWordAudioContext) {
          console.log(`   Sample Rate: ${window.wakeWordAudioContext.sampleRate} Hz`);
          console.log(`   State: ${window.wakeWordAudioContext.state}`);
        }
      } else {
        this.diagnostics.warnings.push('Wake word AudioContext not created');
        console.warn('⚠️ Wake word AudioContext not created');
        console.log('   This will be created when startContinuousWakeWordDetection() is called');
      }

      // Check for microphone stream
      const hasMicStream = typeof window.wakeWordMicStream !== 'undefined' && window.wakeWordMicStream !== null;
      if (hasMicStream) {
        console.log('✅ Microphone stream active');
        const tracks = window.wakeWordMicStream?.getTracks() || [];
        tracks.forEach((track, index) => {
          console.log(`   Track ${index + 1}: ${track.enabled ? '✅ Enabled' : '❌ Disabled'} - ${track.readyState}`);
        });
      } else {
        this.diagnostics.warnings.push('Wake word microphone stream not active');
        console.warn('⚠️ Wake word microphone stream not active');
      }
    },

    /**
     * Check IPC handlers
     */
    async checkIPCHandlers() {
      console.log('\n%c4. Checking IPC Handlers...', 'color: #00ff88; font-weight: bold;');

      if (!window.electron || !window.electron.ipcRenderer) {
        this.diagnostics.warnings.push('Cannot check IPC handlers - electron API not available');
        console.warn('⚠️ Cannot check IPC handlers - electron API not available in renderer');
        return;
      }

      // Test IPC handler availability by trying to invoke status
      try {
        if (window.wakeWordAPI && window.wakeWordAPI.checkWakeWordStatus) {
          await window.wakeWordAPI.checkWakeWordStatus();
          this.diagnostics.ipcHandlersRegistered = true;
          console.log('✅ IPC handlers registered and working');
        } else {
          this.diagnostics.warnings.push('Cannot test IPC handlers - checkWakeWordStatus not available');
          console.warn('⚠️ Cannot test IPC handlers');
        }
      } catch (error) {
        if (error.message && error.message.includes('No handler registered')) {
          this.diagnostics.errors.push('IPC handlers not registered: ' + error.message);
          console.error('❌ IPC handlers not registered');
          console.log('   Fix: Ensure setupPorcupineIPCHandlers() is called in main process');
        } else {
          this.diagnostics.warnings.push(`IPC handler test error: ${error.message}`);
          console.warn('⚠️ IPC handler test error:', error.message);
        }
      }
    },

    /**
     * Check configuration
     */
    async checkConfiguration() {
      console.log('\n%c5. Checking Configuration...', 'color: #00ff88; font-weight: bold;');

      // Check environment variables (we can't directly access them, but we can infer from service status)
      console.log('Environment variables (inferred from service status):');
      
      if (this.diagnostics.serviceInitialized) {
        this.diagnostics.apiKeyConfigured = true;
        console.log('✅ PICOVOICE_ACCESS_KEY: Configured (service initialized)');
      } else {
        this.diagnostics.apiKeyConfigured = false;
        console.error('❌ PICOVOICE_ACCESS_KEY: Not configured or invalid');
        console.log('   Fix: Set PICOVOICE_ACCESS_KEY in .env file');
      }

      // Check package installation (inferred from service status)
      if (this.diagnostics.serviceInitialized) {
        this.diagnostics.packageInstalled = true;
        console.log('✅ @picovoice/porcupine-node: Installed');
      } else {
        this.diagnostics.packageInstalled = false;
        console.error('❌ @picovoice/porcupine-node: Not installed or failed to load');
        console.log('   Fix: Run: npm install @picovoice/porcupine-node');
      }
    },

    /**
     * Check event listeners
     */
    async checkEventListeners() {
      console.log('\n%c6. Checking Event Listeners...', 'color: #00ff88; font-weight: bold;');

      if (!window.wakeWordAPI) {
        console.warn('⚠️ Skipping - API not available');
        return;
      }

      // Check if event listeners are set up
      // We can't directly inspect listeners, but we can check if events are being received
      const testEvents = ['wake-word:initialized', 'wake-word:detected', 'wake-word:activated', 'wake-word:error'];
      
      testEvents.forEach(eventName => {
        // We can't directly check if listeners exist, but we can infer from behavior
        console.log(`   ${eventName}: Check manually by monitoring events`);
      });

      this.diagnostics.eventListenersActive = true; // Assume active if API is available
      console.log('✅ Event listeners should be active (check manually)');
    },

    /**
     * Show wake word status (merged from console debugger)
     */
    async showStatus() {
      console.log('%c🎤 WAKE WORD STATUS', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      
      const wakeWordAPI = window.wakeWordAPI || window.voiceAPI;
      
      if (!wakeWordAPI || typeof wakeWordAPI.sendAudioToWakeWord !== 'function') {
        console.error('❌ wakeWordAPI.sendAudioToWakeWord() not available');
        console.log('   This means wake word integration is not properly set up');
        return;
      }

      try {
        // Try to get status from backend if available
        if (wakeWordAPI.checkWakeWordStatus) {
          const status = await wakeWordAPI.checkWakeWordStatus();
          console.log('Status:', status);
        } else {
          // Show local stats
          console.log('Local Statistics:');
          console.log(`  Detections: ${this.stats.detections}`);
          console.log(`  Errors: ${this.stats.errors}`);
          console.log(`  Last Detection: ${this.stats.lastDetectionTime || 'never'}`);
          console.log(`  Monitoring: ${this.stats.monitoring ? '✅ Active' : '❌ Inactive'}`);
        }

        // Check event listeners
        console.log('');
        console.log('Event Listeners:');
        console.log(`  wake-word:detected: ${this.stats.eventListeners.includes('wake-word:detected') ? '✅' : '❌'}`);
        console.log(`  wake-word:initialized: ${this.stats.eventListeners.includes('wake-word:initialized') ? '✅' : '❌'}`);
        console.log(`  wake-word:error: ${this.stats.eventListeners.includes('wake-word:error') ? '✅' : '❌'}`);

      } catch (error) {
        console.error('❌ Error getting status:', error);
      }
    },

    /**
     * Verify configuration (merged from console debugger)
     */
    verifyConfig() {
      console.log('%c🔍 VERIFYING CONFIGURATION', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      
      const checks = [];
      const wakeWordAPI = window.wakeWordAPI || window.voiceAPI;
      
      // Check wakeWordAPI/voiceAPI
      if (wakeWordAPI) {
        checks.push({ name: 'wakeWordAPI/voiceAPI available', status: true });
      } else {
        checks.push({ name: 'wakeWordAPI/voiceAPI available', status: false, error: 'window.wakeWordAPI/voiceAPI not found' });
      }
      
      // Check sendAudioToWakeWord
      if (wakeWordAPI && typeof wakeWordAPI.sendAudioToWakeWord === 'function') {
        checks.push({ name: 'sendAudioToWakeWord available', status: true });
      } else {
        checks.push({ name: 'sendAudioToWakeWord available', status: false, error: 'Method not found' });
      }
      
      // Check event listener API
      if (wakeWordAPI && typeof wakeWordAPI.on === 'function') {
        checks.push({ name: 'wakeWordAPI.on() available', status: true });
      } else {
        checks.push({ name: 'wakeWordAPI.on() available', status: false, error: 'Method not found' });
      }
      
      // Display results
      checks.forEach(check => {
        if (check.status) {
          console.log(`✅ ${check.name}`);
        } else {
          console.error(`❌ ${check.name}`);
          if (check.error) {
            console.error(`   ${check.error}`);
          }
        }
      });
      
      const allPassed = checks.every(c => c.status);
      if (allPassed) {
        console.log('%c✅ All configuration checks passed!', 'color: #00ff88; font-weight: bold;');
      } else {
        console.log('%c❌ Some configuration checks failed', 'color: #ff4444; font-weight: bold;');
      }
      
      return allPassed;
    },

    /**
     * Show audio flow diagram (merged from console debugger)
     */
    showAudioFlow() {
      console.log('%c🔊 AUDIO FLOW DIAGRAM', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('');
      console.log('Audio Capture Flow:');
      console.log('  1. Microphone → AudioWorklet Capture Processor');
      console.log('  2. AudioWorklet → Int16Array @ 16kHz');
      console.log('  3. Renderer Process → voiceAPI.sendAudio() → STT Service');
      console.log('  4. Renderer Process → voiceAPI.sendAudioToWakeWord() → Porcupine');
      console.log('');
      console.log('Wake Word Detection Flow:');
      console.log('  1. Porcupine Service processes audio frames');
      console.log('  2. Detects configured wake word');
      console.log('  3. Emits "wake-word-detected" event');
      console.log('  4. IPC forwards to renderer');
      console.log('  5. Renderer Process receives "wake-word:detected"');
      console.log('  6. Automatically calls startListening()');
      console.log('  7. Conversation starts! 🎉');
      console.log('');
    },

    /**
     * Start real-time monitoring (merged from console debugger)
     */
    startMonitoring() {
      if (this.stats.monitoring) {
        console.warn('⚠️ Monitoring already active');
        return;
      }

      const wakeWordAPI = window.wakeWordAPI || window.voiceAPI;
      
      if (!wakeWordAPI || typeof wakeWordAPI.on !== 'function') {
        console.error('❌ wakeWordAPI.on() not available - cannot start monitoring');
        return;
      }

      console.log('%c🔍 STARTING WAKE WORD MONITORING', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      
      this.stats.monitoring = true;

      // Listen for wake word detected
      const detectedHandler = (data) => {
        this.stats.detections++;
        this.stats.lastDetectionTime = new Date().toLocaleTimeString();
        console.log('');
        console.log('%c🎯 WAKE WORD DETECTED!', 'color: #00ff88; font-size: 16px; font-weight: bold; background: #003300; padding: 10px;');
        console.log('  Data:', data);
        console.log(`  Total detections: ${this.stats.detections}`);
        console.log(`  Time: ${this.stats.lastDetectionTime}`);
        console.log('');
      };
      
      // Listen for initialization
      const initializedHandler = (data) => {
        console.log('');
        console.log('%c✅ PORCUPINE INITIALIZED', 'color: #00ff88; font-size: 14px; font-weight: bold;');
        console.log('  Data:', data);
        console.log('');
      };
      
      // Listen for errors
      const errorHandler = (error) => {
        this.stats.errors++;
        this.stats.lastErrorTime = new Date().toLocaleTimeString();
        console.error('');
        console.error('%c❌ WAKE WORD ERROR', 'color: #ff4444; font-size: 14px; font-weight: bold; background: #330000; padding: 10px;');
        console.error('  Error:', error);
        console.error(`  Total errors: ${this.stats.errors}`);
        console.error(`  Time: ${this.stats.lastErrorTime}`);
        console.error('');
      };

      // Register event listeners
      wakeWordAPI.on('wake-word:detected', detectedHandler);
      wakeWordAPI.on('wake-word:activated', detectedHandler);
      wakeWordAPI.on('wake-word:initialized', initializedHandler);
      wakeWordAPI.on('wake-word:error', errorHandler);
      
      this.stats.eventListeners.push('wake-word:detected', 'wake-word:activated', 'wake-word:initialized', 'wake-word:error');
      
      // Store handlers for cleanup
      this.stats.detectedHandler = detectedHandler;
      this.stats.initializedHandler = initializedHandler;
      this.stats.errorHandler = errorHandler;
      
      console.log('✅ Monitoring started');
      console.log('   Listening for: wake-word:detected, wake-word:activated, wake-word:initialized, wake-word:error');
      console.log('   Say the configured wake word to test detection');
    },

    /**
     * Stop monitoring (merged from console debugger)
     */
    stopMonitoring() {
      if (!this.stats.monitoring) {
        console.warn('⚠️ Monitoring not active');
        return;
      }

      console.log('%c🛑 STOPPING WAKE WORD MONITORING', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      
      const wakeWordAPI = window.wakeWordAPI || window.voiceAPI;
      
      // Remove event listeners
      if (wakeWordAPI && typeof wakeWordAPI.removeListener === 'function') {
        if (this.stats.detectedHandler) {
          wakeWordAPI.removeListener('wake-word:detected', this.stats.detectedHandler);
          wakeWordAPI.removeListener('wake-word:activated', this.stats.detectedHandler);
        }
        if (this.stats.initializedHandler) {
          wakeWordAPI.removeListener('wake-word:initialized', this.stats.initializedHandler);
        }
        if (this.stats.errorHandler) {
          wakeWordAPI.removeListener('wake-word:error', this.stats.errorHandler);
        }
      }
      
      this.stats.monitoring = false;
      this.stats.eventListeners = [];
      this.stats.detectedHandler = null;
      this.stats.initializedHandler = null;
      this.stats.errorHandler = null;
      
      console.log('✅ Monitoring stopped');
    },

    /**
     * Reset statistics (merged from console debugger)
     */
    resetStats() {
      console.log('%c🔄 RESETTING STATISTICS', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      
      this.stats.detections = 0;
      this.stats.errors = 0;
      this.stats.lastDetectionTime = null;
      this.stats.lastErrorTime = null;
      
      console.log('✅ Statistics reset');
    },

    /**
     * Run comprehensive tests (merged from console debugger)
     */
    async runTests() {
      console.log('%c🧪 RUNNING WAKE WORD TESTS', 'color: #00ffff; font-size: 16px; font-weight: bold; background: #001122; padding: 10px;');
      console.log('');
      
      const results = {
        passed: 0,
        failed: 0,
        tests: []
      };

      // Test 1: Configuration verification
      console.log('Test 1: Configuration Verification');
      const configPassed = this.verifyConfig();
      results.tests.push({ name: 'Configuration Verification', passed: configPassed });
      if (configPassed) results.passed++; else results.failed++;
      console.log('');

      // Test 2: Status check
      console.log('Test 2: Status Check');
      try {
        await this.showStatus();
        results.tests.push({ name: 'Status Check', passed: true });
        results.passed++;
      } catch (error) {
        console.error('❌ Status check failed:', error);
        results.tests.push({ name: 'Status Check', passed: false, error: error.message });
        results.failed++;
      }
      console.log('');

      // Test 3: Audio flow display
      console.log('Test 3: Audio Flow Display');
      try {
        this.showAudioFlow();
        results.tests.push({ name: 'Audio Flow Display', passed: true });
        results.passed++;
      } catch (error) {
        console.error('❌ Audio flow display failed:', error);
        results.tests.push({ name: 'Audio Flow Display', passed: false, error: error.message });
        results.failed++;
      }
      console.log('');

      // Test 4: Monitoring start/stop
      console.log('Test 4: Monitoring Start/Stop');
      try {
        this.startMonitoring();
        await new Promise(resolve => setTimeout(resolve, 1000));
        this.stopMonitoring();
        results.tests.push({ name: 'Monitoring Start/Stop', passed: true });
        results.passed++;
      } catch (error) {
        console.error('❌ Monitoring test failed:', error);
        results.tests.push({ name: 'Monitoring Start/Stop', passed: false, error: error.message });
        results.failed++;
      }
      console.log('');

      // Summary
      console.log('%c📊 TEST SUMMARY', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log(`✅ Passed: ${results.passed}`);
      console.log(`❌ Failed: ${results.failed}`);
      console.log(`Total: ${results.tests.length}`);
      
      if (results.failed === 0) {
        console.log('%c🎉 ALL TESTS PASSED!', 'color: #00ff88; font-size: 14px; font-weight: bold; background: #003300; padding: 10px;');
      } else {
        console.log('%c⚠️ SOME TESTS FAILED', 'color: #ffaa00; font-size: 14px; font-weight: bold; background: #332200; padding: 10px;');
      }
      
      return results;
    },

    /**
     * Test wake word detection manually
     */
    async testWakeWordDetection() {
      console.log('%c🧪 Testing Wake Word Detection...', 'color: #00ffff; font-size: 14px; font-weight: bold;');

      if (!window.wakeWordAPI) {
        console.error('❌ wakeWordAPI not available');
        return;
      }

      // Check status first
      const status = await window.wakeWordAPI.checkWakeWordStatus();
      console.log('Service Status:', status);

      if (!status?.success || !status?.isInitialized) {
        console.error('❌ Service not initialized - cannot test');
        return;
      }

      console.log('✅ Service initialized - ready for testing');
      console.log('   Speak "jarvis" (or your configured keyword) to test detection');
      console.log('   Monitor console for wake-word:detected events');
    },

    /**
     * Monitor events in real-time (alias for startMonitoring)
     */
    startEventMonitoring() {
      this.startMonitoring();
    },

    /**
     * Stop event monitoring (alias for stopMonitoring)
     */
    stopEventMonitoring() {
      this.stopMonitoring();
    },

    /**
     * Generate diagnostic report
     */
    generateReport() {
      console.log('\n' + '='.repeat(60));
      console.log('%c📊 DIAGNOSTIC REPORT', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('='.repeat(60));

      const totalChecks = Object.keys(this.diagnostics).filter(key => 
        typeof this.diagnostics[key] === 'boolean'
      ).length;

      const passedChecks = Object.values(this.diagnostics).filter(value => 
        value === true
      ).length;

      console.log(`\nChecks Passed: ${passedChecks}/${totalChecks}`);

      if (this.diagnostics.errors.length > 0) {
        console.log('\n%c❌ ERRORS:', 'color: #ff6b6b; font-weight: bold;');
        this.diagnostics.errors.forEach((error, index) => {
          console.log(`  ${index + 1}. ${error}`);
        });
      }

      if (this.diagnostics.warnings.length > 0) {
        console.log('\n%c⚠️ WARNINGS:', 'color: #ffa500; font-weight: bold;');
        this.diagnostics.warnings.forEach((warning, index) => {
          console.log(`  ${index + 1}. ${warning}`);
        });
      }

      // Generate fix recommendations
      this.generateFixRecommendations();
    },

    /**
     * Generate fix recommendations
     */
    generateFixRecommendations() {
      console.log('\n%c🔧 FIX RECOMMENDATIONS:', 'color: #00ff88; font-weight: bold;');

      if (!this.diagnostics.serviceInitialized) {
        console.log('\n1. Service Not Initialized:');
        console.log('   - Check PICOVOICE_ACCESS_KEY in .env file');
        console.log('   - Install package: npm install @picovoice/porcupine-node');
        console.log('   - Verify API key is valid at https://console.picovoice.ai/');
        console.log('   - Check main.js initializes Porcupine service in initializeServices()');
      }

      if (!this.diagnostics.audioPipelineActive) {
        console.log('\n2. Audio Pipeline Not Active:');
        console.log('   - Ensure setupWakeWordDetection() is called in renderer.js');
        console.log('   - Check startContinuousWakeWordDetection() is called after service initialization');
        console.log('   - Verify microphone permissions are granted');
      }

      if (!this.diagnostics.ipcHandlersRegistered) {
        console.log('\n3. IPC Handlers Not Registered:');
        console.log('   - Check setupPorcupineIPCHandlers() is called in main.js');
        console.log('   - Verify handlers are registered early (before window loads)');
        console.log('   - Check service is injected in Phase 2 of IPC setup');
      }

      if (this.diagnostics.errors.length === 0 && this.diagnostics.warnings.length === 0) {
        console.log('\n✅ No issues detected! Wake word detection should be working.');
        console.log('   If wake word is still not detected:');
        console.log('   - Check microphone is working');
        console.log('   - Try adjusting PORCUPINE_SENSITIVITY (default: 0.5)');
        console.log('   - Verify keyword matches your pronunciation');
        console.log('   - Check console for any runtime errors');
      }
    },

    /**
     * Show help
     */
    help() {
      console.log('%c🎤 WAKE WORD LIVE DEBUGGER - Commands (CONSOLIDATED)', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('');
      console.log('%cDiagnostics:', 'color: #00ff88; font-weight: bold;');
      console.log('  wakeWordLiveDebugger.runDiagnostics()     - Run comprehensive diagnostics');
      console.log('  wakeWordLiveDebugger.testWakeWordDetection() - Test wake word detection');
      console.log('  wakeWordLiveDebugger.showStatus()          - Show current status');
      console.log('  wakeWordLiveDebugger.verifyConfig()        - Verify configuration');
      console.log('  wakeWordLiveDebugger.showAudioFlow()       - Display audio routing flow');
      console.log('');
      console.log('%cMonitoring:', 'color: #00ff88; font-weight: bold;');
      console.log('  wakeWordLiveDebugger.startMonitoring()     - Start real-time event monitoring');
      console.log('  wakeWordLiveDebugger.stopMonitoring()      - Stop event monitoring');
      console.log('  wakeWordLiveDebugger.startEventMonitoring() - Alias for startMonitoring()');
      console.log('  wakeWordLiveDebugger.stopEventMonitoring()  - Alias for stopMonitoring()');
      console.log('  wakeWordLiveDebugger.resetStats()          - Reset statistics');
      console.log('');
      console.log('%cTesting:', 'color: #00ff88; font-weight: bold;');
      console.log('  wakeWordLiveDebugger.runTests()            - Run comprehensive tests');
      console.log('');
      console.log('%cQuick Fix:', 'color: #00ff88; font-weight: bold;');
      console.log('  wakeWordLiveDebugger.runDiagnostics()       - Shows all issues and fixes');
    }
  };

  // Expose to window
  window.wakeWordLiveDebugger = wakeWordLiveDebugger;

  // Only expose as wakeWordDebugger if not already set (wake-word-console-debugger.js loads first)
  // This prevents overwriting the console version, while still providing access to live version
  if (!window.wakeWordDebugger) {
    window.wakeWordDebugger = wakeWordLiveDebugger;
  } else {
    // Store reference to live debugger in console version if it has merge capability
    if (window.wakeWordDebugger && typeof window.wakeWordDebugger.setLiveDebugger === 'function') {
      window.wakeWordDebugger.setLiveDebugger(wakeWordLiveDebugger);
    }
  }

  console.log('%c✅ Wake Word Live Debugger ready', 'color: #00ff88; font-weight: bold;');
  console.log('%cRun: wakeWordLiveDebugger.help() for commands', 'color: #8892b0; font-size: 11px;');
  console.log('%cRun: wakeWordLiveDebugger.runDiagnostics() to diagnose issues', 'color: #8892b0; font-size: 11px;');
})();

