import WebSocket from 'ws';
import { EventEmitter } from 'events';

/**
 * Cartesia TTS WebSocket Client - Real-time Text-to-Speech
 * Requirements:
 * - Audio Format: PCM_F32LE @ 48kHz
 * - Voice Config: Experimental controls for speed, emotion, stability, similarity
 */
export class CartesiaTTSWebSocket extends EventEmitter {
  constructor(configOrApiKey, voiceId = null) {
    super();
    
    // Support both config object and direct parameters
    if (typeof configOrApiKey === 'object' && configOrApiKey !== null) {
      this.apiKey = configOrApiKey.apiKey || process.env.CARTESIA_API_KEY;
      this.voiceId = configOrApiKey.voiceId || process.env.CARTESIA_VOICE_ID;
      this.model = configOrApiKey.model || 'sonic-2';
      this.language = configOrApiKey.language || 'en';
    } else {
      this.apiKey = configOrApiKey;
      this.voiceId = voiceId;
      this.model = 'sonic-2';
      this.language = 'en';
    }
    
    this.ws = null;
    this.connected = false;
    this.isConnected = false; // Alias for compatibility
    this.byteAccumulator = new Uint8Array(0);
    this.contextId = null;
  }

  /**
   * Connect to Cartesia TTS WebSocket
   */
  async connect() {
    if (this.connected && this.ws?.readyState === WebSocket.OPEN) {
      return;
    }

    const params = new URLSearchParams({
      api_key: this.apiKey,
      cartesia_version: '2025-04-16'
    });

    const wsUrl = `wss://api.cartesia.ai/tts/websocket?${params.toString()}`;

    try {
      this.ws = new WebSocket(wsUrl);
      // CRITICAL: Node.js ws library may not fully support binaryType = 'arraybuffer'
      // Always receive as Buffer and convert manually for reliability
      // this.ws.binaryType = 'arraybuffer'; // Commented out - handle Buffer directly

      this.ws.on('open', () => {
        this.connected = true;
        this.isConnected = true;
        this.emit('connected');
      });

      this.ws.on('message', (data) => {
        this.handleMessage(data);
      });

      this.ws.on('error', (error) => {
        this.emit('error', error);
      });

      this.ws.on('close', () => {
        this.connected = false;
        this.isConnected = false;
        this.emit('disconnected');
      });

    } catch (error) {
      this.emit('error', error);
      throw error;
    }
  }

  /**
   * Handle incoming WebSocket messages
   * CRITICAL: Node.js ws library sends ALL messages (JSON and binary) as Buffers
   * Must check if Buffer contains JSON before treating as binary audio
   */
  handleMessage(data) {
    // CRITICAL FIX: Node.js ws library sends ALL messages as Buffers (both JSON and binary)
    // Must check if Buffer contains JSON first - otherwise JSON gets processed as binary audio!
    if (Buffer.isBuffer(data)) {
      // Check if this Buffer contains JSON (Cartesia sends JSON messages as Buffers)
      // JSON messages start with '{' or '[' - binary audio will have random byte values
      // CRITICAL: Binary audio (Float32) will have random byte patterns, JSON will be ASCII text
      const firstByte = data[0];
      const secondByte = data.length > 1 ? data[1] : 0;
      // Check for JSON object '{' or array '[' or whitespace before '{'
      const isLikelyJSON = firstByte === 0x7B || // '{'
                          firstByte === 0x5B || // '['
                          (firstByte === 0x20 && secondByte === 0x7B) || // ' {'
                          (firstByte === 0x0A && secondByte === 0x7B) || // '\n{'
                          (firstByte === 0x0D && secondByte === 0x7B); // '\r{'
      
      if (isLikelyJSON) {
        // Likely JSON - try to parse it
        try {
          const messageStr = data.toString('utf8').trim();
          const message = JSON.parse(messageStr);
          
          if (message.type === 'chunk' && message.data) {
            // CRITICAL: Cartesia sends audio chunks as JSON with Base64 data
            this.handleBase64AudioChunk(message);
          } else if (message.type === 'done') {
            this.emit('done', { contextId: message.context_id });
            // Clear accumulator on context completion
            if (message.context_id === this.contextId) {
              this.byteAccumulator = new Uint8Array(0);
            }
          } else if (message.type === 'error') {
            this.emit('error', new Error(message.message || message.error));
          } else if (message.context_id) {
            this.contextId = message.context_id;
          }
          return; // Successfully handled as JSON
        } catch (error) {
          // Not valid JSON - fall through to binary handling
          if (process.env.DEBUG_AUDIO === 'true' || process.env.NODE_ENV === 'development') {
            console.warn(`[Cartesia TTS] ⚠️ Buffer starts with '{' but failed to parse as JSON - treating as binary`);
          }
        }
      }
      
      // Binary audio data (or invalid JSON that looks like binary)
      this.handleBinaryAudioChunk(data);
    } else if (data instanceof ArrayBuffer) {
      // ArrayBuffer - treat as binary audio
      this.handleBinaryAudioChunk(data);
    } else {
      // String or other type - try to parse as JSON
      try {
        const message = typeof data === 'string' ? JSON.parse(data) : data;
        
        if (message.type === 'chunk' && message.data) {
          this.handleBase64AudioChunk(message);
        } else if (message.type === 'done') {
          this.emit('done', { contextId: message.context_id });
          if (message.context_id === this.contextId) {
            this.byteAccumulator = new Uint8Array(0);
          }
        } else if (message.type === 'error') {
          this.emit('error', new Error(message.message || message.error));
        } else if (message.context_id) {
          this.contextId = message.context_id;
        }
      } catch (error) {
        // Invalid - ignore
        if (process.env.DEBUG_AUDIO === 'true' || process.env.NODE_ENV === 'development') {
          console.warn(`[Cartesia TTS] ⚠️ Failed to parse message:`, error.message);
        }
      }
    }
  }

  /**
   * Handle binary audio chunks (PCM_F32LE @ 48kHz)
   * CRITICAL: Handles non-4-byte-aligned chunks per Cartesia requirements
   * Based on: @SOURCE CODE/cartesia-requirements.md (lines 450-519)
   */
  handleBinaryAudioChunk(data) {
    // CRITICAL FIX: Per BYTE-ACCUMULATION-LOGIC-COMPREHENSIVE.md
    // We MUST preserve ALL bytes from incoming chunks (even if not 4-byte aligned)
    // The byte accumulation logic will handle alignment AFTER combining with accumulator
    // DO NOT truncate bytes before accumulation - this causes data loss!
    let dataArray;
    
    if (data instanceof ArrayBuffer) {
      // ArrayBuffer - preserve ALL bytes (byte accumulation will handle alignment)
      dataArray = new Uint8Array(data);
    } else if (Buffer.isBuffer(data)) {
      // Buffer - CRITICAL: Preserve ALL bytes, handle byteOffset alignment if needed
      // Per BYTE-ACCUMULATION-LOGIC-COMPREHENSIVE.md: Convert to Uint8Array preserving all bytes
      // The accumulation logic will extract complete 4-byte samples AFTER combining
      // DO NOT truncate byteLength - all bytes must be preserved for accumulation!
      
      // Create Uint8Array copy preserving ALL bytes (even if not 4-byte aligned)
      // Per guide: "Convert incoming data to Uint8Array" - this creates a copy
      // This ensures we have clean data while preserving all bytes for accumulation
      if (data.byteLength > 0) {
        // Create explicit copy to ensure clean Uint8Array (handles byteOffset automatically)
        // This preserves ALL bytes regardless of alignment
        dataArray = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
      } else {
        // Empty buffer - skip
        dataArray = new Uint8Array(0);
      }
      
      // Log if byteLength is not 4-byte aligned (this is expected and handled by accumulation)
      if (process.env.DEBUG_AUDIO === 'true' || process.env.NODE_ENV === 'development') {
        if (data.byteLength % 4 !== 0) {
          console.log(`[Cartesia TTS] 📦 Received chunk: ${data.byteLength} bytes (${data.byteLength % 4} remainder) - will accumulate`);
        }
        if (data.byteOffset % 4 !== 0) {
          console.log(`[Cartesia TTS] 📦 Buffer byteOffset: ${data.byteOffset} (not 4-byte aligned) - handled`);
        }
      }
    } else {
      // Fallback - try to convert, preserve all bytes
      dataArray = new Uint8Array(data);
    }
    
    // Accumulate bytes to ensure 4-byte alignment (Float32 = 4 bytes)
    const combined = new Uint8Array(this.byteAccumulator.length + dataArray.length);
    combined.set(this.byteAccumulator);
    combined.set(dataArray, this.byteAccumulator.length);
    
    // Process complete 4-byte samples only (per Cartesia requirements)
    const totalBytes = combined.length;
    const remainderBytes = totalBytes % 4;
    const completeSampleBytes = totalBytes - remainderBytes;
    const sampleCount = Math.floor(totalBytes / 4);
    
    let audioSamples = null;
    
    if (completeSampleBytes > 0) {
      // CRITICAL FIX: Use ArrayBuffer for proper alignment (per requirements)
      // This ensures byteOffset = 0 and proper Float32Array alignment
      // CRITICAL: Verify completeSampleBytes is actually a multiple of 4
      const verifiedCompleteBytes = Math.floor(completeSampleBytes / 4) * 4;
      
      if (verifiedCompleteBytes === 0) {
        console.warn(`[Cartesia TTS] ⚠️ No complete samples available after verification (${completeSampleBytes} bytes)`);
        // Save all bytes for next accumulation
        this.byteAccumulator = combined;
        return;
      }
      
      if (verifiedCompleteBytes < completeSampleBytes) {
        console.warn(`[Cartesia TTS] ⚠️ completeSampleBytes calculation error: ${completeSampleBytes} -> ${verifiedCompleteBytes}`);
      }
      
      // CRITICAL: Create aligned ArrayBuffer and copy bytes carefully
      const alignedSamplesBuffer = new ArrayBuffer(verifiedCompleteBytes);
      const destView = new Uint8Array(alignedSamplesBuffer);
      
      // Copy bytes one by one to ensure no corruption
      for (let i = 0; i < verifiedCompleteBytes; i++) {
        destView[i] = combined[i];
      }
      
      // CRITICAL: Verify ArrayBuffer is properly aligned before creating Float32Array
      if (alignedSamplesBuffer.byteLength % 4 !== 0) {
        console.error(`[Cartesia TTS] ❌ CRITICAL: ArrayBuffer byteLength (${alignedSamplesBuffer.byteLength}) is NOT a multiple of 4!`);
        // Save all bytes for next accumulation
        this.byteAccumulator = combined;
        return;
      }
      
      // CRITICAL: Verify byte-level integrity before Float32Array creation
      // Check first few bytes to ensure they're reasonable (not all zeros, not all 0xFF)
      let allZeros = true;
      let allOnes = true;
      for (let i = 0; i < Math.min(16, verifiedCompleteBytes); i++) {
        if (destView[i] !== 0) allZeros = false;
        if (destView[i] !== 0xFF) allOnes = false;
      }
      
      if (allZeros || allOnes) {
        console.warn(`[Cartesia TTS] ⚠️ Suspicious byte pattern detected (all ${allZeros ? 'zeros' : 'ones'}) - may indicate corruption`);
      }
      
      // Now create Float32Array from verified aligned buffer
      audioSamples = new Float32Array(alignedSamplesBuffer);
      
      // CRITICAL: Immediate validation - check for corruption BEFORE processing
      // Check first 100 samples for extreme values that indicate misalignment
      let corruptionDetected = false;
      let corruptionSampleIndex = -1;
      let corruptionValue = 0;
      
      for (let i = 0; i < Math.min(100, audioSamples.length); i++) {
        const sample = audioSamples[i];
        // Valid audio samples should be in range [-1.0, 1.0]
        // Values > 2.0 or < -2.0 indicate corruption/misalignment (lowered from 10.0)
        // Even slight out-of-range values can cause static when clamped
        if (!isFinite(sample) || Math.abs(sample) > 2.0) {
          corruptionDetected = true;
          corruptionSampleIndex = i;
          corruptionValue = sample;
          break;
        }
      }
      
      if (corruptionDetected) {
        console.error(`[Cartesia TTS] ❌ CRITICAL: Corruption detected in Float32Array at sample ${corruptionSampleIndex}: ${corruptionValue}`);
        console.error(`[Cartesia TTS] ❌ Buffer info - verifiedCompleteBytes: ${verifiedCompleteBytes}, combined.length: ${combined.length}, byteAccumulator.length: ${this.byteAccumulator.length}`);
        console.error(`[Cartesia TTS] ❌ First 32 bytes (hex): ${Array.from(destView.slice(0, Math.min(32, verifiedCompleteBytes))).map(b => b.toString(16).padStart(2, '0')).join(' ')}`);
        console.error(`[Cartesia TTS] ❌ First 4 Float32 samples (before validation): ${Array.from(audioSamples.slice(0, 4)).map(s => s.toExponential(2)).join(', ')}`);
        
        // CRITICAL: Reset accumulator on corruption - corrupted data will never align correctly
        // Saving corrupted bytes will just propagate the corruption
        console.error(`[Cartesia TTS] ❌ Resetting byteAccumulator to prevent corruption propagation`);
        this.byteAccumulator = new Uint8Array(0);
        
        // Save only the remainder bytes (after the corrupted complete samples)
        const remainderAfterCorruption = combined.slice(verifiedCompleteBytes);
        if (remainderAfterCorruption.length > 0) {
          this.byteAccumulator = remainderAfterCorruption;
          console.warn(`[Cartesia TTS] ⚠️ Saved ${remainderAfterCorruption.length} remainder bytes after corruption`);
        }
        
        return;
      }
      
      // CRITICAL FIX: Create NEW validated array instead of modifying in-place
      // This prevents any floating-point precision issues or corruption
      // Values outside [-1.0, 1.0] indicate corruption/misalignment
      const validatedSamples = new Float32Array(audioSamples.length);
      let invalidCount = 0;
      let maxAbsValue = 0;
      
      for (let i = 0; i < audioSamples.length; i++) {
        let sample = audioSamples[i];
        
        // Handle NaN and Infinity - replace with silence
        if (isNaN(sample) || !isFinite(sample)) {
          validatedSamples[i] = 0;
          invalidCount++;
        } else {
          // CRITICAL: Per Cartesia requirements - clamp ALL samples to valid range [-1.0, 1.0]
          // Values outside [-1.0, 1.0] indicate corruption/misalignment
          // Clamping in-range values is a no-op (Math.max(-1.0, Math.min(1.0, 0.5)) = 0.5)
          const originalSample = sample;
          sample = Math.max(-1.0, Math.min(1.0, sample));
          
          // Track if sample was out of range (indicates corruption)
          if (originalSample < -1.0 || originalSample > 1.0) {
            maxAbsValue = Math.max(maxAbsValue, Math.abs(originalSample)); // Track original out-of-range value
          } else {
            maxAbsValue = Math.max(maxAbsValue, Math.abs(sample));
          }
          
          validatedSamples[i] = sample;
        }
      }
      
      // Log warnings if corruption detected (per Cartesia requirements)
      // Values outside [-1.0, 1.0] indicate corruption/misalignment
      if (invalidCount > 0) {
        console.warn(`[Cartesia TTS] ⚠️ Found ${invalidCount} invalid samples (NaN/Inf) in chunk - replaced with silence`);
      }
      if (maxAbsValue > 1.0) {
        console.warn(`[Cartesia TTS] ⚠️ CORRUPTION DETECTED: Found out-of-range samples (max: ${maxAbsValue.toFixed(3)}) - indicates misalignment/corruption`);
        console.warn(`[Cartesia TTS] ⚠️ This causes static noise - clamped to valid range`);
      }
      
      // Diagnostic: Log sample statistics for debugging
      if (process.env.DEBUG_AUDIO === 'true' || process.env.NODE_ENV === 'development') {
        const rms = Math.sqrt(validatedSamples.reduce((sum, s) => sum + s * s, 0) / validatedSamples.length);
        console.log(`[Cartesia TTS] 📊 Chunk stats - Samples: ${validatedSamples.length}, RMS: ${rms.toFixed(4)}, Max: ${maxAbsValue.toFixed(4)}, Invalid: ${invalidCount}`);
      }
      
      // Use validated samples instead of original
      audioSamples = validatedSamples;
    }
    
    // Save leftover bytes for next chunk (per Cartesia requirements)
    if (remainderBytes > 0) {
      this.byteAccumulator = combined.slice(completeSampleBytes);
    } else {
      this.byteAccumulator = new Uint8Array(0);
    }
    
    // Emit audio chunk only if we have valid samples
    if (audioSamples && audioSamples.length > 0) {
      // CRITICAL FIX: Create ArrayBuffer directly from validated samples
      // This ensures proper alignment and prevents any buffer sharing issues
      const samplesBuffer = new ArrayBuffer(audioSamples.byteLength);
      const samplesView = new Float32Array(samplesBuffer);
      samplesView.set(audioSamples);
      
      const audioData = {
        samples: audioSamples, // Float32Array for compatibility
        samplesBuffer: samplesBuffer, // ArrayBuffer for high-precision IPC transfer
        sampleRate: 48000,
        format: 'pcm_f32le',
        timestamp: Date.now()
      };
      
      // VERIFY: Log sample rate leaving Cartesia TTS
      if (process.env.DEBUG_AUDIO_SAMPLE_RATE === 'true' || process.env.NODE_ENV === 'development') {
        console.log(`[Cartesia TTS] ✅ Audio chunk emitted: ${audioSamples.length} samples @ ${audioData.sampleRate}Hz`);
      }
      
      this.emit('audio', audioData);
      this.emit('audio-chunk', audioData);
    }
  }

  /**
   * Handle base64 encoded audio chunks
   * CRITICAL: Cartesia sends chunks as JSON: {"type": "chunk", "data": "base64...", "context_id": "..."}
   * CRITICAL: Must accumulate bytes for proper 4-byte alignment
   */
  handleBase64AudioChunk(message) {
    const base64Data = message.data;
    const contextId = message.context_id || this.contextId;
    
    try {
      // Decode Base64 to binary
      const binaryString = Buffer.from(base64Data, 'base64');
      const newChunk = new Uint8Array(binaryString);
      
      // ===== BYTE ACCUMULATION (CRITICAL) =====
      // Combine new chunk with leftover bytes from previous chunks
      const combined = new Uint8Array(this.byteAccumulator.length + newChunk.length);
      combined.set(this.byteAccumulator, 0);
      combined.set(newChunk, this.byteAccumulator.length);
      
      // Calculate how many complete 4-byte samples we have
      const totalBytes = combined.length;
      const remainderBytes = totalBytes % 4;
      const completeSampleBytes = totalBytes - remainderBytes;
      
      if (completeSampleBytes > 0) {
        // Extract complete samples only
        const alignedSamplesBuffer = new ArrayBuffer(completeSampleBytes);
        new Uint8Array(alignedSamplesBuffer).set(combined.slice(0, completeSampleBytes));
        
        // Convert to Float32Array (aligned buffer guaranteed)
        const audioSamples = new Float32Array(alignedSamplesBuffer);
        
        // CRITICAL FIX: Create NEW validated array with aggressive validation
        // This prevents any floating-point precision issues or corruption
        const validatedSamples = new Float32Array(audioSamples.length);
        let invalidCount = 0;
        let maxAbsValue = 0;
        
        for (let i = 0; i < audioSamples.length; i++) {
          let sample = audioSamples[i];
          
          // Handle NaN and Infinity - replace with silence
          if (isNaN(sample) || !isFinite(sample)) {
            validatedSamples[i] = 0;
            invalidCount++;
          } else {
            // CRITICAL: Per Cartesia requirements - clamp ALL samples to valid range [-1.0, 1.0]
            // Values outside [-1.0, 1.0] indicate corruption/misalignment
            // Clamping in-range values is a no-op (Math.max(-1.0, Math.min(1.0, 0.5)) = 0.5)
            const originalSample = sample;
            sample = Math.max(-1.0, Math.min(1.0, sample));
            
            // Track if sample was out of range (indicates corruption)
            if (originalSample < -1.0 || originalSample > 1.0) {
              maxAbsValue = Math.max(maxAbsValue, Math.abs(originalSample)); // Track original out-of-range value
            } else {
              maxAbsValue = Math.max(maxAbsValue, Math.abs(sample));
            }
            
            validatedSamples[i] = sample;
          }
        }
        
        // Log warnings if corruption detected (per Cartesia requirements)
        // Values outside [-1.0, 1.0] indicate corruption/misalignment
        if (invalidCount > 0) {
          console.warn(`[Cartesia TTS] ⚠️ Found ${invalidCount} invalid samples (NaN/Inf) in Base64 chunk - replaced with silence`);
        }
        if (maxAbsValue > 1.0) {
          console.warn(`[Cartesia TTS] ⚠️ CORRUPTION DETECTED: Found out-of-range samples (max: ${maxAbsValue.toFixed(3)}) in Base64 chunk - indicates misalignment/corruption`);
          console.warn(`[Cartesia TTS] ⚠️ This causes static noise - clamped to valid range`);
        }
        
        // Diagnostic: Log sample statistics for debugging
        if (process.env.DEBUG_AUDIO === 'true' || process.env.NODE_ENV === 'development') {
          const rms = Math.sqrt(validatedSamples.reduce((sum, s) => sum + s * s, 0) / validatedSamples.length);
          console.log(`[Cartesia TTS] 📊 Base64 chunk stats - Samples: ${validatedSamples.length}, RMS: ${rms.toFixed(4)}, Max: ${maxAbsValue.toFixed(4)}, Invalid: ${invalidCount}`);
        }
        
        // CRITICAL FIX: Create ArrayBuffer directly from validated samples
        // This ensures proper alignment and prevents any buffer sharing issues
        const samplesBuffer = new ArrayBuffer(validatedSamples.byteLength);
        const samplesView = new Float32Array(samplesBuffer);
        samplesView.set(validatedSamples);
        
        const audioData = {
          samples: validatedSamples, // Float32Array for compatibility
          samplesBuffer: samplesBuffer, // ArrayBuffer for high-precision IPC transfer
          sampleRate: 48000,
          encoding: 'pcm_f32le',
          format: 'pcm_f32le',
          contextId: contextId,
          timestamp: Date.now()
        };
        
        // VERIFY: Log sample rate leaving Cartesia TTS (Base64 path)
        if (process.env.DEBUG_AUDIO_SAMPLE_RATE === 'true' || process.env.NODE_ENV === 'development') {
          console.log(`[Cartesia TTS] ✅ Audio chunk emitted (Base64): ${validatedSamples.length} samples @ ${audioData.sampleRate}Hz`);
        }
        
        this.emit('audio', audioData);
        this.emit('audio-chunk', audioData);
      }
      
      // Save leftover bytes for next chunk
      if (remainderBytes > 0) {
        this.byteAccumulator = combined.slice(completeSampleBytes);
      } else {
        this.byteAccumulator = new Uint8Array(0);
      }
      
    } catch (error) {
      console.error('❌ TTS: Failed to process Base64 audio chunk:', error.message);
      this.emit('error', error);
    }
  }

  /**
   * Generate speech from text
   * CRITICAL: Uses Cartesia's live real-time API format
   */
  async generate(text, options = {}) {
    if (!this.connected || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
      if (!this.connected) {
        await this.connect();
      } else {
        throw new Error('TTS: WebSocket not connected');
      }
    }

    // Generate context ID (sanitize for Cartesia requirements)
    const contextId = this.sanitizeContextId(`ctx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
    this.contextId = contextId;

    // Build request according to Cartesia API specification
    const request = {
      model_id: this.model || 'sonic-2',
      transcript: text, // CRITICAL: field name is "transcript", NOT "text"
      voice: {
        mode: 'id',
        id: this.voiceId
      },
      language: this.language || 'en',
      context_id: contextId,
      output_format: {
        container: 'raw',
        encoding: 'pcm_f32le',
        sample_rate: 48000
      },
      add_timestamps: false,
      max_buffer_delay_ms: 200
    };

    // Add voice quality controls if provided
    if (options.speed && options.speed >= 0.5 && options.speed <= 2.0) {
      request.speed = options.speed;
    }

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(request));
      this.emit('request-sent', { contextId, text });
      return contextId;
    }

    throw new Error('WebSocket not connected');
  }

  /**
   * Sanitize context ID (alphanumeric + _ - only)
   */
  sanitizeContextId(id) {
    return id.replace(/[^a-z0-9_-]/gi, '');
  }

  /**
   * Cancel ongoing generation
   */
  async cancel(contextId) {
    if (this.ws && this.connected) {
      this.ws.send(JSON.stringify({
        type: 'cancel',
        context_id: contextId
      }));
    }
  }

  /**
   * Disconnect
   */
  async disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.connected = false;
    this.isConnected = false;
    this.byteAccumulator = new Uint8Array(0);
  }

  getStatus() {
    return {
      connected: this.connected,
      isConnected: this.isConnected,
      contextId: this.contextId
    };
  }

  getStats() {
    return {};
  }
}
