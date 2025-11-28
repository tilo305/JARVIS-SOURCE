/**
 * Voice Bridge Service - Real-time Voice AI Orchestration
 * Connects Cartesia STT/TTS with Ollama AI for live conversation
 * 
 * Real-time Features:
 * - Event-driven architecture
 * - Streaming transcript handling
 * - Live AI response generation
 * - Real-time TTS audio streaming
 * - Conversation flow management
 * - Interruption handling
 */

import { EventEmitter } from 'events';
import log from '../../utils/logger.js';
import { ConversationalDesignService } from './conversational-design-service.js';

export class VoiceBridgeService extends EventEmitter {
  constructor(cartesiaClient, ollamaService, googleHomeService = null, systemControlService = null) {
    super();
    this.cartesiaClient = cartesiaClient;
    this.ollamaService = ollamaService;
    this.googleHomeService = googleHomeService;
    this.systemControlService = systemControlService;
    this.memoryService = null; // Will be injected if available
    
    // Initialize conversational design service
    // CRITICAL: Fully non-intrusive - system prompt handles all response design
    // This service only provides error handling and analytics tracking
    this.designService = new ConversationalDesignService({
      enabled: true, // Enable for error handling and tracking only
      intrusiveMode: false, // Never modify responses
      applyToStreaming: false, // Never modify streaming sentences
      addMarkersByDefault: false, // System prompt handles markers
      processResponses: false // CRITICAL: Never process normal responses - system prompt handles everything
    });
    
    // State
    this.isListening = false;
    this.isProcessing = false;
    this.isInitialized = false; // Track initialization state
    this.conversationHistory = [];
    this.currentResponseSentences = []; // Track sentences sent to TTS
    
    // Configuration
    this.inactivityTimeout = 30000; // 30 seconds
    this.inactivityTimer = null;
    this.turnEagernessDelay = 500; // ms delay before responding (ElevenLabs-inspired)
    
    // Error tracking for design service
    this.sttErrorAttempts = 0;
    this.lastTranscript = null;
  }

  /**
   * Inject memory service for RAG support
   * @param {IntegratedMemoryService} memoryService - The memory service instance
   */
  injectMemoryService(memoryService) {
    this.memoryService = memoryService;
    log.info('[VoiceBridge] Memory service injected - RAG support enabled');
  }

  /**
   * Initialize service with event listeners
   */
  async initialize() {
    if (!this.cartesiaClient) {
      throw new Error('Cartesia client is required');
    }
    
    if (!this.ollamaService) {
      throw new Error('Ollama service is required');
    }

    // Setup real-time event listeners
    this.setupEventListeners();
    
    // Setup conversational design service event listeners
    this.setupDesignServiceListeners();
    
    // Mark as initialized BEFORE emitting ready event
    this.isInitialized = true;
    
    log.info('[VoiceBridge] Service initialized with real-time event-driven architecture and conversational design');
    this.emit('ready');
    
    return true;
  }

  /**
   * Setup real-time event listeners for STT and TTS
   */
  setupEventListeners() {
    // Real-time STT interim transcripts (streaming)
    this.cartesiaClient.on('transcript-interim', (data) => {
      this.emit('voice:stt:interim', {
        text: data.text,
        isFinal: false,
        timestamp: Date.now()
      });
      
      // Reset inactivity timer on any speech activity
      this.resetInactivityTimer();
    });

    // Real-time STT final transcript
    this.cartesiaClient.on('transcript-final', async (data) => {
      const transcript = data.text || data.transcript || '';
      
      if (!transcript.trim()) {
        // Error Type 1: No speech detected
        // CRITICAL: Only handle errors, don't interfere with normal flow
        this.sttErrorAttempts++;
        const errorResponse = this.designService.handleError('no_speech_detected', {
          attempts: this.sttErrorAttempts
        });
        
        if (this.sttErrorAttempts <= 2) {
          // Speak error response (this is appropriate - error handling)
          try {
            await this.cartesiaClient.speak(errorResponse);
          } catch (error) {
            log.error('[VoiceBridge] Error speaking error message:', {
              message: error?.message || error?.toString() || 'Unknown speak error',
              stack: error?.stack,
              errorResponse: errorResponse?.substring(0, 100),
              error: error
            });
          }
        }
        return;
      }
      
      // Reset error attempts on successful transcript
      this.sttErrorAttempts = 0;
      this.lastTranscript = transcript;
      
      log.info(`[VoiceBridge] Final transcript received: "${transcript}"`);
      
      this.emit('voice:stt:complete', {
        transcript: transcript,
        timestamp: Date.now()
      });
      
      // Manage turn-taking: user is speaking (tracking only, non-blocking)
      this.designService.manageTurnTaking('user', 'start');
      
      // Process transcript (normal flow - let Ollama/system prompt handle response)
      await this.handleTranscript(transcript);
    });

    // Real-time TTS audio chunks (streaming)
    // CRITICAL FIX: Convert Float32Array to ArrayBuffer to preserve 32-bit float precision
    // Electron IPC serializes Float32Array → Array (precision loss), but ArrayBuffer is preserved
    this.cartesiaClient.on('audio-chunk', (data) => {
      // CRITICAL FIX: Use pre-created samplesBuffer if available (from Cartesia service)
      // This ensures proper alignment and prevents any buffer sharing issues
      let arrayBuffer;
      
      if (data.samplesBuffer instanceof ArrayBuffer) {
        // Use the pre-created, properly aligned ArrayBuffer from Cartesia service
        // Create independent copy to prevent any sharing issues
        arrayBuffer = new ArrayBuffer(data.samplesBuffer.byteLength);
        const sourceView = new Uint8Array(data.samplesBuffer);
        const destView = new Uint8Array(arrayBuffer);
        destView.set(sourceView);
      } else {
        // Fallback: Create from Float32Array (shouldn't happen with latest code)
        const samples = data.samples; // Float32Array from Cartesia
        arrayBuffer = new ArrayBuffer(samples.byteLength);
        const sourceView = new Uint8Array(samples.buffer, samples.byteOffset, samples.byteLength);
        const destView = new Uint8Array(arrayBuffer);
        destView.set(sourceView);
      }
      
      this.emit('voice:tts:audio', {
        audioBuffer: arrayBuffer, // High-precision path (ArrayBuffer) - independent copy
        audio: data.samples, // Fallback for compatibility (may lose precision in IPC)
        format: data.format || 'pcm_f32le',
        sampleRate: data.sampleRate || 48000,
        timestamp: Date.now()
      });
    });

    // TTS generation started
    this.cartesiaClient.on('tts-generating', (data) => {
      this.emit('voice:ai:speaking', {
        text: data.text || '',
        contextId: data.contextId,
        timestamp: Date.now()
      });
    });

    // TTS generation complete (when speech is done)
    this.cartesiaClient.on('tts-done', (data) => {
      this.emit('voice:ai:done', {
        contextId: data.contextId,
        timestamp: Date.now()
      });
      
      this.isProcessing = false;
    });

    // Connection status events
    this.cartesiaClient.on('stt-connected', () => {
      log.info('[VoiceBridge] STT connected');
      this.emit('lifecycle', { state: 'stt-connected' });
    });

    this.cartesiaClient.on('stt-disconnected', () => {
      log.info('[VoiceBridge] STT disconnected');
      this.emit('lifecycle', { state: 'stt-disconnected' });
    });

    this.cartesiaClient.on('tts-connected', () => {
      log.info('[VoiceBridge] TTS connected');
      this.emit('lifecycle', { state: 'tts-connected' });
    });

    this.cartesiaClient.on('tts-disconnected', () => {
      log.info('[VoiceBridge] TTS disconnected');
      this.emit('lifecycle', { state: 'tts-disconnected' });
    });

    // Error handling
    this.cartesiaClient.on('stt-error', (error) => {
      log.error('[VoiceBridge] STT error:', {
        message: error?.message || error?.toString() || 'Unknown STT error',
        stack: error?.stack,
        error: error
      });
      this.emit('voice:error', { 
        source: 'stt', 
        error: error?.message || error?.toString() || 'Unknown STT error',
        details: error
      });
    });

    this.cartesiaClient.on('tts-error', (error) => {
      log.error('[VoiceBridge] TTS error:', {
        message: error?.message || error?.toString() || 'Unknown TTS error',
        stack: error?.stack,
        error: error
      });
      this.emit('voice:error', { 
        source: 'tts', 
        error: error?.message || error?.toString() || 'Unknown TTS error',
        details: error
      });
    });

    // REAL-TIME: Forward all Ollama events for live streaming
    if (this.ollamaService && typeof this.ollamaService.on === 'function') {
      // TTFB (Time To First Byte) - real-time first token arrival
      this.ollamaService.on('ttfb', (data) => {
        this.emit('voice-bridge:ollama-ttfb', {
          ttfb: data.ttfb,
          timestamp: data.timestamp || Date.now()
        });
      });

      // Token events - real-time token streaming (each token as it arrives)
      this.ollamaService.on('token', (data) => {
        this.emit('voice-bridge:ollama-token', {
          token: data.content,
          fullResponse: data.fullResponse,
          done: data.done || false,
          tokenCount: data.tokenCount,
          timestamp: Date.now()
        });
      });

      // Sentence events - real-time sentence completion (for TTS)
      this.ollamaService.on('sentence', async (data) => {
        const sentence = data.content || data.sentence || '';
        
        if (sentence && sentence.trim()) {
          // CRITICAL: System prompt handles all sentence design
          // Pass through completely unchanged - no processing at all
          const processedSentence = this.designService.processResponse(
            sentence,
            this.lastTranscript || '',
            {
              isStreaming: true // This ensures no processing - returns as-is
            }
          );
          
          // Track that we've sent this sentence to TTS
          this.currentResponseSentences.push(processedSentence);
          
          // Emit sentence for frontend display
          this.emit('voice-bridge:ollama-sentence', {
            sentence: processedSentence,
            done: data.done || false,
            timestamp: Date.now()
          });
          
          // Send complete sentences to TTS immediately (real-time streaming)
          // Only send if we're actively processing a transcript
          if (this.isProcessing) {
            // Manage turn-taking: assistant is speaking (only track, don't interfere)
            if (this.currentResponseSentences.length === 1) {
              this.designService.manageTurnTaking('assistant', 'start');
            }
            
            log.info(`[VoiceBridge] Sending sentence to TTS: "${processedSentence}"`);
            
            // Emit speaking event for frontend
            this.emit('voice:ai:speaking', {
              text: processedSentence,
              isStreaming: true,
              timestamp: Date.now()
            });
            
            // Send to Cartesia TTS for real-time speech generation
            // CRITICAL: Send sentence as-is to maintain bidirectional flow
            try {
              await this.cartesiaClient.speak(processedSentence);
            } catch (error) {
              log.error('[VoiceBridge] Error speaking sentence:', {
                message: error?.message || error?.toString() || 'Unknown error',
                stack: error?.stack,
                sentence: processedSentence?.substring(0, 100),
                error: error
              });
            }
          }
        }
      });

      // Complete events - real-time stream completion
      this.ollamaService.on('complete', (data) => {
        // Manage turn-taking: assistant finished speaking
        this.designService.manageTurnTaking('assistant', 'end');
        
        this.emit('voice-bridge:ollama-complete', {
          fullResponse: data.fullResponse,
          metrics: data.metrics,
          timestamp: Date.now()
        });
      });

      // Response events - full response (backward compatibility)
      this.ollamaService.on('response', (data) => {
        this.emit('voice:ai:response', {
          response: data.aiResponse || data.response || '',
          latency: data.latency,
          timestamp: data.timestamp || Date.now()
        });
        // Also emit as voice-bridge event
        this.emit('voice-bridge:ollama-response', {
          response: data.aiResponse || data.response || '',
          latency: data.latency,
          timestamp: data.timestamp || Date.now()
        });
      });

      // Response chunk events (backward compatibility)
      this.ollamaService.on('response-chunk', (data) => {
        this.emit('voice:ai:speaking', {
          text: data.text || data.chunk || '',
          isStreaming: true,
          timestamp: Date.now()
        });
      });

      // Error events - real-time error reporting
      this.ollamaService.on('error', (error) => {
        this.emit('voice:error', {
          source: 'ollama',
          error: error.error || error.message || error,
          timestamp: error.timestamp || Date.now()
        });
      });

      // Model switched events - real-time model changes
      this.ollamaService.on('model-switched', (data) => {
        this.emit('voice-bridge:ollama-model-switched', {
          from: data.from,
          to: data.to,
          timestamp: data.timestamp || Date.now()
        });
      });
    }
  }

  /**
   * Start listening for voice input
   * CRITICAL: VAD is enabled by default in AudioWorklet and will auto-finalize speech
   */
  async startListening() {
    if (this.isListening) {
      log.warn('[VoiceBridge] Already listening');
      return;
    }

    try {
      await this.cartesiaClient.startListening();
      this.isListening = true;
      
      this.emit('lifecycle', { state: 'listening' });
      this.resetInactivityTimer();
      
      log.info('[VoiceBridge] Started listening for voice input');
      log.info('[VoiceBridge] VAD is active - will auto-finalize speech after 3s silence');
    } catch (error) {
      log.error('[VoiceBridge] Failed to start listening:', error);
      this.emit('voice:error', { source: 'start-listening', error: error.message });
      throw error;
    }
  }

  /**
   * Stop listening for voice input
   */
  async stopListening() {
    if (!this.isListening) {
      return;
    }

    try {
      await this.cartesiaClient.stopListening();
      this.isListening = false;
      
      this.clearInactivityTimer();
      
      this.emit('lifecycle', { state: 'idle' });
      log.info('[VoiceBridge] Stopped listening');
    } catch (error) {
      log.error('[VoiceBridge] Failed to stop listening:', error);
      this.emit('voice:error', { source: 'stop-listening', error: error.message });
      throw error;
    }
  }

  /**
   * Handle transcript in real-time
   */
  async handleTranscript(transcript) {
    if (!transcript || !transcript.trim() || this.isProcessing) {
      return;
    }

    this.isProcessing = true;
    this.currentResponseSentences = []; // Reset sentence tracking
    this.clearInactivityTimer();

    try {
      log.info(`[VoiceBridge] Processing transcript: "${transcript}"`);

      // Emit transcript event
      this.emit('voice:bridge:transcript', { text: transcript });

      // CRITICAL: Check for system control commands FIRST (before AI processing)
      // This ensures system commands are executed immediately without AI interference
      if (this.systemControlService) {
        try {
          // Check if system control service has the required method
          if (typeof this.systemControlService.isSystemCommand !== 'function') {
            log.warn('[VoiceBridge] System Control Service available but isSystemCommand method not found');
          } else {
            // Check if transcript is a system command
            const isSystemCommand = await this.systemControlService.isSystemCommand(transcript);
            
            if (isSystemCommand) {
              log.info(`[VoiceBridge] ✅ Detected system control command: "${transcript}"`);
              
              // Execute the system command
              const result = await this.systemControlService.executeCommand(transcript);
              
              if (result.success) {
                // Generate user-friendly confirmation message
                const confirmation = this._generateSystemControlConfirmation(result);
                log.info(`[VoiceBridge] System command executed successfully: ${confirmation}`);
                
                // Speak confirmation to user
                await this.cartesiaClient.speak(confirmation);
                
                // Emit success event
                this.emit('voice:bridge:command-executed', {
                  type: 'system_control',
                  command: transcript,
                  result,
                  confirmation,
                  timestamp: Date.now()
                });
                
                this.isProcessing = false;
                return; // Exit early - don't process with AI
              } else {
                // Command failed - provide error feedback
                const errorMsg = result.error || 'Command failed';
                log.warn(`[VoiceBridge] System command failed: ${errorMsg}`);
                
                // Speak error message to user
                const errorResponse = result.requiresPermission 
                  ? `I don't have permission to ${transcript.toLowerCase()}`
                  : `Sorry, ${errorMsg}`;
                await this.cartesiaClient.speak(errorResponse);
                
                // Emit error event
                this.emit('voice:bridge:command-error', {
                  type: 'system_control',
                  command: transcript,
                  error: errorMsg,
                  result,
                  requiresPermission: result.requiresPermission || false,
                  timestamp: Date.now()
                });
                
                this.isProcessing = false;
                return; // Exit early - don't process with AI
              }
            } else {
              // Not a system command - log for debugging
              log.debug(`[VoiceBridge] Transcript is not a system command: "${transcript}"`);
            }
          }
        } catch (error) {
          // Log error but continue to AI processing (don't block on system command check failure)
          log.error('[VoiceBridge] Error checking system command:', {
            error: error.message,
            stack: error.stack,
            transcript: transcript.substring(0, 100)
          });
          // Continue to AI processing - don't block user interaction
        }
      } else {
        // System Control Service not available - log for debugging
        log.debug('[VoiceBridge] System Control Service not available - skipping system command check');
      }

      // Check if it's a smart home command (if Google Home service available)
      if (this.googleHomeService && typeof this.googleHomeService.isSmartHomeCommand === 'function') {
        const isSmartHomeCommand = this.googleHomeService.isSmartHomeCommand(transcript);
        
        if (isSmartHomeCommand) {
          log.info('[VoiceBridge] Detected smart home command');
          const result = await this.googleHomeService.executeCommand(transcript);
          
          this.emit('voice:bridge:command-executed', result);
          this.isProcessing = false;
          return;
        }
      }

      // Add to conversation history
      this.conversationHistory.push({ role: 'user', content: transcript });

      // Track full response for history
      let fullResponseText = '';
      let responseComplete = false;
      
      // Setup one-time listener for complete response (for conversation history)
      const completeResponseHandler = async (data) => {
        fullResponseText = data.fullResponse || data.aiResponse || data.response || '';
        responseComplete = true;
        
        // Add to conversation history when complete
        if (fullResponseText.trim()) {
          // Only add if not already added (Ollama service handles history for streaming)
          // But we track it here for VoiceBridge's conversation history
          const lastAssistantMsg = this.conversationHistory.slice(-1)[0];
          if (!lastAssistantMsg || lastAssistantMsg.role !== 'assistant' || lastAssistantMsg.content !== fullResponseText) {
            // Find last user message to pair with assistant response
            const lastUserMsgIndex = this.conversationHistory.findLastIndex(msg => msg.role === 'user');
            if (lastUserMsgIndex >= 0) {
              // Remove any existing assistant response after this user message
              this.conversationHistory = this.conversationHistory.slice(0, lastUserMsgIndex + 1);
            }
            this.conversationHistory.push({ role: 'assistant', content: fullResponseText });
          }
          
          // Store assistant response in memory service if available
          if (this.memoryService && this.memoryService.memory && typeof this.memoryService.memory.addMessage === 'function') {
            try {
              const currentSessionId = this.memoryService.getCurrentSessionId();
              if (currentSessionId) {
                await this.memoryService.memory.addMessage(currentSessionId, 'assistant', fullResponseText, {
                  timestamp: new Date().toISOString(),
                  model: this.ollamaService.currentModel || 'unknown'
                });
                log.info('[VoiceBridge] Assistant response stored in memory service');
              }
            } catch (error) {
              log.warn('[VoiceBridge] Failed to store assistant response in memory service:', error.message);
            }
          }
          
          // Emit complete response event
          this.emit('voice:bridge:ai-response', { text: fullResponseText });
        }
      };
      
      // Listen for complete response
      this.ollamaService.once('complete', completeResponseHandler);
      this.ollamaService.once('response', completeResponseHandler);

      // Use memory service for RAG if available, otherwise use Ollama directly
      // Note: We use Ollama directly for streaming, but memory service stores messages for RAG
      let aiResponse;
      
      // If memory service is available, store the user message and get RAG context
      if (this.memoryService && this.memoryService.memory && typeof this.memoryService.memory.addMessage === 'function') {
        try {
          // Ensure session exists
          const sessionId = this.memoryService.getCurrentSessionId();
          if (!sessionId && this.memoryService.autoCreateSession) {
            await this.memoryService.initializeSession('Voice Conversation', 'voice');
          }
          
          // Store user message in memory service
          const currentSessionId = this.memoryService.getCurrentSessionId();
          if (currentSessionId) {
            await this.memoryService.memory.addMessage(currentSessionId, 'user', transcript, {
              timestamp: new Date().toISOString()
            });
            log.info('[VoiceBridge] User message stored in memory service');
          }
        } catch (error) {
          log.warn('[VoiceBridge] Failed to store message in memory service:', error.message);
        }
      }
      
      // Process with Ollama AI (real-time streaming enabled)
      // Ollama service emits 'token' and 'sentence' events which are handled by setupEventListeners
      // If memory service is available, it will be used for storing the conversation
      aiResponse = await this.ollamaService.chat(transcript, {
        history: this.conversationHistory.slice(-10), // Last 10 messages for context
        stream: true // Enable streaming for real-time responses
      });
      
      // Store assistant response in memory service when complete (handled in completeResponseHandler)

      // Handle streaming response (async generator)
      if (aiResponse && typeof aiResponse[Symbol.asyncIterator] === 'function') {
        log.info('[VoiceBridge] Processing streaming response from Ollama');
        
        // Process streaming chunks and accumulate full response
        for await (const chunk of aiResponse) {
          const content = chunk.content || chunk.message || chunk.text || '';
          if (content) {
            fullResponseText += content;
          }
          
          // Check if done
          if (chunk.done || chunk.complete) {
            break;
          }
        }
      } else {
        // Non-streaming response (fallback)
        fullResponseText = aiResponse.response || aiResponse.text || aiResponse.message || aiResponse || '';
        
        if (!fullResponseText.trim()) {
          log.warn('[VoiceBridge] Empty AI response received');
          this.isProcessing = false;
          // Remove listeners
          this.ollamaService.removeListener('complete', completeResponseHandler);
          this.ollamaService.removeListener('response', completeResponseHandler);
          return;
        }

        // CRITICAL: System prompt handles all response design
        // Pass through completely unchanged - no processing
        const processedResponse = this.designService.processResponse(
          fullResponseText,
          transcript,
          {
            confidence: 1.0,
            isStreaming: false
            // No other options - service returns response as-is
          }
        );

        // Manage turn-taking: assistant is speaking (tracking only)
        this.designService.manageTurnTaking('assistant', 'start');

        // Emit AI response event
        this.emit('voice:ai:speaking', {
          text: processedResponse,
          isStreaming: false,
          timestamp: Date.now()
        });

        // Turn eagerness delay (ElevenLabs-inspired - slight delay before speaking)
        await new Promise(resolve => setTimeout(resolve, this.turnEagernessDelay));

        // Speak processed response using TTS
        await this.cartesiaClient.speak(processedResponse);
        
        // Manage turn-taking: assistant finished speaking
        this.designService.manageTurnTaking('assistant', 'end');
        
        // Track that we sent this response
        this.currentResponseSentences.push(fullResponseText);
        
        // Add to conversation history
        this.conversationHistory.push({ role: 'assistant', content: fullResponseText });
        this.emit('voice:bridge:ai-response', { text: fullResponseText });
      }

      // Wait a bit for streaming events to complete
      if (aiResponse && typeof aiResponse[Symbol.asyncIterator] === 'function') {
        // Wait up to 5 seconds for complete event
        let waitCount = 0;
        while (!responseComplete && waitCount < 50) {
          await new Promise(resolve => setTimeout(resolve, 100));
          waitCount++;
        }
        
        // If no sentences were sent via events, send full response as fallback
        if (this.currentResponseSentences.length === 0 && fullResponseText.trim()) {
          log.info('[VoiceBridge] No sentences sent via events, sending full response as fallback');
          
          // CRITICAL: System prompt handles all response design
          // Pass through completely unchanged - no processing
          const processedResponse = this.designService.processResponse(
            fullResponseText,
            transcript,
            {
              confidence: 1.0,
              isStreaming: false
              // No other options - service returns response as-is
            }
          );
          
          // Manage turn-taking: assistant is speaking (tracking only)
          this.designService.manageTurnTaking('assistant', 'start');
          
          this.emit('voice:ai:speaking', {
            text: processedResponse,
            isStreaming: false,
            timestamp: Date.now()
          });
          await this.cartesiaClient.speak(processedResponse);
          this.currentResponseSentences.push(processedResponse);
          
          // Manage turn-taking: assistant finished speaking
          this.designService.manageTurnTaking('assistant', 'end');
        }
      }

      // Cleanup listeners
      this.ollamaService.removeListener('complete', completeResponseHandler);
      this.ollamaService.removeListener('response', completeResponseHandler);

      log.info('[VoiceBridge] Response sent to TTS for generation');

    } catch (error) {
      log.error('[VoiceBridge] Processing failed:', {
        message: error?.message || error?.toString() || 'Unknown processing error',
        stack: error?.stack,
        transcript: transcript?.substring(0, 100),
        error: error
      });
      
      // Handle error through conversational design service
      // CRITICAL: Error handling is appropriate - system prompt doesn't cover this
      let errorType = 'incorrect_recognition';
      if (error.message.includes('timeout') || error.message.includes('network')) {
        errorType = 'speech_not_recognized';
      }
      
      const errorResponse = this.designService.handleError(errorType, {
        attempts: this.sttErrorAttempts + 1,
        recognizedText: transcript,
        error: error.message
      });
      
      // Process error response (this is the only time we process responses)
      const processedErrorResponse = this.designService.processResponse(
        errorResponse,
        transcript || '',
        {
          isError: true // Mark as error so it gets processed
        }
      );
      
      // Speak error response
      try {
        await this.cartesiaClient.speak(processedErrorResponse);
      } catch (speakError) {
        log.error('[VoiceBridge] Error speaking error message:', {
          message: speakError?.message || speakError?.toString() || 'Unknown speak error',
          stack: speakError?.stack,
          errorResponse: processedErrorResponse?.substring(0, 100),
          error: speakError
        });
      }
      
      this.emit('voice:error', { 
        source: 'handle-transcript', 
        error: error.message || error,
        transcript: transcript,
        errorResponse: processedErrorResponse
      });
    } finally {
      this.isProcessing = false;
      // Manage turn-taking: user turn ended (tracking only, non-blocking)
      this.designService.manageTurnTaking('user', 'end');
    }
  }

  /**
   * Process text message (for text input)
   */
  async processTextMessage(text) {
    if (!text || !text.trim()) {
      return;
    }

    await this.handleTranscript(text);
  }

  /**
   * Interrupt ongoing speech
   */
  async interrupt() {
    try {
      log.info('[VoiceBridge] Interrupting speech');
      
      await this.cartesiaClient.cancelSpeech();
      
      this.isProcessing = false;
      this.clearInactivityTimer();
      
      this.emit('voice:bridge:interrupted');
      log.info('[VoiceBridge] Speech interrupted');
    } catch (error) {
      log.error('[VoiceBridge] Failed to interrupt:', error);
      this.emit('voice:error', { source: 'interrupt', error: error.message });
      throw error;
    }
  }

  /**
   * Reset inactivity timer
   */
  resetInactivityTimer() {
    this.clearInactivityTimer();
    
    if (this.inactivityTimeout > 0) {
      this.inactivityTimer = setTimeout(() => {
        log.info('[VoiceBridge] Inactivity timeout - stopping listening');
        this.stopListening();
        this.emit('lifecycle', { state: 'idle', reason: 'inactivity-timeout' });
      }, this.inactivityTimeout);
    }
  }

  /**
   * Clear inactivity timer
   */
  clearInactivityTimer() {
    if (this.inactivityTimer) {
      clearTimeout(this.inactivityTimer);
      this.inactivityTimer = null;
    }
  }

  /**
   * Generate and speak wake word greeting
   * Uses system prompt with 15 dynamic opening responses
   */
  async generateAndSpeakWakeWordGreeting() {
    if (!this.ollamaService) {
      return { success: false, error: 'Ollama service not initialized' };
    }

    try {
      log.info('[VoiceBridge] Generating wake word greeting with dynamic responses');
      
      // Use the system prompt's wake word greeting protocol
      // This triggers the 15 dynamic opening responses defined in the system prompt
      const wakeWordPrompt = '[WAKE WORD ACTIVATED - GREET AND ACKNOWLEDGE]';
      
      const greeting = await this.ollamaService.chat(
        wakeWordPrompt,
        { 
          maxTokens: 50,
          temperature: 0.3, // Lower temperature for consistent, natural greetings
          isFirstTurn: true // Signal this is a greeting turn
        }
      );

      let greetingText = greeting.response || greeting.text || greeting.message || 'At your service, sir.';
      
      // Validate greeting length (max 10 words per system prompt)
      const wordCount = greetingText.trim().split(/\s+/).length;
      if (wordCount > 10) {
        log.warn(`[VoiceBridge] Greeting exceeds 10 words (${wordCount}), truncating...`);
        const words = greetingText.trim().split(/\s+/).slice(0, 10);
        greetingText = words.join(' ') + '.';
      }
      
      if (this.cartesiaClient) {
        await this.cartesiaClient.speak(greetingText);
        log.info(`[VoiceBridge] Spoke wake word greeting: "${greetingText}"`);
      }
      
      return { success: true, greeting: greetingText };
    } catch (error) {
      log.error('[VoiceBridge] Failed to generate wake word greeting:', error);
      // Don't throw - greeting failure shouldn't block wake word activation
      return { success: false, error: error.message };
    }
  }

  /**
   * Setup conversational design service event listeners
   */
  setupDesignServiceListeners() {
    // Forward design service events
    this.designService.on('design:response-processed', (data) => {
      this.emit('voice:design:response-processed', data);
    });

    this.designService.on('design:error', (data) => {
      this.emit('voice:design:error', data);
    });

    this.designService.on('design:turn-started', (data) => {
      this.emit('voice:design:turn-started', data);
    });

    this.designService.on('design:turn-ended', (data) => {
      this.emit('voice:design:turn-ended', data);
    });

    this.designService.on('design:warning', (data) => {
      log.warn('[VoiceBridge] Design service warning:', data);
      this.emit('voice:design:warning', data);
    });
  }

  /**
   * Generate confirmation message for system control commands
   */
  _generateSystemControlConfirmation(result) {
    if (!result || !result.result) {
      return 'Command executed';
    }

    const route = result.route;
    const actionResult = result.result;

    // Generate user-friendly confirmation based on action type
    if (route) {
      switch (route.action) {
        case 'launch':
          return `Opened ${route.parameters?.name || 'application'}`;
        case 'getCPU':
          return `CPU usage is ${actionResult.cpu?.usagePercent || 'unknown'}`;
        case 'getMemory':
          return `Memory usage is ${actionResult.memory?.usagePercent || 'unknown'}`;
        case 'list':
          if (route.tool === 'process') {
            return `Found ${actionResult.processes?.length || 0} running processes`;
          } else if (route.tool === 'window') {
            return `Found ${actionResult.windows?.length || 0} open windows`;
          }
          return 'List retrieved';
        case 'screenshot':
          return 'Screenshot captured';
        case 'focus':
          return `Focused ${route.parameters?.name || 'window'}`;
        case 'close':
          return `Closed ${route.parameters?.name || 'window'}`;
        default:
          return actionResult.message || 'Command executed successfully';
      }
    }

    return actionResult.message || 'Command executed';
  }

  /**
   * Inject System Control Service (can be called after initialization)
   * @param {SystemControlService} systemControlService - The system control service instance
   */
  injectSystemControlService(systemControlService) {
    if (!systemControlService) {
      log.warn('[VoiceBridge] Attempted to inject null/undefined System Control Service');
      return;
    }
    
    // Verify the service has the required methods
    if (typeof systemControlService.isSystemCommand !== 'function') {
      log.warn('[VoiceBridge] System Control Service missing isSystemCommand method');
    }
    
    if (typeof systemControlService.executeCommand !== 'function') {
      log.warn('[VoiceBridge] System Control Service missing executeCommand method');
    }
    
    this.systemControlService = systemControlService;
    log.info('[VoiceBridge] ✅ System Control Service injected - system command checking enabled');
    
    // Emit event for frontend
    this.emit('voice:bridge:system-control-enabled', {
      timestamp: Date.now()
    });
  }

  /**
   * Get conversational design state (for debugging)
   */
  getDesignState() {
    return this.designService.getState();
  }

  /**
   * Reset conversational design state
   */
  resetDesignState() {
    this.designService.reset();
  }

  /**
   * Cleanup and destroy service
   */
  async destroy() {
    log.info('[VoiceBridge] Destroying service');
    
    // Remove all event listeners
    this.removeAllListeners();
    
    // Stop listening if active
    if (this.isListening) {
      await this.stopListening();
    }
    
    // Clear timers
    this.clearInactivityTimer();
    
    // Reset state
    this.isListening = false;
    this.isProcessing = false;
    this.conversationHistory = [];
    
    // Reset design service
    this.designService.reset();
    
    log.info('[VoiceBridge] Service destroyed');
  }
}




