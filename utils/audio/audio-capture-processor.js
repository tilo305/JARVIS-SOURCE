/**
 * Audio Capture Processor - With Voice Activity Detection (VAD)
 * REAL-TIME LIVE AUDIO PROCESSING - Streams microphone audio continuously
 * 
 * This is a LIVE, REAL-TIME implementation using AudioWorklet:
 * - Processes audio in real-time chunks (128 samples per quantum ≈ 2.67ms @ 48kHz)
 * - Streams audio immediately to backend (no buffering delays)
 * - Uses live microphone input via getUserMedia()
 * - No file-based or offline processing
 * 
 * VAD Features:
 * - Automatic speech start/end detection (real-time RMS calculation)
 * - Configurable silence threshold
 * - Hands-free conversation mode support
 * - Real-time RMS-based detection
 * 
 * CRITICAL FIX:
 * - Audio sent immediately when capturing starts (not gated by VAD)
 * - VAD only controls auto-finalization (ending speech after silence)
 * - Ensures first word is never missed
 */

class AudioCaptureProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    
    // Configuration
    this.inputSampleRate = sampleRate; // Browser sample rate (usually 48kHz)
    this.targetSampleRate = options?.processorOptions?.targetSampleRate || 16000;
    this.resampleRatio = this.inputSampleRate / this.targetSampleRate;
    
    // Optional: Check if this processor is for wake word detection
    this.sendToWakeWord = options?.processorOptions?.sendToWakeWord === true;
    
    // Buffer
    this.buffer = new Float32Array(4096);
    this.bufferIndex = 0;
    
    // State
    this.isCapturing = false;
    
    // Voice Activity Detection (VAD) for hands-free operation
    this.vadEnabled = true; // ENABLED BY DEFAULT for continuous conversation
    this.silenceThreshold = 0.01; // RMS threshold for silence detection (0.005-0.03 range)
    this.silenceDuration = 3000; // ms of silence before auto-end (3 seconds - allows natural pauses)
    this.lastSpeechTime = 0; // Timestamp of last detected speech
    this.isSpeechActive = false; // Currently detecting speech
    this.minSpeechDuration = 300; // Minimum speech duration before processing (ms)
    this.speechStartTime = 0; // When speech started
    this.speechStartNotified = false; // Prevent duplicate speech-started events
    
    // Debug mode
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
   * Resample from inputSampleRate to target sample rate
   */
  resample(inputBuffer) {
    const outputLength = Math.floor(inputBuffer.length / this.resampleRatio);
    const output = new Float32Array(outputLength);
    
    for (let i = 0; i < outputLength; i++) {
      const sourceIndex = Math.floor(i * this.resampleRatio);
      output[i] = inputBuffer[sourceIndex];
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
    
    // Voice Activity Detection (VAD) - if enabled
    if (this.vadEnabled) {
      const rms = this.calculateRMS(samples);
      const currentTimeMs = currentTime * 1000;
      const isSpeech = rms > this.silenceThreshold;
      
      // Send debug data if enabled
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
          this.speechStartNotified = false;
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
          this.speechStartNotified = false;
          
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
            
            // Optional: Include flag if this is wake word processor
            if (this.sendToWakeWord) {
              audioMessage.sendToWakeWord = true;
            }
            
            this.port.postMessage(audioMessage, [pcm.buffer]);
            
            this.bufferIndex = 0;
          }
          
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
    
    // CRITICAL: Always send audio when capturing (don't gate on VAD)
    // VAD should only control auto-finalization, NOT when audio starts being sent
    // This ensures first word is never missed
    // For wake word detection, always process audio (needs continuous stream)
    const shouldProcessAudio = this.sendToWakeWord || !this.vadEnabled || this.isCapturing;
    
    // Add to buffer
    for (let i = 0; i < samples.length; i++) {
      this.buffer[this.bufferIndex++] = samples[i];
      
      // When buffer is full, process it (if allowed)
      if (this.bufferIndex >= this.buffer.length && shouldProcessAudio) {
        // Resample to target sample rate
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
        
        // Optional: Include flag if this is wake word processor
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

