import { EventEmitter } from 'events';
import { CartesiaSTTWebSocket } from './stt-websocket.js';
import { CartesiaTTSWebSocket } from './tts-websocket.js';

/**
 * Cartesia Bidirectional Client - Real-time STT/TTS
 * Combines STT and TTS WebSocket clients for complete voice AI pipeline
 */
export class CartesiaBidirectionalClient extends EventEmitter {
  constructor(config = {}) {
    super();
    
    // Configuration
    this.config = {
      apiKey: config.apiKey || process.env.CARTESIA_API_KEY,
      voiceId: config.voiceId || process.env.CARTESIA_VOICE_ID || '95131c95-525c-463b-893d-803bafdf93c4',
      sttModel: config.sttModel || process.env.CARTESIA_STT_MODEL || 'ink-whisper',
      ttsModel: config.ttsModel || process.env.CARTESIA_MODEL || 'sonic-2',
      language: config.language || process.env.CARTESIA_LANGUAGE || 'en',
      ...config
    };
    
    // Create STT and TTS clients
    this.sttClient = new CartesiaSTTWebSocket({
      apiKey: this.config.apiKey,
      model: this.config.sttModel,
      language: this.config.language
    });
    
    this.ttsClient = new CartesiaTTSWebSocket({
      apiKey: this.config.apiKey,
      voiceId: this.config.voiceId,
      model: this.config.ttsModel,
      language: this.config.language
    });
    
    // State
    this.isInitialized = false;
    this.isListening = false;
    this.currentSpeechContextId = null;
    
    // Setup event forwarding
    this.setupEventForwarding();
  }
  
  /**
   * Setup event forwarding from STT/TTS clients
   */
  setupEventForwarding() {
    // === STT Events ===
    this.sttClient.on('connected', () => {
      this.emit('stt-connected');
      this.checkReady();
    });
    
    this.sttClient.on('disconnected', (data) => {
      this.emit('stt-disconnected', data);
    });
    
    this.sttClient.on('transcript-interim', (transcript) => {
      this.emit('transcript-interim', transcript);
    });
    
    this.sttClient.on('transcript-final', (transcript) => {
      this.emit('transcript-final', transcript);
    });
    
    this.sttClient.on('transcript', (transcript) => {
      this.emit('transcript', transcript);
    });
    
    this.sttClient.on('error', (error) => {
      this.emit('stt-error', error);
    });
    
    // === TTS Events ===
    this.ttsClient.on('connected', () => {
      this.emit('tts-connected');
      this.checkReady();
    });
    
    this.ttsClient.on('disconnected', (data) => {
      this.emit('tts-disconnected', data);
    });
    
    this.ttsClient.on('audio-chunk', (data) => {
      this.emit('audio-chunk', data);
    });
    
    this.ttsClient.on('audio', (data) => {
      this.emit('audio', data);
    });
    
    this.ttsClient.on('request-sent', (data) => {
      this.emit('tts-generating', data);
    });
    
    this.ttsClient.on('error', (error) => {
      // Format error before emitting for better debugging
      const formattedError = {
        message: error?.message || error?.toString() || 'Unknown TTS error',
        stack: error?.stack,
        original: error
      };
      this.emit('tts-error', formattedError);
    });
  }
  
  /**
   * Check if both clients are ready
   */
  checkReady() {
    const sttConnected = this.sttClient.isConnected || this.sttClient.connected;
    const ttsConnected = this.ttsClient.isConnected || this.ttsClient.connected;
    
    if (sttConnected && ttsConnected && !this.isInitialized) {
      this.isInitialized = true;
      this.emit('ready');
    }
  }
  
  /**
   * Initialize connections (connect both STT and TTS)
   */
  async initialize() {
    try {
      // Connect both clients in parallel
      await Promise.all([
        this.sttClient.connect(),
        this.ttsClient.connect()
      ]);
      
      return true;
      
    } catch (error) {
      throw error;
    }
  }
  
  /**
   * Start listening (STT)
   */
  async startListening() {
    try {
      const isConnected = this.sttClient.isConnected || this.sttClient.connected;
      if (!isConnected) {
        await this.sttClient.connect();
      }
      
      this.isListening = true;
      this.emit('listening-started');
      return true;
      
    } catch (error) {
      this.emit('stt-error', error);
      return false;
    }
  }
  
  /**
   * Stop listening (STT)
   */
  async stopListening() {
    try {
      this.isListening = false;
      
      // Finalize before stopping
      if (this.sttClient.isConnected) {
        await this.sttClient.finalize();
      }
      
      this.emit('listening-stopped');
      return true;
      
    } catch (error) {
      return false;
    }
  }
  
  /**
   * Send audio data to STT
   */
  sendAudio(audioBuffer) {
    const isConnected = this.sttClient.isConnected || this.sttClient.connected;
    if (!isConnected) {
      return false;
    }
    
    return this.sttClient.sendAudio(audioBuffer);
  }
  
  /**
   * Finalize STT (flush buffer)
   */
  async finalize() {
    if (!this.sttClient.isConnected) {
      return false;
    }
    
    return await this.sttClient.finalize();
  }
  
  /**
   * Get transcript
   */
  getTranscript() {
    return this.sttClient.getTranscript();
  }
  
  /**
   * Clear transcript
   */
  clearTranscript() {
    this.sttClient.clearTranscript();
  }
  
  /**
   * Generate speech (TTS)
   */
  async speak(text, options = {}) {
    try {
      const isConnected = this.ttsClient.isConnected || this.ttsClient.connected;
      if (!isConnected) {
        await this.ttsClient.connect();
      }
      
      const contextId = await this.ttsClient.generate(text, {
        ...options,
        voiceId: options.voiceId || this.config.voiceId
      });
      
      this.currentSpeechContextId = contextId;
      return contextId;
      
    } catch (error) {
      // Format error before emitting for better debugging
      const formattedError = {
        message: error?.message || error?.toString() || 'Unknown TTS error',
        stack: error?.stack,
        original: error
      };
      this.emit('tts-error', formattedError);
      throw error;
    }
  }
  
  /**
   * Cancel current speech (TTS)
   */
  async cancelSpeech() {
    try {
      const isConnected = this.ttsClient.isConnected || this.ttsClient.connected;
      if (this.currentSpeechContextId && isConnected) {
        await this.ttsClient.cancel(this.currentSpeechContextId);
        this.currentSpeechContextId = null;
        this.emit('speech-canceled');
        return true;
      }
      
      return false;
      
    } catch (error) {
      return false;
    }
  }
  
  /**
   * Handle interruption (cancel speech and optionally restart listening)
   */
  async handleInterruption(restartListening = false) {
    try {
      // Cancel current speech
      await this.cancelSpeech();
      
      // Emit interruption event
      this.emit('interruption');
      
      // Optionally restart listening
      if (restartListening && !this.isListening) {
        await this.startListening();
      }
      
    } catch (error) {
      // Ignore errors
    }
  }
  
  /**
   * Get connection status
   */
  getStatus() {
    return {
      initialized: this.isInitialized,
      listening: this.isListening,
      stt: {
        connected: this.sttClient.isConnected || this.sttClient.connected,
        connecting: this.sttClient.isConnecting || false
      },
      tts: {
        connected: this.ttsClient.isConnected || this.ttsClient.connected,
        connecting: this.ttsClient.isConnecting || false
      },
      currentSpeechContextId: this.currentSpeechContextId
    };
  }
  
  /**
   * Get statistics
   */
  getStats() {
    return {
      stt: this.sttClient.getStats(),
      tts: this.ttsClient.getStats()
    };
  }
  
  /**
   * Disconnect STT client only
   */
  async disconnectSTT() {
    try {
      await this.sttClient.disconnect();
      this.emit('stt-disconnected');
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Disconnect TTS client only
   */
  async disconnectTTS() {
    try {
      await this.ttsClient.disconnect();
      this.emit('tts-disconnected');
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Disconnect both clients
   */
  async destroy() {
    try {
      // Disconnect both clients
      await Promise.all([
        this.sttClient.disconnect(),
        this.ttsClient.disconnect()
      ]);
      
      this.isInitialized = false;
      this.isListening = false;
      this.currentSpeechContextId = null;
      
      this.emit('disconnected');
      
    } catch (error) {
      throw error;
    }
  }
}

export default CartesiaBidirectionalClient;
