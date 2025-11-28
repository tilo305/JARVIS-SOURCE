/**
 * VAD Live Debugger
 * Comprehensive real-time Voice Activity Detection monitoring and debugging
 * 
 * Based on: @VAD tEsTs.md
 * 
 * Features:
 * - Real-time RMS monitoring and visualization
 * - Speech/silence state tracking
 * - Threshold and duration configuration testing
 * - Performance metrics
 * - Event logging and analysis
 * - Auto-fix suggestions
 * 
 * Usage: Automatically loaded, or run in browser console
 */

(function() {
  'use strict';

  console.log('%c🎙️ VAD LIVE DEBUGGER', 'color: #00ffff; font-size: 16px; font-weight: bold; background: #001122; padding: 10px;');
  console.log('%cComprehensive real-time VAD monitoring and diagnostics', 'color: #8892b0; font-size: 12px;');

  const vadLiveDebugger = {
    audioWorkletNode: null,
    audioContext: null,
    monitoring: false,
    stats: {
      speechEvents: 0,
      silenceEvents: 0,
      totalRMS: 0,
      rmsSamples: 0,
      avgRMS: 0,
      minRMS: Infinity,
      maxRMS: 0,
      speechDuration: 0,
      silenceDuration: 0,
      lastSpeechTime: null,
      lastSilenceTime: null
    },
    rmsHistory: [],
    maxHistoryLength: 100,
    eventLog: [],
    maxEventLogLength: 50,
    diagnostics: {
      vadEnabled: null,
      threshold: null,
      silenceDuration: null,
      minSpeechDuration: null,
      audioContextState: null,
      workletNodeState: null,
      issues: []
    },

    /**
     * Initialize debugger
     */
    initialize(node, context) {
      this.audioWorkletNode = node;
      this.audioContext = context;
      console.log('%c✅ VAD Live Debugger initialized', 'color: #00ff88; font-weight: bold;');
      
      // Setup message listener
      if (node && node.port) {
        node.port.onmessage = (event) => {
          this.handleWorkletMessage(event.data);
        };
      }
    },

    /**
     * Show help
     */
    help() {
      console.log('%c🎙️ VAD LIVE DEBUGGER - Available Commands', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('');
      console.log('%cMonitoring:', 'color: #00ff88; font-weight: bold;');
      console.log('  vadLiveDebugger.startMonitoring()  - Start real-time RMS monitoring');
      console.log('  vadLiveDebugger.stopMonitoring()   - Stop monitoring');
      console.log('  vadLiveDebugger.showStats()        - Show statistics');
      console.log('');
      console.log('%cDiagnostics:', 'color: #00ff88; font-weight: bold;');
      console.log('  vadLiveDebugger.runDiagnostics()    - Run comprehensive diagnostics');
      console.log('  vadLiveDebugger.checkConfiguration() - Check VAD configuration');
      console.log('  vadLiveDebugger.testTiming()        - Test timing coordination');
      console.log('');
      console.log('%cConfiguration:', 'color: #00ff88; font-weight: bold;');
      console.log('  vadLiveDebugger.setThreshold(0.01)     - Set RMS threshold');
      console.log('  vadLiveDebugger.setSilenceDuration(3000) - Set silence duration (ms)');
      console.log('  vadLiveDebugger.enable()                - Enable VAD');
      console.log('  vadLiveDebugger.disable()                - Disable VAD');
      console.log('');
      console.log('%cAnalysis:', 'color: #00ff88; font-weight: bold;');
      console.log('  vadLiveDebugger.showRMSHistory()    - Show RMS history graph');
      console.log('  vadLiveDebugger.analyze()            - Analyze VAD performance');
      console.log('  vadLiveDebugger.showEventLog()       - Show event log');
      console.log('  vadLiveDebugger.exportReport()       - Export diagnostic report');
    },

    /**
     * Start real-time monitoring
     */
    startMonitoring() {
      if (!this.audioWorkletNode) {
        console.error('❌ AudioWorklet node not initialized. Call vadLiveDebugger.initialize(node, context) first.');
        return;
      }

      if (this.monitoring) {
        console.warn('⚠️ Monitoring already active');
        return;
      }

      console.log('%c🔍 STARTING VAD MONITORING', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      
      this.monitoring = true;
      this.stats = {
        speechEvents: 0,
        silenceEvents: 0,
        totalRMS: 0,
        rmsSamples: 0,
        avgRMS: 0,
        minRMS: Infinity,
        maxRMS: 0,
        speechDuration: 0,
        silenceDuration: 0,
        lastSpeechTime: null,
        lastSilenceTime: null
      };
      this.rmsHistory = [];
      this.eventLog = [];

      // Enable debug mode in AudioWorklet
      if (this.audioWorkletNode.port) {
        this.audioWorkletNode.port.postMessage({ 
          type: 'enable-debug',
          interval: 100 // Send debug data every 100ms
        });
      }

      console.log('✅ VAD monitoring started');
      console.log('   RMS values will be logged every 100ms');
    },

    /**
     * Stop monitoring
     */
    stopMonitoring() {
      if (!this.monitoring) {
        console.warn('⚠️ Monitoring not active');
        return;
      }

      console.log('%c🛑 STOPPING VAD MONITORING', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      
      if (this.audioWorkletNode && this.audioWorkletNode.port) {
        this.audioWorkletNode.port.postMessage({ type: 'disable-debug' });
      }

      this.monitoring = false;
      console.log('✅ VAD monitoring stopped');
    },

    /**
     * Handle messages from AudioWorklet
     */
    handleWorkletMessage(data) {
      if (!this.monitoring && data.type !== 'vad-debug') {
        return;
      }

      switch (data.type) {
        case 'vad-debug':
          this.handleDebugData(data);
          break;
        case 'speech-started':
          this.handleSpeechStarted(data);
          break;
        case 'speech-ended':
          this.handleSpeechEnded(data);
          break;
        default:
          // Log other events
          this.logEvent(data.type, data);
      }
    },

    /**
     * Handle debug data
     */
    handleDebugData(data) {
      if (!this.monitoring) return;

      const rms = data.rms || 0;
      const isSpeech = data.isSpeech || false;
      
      // Update statistics
      this.stats.totalRMS += rms;
      this.stats.rmsSamples++;
      this.stats.avgRMS = this.stats.totalRMS / this.stats.rmsSamples;
      this.stats.minRMS = Math.min(this.stats.minRMS, rms);
      this.stats.maxRMS = Math.max(this.stats.maxRMS, rms);

      // Add to history
      this.rmsHistory.push({
        rms: rms,
        isSpeech: isSpeech,
        timestamp: data.timestamp || Date.now(),
        threshold: data.threshold || 0.01
      });

      // Keep history limited
      if (this.rmsHistory.length > this.maxHistoryLength) {
        this.rmsHistory.shift();
      }

      // Log RMS values with color coding
      const color = isSpeech ? '#00ff88' : '#ff4444';
      const status = isSpeech ? '🗣️ SPEECH' : '🤫 SILENCE';
      const threshold = data.threshold || 0.01;
      console.log(`%c[VAD] ${status} - RMS: ${rms.toFixed(4)} (threshold: ${threshold})`, `color: ${color}; font-weight: bold;`);
    },

    /**
     * Handle speech started event
     */
    handleSpeechStarted(data) {
      this.stats.speechEvents++;
      this.stats.lastSpeechTime = Date.now();
      this.logEvent('speech-started', data);
      console.log('%c🗣️ SPEECH STARTED', 'color: #00ff88; font-weight: bold;');
    },

    /**
     * Handle speech ended event
     */
    handleSpeechEnded(data) {
      this.stats.silenceEvents++;
      this.stats.lastSilenceTime = Date.now();
      
      if (this.stats.lastSpeechTime) {
        const duration = Date.now() - this.stats.lastSpeechTime;
        this.stats.speechDuration += duration;
      }
      
      this.logEvent('speech-ended', {
        ...data,
        silenceDuration: data.silenceDuration || 0
      });
      
      console.log(`%c🤫 SPEECH ENDED - Silence: ${(data.silenceDuration || 0).toFixed(0)}ms`, 'color: #ff4444; font-weight: bold;');
    },

    /**
     * Log event
     */
    logEvent(type, data) {
      this.eventLog.push({
        type,
        data,
        timestamp: Date.now()
      });

      if (this.eventLog.length > this.maxEventLogLength) {
        this.eventLog.shift();
      }
    },

    /**
     * Run comprehensive diagnostics
     */
    async runDiagnostics() {
      console.log('%c🔍 RUNNING VAD DIAGNOSTICS', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('======================================================================');

      this.diagnostics.issues = [];

      // Test 1: AudioWorklet Node
      await this.checkAudioWorkletNode();

      // Test 2: Audio Context
      await this.checkAudioContext();

      // Test 3: Configuration
      await this.checkConfiguration();

      // Test 4: IPC Handlers
      await this.checkIPCHandlers();

      // Test 5: Timing Coordination
      await this.testTiming();

      // Generate report
      this.generateDiagnosticReport();
    },

    /**
     * Check AudioWorklet node
     */
    async checkAudioWorkletNode() {
      console.log('\n%cTest 1: AudioWorklet Node', 'color: #00ff88; font-weight: bold;');

      if (!this.audioWorkletNode) {
        this.diagnostics.issues.push({
          severity: 'critical',
          message: 'AudioWorklet node not initialized',
          fix: 'Call vadLiveDebugger.initialize(node, context) first'
        });
        console.error('❌ AudioWorklet node not initialized');
        return;
      }

      this.diagnostics.workletNodeState = {
        exists: true,
        port: !!this.audioWorkletNode.port,
        context: !!this.audioWorkletNode.context
      };

      console.log('✅ AudioWorklet node exists');
      console.log(`   Port available: ${this.diagnostics.workletNodeState.port}`);
      console.log(`   Context available: ${this.diagnostics.workletNodeState.context}`);
    },

    /**
     * Check Audio Context
     */
    async checkAudioContext() {
      console.log('\n%cTest 2: Audio Context', 'color: #00ff88; font-weight: bold;');

      if (!this.audioContext) {
        this.diagnostics.issues.push({
          severity: 'critical',
          message: 'AudioContext not initialized',
          fix: 'Call vadLiveDebugger.initialize(node, context) first'
        });
        console.error('❌ AudioContext not initialized');
        return;
      }

      const state = this.audioContext.state;
      this.diagnostics.audioContextState = state;

      if (state === 'running') {
        console.log('✅ AudioContext is running');
      } else {
        this.diagnostics.issues.push({
          severity: 'warning',
          message: `AudioContext state is ${state}`,
          fix: state === 'suspended' ? 'Call audioContext.resume()' : 'Check audio context initialization'
        });
        console.warn(`⚠️ AudioContext state: ${state}`);
      }

      console.log(`   State: ${state}`);
      console.log(`   Sample Rate: ${this.audioContext.sampleRate} Hz`);
    },

    /**
     * Check VAD configuration
     */
    async checkConfiguration() {
      console.log('\n%cTest 3: VAD Configuration', 'color: #00ff88; font-weight: bold;');

      try {
        if (window.vadAPI && window.vadAPI.getStatus) {
          const status = await window.vadAPI.getStatus();
          
          if (status && status.success && status.status) {
            this.diagnostics.vadEnabled = status.status.enabled;
            this.diagnostics.threshold = status.status.threshold;
            this.diagnostics.silenceDuration = status.status.silenceDuration;

            console.log('✅ VAD configuration retrieved');
            console.log(`   Enabled: ${this.diagnostics.vadEnabled}`);
            console.log(`   Threshold: ${this.diagnostics.threshold}`);
            console.log(`   Silence Duration: ${this.diagnostics.silenceDuration}ms`);

            // Validate configuration
            if (this.diagnostics.silenceDuration < 3000) {
              this.diagnostics.issues.push({
                severity: 'warning',
                message: `Silence duration (${this.diagnostics.silenceDuration}ms) is less than recommended 3000ms`,
                fix: 'Increase silence duration to 3000ms or more for natural pauses'
              });
              console.warn(`⚠️ Silence duration is ${this.diagnostics.silenceDuration}ms (recommended: >= 3000ms)`);
            }

            if (this.diagnostics.threshold < 0.005 || this.diagnostics.threshold > 0.1) {
              this.diagnostics.issues.push({
                severity: 'warning',
                message: `Threshold (${this.diagnostics.threshold}) is outside recommended range (0.005-0.1)`,
                fix: 'Adjust threshold to 0.01 for optimal detection'
              });
              console.warn(`⚠️ Threshold is ${this.diagnostics.threshold} (recommended: 0.01)`);
            }
          } else {
            throw new Error('Invalid status response');
          }
        } else {
          throw new Error('VAD API not available');
        }
      } catch (error) {
        this.diagnostics.issues.push({
          severity: 'warning',
          message: `Could not retrieve VAD configuration: ${error.message}`,
          fix: 'Check if VAD IPC handlers are registered'
        });
        console.warn(`⚠️ Could not retrieve configuration: ${error.message}`);
      }
    },

    /**
     * Check IPC handlers
     */
    async checkIPCHandlers() {
      console.log('\n%cTest 4: IPC Handlers', 'color: #00ff88; font-weight: bold;');

      const handlers = [
        'vad:enable',
        'vad:disable',
        'vad:get-status',
        'vad:set-threshold',
        'vad:set-silence-duration'
      ];

      let allWorking = true;
      for (const handler of handlers) {
        try {
          // Test by checking if API method exists
          const handlerName = handler.replace('vad:', '').replace('-', '');
          if (window.vadAPI && typeof window.vadAPI[handlerName] === 'function') {
            console.log(`✅ ${handler} - Handler available`);
          } else {
            console.warn(`⚠️ ${handler} - Handler not available`);
            allWorking = false;
          }
        } catch (error) {
          console.error(`❌ ${handler} - Error: ${error.message}`);
          allWorking = false;
        }
      }

      if (!allWorking) {
        this.diagnostics.issues.push({
          severity: 'warning',
          message: 'Some VAD IPC handlers are not available',
          fix: 'Check IPC handler registration in main.js'
        });
      }
    },

    /**
     * Test timing coordination
     */
    async testTiming() {
      console.log('\n%cTest 5: Timing Coordination', 'color: #00ff88; font-weight: bold;');

      const frontendVAD = this.diagnostics.silenceDuration || 3000;
      const backendAPI = 5000; // Backend API timeout (from Voice Bridge)

      console.log(`   Frontend VAD: ${frontendVAD}ms`);
      console.log(`   Backend API:  ${backendAPI}ms`);
      console.log(`   Difference:   ${frontendVAD - backendAPI}ms`);

      if (frontendVAD > backendAPI) {
        console.log('✅ CORRECT CONFIGURATION!');
        console.log('   Frontend VAD > Backend API');
        console.log('   Backend will finalize before frontend cuts off');
      } else if (frontendVAD === backendAPI) {
        this.diagnostics.issues.push({
          severity: 'warning',
          message: 'Frontend VAD and Backend API timeouts are equal - race condition possible',
          fix: 'Increase frontend VAD timeout to be 1-2 seconds longer than backend API'
        });
        console.warn('⚠️ WARNING: Timeouts are EQUAL - race condition possible!');
      } else {
        this.diagnostics.issues.push({
          severity: 'critical',
          message: 'Frontend VAD < Backend API - frontend will cut off before backend finalizes',
          fix: `Increase frontend VAD timeout to ${backendAPI + 1000}ms or more`
        });
        console.error('❌ WRONG CONFIGURATION!');
        console.error('   Frontend will cut off BEFORE backend finalizes!');
      }
    },

    /**
     * Generate diagnostic report
     */
    generateDiagnosticReport() {
      console.log('\n======================================================================');
      console.log('%c📊 DIAGNOSTIC REPORT', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('======================================================================');

      const criticalIssues = this.diagnostics.issues.filter(i => i.severity === 'critical');
      const warnings = this.diagnostics.issues.filter(i => i.severity === 'warning');

      console.log(`\n✅ Tests Passed: ${5 - this.diagnostics.issues.length}`);
      console.log(`❌ Critical Issues: ${criticalIssues.length}`);
      console.log(`⚠️ Warnings: ${warnings.length}`);

      if (this.diagnostics.issues.length > 0) {
        console.log('\n%cISSUES FOUND:', 'color: #ff6b6b; font-weight: bold;');
        this.diagnostics.issues.forEach((issue, index) => {
          const color = issue.severity === 'critical' ? '#ff6b6b' : '#ffaa00';
          console.log(`\n${index + 1}. %c[${issue.severity.toUpperCase()}] ${issue.message}`, `color: ${color}; font-weight: bold;`);
          console.log(`   Fix: ${issue.fix}`);
        });
      } else {
        console.log('\n%c✅ ALL DIAGNOSTICS PASSED!', 'color: #00ff88; font-size: 16px; font-weight: bold;');
      }

      console.log('\n======================================================================');
    },

    /**
     * Show statistics
     */
    showStats() {
      console.log('%c📊 VAD STATISTICS', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('');
      console.log('RMS Analysis:');
      console.log(`  Average RMS: ${this.stats.avgRMS.toFixed(4)}`);
      console.log(`  Minimum RMS: ${this.stats.minRMS === Infinity ? 'N/A' : this.stats.minRMS.toFixed(4)}`);
      console.log(`  Maximum RMS: ${this.stats.maxRMS.toFixed(4)}`);
      console.log(`  Samples: ${this.stats.rmsSamples}`);
      console.log('');
      console.log('Events:');
      console.log(`  Speech Events: ${this.stats.speechEvents}`);
      console.log(`  Silence Events: ${this.stats.silenceEvents}`);
      console.log('');
      console.log('Status:');
      console.log(`  Monitoring: ${this.monitoring ? '✅ Active' : '❌ Inactive'}`);
    },

    /**
     * Set RMS threshold
     */
    async setThreshold(threshold) {
      if (typeof threshold !== 'number' || threshold < 0 || threshold > 1) {
        console.error('❌ Threshold must be a number between 0 and 1');
        return;
      }

      try {
        if (window.vadAPI && window.vadAPI.setThreshold) {
          await window.vadAPI.setThreshold(threshold);
          console.log(`✅ VAD threshold set to ${threshold}`);
        } else if (this.audioWorkletNode && this.audioWorkletNode.port) {
          this.audioWorkletNode.port.postMessage({ 
            type: 'set-vad-threshold', 
            threshold: threshold 
          });
          console.log(`✅ VAD threshold set to ${threshold}`);
        } else {
          console.error('❌ Cannot set threshold - API not available');
        }
      } catch (error) {
        console.error(`❌ Error setting threshold: ${error.message}`);
      }
    },

    /**
     * Set silence duration
     */
    async setSilenceDuration(duration) {
      if (typeof duration !== 'number' || duration < 0) {
        console.error('❌ Duration must be a positive number (milliseconds)');
        return;
      }

      try {
        if (window.vadAPI && window.vadAPI.setSilenceDuration) {
          await window.vadAPI.setSilenceDuration(duration);
          console.log(`✅ VAD silence duration set to ${duration}ms`);
        } else if (this.audioWorkletNode && this.audioWorkletNode.port) {
          this.audioWorkletNode.port.postMessage({ 
            type: 'set-vad-duration', 
            duration: duration 
          });
          console.log(`✅ VAD silence duration set to ${duration}ms`);
        } else {
          console.error('❌ Cannot set duration - API not available');
        }
      } catch (error) {
        console.error(`❌ Error setting duration: ${error.message}`);
      }
    },

    /**
     * Enable VAD
     */
    async enable() {
      try {
        if (window.vadAPI && window.vadAPI.enable) {
          await window.vadAPI.enable();
          console.log('✅ VAD enabled');
        } else if (this.audioWorkletNode && this.audioWorkletNode.port) {
          this.audioWorkletNode.port.postMessage({ type: 'enable-vad' });
          console.log('✅ VAD enabled');
        } else {
          console.error('❌ Cannot enable VAD - API not available');
        }
      } catch (error) {
        console.error(`❌ Error enabling VAD: ${error.message}`);
      }
    },

    /**
     * Disable VAD
     */
    async disable() {
      try {
        if (window.vadAPI && window.vadAPI.disable) {
          await window.vadAPI.disable();
          console.log('⚠️ VAD disabled');
        } else if (this.audioWorkletNode && this.audioWorkletNode.port) {
          this.audioWorkletNode.port.postMessage({ type: 'disable-vad' });
          console.log('⚠️ VAD disabled');
        } else {
          console.error('❌ Cannot disable VAD - API not available');
        }
      } catch (error) {
        console.error(`❌ Error disabling VAD: ${error.message}`);
      }
    },

    /**
     * Show RMS history graph
     */
    showRMSHistory() {
      if (this.rmsHistory.length === 0) {
        console.warn('⚠️ No RMS history available. Start monitoring first.');
        return;
      }

      console.log('%c📈 RMS HISTORY GRAPH', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('');

      // Create ASCII graph
      const graphWidth = 60;
      const graphHeight = 20;
      const maxRMS = Math.max(...this.rmsHistory.map(h => h.rms), 0.1);
      
      const graph = Array(graphHeight).fill(null).map(() => Array(graphWidth).fill(' '));
      
      this.rmsHistory.forEach((entry, index) => {
        if (index < graphWidth) {
          const normalizedRMS = entry.rms / maxRMS;
          const y = Math.floor((1 - normalizedRMS) * graphHeight);
          const char = entry.isSpeech ? '█' : '░';
          if (y >= 0 && y < graphHeight) {
            graph[y][index] = char;
          }
        }
      });

      // Print graph
      graph.forEach((row, y) => {
        const label = y === 0 ? maxRMS.toFixed(3) : y === graphHeight - 1 ? '0.000' : '';
        console.log(`%c${label.padEnd(6)} ${row.join('')}`, 'color: #8892b0; font-family: monospace;');
      });

      console.log('');
      console.log('Legend: █ = Speech, ░ = Silence');
    },

    /**
     * Analyze VAD performance
     */
    analyze() {
      console.log('%c🔍 VAD PERFORMANCE ANALYSIS', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('');

      if (this.rmsHistory.length === 0) {
        console.warn('⚠️ No data available. Start monitoring first.');
        return;
      }

      const speechSamples = this.rmsHistory.filter(h => h.isSpeech).length;
      const silenceSamples = this.rmsHistory.filter(h => !h.isSpeech).length;
      const speechRatio = (speechSamples / this.rmsHistory.length) * 100;

      console.log('Detection Accuracy:');
      console.log(`  Speech Samples: ${speechSamples} (${speechRatio.toFixed(1)}%)`);
      console.log(`  Silence Samples: ${silenceSamples} (${(100 - speechRatio).toFixed(1)}%)`);
      console.log('');

      const avgSpeechRMS = this.rmsHistory
        .filter(h => h.isSpeech)
        .reduce((sum, h) => sum + h.rms, 0) / speechSamples || 0;

      const avgSilenceRMS = this.rmsHistory
        .filter(h => !h.isSpeech)
        .reduce((sum, h) => sum + h.rms, 0) / silenceSamples || 0;

      console.log('RMS Analysis:');
      console.log(`  Average Speech RMS: ${avgSpeechRMS.toFixed(4)}`);
      console.log(`  Average Silence RMS: ${avgSilenceRMS.toFixed(4)}`);
      console.log(`  Separation: ${(avgSpeechRMS - avgSilenceRMS).toFixed(4)}`);
      console.log('');

      // Recommendations
      const threshold = this.rmsHistory[0]?.threshold || 0.01;
      const recommendedThreshold = (avgSpeechRMS + avgSilenceRMS) / 2;

      console.log('Recommendations:');
      if (Math.abs(threshold - recommendedThreshold) > 0.005) {
        console.log(`  ⚠️ Consider adjusting threshold from ${threshold} to ${recommendedThreshold.toFixed(4)}`);
      } else {
        console.log(`  ✅ Current threshold (${threshold}) is optimal`);
      }
    },

    /**
     * Show event log
     */
    showEventLog() {
      console.log('%c📋 EVENT LOG', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('');

      if (this.eventLog.length === 0) {
        console.log('No events logged yet.');
        return;
      }

      this.eventLog.forEach((event, index) => {
        const time = new Date(event.timestamp).toLocaleTimeString();
        const color = event.type === 'speech-started' ? '#00ff88' : 
                     event.type === 'speech-ended' ? '#ff4444' : '#8892b0';
        console.log(`%c[${time}] ${event.type}`, `color: ${color}; font-weight: bold;`);
      });
    },

    /**
     * Export diagnostic report
     */
    exportReport() {
      const report = {
        timestamp: new Date().toISOString(),
        diagnostics: this.diagnostics,
        stats: this.stats,
        rmsHistory: this.rmsHistory.slice(-20), // Last 20 samples
        eventLog: this.eventLog.slice(-10) // Last 10 events
      };

      const json = JSON.stringify(report, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vad-debug-report-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);

      console.log('✅ Diagnostic report exported');
    }
  };

  // Expose to window
  window.vadLiveDebugger = vadLiveDebugger;

  console.log('%c✅ VAD Live Debugger ready', 'color: #00ff88; font-weight: bold;');
  console.log('%cRun: vadLiveDebugger.help() for commands', 'color: #8892b0; font-size: 11px;');
  console.log('%cRun: vadLiveDebugger.runDiagnostics() to diagnose issues', 'color: #8892b0; font-size: 11px;');
})();

