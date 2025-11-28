/**
 * Audio Playback Debugger - Comprehensive Live Debugging Tool
 * 
 * Debugs audio playback issues in end-to-end tests:
 * - Verifies WAV file integrity
 * - Tests multiple playback methods
 * - Validates audio format
 * - Provides detailed diagnostics
 * 
 * Based on: @aUdIoWoRkLeT dOcS.md and @aUdIo PrOcEsSiNg.md
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';
import { performance } from 'perf_hooks';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class AudioPlaybackDebugger {
  constructor() {
    this.results = {
      timestamp: new Date().toISOString(),
      tests: [],
      errors: [],
      warnings: [],
      playbackMethods: []
    };
  }

  log(message, level = 'INFO') {
    const colors = {
      INFO: '\x1b[36m',
      SUCCESS: '\x1b[32m',
      WARN: '\x1b[33m',
      ERROR: '\x1b[31m',
      RESET: '\x1b[0m'
    };
    
    const color = colors[level] || colors.RESET;
    console.log(`${color}[${level}] ${message}${colors.RESET}`);
    
    if (level === 'ERROR') {
      this.results.errors.push({ message, timestamp: new Date().toISOString() });
    } else if (level === 'WARN') {
      this.results.warnings.push({ message, timestamp: new Date().toISOString() });
    }
  }

  /**
   * Test 1: Verify WAV file exists and is readable
   */
  async testFileExists(filePath) {
    this.log('\n=== TEST 1: File Existence Check ===', 'INFO');
    const test = { name: 'File Existence', status: 'RUNNING', startTime: performance.now() };
    
    try {
      if (!fs.existsSync(filePath)) {
        test.status = 'FAILED';
        test.error = `File not found: ${filePath}`;
        this.log(`❌ File not found: ${filePath}`, 'ERROR');
        this.results.tests.push(test);
        return false;
      }
      
      const stats = fs.statSync(filePath);
      test.fileSize = stats.size;
      test.status = 'PASSED';
      test.endTime = performance.now();
      test.duration = test.endTime - test.startTime;
      
      this.log(`✅ File exists: ${filePath}`, 'SUCCESS');
      this.log(`   Size: ${(stats.size / 1024).toFixed(2)} KB`, 'INFO');
      
      this.results.tests.push(test);
      return true;
      
    } catch (error) {
      test.status = 'FAILED';
      test.error = error.message;
      this.log(`❌ File check failed: ${error.message}`, 'ERROR');
      this.results.tests.push(test);
      return false;
    }
  }

  /**
   * Test 2: Validate WAV file format using ffprobe
   */
  async testWAVFormat(filePath) {
    this.log('\n=== TEST 2: WAV Format Validation ===', 'INFO');
    const test = { name: 'WAV Format', status: 'RUNNING', startTime: performance.now() };
    
    return new Promise((resolve) => {
      const ffprobe = spawn('ffprobe', [
        '-v', 'quiet',
        '-print_format', 'json',
        '-show_format',
        '-show_streams',
        filePath
      ]);
      
      let output = '';
      let errorOutput = '';
      
      ffprobe.stdout.on('data', (data) => {
        output += data.toString();
      });
      
      ffprobe.stderr.on('data', (data) => {
        errorOutput += data.toString();
      });
      
      ffprobe.on('close', (code) => {
        if (code !== 0) {
          test.status = 'FAILED';
          test.error = `ffprobe failed: ${errorOutput}`;
          this.log(`❌ ffprobe failed: ${errorOutput}`, 'ERROR');
          this.results.tests.push(test);
          resolve(false);
          return;
        }
        
        try {
          const info = JSON.parse(output);
          const stream = info.streams?.[0];
          const format = info.format;
          
          if (!stream) {
            test.status = 'FAILED';
            test.error = 'No audio stream found';
            this.log('❌ No audio stream found in file', 'ERROR');
            this.results.tests.push(test);
            resolve(false);
            return;
          }
          
          // Validate format
          const checks = {
            codec: stream.codec_name === 'pcm_s16le',
            sampleRate: stream.sample_rate === '48000' || stream.sample_rate === 48000,
            channels: stream.channels === 1,
            bitDepth: stream.bits_per_sample === 16,
            duration: format.duration && parseFloat(format.duration) > 0
          };
          
          test.format = {
            codec: stream.codec_name,
            sampleRate: stream.sample_rate,
            channels: stream.channels,
            bitDepth: stream.bits_per_sample,
            duration: format.duration
          };
          
          this.log(`✅ Codec: ${stream.codec_name}`, checks.codec ? 'SUCCESS' : 'WARN');
          this.log(`✅ Sample Rate: ${stream.sample_rate} Hz`, checks.sampleRate ? 'SUCCESS' : 'WARN');
          this.log(`✅ Channels: ${stream.channels}`, checks.channels ? 'SUCCESS' : 'WARN');
          this.log(`✅ Bit Depth: ${stream.bits_per_sample}-bit`, checks.bitDepth ? 'SUCCESS' : 'WARN');
          this.log(`✅ Duration: ${parseFloat(format.duration).toFixed(2)}s`, checks.duration ? 'SUCCESS' : 'WARN');
          
          const allPassed = Object.values(checks).every(v => v === true);
          test.status = allPassed ? 'PASSED' : 'FAILED';
          test.endTime = performance.now();
          test.duration = test.endTime - test.startTime;
          
          this.results.tests.push(test);
          resolve(allPassed);
          
        } catch (error) {
          test.status = 'FAILED';
          test.error = `Parse error: ${error.message}`;
          this.log(`❌ Failed to parse ffprobe output: ${error.message}`, 'ERROR');
          this.results.tests.push(test);
          resolve(false);
        }
      });
    });
  }

  /**
   * Test 3: Play audio using ffplay (with visible window)
   */
  async testPlaybackFFPlay(filePath) {
    this.log('\n=== TEST 3: Audio Playback (ffplay) ===', 'INFO');
    this.log('   Playing audio with ffplay (window should appear)...', 'INFO');
    
    const test = { name: 'FFPlay Playback', status: 'RUNNING', startTime: performance.now() };
    
    return new Promise((resolve) => {
      const ffplay = spawn('ffplay', [
        '-window_title', 'Audio Playback Test',
        '-autoexit',
        '-loglevel', 'info',
        filePath
      ], {
        stdio: 'inherit' // Show output so user can see it
      });
      
      ffplay.on('close', (code) => {
        test.endTime = performance.now();
        test.duration = test.endTime - test.startTime;
        
        if (code === 0) {
          test.status = 'PASSED';
          this.log('✅ ffplay playback completed successfully', 'SUCCESS');
          this.log('   Did you hear the audio?', 'INFO');
        } else {
          test.status = 'FAILED';
          test.error = `ffplay exited with code ${code}`;
          this.log(`❌ ffplay exited with code ${code}`, 'ERROR');
        }
        
        this.results.tests.push(test);
        this.results.playbackMethods.push({ method: 'ffplay', success: code === 0 });
        resolve(code === 0);
      });
      
      ffplay.on('error', (error) => {
        test.endTime = performance.now();
        test.duration = test.endTime - test.startTime;
        test.status = 'FAILED';
        test.error = error.message;
        
        if (error.code === 'ENOENT') {
          this.log('❌ ffplay not found. Install FFmpeg to use this playback method.', 'ERROR');
        } else {
          this.log(`❌ ffplay error: ${error.message}`, 'ERROR');
        }
        
        this.results.tests.push(test);
        this.results.playbackMethods.push({ method: 'ffplay', success: false, error: error.message });
        resolve(false);
      });
    });
  }

  /**
   * Test 4: Play audio using Windows native player
   */
  async testPlaybackWindows(filePath) {
    this.log('\n=== TEST 4: Audio Playback (Windows Native) ===', 'INFO');
    this.log('   Opening audio file with Windows Media Player...', 'INFO');
    
    const test = { name: 'Windows Playback', status: 'RUNNING', startTime: performance.now() };
    
    return new Promise((resolve) => {
      // Use Windows start command to open with default player
      const player = spawn('cmd', ['/c', 'start', '/wait', filePath], {
        shell: true
      });
      
      player.on('close', (code) => {
        test.endTime = performance.now();
        test.duration = test.endTime - test.startTime;
        test.status = 'PASSED';
        
        this.log('✅ Windows player opened', 'SUCCESS');
        this.log('   Did you hear the audio?', 'INFO');
        
        this.results.tests.push(test);
        this.results.playbackMethods.push({ method: 'windows', success: true });
        resolve(true);
      });
      
      player.on('error', (error) => {
        test.endTime = performance.now();
        test.duration = test.endTime - test.startTime;
        test.status = 'FAILED';
        test.error = error.message;
        
        this.log(`❌ Windows player error: ${error.message}`, 'ERROR');
        
        this.results.tests.push(test);
        this.results.playbackMethods.push({ method: 'windows', success: false, error: error.message });
        resolve(false);
      });
    });
  }

  /**
   * Test 5: Verify audio data is not silent
   */
  async testAudioNotSilent(filePath) {
    this.log('\n=== TEST 5: Audio Content Check ===', 'INFO');
    const test = { name: 'Audio Content', status: 'RUNNING', startTime: performance.now() };
    
    try {
      const buffer = fs.readFileSync(filePath);
      
      // Parse WAV header to find data chunk
      let dataOffset = 0;
      let dataSize = 0;
      let offset = 12;
      
      while (offset < buffer.length - 8) {
        const chunkId = buffer.toString('ascii', offset, offset + 4);
        const chunkSize = buffer.readUInt32LE(offset + 4);
        
        if (chunkId === 'data') {
          dataOffset = offset + 8;
          dataSize = chunkSize;
          break;
        }
        
        offset += 8 + chunkSize;
      }
      
      if (dataSize === 0) {
        test.status = 'FAILED';
        test.error = 'No data chunk found';
        this.log('❌ No audio data chunk found', 'ERROR');
        this.results.tests.push(test);
        return false;
      }
      
      // Check if audio data is all zeros (silence)
      const audioData = buffer.slice(dataOffset, dataOffset + dataSize);
      let nonZeroSamples = 0;
      let totalSamples = 0;
      
      // Sample every 100th byte to check for non-zero values
      for (let i = 0; i < audioData.length; i += 100) {
        totalSamples++;
        if (audioData[i] !== 0 || (i + 1 < audioData.length && audioData[i + 1] !== 0)) {
          nonZeroSamples++;
        }
      }
      
      const silenceRatio = 1 - (nonZeroSamples / totalSamples);
      
      test.audioStats = {
        dataSize,
        nonZeroSamples,
        totalSamples,
        silenceRatio
      };
      
      if (silenceRatio > 0.95) {
        test.status = 'FAILED';
        test.error = 'Audio appears to be mostly silence';
        this.log(`❌ Audio is ${(silenceRatio * 100).toFixed(1)}% silent`, 'ERROR');
        this.results.tests.push(test);
        return false;
      }
      
      test.status = 'PASSED';
      test.endTime = performance.now();
      test.duration = test.endTime - test.startTime;
      
      this.log(`✅ Audio has content: ${((1 - silenceRatio) * 100).toFixed(1)}% non-silent`, 'SUCCESS');
      
      this.results.tests.push(test);
      return true;
      
    } catch (error) {
      test.status = 'FAILED';
      test.error = error.message;
      this.log(`❌ Audio content check failed: ${error.message}`, 'ERROR');
      this.results.tests.push(test);
      return false;
    }
  }

  /**
   * Generate comprehensive report
   */
  generateReport() {
    this.log('\n' + '='.repeat(80), 'INFO');
    this.log('📊 AUDIO PLAYBACK DEBUG REPORT', 'INFO');
    this.log('='.repeat(80), 'INFO');
    
    this.log(`\nTimestamp: ${this.results.timestamp}`, 'INFO');
    this.log(`Total Tests: ${this.results.tests.length}`, 'INFO');
    
    const passed = this.results.tests.filter(t => t.status === 'PASSED').length;
    const failed = this.results.tests.filter(t => t.status === 'FAILED').length;
    
    this.log(`✅ Passed: ${passed}`, 'SUCCESS');
    if (failed > 0) {
      this.log(`❌ Failed: ${failed}`, 'ERROR');
    }
    
    this.log(`\nErrors: ${this.results.errors.length}`, this.results.errors.length > 0 ? 'ERROR' : 'SUCCESS');
    this.log(`Warnings: ${this.results.warnings.length}`, this.results.warnings.length > 0 ? 'WARN' : 'SUCCESS');
    
    if (this.results.playbackMethods.length > 0) {
      this.log('\nPlayback Methods Tested:', 'INFO');
      this.results.playbackMethods.forEach(method => {
        const status = method.success ? '✅' : '❌';
        this.log(`  ${status} ${method.method}`, method.success ? 'SUCCESS' : 'ERROR');
        if (method.error) {
          this.log(`     Error: ${method.error}`, 'ERROR');
        }
      });
    }
    
    // Final status
    this.log('\n' + '='.repeat(80), 'INFO');
    if (failed === 0 && this.results.errors.length === 0) {
      this.log('✅ AUDIO PLAYBACK SYSTEM HEALTHY', 'SUCCESS');
    } else if (failed > 0) {
      this.log('❌ AUDIO PLAYBACK HAS ISSUES', 'ERROR');
    } else {
      this.log('⚠️  AUDIO PLAYBACK HAS WARNINGS', 'WARN');
    }
    this.log('='.repeat(80), 'INFO');
    
    // Save report
    const reportPath = path.join(__dirname, `audio-playback-debug-report-${Date.now()}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(this.results, null, 2));
    this.log(`\n📄 Report saved: ${reportPath}`, 'INFO');
    
    return this.results;
  }

  /**
   * Run all tests
   */
  async runAll(filePath) {
    this.log('🔧 Audio Playback Debugger Starting...\n', 'INFO');
    
    if (!filePath) {
      // Try to find the processed playback file
      const possiblePaths = [
        path.join(__dirname, '..', '..', 'test-voice-processed-playback.wav'),
        path.join(process.cwd(), 'test-voice-processed-playback.wav')
      ];
      
      for (const testPath of possiblePaths) {
        if (fs.existsSync(testPath)) {
          filePath = testPath;
          break;
        }
      }
    }
    
    if (!filePath || !fs.existsSync(filePath)) {
      this.log('❌ No audio file specified or file not found', 'ERROR');
      this.log('   Usage: node audio-playback-debugger.js <path-to-wav-file>', 'INFO');
      return this.generateReport();
    }
    
    this.log(`Testing audio file: ${filePath}\n`, 'INFO');
    
    await this.testFileExists(filePath);
    await this.testWAVFormat(filePath);
    await this.testAudioNotSilent(filePath);
    
    // Ask user which playback method to test
    this.log('\n📢 Playback Test Options:', 'INFO');
    this.log('   1. ffplay (FFmpeg player - recommended)', 'INFO');
    this.log('   2. Windows Media Player (native)', 'INFO');
    this.log('   3. Both', 'INFO');
    
    // For automated testing, try both
    await this.testPlaybackWindows(filePath);
    await this.testPlaybackFFPlay(filePath);
    
    return this.generateReport();
  }
}

// Run if executed directly
const audioDebugger = new AudioPlaybackDebugger();
const filePath = process.argv[2];
audioDebugger.runAll(filePath).then((results) => {
  const failed = results.tests.filter(t => t.status === 'FAILED').length;
  process.exit(failed > 0 || results.errors.length > 0 ? 1 : 0);
});

export { AudioPlaybackDebugger };

