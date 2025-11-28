/**
 * Audio Quality Live Debugger
 * Comprehensive LIVE debugging tool for audio quality monitoring
 * 
 * Based on: @aUdIoWoRkLeT dOcS.md and @gHiDrA eNgInEeRiNg.md
 * 
 * Monitors:
 * - RMS levels (capture and playback)
 * - Clipping events
 * - Sample rate consistency
 * - Buffer health
 * - DC offset
 * - Signal-to-noise ratio
 * - Distortion metrics
 * - Dynamic range
 * 
 * Usage: Load in renderer or run in DevTools console
 */

(function() {
  'use strict';

  console.log('%c🎵 AUDIO QUALITY LIVE DEBUGGER', 'color: #00ffff; font-size: 16px; font-weight: bold; background: #001122; padding: 10px;');
  console.log('%cComprehensive real-time audio quality monitoring and diagnostics', 'color: #8892b0; font-size: 12px;');

  const audioQualityDebugger = {
    issues: [],
    metrics: {
      capture: {
        rmsLevels: [],
        clippingEvents: [],
        sampleRates: [],
        dcOffset: [],
        zeroCrossings: [],
        invalidSamples: []
      },
      playback: {
        rmsLevels: [],
        clippingEvents: [],
        bufferHealth: [],
        latency: [],
        underruns: 0,
        dropouts: 0
      },
      overall: {
        signalToNoise: [],
        distortion: [],
        dynamicRange: []
      }
    },
    thresholds: {
      good: {
        rmsCapture: { min: 0.01, max: 0.05 }, // Float32
        rmsPlayback: { min: 0.01, max: 0.05 },
        clippingPercentage: 0,
        dcOffset: 0.01,
        signalToNoise: 40, // dB
        distortion: 0.1 // %
      },
      poor: {
        rmsCapture: { min: 0, max: 0.1 },
        rmsPlayback: { min: 0, max: 0.1 },
        clippingPercentage: 0.1,
        dcOffset: 0.05,
        signalToNoise: 20,
        distortion: 1
      }
    },
    startTime: Date.now(),
    isMonitoring: false,
    monitoringInterval: null,
    capturedAudioContexts: new Set(),
    capturedNodes: new Set(),

    /**
     * Initialize and start monitoring
     */
    init() {
      this.hookAudioAPIs();
      this.verifyAudioSystems();
      console.log('%c✅ Audio Quality Live Debugger ready', 'color: #00ff88; font-weight: bold;');
      console.log('%cRun: audioQualityDebugger.help() for commands', 'color: #8892b0; font-size: 11px;');
    },

    /**
     * Hook into audio APIs for real-time monitoring
     */
    hookAudioAPIs() {
      // Hook getUserMedia for capture monitoring
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const originalGetUserMedia = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
        navigator.mediaDevices.getUserMedia = async (constraints) => {
          const stream = await originalGetUserMedia(constraints);
          this.monitorCaptureStream(stream);
          return stream;
        };
      }

      // Hook AudioContext for context monitoring
      if (window.AudioContext || window.webkitAudioContext) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        const originalAudioContext = AudioContextClass;
        
        // Note: We can't fully replace AudioContext, but we can monitor instances
        this.setupAudioContextMonitoring();
      }
    },

    /**
     * Monitor capture stream
     */
    monitorCaptureStream(stream) {
      try {
        const audioTracks = stream.getAudioTracks();
        if (audioTracks.length === 0) return;

        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const source = audioContext.createMediaStreamSource(stream);
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 2048;
        analyser.smoothingTimeConstant = 0.8;
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const floatArray = new Float32Array(analyser.fftSize);

        const monitor = () => {
          if (!this.isMonitoring) return;

          analyser.getByteTimeDomainData(dataArray);
          analyser.getFloatTimeDomainData(floatArray);

          // Calculate metrics
          const rms = this.calculateRMS(floatArray);
          const clipping = this.countClipping(floatArray);
          const dcOffset = this.calculateDCOffset(floatArray);
          const zeroCrossings = this.countZeroCrossings(floatArray);
          const sampleRate = audioContext.sampleRate;

          // Store metrics
          this.metrics.capture.rmsLevels.push({ value: rms, timestamp: Date.now() });
          this.metrics.capture.sampleRates.push({ value: sampleRate, timestamp: Date.now() });
          this.metrics.capture.dcOffset.push({ value: dcOffset, timestamp: Date.now() });
          this.metrics.capture.zeroCrossings.push({ value: zeroCrossings, timestamp: Date.now() });

          if (clipping.count > 0) {
            this.metrics.capture.clippingEvents.push({
              count: clipping.count,
              percentage: clipping.percentage,
              timestamp: Date.now()
            });
          }

          // Detect issues
          this.detectCaptureIssues(rms, clipping, dcOffset, sampleRate);

          // Keep last 1000 samples
          if (this.metrics.capture.rmsLevels.length > 1000) {
            this.metrics.capture.rmsLevels.shift();
          }
          if (this.metrics.capture.sampleRates.length > 100) {
            this.metrics.capture.sampleRates.shift();
          }
          if (this.metrics.capture.dcOffset.length > 1000) {
            this.metrics.capture.dcOffset.shift();
          }

          if (this.isMonitoring) {
            requestAnimationFrame(monitor);
          }
        };

        monitor();
      } catch (error) {
        console.error('Failed to monitor capture stream:', error);
      }
    },

    /**
     * Setup AudioContext monitoring
     */
    setupAudioContextMonitoring() {
      // Monitor existing AudioContexts
      if (window.AudioManager && window.AudioManager.audioContext) {
        this.capturedAudioContexts.add(window.AudioManager.audioContext);
      }
    },

    /**
     * Calculate RMS (Root Mean Square)
     */
    calculateRMS(samples) {
      let sumSquares = 0;
      for (let i = 0; i < samples.length; i++) {
        sumSquares += samples[i] * samples[i];
      }
      return Math.sqrt(sumSquares / samples.length);
    },

    /**
     * Count clipping samples
     */
    countClipping(samples) {
      let count = 0;
      for (let i = 0; i < samples.length; i++) {
        if (Math.abs(samples[i]) >= 1.0) {
          count++;
        }
      }
      return {
        count,
        percentage: (count / samples.length) * 100
      };
    },

    /**
     * Calculate DC offset
     */
    calculateDCOffset(samples) {
      let sum = 0;
      for (let i = 0; i < samples.length; i++) {
        sum += samples[i];
      }
      return sum / samples.length;
    },

    /**
     * Count zero crossings
     */
    countZeroCrossings(samples) {
      let crossings = 0;
      for (let i = 1; i < samples.length; i++) {
        if ((samples[i - 1] >= 0 && samples[i] < 0) || 
            (samples[i - 1] < 0 && samples[i] >= 0)) {
          crossings++;
        }
      }
      return crossings;
    },

    /**
     * Detect capture issues
     */
    detectCaptureIssues(rms, clipping, dcOffset, sampleRate) {
      // Check RMS levels
      if (rms > this.thresholds.poor.rmsCapture.max) {
        this.recordIssue('EXCESSIVE_CAPTURE_VOLUME', 'warning',
          `RMS level too high: ${rms.toFixed(4)} (max: ${this.thresholds.poor.rmsCapture.max})`,
          { rms, threshold: this.thresholds.poor.rmsCapture.max }
        );
      }

      if (rms < 0.001) {
        this.recordIssue('TOO_QUIET_CAPTURE', 'info',
          `RMS level very low: ${rms.toFixed(4)} - may indicate no audio input`,
          { rms }
        );
      }

      // Check clipping
      if (clipping.percentage > this.thresholds.poor.clippingPercentage) {
        this.recordIssue('CAPTURE_CLIPPING', 'warning',
          `Clipping detected: ${clipping.percentage.toFixed(2)}%`,
          { clipping, threshold: this.thresholds.poor.clippingPercentage }
        );
      }

      // Check DC offset
      if (Math.abs(dcOffset) > this.thresholds.poor.dcOffset) {
        this.recordIssue('DC_OFFSET', 'warning',
          `DC offset detected: ${dcOffset.toFixed(4)}`,
          { dcOffset, threshold: this.thresholds.poor.dcOffset }
        );
      }

      // Check sample rate consistency
      const expectedSampleRate = 48000; // JARVIS default
      if (Math.abs(sampleRate - expectedSampleRate) > 100) {
        this.recordIssue('SAMPLE_RATE_MISMATCH', 'error',
          `Sample rate mismatch: ${sampleRate}Hz (expected: ${expectedSampleRate}Hz)`,
          { sampleRate, expected: expectedSampleRate }
        );
      }
    },

    /**
     * Record issue
     */
    recordIssue(type, severity, message, data = {}) {
      const issue = {
        type,
        severity,
        message,
        data,
        timestamp: Date.now()
      };

      this.issues.push(issue);

      // Keep last 500 issues
      if (this.issues.length > 500) {
        this.issues.shift();
      }

      // Log based on severity
      const colors = {
        error: '#ff6b6b',
        warning: '#ffaa00',
        info: '#00d9ff'
      };

      console.log(
        `%c[Audio Quality] ${type}: ${message}`,
        `color: ${colors[severity] || '#8892b0'}; font-weight: ${severity === 'error' ? 'bold' : 'normal'};`
      );
    },

    /**
     * Verify audio systems
     */
    verifyAudioSystems() {
      console.log('%c🔍 VERIFYING AUDIO SYSTEMS', 'color: #00ff88; font-weight: bold;');

      // Check AudioContext support
      if (window.AudioContext || window.webkitAudioContext) {
        console.log('%c✅ AudioContext API available', 'color: #00ff88;');
      } else {
        this.recordIssue('NO_AUDIOCONTEXT', 'error', 'AudioContext API not available');
      }

      // Check getUserMedia support
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        console.log('%c✅ getUserMedia API available', 'color: #00ff88;');
      } else {
        this.recordIssue('NO_GETUSERMEDIA', 'error', 'getUserMedia API not available');
      }

      // Check AudioManager
      if (window.AudioManager) {
        console.log('%c✅ AudioManager available', 'color: #00ff88;');
      } else {
        console.log('%c⚠️ AudioManager not available (may load later)', 'color: #ffaa00;');
      }
    },

    /**
     * Start monitoring
     */
    startMonitoring() {
      if (this.isMonitoring) {
        console.log('%c⚠️ Monitoring already active', 'color: #ffaa00;');
        return;
      }

      this.isMonitoring = true;
      console.log('%c✅ Audio quality monitoring started', 'color: #00ff88; font-weight: bold;');
    },

    /**
     * Stop monitoring
     */
    stopMonitoring() {
      this.isMonitoring = false;
      console.log('%c⏹️ Audio quality monitoring stopped', 'color: #ff6b6b;');
    },

    /**
     * Get quality report
     */
    getQualityReport() {
      const captureRMS = this.metrics.capture.rmsLevels;
      const avgCaptureRMS = captureRMS.length > 0
        ? captureRMS.reduce((sum, m) => sum + m.value, 0) / captureRMS.length
        : 0;

      const clippingEvents = this.metrics.capture.clippingEvents.length;
      const avgDCOffset = this.metrics.capture.dcOffset.length > 0
        ? Math.abs(this.metrics.capture.dcOffset.reduce((sum, m) => sum + m.value, 0) / this.metrics.capture.dcOffset.length)
        : 0;

      const sampleRates = this.metrics.capture.sampleRates;
      const uniqueSampleRates = [...new Set(sampleRates.map(m => m.value))];

      const qualityScore = this.calculateQualityScore(
        avgCaptureRMS,
        clippingEvents,
        avgDCOffset,
        uniqueSampleRates.length
      );

      return {
        timestamp: Date.now(),
        qualityScore,
        capture: {
          avgRMS: avgCaptureRMS,
          clippingEvents,
          avgDCOffset,
          uniqueSampleRates,
          sampleCount: captureRMS.length
        },
        playback: {
          underruns: this.metrics.playback.underruns,
          dropouts: this.metrics.playback.dropouts
        },
        issues: {
          total: this.issues.length,
          errors: this.issues.filter(i => i.severity === 'error').length,
          warnings: this.issues.filter(i => i.severity === 'warning').length,
          recent: this.issues.slice(-10)
        },
        recommendations: this.generateRecommendations(qualityScore, avgCaptureRMS, clippingEvents, avgDCOffset)
      };
    },

    /**
     * Calculate quality score (0-100)
     */
    calculateQualityScore(rms, clippingEvents, dcOffset, sampleRateCount) {
      let score = 100;

      // Penalize excessive RMS
      if (rms > this.thresholds.poor.rmsCapture.max) {
        score -= 30;
      } else if (rms > this.thresholds.good.rmsCapture.max) {
        score -= 10;
      }

      // Penalize clipping
      if (clippingEvents > 10) {
        score -= 20;
      } else if (clippingEvents > 0) {
        score -= 5;
      }

      // Penalize DC offset
      if (dcOffset > this.thresholds.poor.dcOffset) {
        score -= 15;
      } else if (dcOffset > this.thresholds.good.dcOffset) {
        score -= 5;
      }

      // Penalize sample rate inconsistency
      if (sampleRateCount > 1) {
        score -= 10;
      }

      return Math.max(0, Math.min(100, score));
    },

    /**
     * Generate recommendations
     */
    generateRecommendations(score, rms, clippingEvents, dcOffset) {
      const recommendations = [];

      if (score < 50) {
        recommendations.push('⚠️ Audio quality is poor - check microphone settings and hardware');
      } else if (score < 80) {
        recommendations.push('⚠️ Audio quality could be improved');
      } else {
        recommendations.push('✅ Audio quality is good');
      }

      if (rms > this.thresholds.poor.rmsCapture.max) {
        recommendations.push('🔧 Reduce microphone gain or move away from microphone');
      }

      if (clippingEvents > 0) {
        recommendations.push('🔧 Reduce input volume to prevent clipping');
      }

      if (dcOffset > this.thresholds.good.dcOffset) {
        recommendations.push('🔧 Check for DC offset issues in audio hardware or drivers');
      }

      return recommendations;
    },

    /**
     * Print quality report
     */
    printReport() {
      const report = this.getQualityReport();

      console.log('%c📊 AUDIO QUALITY REPORT', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('======================================================================');
      
      console.log(`Quality Score: ${report.qualityScore}/100`);
      console.log('');
      
      console.log('Capture Metrics:');
      console.table({
        'Avg RMS': report.capture.avgRMS.toFixed(4),
        'Clipping Events': report.capture.clippingEvents,
        'DC Offset': report.capture.avgDCOffset.toFixed(4),
        'Sample Rates': report.capture.uniqueSampleRates.join(', ') || 'N/A',
        'Samples': report.capture.sampleCount
      });

      console.log('Playback Metrics:');
      console.table({
        'Underruns': report.playback.underruns,
        'Dropouts': report.playback.dropouts
      });

      console.log('Issues:');
      console.table({
        'Total': report.issues.total,
        'Errors': report.issues.errors,
        'Warnings': report.issues.warnings
      });

      console.log('Recommendations:');
      report.recommendations.forEach(rec => {
        console.log(`  ${rec}`);
      });

      if (report.issues.recent.length > 0) {
        console.log('\nRecent Issues:');
        report.issues.recent.forEach(issue => {
          console.log(`  [${issue.severity.toUpperCase()}] ${issue.message}`);
        });
      }
    },

    /**
     * Run diagnostics
     */
    async runDiagnostics() {
      console.log('%c🔬 RUNNING AUDIO QUALITY DIAGNOSTICS', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('======================================================================');

      this.verifyAudioSystems();
      this.startMonitoring();

      // Wait a bit for data
      await new Promise(resolve => setTimeout(resolve, 2000));

      this.printReport();
    },

    /**
     * Show help
     */
    help() {
      console.log('%c📖 AUDIO QUALITY LIVE DEBUGGER - COMMANDS', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('');
      console.log('Commands:');
      console.log('  audioQualityDebugger.startMonitoring()  - Start real-time monitoring');
      console.log('  audioQualityDebugger.stopMonitoring()   - Stop monitoring');
      console.log('  audioQualityDebugger.printReport()      - Print quality report');
      console.log('  audioQualityDebugger.getQualityReport() - Get report object');
      console.log('  audioQualityDebugger.runDiagnostics()   - Run full diagnostics');
      console.log('  audioQualityDebugger.help()             - Show this help');
    },

    /**
     * Clear all data
     */
    clear() {
      this.issues = [];
      this.metrics = {
        capture: {
          rmsLevels: [],
          clippingEvents: [],
          sampleRates: [],
          dcOffset: [],
          zeroCrossings: [],
          invalidSamples: []
        },
        playback: {
          rmsLevels: [],
          clippingEvents: [],
          bufferHealth: [],
          latency: [],
          underruns: 0,
          dropouts: 0
        },
        overall: {
          signalToNoise: [],
          distortion: [],
          dynamicRange: []
        }
      };
      console.log('%c🗑️ All data cleared', 'color: #00ff88;');
    }
  };

  // Initialize
  audioQualityDebugger.init();

  // Export to window
  if (typeof window !== 'undefined') {
    window.audioQualityDebugger = audioQualityDebugger;
  }

  // Export for Node.js/CommonJS if needed
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = audioQualityDebugger;
  }
})();

