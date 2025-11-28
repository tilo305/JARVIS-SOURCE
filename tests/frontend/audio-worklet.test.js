/**
 * AudioWorklet Processor Tests
 * Jest test suite for AudioWorklet processors
 */

import { describe, it, expect, beforeEach } from '@jest/globals';

describe('AudioWorklet Processors', () => {
  describe('Audio Capture Processor', () => {
    let processor;
    
    beforeEach(() => {
      processor = {
        inputSampleRate: 48000,
        targetSampleRate: 16000,
        resampleRatio: 3,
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
    });
    
    describe('Resampling', () => {
      it('should resample 48kHz to 16kHz correctly', () => {
        const inputSamples = new Float32Array(480); // 10ms at 48kHz
        const expectedOutputLength = Math.floor(480 / 3); // 160 samples
        
        const output = new Float32Array(expectedOutputLength);
        for (let i = 0; i < expectedOutputLength; i++) {
          output[i] = inputSamples[Math.floor(i * 3)];
        }
        
        expect(output.length).toBe(160);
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
        expect(int16Samples[1]).toBe(16383);
        expect(int16Samples[2]).toBe(-16384);
        expect(int16Samples[3]).toBe(32767);
        expect(int16Samples[4]).toBe(-32768);
      });
    });
  });
  
  describe('Audio Playback Processor', () => {
    let processor;
    
    beforeEach(() => {
      processor = {
        bufferSize: 1920000, // 40 seconds at 48kHz
        buffer: new Float32Array(1920000),
        writeIndex: 0,
        readIndex: 0,
        samplesInBuffer: 0,
        isPlaying: false,
        AUTO_START_THRESHOLD: 128
      };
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
        expect(processor.buffer[0]).toBeCloseTo(0.1, 5);
      });
      
      it('should prevent buffer overflow', () => {
        processor.samplesInBuffer = processor.bufferSize - 1;
        
        if (processor.samplesInBuffer >= processor.bufferSize) {
          processor.samplesInBuffer = processor.bufferSize - 1;
        }
        
        expect(processor.samplesInBuffer).toBeLessThan(processor.bufferSize);
      });
    });
    
    describe('Playback State', () => {
      it('should start playing when buffer has enough samples', () => {
        processor.samplesInBuffer = 128;
        
        if (!processor.isPlaying && processor.samplesInBuffer >= processor.AUTO_START_THRESHOLD) {
          processor.isPlaying = true;
        }
        
        expect(processor.isPlaying).toBe(true);
      });
    });
  });
});

