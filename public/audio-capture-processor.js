/**
 * Audio Capture Processor - REAL-TIME STREAMING with Voice Activity Detection (VAD)
 * 
 * REAL-TIME FEATURES:
 * - Live microphone audio capture and streaming
 * - Immediate audio chunk transmission (no buffering delays)
 * - Real-time RMS-based Voice Activity Detection
 * - Automatic speech start/end detection for hands-free operation
 * - Zero-latency audio forwarding to STT/wake word services
 * 
 * CRITICAL REAL-TIME CONFIGURATION:
 * - Audio sent immediately when capturing starts (not gated by VAD)
 * - VAD only controls auto-finalization (ending speech after silence)
 * - Ensures first word is never missed (e.g., "What" in "What time is it?")
 * - Buffer size optimized for real-time: 4096 samples (~85ms @ 48kHz)
 */

class AudioCaptureProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    
    // Configuration
    // CRITICAL: sampleRate is a global in AudioWorklet that matches the AudioContext sample rate
    // Capture at 48kHz for better quality, then resample down to 16kHz for processing
    // For wake word: AudioContext is 48kHz, resample to 16kHz for Porcupine
    // For STT: AudioContext is 48kHz, resample to 16kHz for Cartesia
    this.inputSampleRate = sampleRate; // Actual AudioContext sample rate (48kHz for both wake word and STT)
    this.targetSampleRate = options?.processorOptions?.targetSampleRate || 16000; // Always resample to 16kHz for processing
    this.resampleRatio = this.inputSampleRate / this.targetSampleRate;
    
    // Validation: Log resampling ratio for debugging
    // Expected ratio: 48000 / 16000 = 3.0 (downsampling)
    if (this.resampleRatio !== 3.0 && this.inputSampleRate === 48000) {
      console.warn(`[AudioWorklet] Unexpected resample ratio: ${this.resampleRatio} (expected 3.0 for 48kHz→16kHz)`);
    } else {
      console.log(`[AudioWorklet] Resampling: ${this.inputSampleRate}Hz → ${this.targetSampleRate}Hz (ratio: ${this.resampleRatio})`);
    }
    
    // CRITICAL: Check if this processor is for wake word detection
    this.sendToWakeWord = options?.processorOptions?.sendToWakeWord === true;
    
    // REAL-TIME AUDIO BUFFER
    // Buffer size from settings.json (was hardcoded: 4096)
    // Smaller chunks sent frequently for minimal latency
    const captureBufferSize = options?.processorOptions?.captureBufferSize || 4096;
    this.buffer = new Float32Array(captureBufferSize);
    this.bufferIndex = 0;
    
    // State
    this.isCapturing = false;
    
    // Voice Activity Detection (VAD) for hands-free operation
    // Settings from settings.json (was hardcoded)
    const vadSettings = options?.processorOptions?.vadSettings || {};
    this.vadEnabled = vadSettings.enabled !== false; // ENABLED BY DEFAULT for continuous conversation
    this.silenceThreshold = vadSettings.rmsThreshold || 0.01; // RMS threshold for silence detection (0.005-0.03 range)
    this.silenceDuration = vadSettings.silenceDuration || 3000; // ms of silence before auto-end (3 seconds - allows natural pauses)
    this.lastSpeechTime = 0; // Timestamp of last detected speech
    this.isSpeechActive = false; // Currently detecting speech
    this.minSpeechDuration = vadSettings.minSpeechDuration || 300; // Minimum speech duration before processing (ms)
    this.speechStartTime = 0; // When speech started
    this.speechStartNotified = false; // Prevent duplicate speech-started events
    
    // Debug mode for console debugger
    this.debugEnabled = false;
    this.debugInterval = 100; // ms
    this.lastDebugTime = 0;
    
    // Message handler
    this.port.onmessage = (event) => {
      switch (event.data.type) {
        case 'start':
          this.isCapturing = true;
          this.port.postMessage({ type: 'capture-started' });
          break;
        case 'stop':
          this.isCapturing = false;
          // CRITICAL FIX: Flush any remaining audio data before stopping
          // This ensures no audio data is lost when stopping capture
          if (this.bufferIndex > 0) {
            const remaining = new Float32Array(this.buffer.slice(0, this.bufferIndex));
            const resampled = this.resample(remaining);
            const pcm = this.floatToInt16(resampled);
            
            const audioMessage = {
              type: 'audio',
              audio: pcm.buffer,
              sampleRate: this.targetSampleRate,
              format: 'pcm_s16le'
            };
            
            // Optional: Include flag if this is wake word processor
            if (this.sendToWakeWord) {
              audioMessage.sendToWakeWord = true;
            }
            
            this.port.postMessage(audioMessage, [pcm.buffer]);
            this.bufferIndex = 0;
          }
          this.port.postMessage({ type: 'capture-stopped' });
          break;
        case 'enable-vad':
          this.vadEnabled = true;
          this.port.postMessage({ type: 'vad-enabled' });
          break;
        case 'disable-vad':
          this.vadEnabled = false;
          this.isSpeechActive = false;
          this.port.postMessage({ type: 'vad-disabled' });
          break;
        case 'set-vad-threshold':
          this.silenceThreshold = event.data.threshold;
          break;
        case 'set-vad-duration':
          this.silenceDuration = event.data.duration;
          break;
        case 'enable-debug':
          this.debugEnabled = true;
          this.debugInterval = event.data.interval || 100;
          break;
        case 'disable-debug':
          this.debugEnabled = false;
          break;
      }
    };
  }
  
  /**
   * Resample from inputSampleRate (48kHz) to targetSampleRate (16kHz)
   * Uses averaging downsampling for 48kHz → 16kHz (3:1 ratio)
   */
  resample(inputBuffer) {
    if (this.resampleRatio === 1) {
      return inputBuffer.slice();
    }

    // When resampleRatio > 1 we are downsampling (48kHz → 16kHz = 3:1 ratio)
    if (this.resampleRatio > 1) {
      const outputLength = Math.floor(inputBuffer.length / this.resampleRatio);
      const output = new Float32Array(outputLength);

      for (let i = 0; i < outputLength; i++) {
        const start = Math.floor(i * this.resampleRatio);
        const end = Math.min(Math.floor((i + 1) * this.resampleRatio), inputBuffer.length);
        let sum = 0;
        let count = 0;

        for (let j = start; j < end; j++) {
          sum += inputBuffer[j];
          count++;
        }

        output[i] = count > 0 ? sum / count : 0;
      }

      return output;
    }

    // Otherwise we're upsampling (rare, but handle via linear interpolation)
    const outputLength = Math.floor(inputBuffer.length / this.resampleRatio);
    const output = new Float32Array(outputLength);
    const invRatio = this.resampleRatio;

    for (let i = 0; i < outputLength; i++) {
      const sourceIndex = i * invRatio;
      const indexLower = Math.floor(sourceIndex);
      const indexUpper = Math.min(indexLower + 1, inputBuffer.length - 1);
      const weight = sourceIndex - indexLower;
      const lowerSample = inputBuffer[indexLower];
      const upperSample = inputBuffer[indexUpper];
      output[i] = (1 - weight) * lowerSample + weight * upperSample;
    }

    return output;
  }
  
  /**
   * Convert Float32 to Int16 PCM
   */
  floatToInt16(float32Array) {
    const int16Array = new Int16Array(float32Array.length);
    
    for (let i = 0; i < float32Array.length; i++) {
      const s = Math.max(-1, Math.min(1, float32Array[i]));
      int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    
    return int16Array;
  }
  
  /**
   * Calculate RMS (Root Mean Square) for VAD
   * Formula: RMS = sqrt(sum(sample²) / length)
   */
  calculateRMS(samples) {
    let sumSquares = 0;
    for (let i = 0; i < samples.length; i++) {
      sumSquares += samples[i] * samples[i];
    }
    return Math.sqrt(sumSquares / samples.length);
  }
  
  /**
   * Process audio with VAD support
   * CRITICAL: For wake word detection, always process audio (don't wait for VAD)
   */
  process(inputs, outputs, parameters) {
    // ===== CRITICAL: ECHO PREVENTION =====
    // Output silence to prevent microphone input from playing through speakers
    // This prevents feedback loops that cause echo and howling
    // Even though numberOfOutputs: 0 is set, this is a safety measure
    if (outputs && outputs.length > 0) {
      for (let output of outputs) {
        if (output && output.length > 0) {
          for (let channel of output) {
            if (channel) {
              channel.fill(0); // Silence
            }
          }
        }
      }
    }
    
    if (!this.isCapturing) {
      return true;
    }
    
    const input = inputs[0];
    if (!input || !input[0]) {
      return true;
    }
    
    const samples = input[0]; // Mono channel
    
    // CRITICAL: For wake word detection, always accumulate audio (VAD doesn't gate it)
    // Wake word needs continuous audio stream to detect the configured keyword at any time
    
    // Voice Activity Detection (VAD) - if enabled
    if (this.vadEnabled) {
      const rms = this.calculateRMS(samples);
      const currentTimeMs = currentTime * 1000;
      const isSpeech = rms > this.silenceThreshold;
      
      // Send debug data if enabled (for VAD Console Debugger)
      if (this.debugEnabled && currentTimeMs - this.lastDebugTime >= this.debugInterval) {
        this.port.postMessage({
          type: 'vad-debug',
          rms: rms,
          threshold: this.silenceThreshold,
          isSpeech: isSpeech,
          isSpeechActive: this.isSpeechActive,
          timestamp: currentTimeMs
        });
        this.lastDebugTime = currentTimeMs;
      }
      
      if (isSpeech) {
        // Speech detected
        if (!this.isSpeechActive) {
          this.isSpeechActive = true;
          this.speechStartTime = currentTimeMs;
          this.speechStartNotified = false; // Reset notification flag
        }
        
        // Only notify after minimum speech duration (prevent false triggers)
        const speechDuration = currentTimeMs - this.speechStartTime;
        if (!this.speechStartNotified && speechDuration >= this.minSpeechDuration) {
          this.speechStartNotified = true;
          this.port.postMessage({ 
            type: 'speech-started',
            timestamp: currentTimeMs,
            rms: rms,
            speechDuration: speechDuration
          });
        }
        
        this.lastSpeechTime = currentTimeMs;
      } else if (this.isSpeechActive) {
        // Check if silence duration exceeded
        const silenceDuration = currentTimeMs - this.lastSpeechTime;
        const speechDuration = this.lastSpeechTime - this.speechStartTime;
        
        if (silenceDuration > this.silenceDuration && 
            speechDuration > this.minSpeechDuration) {
          // Silence detected - auto-end speech
          this.isSpeechActive = false;
          this.speechStartNotified = false; // Reset for next speech
          
          // Flush remaining buffer if any
          if (this.bufferIndex > 0) {
            const remaining = new Float32Array(this.buffer.slice(0, this.bufferIndex));
            const resampled = this.resample(remaining);
            const pcm = this.floatToInt16(resampled);
            
            const audioMessage = {
              type: 'audio',
              audio: pcm.buffer,
              sampleRate: this.targetSampleRate,
              format: 'pcm_s16le'
            };
            
            // CRITICAL: Include sendToWakeWord flag if this is wake word processor
            if (this.sendToWakeWord) {
              audioMessage.sendToWakeWord = true;
            }
            
            this.port.postMessage(audioMessage, [pcm.buffer]);
            
            this.bufferIndex = 0;
          }
          
          console.log(`[VAD] Speech ended - Silence: ${silenceDuration}ms, Speech: ${speechDuration}ms`);
          
          this.port.postMessage({ 
            type: 'speech-ended',
            timestamp: currentTimeMs,
            silenceDuration: silenceDuration,
            speechDuration: speechDuration,
            rms: rms
          });
        }
      }
    }
    
    // CRITICAL FIX: Always send audio to STT when capturing (don't gate on VAD)
    // VAD should only control auto-finalization, NOT when audio starts being sent
    // This ensures first word is never missed (e.g., "What" in "What time is it?")
    // For wake word detection, always process audio (needs continuous stream)
    // For STT, always send audio when capturing - VAD only used for auto-finalization
    const shouldProcessAudio = this.sendToWakeWord || !this.vadEnabled || this.isCapturing;
    
    // Add to buffer
    for (let i = 0; i < samples.length; i++) {
      this.buffer[this.bufferIndex++] = samples[i];
      
      // When buffer is full, process it (if allowed)
      if (this.bufferIndex >= this.buffer.length && shouldProcessAudio) {
        // Resample to target sample rate (16kHz for both wake word and STT)
        const resampled = this.resample(this.buffer);
        
        // Convert to Int16 PCM
        const pcm = this.floatToInt16(resampled);
        
        // Build audio message
        const audioMessage = {
          type: 'audio',
          audio: pcm.buffer,
          sampleRate: this.targetSampleRate,
          format: 'pcm_s16le'
        };
        
        // CRITICAL: Include sendToWakeWord flag if this is wake word processor
        // Renderer checks for this flag to route audio to wake word detection service
        if (this.sendToWakeWord) {
          audioMessage.sendToWakeWord = true;
        }
        
        // Send to main thread
        this.port.postMessage(audioMessage, [pcm.buffer]);
        
        // Reset buffer
        this.bufferIndex = 0;
      }
    }
    
    return true;
  }
}

registerProcessor('audio-capture-processor', AudioCaptureProcessor);


