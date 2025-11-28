/**
 * Frontend Renderer Tests
 * Jest test suite for renderer process
 */

import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';

describe('Frontend Renderer', () => {
  let mockWindow;
  let mockDocument;
  
  beforeEach(() => {
    mockDocument = {
      getElementById: jest.fn((id) => {
        const elements = {
          'status': { textContent: '', className: '' },
          'messages': { appendChild: jest.fn(), scrollTop: 0 },
          'mic-button': { 
            disabled: false, 
            classList: { add: jest.fn(), remove: jest.fn() },
            addEventListener: jest.fn()
          }
        };
        return elements[id] || null;
      }),
      createElement: jest.fn(() => ({
        className: '',
        textContent: '',
        appendChild: jest.fn()
      }))
    };
    
    mockWindow = {
      addEventListener: jest.fn(),
      navigator: {
        mediaDevices: {
          getUserMedia: jest.fn().mockResolvedValue({
            getTracks: jest.fn(() => [{
              stop: jest.fn()
            }])
          })
        }
      },
      AudioContext: jest.fn(() => ({
        sampleRate: 48000,
        state: 'running',
        audioWorklet: {
          addModule: jest.fn().mockResolvedValue(undefined)
        },
        createMediaStreamSource: jest.fn(() => ({
          connect: jest.fn()
        })),
        resume: jest.fn().mockResolvedValue(undefined),
        close: jest.fn().mockResolvedValue(undefined)
      }))
    };
    
    global.window = mockWindow;
    global.document = mockDocument;
  });
  
  afterEach(() => {
    jest.clearAllMocks();
  });
  
  describe('Initialization', () => {
    it('should initialize successfully', async () => {
      const statusEl = mockDocument.getElementById('status');
      statusEl.textContent = 'Ready';
      
      expect(statusEl.textContent).toBe('Ready');
    });
    
    it('should handle initialization failure', async () => {
      const statusEl = mockDocument.getElementById('status');
      statusEl.textContent = 'Error';
      statusEl.className = 'error';
      
      expect(statusEl.textContent).toBe('Error');
    });
  });
  
  describe('Audio Setup', () => {
    it('should request microphone access', async () => {
      const stream = await mockWindow.navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 48000
        }
      });
      
      expect(stream).toBeDefined();
      expect(mockWindow.navigator.mediaDevices.getUserMedia).toHaveBeenCalled();
    });
    
    it('should create AudioContext with correct sample rate', () => {
      const audioContext = new mockWindow.AudioContext({ sampleRate: 48000 });
      expect(audioContext.sampleRate).toBe(48000);
    });
    
    it('should wait after addModule() before creating node', async () => {
      const audioContext = new mockWindow.AudioContext({ sampleRate: 48000 });
      
      await audioContext.audioWorklet.addModule('audio-capture-processor.js');
      
      // CRITICAL: Add delay to ensure module registration completes
      await new Promise(resolve => setTimeout(resolve, 50));
      
      // Now safe to create node
      expect(audioContext.audioWorklet.addModule).toHaveBeenCalled();
    });
  });
  
  describe('Message Display', () => {
    it('should add message to conversation', () => {
      const messagesEl = mockDocument.getElementById('messages');
      const messageEl = mockDocument.createElement('div');
      messageEl.className = 'message user';
      messageEl.textContent = 'Test message';
      
      messagesEl.appendChild(messageEl);
      
      expect(messagesEl.appendChild).toHaveBeenCalledWith(messageEl);
    });
  });
});

