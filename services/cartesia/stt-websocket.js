import WebSocket from 'ws';
import { EventEmitter } from 'events';

/**
 * Cartesia STT WebSocket Client - Real-time Speech-to-Text
 * Requirements:
 * - Audio Format: PCM_S16LE @ 16kHz
 * - WebSocket URL: All parameters in query string
 */
export class CartesiaSTTWebSocket extends EventEmitter {
  constructor(configOrApiKey, voiceId = null) {
    super();
    
    // Support both config object and direct parameters
    if (typeof configOrApiKey === 'object' && configOrApiKey !== null) {
      this.apiKey = configOrApiKey.apiKey || process.env.CARTESIA_API_KEY;
      this.voiceId = configOrApiKey.voiceId || null;
      this.model = configOrApiKey.model || 'ink-whisper';
      this.language = configOrApiKey.language || 'en';
    } else {
      this.apiKey = configOrApiKey;
      this.voiceId = voiceId;
      this.model = 'ink-whisper';
      this.language = 'en';
    }
    
    this.ws = null;
    this.connected = false;
    this.isConnected = false; // Alias for compatibility
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 1000;
    this.isDoneCommandSent = false;
    this.currentTranscript = '';
  }

  /**
   * Connect to Cartesia STT WebSocket
   */
  async connect() {
    if (this.connected && this.ws?.readyState === WebSocket.OPEN) {
      return;
    }

    // Reset reconnect attempts for manual reconnects
    this.reconnectAttempts = 0;
    this.isDoneCommandSent = false;

    const params = new URLSearchParams({
      api_key: this.apiKey,
      cartesia_version: '2025-04-16',
      model: this.model,
      encoding: 'pcm_s16le',
      sample_rate: '16000',
      language: this.language
    });

    if (this.voiceId) {
      params.append('voice_id', this.voiceId);
    }

    const wsUrl = `wss://api.cartesia.ai/stt/websocket?${params.toString()}`;

    try {
      this.ws = new WebSocket(wsUrl);
      this.ws.binaryType = 'arraybuffer';

      this.ws.on('open', () => {
        this.connected = true;
        this.isConnected = true;
        this.reconnectAttempts = 0;
        this.emit('connected');
      });

      this.ws.on('message', (data) => {
        this.handleMessage(data);
      });

      this.ws.on('error', (error) => {
        this.emit('error', error);
        this.handleReconnect();
      });

      this.ws.on('close', () => {
        this.connected = false;
        this.isConnected = false;
        this.emit('disconnected');
        
        // Auto-reconnect if not manually closed
        if (!this.isDoneCommandSent) {
          this.handleReconnect();
        }
      });

    } catch (error) {
      this.emit('error', error);
      throw error;
    }
  }

  /**
   * Handle incoming WebSocket messages
   */
  handleMessage(data) {
    try {
      // STT only sends JSON text messages (no binary)
      const message = JSON.parse(data.toString());
      
      switch (message.type) {
        case 'transcript':
          if (message.is_final) {
            this.currentTranscript = message.text || '';
            const transcriptData = {
              text: message.text || '',
              isFinal: true,
              startTime: message.start_time || 0,
              endTime: message.end_time || 0,
              confidence: message.confidence || 0,
              words: message.words || [],
              timestamp: Date.now()
            };
            this.emit('transcript', transcriptData);
            this.emit('transcript-final', transcriptData);
            this.currentTranscript = '';
          } else {
            // Interim transcript
            const transcriptData = {
              text: message.text || '',
              isFinal: false,
              startTime: message.start_time || 0,
              endTime: message.end_time || 0,
              confidence: message.confidence || 0,
              words: message.words || [],
              timestamp: Date.now()
            };
            this.emit('transcript', transcriptData);
            this.emit('transcript-interim', transcriptData);
          }
          break;
          
        case 'flush_done':
          this.emit('flush-done', message);
          break;
          
        case 'done':
          this.emit('done', message);
          break;
          
        case 'error':
          this.emit('error', new Error(message.message || message.error));
          break;
          
        default:
          // Unknown message type - ignore
          break;
      }
    } catch (error) {
      // Binary audio data or invalid JSON - ignore (STT should not send binary)
    }
  }

  /**
   * Send audio data (PCM_S16LE @ 16kHz)
   */
  sendAudio(audioBuffer) {
    if (this.ws && this.connected && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(audioBuffer);
    }
  }

  /**
   * Finalize transcription
   */
  async finalize() {
    if (this.ws && this.connected && this.ws.readyState === WebSocket.OPEN) {
      // CRITICAL: Send as PLAIN TEXT, not JSON
      this.ws.send('finalize');
    }
  }

  /**
   * Close session
   */
  async done() {
    this.isDoneCommandSent = true;
    if (this.ws && this.connected && this.ws.readyState === WebSocket.OPEN) {
      // CRITICAL: Send as PLAIN TEXT, not JSON
      this.ws.send('done');
    }
  }

  /**
   * Handle reconnection logic
   */
  async handleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      this.emit('reconnect-failed');
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);

    setTimeout(async () => {
      try {
        await this.connect();
      } catch (error) {
        this.emit('error', error);
      }
    }, delay);
  }

  /**
   * Disconnect
   */
  async disconnect() {
    this.isDoneCommandSent = true;
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.connected = false;
    this.isConnected = false;
  }

  getTranscript() {
    return this.currentTranscript;
  }

  clearTranscript() {
    this.currentTranscript = '';
  }

  getStatus() {
    return {
      connected: this.connected,
      isConnected: this.isConnected
    };
  }

  getStats() {
    return {
      reconnectAttempts: this.reconnectAttempts
    };
  }
}
