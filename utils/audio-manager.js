/**
 * Audio Manager - Main Thread Integration
 * REAL-TIME LIVE AUDIO MANAGEMENT
 * 
 * Sets up and manages AudioWorklet processors for LIVE, REAL-TIME:
 * - Live microphone capture (streaming)
 * - Live audio playback (streaming chunks)
 * - Real-time wake word detection (continuous monitoring)
 * - Real-time VAD (Voice Activity Detection)
 * 
 * All audio processing is done in real-time with no file-based or batch processing.
 */

class AudioManager {
  constructor() {
    this.audioContext = null;
    this.audioWorkletNode = null;
    this.micStream = null;
    
    this.audioOutputContext = null;
    this.audioPlaybackNode = null;
    
    this.wakeWordAudioContext = null;
    this.wakeWordAudioWorkletNode = null;
    this.wakeWordMicStream = null;
    
    // Event handlers
    this.onAudioData = null;
    this.onSpeechStarted = null;
    this.onSpeechEnded = null;
    this.onPlaybackStarted = null;
    this.onPlaybackStopped = null;
    this.onScramblingDetected = null;
  }

  /**
   * Setup audio input (microphone)
   */
  async setupAudioInput() {
    try {
      // Load audio settings from settings.json
      const audioSettings = await this._loadAudioSettings();

      // Get microphone stream with settings from settings.json
      this.micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: audioSettings.capture.channelCount,
          sampleRate: audioSettings.capture.sampleRate,
          echoCancellation: audioSettings.capture.echoCancellation,
          noiseSuppression: audioSettings.capture.noiseSuppression,
          autoGainControl: audioSettings.capture.autoGainControl // ✅ CRITICAL - Prevents 233x amplification
        }
      });

      // Create audio context with settings
      this.audioContext = new AudioContext({ sampleRate: audioSettings.capture.sampleRate });

      // Load AudioWorklet processor
      await this.audioContext.audioWorklet.addModule('audio-capture-processor.js');

      // CRITICAL: Wait for module registration to complete (from settings)
      await new Promise(resolve => setTimeout(resolve, audioSettings.audioWorklet.addModuleDelay));

      // Load VAD settings before creating worklet node
      const vadSettings = await this._loadVADSettings();

      // Create worklet node with settings from settings.json
      this.audioWorkletNode = new AudioWorkletNode(this.audioContext, 'audio-capture-processor', {
        numberOfInputs: 1,
        numberOfOutputs: 0,
        channelCount: audioSettings.capture.channelCount,
        processorOptions: {
          targetSampleRate: audioSettings.capture.targetSampleRate,
          captureBufferSize: audioSettings.buffers.captureSize,
          vadSettings: {
            enabled: vadSettings.enabled,
            rmsThreshold: vadSettings.rmsThreshold,
            silenceDuration: vadSettings.silenceDuration,
            minSpeechDuration: vadSettings.minSpeechDuration
          },
          bufferCopyEnabled: audioSettings.audioWorklet.bufferCopyEnabled,
          validateSamples: audioSettings.audioWorklet.validateSamples,
          clampSamples: audioSettings.audioWorklet.clampSamples,
          detectInvalidSamples: audioSettings.audioWorklet.detectInvalidSamples,
          outputSilence: audioSettings.audioWorklet.outputSilence
        }
      });

      // Handle audio data and VAD events from worklet
      this.audioWorkletNode.port.onmessage = (event) => {
        switch (event.data.type) {
          case 'audio':
            // Send audio to handler
            if (this.onAudioData) {
              this.onAudioData(event.data.audio, event.data);
            }
            break;

          case 'speech-started':
            console.log('VAD: Speech started', event.data);
            if (this.onSpeechStarted) {
              this.onSpeechStarted(event.data);
            }
            break;

          case 'speech-ended':
            console.log('VAD: Speech ended', event.data);
            if (this.onSpeechEnded) {
              this.onSpeechEnded(event.data);
            }
            break;

          case 'vad-enabled':
            console.log('VAD: Enabled');
            break;

          case 'vad-disabled':
            console.log('VAD: Disabled');
            break;

          case 'vad-debug':
            // Debug information - can be logged or handled
            if (this.debugEnabled) {
              console.log('VAD Debug:', event.data);
            }
            break;

          case 'capture-started':
            console.log('Audio capture started');
            break;

          case 'capture-stopped':
            console.log('Audio capture stopped');
            break;
        }
      };

      // VAD settings are now passed via processorOptions, but we can still send enable message
      // The processor will use settings from processorOptions
      if (vadSettings.enabled) {
        this.audioWorkletNode.port.postMessage({ type: 'enable-vad' });
      }

      // Connect audio graph
      const source = this.audioContext.createMediaStreamSource(this.micStream);
      source.connect(this.audioWorkletNode);

      console.log('Audio input setup complete');
      return { audioContext: this.audioContext, audioWorkletNode: this.audioWorkletNode, micStream: this.micStream };

    } catch (error) {
      console.error('Audio input setup failed:', error);
      throw error;
    }
  }

  /**
   * Setup audio output (speakers)
   */
  async setupAudioOutput() {
    try {
      // Load audio settings
      const audioSettings = await this._loadAudioSettings();

      this.audioOutputContext = new AudioContext({ sampleRate: audioSettings.playback.sampleRate });
      await this.audioOutputContext.audioWorklet.addModule('audio-playback-processor.js');

      // CRITICAL: Wait for module registration to complete (from settings)
      await new Promise(resolve => setTimeout(resolve, audioSettings.audioWorklet.addModuleDelay));

      // Create playback node with settings from settings.json
      this.audioPlaybackNode = new AudioWorkletNode(
        this.audioOutputContext,
        'audio-playback-processor',
        {
          processorOptions: {
            playbackBufferSize: audioSettings.buffers.playbackSize,
            validation: audioSettings.audioWorklet?.validation || {
              enabled: true,
              clampRange: { min: -1.0, max: 1.0 },
              replaceInvalidWithSilence: true,
              logInvalidSamples: true,
              detectNaN: true,
              detectInfinity: true,
              detectOutOfRange: true
            }
          }
        }
      );

      this.audioPlaybackNode.connect(this.audioOutputContext.destination);

      // Listen for playback events
      this.audioPlaybackNode.port.onmessage = (event) => {
        const { type } = event.data;

        // Handle scrambling detection
        if (type === 'scrambling-detected') {
          console.error('Scrambling detected:', event.data);
          if (this.onScramblingDetected) {
            this.onScramblingDetected(event.data);
          }
        }

        // Log buffer state periodically
        if (type === 'buffer-state') {
          console.log(`Buffer: ${event.data.utilization}% full`);
        }

        if (type === 'playback-stopped') {
          console.log('Audio playback completed');
          if (this.onPlaybackStopped) {
            this.onPlaybackStopped();
          }
        }

        if (type === 'playback-started') {
          console.log('Audio playback started');
          if (this.onPlaybackStarted) {
            this.onPlaybackStarted();
          }
        }

        if (type === 'playback-reset') {
          console.log('Playback buffer reset');
        }

        if (type === 'warning') {
          console.warn('Playback warning:', event.data.message);
        }
      };

      console.log('Audio output setup complete');
      return { audioOutputContext: this.audioOutputContext, audioPlaybackNode: this.audioPlaybackNode };

    } catch (error) {
      console.error('Audio output setup failed:', error);
      throw error;
    }
  }

  /**
   * Start continuous wake word detection
   */
  async startContinuousWakeWordDetection() {
    try {
      console.log('Starting continuous wake word detection...');
      
      // Load audio and wake word settings
      const audioSettings = await this._loadAudioSettings();
      const wakeWordSettings = await this._loadWakeWordSettings();

      // Get microphone stream for wake word detection with settings
      this.wakeWordMicStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: audioSettings.capture.channelCount,
          sampleRate: audioSettings.capture.sampleRate, // Capture at 48kHz for better quality
          echoCancellation: audioSettings.capture.echoCancellation,
          noiseSuppression: audioSettings.capture.noiseSuppression,
          autoGainControl: audioSettings.capture.autoGainControl // ✅ CRITICAL - Prevents 233x amplification
        }
      });

      // Create separate AudioContext for wake word with settings
      this.wakeWordAudioContext = new AudioContext({ sampleRate: audioSettings.capture.sampleRate });

      // Load AudioWorklet processor
      await this.wakeWordAudioContext.audioWorklet.addModule('audio-capture-processor.js');

      // CRITICAL: Wait for module registration to complete (from settings)
      await new Promise(resolve => setTimeout(resolve, audioSettings.audioWorklet.addModuleDelay));

      // Create AudioWorkletNode configured for wake word detection
      this.wakeWordAudioWorkletNode = new AudioWorkletNode(
        this.wakeWordAudioContext,
        'audio-capture-processor',
        {
          numberOfInputs: 1,
          numberOfOutputs: 0,
          channelCount: 1,
          processorOptions: {
            targetSampleRate: wakeWordSettings.requiredSampleRate || audioSettings.capture.targetSampleRate, // Resample 48kHz → 16kHz for Porcupine
            sendToWakeWord: true // Flag to route audio to wake word service
          }
        }
      );

      // Handle audio data from wake word AudioWorklet
      this.wakeWordAudioWorkletNode.port.onmessage = async (event) => {
        if (event.data.type === 'capture-started') {
          console.log('AudioWorklet processor started capturing audio');
          return;
        }
        
        // Process audio data for wake word detection
        if (event.data.type === 'audio' && event.data.sendToWakeWord === true) {
          const audioData = event.data.audio;
          // Send audio to wake word service handler
          if (this.onWakeWordAudio) {
            await this.onWakeWordAudio(audioData);
          }
        }
      };

      // Connect audio graph for wake word
      const source = this.wakeWordAudioContext.createMediaStreamSource(this.wakeWordMicStream);
      source.connect(this.wakeWordAudioWorkletNode);

      // Start the processor
      this.wakeWordAudioWorkletNode.port.postMessage({ type: 'start' });
      
      console.log('Continuous wake word detection started');
      return { 
        wakeWordAudioContext: this.wakeWordAudioContext, 
        wakeWordAudioWorkletNode: this.wakeWordAudioWorkletNode, 
        wakeWordMicStream: this.wakeWordMicStream 
      };

    } catch (error) {
      console.error('Failed to start continuous detection:', error);
      throw error;
    }
  }

  /**
   * Start audio capture
   */
  startCapture() {
    if (this.audioWorkletNode) {
      this.audioWorkletNode.port.postMessage({ type: 'start' });
    }
  }

  /**
   * Stop audio capture
   */
  stopCapture() {
    if (this.audioWorkletNode) {
      this.audioWorkletNode.port.postMessage({ type: 'stop' });
    }
  }

  /**
   * Enable VAD
   */
  enableVAD() {
    if (this.audioWorkletNode) {
      this.audioWorkletNode.port.postMessage({ type: 'enable-vad' });
    }
  }

  /**
   * Disable VAD
   */
  disableVAD() {
    if (this.audioWorkletNode) {
      this.audioWorkletNode.port.postMessage({ type: 'disable-vad' });
    }
  }

  /**
   * Set VAD threshold
   */
  setVADThreshold(threshold) {
    if (this.audioWorkletNode) {
      this.audioWorkletNode.port.postMessage({ 
        type: 'set-vad-threshold', 
        threshold: threshold 
      });
    }
  }

  /**
   * Set VAD silence duration
   */
  setVADDuration(duration) {
    if (this.audioWorkletNode) {
      this.audioWorkletNode.port.postMessage({ 
        type: 'set-vad-duration', 
        duration: duration 
      });
    }
  }

  /**
   * Enable debug mode
   */
  enableDebug(interval = 100) {
    this.debugEnabled = true;
    if (this.audioWorkletNode) {
      this.audioWorkletNode.port.postMessage({ 
        type: 'enable-debug', 
        interval: interval 
      });
    }
  }

  /**
   * Disable debug mode
   */
  disableDebug() {
    this.debugEnabled = false;
    if (this.audioWorkletNode) {
      this.audioWorkletNode.port.postMessage({ type: 'disable-debug' });
    }
  }

  /**
   * Send audio chunk to playback processor
   * 
   * CRITICAL FIX: Creates independent buffer copy before transfer
   * See: sCraTcHy.md - Fix 2: Safe ArrayBuffer Transfer
   * Transferring shared ArrayBuffers causes corruption - first chunk plays,
   * subsequent chunks become scratchy/garbled
   */
  sendAudioChunkToPlayback(audioData) {
    // audioData is Float32Array at 48kHz
    if (this.audioPlaybackNode && audioData) {
      // CRITICAL: Create independent copy to prevent buffer corruption
      // When you transfer an ArrayBuffer, it neuters the original buffer
      // If audioData shares a buffer with other views, subsequent chunks will be corrupted
      const audioCopy = new Float32Array(audioData);
      
      this.audioPlaybackNode.port.postMessage({
        type: 'audio-chunk',
        data: audioCopy.buffer
      }, [audioCopy.buffer]); // Safe to transfer - it's an independent copy
    }
  }

  /**
   * Reset playback buffer
   */
  resetPlaybackBuffer() {
    if (this.audioPlaybackNode) {
      this.audioPlaybackNode.port.postMessage({ type: 'reset' });
    }
  }

  /**
   * Cleanup all audio resources
   */
  async cleanup() {
    // Stop capture
    this.stopCapture();

    // Close audio contexts
    if (this.audioContext) {
      await this.audioContext.close();
      this.audioContext = null;
    }

    if (this.audioOutputContext) {
      await this.audioOutputContext.close();
      this.audioOutputContext = null;
    }

    if (this.wakeWordAudioContext) {
      await this.wakeWordAudioContext.close();
      this.wakeWordAudioContext = null;
    }

    // Stop media streams
    if (this.micStream) {
      this.micStream.getTracks().forEach(track => track.stop());
      this.micStream = null;
    }

    if (this.wakeWordMicStream) {
      this.wakeWordMicStream.getTracks().forEach(track => track.stop());
      this.wakeWordMicStream = null;
    }

    // Clear references
    this.audioWorkletNode = null;
    this.audioPlaybackNode = null;
    this.wakeWordAudioWorkletNode = null;

    console.log('Audio manager cleaned up');
  }

  /**
   * Load audio settings from settings.json
   * @private
   */
  async _loadAudioSettings() {
    try {
      if (window?.settingsAPI) {
        const result = await window.settingsAPI.get('audio');
        if (result?.success && result.value) {
          return result.value;
        }
      }
    } catch (error) {
      console.warn('Failed to load audio settings, using defaults:', error);
    }
    
    // Fallback to defaults
    return {
      capture: {
        sampleRate: 48000,
        channelCount: 1,
        autoGainControl: false,
        echoCancellation: false,
        noiseSuppression: false,
        targetSampleRate: 16000
      },
      playback: {
        sampleRate: 48000,
        channelCount: 1
      },
      processing: {
        resampleRatio: 3.0,
        frameLength: 512,
        bufferCopyEnabled: true
      },
      buffers: {
        captureSize: 4096,
        playbackSize: 1920000,
        workletDelay: 50
      },
      audioWorklet: {
        addModuleDelay: 50,
        bufferTransferMode: 'copy',
        validateSamples: true,
        clampSamples: true,
        detectInvalidSamples: true,
        outputSilence: true
      }
    };
  }

  /**
   * Load VAD settings from settings.json
   * @private
   */
  async _loadVADSettings() {
    try {
      if (window?.settingsAPI) {
        const result = await window.settingsAPI.get('vad');
        if (result?.success && result.value) {
          return result.value;
        }
      }
    } catch (error) {
      console.warn('Failed to load VAD settings, using defaults:', error);
    }
    
    // Fallback to defaults
    return {
      enabled: true,
      rmsThreshold: 0.01,
      silenceDuration: 3000,
      minSpeechDuration: 300,
      smoothingTimeConstant: 0.8,
      fftSize: 2048
    };
  }

  /**
   * Load wake word settings from settings.json
   * @private
   */
  async _loadWakeWordSettings() {
    try {
      if (window?.settingsAPI) {
        const result = await window.settingsAPI.get('wakeWord');
        if (result?.success && result.value) {
          return result.value;
        }
      }
    } catch (error) {
      console.warn('Failed to load wake word settings, using defaults:', error);
    }
    
    // Fallback to defaults
    return {
      requiredSampleRate: 16000,
      frameLength: 512,
      sensitivity: 0.5
    };
  }
}

// Export for use in modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AudioManager;
}

// Make available globally if needed
if (typeof window !== 'undefined') {
  window.AudioManager = AudioManager;
}

