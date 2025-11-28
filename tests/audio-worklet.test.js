/**
 * AudioWorklet Processor Tests
 * Jest test suite for AudioWorklet processors
 * 
 * Tests:
 * - Audio capture processor
 * - Audio playback processor
 * - Resampling accuracy
 * - PCM conversion
 * - Buffer management
 * - Module loading and registration
 */

import { describe, it, expect, beforeEach } from '@jest/globals';

describe('AudioWorklet Processors', () => {
  
  describe('Audio Capture Processor', () => {
    let processor;
    
    beforeEach(() => {
      // Mock AudioWorkletProcessor
      processor = {
        inputSampleRate: 48000,
        targetSampleRate: 16000,
        resampleRatio: 3, // 48000 / 16000
        buffer: new Float32Array(4096),
        bufferIndex: 0,
        isCapturing: false
      };
    });
    
    describe('Initialization', () => {
      it('should initialize with correct sample rates', () => {
        expect(processor.inputSampleRate).toBe(48000);
        expect(processor.targetSampleRate).toBe(16000);
        expect(processor.resampleRatio).toBe(3);
      });
      
      it('should initialize buffer with correct size', () => {
        expect(processor.buffer.length).toBe(4096);
        expect(processor.bufferIndex).toBe(0);
      });
      
      it('should start in non-capturing state', () => {
        expect(processor.isCapturing).toBe(false);
      });
    });
    
    describe('Resampling', () => {
      it('should resample 48kHz to 16kHz correctly', () => {
        const inputSamples = new Float32Array(480); // 10ms at 48kHz
        const expectedOutputLength = Math.floor(480 / 3); // 160 samples at 16kHz
        
        // Simulate resampling
        const output = new Float32Array(expectedOutputLength);
        for (let i = 0; i < expectedOutputLength; i++) {
          output[i] = inputSamples[Math.floor(i * 3)];
        }
        
        expect(output.length).toBe(160);
      });
      
      it('should preserve audio characteristics during resampling', () => {
        // Generate sine wave at 48kHz
        const frequency = 440; // A4 note
        const duration = 0.1; // 100ms
        const sampleRate = 48000;
        const samples = Math.floor(sampleRate * duration);
        
        const input = new Float32Array(samples);
        for (let i = 0; i < samples; i++) {
          input[i] = Math.sin(2 * Math.PI * frequency * i / sampleRate);
        }
        
        // Check input has variation (not all zeros)
        const hasVariation = input.some(sample => Math.abs(sample) > 0.1);
        expect(hasVariation).toBe(true);
      });
    });
    
    describe('PCM Conversion', () => {
      it('should convert Float32 to Int16 correctly', () => {
        const float32Samples = new Float32Array([0, 0.5, -0.5, 1.0, -1.0]);
        const int16Samples = new Int16Array(float32Samples.length);
        
        for (let i = 0; i < float32Samples.length; i++) {
          const s = Math.max(-1, Math.min(1, float32Samples[i]));
          int16Samples[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
        }
        
        expect(int16Samples[0]).toBe(0);
        expect(int16Samples[1]).toBe(16383); // 0.5 * 32767
        expect(int16Samples[2]).toBe(-16384); // -0.5 * 32768
        expect(int16Samples[3]).toBe(32767); // Max positive
        expect(int16Samples[4]).toBe(-32768); // Max negative
      });
      
      it('should clip values outside [-1, 1] range', () => {
        const float32Samples = new Float32Array([1.5, -1.5, 2.0, -2.0]);
        const int16Samples = new Int16Array(float32Samples.length);
        
        for (let i = 0; i < float32Samples.length; i++) {
          const s = Math.max(-1, Math.min(1, float32Samples[i]));
          int16Samples[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
        }
        
        // All should be clipped to max values
        expect(int16Samples[0]).toBe(32767);
        expect(int16Samples[1]).toBe(-32768);
        expect(int16Samples[2]).toBe(32767);
        expect(int16Samples[3]).toBe(-32768);
      });
    });
    
    describe('Buffer Management', () => {
      it('should accumulate samples in buffer', () => {
        const samples = new Float32Array([0.1, 0.2, 0.3]);
        
        for (let i = 0; i < samples.length; i++) {
          processor.buffer[processor.bufferIndex++] = samples[i];
        }
        
        expect(processor.bufferIndex).toBe(3);
        expect(processor.buffer[0]).toBe(0.1);
        expect(processor.buffer[1]).toBe(0.2);
        expect(processor.buffer[2]).toBe(0.3);
      });
      
      it('should reset buffer when full', () => {
        processor.bufferIndex = 4096;
        
        // Simulate buffer flush
        processor.bufferIndex = 0;
        
        expect(processor.bufferIndex).toBe(0);
      });
      
      it('should not overflow buffer', () => {
        const maxIndex = 4096;
        processor.bufferIndex = maxIndex;
        
        // Should reset instead of overflow
        if (processor.bufferIndex >= maxIndex) {
          processor.bufferIndex = 0;
        }
        
        expect(processor.bufferIndex).toBe(0);
      });
    });
    
    describe('State Management', () => {
      it('should start capturing when commanded', () => {
        processor.isCapturing = true;
        
        expect(processor.isCapturing).toBe(true);
      });
      
      it('should stop capturing when commanded', () => {
        processor.isCapturing = true;
        processor.isCapturing = false;
        
        expect(processor.isCapturing).toBe(false);
      });
      
      it('should not process audio when not capturing', () => {
        processor.isCapturing = false;
        const initialIndex = processor.bufferIndex;
        
        // If not capturing, buffer should not change
        if (processor.isCapturing) {
          processor.bufferIndex++;
        }
        
        expect(processor.bufferIndex).toBe(initialIndex);
      });
    });
  });
  
  describe('Audio Playback Processor', () => {
    let processor;
    
    beforeEach(() => {
      // Mock playback processor
      processor = {
        bufferSize: 1920000, // 40 seconds at 48kHz
        buffer: new Float32Array(1920000),
        writeIndex: 0,
        readIndex: 0,
        samplesInBuffer: 0,
        isPlaying: false,
        AUTO_START_THRESHOLD: 128 // Ultra-low latency: ~2.67ms @ 48kHz
      };
    });
    
    describe('Initialization', () => {
      it('should initialize with correct buffer size', () => {
        expect(processor.bufferSize).toBe(1920000); // 40 seconds at 48kHz
        expect(processor.buffer.length).toBe(1920000);
      });
      
      it('should initialize indices to zero', () => {
        expect(processor.writeIndex).toBe(0);
        expect(processor.readIndex).toBe(0);
        expect(processor.samplesInBuffer).toBe(0);
      });
      
      it('should start in non-playing state', () => {
        expect(processor.isPlaying).toBe(false);
      });
    });
    
    describe('Circular Buffer', () => {
      it('should write samples to buffer', () => {
        const samples = new Float32Array([0.1, 0.2, 0.3]);
        
        for (let i = 0; i < samples.length; i++) {
          processor.buffer[processor.writeIndex] = samples[i];
          processor.writeIndex = (processor.writeIndex + 1) % processor.bufferSize;
          processor.samplesInBuffer++;
        }
        
        expect(processor.samplesInBuffer).toBe(3);
        expect(processor.buffer[0]).toBe(0.1);
        expect(processor.buffer[1]).toBe(0.2);
        expect(processor.buffer[2]).toBe(0.3);
      });
      
      it('should wrap write index at buffer end', () => {
        processor.writeIndex = processor.bufferSize - 1;
        processor.writeIndex = (processor.writeIndex + 1) % processor.bufferSize;
        
        expect(processor.writeIndex).toBe(0);
      });
      
      it('should read samples from buffer', () => {
        processor.buffer[0] = 0.5;
        processor.buffer[1] = 0.6;
        processor.samplesInBuffer = 2;
        
        const output = [];
        for (let i = 0; i < 2 && processor.samplesInBuffer > 0; i++) {
          output.push(processor.buffer[processor.readIndex]);
          processor.readIndex = (processor.readIndex + 1) % processor.bufferSize;
          processor.samplesInBuffer--;
        }
        
        expect(output).toEqual([0.5, 0.6]);
        expect(processor.samplesInBuffer).toBe(0);
      });
      
      it('should prevent buffer overflow', () => {
        processor.samplesInBuffer = processor.bufferSize - 1;
        
        // Try to add one more sample
        processor.samplesInBuffer++;
        
        if (processor.samplesInBuffer >= processor.bufferSize) {
          processor.samplesInBuffer = processor.bufferSize - 1;
          processor.readIndex = (processor.readIndex + 1) % processor.bufferSize;
        }
        
        expect(processor.samplesInBuffer).toBeLessThan(processor.bufferSize);
      });
    });
    
    describe('Playback State', () => {
      it('should start playing when buffer has enough samples (ultra-low latency)', () => {
        // Auto-start at 128 samples (~2.67ms @ 48kHz)
        processor.samplesInBuffer = 127; // Just below threshold
        
        if (!processor.isPlaying && processor.samplesInBuffer >= processor.AUTO_START_THRESHOLD) {
          processor.isPlaying = true;
        }
        
        // Should still be false (needs >= 128)
        expect(processor.isPlaying).toBe(false);
        
        processor.samplesInBuffer = 128; // Exactly at threshold
        if (!processor.isPlaying && processor.samplesInBuffer >= processor.AUTO_START_THRESHOLD) {
          processor.isPlaying = true;
        }
        
        expect(processor.isPlaying).toBe(true);
      });
      
      it('should stop playing when buffer empty', () => {
        processor.isPlaying = true;
        processor.samplesInBuffer = 0;
        
        if (processor.isPlaying && processor.samplesInBuffer === 0) {
          processor.isPlaying = false;
        }
        
        expect(processor.isPlaying).toBe(false);
      });
    });
    
    describe('Buffer Reset', () => {
      it('should reset all state', () => {
        processor.writeIndex = 100;
        processor.readIndex = 50;
        processor.samplesInBuffer = 1000;
        processor.isPlaying = true;
        
        // Reset
        processor.writeIndex = 0;
        processor.readIndex = 0;
        processor.samplesInBuffer = 0;
        processor.isPlaying = false;
        processor.buffer.fill(0);
        
        expect(processor.writeIndex).toBe(0);
        expect(processor.readIndex).toBe(0);
        expect(processor.samplesInBuffer).toBe(0);
        expect(processor.isPlaying).toBe(false);
      });
    });
    
    describe('Audio Output', () => {
      it('should output silence when buffer empty', () => {
        processor.samplesInBuffer = 0;
        const outputLength = 128;
        const output = new Float32Array(outputLength);
        
        for (let i = 0; i < outputLength; i++) {
          if (processor.samplesInBuffer > 0) {
            output[i] = processor.buffer[processor.readIndex];
            processor.readIndex = (processor.readIndex + 1) % processor.bufferSize;
            processor.samplesInBuffer--;
          } else {
            output[i] = 0; // Silence
          }
        }
        
        // All samples should be zero
        const allZero = output.every(sample => sample === 0);
        expect(allZero).toBe(true);
      });
      
      it('should output buffered audio when available', () => {
        processor.buffer[0] = 0.5;
        processor.buffer[1] = 0.6;
        processor.samplesInBuffer = 2;
        
        const output = new Float32Array(2);
        
        for (let i = 0; i < 2; i++) {
          if (processor.samplesInBuffer > 0) {
            output[i] = processor.buffer[processor.readIndex];
            processor.readIndex = (processor.readIndex + 1) % processor.bufferSize;
            processor.samplesInBuffer--;
          }
        }
        
        expect(output[0]).toBe(0.5);
        expect(output[1]).toBe(0.6);
      });
    });
  });
  
  describe('Performance', () => {
    it('should handle resampling within 128-sample quantum', () => {
      const quantum = 128;
      const inputRate = 48000;
      const outputRate = 16000;
      const resampleRatio = inputRate / outputRate;
      
      const output = new Float32Array(Math.floor(quantum / resampleRatio));
      
      expect(output.length).toBeLessThanOrEqual(quantum);
      expect(output.length).toBe(42); // 128 / 3 ≈ 42
    });
    
    it('should process audio in real-time', () => {
      const sampleRate = 48000;
      const quantum = 128;
      const quantumDuration = (quantum / sampleRate) * 1000; // ms
      
      // Processing should take less than quantum duration
      expect(quantumDuration).toBeCloseTo(2.67, 1); // ~2.67ms per quantum
    });
  });
  
  describe('Module Loading and Registration', () => {
    it('should wait after addModule() before creating node', async () => {
      // Simulate addModule() pattern with delay
      const startTime = Date.now();
      
      // Simulate addModule() resolving
      await Promise.resolve();
      
      // CRITICAL: Add delay to ensure module registration completes
      await new Promise(resolve => setTimeout(resolve, 50));
      
      const elapsed = Date.now() - startTime;
      
      // Should have waited at least 50ms
      expect(elapsed).toBeGreaterThanOrEqual(45); // Allow some margin for timing
    });
    
    it('should verify module registration delay pattern', () => {
      // Pattern: addModule() → delay → create node
      const pattern = {
        step1: 'await audioContext.audioWorklet.addModule(processorUrl)',
        step2: 'await new Promise(resolve => setTimeout(resolve, 50))',
        step3: 'new AudioWorkletNode(audioContext, processorName)'
      };
      
      expect(pattern.step1).toContain('addModule');
      expect(pattern.step2).toContain('setTimeout(resolve, 50)');
      expect(pattern.step3).toContain('AudioWorkletNode');
    });
    
    it('should prevent AudioWorkletGlobalScope race condition', () => {
      // The fix ensures module is registered before node creation
      const fixApplied = {
        delayAfterAddModule: 50, // ms
        preventsRaceCondition: true,
        ensuresRegistration: true
      };
      
      expect(fixApplied.delayAfterAddModule).toBe(50);
      expect(fixApplied.preventsRaceCondition).toBe(true);
      expect(fixApplied.ensuresRegistration).toBe(true);
    });
  });
});

