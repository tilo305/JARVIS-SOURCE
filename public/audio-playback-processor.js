/**
 * Audio Playback Processor
 * REAL-TIME LIVE AUDIO PLAYBACK - Streams TTS audio chunks as they arrive
 * 
 * This is a LIVE, REAL-TIME implementation using AudioWorklet:
 * - Plays audio chunks immediately as they arrive (ultra-low latency: 128 samples ≈ 2.67ms)
 * - Uses streaming playback (no waiting for complete files)
 * - Processes audio in real-time quanta (128 samples per AudioWorklet process call)
 * - No file-based or offline processing
 */

class AudioPlaybackProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    
    // Circular buffer for audio samples
    // CRITICAL FIX: Buffer size from settings.json (was hardcoded: 480000 → 960000 → 1920000)
    // Prevents wraparound collision during long responses
    this.bufferSize = options?.processorOptions?.playbackBufferSize || 1920000; // Default: 40 seconds at 48kHz
    this.buffer = new Float32Array(this.bufferSize);
    this.writeIndex = 0;
    this.readIndex = 0;
    this.samplesInBuffer = 0;
    
    // ULTRA-LOW LATENCY: Auto-start threshold
    // 128 samples = ONE AudioWorklet quantum (~2.67ms @ 48kHz)
    this.AUTO_START_THRESHOLD = 128;
    
    // State
    this.isPlaying = false;
    
    // Audio validation settings from settings.json
    this.validationSettings = options?.processorOptions?.validation || {
      enabled: true,
      clampRange: { min: -1.0, max: 1.0 },
      replaceInvalidWithSilence: true,
      logInvalidSamples: true,
      detectNaN: true,
      detectInfinity: true,
      detectOutOfRange: true
    };
    
    // Message handler
    this.port.onmessage = (event) => {
      if (event.data.type === 'audio-chunk') {
        // CRITICAL FIX: Create independent copy of ArrayBuffer data with 4-byte alignment
        // This ensures the data is completely independent and prevents any transfer issues
        const sourceBuffer = event.data.data;
        
        // CRITICAL: Ensure 4-byte alignment for Float32Array (per Cartesia requirements)
        // Float32 = 4 bytes per sample, so byteLength must be multiple of 4
        const byteLength = sourceBuffer.byteLength;
        const alignedByteLength = Math.floor(byteLength / 4) * 4; // Round down to nearest multiple of 4
        
        if (alignedByteLength === 0) {
          this.port.postMessage({
            type: 'error',
            message: 'ArrayBuffer too small (< 4 bytes) - cannot create Float32Array',
            byteLength: byteLength
          });
          return;
        }
        
        // Create properly aligned ArrayBuffer copy
        const alignedBuffer = new ArrayBuffer(alignedByteLength);
        const sourceView = new Uint8Array(sourceBuffer, 0, alignedByteLength);
        const destView = new Uint8Array(alignedBuffer);
        destView.set(sourceView);
        
        // Now create Float32Array from aligned buffer (guaranteed 4-byte aligned)
        const samples = new Float32Array(alignedBuffer);
        
        if (alignedByteLength < byteLength) {
          this.port.postMessage({
            type: 'warning',
            message: `ArrayBuffer not 4-byte aligned (${byteLength} bytes) - truncated to ${alignedByteLength} bytes`,
            originalLength: byteLength,
            alignedLength: alignedByteLength,
            droppedBytes: byteLength - alignedByteLength
          });
        }
        
        if (!this.chunkCounter) this.chunkCounter = 0;
        this.chunkCounter++;
        if (this.chunkCounter % 10 === 0) {
          this.port.postMessage({
            type: 'debug',
            message: `Received audio chunk #${this.chunkCounter}`,
            samples: samples.length,
            bufferUtilization: (this.samplesInBuffer / this.bufferSize * 100).toFixed(1) + '%'
          });
        }
        this.addAudioChunk(samples);
      } else if (event.data.type === 'reset') {
        this.reset();
      }
    };
  }
  
  /**
   * Add audio chunk to buffer
   */
  addAudioChunk(samples) {
    // CRITICAL FIX: Validate and clamp samples to prevent static/hissing
    // This fixes scratchy audio caused by out-of-range values, NaN, or Infinity
    const validatedSamples = this.validateAndClampSamples(samples);
    
    // Detect scrambled audio and log buffer state
    let invalidCount = 0;
    const invalidSamples = [];
    let maxAbs = 0;
    let hasNaN = false;
    
    for (let i = 0; i < Math.min(samples.length, 500); i++) {
      const s = samples[i];
      maxAbs = Math.max(maxAbs, Math.abs(s));
      
      if (isNaN(s)) {
        hasNaN = true;
        invalidCount++;
        if (invalidSamples.length < 20) {
          invalidSamples.push({ index: i, value: 'NaN', type: 'NaN' });
        }
      } else if (!isFinite(s)) {
        invalidCount++;
        if (invalidSamples.length < 20) {
          invalidSamples.push({ index: i, value: s, type: 'Infinity' });
        }
      } else if (s < -2.0 || s > 2.0) {
        invalidCount++;
        if (invalidSamples.length < 20) {
          invalidSamples.push({ index: i, value: s, type: 'OutOfRange' });
        }
      }
    }
    
    // Log buffer state periodically (every 50 chunks)
    if (!this.chunkCounter) this.chunkCounter = 0;
    this.chunkCounter++;
    
    if (this.chunkCounter % 50 === 0) {
      this.port.postMessage({
        type: 'buffer-state',
        writeIndex: this.writeIndex,
        readIndex: this.readIndex,
        samplesInBuffer: this.samplesInBuffer,
        bufferSize: this.bufferSize,
        utilization: (this.samplesInBuffer / this.bufferSize * 100).toFixed(1),
        maxAbsValue: maxAbs.toFixed(3),
        chunkNumber: this.chunkCounter
      });
    }
    
    // Report scrambling
    if (invalidCount > 0 || hasNaN) {
      this.port.postMessage({
        type: 'scrambling-detected',
        writeIndex: this.writeIndex,
        readIndex: this.readIndex,
        samplesInBuffer: this.samplesInBuffer,
        bufferSize: this.bufferSize,
        invalidCount: invalidCount,
        invalidSamples: invalidSamples,
        totalSamples: samples.length,
        maxAbsValue: maxAbs,
        hasNaN: hasNaN,
        timestamp: currentTime
      });
    }
    
    // CRITICAL FIX: Check available space BEFORE writing
    const available = this.bufferSize - this.samplesInBuffer;
    const toAdd = Math.min(samples.length, available);
    
    // Drop overflow samples (log warning if needed)
    if (toAdd < samples.length) {
      this.port.postMessage({
        type: 'warning',
        message: 'Buffer overflow - dropping samples',
        dropped: samples.length - toAdd
      });
    }
    
    // Copy only what fits (use validated samples)
    for (let i = 0; i < toAdd; i++) {
      this.buffer[this.writeIndex] = validatedSamples[i];
      this.writeIndex = (this.writeIndex + 1) % this.bufferSize;
      this.samplesInBuffer++;
    }
    
    // Start playing if we have enough buffered
    // Ultra-low latency: start at ONE quantum (128 samples = ~2.67ms)
    if (!this.isPlaying && this.samplesInBuffer >= this.AUTO_START_THRESHOLD) {
      this.isPlaying = true;
      this.port.postMessage({ 
        type: 'playback-started',
        bufferLength: this.samplesInBuffer,
        threshold: this.AUTO_START_THRESHOLD
      });
    }
  }
  
  /**
   * Validate and clamp audio samples to prevent static/hissing
   * Fixes: NaN, Infinity, out-of-range values that cause distortion
   * Uses settings from settings.json (audioWorklet.validation)
   */
  validateAndClampSamples(samples) {
    // If validation disabled, return samples as-is
    if (!this.validationSettings.enabled) {
      return samples;
    }
    
    const validated = new Float32Array(samples.length);
    const { clampRange, replaceInvalidWithSilence, detectNaN, detectInfinity } = this.validationSettings;
    let invalidCount = 0;
    let outOfRangeCount = 0;
    
    for (let i = 0; i < samples.length; i++) {
      let sample = samples[i];
      const originalSample = sample;
      
      // Handle NaN and Infinity - replace with silence
      if ((detectNaN && isNaN(sample)) || (detectInfinity && !isFinite(sample))) {
        sample = replaceInvalidWithSilence ? 0 : sample;
        invalidCount++;
      }
      
      // CRITICAL FIX: Only clamp if actually out of range (prevents unnecessary quantization)
      // Don't clamp values that are already in valid range to avoid introducing artifacts
      // This prevents clipping distortion and static while preserving audio quality
      if (sample < clampRange.min || sample > clampRange.max) {
        sample = Math.max(clampRange.min, Math.min(clampRange.max, sample));
        outOfRangeCount++;
      }
      
      validated[i] = sample;
    }
    
    // Log warnings if corruption detected (every 100 chunks to avoid spam)
    if (!this.validationWarningCounter) this.validationWarningCounter = 0;
    this.validationWarningCounter++;
    if (this.validationWarningCounter % 100 === 0 && (invalidCount > 0 || outOfRangeCount > 0)) {
      this.port.postMessage({
        type: 'validation-warning',
        invalidCount,
        outOfRangeCount,
        totalSamples: samples.length
      });
    }
    
    return validated;
  }
  
  /**
   * Reset buffer
   */
  reset() {
    const samplesDropped = this.samplesInBuffer;
    if (samplesDropped > 0) {
      this.port.postMessage({
        type: 'warning',
        message: 'Buffer reset while audio still playing - data lost!',
        dropped: samplesDropped
      });
    }
    
    this.writeIndex = 0;
    this.readIndex = 0;
    this.samplesInBuffer = 0;
    this.isPlaying = false;
    this.buffer.fill(0);
    this.port.postMessage({ type: 'playback-reset' });
  }
  
  /**
   * Process audio output
   */
  process(inputs, outputs, parameters) {
    const output = outputs[0];
    if (!output || !output[0]) {
      return true;
    }
    
    const outputChannel = output[0];
    
    // Fill output with buffered audio
    // CRITICAL: Apply final clamping to prevent any remaining distortion
    for (let i = 0; i < outputChannel.length; i++) {
      if (this.samplesInBuffer > 0 && this.isPlaying) {
        let sample = this.buffer[this.readIndex];
        
        // Final safety clamp (should already be clamped, but double-check)
        if (isNaN(sample) || !isFinite(sample)) {
          sample = 0;
        } else {
          sample = Math.max(-1.0, Math.min(1.0, sample));
        }
        
        outputChannel[i] = sample;
        this.readIndex = (this.readIndex + 1) % this.bufferSize;
        this.samplesInBuffer--;
      } else {
        outputChannel[i] = 0; // Silence
      }
    }
    
    // Stop playing if buffer is empty
    if (this.isPlaying && this.samplesInBuffer === 0) {
      this.isPlaying = false;
      this.port.postMessage({ type: 'playback-stopped' });
    }
    
    return true;
  }
}

registerProcessor('audio-playback-processor', AudioPlaybackProcessor);
