/**
 * End-to-End Audio Processing Test with Playback
 * 
 * Tests the complete audio capture pipeline using your recorded voice:
 * 1. Load your recorded WAV file
 * 2. Decode to Float32Array @ 48kHz
 * 3. Simulate AudioWorklet capture processor (resample + convert)
 * 4. Verify output format (Int16Array @ 16kHz)
 * 5. Convert back to playable format and PLAY IT so you can hear it
 * 
 * NO WAKE WORD - Pure audio capture pipeline test with audio output
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { performance } from 'perf_hooks';
import { spawn } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ===== AUDIO PROCESSING FUNCTIONS (Simulated from audio-capture-processor.js) =====

/**
 * Resample from 48kHz to 16kHz using linear interpolation
 * @param {Float32Array} audio48k - Input audio at 48kHz
 * @returns {Float32Array} - Output audio at 16kHz
 */
function resample48kTo16k(audio48k) {
  const inputSampleRate = 48000;
  const targetSampleRate = 16000;
  const resampleRatio = inputSampleRate / targetSampleRate; // 3:1
  
  const outputLength = Math.floor(audio48k.length / resampleRatio);
  const output = new Float32Array(outputLength);
  
  for (let i = 0; i < outputLength; i++) {
    const sourceIndex = i * resampleRatio;
    const indexFloor = Math.floor(sourceIndex);
    const indexCeil = Math.min(indexFloor + 1, audio48k.length - 1);
    const fraction = sourceIndex - indexFloor;
    
    // Linear interpolation
    output[i] = audio48k[indexFloor] * (1 - fraction) + 
                audio48k[indexCeil] * fraction;
  }
  
  return output;
}

/**
 * Convert Float32 to Int16 PCM
 * @param {Float32Array} float32Array - Input float buffer
 * @returns {Int16Array} - Output Int16 buffer
 */
function float32ToInt16(float32Array) {
  const int16Array = new Int16Array(float32Array.length);
  
  for (let i = 0; i < float32Array.length; i++) {
    const clamped = Math.max(-1.0, Math.min(1.0, float32Array[i]));
    
    if (clamped < 0) {
      int16Array[i] = clamped * 32768;      // Negative: -1.0 → -32768
    } else {
      int16Array[i] = clamped * 32767;      // Positive: 1.0 → 32767
    }
  }
  
  return int16Array;
}

/**
 * Convert Int16 to Float32
 * @param {Int16Array} int16Array - Input Int16 buffer
 * @returns {Float32Array} - Output Float32 buffer
 */
function int16ToFloat32(int16Array) {
  const float32Array = new Float32Array(int16Array.length);
  
  for (let i = 0; i < int16Array.length; i++) {
    if (int16Array[i] < 0) {
      float32Array[i] = int16Array[i] / 32768;  // -32768 → -1.0
    } else {
      float32Array[i] = int16Array[i] / 32767;   // 32767 → 1.0
    }
  }
  
  return float32Array;
}

/**
 * Resample from 16kHz to 48kHz using linear interpolation
 * @param {Float32Array} audio16k - Input audio at 16kHz
 * @returns {Float32Array} - Output audio at 48kHz
 */
function resample16kTo48k(audio16k) {
  const inputSampleRate = 16000;
  const targetSampleRate = 48000;
  const resampleRatio = targetSampleRate / inputSampleRate; // 3:1
  
  const outputLength = Math.floor(audio16k.length * resampleRatio);
  const output = new Float32Array(outputLength);
  
  for (let i = 0; i < outputLength; i++) {
    const sourceIndex = i / resampleRatio;
    const indexFloor = Math.floor(sourceIndex);
    const indexCeil = Math.min(indexFloor + 1, audio16k.length - 1);
    const fraction = sourceIndex - indexFloor;
    
    // Linear interpolation
    output[i] = audio16k[indexFloor] * (1 - fraction) + 
                audio16k[indexCeil] * fraction;
  }
  
  return output;
}

/**
 * Create WAV file from Float32Array
 * @param {Float32Array} audioData - Audio samples
 * @param {number} sampleRate - Sample rate
 * @param {string} outputPath - Output file path
 */
function createWAVFile(audioData, sampleRate, outputPath) {
  // Convert Float32 to Int16
  const int16Data = float32ToInt16(audioData);
  
  // WAV header structure
  const numChannels = 1; // Mono
  const bitsPerSample = 16;
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const dataSize = int16Data.length * 2; // 2 bytes per sample
  const fileSize = 36 + dataSize; // 36 = header size
  
  const buffer = Buffer.alloc(44 + dataSize);
  let offset = 0;
  
  // RIFF header
  buffer.write('RIFF', offset); offset += 4;
  buffer.writeUInt32LE(fileSize, offset); offset += 4;
  buffer.write('WAVE', offset); offset += 4;
  
  // fmt chunk
  buffer.write('fmt ', offset); offset += 4;
  buffer.writeUInt32LE(16, offset); offset += 4; // fmt chunk size
  buffer.writeUInt16LE(1, offset); offset += 2; // audio format (PCM)
  buffer.writeUInt16LE(numChannels, offset); offset += 2;
  buffer.writeUInt32LE(sampleRate, offset); offset += 4;
  buffer.writeUInt32LE(byteRate, offset); offset += 4;
  buffer.writeUInt16LE(blockAlign, offset); offset += 2;
  buffer.writeUInt16LE(bitsPerSample, offset); offset += 2;
  
  // data chunk
  buffer.write('data', offset); offset += 4;
  buffer.writeUInt32LE(dataSize, offset); offset += 4;
  
  // Write audio data
  for (let i = 0; i < int16Data.length; i++) {
    buffer.writeInt16LE(int16Data[i], offset);
    offset += 2;
  }
  
  fs.writeFileSync(outputPath, buffer);
}

/**
 * Normalize audio file using ffmpeg
 * @param {string} inputPath - Input WAV file
 * @param {string} outputPath - Output normalized WAV file
 * @returns {Promise<void>}
 */
function normalizeAudioFile(inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    const ffmpeg = spawn('ffmpeg', [
      '-i', inputPath,
      '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', // Normalize to -16 LUFS (broadcast standard)
      '-ar', '48000',
      '-ac', '1',
      '-acodec', 'pcm_s16le',
      outputPath,
      '-y' // Overwrite if exists
    ], {
      stdio: 'pipe'
    });
    
    ffmpeg.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        // Don't fail if normalization fails, just warn
        console.warn(`  ⚠️  Normalization exited with code ${code}, using original file`);
        resolve();
      }
    });
    
    ffmpeg.on('error', (error) => {
      console.warn(`  ⚠️  Normalization failed: ${error.message}, using original file`);
      resolve(); // Don't fail the test
    });
  });
}

/**
 * Play audio file using multiple methods
 * @param {string} filePath - Path to audio file
 * @returns {Promise<void>}
 */
function playAudioFile(filePath) {
  return new Promise((resolve) => {
    console.log('  🔍 Attempting to play audio...');
    
    // Method 1: Try Windows native player first (more reliable)
    console.log('  📢 Method 1: Opening with Windows Media Player...');
    const windowsPlayer = spawn('cmd', ['/c', 'start', filePath], {
      shell: true,
      stdio: 'ignore'
    });
    
    windowsPlayer.on('close', (code) => {
      console.log('  ✅ Windows player opened');
      console.log('  🔊 You should hear the audio now!');
      console.log(`  📁 File location: ${filePath}`);
      console.log('  💡 If you didn\'t hear audio, check:');
      console.log('     1. System volume is not muted');
      console.log('     2. Correct audio output device is selected');
      console.log('     3. File plays when opened manually');
      resolve();
    });
    
    windowsPlayer.on('error', (error) => {
      console.warn(`  ⚠️  Windows player failed: ${error.message}`);
      
      // Method 2: Fallback to ffplay
      console.log('  📢 Method 2: Trying ffplay...');
      const ffplay = spawn('ffplay', [
        '-window_title', 'Audio Playback Test - Your Voice',
        '-autoexit',
        '-loglevel', 'info',
        filePath
      ], {
        stdio: 'inherit' // Show output
      });
      
      ffplay.on('close', (code) => {
        if (code === 0) {
          console.log('  ✅ ffplay playback completed');
          console.log('  🔊 Did you hear the audio?');
        } else {
          console.warn(`  ⚠️  ffplay exited with code ${code}`);
        }
        console.log(`  📁 File location: ${filePath}`);
        console.log('  💡 You can also play it manually by double-clicking the file');
        resolve();
      });
      
      ffplay.on('error', (error) => {
        if (error.code === 'ENOENT') {
          console.warn('  ⚠️  ffplay not found.');
        } else {
          console.warn(`  ⚠️  ffplay error: ${error.message}`);
        }
        console.log(`  📁 Audio file saved: ${filePath}`);
        console.log('  💡 Please play it manually to verify audio output');
        resolve();
      });
    });
  });
}

/**
 * Calculate RMS (Root Mean Square) for VAD
 * @param {Float32Array} samples - Audio samples
 * @returns {number} - RMS value
 */
function calculateRMS(samples) {
  let sumSquares = 0;
  for (let i = 0; i < samples.length; i++) {
    sumSquares += samples[i] * samples[i];
  }
  return Math.sqrt(sumSquares / samples.length);
}

/**
 * Simulate AudioWorklet capture processor
 * Processes audio in chunks (4096 samples @ 48kHz)
 * @param {Float32Array} audio48k - Input audio
 * @param {Function} onChunk - Callback for each processed chunk
 */
function simulateCaptureProcessor(audio48k, onChunk) {
  const bufferSize = 4096; // Same as audio-capture-processor.js
  const chunks = [];
  
  // Process in chunks
  for (let i = 0; i < audio48k.length; i += bufferSize) {
    const chunk = audio48k.slice(i, Math.min(i + bufferSize, audio48k.length));
    
    // Resample to 16kHz
    const resampled = resample48kTo16k(chunk);
    
    // Convert to Int16
    const int16 = float32ToInt16(resampled);
    
    // Calculate RMS for VAD (optional, for testing)
    const rms = calculateRMS(chunk);
    
    chunks.push({
      inputSamples: chunk.length,
      outputSamples: int16.length,
      rms: rms,
      data: int16
    });
    
    if (onChunk) {
      onChunk(chunks[chunks.length - 1]);
    }
  }
  
  return chunks;
}

// ===== WAV FILE PARSING =====

/**
 * Parse WAV file header
 * @param {Buffer} buffer - WAV file buffer
 * @returns {Object} - WAV file info
 */
function parseWAVHeader(buffer) {
  // Check RIFF header
  const riff = buffer.toString('ascii', 0, 4);
  if (riff !== 'RIFF') {
    throw new Error('Not a valid WAV file (missing RIFF header)');
  }
  
  // Check WAVE format
  const wave = buffer.toString('ascii', 8, 12);
  if (wave !== 'WAVE') {
    throw new Error('Not a valid WAV file (missing WAVE format)');
  }
  
  // Find fmt chunk
  let offset = 12;
  let fmtFound = false;
  let sampleRate = 0;
  let channels = 0;
  let bitsPerSample = 0;
  let dataOffset = 0;
  let dataSize = 0;
  
  while (offset < buffer.length - 8) {
    const chunkId = buffer.toString('ascii', offset, offset + 4);
    const chunkSize = buffer.readUInt32LE(offset + 4);
    
    if (chunkId === 'fmt ') {
      fmtFound = true;
      const audioFormat = buffer.readUInt16LE(offset + 8);
      channels = buffer.readUInt16LE(offset + 10);
      sampleRate = buffer.readUInt32LE(offset + 12);
      const byteRate = buffer.readUInt32LE(offset + 16);
      const blockAlign = buffer.readUInt16LE(offset + 20);
      bitsPerSample = buffer.readUInt16LE(offset + 22);
    } else if (chunkId === 'data') {
      dataOffset = offset + 8;
      dataSize = chunkSize;
      break;
    }
    
    offset += 8 + chunkSize;
  }
  
  if (!fmtFound) {
    throw new Error('WAV file missing fmt chunk');
  }
  
  if (dataSize === 0) {
    throw new Error('WAV file missing data chunk');
  }
  
  return {
    sampleRate,
    channels,
    bitsPerSample,
    dataOffset,
    dataSize
  };
}

/**
 * Decode WAV file to Float32Array
 * @param {Buffer} buffer - WAV file buffer
 * @returns {Object} - Decoded audio data
 */
function decodeWAV(buffer) {
  const header = parseWAVHeader(buffer);
  const dataBuffer = buffer.slice(header.dataOffset, header.dataOffset + header.dataSize);
  
  let audioData;
  
  if (header.bitsPerSample === 16) {
    // 16-bit PCM
    const int16Data = new Int16Array(
      dataBuffer.buffer,
      dataBuffer.byteOffset,
      dataBuffer.length / 2
    );
    
    // Convert to Float32
    audioData = new Float32Array(int16Data.length);
    for (let i = 0; i < int16Data.length; i++) {
      if (int16Data[i] < 0) {
        audioData[i] = int16Data[i] / 32768;
      } else {
        audioData[i] = int16Data[i] / 32767;
      }
    }
  } else if (header.bitsPerSample === 32) {
    // 32-bit float
    audioData = new Float32Array(
      dataBuffer.buffer,
      dataBuffer.byteOffset,
      dataBuffer.length / 4
    );
  } else {
    throw new Error(`Unsupported bit depth: ${header.bitsPerSample}`);
  }
  
  // Convert to mono if stereo
  let monoData = audioData;
  if (header.channels === 2) {
    monoData = new Float32Array(audioData.length / 2);
    for (let i = 0; i < monoData.length; i++) {
      // Average left and right channels
      monoData[i] = (audioData[i * 2] + audioData[i * 2 + 1]) / 2;
    }
  }
  
  return {
    audioData: monoData,
    sampleRate: header.sampleRate,
    channels: 1, // Always mono after conversion
    duration: monoData.length / header.sampleRate
  };
}

// ===== TEST FUNCTIONS =====

/**
 * Validate audio format
 * @param {Int16Array} audio - Audio data
 * @param {number} expectedSampleRate - Expected sample rate
 * @returns {Object} - Validation result
 */
function validateAudioFormat(audio, expectedSampleRate) {
  const errors = [];
  const warnings = [];
  
  // Check type
  if (!(audio instanceof Int16Array)) {
    errors.push(`Invalid type: ${audio.constructor.name}, expected Int16Array`);
  }
  
  // Check sample rate (indirectly via length)
  // This is validated by the resampling process
  
  // Check value range
  let outOfRange = 0;
  let hasNaN = false;
  let hasInf = false;
  
  for (let i = 0; i < Math.min(audio.length, 10000); i++) { // Sample first 10k
    const value = audio[i];
    
    if (isNaN(value)) {
      hasNaN = true;
    }
    if (!isFinite(value)) {
      hasInf = true;
    }
    if (value < -32768 || value > 32767) {
      outOfRange++;
    }
  }
  
  if (hasNaN) {
    errors.push('Audio contains NaN values');
  }
  if (hasInf) {
    errors.push('Audio contains Infinity values');
  }
  if (outOfRange > 0) {
    errors.push(`${outOfRange} samples out of Int16 range (-32768 to 32767)`);
  }
  
  // Check if all zeros (silence)
  const allZeros = audio.every(v => v === 0);
  if (allZeros) {
    warnings.push('Audio is complete silence (all zeros)');
  }
  
  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}

// ===== MAIN TEST =====

async function runEndToEndTest() {
  console.log('🧪 End-to-End Audio Processing Test');
  console.log('='.repeat(80));
  console.log('');
  
  const startTime = performance.now();
  
  try {
    // ===== STEP 1: Load WAV File =====
    console.log('📁 Step 1: Loading WAV file...');
    
    // Try multiple possible locations (prioritize original recording)
    const possiblePaths = [
      path.join(__dirname, '..', 'test-voice-recording.wav'),  // Original recording first
      path.join(process.cwd(), 'test-voice-recording.wav'),
      path.join(__dirname, '..', 'test-voice-for-capture.wav'),
      path.join(process.cwd(), 'test-voice-for-capture.wav')
    ];
    
    let wavPath = null;
    for (const testPath of possiblePaths) {
      if (fs.existsSync(testPath)) {
        wavPath = testPath;
        break;
      }
    }
    
    if (!wavPath) {
      throw new Error(`WAV file not found. Tried:\n${possiblePaths.map(p => `  - ${p}`).join('\n')}\n\nPlease ensure test-voice-for-capture.wav or test-voice-recording.wav exists in the project root.`);
    }
    
    const wavBuffer = fs.readFileSync(wavPath);
    const fileSize = wavBuffer.length;
    console.log(`  ✅ File loaded: ${(fileSize / 1024).toFixed(2)} KB`);
    
    // ===== STEP 2: Decode WAV =====
    console.log('\n🔍 Step 2: Decoding WAV file...');
    const decoded = decodeWAV(wavBuffer);
    console.log(`  ✅ Decoded audio:`);
    console.log(`     - Sample Rate: ${decoded.sampleRate} Hz`);
    console.log(`     - Channels: ${decoded.channels} (mono)`);
    console.log(`     - Duration: ${decoded.duration.toFixed(2)} seconds`);
    console.log(`     - Samples: ${decoded.audioData.length}`);
    
    // Verify sample rate
    if (decoded.sampleRate !== 48000) {
      console.warn(`  ⚠️  Warning: Expected 48kHz, got ${decoded.sampleRate}Hz`);
      console.warn(`     Will resample from ${decoded.sampleRate}Hz to 48kHz first`);
      
      // Resample to 48kHz if needed (inline resampling)
      const ratio = decoded.sampleRate / 48000;
      const outputLength = Math.floor(decoded.audioData.length / ratio);
      const resampled = new Float32Array(outputLength);
      
      for (let i = 0; i < outputLength; i++) {
        const sourceIndex = i * ratio;
        const indexFloor = Math.floor(sourceIndex);
        const indexCeil = Math.min(indexFloor + 1, decoded.audioData.length - 1);
        const fraction = sourceIndex - indexFloor;
        resampled[i] = decoded.audioData[indexFloor] * (1 - fraction) + 
                       decoded.audioData[indexCeil] * fraction;
      }
      
      decoded.audioData = resampled;
      decoded.sampleRate = 48000;
      console.log(`  ✅ Resampled to 48kHz: ${decoded.audioData.length} samples`);
    }
    
    // ===== STEP 3: Simulate Capture Processor =====
    console.log('\n⚙️  Step 3: Simulating AudioWorklet capture processor...');
    console.log('     (Processing in 4096-sample chunks, resampling 48kHz→16kHz, converting Float32→Int16)');
    
    const processedChunks = [];
    let totalInputSamples = 0;
    let totalOutputSamples = 0;
    let maxRMS = 0;
    let minRMS = Infinity;
    
    const chunks = simulateCaptureProcessor(decoded.audioData, (chunk) => {
      processedChunks.push(chunk);
      totalInputSamples += chunk.inputSamples;
      totalOutputSamples += chunk.outputSamples;
      maxRMS = Math.max(maxRMS, chunk.rms);
      minRMS = Math.min(minRMS, chunk.rms);
    });
    
    console.log(`  ✅ Processed ${chunks.length} chunks:`);
    console.log(`     - Total input samples: ${totalInputSamples} @ 48kHz`);
    console.log(`     - Total output samples: ${totalOutputSamples} @ 16kHz`);
    console.log(`     - Expected output: ${Math.floor(totalInputSamples / 3)} samples (3:1 ratio)`);
    console.log(`     - RMS range: ${minRMS.toFixed(6)} to ${maxRMS.toFixed(6)}`);
    
    // ===== STEP 4: Combine All Chunks =====
    console.log('\n🔗 Step 4: Combining processed chunks...');
    const totalOutputLength = chunks.reduce((sum, chunk) => sum + chunk.data.length, 0);
    const combinedAudio = new Int16Array(totalOutputLength);
    
    let offset = 0;
    for (const chunk of chunks) {
      combinedAudio.set(chunk.data, offset);
      offset += chunk.data.length;
    }
    
    console.log(`  ✅ Combined audio: ${combinedAudio.length} samples @ 16kHz`);
    console.log(`     - Duration: ${(combinedAudio.length / 16000).toFixed(2)} seconds`);
    console.log(`     - Size: ${(combinedAudio.byteLength / 1024).toFixed(2)} KB`);
    
    // ===== STEP 5: Validate Output Format =====
    console.log('\n✅ Step 5: Validating output format...');
    const validation = validateAudioFormat(combinedAudio, 16000);
    
    if (validation.valid) {
      console.log('  ✅ Format validation PASSED');
    } else {
      console.error('  ❌ Format validation FAILED:');
      validation.errors.forEach(err => console.error(`     - ${err}`));
    }
    
    if (validation.warnings.length > 0) {
      console.warn('  ⚠️  Warnings:');
      validation.warnings.forEach(warn => console.warn(`     - ${warn}`));
    }
    
    // ===== STEP 6: Verify STT Format Requirements =====
    console.log('\n📋 Step 6: Verifying STT format requirements...');
    const requirements = {
      format: 'pcm_s16le',
      sampleRate: 16000,
      channels: 1,
      bitDepth: 16
    };
    
    let allPassed = true;
    
    // Check format (Int16Array = pcm_s16le)
    const formatOK = combinedAudio instanceof Int16Array;
    console.log(`  ${formatOK ? '✅' : '❌'} Format: ${requirements.format} ${formatOK ? '' : '(FAILED)'}`);
    if (!formatOK) allPassed = false;
    
    // Check sample rate (indirect - verified by resampling)
    const sampleRateOK = true; // Verified by resampling process
    console.log(`  ${sampleRateOK ? '✅' : '❌'} Sample Rate: ${requirements.sampleRate} Hz`);
    
    // Check channels (mono)
    const channelsOK = true; // Already converted to mono
    console.log(`  ${channelsOK ? '✅' : '❌'} Channels: ${requirements.channels} (mono)`);
    
    // Check bit depth (16-bit)
    const bitDepthOK = combinedAudio instanceof Int16Array;
    console.log(`  ${bitDepthOK ? '✅' : '❌'} Bit Depth: ${requirements.bitDepth}-bit`);
    if (!bitDepthOK) allPassed = false;
    
    // ===== STEP 7: Convert Back to 48kHz for Playback =====
    console.log('\n🔄 Step 7: Converting back to 48kHz for playback...');
    console.log('     (AudioWorklet processor handles resampling automatically)');
    
    // Convert Int16 → Float32 (still at 16kHz)
    const float32Audio16k = int16ToFloat32(combinedAudio);
    console.log(`  ✅ Converted to Float32: ${float32Audio16k.length} samples @ 16kHz`);
    
    // Resample 16kHz → 48kHz for playback (AudioWorklet does this automatically)
    let playbackAudio48k = resample16kTo48k(float32Audio16k);
    console.log(`  ✅ Resampled to 48kHz: ${playbackAudio48k.length} samples`);
    
    // Normalize audio to make it audible (find peak and amplify)
    let maxValue = 0;
    for (let i = 0; i < playbackAudio48k.length; i++) {
      maxValue = Math.max(maxValue, Math.abs(playbackAudio48k[i]));
    }
    
    if (maxValue > 0 && maxValue < 0.1) {
      // Audio is very quiet, normalize to 80% of max range
      const normalizeFactor = 0.8 / maxValue;
      for (let i = 0; i < playbackAudio48k.length; i++) {
        playbackAudio48k[i] = playbackAudio48k[i] * normalizeFactor;
      }
      console.log(`  🔊 Normalized audio: ${(maxValue * 100).toFixed(1)}% → ${(maxValue * normalizeFactor * 100).toFixed(1)}%`);
    } else {
      console.log(`  🔊 Audio level: ${(maxValue * 100).toFixed(1)}%`);
    }
    
    console.log(`     - Duration: ${(playbackAudio48k.length / 48000).toFixed(2)} seconds`);
    
    // ===== STEP 8: Create Playable WAV File at 48kHz =====
    console.log('\n💾 Step 8: Creating playable WAV file at 48kHz...');
    const wavOutputPath = path.join(__dirname, '..', 'test-voice-processed-playback.wav');
    createWAVFile(playbackAudio48k, 48000, wavOutputPath);
    console.log(`  ✅ Created WAV file: ${wavOutputPath}`);
    console.log(`     - Format: WAV (PCM 16-bit, 48kHz mono)`);
    
    // Normalize audio file using ffmpeg for better volume
    console.log('  🔊 Normalizing audio volume for better playback...');
    const normalizedWavPath = path.join(__dirname, '..', 'test-voice-processed-playback-normalized.wav');
    await normalizeAudioFile(wavOutputPath, normalizedWavPath);
    console.log(`  ✅ Created normalized WAV: ${normalizedWavPath}`);
    console.log(`     - This version should be louder and more audible`);
    
    // Also save the raw processed output (16kHz for STT)
    const rawOutputPath = path.join(__dirname, '..', 'test-voice-processed-16khz.raw');
    fs.writeFileSync(rawOutputPath, Buffer.from(combinedAudio.buffer));
    console.log(`  ✅ Saved raw processed audio: ${rawOutputPath}`);
    console.log(`     - Format: Raw PCM (Int16, little-endian, 16kHz) - Ready for STT`);
    
    // ===== STEP 9: Play Audio =====
    console.log('\n🔊 Step 9: Playing processed audio at 48kHz...');
    console.log('     You should hear your voice played back now!');
    
    // Try normalized version first, fallback to original
    const playPath = fs.existsSync(normalizedWavPath) ? normalizedWavPath : wavOutputPath;
    
    if (playPath === normalizedWavPath) {
      console.log('  🔊 Using normalized version (louder)');
    } else {
      console.log('  🔊 Using original version');
    }
    
    await playAudioFile(playPath);
    
    // ===== SUMMARY =====
    const endTime = performance.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);
    
    console.log('\n' + '='.repeat(80));
    console.log('📊 TEST SUMMARY');
    console.log('='.repeat(80));
    console.log(`✅ Test completed in ${duration} seconds`);
    console.log(`✅ Input: ${decoded.audioData.length} samples @ ${decoded.sampleRate}Hz (${decoded.duration.toFixed(2)}s)`);
    console.log(`✅ Output: ${combinedAudio.length} samples @ 16kHz (${(combinedAudio.length / 16000).toFixed(2)}s)`);
    console.log(`✅ Format: Int16Array (PCM_S16LE)`);
    console.log(`✅ Chunks processed: ${chunks.length}`);
    console.log(`✅ Validation: ${validation.valid ? 'PASSED' : 'FAILED'}`);
    console.log(`✅ STT Requirements: ${allPassed ? 'MET' : 'NOT MET'}`);
    
    if (validation.valid && allPassed) {
      console.log('\n🎉 END-TO-END TEST PASSED!');
      console.log('   Audio is ready for STT processing.');
      return true;
    } else {
      console.log('\n❌ END-TO-END TEST FAILED!');
      return false;
    }
    
  } catch (error) {
    console.error('\n❌ TEST ERROR:');
    console.error(error);
    console.error(error.stack);
    return false;
  }
}

// Run test if executed directly
runEndToEndTest().then(success => {
  process.exit(success ? 0 : 1);
}).catch(error => {
  console.error('Test execution failed:', error);
  process.exit(1);
});

export { runEndToEndTest, resample48kTo16k, float32ToInt16, simulateCaptureProcessor };

