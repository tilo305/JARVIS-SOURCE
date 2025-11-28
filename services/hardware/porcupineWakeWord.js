/**
 * Porcupine Wake Word Service
 * Integrates Picovoice Porcupine for wake word detection
 * 
 * Specifications:
 * - Sample Rate: 16kHz (required)
 * - Frame Length: 512 samples (required)
 * - Audio Format: Int16Array (16-bit integers)
 * - Keyword: Configurable (default: "jarvis")
 * - Sensitivity: 0.0-1.0 (default: 0.5)
 * 
 * @module PorcupineWakeWordService
 * @version 1.0.0
 */

import { EventEmitter } from 'events';
import log from 'electron-log';

// Dynamic import of Porcupine (optional dependency)
let Porcupine = null;
let getBuiltinKeywordPath = null;

/**
 * Porcupine Wake Word Service
 * Handles continuous wake word detection using Picovoice Porcupine
 */
export class PorcupineWakeWordService extends EventEmitter {
  constructor(options = {}) {
    super();
    
    // Configuration
    this.accessKey = options.accessKey || process.env.PICOVOICE_ACCESS_KEY;
    this.keyword = options.keyword || process.env.PORCUPINE_KEYWORD || 'jarvis';
    this.sensitivity = parseFloat(options.sensitivity || process.env.PORCUPINE_SENSITIVITY || '0.5');
    
    // Porcupine instance
    this.porcupine = null;
    this.isInitialized = false;
    
    // Audio processing requirements
    this.frameLength = 512; // Porcupine requires exactly 512 samples per frame
    this.sampleRate = 16000; // Porcupine requires 16kHz
    
    // Frame accumulator: handles partial frames across audio chunks
    // Porcupine.process() requires Int16Array (16-bit integers), NOT Float32Array
    this.frameAccumulator = new Int16Array(0);
    
    log.info('[Porcupine] Service created');
  }

  /**
   * Initialize Porcupine
   */
  async initialize() {
    if (this.isInitialized) {
      log.warn('[Porcupine] Already initialized');
      return { success: true };
    }

    try {
      // Dynamic import of Porcupine package
      if (!Porcupine) {
        try {
          const porcupineModule = await import('@picovoice/porcupine-node');
          Porcupine = porcupineModule.Porcupine;
          getBuiltinKeywordPath = porcupineModule.getBuiltinKeywordPath;
          log.info('[Porcupine] Package loaded successfully');
        } catch (importError) {
          log.warn('[Porcupine] Package not installed - wake word disabled');
          log.warn('[Porcupine] Install with: npm install @picovoice/porcupine-node');
          this.emit('wake-word:error', {
            error: 'Package not installed',
            message: 'Porcupine package not found. Install with: npm install @picovoice/porcupine-node'
          });
          return { success: false, error: 'Package not installed' };
        }
      }

      // Check for API key
      if (!this.accessKey) {
        log.warn('[Porcupine] No API key provided - wake word disabled');
        this.emit('wake-word:error', {
          error: 'No API key',
          message: 'PICOVOICE_ACCESS_KEY not set in environment'
        });
        return { success: false, error: 'No API key' };
      }

      // Get keyword path
      let keywordPath;
      try {
        keywordPath = getBuiltinKeywordPath(this.keyword);
        log.info(`[Porcupine] Keyword path: ${keywordPath}`);
      } catch (keywordError) {
        log.error(`[Porcupine] Invalid keyword: ${this.keyword}`, keywordError);
        this.emit('wake-word:error', {
          error: 'Invalid keyword',
          message: `Keyword "${this.keyword}" not found`
        });
        return { success: false, error: 'Invalid keyword' };
      }

      // Initialize Porcupine
      this.porcupine = new Porcupine(
        this.accessKey,
        [keywordPath],
        [this.sensitivity]
      );

      this.isInitialized = true;
      this.frameLength = this.porcupine.frameLength;
      this.sampleRate = this.porcupine.sampleRate;

      log.info('[Porcupine] ✅ Initialized successfully');
      log.info(`[Porcupine] Frame length: ${this.frameLength} samples`);
      log.info(`[Porcupine] Sample rate: ${this.sampleRate} Hz`);
      log.info(`[Porcupine] Keyword: ${this.keyword}`);
      log.info(`[Porcupine] Sensitivity: ${this.sensitivity}`);

      this.emit('wake-word:initialized', {
        frameLength: this.frameLength,
        sampleRate: this.sampleRate,
        keyword: this.keyword,
        sensitivity: this.sensitivity
      });

      return { success: true };
    } catch (error) {
      log.error('[Porcupine] ❌ Initialization failed:', error);
      this.emit('wake-word:error', {
        error: error.message,
        code: error.code
      });
      return { success: false, error: error.message };
    }
  }

  /**
   * Process audio for wake word detection
   * @param {ArrayBuffer} audioBuffer - Audio data (Int16 PCM @ 16kHz)
   * @returns {Promise<boolean>} - True if wake word detected
   */
  async processAudio(audioBuffer) {
    if (!this.isInitialized || !this.porcupine) {
      return false;
    }

    try {
      // Convert ArrayBuffer to Int16Array (Porcupine requires 16-bit integers, NOT Float32Array)
      const int16Array = new Int16Array(audioBuffer);

      // Combine with frame accumulator to handle partial frames
      // Audio chunks may not be exact multiples of 512, so we accumulate leftovers
      const combined = new Int16Array(this.frameAccumulator.length + int16Array.length);
      combined.set(this.frameAccumulator, 0);
      combined.set(int16Array, this.frameAccumulator.length);

      // Process frames (Porcupine needs exactly 512 samples per frame @ 16kHz)
      let detected = false;
      const frameSize = this.frameLength;
      let framesProcessed = 0;
      let lastProcessedIndex = 0;
      
      // Process audio in frames of exactly frameSize samples
      for (let i = 0; i <= combined.length - frameSize; i += frameSize) {
        const frame = combined.slice(i, i + frameSize);
        framesProcessed++;
        lastProcessedIndex = i + frameSize;

        // Process frame with Porcupine (requires Int16Array)
        const keywordIndex = this.porcupine.process(frame);

        if (keywordIndex >= 0) {
          detected = true;
          log.info(`[Porcupine] 🎯 Wake word detected! (keyword index: ${keywordIndex}, sensitivity: ${this.sensitivity})`);
          log.info(`[Porcupine] Processed ${framesProcessed} frames (${lastProcessedIndex} samples)`);
          
          this.emit('wake-word:detected', {
            keywordIndex,
            timestamp: Date.now(),
            frameIndex: lastProcessedIndex - frameSize,
            samplesProcessed: lastProcessedIndex,
            framesProcessed
          });

          // Emit activated event (triggers automatic startListening)
          this.emit('wake-word:activated', {
            keywordIndex,
            timestamp: Date.now()
          });

          // Clear accumulator on detection (prevents processing stale audio)
          this.frameAccumulator = new Int16Array(0);
          break;
        }
      }
      
      // Save leftover samples (less than one frame) to accumulator
      const remainderLength = combined.length - lastProcessedIndex;
      if (remainderLength > 0 && remainderLength < frameSize) {
        this.frameAccumulator = combined.slice(lastProcessedIndex);
      } else {
        // No leftovers, clear accumulator
        this.frameAccumulator = new Int16Array(0);
      }

      return detected;
    } catch (error) {
      log.error('[Porcupine] Process audio error:', error);
      this.emit('wake-word:error', {
        error: error.message
      });
      return false;
    }
  }

  /**
   * Get service status
   * @returns {Object} Status information
   */
  getStatus() {
    return {
      initialized: this.isInitialized,
      accessKeyConfigured: !!this.accessKey,
      frameLength: this.frameLength,
      sampleRate: this.sampleRate,
      keyword: this.keyword,
      sensitivity: this.sensitivity,
      active: this.isInitialized && this.porcupine !== null
    };
  }

  /**
   * Start wake word detection (no-op, service is always ready when initialized)
   * @returns {Promise<{success: boolean}>}
   */
  async start() {
    if (!this.isInitialized) {
      const result = await this.initialize();
      return result;
    }
    log.info('[Porcupine] Service already active');
    return { success: true };
  }

  /**
   * Stop wake word detection (no-op, service continues processing)
   * @returns {Promise<{success: boolean}>}
   */
  async stop() {
    // Service doesn't need explicit stop - it processes audio on demand
    log.info('[Porcupine] Stop called (service continues processing on demand)');
    return { success: true };
  }

  /**
   * Cleanup resources
   */
  async cleanup() {
    if (this.porcupine) {
      try {
        this.porcupine.release();
        this.porcupine = null;
        this.isInitialized = false;
        this.frameAccumulator = new Int16Array(0);
        log.info('[Porcupine] ✅ Cleaned up successfully');
      } catch (error) {
        log.error('[Porcupine] Cleanup error:', error);
      }
    }
  }
}

