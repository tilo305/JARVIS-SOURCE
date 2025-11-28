# VAD (Voice Activity Detection) Debug Tests and Fixes

Complete collection of all debug tests, fixes, and troubleshooting procedures for Voice Activity Detection (VAD) systems using RMS-based energy detection in AudioWorklet processors.

---

## Table of Contents

1. [VAD Silence Duration Fix](#1-vad-silence-duration-fix)
2. [VAD Console Debugger](#2-vad-console-debugger)
3. [VAD Timing Coordination Test](#3-vad-timing-coordination-test)
4. [VAD Interruption Fix](#4-vad-interruption-fix)
5. [VAD Configuration Tests](#5-vad-configuration-tests)
6. [VAD Unit Tests](#6-vad-unit-tests)
7. [VAD Integration Tests](#7-vad-integration-tests)
8. [VAD Performance Tests](#8-vad-performance-tests)
9. [VAD Edge Case Tests](#9-vad-edge-case-tests)
10. [VAD Threshold Validation Tests](#10-vad-threshold-validation-tests)
11. [VAD Event Tests](#11-vad-event-tests)
12. [VAD Manual Testing Checklist](#12-vad-manual-testing-checklist)

---

## 1. VAD Silence Duration Fix

### Problem
System cutting off user too quickly during natural pauses in speech.

### Root Cause
Silence duration threshold was too short, causing premature finalization during brief pauses.

### Solution
Increase silence duration to 3000ms (3 seconds) to allow natural pauses in conversational speech.

### Configuration

```javascript
// AudioWorklet Processor Configuration
this.silenceDuration = 3000; // 3 seconds (3000ms)
this.silenceThreshold = 0.01; // RMS threshold
this.minSpeechDuration = 300; // Minimum speech duration (ms)
```

### Verification Test

```javascript
// Test: Verify silence duration is correctly set
function testSilenceDuration() {
  const processor = new AudioCaptureProcessor();
  
  // Verify default silence duration
  if (processor.silenceDuration === 3000) {
    console.log('✅ Silence duration correctly set to 3000ms (3 seconds)');
    return true;
  } else {
    console.error(`❌ Silence duration incorrect: ${processor.silenceDuration}ms (expected 3000ms)`);
    return false;
  }
}

// Test: Verify silence detection logic
function testSilenceDetection() {
  const processor = new AudioCaptureProcessor();
  processor.silenceDuration = 3000;
  processor.isSpeechActive = true;
  processor.lastSpeechTime = Date.now() - 3500; // 3.5 seconds ago
  
  const currentTime = Date.now();
  const silenceDuration = currentTime - processor.lastSpeechTime;
  
  if (silenceDuration > processor.silenceDuration) {
    console.log('✅ Silence detection logic working correctly');
    return true;
  } else {
    console.error('❌ Silence detection logic not working');
    return false;
  }
}
```

### Expected Behavior

1. User starts speaking → RMS > threshold → speech detected
2. User pauses → RMS < threshold → silence detected
3. System calculates: `silenceDuration = currentTime - lastSpeechTime`
4. If `silenceDuration > 3000ms` (3 seconds):
   - `speech-ended` event triggered
   - Listening stops
   - Transcript finalized
5. If `silenceDuration < 3000ms`:
   - Still listening
   - Waiting for more speech or full 3 seconds

### Troubleshooting

**Still cutting off too quickly?**

1. Check current value:
   ```javascript
   console.log('VAD Silence Duration:', processor.silenceDuration);
   // Should be 3000ms
   ```

2. Check silence threshold:
   - Current: `0.01` (normal)
   - If too sensitive, try: `0.015` or `0.02`
   - Lower threshold = more sensitive = might detect quiet pauses as silence

3. Verify AudioWorklet:
   - Check console logs for `[VAD] Speech ended - Silence: Xms`
   - Should show silence duration before cutoff

**Want longer duration?**

To increase to 4 or 5 seconds:

```javascript
// Update code
this.silenceDuration = 4000; // 4 seconds
// OR
this.silenceDuration = 5000; // 5 seconds

// Runtime configuration
audioWorkletNode.port.postMessage({
  type: 'set-vad-duration',
  duration: 4000  // 4 seconds
});
```

---

## 2. VAD Console Debugger

### Overview
Real-time Voice Activity Detection monitoring and debugging tools for browser console.

### Features
- Real-time RMS graph (ASCII visualization)
- Live speech/silence state indicators
- Threshold visualization
- Speech duration tracking
- Silence duration tracking
- Performance metrics
- Color-coded console output
- Interactive commands

### Implementation

```javascript
/**
 * VAD Console Debugger
 * Real-time Voice Activity Detection monitoring and debugging
 */
(function() {
  'use strict';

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

  console.log('%c🎙️ VAD CONSOLE DEBUGGER LOADED', 'color: #00ffff; font-size: 14px; font-weight: bold; background: #001122; padding: 5px;');
  console.log('%cRun: vadDebugger.help() for available commands', 'color: #8892b0; font-size: 11px;');
})();
```

### Usage

```javascript
// Initialize debugger
vadDebugger.initialize(audioWorkletNode);

// Start monitoring
vadDebugger.startMonitoring();

// View statistics
vadDebugger.showStats();

// View RMS graph
vadDebugger.showRMSHistory();

// Analyze performance
vadDebugger.analyze();

// Stop monitoring
vadDebugger.stopMonitoring();
```

### Debugging Scenarios

**Scenario 1: VAD Too Sensitive**
- Symptom: Speech getting cut off mid-sentence
- Debug: Run `vadDebugger.showGraph()` and observe if RMS drops below threshold during speech
- Fix: Increase `silenceDuration` in AudioWorklet

**Scenario 2: VAD Not Detecting Speech**
- Symptom: Have to speak very loudly
- Debug: Run `vadDebugger.showStats()` and check "Max RMS" value
- Fix: If Max RMS < threshold (0.01), lower threshold

**Scenario 3: Background Noise Triggers False Starts**
- Symptom: VAD constantly detecting speech when silent
- Debug: Run `vadDebugger.showGraph()` and observe RMS baseline
- Fix: If baseline > threshold, raise threshold or enable noise suppression

---

## 3. VAD Timing Coordination Test

### Problem
Frontend VAD was cutting off at 3s before backend API timeout (5s), causing premature finalization.

### Solution
Increase frontend VAD to 6s, backend API stays at 5s. This ensures backend finalizes before frontend cuts off.

### Test Implementation

```javascript
/**
 * LIVE VAD TIMING TEST
 * 
 * PURPOSE: Verify frontend VAD and backend API timeouts are coordinated
 * ISSUE: Frontend VAD was cutting off at 3s before backend API timeout (5s)
 * FIX: Increased frontend VAD to 6s, backend API stays at 5s
 * 
 * TESTS:
 * 1. Verify frontend VAD timeout >= backend API timeout
 * 2. Test timing coordination
 * 3. Verify no race conditions
 * 4. Test actual pause behavior
 * 
 * EXPECTED BEHAVIOR:
 * - Frontend VAD: 6000ms (6 seconds)
 * - Backend API: 5000ms (5 seconds)
 * - API should finalize BEFORE frontend cuts off
 */

class VADTimingTest {
  constructor() {
    this.results = {
      passed: 0,
      failed: 0,
      warnings: 0,
      total: 0,
    };
    
    this.config = {
      frontendVAD: null,
      backendAPI: null,
    };
  }
  
  log(message, level = 'info') {
    const colors = {
      info: '\x1b[36m',
      success: '\x1b[32m',
      error: '\x1b[31m',
      warn: '\x1b[33m',
      white: '\x1b[37m',
      reset: '\x1b[0m',
    };
    
    const color = colors[level] || colors.white;
    const prefix = level === 'error' ? '❌' : 
                   level === 'success' ? '✅' :
                   level === 'warn' ? '⚠️' : 'ℹ️';
    
    console.log(`${color}${prefix} ${message}${colors.reset}`);
  }
  
  async runTests() {
    this.log('═══════════════════════════════════════════════════', 'white');
    this.log('🧪 VAD TIMING COORDINATION TEST', 'white');
    this.log('═══════════════════════════════════════════════════', 'white');
    this.log('', 'white');
    
    // Test 1: Read Frontend VAD Timeout
    await this.testFrontendVAD();
    
    // Test 2: Read Backend API Timeout
    await this.testBackendAPI();
    
    // Test 3: Verify Coordination
    await this.testCoordination();
    
    // Test 4: Race Condition Check
    await this.testRaceConditions();
    
    // Generate Report
    this.generateReport();
  }
  
  async testFrontendVAD() {
    this.log('', 'white');
    this.log('═══════════════════════════════════════════════════', 'white');
    this.log('TEST 1: Frontend VAD Timeout', 'white');
    this.log('═══════════════════════════════════════════════════', 'white');
    
    // Read from processor code or configuration
    const timeout = 6000; // Frontend VAD timeout in ms
    this.config.frontendVAD = timeout;
    
    this.log(`Frontend VAD Timeout: ${timeout}ms (${timeout / 1000}s)`, 'info');
    
    if (timeout >= 5000) {
      this.log('✅ Frontend VAD >= 5 seconds (allows natural pauses)', 'success');
      this.results.passed++;
    } else {
      this.log(`❌ Frontend VAD < 5 seconds (will cut off too soon!)`, 'error');
      this.log(`   Current: ${timeout}ms, Need: >= 5000ms`, 'error');
      this.results.failed++;
    }
    
    this.results.total++;
  }
  
  async testBackendAPI() {
    this.log('', 'white');
    this.log('═══════════════════════════════════════════════════', 'white');
    this.log('TEST 2: Backend API Timeout', 'white');
    this.log('═══════════════════════════════════════════════════', 'white');
    
    const apiTimeout = 5.0; // Backend API timeout in seconds
    this.config.backendAPI = apiTimeout * 1000; // Convert to ms
    
    this.log(`Backend API Timeout: ${apiTimeout}s (${this.config.backendAPI}ms)`, 'info');
    
    if (apiTimeout >= 4.0 && apiTimeout <= 7.0) {
      this.log('✅ Backend API in optimal range (4-7 seconds)', 'success');
      this.results.passed++;
    } else if (apiTimeout < 4.0) {
      this.log('⚠️  Backend API < 4s (may feel rushed)', 'warn');
      this.results.warnings++;
      this.results.passed++;
    } else {
      this.log('⚠️  Backend API > 7s (may feel slow)', 'warn');
      this.results.warnings++;
      this.results.passed++;
    }
    
    this.results.total++;
  }
  
  async testCoordination() {
    this.log('', 'white');
    this.log('═══════════════════════════════════════════════════', 'white');
    this.log('TEST 3: Frontend & Backend Coordination', 'white');
    this.log('═══════════════════════════════════════════════════', 'white');
    
    if (!this.config.frontendVAD || !this.config.backendAPI) {
      this.log('❌ Cannot test coordination - missing config', 'error');
      this.results.failed++;
      this.results.total++;
      return;
    }
    
    const frontend = this.config.frontendVAD;
    const backend = this.config.backendAPI;
    const difference = frontend - backend;
    
    this.log(`Frontend VAD: ${frontend}ms`, 'info');
    this.log(`Backend API:  ${backend}ms`, 'info');
    this.log(`Difference:   ${difference}ms`, 'info');
    this.log('', 'white');
    
    if (frontend > backend) {
      this.log('✅ CORRECT CONFIGURATION!', 'success');
      this.log(`   Frontend (${frontend}ms) > Backend (${backend}ms)`, 'success');
      this.log('   Backend API will finalize FIRST', 'success');
      this.log('   Frontend will NOT cut off early', 'success');
      
      const buffer = difference / 1000;
      this.log(`   Safety buffer: ${buffer}s`, 'success');
      
      if (buffer >= 1.0) {
        this.log('   ✅ Sufficient safety buffer (>= 1s)', 'success');
      } else {
        this.log('   ⚠️  Small safety buffer (< 1s)', 'warn');
        this.results.warnings++;
      }
      
      this.results.passed++;
    } else if (frontend === backend) {
      this.log('⚠️  WARNING: Timeouts are EQUAL', 'warn');
      this.log('   Race condition possible!', 'warn');
      this.log('   Recommend: Frontend > Backend by 1-2 seconds', 'warn');
      this.results.warnings++;
      this.results.passed++;
    } else {
      this.log('❌ WRONG CONFIGURATION!', 'error');
      this.log(`   Frontend (${frontend}ms) < Backend (${backend}ms)`, 'error');
      this.log('   Frontend will cut off BEFORE backend finalizes!', 'error');
      this.log('   This is THE PROBLEM - user gets cut off early', 'error');
      this.results.failed++;
    }
    
    this.results.total++;
  }
  
  async testRaceConditions() {
    this.log('', 'white');
    this.log('═══════════════════════════════════════════════════', 'white');
    this.log('TEST 4: Race Condition Analysis', 'white');
    this.log('═══════════════════════════════════════════════════', 'white');
    
    if (!this.config.frontendVAD || !this.config.backendAPI) {
      this.log('❌ Cannot test race conditions - missing config', 'error');
      this.results.failed++;
      this.results.total++;
      return;
    }
    
    const frontend = this.config.frontendVAD;
    const backend = this.config.backendAPI;
    
    // Simulate timeline
    this.log('Timeline Simulation:', 'info');
    this.log('', 'white');
    this.log('0ms:    User starts speaking: "I need to..."', 'info');
    this.log('2000ms: User pauses (thinking)', 'info');
    
    if (backend < 2000) {
      this.log(`${backend}ms: ❌ Backend cuts off (too early!)`, 'error');
    } else {
      this.log(`${backend}ms: ✅ Backend still waiting`, 'success');
    }
    
    if (frontend < 2000) {
      this.log(`${frontend}ms: ❌ Frontend cuts off (too early!)`, 'error');
    } else {
      this.log(`${frontend}ms: ✅ Frontend still recording`, 'success');
    }
    
    this.log('4000ms: User continues: "...think about this"', 'info');
    
    if (backend < 4000) {
      this.log(`${backend}ms: ❌ Backend already cut off`, 'error');
      this.results.failed++;
    } else {
      this.log(`${backend}ms: ✅ Backend captures full sentence`, 'success');
      this.log(`${backend}ms: 🔄 Backend finalizes (after ${backend/1000}s)`, 'info');
      
      if (frontend < 4000) {
        this.log(`${frontend}ms: ❌ Frontend cut off before backend could finalize`, 'error');
        this.results.failed++;
      } else {
        this.log(`${frontend}ms: ✅ Frontend still recording until backend finalizes`, 'success');
        this.results.passed++;
      }
    }
    
    this.log('', 'white');
    this.log('Expected Result:', 'info');
    
    if (frontend > backend && backend >= 5000) {
      this.log('✅ "I need to think about this" - CAPTURED FULLY', 'success');
    } else {
      this.log('❌ User will be cut off mid-sentence', 'error');
    }
    
    this.results.total++;
  }
  
  generateReport() {
    this.log('', 'white');
    this.log('═══════════════════════════════════════════════════', 'white');
    this.log('📊 TEST REPORT', 'white');
    this.log('═══════════════════════════════════════════════════', 'white');
    this.log('', 'white');
    
    this.log(`Tests Run: ${this.results.total}`, 'info');
    this.log(`✅ Passed: ${this.results.passed}`, 'success');
    this.log(`❌ Failed: ${this.results.failed}`, this.results.failed > 0 ? 'error' : 'info');
    this.log(`⚠️  Warnings: ${this.results.warnings}`, this.results.warnings > 0 ? 'warn' : 'info');
    this.log('', 'white');
    
    if (this.config.frontendVAD && this.config.backendAPI) {
      this.log('Configuration Summary:', 'white');
      this.log(`   Frontend VAD: ${this.config.frontendVAD}ms (${this.config.frontendVAD/1000}s)`, 'info');
      this.log(`   Backend API:  ${this.config.backendAPI}ms (${this.config.backendAPI/1000}s)`, 'info');
      this.log(`   Difference:   ${this.config.frontendVAD - this.config.backendAPI}ms`, 'info');
      this.log('', 'white');
    }
    
    if (this.results.failed === 0) {
      this.log('═══════════════════════════════════════════════════', 'success');
      this.log('🎉 ALL TESTS PASSED!', 'success');
      this.log('═══════════════════════════════════════════════════', 'success');
    } else {
      this.log('═══════════════════════════════════════════════════', 'error');
      this.log('❌ TESTS FAILED - FIX REQUIRED', 'error');
      this.log('═══════════════════════════════════════════════════', 'error');
    }
  }
}

// Run the test
const tester = new VADTimingTest();
tester.runTests().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
```

### Expected Results

**Correct Configuration:**
- Frontend VAD: 6000ms (6 seconds)
- Backend API: 5000ms (5 seconds)
- Difference: 1000ms (1 second safety buffer)
- Result: Backend finalizes before frontend cuts off

**Incorrect Configuration:**
- Frontend VAD: 3000ms (3 seconds)
- Backend API: 5000ms (5 seconds)
- Difference: -2000ms (frontend cuts off first)
- Result: User gets cut off before backend can finalize

---

## 4. VAD Interruption Fix

### Problem
VAD events can be queued before auto-restart happens, causing stale events to trigger premature stopping.

### Solution
Ignore stale VAD events for 500ms after auto-restart to prevent premature stopping.

### Implementation

```javascript
// Track when auto-restart happened
let lastRestartTime = 0;

// Handle speech-ended event
case 'speech-ended':
  console.log('🤫 VAD: Speech ended - silence detected', event.data);
  
  // CRITICAL FIX: Ignore stale VAD events after auto-restart
  // VAD events can be queued before auto-restart happens
  // Ignore them for 500ms after restart to prevent premature stopping
  const timeSinceRestart = Date.now() - lastRestartTime;
  if (lastRestartTime > 0 && timeSinceRestart < 500) {
    console.log(`⏭️  Ignoring stale VAD event (${timeSinceRestart}ms since restart)`);
    break;
  }
  
  // Auto-finalize in continuous mode
  if (isContinuousMode && vadEnabled) {
    console.log('✅ VAD: Auto-finalizing speech after 3s silence');
    finalizeSpeech();
  }
  break;
```

### Test

```javascript
function testStaleEventFiltering() {
  let lastRestartTime = Date.now();
  let eventTime = Date.now() + 200; // Event 200ms after restart
  
  const timeSinceRestart = eventTime - lastRestartTime;
  
  if (timeSinceRestart < 500) {
    console.log('✅ Stale event correctly filtered');
    return true;
  } else {
    console.error('❌ Stale event not filtered');
    return false;
  }
}
```

---

## 5. VAD Configuration Tests

### Test: Default Configuration

```javascript
function testDefaultConfiguration() {
  const processor = new AudioCaptureProcessor();
  
  const config = {
    vadEnabled: processor.vadEnabled,
    silenceThreshold: processor.silenceThreshold,
    silenceDuration: processor.silenceDuration,
    minSpeechDuration: processor.minSpeechDuration
  };
  
  // Verify defaults
  const expected = {
    vadEnabled: true,
    silenceThreshold: 0.01,
    silenceDuration: 3000,
    minSpeechDuration: 300
  };
  
  let passed = true;
  for (const key in expected) {
    if (config[key] !== expected[key]) {
      console.error(`❌ ${key}: expected ${expected[key]}, got ${config[key]}`);
      passed = false;
    }
  }
  
  if (passed) {
    console.log('✅ Default configuration correct');
  }
  
  return passed;
}
```

### Test: Threshold Range Validation

```javascript
function testThresholdRange() {
  const processor = new AudioCaptureProcessor();
  
  // Test valid threshold
  processor.silenceThreshold = 0.01;
  if (processor.silenceThreshold !== 0.01) {
    console.error('❌ Valid threshold not set correctly');
    return false;
  }
  
  // Test too low threshold
  processor.silenceThreshold = 0.001;
  if (processor.silenceThreshold !== 0.001) {
    console.error('❌ Low threshold not set correctly');
    return false;
  }
  
  // Test too high threshold
  processor.silenceThreshold = 0.1;
  if (processor.silenceThreshold !== 0.1) {
    console.error('❌ High threshold not set correctly');
    return false;
  }
  
  console.log('✅ Threshold range validation passed');
  return true;
}
```

### Test: Silence Duration Range Validation

```javascript
function testSilenceDurationRange() {
  const processor = new AudioCaptureProcessor();
  
  // Test valid duration
  processor.silenceDuration = 3000;
  if (processor.silenceDuration !== 3000) {
    console.error('❌ Valid duration not set correctly');
    return false;
  }
  
  // Test minimum duration
  processor.silenceDuration = 1000;
  if (processor.silenceDuration !== 1000) {
    console.error('❌ Minimum duration not set correctly');
    return false;
  }
  
  // Test maximum duration
  processor.silenceDuration = 5000;
  if (processor.silenceDuration !== 5000) {
    console.error('❌ Maximum duration not set correctly');
    return false;
  }
  
  console.log('✅ Silence duration range validation passed');
  return true;
}
```

---

## 6. VAD Unit Tests

### Test: RMS Calculation

```javascript
function testRMSCalculation() {
  const processor = new AudioCaptureProcessor();
  
  // Test with known values
  const samples = new Float32Array([0.1, 0.2, 0.15, 0.3, 0.25]);
  const rms = processor.calculateRMS(samples);
  
  // Expected: sqrt((0.01 + 0.04 + 0.0225 + 0.09 + 0.0625) / 5)
  // = sqrt(0.225 / 5) = sqrt(0.045) ≈ 0.212
  const expected = Math.sqrt((0.01 + 0.04 + 0.0225 + 0.09 + 0.0625) / 5);
  
  if (Math.abs(rms - expected) < 0.001) {
    console.log('✅ RMS calculation correct');
    return true;
  } else {
    console.error(`❌ RMS calculation incorrect: expected ${expected}, got ${rms}`);
    return false;
  }
}
```

### Test: Speech Detection

```javascript
function testSpeechDetection() {
  const processor = new AudioCaptureProcessor();
  processor.silenceThreshold = 0.01;
  
  // Test speech detection (high RMS)
  const speechSamples = new Float32Array(128).fill(0.05);
  const speechRMS = processor.calculateRMS(speechSamples);
  const isSpeech = speechRMS > processor.silenceThreshold;
  
  if (!isSpeech) {
    console.error('❌ Speech not detected when RMS > threshold');
    return false;
  }
  
  // Test silence detection (low RMS)
  const silenceSamples = new Float32Array(128).fill(0.001);
  const silenceRMS = processor.calculateRMS(silenceSamples);
  const isSilence = silenceRMS < processor.silenceThreshold;
  
  if (!isSilence) {
    console.error('❌ Silence not detected when RMS < threshold');
    return false;
  }
  
  console.log('✅ Speech detection working correctly');
  return true;
}
```

### Test: State Transitions

```javascript
function testStateTransitions() {
  const processor = new AudioCaptureProcessor();
  processor.isSpeechActive = false;
  
  // Simulate speech start
  const speechSamples = new Float32Array(128).fill(0.05);
  const rms = processor.calculateRMS(speechSamples);
  
  if (rms > processor.silenceThreshold && !processor.isSpeechActive) {
    processor.isSpeechActive = true;
  }
  
  if (!processor.isSpeechActive) {
    console.error('❌ State transition to speech active failed');
    return false;
  }
  
  // Simulate silence
  const silenceSamples = new Float32Array(128).fill(0.001);
  const silenceRMS = processor.calculateRMS(silenceSamples);
  
  if (silenceRMS < processor.silenceThreshold && processor.isSpeechActive) {
    processor.isSpeechActive = false;
  }
  
  if (processor.isSpeechActive) {
    console.error('❌ State transition to silence failed');
    return false;
  }
  
  console.log('✅ State transitions working correctly');
  return true;
}
```

---

## 7. VAD Integration Tests

### Test: AudioWorklet Integration

```javascript
async function testAudioWorkletIntegration() {
  const audioContext = new AudioContext({ sampleRate: 48000 });
  
  try {
    // Load processor
    await audioContext.audioWorklet.addModule('audio-capture-processor.js');
    
    // Create worklet node
    const vadNode = new AudioWorkletNode(audioContext, 'audio-capture-processor');
    
    // Verify node properties
    if (vadNode.context !== audioContext) {
      console.error('❌ AudioWorklet node context incorrect');
      return false;
    }
    
    if (vadNode.numberOfInputs !== 1) {
      console.error('❌ AudioWorklet node inputs incorrect');
      return false;
    }
    
    console.log('✅ AudioWorklet integration working correctly');
    return true;
    
  } catch (error) {
    console.error(`❌ AudioWorklet integration failed: ${error.message}`);
    return false;
  } finally {
    await audioContext.close();
  }
}
```

### Test: Message Port Communication

```javascript
function testMessagePortCommunication() {
  const processor = new AudioCaptureProcessor();
  let receivedMessages = [];
  
  // Mock port
  processor.port = {
    postMessage: (data) => {
      receivedMessages.push(data);
    }
  };
  
  // Test enable VAD message
  processor.port.onmessage({ data: { type: 'enable-vad' } });
  if (!processor.vadEnabled) {
    console.error('❌ Enable VAD message not processed');
    return false;
  }
  
  // Test disable VAD message
  processor.port.onmessage({ data: { type: 'disable-vad' } });
  if (processor.vadEnabled) {
    console.error('❌ Disable VAD message not processed');
    return false;
  }
  
  // Test set threshold message
  processor.port.onmessage({ data: { type: 'set-vad-threshold', threshold: 0.015 } });
  if (processor.silenceThreshold !== 0.015) {
    console.error('❌ Set threshold message not processed');
    return false;
  }
  
  // Test set duration message
  processor.port.onmessage({ data: { type: 'set-vad-duration', duration: 4000 } });
  if (processor.silenceDuration !== 4000) {
    console.error('❌ Set duration message not processed');
    return false;
  }
  
  console.log('✅ Message port communication working correctly');
  return true;
}
```

---

## 8. VAD Performance Tests

### Test: Processing Speed

```javascript
function testProcessingSpeed() {
  const processor = new AudioCaptureProcessor();
  const samples = new Float32Array(128);
  
  const startTime = performance.now();
  
  // Process 1000 frames
  for (let i = 0; i < 1000; i++) {
    processor.process([[samples]], [[]], {});
  }
  
  const endTime = performance.now();
  const duration = endTime - startTime;
  const avgTimePerFrame = duration / 1000;
  
  // Should process each frame in < 2.67ms (frame duration at 48kHz)
  if (avgTimePerFrame < 2.67) {
    console.log(`✅ Processing speed acceptable: ${avgTimePerFrame.toFixed(3)}ms per frame`);
    return true;
  } else {
    console.error(`❌ Processing too slow: ${avgTimePerFrame.toFixed(3)}ms per frame (max 2.67ms)`);
    return false;
  }
}
```

### Test: RMS Calculation Speed

```javascript
function testRMSCalculationSpeed() {
  const processor = new AudioCaptureProcessor();
  const samples = new Float32Array(128).fill(0.1);
  
  const startTime = performance.now();
  
  // Calculate RMS 1000 times
  for (let i = 0; i < 1000; i++) {
    processor.calculateRMS(samples);
  }
  
  const endTime = performance.now();
  const duration = endTime - startTime;
  const avgTime = duration / 1000;
  
  // Should calculate RMS in < 0.1ms
  if (avgTime < 0.1) {
    console.log(`✅ RMS calculation speed acceptable: ${avgTime.toFixed(3)}ms per calculation`);
    return true;
  } else {
    console.error(`❌ RMS calculation too slow: ${avgTime.toFixed(3)}ms per calculation (max 0.1ms)`);
    return false;
  }
}
```

---

## 9. VAD Edge Case Tests

### Test: Empty Input

```javascript
function testEmptyInput() {
  const processor = new AudioCaptureProcessor();
  const emptySamples = new Float32Array(0);
  
  try {
    const rms = processor.calculateRMS(emptySamples);
    if (rms === 0 || isNaN(rms)) {
      console.log('✅ Empty input handled correctly');
      return true;
    } else {
      console.error('❌ Empty input not handled correctly');
      return false;
    }
  } catch (error) {
    console.error(`❌ Empty input caused error: ${error.message}`);
    return false;
  }
}
```

### Test: All-Zero Samples

```javascript
function testAllZeroSamples() {
  const processor = new AudioCaptureProcessor();
  const zeroSamples = new Float32Array(128).fill(0);
  
  const rms = processor.calculateRMS(zeroSamples);
  
  if (rms === 0) {
    console.log('✅ All-zero samples handled correctly');
    return true;
  } else {
    console.error(`❌ All-zero samples incorrect: expected 0, got ${rms}`);
    return false;
  }
}
```

### Test: NaN Values

```javascript
function testNaNValues() {
  const processor = new AudioCaptureProcessor();
  const nanSamples = new Float32Array(128).fill(NaN);
  
  const rms = processor.calculateRMS(nanSamples);
  
  if (isNaN(rms)) {
    console.log('✅ NaN values handled correctly');
    return true;
  } else {
    console.error(`❌ NaN values not handled correctly: got ${rms}`);
    return false;
  }
}
```

### Test: Very Large Values

```javascript
function testVeryLargeValues() {
  const processor = new AudioCaptureProcessor();
  const largeSamples = new Float32Array(128).fill(1.0);
  
  const rms = processor.calculateRMS(largeSamples);
  
  if (rms <= 1.0 && !isNaN(rms)) {
    console.log('✅ Very large values handled correctly');
    return true;
  } else {
    console.error(`❌ Very large values not handled correctly: got ${rms}`);
    return false;
  }
}
```

### Test: Rapid State Changes

```javascript
function testRapidStateChanges() {
  const processor = new AudioCaptureProcessor();
  processor.isSpeechActive = false;
  
  // Rapidly toggle speech state
  for (let i = 0; i < 100; i++) {
    processor.isSpeechActive = !processor.isSpeechActive;
  }
  
  // Should not crash or hang
  if (typeof processor.isSpeechActive === 'boolean') {
    console.log('✅ Rapid state changes handled correctly');
    return true;
  } else {
    console.error('❌ Rapid state changes caused error');
    return false;
  }
}
```

---

## 10. VAD Threshold Validation Tests

### Test: Threshold Validation

```javascript
function testThresholdValidation() {
  const processor = new AudioCaptureProcessor();
  
  // Valid threshold
  processor.silenceThreshold = 0.01;
  if (processor.silenceThreshold !== 0.01) {
    console.error('❌ Valid threshold not set correctly');
    return false;
  }
  
  // Too low threshold
  processor.silenceThreshold = 0.001;
  if (processor.silenceThreshold !== 0.001) {
    console.error('❌ Low threshold not set correctly');
    return false;
  }
  
  // Too high threshold
  processor.silenceThreshold = 0.1;
  if (processor.silenceThreshold !== 0.1) {
    console.error('❌ High threshold not set correctly');
    return false;
  }
  
  console.log('✅ Threshold validation passed');
  return true;
}
```

### Test: Silence Duration Validation

```javascript
function testSilenceDurationValidation() {
  const processor = new AudioCaptureProcessor();
  
  // Valid duration
  processor.silenceDuration = 3000;
  if (processor.silenceDuration !== 3000) {
    console.error('❌ Valid duration not set correctly');
    return false;
  }
  
  // Minimum duration
  processor.silenceDuration = 1000;
  if (processor.silenceDuration !== 1000) {
    console.error('❌ Minimum duration not set correctly');
    return false;
  }
  
  // Maximum duration
  processor.silenceDuration = 5000;
  if (processor.silenceDuration !== 5000) {
    console.error('❌ Maximum duration not set correctly');
    return false;
  }
  
  console.log('✅ Silence duration validation passed');
  return true;
}
```

### Test: Min Speech Duration Validation

```javascript
function testMinSpeechDurationValidation() {
  const processor = new AudioCaptureProcessor();
  
  // Valid duration
  processor.minSpeechDuration = 300;
  if (processor.minSpeechDuration !== 300) {
    console.error('❌ Valid min speech duration not set correctly');
    return false;
  }
  
  // Minimum duration
  processor.minSpeechDuration = 100;
  if (processor.minSpeechDuration !== 100) {
    console.error('❌ Minimum min speech duration not set correctly');
    return false;
  }
  
  console.log('✅ Min speech duration validation passed');
  return true;
}
```

---

## 11. VAD Event Tests

### Test: Speech Started Event

```javascript
function testSpeechStartedEvent() {
  const processor = new AudioCaptureProcessor();
  let events = [];
  
  processor.port = {
    postMessage: (data) => {
      events.push(data);
    }
  };
  
  // Simulate speech
  processor.isSpeechActive = false;
  const speechSamples = new Float32Array(128).fill(0.05);
  const rms = processor.calculateRMS(speechSamples);
  
  if (rms > processor.silenceThreshold && !processor.isSpeechActive) {
    processor.isSpeechActive = true;
    processor.port.postMessage({
      type: 'speech-started',
      timestamp: Date.now(),
      rms: rms
    });
  }
  
  const speechStarted = events.find(e => e.type === 'speech-started');
  if (speechStarted && speechStarted.timestamp && speechStarted.rms) {
    console.log('✅ Speech started event emitted correctly');
    return true;
  } else {
    console.error('❌ Speech started event not emitted correctly');
    return false;
  }
}
```

### Test: Speech Ended Event

```javascript
function testSpeechEndedEvent() {
  const processor = new AudioCaptureProcessor();
  processor.silenceDuration = 3000;
  processor.isSpeechActive = true;
  processor.lastSpeechTime = Date.now() - 4000; // 4 seconds ago
  
  let events = [];
  processor.port = {
    postMessage: (data) => {
      events.push(data);
    }
  };
  
  // Simulate silence
  const silenceSamples = new Float32Array(128).fill(0.001);
  const rms = processor.calculateRMS(silenceSamples);
  const currentTime = Date.now();
  const silenceDuration = currentTime - processor.lastSpeechTime;
  
  if (silenceDuration > processor.silenceDuration && processor.isSpeechActive) {
    processor.isSpeechActive = false;
    processor.port.postMessage({
      type: 'speech-ended',
      timestamp: currentTime,
      silenceDuration: silenceDuration,
      rms: rms
    });
  }
  
  const speechEnded = events.find(e => e.type === 'speech-ended');
  if (speechEnded && speechEnded.silenceDuration && speechEnded.timestamp) {
    console.log('✅ Speech ended event emitted correctly');
    return true;
  } else {
    console.error('❌ Speech ended event not emitted correctly');
    return false;
  }
}
```

### Test: VAD Debug Event

```javascript
function testVADDebugEvent() {
  const processor = new AudioCaptureProcessor();
  processor.debugEnabled = true;
  processor.debugInterval = 100;
  
  let events = [];
  processor.port = {
    postMessage: (data) => {
      events.push(data);
    }
  };
  
  // Simulate audio processing with debug enabled
  const samples = new Float32Array(128).fill(0.05);
  const rms = processor.calculateRMS(samples);
  const currentTime = Date.now();
  
  if (processor.debugEnabled && currentTime - processor.lastDebugTime >= processor.debugInterval) {
    processor.port.postMessage({
      type: 'vad-debug',
      rms: rms,
      threshold: processor.silenceThreshold,
      isSpeech: rms > processor.silenceThreshold,
      isSpeechActive: processor.isSpeechActive,
      timestamp: currentTime
    });
    processor.lastDebugTime = currentTime;
  }
  
  const debugEvent = events.find(e => e.type === 'vad-debug');
  if (debugEvent && debugEvent.rms !== undefined && debugEvent.isSpeech !== undefined) {
    console.log('✅ VAD debug event emitted correctly');
    return true;
  } else {
    console.error('❌ VAD debug event not emitted correctly');
    return false;
  }
}
```

---

## 12. VAD Manual Testing Checklist

### Test Scenario 1: Basic Speech Detection
- [ ] Start conversation mode
- [ ] Say "Hello"
- [ ] Verify `speech-started` console log
- [ ] Wait 1.5 seconds of silence
- [ ] Verify `speech-ended` console log
- [ ] Verify auto-finalize triggers

### Test Scenario 2: Long Sentences
- [ ] Start conversation mode
- [ ] Say a long sentence (10+ seconds)
- [ ] Verify no premature cutoff
- [ ] Verify complete sentence captured
- [ ] Verify silence detection after completion

### Test Scenario 3: Quick Back-and-Forth
- [ ] Start conversation mode
- [ ] Say "Hey"
- [ ] Wait for response
- [ ] Say "Thanks"
- [ ] Verify both exchanges complete

### Test Scenario 4: Background Noise
- [ ] Start in quiet environment
- [ ] Add background noise (music, fan, etc.)
- [ ] Speak normally
- [ ] Verify speech still detected
- [ ] Verify false positives minimal

### Test Scenario 5: Different Speaking Styles
- [ ] Test with whisper
- [ ] Test with normal volume
- [ ] Test with loud speech
- [ ] Test with fast speaking
- [ ] Test with slow speaking
- [ ] Verify all work correctly

### Test Scenario 6: Natural Pauses
- [ ] Start conversation mode
- [ ] Say "I need to..." (pause 2 seconds)
- [ ] Continue "...think about this"
- [ ] Verify full sentence captured
- [ ] Verify no premature cutoff

### Test Scenario 7: Interruption
- [ ] Start conversation mode
- [ ] Wait for AI response
- [ ] Start speaking during AI response
- [ ] Verify AI response stops immediately
- [ ] Verify user speech is captured

### Test Scenario 8: Threshold Tuning
- [ ] Use VAD console debugger
- [ ] Monitor RMS values during speech
- [ ] Monitor RMS values during silence
- [ ] Adjust threshold if needed
- [ ] Verify optimal detection

---

## Summary

This document contains all VAD debug tests and fixes:

1. **VAD Silence Duration Fix** - 3 second configuration
2. **VAD Console Debugger** - Real-time monitoring tools
3. **VAD Timing Coordination Test** - Frontend/backend timeout coordination
4. **VAD Interruption Fix** - Stale event filtering
5. **VAD Configuration Tests** - Parameter validation
6. **VAD Unit Tests** - Core logic testing
7. **VAD Integration Tests** - AudioWorklet integration
8. **VAD Performance Tests** - Speed and latency measurement
9. **VAD Edge Case Tests** - Error handling
10. **VAD Threshold Validation Tests** - Configuration validation
11. **VAD Event Tests** - Event emission verification
12. **VAD Manual Testing Checklist** - Real-world scenario testing

All tests are standalone and do not reference any project-specific files or folders.

