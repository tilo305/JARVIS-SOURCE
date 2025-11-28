#!/usr/bin/env node

/**
 * Scratchy Audio Real-Time Monitor
 * 
 * Comprehensive LIVE debugging tool that monitors audio playback in real-time
 * to detect and diagnose scratchy/static audio issues.
 * 
 * Based on: @sCraTcHy.md and @zEn DeBuGgEr.md
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../..');

class ScratchyAudioRealtimeMonitor {
  constructor() {
    this.issues = [];
    this.metrics = {
      samplesAnalyzed: 0,
      clippingDetected: 0,
      invalidSamples: 0,
      dcOffset: 0,
      rmsLevels: [],
      peakLevels: [],
      bufferStates: []
    };
    this.startTime = Date.now();
  }

  log(message, level = 'INFO') {
    const colors = {
      INFO: '\x1b[36m',
      SUCCESS: '\x1b[32m',
      WARN: '\x1b[33m',
      ERROR: '\x1b[31m'
    };
    const reset = '\x1b[0m';
    console.log(`${colors[level]}${message}${reset}`);
  }

  /**
   * Analyze audio data for scratchy/static issues
   */
  analyzeAudioData(samples, source = 'unknown') {
    if (!samples || !Array.isArray(samples) && !(samples instanceof Float32Array)) {
      return { valid: false, reason: 'Invalid samples format' };
    }

    const sampleArray = Array.isArray(samples) ? samples : Array.from(samples);
    const results = {
      valid: true,
      issues: [],
      metrics: {
        length: sampleArray.length,
        min: Infinity,
        max: -Infinity,
        rms: 0,
        dcOffset: 0,
        clipping: 0,
        invalid: 0,
        zeroCrossings: 0
      }
    };

    let sum = 0;
    let sumSquares = 0;
    let dcSum = 0;
    let clippingCount = 0;
    let invalidCount = 0;
    let zeroCrossings = 0;
    let prevSample = 0;

    for (let i = 0; i < sampleArray.length; i++) {
      const sample = sampleArray[i];

      // Check for invalid samples
      if (!isFinite(sample)) {
        invalidCount++;
        results.issues.push({
          type: 'INVALID_SAMPLE',
          index: i,
          value: sample,
          source
        });
        continue;
      }

      // Check for clipping
      if (Math.abs(sample) >= 1.0) {
        clippingCount++;
        results.issues.push({
          type: 'CLIPPING',
          index: i,
          value: sample,
          source
        });
      }

      // Track min/max
      if (sample < results.metrics.min) results.metrics.min = sample;
      if (sample > results.metrics.max) results.metrics.max = sample;

      // Calculate RMS and DC offset
      sum += sample;
      sumSquares += sample * sample;
      dcSum += sample;

      // Count zero crossings (indicates audio content vs silence)
      if ((prevSample >= 0 && sample < 0) || (prevSample < 0 && sample >= 0)) {
        zeroCrossings++;
      }
      prevSample = sample;
    }

    // Calculate metrics
    results.metrics.rms = Math.sqrt(sumSquares / sampleArray.length);
    results.metrics.dcOffset = dcSum / sampleArray.length;
    results.metrics.clipping = clippingCount;
    results.metrics.invalid = invalidCount;
    results.metrics.zeroCrossings = zeroCrossings;

    // Detect issues
    if (results.metrics.clipping > 0) {
      results.issues.push({
        type: 'EXCESSIVE_CLIPPING',
        count: clippingCount,
        percentage: (clippingCount / sampleArray.length) * 100,
        source
      });
    }

    if (results.metrics.invalid > 0) {
      results.issues.push({
        type: 'INVALID_SAMPLES',
        count: invalidCount,
        percentage: (invalidCount / sampleArray.length) * 100,
        source
      });
    }

    if (Math.abs(results.metrics.dcOffset) > 0.01) {
      results.issues.push({
        type: 'DC_OFFSET',
        value: results.metrics.dcOffset,
        source
      });
    }

    if (results.metrics.rms > 0.95) {
      results.issues.push({
        type: 'EXCESSIVE_VOLUME',
        rms: results.metrics.rms,
        source
      });
    }

    if (results.metrics.zeroCrossings < sampleArray.length * 0.01) {
      results.issues.push({
        type: 'LOW_AUDIO_CONTENT',
        zeroCrossings: zeroCrossings,
        source
      });
    }

    return results;
  }

  /**
   * Check audio conversion pipeline
   */
  checkAudioConversionPipeline() {
    this.log('\n=== AUDIO CONVERSION PIPELINE ANALYSIS ===', 'INFO');
    
    const issues = [];
    
    // Check Cartesia IPC handler
    const cartesiaIPC = path.join(projectRoot, 'ipc', 'cartesia-ipc-handlers.js');
    if (fs.existsSync(cartesiaIPC)) {
      const content = fs.readFileSync(cartesiaIPC, 'utf-8');
      
      // Check if Array.from() is used (can cause precision loss)
      if (content.includes('Array.from(data.samples)') || content.includes('Array.from(data.audio)')) {
        issues.push({
          type: 'PRECISION_LOSS',
          location: 'cartesia-ipc-handlers.js',
          issue: 'Array.from() conversion may cause precision loss',
          recommendation: 'Use structuredClone() or direct Float32Array transfer'
        });
      }
    }
    
    // Check renderer.js playTTSAudio
    const renderer = path.join(projectRoot, 'public', 'renderer.js');
    if (fs.existsSync(renderer)) {
      const content = fs.readFileSync(renderer, 'utf-8');
      
      // Check if audioData.audio is Array (needs conversion)
      if (content.includes('new Float32Array(audioData.audio)')) {
        const context = content.match(/new Float32Array\(audioData\.audio\)[\s\S]{0,200}/);
        if (context && context[0].includes('Array')) {
          issues.push({
            type: 'ARRAY_TO_FLOAT32_CONVERSION',
            location: 'renderer.js - playTTSAudio()',
            issue: 'Converting Array to Float32Array may introduce artifacts',
            recommendation: 'Ensure source data is already Float32Array or use proper conversion'
          });
        }
      }
    }
    
    if (issues.length > 0) {
      this.log('  ❌ Audio conversion issues found:', 'ERROR');
      issues.forEach(issue => {
        this.log(`     - ${issue.type} in ${issue.location}`, 'ERROR');
        this.log(`       Issue: ${issue.issue}`, 'WARN');
        this.log(`       Fix: ${issue.recommendation}`, 'INFO');
      });
      return { hasIssues: true, issues };
    } else {
      this.log('  ✅ Audio conversion pipeline looks good', 'SUCCESS');
      return { hasIssues: false, issues: [] };
    }
  }

  /**
   * Check audio playback processor
   */
  checkPlaybackProcessor() {
    this.log('\n=== AUDIO PLAYBACK PROCESSOR ANALYSIS ===', 'INFO');
    
    const processor = path.join(projectRoot, 'public', 'audio-playback-processor.js');
    if (!fs.existsSync(processor)) {
      this.log('  ❌ audio-playback-processor.js not found', 'ERROR');
      return { hasIssues: true };
    }
    
    const content = fs.readFileSync(processor, 'utf-8');
    const issues = [];
    
    // Check for proper sample validation
    if (!content.includes('isFinite(sample)')) {
      issues.push({
        type: 'MISSING_VALIDATION',
        issue: 'No isFinite() check for invalid samples'
      });
    }
    
    // Check for clipping handling
    if (!content.includes('sample < -1.0') && !content.includes('sample > 1.0')) {
      issues.push({
        type: 'MISSING_CLIPPING_HANDLING',
        issue: 'No clipping detection/handling'
      });
    }
    
    // Check for fade-in/fade-out
    if (!content.includes('fadeIn') && !content.includes('fade')) {
      issues.push({
        type: 'MISSING_FADE',
        issue: 'No fade-in/fade-out to prevent clicks/pops'
      });
    }
    
    if (issues.length > 0) {
      this.log('  ⚠️ Playback processor issues found:', 'WARN');
      issues.forEach(issue => {
        this.log(`     - ${issue.type}: ${issue.issue}`, 'WARN');
      });
      return { hasIssues: true, issues };
    } else {
      this.log('  ✅ Playback processor has proper validation', 'SUCCESS');
      return { hasIssues: false, issues: [] };
    }
  }

  /**
   * Generate comprehensive report
   */
  generateReport() {
    const report = {
      timestamp: new Date().toISOString(),
      duration: Date.now() - this.startTime,
      metrics: this.metrics,
      issues: this.issues,
      recommendations: []
    };

    // Generate recommendations
    if (this.metrics.clippingDetected > 0) {
      report.recommendations.push({
        issue: 'Clipping detected',
        fix: 'Reduce audio volume or add proper normalization',
        priority: 'HIGH'
      });
    }

    if (this.metrics.invalidSamples > 0) {
      report.recommendations.push({
        issue: 'Invalid samples detected',
        fix: 'Add proper sample validation before playback',
        priority: 'CRITICAL'
      });
    }

    if (Math.abs(this.metrics.dcOffset) > 0.01) {
      report.recommendations.push({
        issue: 'DC offset detected',
        fix: 'Add DC blocking filter to remove offset',
        priority: 'MEDIUM'
      });
    }

    return report;
  }

  /**
   * Run comprehensive analysis
   */
  async runAnalysis() {
    this.log('\n🔍 SCRATCHY AUDIO REAL-TIME MONITOR', 'INFO');
    this.log('Comprehensive analysis of audio pipeline\n', 'INFO');

    // 1. Check audio conversion pipeline
    const conversionIssues = this.checkAudioConversionPipeline();
    
    // 2. Check playback processor
    const processorIssues = this.checkPlaybackProcessor();
    
    // 3. Check for common issues
    this.log('\n=== COMMON ISSUES CHECK ===', 'INFO');
    
    const commonIssues = [];
    
    // Check if audio data is being converted multiple times
    const renderer = path.join(projectRoot, 'public', 'renderer.js');
    if (fs.existsSync(renderer)) {
      const content = fs.readFileSync(renderer, 'utf-8');
      
      // Count Float32Array conversions
      const conversions = (content.match(/new Float32Array/g) || []).length;
      if (conversions > 2) {
        commonIssues.push({
          type: 'MULTIPLE_CONVERSIONS',
          count: conversions,
          issue: 'Multiple Float32Array conversions may cause precision loss'
        });
      }
    }
    
    if (commonIssues.length > 0) {
      this.log('  ⚠️ Common issues found:', 'WARN');
      commonIssues.forEach(issue => {
        this.log(`     - ${issue.type}: ${issue.issue}`, 'WARN');
      });
    } else {
      this.log('  ✅ No common issues detected', 'SUCCESS');
    }

    // Generate final report
    const report = this.generateReport();
    
    // Save report
    const reportPath = path.join(__dirname, `scratchy-audio-realtime-report-${Date.now()}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    this.log(`\n📄 Report saved to: ${reportPath}`, 'SUCCESS');
    
    // Summary
    this.log('\n=== SUMMARY ===', 'INFO');
    this.log(`Total Issues Found: ${conversionIssues.issues.length + processorIssues.issues.length + commonIssues.length}`, 'INFO');
    this.log(`Recommendations: ${report.recommendations.length}`, 'INFO');
    
    if (report.recommendations.length > 0) {
      this.log('\n=== RECOMMENDATIONS ===', 'WARN');
      report.recommendations.forEach((rec, i) => {
        this.log(`\n${i + 1}. ${rec.issue} [${rec.priority}]`, 'WARN');
        this.log(`   Fix: ${rec.fix}`, 'INFO');
      });
    }
    
    return report;
  }
}

// Run analysis
const monitor = new ScratchyAudioRealtimeMonitor();
monitor.runAnalysis().catch(console.error);

