/**
 * VAD Console Debugger
 * Real-time Voice Activity Detection monitoring and debugging
 * 
 * Usage: Available in DevTools console as window.vadDebugger
 */

(function() {
  'use strict';

  console.log('%c🎙️ VAD CONSOLE DEBUGGER LOADED', 'color: #00ffff; font-size: 14px; font-weight: bold; background: #001122; padding: 5px;');
  console.log('%cRun: vadDebugger.help() for available commands', 'color: #8892b0; font-size: 11px;');

  window.vadDebugger = {
    audioWorkletNode: null,
    stats: {
      speechEvents: 0,
      silenceEvents: 0,
      totalRMS: 0,
      rmsSamples: 0,
      avgRMS: 0,
      minRMS: Infinity,
      maxRMS: 0,
      monitoring: false
    },
    rmsHistory: [],
    maxHistoryLength: 100,

    /**
     * Initialize debugger with AudioWorklet node
     */
    initialize(node) {
      this.audioWorkletNode = node;
      console.log('✅ VAD Debugger initialized');
    },

    /**
     * Show help
     */
    help() {
      console.log('%c🎙️ VAD DEBUGGER - Available Commands', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('');
      console.log('%cMonitoring:', 'color: #00ff88; font-weight: bold;');
      console.log('  vadDebugger.startMonitoring()  - Start real-time RMS monitoring');
      console.log('  vadDebugger.stopMonitoring()   - Stop monitoring');
      console.log('  vadDebugger.showStats()        - Show statistics');
      console.log('');
      console.log('%cConfiguration:', 'color: #00ff88; font-weight: bold;');
      console.log('  vadDebugger.setThreshold(0.01)     - Set RMS threshold');
      console.log('  vadDebugger.setSilenceDuration(3000) - Set silence duration (ms)');
      console.log('  vadDebugger.enable()                - Enable VAD');
      console.log('  vadDebugger.disable()                - Disable VAD');
      console.log('');
      console.log('%cAnalysis:', 'color: #00ff88; font-weight: bold;');
      console.log('  vadDebugger.showRMSHistory()    - Show RMS history graph');
      console.log('  vadDebugger.analyze()            - Analyze VAD performance');
      console.log('');
    },

    /**
     * Start real-time monitoring
     */
    startMonitoring() {
      if (!this.audioWorkletNode) {
        console.error('❌ AudioWorklet node not initialized. Call vadDebugger.initialize(node) first.');
        return;
      }

      if (this.stats.monitoring) {
        console.warn('⚠️ Monitoring already active');
        return;
      }

      console.log('%c🔍 STARTING VAD MONITORING', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      
      this.stats.monitoring = true;

      // Enable debug mode in AudioWorklet
      this.audioWorkletNode.port.postMessage({ 
        type: 'enable-debug',
        interval: 100 // Send debug data every 100ms
      });

      console.log('✅ VAD monitoring started');
      console.log('   RMS values will be logged every 100ms');
    },

    /**
     * Stop monitoring
     */
    stopMonitoring() {
      if (!this.stats.monitoring) {
        console.warn('⚠️ Monitoring not active');
        return;
      }

      console.log('%c🛑 STOPPING VAD MONITORING', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      
      if (this.audioWorkletNode) {
        this.audioWorkletNode.port.postMessage({ type: 'disable-debug' });
      }

      this.stats.monitoring = false;
      console.log('✅ VAD monitoring stopped');
    },

    /**
     * Handle debug data from AudioWorklet
     */
    handleDebugData(data) {
      if (!this.stats.monitoring) {
        return;
      }

      const rms = data.rms;
      
      // Update statistics
      this.stats.totalRMS += rms;
      this.stats.rmsSamples++;
      this.stats.avgRMS = this.stats.totalRMS / this.stats.rmsSamples;
      this.stats.minRMS = Math.min(this.stats.minRMS, rms);
      this.stats.maxRMS = Math.max(this.stats.maxRMS, rms);

      // Add to history
      this.rmsHistory.push({
        rms: rms,
        isSpeech: data.isSpeech,
        timestamp: data.timestamp,
        threshold: data.threshold
      });

      // Keep history limited
      if (this.rmsHistory.length > this.maxHistoryLength) {
        this.rmsHistory.shift();
      }

      // Log RMS values
      const color = data.isSpeech ? '#00ff88' : '#ff4444';
      const status = data.isSpeech ? '🗣️ SPEECH' : '🤫 SILENCE';
      console.log(`%c[VAD] ${status} - RMS: ${rms.toFixed(4)} (threshold: ${data.threshold})`, `color: ${color}; font-weight: bold;`);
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
      console.log(`  Monitoring: ${this.stats.monitoring ? '✅ Active' : '❌ Inactive'}`);
    },

    /**
     * Set RMS threshold
     */
    setThreshold(threshold) {
      if (!this.audioWorkletNode) {
        console.error('❌ AudioWorklet node not initialized');
        return;
      }

      this.audioWorkletNode.port.postMessage({ 
        type: 'set-vad-threshold', 
        threshold: threshold 
      });
      console.log(`✅ VAD threshold set to ${threshold}`);
    },

    /**
     * Set silence duration
     */
    setSilenceDuration(duration) {
      if (!this.audioWorkletNode) {
        console.error('❌ AudioWorklet node not initialized');
        return;
      }

      this.audioWorkletNode.port.postMessage({ 
        type: 'set-vad-duration', 
        duration: duration 
      });
      console.log(`✅ VAD silence duration set to ${duration}ms`);
    },

    /**
     * Enable VAD
     */
    enable() {
      if (!this.audioWorkletNode) {
        console.error('❌ AudioWorklet node not initialized');
        return;
      }

      this.audioWorkletNode.port.postMessage({ type: 'enable-vad' });
      console.log('✅ VAD enabled');
    },

    /**
     * Disable VAD
     */
    disable() {
      if (!this.audioWorkletNode) {
        console.error('❌ AudioWorklet node not initialized');
        return;
      }

      this.audioWorkletNode.port.postMessage({ type: 'disable-vad' });
      console.log('⚠️ VAD disabled');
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
     * Reset statistics
     */
    resetStats() {
      this.stats = {
        speechEvents: 0,
        silenceEvents: 0,
        totalRMS: 0,
        rmsSamples: 0,
        avgRMS: 0,
        minRMS: Infinity,
        maxRMS: 0,
        monitoring: false
      };
      this.rmsHistory = [];
      console.log('✅ Statistics reset');
    }
  };

  // Show tip after page load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(() => {
        console.log('%c💡 TIP: Run vadDebugger.startMonitoring() to monitor VAD in real-time', 'color: #8892b0; font-style: italic;');
      }, 2000);
    });
  } else {
    setTimeout(() => {
      console.log('%c💡 TIP: Run vadDebugger.startMonitoring() to monitor VAD in real-time', 'color: #8892b0; font-style: italic;');
    }, 2000);
  }
})();

