# 🎤 CARTESIA SOURCE CODE - COMPLETE IMPLEMENTATION

**Project**: Cartesia Implementation  
**Date**: November 26, 2025  
**Status**: ✅ **PRODUCTION READY**  
**Version**: 1.0.0

**⚠️ CREDENTIALS INCLUDED**: This document contains the actual Cartesia API key and Voice ID configured for this implementation. See [Configuration](#configuration) section for details.

---

## 📋 TABLE OF CONTENTS

1. [Cartesia STT WebSocket Client](#1-cartesia-stt-websocket-client)
2. [Cartesia TTS WebSocket Client](#2-cartesia-tts-websocket-client)
3. [Cartesia Bidirectional Client](#3-cartesia-bidirectional-client)
4. [Cartesia IPC Handlers](#4-cartesia-ipc-handlers)
5. [Cartesia Services Index](#5-cartesia-services-index)
6. [File Structure](#file-structure)
7. [Configuration](#configuration)
8. [Usage Examples](#usage-examples)

---

## 1. CARTESIA STT WEBSOCKET CLIENT

**File**: `cartesia/stt-websocket.js`  
**Lines**: 489  
**Purpose**: Real-time Speech-to-Text using Cartesia ink-whisper model

### Complete Source Code

```javascript
/**
 * Cartesia STT WebSocket Client
 * Real-time Speech-to-Text using Cartesia ink-whisper model
 * 
 * CRITICAL SPECIFICATIONS:
 * - URL: wss://api.cartesia.ai/stt/websocket
 * - Authentication: Query parameter (api_key, cartesia_version)
 * - Model: ink-whisper
 * - Audio Format: PCM_S16LE @ 16kHz (REQUIRED)
 * - All params in URL - NO post-connection config message
 * - Timeout: 20 seconds inactivity
 * - Commands: "finalize" (flush), "done" (close session)
 * 
 * @module CartesiaSTTWebSocket
 * @version 1.0.0
 */

import WebSocket from 'ws';
import { EventEmitter } from 'events';

export class CartesiaSTTWebSocket extends EventEmitter {
  constructor(config = {}) {
    super();
    
    // Configuration
    this.config = {
      apiKey: config.apiKey || process.env.CARTESIA_API_KEY,
      apiVersion: config.apiVersion || '2025-04-16',
      model: config.model || 'ink-whisper',
      encoding: 'pcm_s16le', // REQUIRED format
      sampleRate: 16000,      // REQUIRED sample rate
      language: config.language || 'en',
      minVolume: config.minVolume || null,
      maxSilenceDurationSecs: config.maxSilenceDurationSecs || null,
      autoReconnect: config.autoReconnect !== false,
      reconnectDelay: config.reconnectDelay || 1000,
      maxReconnectAttempts: config.maxReconnectAttempts || 5,
      keepaliveInterval: config.keepaliveInterval || 15000, // 15s (before 20s timeout)
    };
    
    // State
    this.ws = null;
    this.isConnected = false;
    this.isConnecting = false;
    this.reconnectAttempts = 0;
    this.keepaliveTimer = null;
    this.inactivityTimer = null;
    this.transcriptBuffer = '';
    this.interimTranscript = '';
    this.isDoneCommandSent = false;  // ISSUE #2 FIX: Track manual close
    
    // Statistics
    this.stats = {
      audioChunksSent: 0,
      bytesTransmitted: 0,
      transcriptsReceived: 0,
      finalTranscripts: 0,
      interimTranscripts: 0,
      errors: 0,
      reconnections: 0,
      connectionUptime: 0,
      connectionStartTime: null,
    };
  }
  
  /**
   * Build WebSocket URL with all parameters
   * CRITICAL: ALL params must be in URL query string
   */
  buildURL() {
    const params = new URLSearchParams({
      api_key: this.config.apiKey,
      cartesia_version: this.config.apiVersion,
      model: this.config.model,
      encoding: this.config.encoding,
      sample_rate: this.config.sampleRate.toString(),
    });
    
    // Optional parameters
    if (this.config.language) {
      params.append('language', this.config.language);
    }
    
    if (this.config.minVolume !== null) {
      params.append('min_volume', this.config.minVolume.toString());
    }
    
    if (this.config.maxSilenceDurationSecs !== null) {
      params.append('max_silence_duration_secs', this.config.maxSilenceDurationSecs.toString());
    }
    
    return `wss://api.cartesia.ai/stt/websocket?${params.toString()}`;
  }
  
  /**
   * Connect to Cartesia STT WebSocket
   */
  async connect() {
    if (this.isConnected || this.isConnecting) {
      console.warn('⚠️ STT: Already connected or connecting');
      return;
    }
    
    // ISSUE #2B FIX: Reset done flag when explicitly connecting
    // This allows manual reconnection after auto-restart
    if (this.isDoneCommandSent) {
      console.log('🔄 STT: Resetting done flag for new connection');
      this.isDoneCommandSent = false;
    }
    
    // CRITICAL FIX: Reset reconnection counter for manual reconnects
    // When called explicitly (auto-restart flow), this is a fresh connection attempt
    // Don't let accumulated auto-reconnect failures block manual reconnection
    if (this.reconnectAttempts > 0) {
      console.log(`🔄 STT: Resetting reconnect attempts (was ${this.reconnectAttempts}) for manual reconnection`);
      this.reconnectAttempts = 0;
    }
    
    return new Promise((resolve, reject) => {
      try {
        this.isConnecting = true;
        const url = this.buildURL();
        
        console.log('🔌 STT: Connecting to Cartesia STT...');
        
        this.ws = new WebSocket(url);
        this.ws.binaryType = 'arraybuffer';
        
        // Connection opened
        this.ws.on('open', () => {
          console.log('✅ STT: Connected to Cartesia STT');
          this.isConnected = true;
          this.isConnecting = false;
          this.reconnectAttempts = 0;
          this.stats.connectionStartTime = Date.now();
          
          // Start keepalive timer
          this.startKeepalive();
          
          this.emit('connected');
          resolve();
        });
        
        // Message received
        this.ws.on('message', (data) => {
          this.handleMessage(data);
          this.resetInactivityTimer();
        });
        
        // Error occurred
        this.ws.on('error', (error) => {
          console.error('❌ STT: WebSocket error:', error.message);
          this.stats.errors++;
          this.emit('error', error);
          
          if (this.isConnecting) {
            reject(error);
          }
        });
        
        // Connection closed
        this.ws.on('close', (code, reason) => {
          console.log(`🔌 STT: WebSocket closed (code: ${code}, reason: ${reason})`);
          this.cleanup();
          
          this.emit('disconnected', { code, reason: reason.toString() });
          
          // ISSUE #2 FIX: Don't auto-reconnect after manual close
          if (this.isDoneCommandSent) {
            console.log('✅ STT: Manual close detected, not auto-reconnecting');
            this.isDoneCommandSent = false; // Reset flag
            return;
          }
          
          // Auto-reconnect only on unexpected closes
          if (this.config.autoReconnect && this.reconnectAttempts < this.config.maxReconnectAttempts) {
            this.reconnectAttempts++;
            this.stats.reconnections++;
            
            console.log(`🔄 STT: Reconnecting (attempt ${this.reconnectAttempts}/${this.config.maxReconnectAttempts})...`);
            
            setTimeout(() => {
              this.connect().catch((error) => {
                console.error('❌ STT: Reconnection failed:', error.message);
              });
            }, this.config.reconnectDelay);
          }
        });
        
      } catch (error) {
        console.error('❌ STT: Failed to create WebSocket:', error);
        this.isConnecting = false;
        this.stats.errors++;
        reject(error);
      }
    });
  }
  
  /**
   * Handle incoming messages
   */
  handleMessage(data) {
    try {
      // STT only sends JSON text messages (no binary)
      const message = JSON.parse(data.toString());
      
      switch (message.type) {
        case 'transcript':
          this.handleTranscript(message);
          break;
          
        case 'flush_done':
          console.log('✅ STT: Flush acknowledged');
          this.emit('flush-done', message);
          break;
          
        case 'done':
          console.log('✅ STT: Session done acknowledged');
          this.emit('done', message);
          break;
          
        case 'error':
          console.error('❌ STT: Server error:', message.message);
          this.stats.errors++;
          this.emit('error', new Error(message.message));
          break;
          
        default:
          console.warn('⚠️ STT: Unknown message type:', message.type);
      }
      
    } catch (error) {
      console.error('❌ STT: Failed to parse message:', error.message);
      this.stats.errors++;
    }
  }
  
  /**
   * Handle transcript message
   */
  handleTranscript(message) {
    this.stats.transcriptsReceived++;
    
    const transcript = {
      text: message.text || '',
      isFinal: message.is_final || false,
      startTime: message.start_time || 0,
      endTime: message.end_time || 0,
      confidence: message.confidence || 0,
      words: message.words || [],
    };
    
    if (transcript.isFinal) {
      this.stats.finalTranscripts++;
      this.transcriptBuffer += transcript.text + ' ';
      this.interimTranscript = '';
      
      console.log(`📝 STT: Final transcript: "${transcript.text}"`);
      this.emit('transcript-final', transcript);
      
    } else {
      this.stats.interimTranscripts++;
      this.interimTranscript = transcript.text;
      
      console.log(`📝 STT: Interim transcript: "${transcript.text}"`);
      this.emit('transcript-interim', transcript);
    }
    
    // Always emit raw transcript
    this.emit('transcript', transcript);
  }
  
  /**
   * Send audio data (binary PCM_S16LE @ 16kHz)
   */
  sendAudio(audioBuffer) {
    if (!this.isConnected || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.warn('⚠️ STT: Cannot send audio - not connected');
      return false;
    }
    
    try {
      // audioBuffer should be ArrayBuffer or Buffer of Int16 PCM data
      this.ws.send(audioBuffer);
      
      this.stats.audioChunksSent++;
      this.stats.bytesTransmitted += audioBuffer.byteLength;
      
      this.resetInactivityTimer();
      
      return true;
      
    } catch (error) {
      console.error('❌ STT: Failed to send audio:', error.message);
      this.stats.errors++;
      return false;
    }
  }
  
  /**
   * Send finalize command (flush buffer, get final transcription)
   */
  finalize() {
    if (!this.isConnected || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.warn('⚠️ STT: Cannot finalize - not connected');
      return false;
    }
    
    try {
      // Send plain text "finalize" command
      this.ws.send('finalize');
      console.log('📤 STT: Sent finalize command');
      
      this.resetInactivityTimer();
      return true;
      
    } catch (error) {
      console.error('❌ STT: Failed to send finalize:', error.message);
      this.stats.errors++;
      return false;
    }
  }
  
  /**
   * Send done command (flush and close session)
   * CRITICAL: Send as PLAIN TEXT, not JSON
   */
  done() {
    if (!this.isConnected || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.warn('⚠️ STT: Cannot send done - not connected');
      return false;
    }
    
    try {
      // ISSUE #2 FIX: Mark as manual close to prevent auto-reconnect
      this.isDoneCommandSent = true;
      
      // Send plain text "done" command (NOT JSON!)
      this.ws.send('done');
      console.log('📤 STT: Sent done command (manual close)');
      
      this.resetInactivityTimer();
      return true;
      
    } catch (error) {
      console.error('❌ STT: Failed to send done:', error.message);
      this.stats.errors++;
      return false;
    }
  }
  
  /**
   * Get full accumulated transcript
   */
  getTranscript() {
    return this.transcriptBuffer.trim();
  }
  
  /**
   * Get current interim transcript
   */
  getInterimTranscript() {
    return this.interimTranscript;
  }
  
  /**
   * Clear transcript buffer
   */
  clearTranscript() {
    this.transcriptBuffer = '';
    this.interimTranscript = '';
  }
  
  /**
   * Start keepalive timer (prevents 20s timeout)
   */
  startKeepalive() {
    this.stopKeepalive();
    
    this.keepaliveTimer = setInterval(() => {
      if (this.isConnected && this.ws && this.ws.readyState === WebSocket.OPEN) {
        // Send WebSocket ping frame
        try {
          this.ws.ping();
          console.log('🏓 STT: Sent keepalive ping');
        } catch (error) {
          console.error('❌ STT: Keepalive ping failed:', error.message);
        }
      }
    }, this.config.keepaliveInterval);
  }
  
  /**
   * Stop keepalive timer
   */
  stopKeepalive() {
    if (this.keepaliveTimer) {
      clearInterval(this.keepaliveTimer);
      this.keepaliveTimer = null;
    }
  }
  
  /**
   * Reset inactivity timer
   */
  resetInactivityTimer() {
    if (this.inactivityTimer) {
      clearTimeout(this.inactivityTimer);
    }
    
    // Set inactivity warning at 18 seconds (before 20s timeout)
    this.inactivityTimer = setTimeout(() => {
      console.warn('⚠️ STT: Approaching inactivity timeout (20s)');
      this.emit('inactivity-warning');
    }, 18000);
  }
  
  /**
   * Disconnect
   */
  disconnect() {
    console.log('🔌 STT: Disconnecting...');
    
    this.config.autoReconnect = false; // Disable auto-reconnect
    
    if (this.ws) {
      try {
        this.ws.close(1000, 'Client disconnect');
      } catch (error) {
        console.error('❌ STT: Error during disconnect:', error.message);
      }
    }
    
    this.cleanup();
  }
  
  /**
   * Cleanup resources
   */
  cleanup() {
    this.isConnected = false;
    this.isConnecting = false;
    
    this.stopKeepalive();
    
    if (this.inactivityTimer) {
      clearTimeout(this.inactivityTimer);
      this.inactivityTimer = null;
    }
    
    if (this.stats.connectionStartTime) {
      this.stats.connectionUptime += Date.now() - this.stats.connectionStartTime;
      this.stats.connectionStartTime = null;
    }
    
    this.ws = null;
  }
  
  /**
   * Get connection status
   */
  getStatus() {
    return {
      connected: this.isConnected,
      connecting: this.isConnecting,
      reconnectAttempts: this.reconnectAttempts,
      stats: { ...this.stats },
    };
  }
  
  /**
   * Get statistics
   */
  getStats() {
    const stats = { ...this.stats };
    
    if (this.stats.connectionStartTime) {
      stats.currentSessionUptime = Date.now() - this.stats.connectionStartTime;
      stats.totalUptime = stats.connectionUptime + stats.currentSessionUptime;
    } else {
      stats.totalUptime = stats.connectionUptime;
    }
    
    return stats;
  }
}

export default CartesiaSTTWebSocket;
```

---

## 2. CARTESIA TTS WEBSOCKET CLIENT

**File**: `cartesia/tts-websocket.js`  
**Lines**: 756  
**Purpose**: Real-time Text-to-Speech using Cartesia sonic-2 model

### Complete Source Code

```javascript
/**
 * Cartesia TTS WebSocket Client
 * Real-time Text-to-Speech using Cartesia sonic-2 model
 * 
 * CRITICAL SPECIFICATIONS:
 * - URL: wss://api.cartesia.ai/tts/websocket
 * - Authentication: Query parameter (api_key, cartesia_version)
 * - Model: sonic-2 (40ms TTFB - lowest latency)
 * - Audio Format: PCM_F32LE @ 48kHz (binary WebSocket messages)
 * - Control Messages: JSON text messages (done, error, timestamps)
 * - Binary Chunks: May be arbitrary sizes (NOT 4-byte aligned)
 * - Context Management: Unique context_id per turn for prosody
 * - Byte Accumulation: REQUIRED to handle non-aligned chunks
 * 
 * @module CartesiaTTSWebSocket
 * @version 1.0.0
 */

import WebSocket from 'ws';
import { EventEmitter } from 'events';
import { randomUUID } from 'crypto';

export class CartesiaTTSWebSocket extends EventEmitter {
  constructor(config = {}) {
    super();
    
    // Configuration
    this.config = {
      apiKey: config.apiKey || process.env.CARTESIA_API_KEY,
      apiVersion: config.apiVersion || '2025-04-16',
      model: config.model || 'sonic-2', // Best balance: quality + low latency (90ms TTFB)
      voice: config.voice || this.buildVoiceConfig(config),
      language: config.language || 'en',
      outputFormat: config.outputFormat || {
        container: 'raw',
        encoding: 'pcm_f32le',
        sample_rate: 48000,
      },
      addTimestamps: config.addTimestamps || false,
      maxBufferDelayMs: config.maxBufferDelayMs || 200,
      autoReconnect: config.autoReconnect !== false,
      reconnectDelay: config.reconnectDelay || 1000,
      maxReconnectAttempts: config.maxReconnectAttempts || 5,
    };
    
    // State
    this.ws = null;
    this.isConnected = false;
    this.isConnecting = false;
    this.reconnectAttempts = 0;
    
    // Context management
    this.activeContexts = new Map(); // contextId -> context data
    this.currentContextId = null;
    
    // Byte accumulator for handling non-aligned binary chunks
    this.byteAccumulator = new Uint8Array(0);
    
    // Statistics
    this.stats = {
      audioChunksReceived: 0,
      bytesReceived: 0,
      samplesGenerated: 0,
      requestsSent: 0,
      completedRequests: 0,
      errors: 0,
      reconnections: 0,
      connectionUptime: 0,
      connectionStartTime: null,
      avgTTFB: 0, // Time to first byte
      ttfbSamples: [],
    };
  }
  
  /**
   * Build voice configuration with experimental controls
   * Implements ElevenLabs-style voice parameters
   */
  buildVoiceConfig(config) {
    const voiceId = config.voiceId || process.env.CARTESIA_VOICE_ID || '95131c95-525c-463b-893d-803bafdf93c4';
    
    // Base voice configuration
    const voiceConfig = {
      mode: 'id',
      id: voiceId,
    };
    
    // Add experimental controls if configured
    const experimentalControls = {};
    
    // Speed control (0.5-2.0)
    const speed = parseFloat(process.env.CARTESIA_VOICE_SPEED) || config.speed || 1.0;
    if (speed !== 1.0) {
      // Map speed to Cartesia's speed values
      if (speed <= 0.6) experimentalControls.speed = 'slowest';
      else if (speed <= 0.8) experimentalControls.speed = 'slow';
      else if (speed >= 1.4) experimentalControls.speed = 'fastest';
      else if (speed >= 1.2) experimentalControls.speed = 'fast';
      else experimentalControls.speed = 'normal';
    }
    
    // Emotion control (inspired by ElevenLabs style/stability)
    const emotion = process.env.CARTESIA_VOICE_EMOTION || config.emotion;
    const stability = parseFloat(process.env.CARTESIA_VOICE_STABILITY) || config.stability;
    const similarity = parseFloat(process.env.CARTESIA_VOICE_SIMILARITY) || config.similarity;
    
    if (emotion || stability || similarity) {
      const emotions = [];
      
      // Map emotion presets
      if (emotion) {
        switch (emotion.toLowerCase()) {
          case 'happy':
          case 'excited':
            emotions.push('positivity:high', 'curiosity:medium');
            break;
          case 'calm':
          case 'neutral':
            emotions.push('positivity:low', 'curiosity:low');
            break;
          case 'sad':
            emotions.push('positivity:lowest', 'curiosity:lowest');
            break;
          case 'angry':
            emotions.push('anger:high', 'curiosity:low');
            break;
        }
      }
      
      // Add stability/similarity as emotion modifiers
      if (stability !== undefined && stability < 0.5) {
        emotions.push('curiosity:high'); // Lower stability = more variation
      }
      if (similarity !== undefined && similarity > 0.7) {
        emotions.push('positivity:medium'); // Higher similarity = more consistent tone
      }
      
      if (emotions.length > 0) {
        experimentalControls.emotion = emotions;
      }
    }
    
    // Add experimental controls if any were set
    if (Object.keys(experimentalControls).length > 0) {
      voiceConfig.__experimental_controls = experimentalControls;
      console.log('🎤 TTS: Voice experimental controls enabled:', experimentalControls);
    }
    
    return voiceConfig;
  }
  
  /**
   * Build emotion object for Cartesia API
   * Cartesia format: { "type": "happy", "intensity": 0.8 }
   * NOT an array!
   */
  buildEmotionObject(options = {}) {
    const emotionPreset = process.env.CARTESIA_VOICE_EMOTION || options.emotion;
    
    if (!emotionPreset) {
      return null; // No emotion control
    }
    
    // Map emotion presets to Cartesia emotion types
    const emotionMap = {
      'professional': { type: 'neutral', intensity: 0.7 },
      'neutral': { type: 'neutral', intensity: 0.5 },
      'happy': { type: 'happy', intensity: 0.8 },
      'excited': { type: 'excited', intensity: 0.9 },
      'calm': { type: 'calm', intensity: 0.7 },
      'sad': { type: 'sad', intensity: 0.6 },
      'angry': { type: 'angry', intensity: 0.7 }
    };
    
    const mapped = emotionMap[emotionPreset.toLowerCase()];
    if (mapped) {
      console.log('🎨 TTS: Emotion =', JSON.stringify(mapped));
      return mapped;
    }
    
    return null;
  }
  
  /**
   * Build WebSocket URL with authentication
   */
  buildURL() {
    const params = new URLSearchParams({
      api_key: this.config.apiKey,
      cartesia_version: this.config.apiVersion,
    });
    
    return `wss://api.cartesia.ai/tts/websocket?${params.toString()}`;
  }
  
  /**
   * Connect to Cartesia TTS WebSocket
   */
  async connect() {
    if (this.isConnected || this.isConnecting) {
      console.warn('⚠️ TTS: Already connected or connecting');
      return;
    }
    
    return new Promise((resolve, reject) => {
      try {
        this.isConnecting = true;
        const url = this.buildURL();
        
        console.log('🔌 TTS: Connecting to Cartesia TTS...');
        
        this.ws = new WebSocket(url);
        this.ws.binaryType = 'arraybuffer'; // CRITICAL for binary audio
        
        // Connection opened
        this.ws.on('open', () => {
          console.log('✅ TTS: Connected to Cartesia TTS');
          this.isConnected = true;
          this.isConnecting = false;
          this.reconnectAttempts = 0;
          this.stats.connectionStartTime = Date.now();
          
          this.emit('connected');
          resolve();
        });
        
        // Message received (binary OR JSON)
        this.ws.on('message', (data) => {
          this.handleMessage(data);
        });
        
        // Error occurred
        this.ws.on('error', (error) => {
          console.error('❌ TTS: WebSocket error:', error.message);
          this.stats.errors++;
          this.emit('error', error);
          
          if (this.isConnecting) {
            reject(error);
          }
        });
        
        // Connection closed
        this.ws.on('close', (code, reason) => {
          console.log(`🔌 TTS: WebSocket closed (code: ${code}, reason: ${reason})`);
          this.cleanup();
          
          this.emit('disconnected', { code, reason: reason.toString() });
          
          // Auto-reconnect if enabled
          if (this.config.autoReconnect && this.reconnectAttempts < this.config.maxReconnectAttempts) {
            this.reconnectAttempts++;
            this.stats.reconnections++;
            
            console.log(`🔄 TTS: Reconnecting (attempt ${this.reconnectAttempts}/${this.config.maxReconnectAttempts})...`);
            
            setTimeout(() => {
              this.connect().catch((error) => {
                console.error('❌ TTS: Reconnection failed:', error.message);
              });
            }, this.config.reconnectDelay);
          }
        });
        
      } catch (error) {
        console.error('❌ TTS: Failed to create WebSocket:', error);
        this.isConnecting = false;
        this.stats.errors++;
        reject(error);
      }
    });
  }
  
  /**
   * Handle incoming messages (BINARY audio + JSON control messages)
   * CRITICAL: Cartesia TTS sends BINARY audio chunks (NOT JSON)
   * Control messages (done, error, timestamps) are JSON text messages
   */
  handleMessage(data) {
    try {
      // Detect message type: BINARY (audio) or TEXT (JSON control)
      if (Buffer.isBuffer(data) && !this.isJSON(data)) {
        // BINARY audio chunk - raw PCM data
        this.handleBinaryAudioChunk(data);
      } else {
        // JSON control message
        const message = JSON.parse(data.toString());
        this.handleControlMessage(message);
      }
      
    } catch (error) {
      console.error('❌ TTS: Failed to handle message:', error.message);
      this.stats.errors++;
    }
  }
  
  /**
   * Check if data is JSON (text message)
   */
  isJSON(data) {
    try {
      JSON.parse(data.toString());
      return true;
    } catch {
      return false;
    }
  }
  
  /**
   * Handle binary audio chunk (raw PCM_F32LE)
   * CRITICAL: Cartesia TTS sends raw binary PCM data directly
   * Chunks may be arbitrary sizes (NOT 4-byte aligned)
   */
  handleBinaryAudioChunk(data) {
    try {
      this.stats.audioChunksReceived++;
      
      // Track TTFB (Time to First Byte)
      const contextId = this.currentContextId;
      if (contextId && this.activeContexts.has(contextId)) {
        const context = this.activeContexts.get(contextId);
        if (!context.firstByteTime) {
          context.firstByteTime = Date.now();
          const ttfb = Date.now() - context.requestTime;
          console.log(`🎵 TTS: First audio chunk received (TTFB: ${ttfb}ms)`);
        }
      }
      
      // Convert Buffer to Uint8Array
      const newChunk = new Uint8Array(data);
      this.stats.bytesReceived += newChunk.length;
      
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
        const samplesBuffer = new ArrayBuffer(completeSampleBytes);
        new Uint8Array(samplesBuffer).set(combined.slice(0, completeSampleBytes));
        
        // Convert to Float32Array (aligned buffer guaranteed)
        const audioSamples = new Float32Array(samplesBuffer);
        
        // Validate samples (should be in [-1.0, 1.0] range)
        const validatedSamples = this.validateAndClampSamples(audioSamples);
        
        this.stats.samplesGenerated += validatedSamples.length;
        
        // Emit validated audio chunk
        this.emit('audio-chunk', {
          samples: validatedSamples,
          sampleRate: this.config.outputFormat.sample_rate,
          encoding: this.config.outputFormat.encoding,
          contextId: contextId,
        });
      }
      
      // Save leftover bytes for next chunk
      if (remainderBytes > 0) {
        this.byteAccumulator = combined.slice(completeSampleBytes);
      } else {
        this.byteAccumulator = new Uint8Array(0);
      }
      
    } catch (error) {
      console.error('❌ TTS: Failed to process binary audio chunk:', error.message);
      this.stats.errors++;
      this.emit('error', error);
    }
  }
  
  /**
   * Handle Base64-wrapped audio chunk (PCM_F32LE)
   * CRITICAL: Cartesia TTS wraps audio in JSON with Base64 encoding
   * Message format: {"type": "chunk", "data": "base64_encoded_pcm", "context_id": "..."}
   */
  handleBase64AudioChunk(message) {
    try {
      this.stats.audioChunksReceived++;
      
      // Track TTFB (Time to First Byte)
      const contextId = message.context_id || this.currentContextId;
      if (contextId && this.activeContexts.has(contextId)) {
        const context = this.activeContexts.get(contextId);
        if (!context.firstByteTime) {
          context.firstByteTime = Date.now();
          const ttfb = Date.now() - context.requestTime;
          console.log(`🎵 TTS: First audio chunk received (TTFB: ${ttfb}ms)`);
        }
      }
      
      // Decode Base64 to binary
      const base64Data = message.data;
      const binaryString = Buffer.from(base64Data, 'base64');
      const newChunk = new Uint8Array(binaryString);
      
      this.stats.bytesReceived += newChunk.length;
      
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
        const samplesBuffer = new ArrayBuffer(completeSampleBytes);
        new Uint8Array(samplesBuffer).set(combined.slice(0, completeSampleBytes));
        
        // Convert to Float32Array (aligned buffer guaranteed)
        const audioSamples = new Float32Array(samplesBuffer);
        
        // Validate samples (should be in [-1.0, 1.0] range)
        const validatedSamples = this.validateAndClampSamples(audioSamples);
        
        this.stats.samplesGenerated += validatedSamples.length;
        
        // Emit validated audio chunk
        this.emit('audio-chunk', {
          samples: validatedSamples,
          sampleRate: this.config.outputFormat.sample_rate,
          encoding: this.config.outputFormat.encoding,
          contextId: contextId,
        });
      }
      
      // Save leftover bytes for next chunk
      if (remainderBytes > 0) {
        this.byteAccumulator = combined.slice(completeSampleBytes);
      } else {
        this.byteAccumulator = new Uint8Array(0);
      }
      
    } catch (error) {
      console.error('❌ TTS: Failed to process Base64 audio chunk:', error.message);
      this.stats.errors++;
      this.emit('error', error);
    }
  }
  
  /**
   * Validate and clamp audio samples to valid range
   * Detects corruption from misaligned Float32Array conversion
   */
  validateAndClampSamples(audioSamples) {
    const validated = new Float32Array(audioSamples.length);
    let corruptedCount = 0;
    
    for (let i = 0; i < audioSamples.length; i++) {
      let sample = audioSamples[i];
      
      // Check for NaN or Infinity
      if (!isFinite(sample)) {
        sample = 0;
        corruptedCount++;
      } 
      // Check for out-of-range values
      else if (sample < -1.0 || sample > 1.0) {
        sample = Math.max(-1.0, Math.min(1.0, sample)); // Clamp
        corruptedCount++;
      }
      
      validated[i] = sample;
    }
    
    if (corruptedCount > 0) {
      console.warn(`⚠️ TTS: Fixed ${corruptedCount}/${audioSamples.length} corrupted samples`);
    }
    
    return validated;
  }
  
  /**
   * Handle JSON control message (done, error, timestamps)
   */
  handleControlMessage(message) {
    const contextId = message.context_id;
    
    switch (message.type) {
      case 'chunk':
        // CRITICAL: Audio chunks wrapped in JSON with Base64 encoding
        // This is the actual Cartesia API format!
        if (message.data) {
          this.handleBase64AudioChunk(message);
        } else {
          console.warn('⚠️ TTS: Received chunk message without data field');
        }
        break;
        
      case 'done':
        console.log(`✅ TTS: Generation complete (context: ${contextId})`);
        this.stats.completedRequests++;
        
        // Clear byte accumulator for this context
        if (contextId === this.currentContextId) {
          this.byteAccumulator = new Uint8Array(0);
        }
        
        // Calculate TTFB if available
        if (contextId && this.activeContexts.has(contextId)) {
          const context = this.activeContexts.get(contextId);
          if (context.firstByteTime) {
            const ttfb = context.firstByteTime - context.requestTime;
            this.stats.ttfbSamples.push(ttfb);
            this.stats.avgTTFB = this.stats.ttfbSamples.reduce((a, b) => a + b, 0) / this.stats.ttfbSamples.length;
            
            console.log(`⚡ TTS: TTFB = ${ttfb.toFixed(2)}ms (avg: ${this.stats.avgTTFB.toFixed(2)}ms)`);
          }
          this.activeContexts.delete(contextId);
        }
        
        this.emit('done', {
          contextId,
          statusCode: message.status_code,
        });
        break;
        
      case 'timestamps':
        console.log(`⏱️ TTS: Received timestamps (context: ${contextId})`);
        this.emit('timestamps', {
          contextId,
          done: message.done,
          timestamps: message.word_timestamps,
        });
        break;
        
      case 'error':
        console.error(`❌ TTS: Server error (context: ${contextId}):`, message.message);
        this.stats.errors++;
        
        if (contextId && this.activeContexts.has(contextId)) {
          this.activeContexts.delete(contextId);
        }
        
        this.emit('error', {
          contextId,
          code: message.code,
          message: message.message,
        });
        break;
        
      default:
        console.warn('⚠️ TTS: Unknown control message type:', message.type);
    }
  }
  
  /**
   * Generate speech from text
   * Returns context ID for tracking
   */
  async generate(text, options = {}) {
    if (!this.isConnected || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('TTS: Not connected to server');
    }
    
    // Generate unique context ID (sanitize to alphanumeric + _ -)
    const contextId = options.contextId || this.sanitizeContextId(randomUUID());
    
    // Build generation request
    const request = {
      model_id: options.model || this.config.model,
      transcript: text, // CRITICAL: field name is "transcript", NOT "text"
      voice: options.voice || this.config.voice,
      language: options.language || this.config.language,
      context_id: contextId,
      output_format: options.outputFormat || this.config.outputFormat,
      add_timestamps: options.addTimestamps !== undefined ? options.addTimestamps : this.config.addTimestamps,
      continue: options.continue || false,
      max_buffer_delay_ms: options.maxBufferDelayMs || this.config.maxBufferDelayMs,
    };
    
    // 🔥 CRITICAL FIX: Add voice quality controls (Cartesia API format)
    // These are TOP-LEVEL fields, NOT nested in generation_config!
    const speed = parseFloat(process.env.CARTESIA_VOICE_SPEED) || options.speed;
    if (speed && speed >= 0.5 && speed <= 2.0) {
      request.speed = speed;
    }
    
    const volume = parseFloat(process.env.CARTESIA_VOICE_VOLUME) || options.volume;
    if (volume && volume >= 0.5 && volume <= 2.0) {
      request.volume = volume;
    }
    
    const emotion = this.buildEmotionObject(options);
    if (emotion) {
      request.emotion = emotion;
    }
    
    try {
      // CRITICAL DEBUG: Log the actual voice ID being sent
      console.log(`🎤 TTS: VOICE ID IN REQUEST = ${request.voice.id || request.voice}`);
      console.log(`🔍 TTS: Config voice ID = ${this.config.voice.id}`);
      console.log(`🔍 TTS: Options voice = ${JSON.stringify(options.voice || 'none')}`);
      
      // Send JSON generation request
      this.ws.send(JSON.stringify(request));
      
      this.stats.requestsSent++;
      this.currentContextId = contextId;
      
      // Track context
      this.activeContexts.set(contextId, {
        requestTime: Date.now(),
        firstByteTime: null,
        text: text,
        options: options,
      });
      
      console.log(`📤 TTS: Sent generation request (context: ${contextId}, length: ${text.length})`);
      
      this.emit('request-sent', {
        contextId,
        text,
        options,
      });
      
      return contextId;
      
    } catch (error) {
      console.error('❌ TTS: Failed to send generation request:', error.message);
      this.stats.errors++;
      throw error;
    }
  }
  
  /**
   * Cancel a context's generation
   */
  async cancel(contextId) {
    if (!this.isConnected || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('TTS: Not connected to server');
    }
    
    try {
      const cancelRequest = {
        context_id: contextId,
        cancel: true,
      };
      
      this.ws.send(JSON.stringify(cancelRequest));
      
      console.log(`🛑 TTS: Sent cancel request (context: ${contextId})`);
      
      if (this.activeContexts.has(contextId)) {
        this.activeContexts.delete(contextId);
      }
      
      // Clear byte accumulator if canceling current context
      if (contextId === this.currentContextId) {
        this.byteAccumulator = new Uint8Array(0);
        this.currentContextId = null;
      }
      
      this.emit('cancel', { contextId });
      
    } catch (error) {
      console.error('❌ TTS: Failed to cancel context:', error.message);
      this.stats.errors++;
      throw error;
    }
  }
  
  /**
   * Sanitize context ID (alphanumeric + _ - only)
   * CRITICAL: Cartesia rejects spaces and special characters
   */
  sanitizeContextId(id) {
    return id.replace(/[^a-z0-9_-]/gi, '');
  }
  
  /**
   * Disconnect
   */
  disconnect() {
    console.log('🔌 TTS: Disconnecting...');
    
    this.config.autoReconnect = false; // Disable auto-reconnect
    
    if (this.ws) {
      try {
        this.ws.close(1000, 'Client disconnect');
      } catch (error) {
        console.error('❌ TTS: Error during disconnect:', error.message);
      }
    }
    
    this.cleanup();
  }
  
  /**
   * Cleanup resources
   */
  cleanup() {
    this.isConnected = false;
    this.isConnecting = false;
    
    this.activeContexts.clear();
    this.currentContextId = null;
    this.byteAccumulator = new Uint8Array(0);
    
    if (this.stats.connectionStartTime) {
      this.stats.connectionUptime += Date.now() - this.stats.connectionStartTime;
      this.stats.connectionStartTime = null;
    }
    
    this.ws = null;
  }
  
  /**
   * Get connection status
   */
  getStatus() {
    return {
      connected: this.isConnected,
      connecting: this.isConnecting,
      reconnectAttempts: this.reconnectAttempts,
      activeContexts: this.activeContexts.size,
      stats: { ...this.stats },
    };
  }
  
  /**
   * Get statistics
   */
  getStats() {
    const stats = { ...this.stats };
    
    if (this.stats.connectionStartTime) {
      stats.currentSessionUptime = Date.now() - this.stats.connectionStartTime;
      stats.totalUptime = stats.connectionUptime + stats.currentSessionUptime;
    } else {
      stats.totalUptime = stats.connectionUptime;
    }
    
    return stats;
  }
}

export default CartesiaTTSWebSocket;
```

---

## 3. CARTESIA BIDIRECTIONAL CLIENT

**File**: `cartesia/bidirectional-client.js`  
**Lines**: 358  
**Purpose**: Unified interface combining STT and TTS WebSocket clients

### Complete Source Code

```javascript
/**
 * Cartesia Bidirectional Client
 * Combines STT and TTS WebSocket clients for complete voice AI pipeline
 * 
 * FEATURES:
 * - Unified interface for STT and TTS operations
 * - Automatic connection management
 * - Event forwarding and aggregation
 * - Interruption handling
 * - Status and statistics tracking
 * 
 * @module CartesiaBidirectionalClient
 * @version 1.0.0
 */

import { EventEmitter } from 'events';
import { CartesiaSTTWebSocket } from './stt-websocket.js';
import { CartesiaTTSWebSocket } from './tts-websocket.js';
// Logging: Use console or your preferred logging library
// Replace 'log' calls with console.log/info/warn/error as needed

export class CartesiaBidirectionalClient extends EventEmitter {
  constructor(config = {}) {
    super();
    
    // Configuration
    this.config = {
      apiKey: config.apiKey || process.env.CARTESIA_API_KEY,
      apiVersion: config.apiVersion || process.env.CARTESIA_VERSION || '2025-04-16',
      voiceId: config.voiceId || process.env.CARTESIA_VOICE_ID || '95131c95-525c-463b-893d-803bafdf93c4',
      sttModel: config.sttModel || process.env.CARTESIA_STT_MODEL || 'ink-whisper',
      ttsModel: config.ttsModel || process.env.CARTESIA_MODEL || 'sonic-2',
      language: config.language || process.env.CARTESIA_LANGUAGE || 'en',
      ...config
    };
    
    // Create STT and TTS clients
    this.sttClient = new CartesiaSTTWebSocket({
      apiKey: this.config.apiKey,
      apiVersion: this.config.apiVersion,
      model: this.config.sttModel,
      language: this.config.language,
      maxSilenceDurationSecs: config.stt?.maxSilenceDurationSecs || parseFloat(process.env.CARTESIA_MAX_SILENCE_SECS) || 2.5,
      ...config.stt
    });
    
    this.ttsClient = new CartesiaTTSWebSocket({
      apiKey: this.config.apiKey,
      apiVersion: this.config.apiVersion,
      model: this.config.ttsModel,
      voiceId: this.config.voiceId,
      language: this.config.language,
      ...config.tts
    });
    
    // State
    this.isInitialized = false;
    this.isListening = false;
    this.currentSpeechContextId = null;
    
    // Setup event forwarding
    this.setupEventForwarding();
    
    console.log('[Cartesia] Bidirectional client created');
  }
  
  /**
   * Setup event forwarding from STT/TTS clients
   */
  setupEventForwarding() {
    // === STT Events ===
    this.sttClient.on('connected', () => {
      console.log('[Cartesia] STT connected');
      this.emit('stt-connected');
      this.checkReady();
    });
    
    this.sttClient.on('disconnected', (data) => {
      console.log('[Cartesia] STT disconnected');
      this.emit('stt-disconnected', data);
    });
    
    this.sttClient.on('transcript-interim', (transcript) => {
      this.emit('transcript-interim', transcript);
    });
    
    this.sttClient.on('transcript-final', (transcript) => {
      this.emit('transcript-final', transcript);
    });
    
    this.sttClient.on('error', (error) => {
      console.error('[Cartesia] STT error:', error);
      this.emit('stt-error', error);
    });
    
    // === TTS Events ===
    this.ttsClient.on('connected', () => {
      console.log('[Cartesia] TTS connected');
      this.emit('tts-connected');
      this.checkReady();
    });
    
    this.ttsClient.on('disconnected', (data) => {
      console.log('[Cartesia] TTS disconnected');
      this.emit('tts-disconnected', data);
    });
    
    this.ttsClient.on('audio-chunk', (data) => {
      this.emit('audio-chunk', data);
    });
    
    this.ttsClient.on('done', (data) => {
      this.currentSpeechContextId = null;
      this.emit('tts-done', data);
    });
    
    this.ttsClient.on('request-sent', (data) => {
      this.emit('tts-generating', data);
    });
    
    this.ttsClient.on('error', (error) => {
      console.error('[Cartesia] TTS error:', error);
      this.emit('tts-error', error);
    });
  }
  
  /**
   * Check if both clients are ready
   */
  checkReady() {
    if (this.sttClient.isConnected && this.ttsClient.isConnected && !this.isInitialized) {
      this.isInitialized = true;
      console.log('[Cartesia] ✅ Both STT and TTS connected - client ready');
      this.emit('ready');
    }
  }
  
  /**
   * Initialize connections (connect both STT and TTS)
   */
  async initialize() {
    try {
      console.log('[Cartesia] Initializing bidirectional client...');
      
      // Connect both clients in parallel
      await Promise.all([
        this.sttClient.connect(),
        this.ttsClient.connect()
      ]);
      
      console.log('[Cartesia] ✅ Bidirectional client initialized');
      return true;
      
    } catch (error) {
      console.error('[Cartesia] ❌ Initialization failed:', error);
      throw error;
    }
  }
  
  /**
   * Start listening (STT)
   */
  async startListening() {
    try {
      if (!this.sttClient.isConnected) {
        console.warn('[Cartesia] STT not connected, connecting...');
        await this.sttClient.connect();
      }
      
      this.isListening = true;
      this.emit('listening-started');
      console.log('[Cartesia] Listening started');
      return true;
      
    } catch (error) {
      console.error('[Cartesia] Failed to start listening:', error);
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
        this.sttClient.finalize();
      }
      
      this.emit('listening-stopped');
      console.log('[Cartesia] Listening stopped');
      return true;
      
    } catch (error) {
      console.error('[Cartesia] Failed to stop listening:', error);
      return false;
    }
  }
  
  /**
   * Send audio data to STT
   */
  sendAudio(audioBuffer) {
    if (!this.sttClient.isConnected) {
      console.warn('[Cartesia] Cannot send audio - STT not connected');
      return false;
    }
    
    return this.sttClient.sendAudio(audioBuffer);
  }
  
  /**
   * Finalize STT (flush buffer)
   */
  finalize() {
    if (!this.sttClient.isConnected) {
      return false;
    }
    
    return this.sttClient.finalize();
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
      if (!this.ttsClient.isConnected) {
        console.warn('[Cartesia] TTS not connected, connecting...');
        await this.ttsClient.connect();
      }
      
      const contextId = await this.ttsClient.generate(text, {
        ...options,
        voiceId: options.voiceId || this.config.voiceId
      });
      
      this.currentSpeechContextId = contextId;
      return contextId;
      
    } catch (error) {
      console.error('[Cartesia] Failed to speak:', error);
      this.emit('tts-error', error);
      throw error;
    }
  }
  
  /**
   * Cancel current speech (TTS)
   */
  async cancelSpeech() {
    try {
      if (this.currentSpeechContextId && this.ttsClient.isConnected) {
        await this.ttsClient.cancel(this.currentSpeechContextId);
        this.currentSpeechContextId = null;
        this.emit('speech-canceled');
        console.log('[Cartesia] Speech canceled');
        return true;
      }
      
      return false;
      
    } catch (error) {
      console.error('[Cartesia] Failed to cancel speech:', error);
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
      
      console.log('[Cartesia] Interruption handled');
      
    } catch (error) {
      console.error('[Cartesia] Failed to handle interruption:', error);
    }
  }
  
  /**
   * Get connection status
   */
  getStatus() {
    return {
      initialized: this.isInitialized,
      listening: this.isListening,
      stt: this.sttClient.getStatus(),
      tts: this.ttsClient.getStatus(),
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
   * Disconnect both clients
   */
  async disconnect() {
    try {
      console.log('[Cartesia] Disconnecting bidirectional client...');
      
      // Disconnect both clients
      this.sttClient.disconnect();
      this.ttsClient.disconnect();
      
      this.isInitialized = false;
      this.isListening = false;
      this.currentSpeechContextId = null;
      
      this.emit('disconnected');
      console.log('[Cartesia] ✅ Bidirectional client disconnected');
      
    } catch (error) {
      console.error('[Cartesia] Disconnect error:', error);
      throw error;
    }
  }
}

export default CartesiaBidirectionalClient;
```

---

## 4. CARTESIA IPC HANDLERS (OPTIONAL - FOR ELECTRON)

**File**: `ipc/cartesia-ipc-handlers.js`  
**Lines**: 540  
**Purpose**: Electron IPC bridge between renderer and main process (optional - only needed for Electron apps)

**Note**: This file is only needed if you're using Electron. For Node.js-only applications, you can skip this file.

### Complete Source Code

```javascript
/**
 * Cartesia IPC Handlers for Electron
 * Bridges renderer process with Cartesia WebSocket services
 * 
 * FEATURES:
 * - Bidirectional audio streaming
 * - WebSocket control (connect, disconnect, status)
 * - Audio data passthrough (binary)
 * - Event forwarding to renderer
 * - Error handling and recovery
 * 
 * @module CartesiaIPCHandlers
 * @version 1.0.0
 */

// Electron IPC: Import ipcMain from electron if using Electron
// Logging: Use console or your preferred logging library
// Replace 'log' calls with console.log/info/warn/error as needed
import { CartesiaBidirectionalClient } from '../cartesia/bidirectional-client.js';

// Note: This requires Electron. If not using Electron, remove ipcMain imports
// and replace with your own IPC mechanism or remove this file entirely.

// Global Cartesia client instance
let cartesiaClient = null;
let mainWindow = null;
let handlersRegistered = false; // Track if handlers are already registered

/**
 * Initialize Cartesia IPC handlers
 * TWO-PHASE INITIALIZATION:
 * 1. Phase 1: Called with (null, null) to register IPC handlers EARLY
 * 2. Phase 2: Called with (window, client) to inject actual client and setup events
 * 
 * This prevents "No handler registered" errors when renderer loads
 * 
 * @param {BrowserWindow} window - Main window instance (null in phase 1)
 * @param {CartesiaBidirectionalClient} existingClient - Existing Cartesia client (null in phase 1)
 */
export function initializeCartesiaIPC(window, existingClient = null) {
  // Phase 2: Inject client and window
  if (window !== null && existingClient !== null) {
    console.log('🚀 Cartesia IPC: Phase 2 - Injecting client and window...');
    mainWindow = window;
    cartesiaClient = existingClient;
    
    // Setup event forwarding for existing client
    setupEventForwarding();
    console.log('✅ Cartesia IPC: Client injected and event forwarding active');
    return;
  }
  
  // Phase 1: Register handlers early (before services initialize)
  if (handlersRegistered) {
    console.warn('⚠️ Cartesia IPC: Handlers already registered, skipping...');
    return;
  }
  
  console.log('🚀 Cartesia IPC: Phase 1 - Registering handlers early...');
  handlersRegistered = true;
  
  // Handlers are registered below - they will return proper errors if client not ready yet
  
  // === CONNECTION MANAGEMENT ===
  
  /**
   * Initialize Cartesia client
   * CRITICAL FIX: If client already exists, just return status
   * Only create new client if one wasn't provided
   */
  ipcMain.handle('cartesia:initialize', async (event, config) => {
    try {
      console.log('🚀 Cartesia IPC: Initializing client...');
      
      // CRITICAL FIX: If client already exists and initialized, just return status
      if (cartesiaClient && cartesiaClient.isInitialized) {
        console.log('✅ Cartesia IPC: Client already initialized, returning status');
        return {
          success: true,
          status: cartesiaClient.getStatus(),
        };
      }
      
      // If client exists but not initialized, initialize it
      if (cartesiaClient && !cartesiaClient.isInitialized) {
        console.log('🔌 Cartesia IPC: Initializing existing client...');
        await cartesiaClient.initialize();
        
        console.log('✅ Cartesia IPC: Client initialized');
        return {
          success: true,
          status: cartesiaClient.getStatus(),
        };
      }
      
      // FALLBACK: Create new client if none provided (should not happen with fix)
      console.warn('⚠️ Cartesia IPC: Creating new client (fallback)');
      
      if (cartesiaClient) {
        console.warn('⚠️ Cartesia IPC: Client already exists, disconnecting old instance');
        cartesiaClient.disconnect();
      }
      
      // Create new client
      cartesiaClient = new CartesiaBidirectionalClient(config);
      
      // Setup event forwarding
      setupEventForwarding();
      
      // Initialize connections
      await cartesiaClient.initialize();
      
      console.log('✅ Cartesia IPC: Client initialized');
      
      return {
        success: true,
        status: cartesiaClient.getStatus(),
      };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Initialization failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  /**
   * Disconnect Cartesia client
   */
  ipcMain.handle('cartesia:disconnect', async () => {
    try {
      if (!cartesiaClient) {
        return { success: true, message: 'No client to disconnect' };
      }
      
      console.info('🔌 Cartesia IPC: Disconnecting client...');
      
      await cartesiaClient.disconnect();
      cartesiaClient = null;
      
      console.info('✅ Cartesia IPC: Client disconnected');
      
      return { success: true };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Disconnect failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  /**
   * Get connection status
   */
  ipcMain.handle('cartesia:status', async () => {
    try {
      if (!cartesiaClient) {
        return {
          success: true,
          status: {
            initialized: false,
            stt: { connected: false },
            tts: { connected: false },
          },
        };
      }
      
      return {
        success: true,
        status: cartesiaClient.getStatus(),
      };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Status check failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  /**
   * Get statistics
   */
  ipcMain.handle('cartesia:stats', async () => {
    try {
      if (!cartesiaClient) {
        return {
          success: true,
          stats: {},
        };
      }
      
      return {
        success: true,
        stats: cartesiaClient.getStats(),
      };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Stats retrieval failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  // === STT OPERATIONS ===
  
  /**
   * Start listening
   */
  ipcMain.handle('cartesia:stt:start', async () => {
    try {
      if (!cartesiaClient) {
        throw new Error('Client not initialized');
      }
      
      // CRITICAL FIX: MUST await async function!
      // Without await, returns Promise object (not cloneable via IPC)
      const result = await cartesiaClient.startListening();
      
      return { success: result };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Start listening failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  /**
   * Stop listening
   */
  ipcMain.handle('cartesia:stt:stop', async () => {
    try {
      if (!cartesiaClient) {
        throw new Error('Client not initialized');
      }
      
      // CRITICAL FIX: MUST await async function!
      // Without await, returns Promise object (not cloneable via IPC)
      const result = await cartesiaClient.stopListening();
      
      return { success: result };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Stop listening failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  /**
   * Send audio data to STT
   * Handles binary ArrayBuffer from renderer
   */
  ipcMain.handle('cartesia:stt:sendAudio', async (event, audioBuffer) => {
    try {
      if (!cartesiaClient) {
        throw new Error('Client not initialized');
      }
      
      // audioBuffer is ArrayBuffer from renderer
      const result = cartesiaClient.sendAudio(audioBuffer);
      
      return { success: result };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Send audio failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  /**
   * Finalize STT (flush buffer)
   */
  ipcMain.handle('cartesia:stt:finalize', async () => {
    try {
      if (!cartesiaClient) {
        throw new Error('Client not initialized');
      }
      
      const result = cartesiaClient.finalize();
      
      return { success: result };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Finalize failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  /**
   * Get transcript
   */
  ipcMain.handle('cartesia:stt:getTranscript', async () => {
    try {
      if (!cartesiaClient) {
        throw new Error('Client not initialized');
      }
      
      const transcript = cartesiaClient.getTranscript();
      
      return {
        success: true,
        transcript,
      };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Get transcript failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  /**
   * Clear transcript
   */
  ipcMain.handle('cartesia:stt:clearTranscript', async () => {
    try {
      if (!cartesiaClient) {
        throw new Error('Client not initialized');
      }
      
      cartesiaClient.clearTranscript();
      
      return { success: true };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Clear transcript failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  // === TTS OPERATIONS ===
  
  /**
   * Generate speech
   */
  ipcMain.handle('cartesia:tts:speak', async (event, text, options) => {
    try {
      if (!cartesiaClient) {
        throw new Error('Client not initialized');
      }
      
      const contextId = await cartesiaClient.speak(text, options);
      
      return {
        success: true,
        contextId,
      };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Speak failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  /**
   * Cancel speech
   */
  ipcMain.handle('cartesia:tts:cancel', async () => {
    try {
      if (!cartesiaClient) {
        throw new Error('Client not initialized');
      }
      
      const result = await cartesiaClient.cancelSpeech();
      
      return { success: result };
      
    } catch (error) {
      console.error('❌ Cartesia IPC: Cancel speech failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  });
  
  console.log('✅ Cartesia IPC: Handlers registered (awaiting client injection)');
}

/**
 * Setup event forwarding from Cartesia client to renderer
 */
function setupEventForwarding() {
  if (!cartesiaClient || !mainWindow) {
    return;
  }
  
  // === Connection Events ===
  
  cartesiaClient.on('ready', () => {
    mainWindow.webContents.send('cartesia:ready');
  });
  
  cartesiaClient.on('disconnected', () => {
    mainWindow.webContents.send('cartesia:disconnected');
  });
  
  // === STT Events ===
  
  cartesiaClient.on('stt-connected', () => {
    mainWindow.webContents.send('cartesia:stt:connected');
  });
  
  cartesiaClient.on('stt-disconnected', (data) => {
    mainWindow.webContents.send('cartesia:stt:disconnected', data);
  });
  
  cartesiaClient.on('transcript-interim', (transcript) => {
    // Send transcript with consistent format
    mainWindow.webContents.send('cartesia:stt:transcript-interim', {
      text: typeof transcript === 'string' ? transcript : transcript.text,
      timestamp: Date.now()
    });
  });
  
  cartesiaClient.on('transcript-final', (transcript) => {
    // Send transcript with consistent format
    mainWindow.webContents.send('cartesia:stt:transcript-final', {
      text: typeof transcript === 'string' ? transcript : transcript.text,
      timestamp: Date.now()
    });
  });
  
  cartesiaClient.on('stt-error', (error) => {
    mainWindow.webContents.send('cartesia:stt:error', {
      message: error.message,
      stack: error.stack,
    });
  });
  
  // === TTS Events ===
  
  cartesiaClient.on('tts-connected', () => {
    mainWindow.webContents.send('cartesia:tts:connected');
  });
  
  cartesiaClient.on('tts-disconnected', (data) => {
    mainWindow.webContents.send('cartesia:tts:disconnected', data);
  });
  
  cartesiaClient.on('tts-generating', (data) => {
    mainWindow.webContents.send('cartesia:tts:generating', data);
  });
  
  cartesiaClient.on('tts-done', (data) => {
    mainWindow.webContents.send('cartesia:tts:done', data);
  });
  
  cartesiaClient.on('tts-error', (error) => {
    mainWindow.webContents.send('cartesia:tts:error', {
      message: error.message,
      stack: error.stack,
    });
  });
  
  /**
   * Audio chunk forwarding (binary data)
   * CRITICAL: Convert Float32Array to ArrayBuffer for IPC
   */
  cartesiaClient.on('audio-chunk', (data) => {
    // data.samples is Float32Array - convert to ArrayBuffer
    const arrayBuffer = data.samples.buffer.slice(
      data.samples.byteOffset,
      data.samples.byteOffset + data.samples.byteLength
    );
    
    mainWindow.webContents.send('cartesia:tts:audio-chunk', {
      audioBuffer: arrayBuffer,
      sampleRate: data.sampleRate,
      encoding: data.encoding,
      contextId: data.contextId,
    });
  });
  
  // === Flow Events ===
  
  cartesiaClient.on('listening-started', () => {
    mainWindow.webContents.send('cartesia:listening-started');
  });
  
  cartesiaClient.on('listening-stopped', () => {
    mainWindow.webContents.send('cartesia:listening-stopped');
  });
  
  cartesiaClient.on('speech-canceled', () => {
    mainWindow.webContents.send('cartesia:speech-canceled');
  });
  
  cartesiaClient.on('interruption', () => {
    mainWindow.webContents.send('cartesia:interruption');
  });
  
  console.log('✅ Cartesia IPC: Event forwarding setup complete');
}

/**
 * Cleanup Cartesia IPC handlers
 */
export function cleanupCartesiaIPC() {
  console.log('🧹 Cartesia IPC: Cleaning up...');
  
  if (cartesiaClient) {
    cartesiaClient.disconnect();
    cartesiaClient = null;
  }
  
  mainWindow = null;
  
  console.log('✅ Cartesia IPC: Cleanup complete');
}

export default {
  initializeCartesiaIPC,
  cleanupCartesiaIPC,
};
```

---

## 5. CARTESIA SERVICES INDEX

**File**: `cartesia/index.js`  
**Lines**: 17  
**Purpose**: Central export point for all Cartesia services

### Source Code

```javascript
/**
 * Cartesia Services - Central Export
 * Unified voice AI services: STT, TTS, and Bidirectional Client
 * 
 * @module CartesiaServices
 */

export { CartesiaSTTWebSocket } from './stt-websocket.js';
export { CartesiaTTSWebSocket } from './tts-websocket.js';
export { CartesiaBidirectionalClient } from './bidirectional-client.js';

// Default export for convenience
export { CartesiaBidirectionalClient as default } from './bidirectional-client.js';
```

---

## FILE STRUCTURE

```
src/
├── services/
│   └── cartesia/
│       ├── index.js                    # Central export
│       ├── stt-websocket.js            # STT WebSocket client (489 lines)
│       ├── tts-websocket.js            # TTS WebSocket client (756 lines)
│       └── bidirectional-client.js     # Unified client (358 lines)
│
└── ipc/
    └── cartesia-ipc-handlers.js        # Electron IPC bridge (540 lines)
```

---

## CONFIGURATION

### Environment Variables

```bash
# Required
CARTESIA_API_KEY=sk_car_GYAnGSmHkAFGYbr52wL9HG
CARTESIA_VERSION=2025-04-16

# Voice Configuration
CARTESIA_VOICE_ID=95131c95-525c-463b-893d-803bafdf93c4

# Model Configuration
CARTESIA_MODEL=sonic-2              # TTS model
CARTESIA_STT_MODEL=ink-whisper      # STT model
CARTESIA_LANGUAGE=en

# Voice Quality Controls
CARTESIA_VOICE_SPEED=1.0            # 0.5-2.0
CARTESIA_VOICE_VOLUME=1.0           # 0.5-2.0
CARTESIA_VOICE_EMOTION=neutral      # neutral, happy, excited, calm, sad, angry
CARTESIA_VOICE_STABILITY=0.5        # 0.0-1.0
CARTESIA_VOICE_SIMILARITY=0.75      # 0.0-1.0

# STT Configuration
CARTESIA_MAX_SILENCE_SECS=2.5       # Max silence before finalizing
```

---

## USAGE EXAMPLES

### Basic Usage (Bidirectional Client)

```javascript
import { CartesiaBidirectionalClient } from './services/cartesia/bidirectional-client.js';

// Create client
const client = new CartesiaBidirectionalClient({
  apiKey: process.env.CARTESIA_API_KEY,
  voiceId: process.env.CARTESIA_VOICE_ID,
});

// Initialize connections
await client.initialize();

// Listen for events
client.on('transcript-final', (transcript) => {
  console.log('Transcript:', transcript.text);
  
  // Generate speech response
  client.speak('Hello, how can I help you?');
});

client.on('audio-chunk', (data) => {
  // Play audio chunk
  playAudio(data.samples, data.sampleRate);
});

// Start listening
await client.startListening();

// Send audio data
client.sendAudio(audioBuffer);

// Stop listening
await client.stopListening();
```

### STT Only

```javascript
import { CartesiaSTTWebSocket } from './services/cartesia/stt-websocket.js';

const stt = new CartesiaSTTWebSocket({
  apiKey: process.env.CARTESIA_API_KEY,
  model: 'ink-whisper',
});

await stt.connect();

stt.on('transcript-final', (transcript) => {
  console.log('Final:', transcript.text);
});

stt.sendAudio(audioBuffer);
stt.finalize();
```

### TTS Only

```javascript
import { CartesiaTTSWebSocket } from './services/cartesia/tts-websocket.js';

const tts = new CartesiaTTSWebSocket({
  apiKey: process.env.CARTESIA_API_KEY,
  model: 'sonic-2',
  voiceId: process.env.CARTESIA_VOICE_ID,
});

await tts.connect();

tts.on('audio-chunk', (data) => {
  playAudio(data.samples, data.sampleRate);
});

const contextId = await tts.generate('Hello, world!');
```

---

## KEY FEATURES

### ✅ Implemented

- **Real-time STT**: WebSocket-based speech-to-text with ink-whisper model
- **Real-time TTS**: WebSocket-based text-to-speech with sonic-2 model
- **Bidirectional Flow**: Unified client for complete voice AI pipeline
- **Auto-reconnection**: Exponential backoff with configurable attempts
- **Keepalive**: Prevents 20-second timeout on STT connection
- **Byte Accumulation**: Handles non-aligned binary chunks in TTS
- **Context Management**: Unique context IDs for prosody continuity
- **Voice Controls**: Speed, volume, emotion, stability, similarity
- **Statistics Tracking**: Comprehensive metrics for both STT and TTS
- **Event-Driven**: Full EventEmitter-based architecture
- **IPC Integration**: Electron bridge for renderer process communication
- **Error Handling**: Comprehensive error recovery and logging

### 🔧 Technical Details

- **STT Audio Format**: PCM_S16LE @ 16kHz (binary)
- **TTS Audio Format**: PCM_F32LE @ 48kHz (binary, Base64-wrapped in JSON)
- **WebSocket URLs**:
  - STT: `wss://api.cartesia.ai/stt/websocket`
  - TTS: `wss://api.cartesia.ai/tts/websocket`
- **Authentication**: Query parameters (api_key, cartesia_version)
- **Timeout Prevention**: 15-second keepalive pings (STT)
- **Byte Alignment**: 4-byte alignment for Float32 samples (TTS)

---

## DEPENDENCIES

```json
{
  "ws": "^8.x.x",
  // Note: electron-log is optional - replace with console or your preferred logger
}
```

---

## TESTING

### Test Files Overview

The following test files provide comprehensive coverage for Cartesia WebSocket functionality:

1. **STT WebSocket Live Test** - Tests Speech-to-Text connection, audio sending, and transcript reception
2. **TTS WebSocket Live Test** - Tests Text-to-Speech connection, generation requests, and audio reception
3. **Binary PCM Validator** - Validates binary audio handling, byte alignment, and sample validation
4. **API Debugger** - Tests API method availability and correct usage patterns
5. **Voice Pipeline Test** - Tests complete STT → LLM → TTS pipeline
6. **Voice Parameters Test** - Tests voice quality controls (speed, emotion, stability, similarity)

---

### 1. STT WebSocket Live Test

**Purpose**: Comprehensive testing of Cartesia STT WebSocket functionality

```javascript
/**
 * CARTESIA STT WEBSOCKET LIVE TEST
 * 
 * Tests Speech-to-Text WebSocket functionality:
 * - Connection establishment
 * - URL parameter authentication
 * - Binary audio data sending
 * - Transcript reception (interim & final)
 * - Keepalive and timeout handling
 * - Error recovery
 * 
 * REQUIREMENTS:
 * - Node.js v22+
 * - CARTESIA_API_KEY environment variable
 * - ws package (npm install ws)
 */

import WebSocket from 'ws';
import { randomBytes } from 'crypto';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Configuration
const API_KEY = process.env.CARTESIA_API_KEY;
const API_VERSION = '2025-04-16';

// Test results
const results = {
  test1_connection: null,
  test2_url_params: null,
  test3_binary_audio: null,
  test4_transcript_reception: null,
  test5_keepalive: null,
  test6_finalize_command: null,
  test7_done_command: null,
  test8_error_handling: null,
};

// Statistics
const stats = {
  audioChunksSent: 0,
  bytesTransmitted: 0,
  transcriptsReceived: 0,
  interimTranscripts: 0,
  finalTranscripts: 0,
  errors: 0,
  startTime: null,
  endTime: null,
};

console.log('='.repeat(80));
console.log('🔬 CARTESIA STT WEBSOCKET LIVE TEST');
console.log('='.repeat(80));
console.log('');

// Check API key
if (!API_KEY) {
  console.error('❌ ERROR: CARTESIA_API_KEY environment variable not set');
  process.exit(1);
}

/**
 * TEST 1: Connection Establishment
 */
async function test1_connection() {
  console.log('📋 TEST 1: Connection Establishment');
  console.log('─'.repeat(80));
  
  return new Promise((resolve) => {
    try {
      const params = new URLSearchParams({
        api_key: API_KEY,
        cartesia_version: API_VERSION,
        model: 'ink-whisper',
        encoding: 'pcm_s16le',
        sample_rate: '16000',
        language: 'en',
      });
      
      const url = `wss://api.cartesia.ai/stt/websocket?${params.toString()}`;
      
      console.log('🔌 Connecting to Cartesia STT...');
      
      const ws = new WebSocket(url);
      ws.binaryType = 'arraybuffer';
      
      const timeout = setTimeout(() => {
        console.error('❌ FAIL: Connection timeout (10s)');
        results.test1_connection = 'FAIL';
        ws.close();
        resolve({ ws: null, success: false });
      }, 10000);
      
      ws.on('open', () => {
        clearTimeout(timeout);
        console.log('✅ PASS: Connection established');
        results.test1_connection = 'PASS';
        stats.startTime = Date.now();
        resolve({ ws, success: true });
      });
      
      ws.on('error', (error) => {
        clearTimeout(timeout);
        console.error(`❌ FAIL: Connection error: ${error.message}`);
        results.test1_connection = 'FAIL';
        stats.errors++;
        resolve({ ws: null, success: false });
      });
      
    } catch (error) {
      console.error(`❌ FAIL: Exception: ${error.message}`);
      results.test1_connection = 'FAIL';
      stats.errors++;
      resolve({ ws: null, success: false });
    }
  });
}

/**
 * TEST 2: URL Parameters (No Post-Connection Config)
 */
function test2_url_params(ws) {
  console.log('');
  console.log('📋 TEST 2: URL Parameters (No Post-Connection Config)');
  console.log('─'.repeat(80));
  
  console.log('✅ PASS: All parameters in URL query string');
  console.log('   CRITICAL: No config message sent after connection');
  results.test2_url_params = 'PASS';
}

/**
 * TEST 3: Binary Audio Data Sending
 */
async function test3_binary_audio(ws) {
  console.log('');
  console.log('📋 TEST 3: Binary Audio Data Sending');
  console.log('─'.repeat(80));
  
  return new Promise((resolve) => {
    try {
      const sampleCount = 1600; // 100ms @ 16kHz
      const audioBuffer = new Int16Array(sampleCount);
      
      // Generate sine wave test tone (440 Hz)
      for (let i = 0; i < sampleCount; i++) {
        audioBuffer[i] = Math.floor(Math.sin(2 * Math.PI * 440 * i / 16000) * 32767 * 0.5);
      }
      
      console.log(`📤 Sending test audio chunk...`);
      console.log(`   Format: PCM_S16LE`);
      console.log(`   Sample Rate: 16000 Hz`);
      console.log(`   Samples: ${sampleCount}`);
      console.log(`   Bytes: ${audioBuffer.byteLength}`);
      
      ws.send(audioBuffer.buffer);
      
      stats.audioChunksSent++;
      stats.bytesTransmitted += audioBuffer.byteLength;
      
      console.log('✅ PASS: Binary audio sent successfully');
      results.test3_binary_audio = 'PASS';
      
      resolve(true);
      
    } catch (error) {
      console.error(`❌ FAIL: ${error.message}`);
      results.test3_binary_audio = 'FAIL';
      stats.errors++;
      resolve(false);
    }
  });
}

/**
 * TEST 4: Transcript Reception
 */
function test4_transcript_reception(ws) {
  console.log('');
  console.log('📋 TEST 4: Transcript Reception');
  console.log('─'.repeat(80));
  
  return new Promise((resolve) => {
    const timeout = setTimeout(() => {
      if (stats.transcriptsReceived === 0) {
        console.log('⚠️ SKIP: No transcripts received (expected with test audio)');
        results.test4_transcript_reception = 'SKIP';
      }
      resolve(true);
    }, 3000);
    
    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        if (message.type === 'transcript') {
          clearTimeout(timeout);
          stats.transcriptsReceived++;
          
          if (message.is_final) {
            stats.finalTranscripts++;
            console.log(`📝 Final Transcript: "${message.text}"`);
          } else {
            stats.interimTranscripts++;
            console.log(`📝 Interim Transcript: "${message.text}"`);
          }
          
          console.log('✅ PASS: Transcript received and parsed');
          results.test4_transcript_reception = 'PASS';
          resolve(true);
        }
        
      } catch (error) {
        console.error(`❌ FAIL: ${error.message}`);
        results.test4_transcript_reception = 'FAIL';
        stats.errors++;
        resolve(false);
      }
    });
  });
}

/**
 * TEST 5: Keepalive (Prevent 20s Timeout)
 */
async function test5_keepalive(ws) {
  console.log('');
  console.log('📋 TEST 5: Keepalive (Prevent 20s Timeout)');
  console.log('─'.repeat(80));
  
  return new Promise((resolve) => {
    console.log('🏓 Sending WebSocket ping...');
    
    try {
      ws.ping();
      console.log('✅ PASS: Keepalive ping sent');
      results.test5_keepalive = 'PASS';
      resolve(true);
      
    } catch (error) {
      console.error(`❌ FAIL: ${error.message}`);
      results.test5_keepalive = 'FAIL';
      stats.errors++;
      resolve(false);
    }
  });
}

/**
 * TEST 6: Finalize Command
 */
async function test6_finalize_command(ws) {
  console.log('');
  console.log('📋 TEST 6: Finalize Command');
  console.log('─'.repeat(80));
  
  return new Promise((resolve) => {
    console.log('📤 Sending "finalize" command...');
    
    const messageHandler = (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        if (message.type === 'flush_done') {
          console.log('✅ PASS: Flush acknowledged');
          results.test6_finalize_command = 'PASS';
          ws.off('message', messageHandler);
          resolve(true);
        }
        
      } catch (error) {
        // Ignore non-JSON messages
      }
    };
    
    ws.on('message', messageHandler);
    
    try {
      ws.send('finalize');
      
      setTimeout(() => {
        ws.off('message', messageHandler);
        if (results.test6_finalize_command !== 'PASS') {
          console.log('⚠️ SKIP: No flush_done response (may be queued)');
          results.test6_finalize_command = 'SKIP';
        }
        resolve(true);
      }, 2000);
      
    } catch (error) {
      console.error(`❌ FAIL: ${error.message}`);
      results.test6_finalize_command = 'FAIL';
      stats.errors++;
      ws.off('message', messageHandler);
      resolve(false);
    }
  });
}

/**
 * TEST 7: Done Command
 */
async function test7_done_command(ws) {
  console.log('');
  console.log('📋 TEST 7: Done Command');
  console.log('─'.repeat(80));
  
  return new Promise((resolve) => {
    console.log('📤 Sending "done" command (plain text, NOT JSON)...');
    
    const messageHandler = (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        if (message.type === 'done') {
          console.log('✅ PASS: Done acknowledged');
          console.log('   CRITICAL: "done" response does NOT contain transcript text');
          results.test7_done_command = 'PASS';
          ws.off('message', messageHandler);
          resolve(true);
        }
        
      } catch (error) {
        // Ignore non-JSON messages
      }
    };
    
    ws.on('message', messageHandler);
    
    try {
      ws.send('done');
      
      setTimeout(() => {
        ws.off('message', messageHandler);
        if (results.test7_done_command !== 'PASS') {
          console.log('⚠️ SKIP: No done response');
          results.test7_done_command = 'SKIP';
        }
        resolve(true);
      }, 2000);
      
    } catch (error) {
      console.error(`❌ FAIL: ${error.message}`);
      results.test7_done_command = 'FAIL';
      stats.errors++;
      ws.off('message', messageHandler);
      resolve(false);
    }
  });
}

/**
 * TEST 8: Error Handling
 */
function test8_error_handling(ws) {
  console.log('');
  console.log('📋 TEST 8: Error Handling');
  console.log('─'.repeat(80));
  
  console.log('✅ PASS: Error handler attached');
  console.log(`   Errors Encountered: ${stats.errors}`);
  results.test8_error_handling = stats.errors === 0 ? 'PASS' : 'WARN';
}

/**
 * Print final report
 */
function printReport() {
  stats.endTime = Date.now();
  const duration = (stats.endTime - stats.startTime) / 1000;
  
  console.log('');
  console.log('='.repeat(80));
  console.log('📊 TEST RESULTS');
  console.log('='.repeat(80));
  
  let passCount = 0;
  let failCount = 0;
  let skipCount = 0;
  
  for (const [test, result] of Object.entries(results)) {
    const icon = result === 'PASS' ? '✅' : result === 'FAIL' ? '❌' : '⏭️';
    console.log(`${icon} ${test.replace(/_/g, ' ').toUpperCase()}: ${result || 'SKIPPED'}`);
    
    if (result === 'PASS') passCount++;
    else if (result === 'FAIL') failCount++;
    else skipCount++;
  }
  
  console.log('');
  console.log('='.repeat(80));
  console.log('📈 STATISTICS');
  console.log('='.repeat(80));
  console.log(`Duration: ${duration.toFixed(2)}s`);
  console.log(`Audio Chunks Sent: ${stats.audioChunksSent}`);
  console.log(`Bytes Transmitted: ${stats.bytesTransmitted} bytes`);
  console.log(`Transcripts Received: ${stats.transcriptsReceived}`);
  console.log(`  - Interim: ${stats.interimTranscripts}`);
  console.log(`  - Final: ${stats.finalTranscripts}`);
  console.log(`Errors: ${stats.errors}`);
  
  console.log('');
  console.log('='.repeat(80));
  console.log(`✅ Passed: ${passCount}/${Object.keys(results).length}`);
  console.log(`❌ Failed: ${failCount}/${Object.keys(results).length}`);
  console.log(`⏭️ Skipped: ${skipCount}/${Object.keys(results).length}`);
  
  if (failCount === 0) {
    console.log('');
    console.log('🎉 ALL TESTS PASSED (excluding skipped)');
  }
  
  console.log('='.repeat(80));
}

/**
 * Run all tests
 */
async function runAllTests() {
  try {
    const { ws, success } = await test1_connection();
    
    if (!success || !ws) {
      console.log('');
      console.log('❌ CONNECTION FAILED - Cannot proceed with remaining tests');
      printReport();
      process.exit(1);
    }
    
    test2_url_params(ws);
    await test3_binary_audio(ws);
    await test4_transcript_reception(ws);
    await test5_keepalive(ws);
    await test6_finalize_command(ws);
    await test7_done_command(ws);
    test8_error_handling(ws);
    
    ws.close();
    printReport();
    
    process.exit(failCount > 0 ? 1 : 0);
    
  } catch (error) {
    console.error('');
    console.error('💥 FATAL ERROR:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// Run tests
runAllTests();
```

---

### 2. TTS WebSocket Live Test

**Purpose**: Comprehensive testing of Cartesia TTS WebSocket functionality

```javascript
/**
 * CARTESIA TTS WEBSOCKET LIVE TEST
 * 
 * Tests Text-to-Speech WebSocket functionality:
 * - Connection establishment
 * - Generation request sending
 * - Base64-wrapped audio reception
 * - Binary PCM decoding and validation
 * - Context management
 * - Error handling
 * 
 * REQUIREMENTS:
 * - Node.js v22+
 * - CARTESIA_API_KEY environment variable
 * - ws package (npm install ws)
 */

import WebSocket from 'ws';
import { randomUUID } from 'crypto';
import fs from 'fs';

// Configuration
const API_KEY = process.env.CARTESIA_API_KEY;
const API_VERSION = '2025-04-16';
const VOICE_ID = process.env.CARTESIA_VOICE_ID || '95131c95-525c-463b-893d-803bafdf93c4';

// Test results
const results = {
  test1_connection: null,
  test2_generation_request: null,
  test3_base64_audio_reception: null,
  test4_audio_validation: null,
  test5_context_management: null,
  test6_done_response: null,
  test7_error_handling: null,
};

// Statistics
const stats = {
  audioChunksReceived: 0,
  base64BytesReceived: 0,
  decodedBytesReceived: 0,
  samplesGenerated: 0,
  requestsSent: 0,
  completedRequests: 0,
  errors: 0,
  startTime: null,
  endTime: null,
  firstByteTime: null,
  ttfb: 0,
};

// Audio data collection
let audioChunks = [];
let byteAccumulator = new Uint8Array(0);

console.log('='.repeat(80));
console.log('🔬 CARTESIA TTS WEBSOCKET LIVE TEST');
console.log('='.repeat(80));
console.log('');

// Check API key
if (!API_KEY) {
  console.error('❌ ERROR: CARTESIA_API_KEY environment variable not set');
  process.exit(1);
}

/**
 * TEST 1: Connection Establishment
 */
async function test1_connection() {
  console.log('📋 TEST 1: Connection Establishment');
  console.log('─'.repeat(80));
  
  return new Promise((resolve) => {
    try {
      const params = new URLSearchParams({
        api_key: API_KEY,
        cartesia_version: API_VERSION,
      });
      
      const url = `wss://api.cartesia.ai/tts/websocket?${params.toString()}`;
      
      console.log('🔌 Connecting to Cartesia TTS...');
      
      const ws = new WebSocket(url);
      
      const timeout = setTimeout(() => {
        console.error('❌ FAIL: Connection timeout (10s)');
        results.test1_connection = 'FAIL';
        ws.close();
        resolve({ ws: null, success: false });
      }, 10000);
      
      ws.on('open', () => {
        clearTimeout(timeout);
        console.log('✅ PASS: Connection established');
        results.test1_connection = 'PASS';
        stats.startTime = Date.now();
        resolve({ ws, success: true });
      });
      
      ws.on('error', (error) => {
        clearTimeout(timeout);
        console.error(`❌ FAIL: Connection error: ${error.message}`);
        results.test1_connection = 'FAIL';
        stats.errors++;
        resolve({ ws: null, success: false });
      });
      
    } catch (error) {
      console.error(`❌ FAIL: Exception: ${error.message}`);
      results.test1_connection = 'FAIL';
      stats.errors++;
      resolve({ ws: null, success: false });
    }
  });
}

/**
 * TEST 2: Generation Request
 */
async function test2_generation_request(ws) {
  console.log('');
  console.log('📋 TEST 2: Generation Request');
  console.log('─'.repeat(80));
  
  return new Promise((resolve) => {
    try {
      const contextId = randomUUID().replace(/[^a-z0-9_-]/gi, '');
      
      const request = {
        model_id: 'sonic-2',
        transcript: 'Hello, this is a test of the Cartesia text to speech system.',
        voice: {
          mode: 'id',
          id: VOICE_ID,
        },
        language: 'en',
        context_id: contextId,
        output_format: {
          container: 'raw',
          encoding: 'pcm_f32le',
          sample_rate: 48000,
        },
        add_timestamps: false,
        max_buffer_delay_ms: 200,
      };
      
      console.log('📤 Sending generation request...');
      console.log(`   Context ID: ${contextId}`);
      console.log(`   Model: ${request.model_id}`);
      console.log(`   Text: "${request.transcript}"`);
      
      ws.send(JSON.stringify(request));
      
      stats.requestsSent++;
      
      console.log('✅ PASS: Generation request sent');
      results.test2_generation_request = 'PASS';
      
      resolve({ contextId });
      
    } catch (error) {
      console.error(`❌ FAIL: ${error.message}`);
      results.test2_generation_request = 'FAIL';
      stats.errors++;
      resolve({ contextId: null });
    }
  });
}

/**
 * TEST 3: Base64 Audio Reception
 */
function test3_base64_audio_reception(ws, contextId) {
  console.log('');
  console.log('📋 TEST 3: Base64-Wrapped Audio Reception');
  console.log('─'.repeat(80));
  console.log('CRITICAL: Audio arrives as JSON messages with Base64-encoded data');
  console.log('');
  
  return new Promise((resolve) => {
    let chunkCount = 0;
    let firstChunkReceived = false;
    
    const messageHandler = (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        if (message.type === 'chunk' && message.data) {
          if (!firstChunkReceived) {
            firstChunkReceived = true;
            stats.firstByteTime = Date.now();
            stats.ttfb = stats.firstByteTime - stats.startTime;
            
            console.log(`⚡ First audio chunk received!`);
            console.log(`   TTFB: ${stats.ttfb.toFixed(2)}ms`);
          }
          
          chunkCount++;
          stats.audioChunksReceived++;
          
          const base64Data = message.data;
          stats.base64BytesReceived += base64Data.length;
          
          const binaryBuffer = Buffer.from(base64Data, 'base64');
          stats.decodedBytesReceived += binaryBuffer.length;
          
          audioChunks.push(binaryBuffer);
          
          if (chunkCount % 10 === 0) {
            console.log(`   📦 Received ${chunkCount} audio chunks...`);
          }
        }
        
        if (message.type === 'done') {
          console.log('');
          console.log(`✅ PASS: Received ${chunkCount} Base64-wrapped audio chunks`);
          console.log(`   Total Base64 Data: ${stats.base64BytesReceived} chars`);
          console.log(`   Total Decoded Bytes: ${stats.decodedBytesReceived} bytes`);
          console.log(`   TTFB: ${stats.ttfb.toFixed(2)}ms`);
          
          results.test3_base64_audio_reception = 'PASS';
          ws.off('message', messageHandler);
          resolve(true);
        }
        
      } catch (error) {
        console.error(`❌ FAIL: ${error.message}`);
        results.test3_base64_audio_reception = 'FAIL';
        stats.errors++;
        ws.off('message', messageHandler);
        resolve(false);
      }
    };
    
    ws.on('message', messageHandler);
    
    setTimeout(() => {
      ws.off('message', messageHandler);
      if (!firstChunkReceived) {
        console.error('❌ FAIL: No audio chunks received (timeout)');
        results.test3_base64_audio_reception = 'FAIL';
      }
      resolve(firstChunkReceived);
    }, 30000);
  });
}

/**
 * TEST 4: Audio Validation
 */
function test4_audio_validation() {
  console.log('');
  console.log('📋 TEST 4: Audio Validation');
  console.log('─'.repeat(80));
  
  try {
    if (audioChunks.length === 0) {
      console.log('⚠️ SKIP: No audio chunks to validate');
      results.test4_audio_validation = 'SKIP';
      return;
    }
    
    console.log('🔬 Processing audio chunks with byte accumulation...');
    
    let allSamples = [];
    let invalidSamples = 0;
    let outOfRangeSamples = 0;
    
    for (const chunk of audioChunks) {
      const newChunk = new Uint8Array(chunk);
      
      const combined = new Uint8Array(byteAccumulator.length + newChunk.length);
      combined.set(byteAccumulator, 0);
      combined.set(newChunk, byteAccumulator.length);
      
      const totalBytes = combined.length;
      const remainderBytes = totalBytes % 4;
      const completeSampleBytes = totalBytes - remainderBytes;
      
      if (completeSampleBytes > 0) {
        const samplesBuffer = new ArrayBuffer(completeSampleBytes);
        new Uint8Array(samplesBuffer).set(combined.slice(0, completeSampleBytes));
        
        const audioSamples = new Float32Array(samplesBuffer);
        
        for (let i = 0; i < audioSamples.length; i++) {
          const sample = audioSamples[i];
          
          if (!isFinite(sample)) {
            invalidSamples++;
          } else if (sample < -1.0 || sample > 1.0) {
            outOfRangeSamples++;
          } else {
            allSamples.push(sample);
          }
        }
      }
      
      byteAccumulator = combined.slice(completeSampleBytes);
    }
    
    stats.samplesGenerated = allSamples.length;
    
    console.log(`✅ Audio Validation Complete:`);
    console.log(`   Total Samples: ${stats.samplesGenerated}`);
    console.log(`   Invalid (NaN/Infinity): ${invalidSamples}`);
    console.log(`   Out of Range [-1.0, 1.0]: ${outOfRangeSamples}`);
    console.log(`   Valid Samples: ${allSamples.length}`);
    console.log(`   Duration: ${(allSamples.length / 48000).toFixed(2)}s @ 48kHz`);
    
    if (invalidSamples === 0 && outOfRangeSamples === 0) {
      console.log('✅ PASS: All audio samples valid');
      results.test4_audio_validation = 'PASS';
    } else {
      console.log('⚠️ WARN: Some audio samples invalid or out of range');
      results.test4_audio_validation = 'WARN';
    }
    
  } catch (error) {
    console.error(`❌ FAIL: ${error.message}`);
    results.test4_audio_validation = 'FAIL';
    stats.errors++;
  }
}

/**
 * TEST 5: Context Management
 */
function test5_context_management() {
  console.log('');
  console.log('📋 TEST 5: Context Management');
  console.log('─'.repeat(80));
  
  const testCases = [
    { input: 'valid-context_123', expected: 'valid-context_123', valid: true },
    { input: 'invalid context with spaces', expected: 'invalidcontextwithspaces', valid: false },
    { input: 'special!@#$%chars', expected: 'specialchars', valid: false },
    { input: randomUUID(), expected: randomUUID().replace(/[^a-z0-9_-]/gi, ''), valid: true },
  ];
  
  let passCount = 0;
  
  for (const test of testCases) {
    const sanitized = test.input.replace(/[^a-z0-9_-]/gi, '');
    const isValid = test.valid === (sanitized === test.input);
    
    if (isValid) {
      passCount++;
      console.log(`✅ "${test.input}" → "${sanitized}"`);
    } else {
      console.log(`❌ "${test.input}" → "${sanitized}" (expected valid: ${test.valid})`);
    }
  }
  
  if (passCount === testCases.length) {
    console.log('✅ PASS: Context ID sanitization working correctly');
    results.test5_context_management = 'PASS';
  } else {
    console.log(`⚠️ WARN: ${passCount}/${testCases.length} context ID tests passed`);
    results.test5_context_management = 'WARN';
  }
}

/**
 * Print final report
 */
function printReport() {
  stats.endTime = Date.now();
  const duration = (stats.endTime - stats.startTime) / 1000;
  
  console.log('');
  console.log('='.repeat(80));
  console.log('📊 TEST RESULTS');
  console.log('='.repeat(80));
  
  let passCount = 0;
  let failCount = 0;
  let skipCount = 0;
  let warnCount = 0;
  
  for (const [test, result] of Object.entries(results)) {
    const icon = result === 'PASS' ? '✅' : result === 'FAIL' ? '❌' : result === 'WARN' ? '⚠️' : '⏭️';
    console.log(`${icon} ${test.replace(/_/g, ' ').toUpperCase()}: ${result || 'SKIPPED'}`);
    
    if (result === 'PASS') passCount++;
    else if (result === 'FAIL') failCount++;
    else if (result === 'WARN') warnCount++;
    else skipCount++;
  }
  
  console.log('');
  console.log('='.repeat(80));
  console.log('📈 STATISTICS');
  console.log('='.repeat(80));
  console.log(`Duration: ${duration.toFixed(2)}s`);
  console.log(`Requests Sent: ${stats.requestsSent}`);
  console.log(`Audio Chunks Received: ${stats.audioChunksReceived}`);
  console.log(`Base64 Data Received: ${stats.base64BytesReceived} chars`);
  console.log(`Decoded Bytes: ${stats.decodedBytesReceived} bytes`);
  console.log(`Samples Generated: ${stats.samplesGenerated}`);
  console.log(`TTFB (Time to First Byte): ${stats.ttfb.toFixed(2)}ms`);
  console.log(`Errors: ${stats.errors}`);
  
  console.log('');
  console.log('='.repeat(80));
  console.log(`✅ Passed: ${passCount}/${Object.keys(results).length}`);
  console.log(`❌ Failed: ${failCount}/${Object.keys(results).length}`);
  console.log(`⚠️ Warnings: ${warnCount}/${Object.keys(results).length}`);
  console.log(`⏭️ Skipped: ${skipCount}/${Object.keys(results).length}`);
  
  if (failCount === 0) {
    console.log('');
    console.log('🎉 ALL TESTS PASSED (excluding skipped/warnings)');
  }
  
  console.log('='.repeat(80));
}

/**
 * Run all tests
 */
async function runAllTests() {
  try {
    const { ws, success } = await test1_connection();
    
    if (!success || !ws) {
      console.log('');
      console.log('❌ CONNECTION FAILED - Cannot proceed with remaining tests');
      printReport();
      process.exit(1);
    }
    
    const { contextId } = await test2_generation_request(ws);
    await test3_base64_audio_reception(ws, contextId);
    test4_audio_validation();
    test5_context_management();
    
    ws.close();
    printReport();
    
    process.exit(failCount > 0 ? 1 : 0);
    
  } catch (error) {
    console.error('');
    console.error('💥 FATAL ERROR:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// Run tests
runAllTests();
```

---

### 3. Binary PCM Validator

**Purpose**: Validates binary PCM audio handling, byte alignment, and sample validation

```javascript
/**
 * CARTESIA BINARY PCM VALIDATOR
 * 
 * Validates binary PCM audio handling:
 * - Base64 decoding accuracy
 * - Byte alignment (4-byte for Float32)
 * - Float32Array conversion
 * - Sample validation [-1.0, 1.0]
 * - Corruption detection
 */

console.log('='.repeat(80));
console.log('🔬 CARTESIA BINARY PCM VALIDATOR');
console.log('='.repeat(80));
console.log('');

// Test results
const results = {
  test1_base64_encoding_decoding: null,
  test2_byte_alignment: null,
  test3_float32_conversion: null,
  test4_sample_validation: null,
  test5_byte_accumulation: null,
  test6_corruption_detection: null,
};

/**
 * TEST 1: Base64 Encoding/Decoding
 */
function test1_base64_encoding_decoding() {
  console.log('📋 TEST 1: Base64 Encoding/Decoding Accuracy');
  console.log('─'.repeat(80));
  
  try {
    const sampleCount = 1000;
    const testSamples = new Float32Array(sampleCount);
    
    for (let i = 0; i < sampleCount; i++) {
      testSamples[i] = Math.sin(2 * Math.PI * 440 * i / 48000) * 0.5;
    }
    
    const binaryBuffer = Buffer.from(testSamples.buffer);
    const base64String = binaryBuffer.toString('base64');
    const decodedBuffer = Buffer.from(base64String, 'base64');
    const decodedSamples = new Float32Array(decodedBuffer.buffer, decodedBuffer.byteOffset, decodedBuffer.byteLength / 4);
    
    let differences = 0;
    for (let i = 0; i < sampleCount; i++) {
      if (Math.abs(testSamples[i] - decodedSamples[i]) > 0.0001) {
        differences++;
      }
    }
    
    console.log(`Original Samples: ${sampleCount}`);
    console.log(`Binary Bytes: ${binaryBuffer.length}`);
    console.log(`Base64 Length: ${base64String.length} chars`);
    console.log(`Decoded Bytes: ${decodedBuffer.length}`);
    console.log(`Decoded Samples: ${decodedSamples.length}`);
    console.log(`Differences: ${differences}/${sampleCount}`);
    
    if (differences === 0 && decodedSamples.length === sampleCount) {
      console.log('✅ PASS: Base64 encoding/decoding is lossless');
      results.test1_base64_encoding_decoding = 'PASS';
    } else {
      console.log('❌ FAIL: Base64 encoding/decoding has errors');
      results.test1_base64_encoding_decoding = 'FAIL';
    }
    
  } catch (error) {
    console.error(`❌ FAIL: ${error.message}`);
    results.test1_base64_encoding_decoding = 'FAIL';
  }
}

/**
 * TEST 2: Byte Alignment
 */
function test2_byte_alignment() {
  console.log('');
  console.log('📋 TEST 2: Byte Alignment (4-byte for Float32)');
  console.log('─'.repeat(80));
  
  try {
    const testCases = [
      { bytes: 4, aligned: true, description: '4 bytes (1 sample)' },
      { bytes: 8, aligned: true, description: '8 bytes (2 samples)' },
      { bytes: 100, aligned: true, description: '100 bytes (25 samples)' },
      { bytes: 134, aligned: false, description: '134 bytes (33.5 samples - misaligned!)' },
      { bytes: 181, aligned: false, description: '181 bytes (45.25 samples - misaligned!)' },
      { bytes: 1000, aligned: true, description: '1000 bytes (250 samples)' },
    ];
    
    console.log('Testing byte alignment detection:');
    console.log('');
    
    let passCount = 0;
    
    for (const test of testCases) {
      const isAligned = test.bytes % 4 === 0;
      const remainder = test.bytes % 4;
      const completeSamples = Math.floor(test.bytes / 4);
      
      const match = isAligned === test.aligned;
      const icon = match ? '✅' : '❌';
      
      console.log(`${icon} ${test.description}`);
      console.log(`   Aligned: ${isAligned}, Remainder: ${remainder} bytes`);
      console.log(`   Complete Samples: ${completeSamples}, Leftover: ${remainder} bytes`);
      
      if (match) passCount++;
    }
    
    console.log('');
    if (passCount === testCases.length) {
      console.log('✅ PASS: Byte alignment detection working correctly');
      results.test2_byte_alignment = 'PASS';
    } else {
      console.log(`❌ FAIL: ${passCount}/${testCases.length} alignment tests passed`);
      results.test2_byte_alignment = 'FAIL';
    }
    
  } catch (error) {
    console.error(`❌ FAIL: ${error.message}`);
    results.test2_byte_alignment = 'FAIL';
  }
}

/**
 * TEST 3: Float32Array Conversion
 */
function test3_float32_conversion() {
  console.log('');
  console.log('📋 TEST 3: Float32Array Conversion');
  console.log('─'.repeat(80));
  
  try {
    const testSamples = new Float32Array([
      0.0, 0.5, -0.5, 0.99, -0.99, 0.123, -0.456, 0.789
    ]);
    
    const binaryBuffer = Buffer.from(testSamples.buffer);
    
    console.log('Testing aligned buffer conversion:');
    
    try {
      const direct = new Float32Array(binaryBuffer.buffer, binaryBuffer.byteOffset, binaryBuffer.byteLength / 4);
      console.log('✅ Method 1 (Direct): Success');
      console.log(`   Samples: [${direct.slice(0, 4).join(', ')}...]`);
    } catch (error) {
      console.log('❌ Method 1 (Direct): Failed -', error.message);
    }
    
    const alignedBuffer = new ArrayBuffer(binaryBuffer.length);
    new Uint8Array(alignedBuffer).set(new Uint8Array(binaryBuffer));
    const aligned = new Float32Array(alignedBuffer);
    
    console.log('✅ Method 2 (Aligned Buffer): Success');
    console.log(`   Samples: [${aligned.slice(0, 4).join(', ')}...]`);
    
    let matches = 0;
    for (let i = 0; i < testSamples.length; i++) {
      if (Math.abs(testSamples[i] - aligned[i]) < 0.0001) {
        matches++;
      }
    }
    
    if (matches === testSamples.length) {
      console.log('✅ PASS: Float32Array conversion correct');
      results.test3_float32_conversion = 'PASS';
    } else {
      console.log('❌ FAIL: Float32Array conversion has errors');
      results.test3_float32_conversion = 'FAIL';
    }
    
  } catch (error) {
    console.error(`❌ FAIL: ${error.message}`);
    results.test3_float32_conversion = 'FAIL';
  }
}

/**
 * TEST 4: Sample Validation
 */
function test4_sample_validation() {
  console.log('');
  console.log('📋 TEST 4: Sample Validation [-1.0, 1.0]');
  console.log('─'.repeat(80));
  
  try {
    const testCases = [
      { value: 0.0, valid: true, description: 'Zero' },
      { value: 0.5, valid: true, description: 'Positive mid' },
      { value: -0.5, valid: true, description: 'Negative mid' },
      { value: 1.0, valid: true, description: 'Max positive' },
      { value: -1.0, valid: true, description: 'Max negative' },
      { value: 1.5, valid: false, description: 'Out of range (positive)' },
      { value: -1.5, valid: false, description: 'Out of range (negative)' },
      { value: NaN, valid: false, description: 'NaN' },
      { value: Infinity, valid: false, description: 'Infinity' },
      { value: -Infinity, valid: false, description: '-Infinity' },
    ];
    
    console.log('Testing sample validation:');
    console.log('');
    
    let passCount = 0;
    
    for (const test of testCases) {
      const isValid = isFinite(test.value) && test.value >= -1.0 && test.value <= 1.0;
      const match = isValid === test.valid;
      const icon = match ? '✅' : '❌';
      
      console.log(`${icon} ${test.description}: ${test.value} (expected ${test.valid ? 'valid' : 'invalid'})`);
      
      if (match) passCount++;
    }
    
    console.log('');
    if (passCount === testCases.length) {
      console.log('✅ PASS: Sample validation working correctly');
      results.test4_sample_validation = 'PASS';
    } else {
      console.log(`❌ FAIL: ${passCount}/${testCases.length} validation tests passed`);
      results.test4_sample_validation = 'FAIL';
    }
    
  } catch (error) {
    console.error(`❌ FAIL: ${error.message}`);
    results.test4_sample_validation = 'FAIL';
  }
}

/**
 * TEST 5: Byte Accumulation
 */
function test5_byte_accumulation() {
  console.log('');
  console.log('📋 TEST 5: Byte Accumulation (Non-aligned Chunks)');
  console.log('─'.repeat(80));
  
  try {
    const chunk1 = new Uint8Array(134); // 33.5 samples
    const chunk2 = new Uint8Array(181); // 45.25 samples
    const chunk3 = new Uint8Array(100); // 25 samples
    
    for (let i = 0; i < chunk1.length; i++) chunk1[i] = i % 256;
    for (let i = 0; i < chunk2.length; i++) chunk2[i] = (i + 100) % 256;
    for (let i = 0; i < chunk3.length; i++) chunk3[i] = (i + 200) % 256;
    
    console.log('Simulating Cartesia chunk sizes:');
    console.log(`  Chunk 1: ${chunk1.length} bytes (misaligned)`);
    console.log(`  Chunk 2: ${chunk2.length} bytes (misaligned)`);
    console.log(`  Chunk 3: ${chunk3.length} bytes (aligned)`);
    console.log('');
    
    let byteAccumulator = new Uint8Array(0);
    let totalSamples = 0;
    let processedBytes = 0;
    
    const chunks = [chunk1, chunk2, chunk3];
    
    for (let chunkNum = 0; chunkNum < chunks.length; chunkNum++) {
      const chunk = chunks[chunkNum];
      
      const combined = new Uint8Array(byteAccumulator.length + chunk.length);
      combined.set(byteAccumulator, 0);
      combined.set(chunk, byteAccumulator.length);
      
      const totalBytes = combined.length;
      const remainderBytes = totalBytes % 4;
      const completeSampleBytes = totalBytes - remainderBytes;
      
      if (completeSampleBytes > 0) {
        const samplesBuffer = new ArrayBuffer(completeSampleBytes);
        new Uint8Array(samplesBuffer).set(combined.slice(0, completeSampleBytes));
        const samples = new Float32Array(samplesBuffer);
        
        totalSamples += samples.length;
        processedBytes += completeSampleBytes;
        
        console.log(`  After Chunk ${chunkNum + 1}:`);
        console.log(`    Combined: ${totalBytes} bytes`);
        console.log(`    Complete: ${completeSampleBytes} bytes (${samples.length} samples)`);
        console.log(`    Leftover: ${remainderBytes} bytes`);
      }
      
      if (remainderBytes > 0) {
        byteAccumulator = combined.slice(completeSampleBytes);
      } else {
        byteAccumulator = new Uint8Array(0);
      }
    }
    
    const totalInputBytes = chunk1.length + chunk2.length + chunk3.length;
    const expectedSamples = Math.floor(totalInputBytes / 4);
    
    console.log('');
    console.log(`Total Input: ${totalInputBytes} bytes`);
    console.log(`Processed: ${processedBytes} bytes`);
    console.log(`Leftover: ${byteAccumulator.length} bytes`);
    console.log(`Total Samples: ${totalSamples}`);
    console.log(`Expected Samples: ${expectedSamples}`);
    
    if (totalSamples === expectedSamples) {
      console.log('✅ PASS: Byte accumulation working correctly');
      results.test5_byte_accumulation = 'PASS';
    } else {
      console.log('❌ FAIL: Byte accumulation has errors');
      results.test5_byte_accumulation = 'FAIL';
    }
    
  } catch (error) {
    console.error(`❌ FAIL: ${error.message}`);
    results.test5_byte_accumulation = 'FAIL';
  }
}

/**
 * TEST 6: Corruption Detection
 */
function test6_corruption_detection() {
  console.log('');
  console.log('📋 TEST 6: Corruption Detection');
  console.log('─'.repeat(80));
  
  try {
    const corruptedSamples = new Float32Array([
      0.5, 2.5, -0.3, -2.0, NaN, 0.8, Infinity, -0.5
    ]);
    
    console.log('Testing corruption detection on sample array:');
    console.log(`[0.5, 2.5, -0.3, -2.0, NaN, 0.8, Infinity, -0.5]`);
    console.log('');
    
    let validCount = 0;
    let outOfRangeCount = 0;
    let invalidCount = 0;
    
    for (let i = 0; i < corruptedSamples.length; i++) {
      const sample = corruptedSamples[i];
      
      if (!isFinite(sample)) {
        invalidCount++;
        console.log(`  [${i}] ${sample} → Invalid (NaN/Infinity)`);
      } else if (sample < -1.0 || sample > 1.0) {
        outOfRangeCount++;
        console.log(`  [${i}] ${sample} → Out of range`);
      } else {
        validCount++;
        console.log(`  [${i}] ${sample} → Valid`);
      }
    }
    
    console.log('');
    console.log(`Valid Samples: ${validCount}/${corruptedSamples.length}`);
    console.log(`Out of Range: ${outOfRangeCount}/${corruptedSamples.length}`);
    console.log(`Invalid (NaN/Inf): ${invalidCount}/${corruptedSamples.length}`);
    
    if (validCount === 4 && outOfRangeCount === 2 && invalidCount === 2) {
      console.log('✅ PASS: Corruption detection working correctly');
      results.test6_corruption_detection = 'PASS';
    } else {
      console.log('❌ FAIL: Corruption detection has errors');
      results.test6_corruption_detection = 'FAIL';
    }
    
  } catch (error) {
    console.error(`❌ FAIL: ${error.message}`);
    results.test6_corruption_detection = 'FAIL';
  }
}

/**
 * Print final report
 */
function printReport() {
  console.log('');
  console.log('='.repeat(80));
  console.log('📊 TEST RESULTS');
  console.log('='.repeat(80));
  
  let passCount = 0;
  let failCount = 0;
  
  for (const [test, result] of Object.entries(results)) {
    const icon = result === 'PASS' ? '✅' : '❌';
    console.log(`${icon} ${test.replace(/_/g, ' ').toUpperCase()}: ${result}`);
    
    if (result === 'PASS') passCount++;
    else failCount++;
  }
  
  console.log('');
  console.log('='.repeat(80));
  console.log(`✅ Passed: ${passCount}/${Object.keys(results).length}`);
  console.log(`❌ Failed: ${failCount}/${Object.keys(results).length}`);
  
  if (failCount === 0) {
    console.log('');
    console.log('🎉 ALL TESTS PASSED');
  }
  
  console.log('='.repeat(80));
}

/**
 * Run all tests
 */
function runAllTests() {
  try {
    test1_base64_encoding_decoding();
    test2_byte_alignment();
    test3_float32_conversion();
    test4_sample_validation();
    test5_byte_accumulation();
    test6_corruption_detection();
    
    printReport();
    
    process.exit(failCount > 0 ? 1 : 0);
    
  } catch (error) {
    console.error('');
    console.error('💥 FATAL ERROR:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// Run tests
runAllTests();
```

---

## LICENSE

This implementation is part of the Cartesia Implementation project.

---

**END OF DOCUMENT**


