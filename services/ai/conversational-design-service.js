/**
 * Conversational Design Service
 * Implements design principles from "Building User Interfaces: Design Principles for Voice User Interfaces"
 * 
 * Based on:
 * - Gricean Maxims (quality, quantity, relevance, manner)
 * - Conversational Markers (timelines, acknowledgements, positive feedback)
 * - Confirmations (explicit vs implicit)
 * - Error Handling (4 types of errors)
 * - Turn-Taking management
 * - 17 Usability Heuristics for Conversational Interfaces
 */

import { EventEmitter } from 'events';
import log from '../../utils/logger.js';

export class ConversationalDesignService extends EventEmitter {
  constructor(config = {}) {
    super();
    
    // Configuration - defaults to fully non-intrusive mode
    // CRITICAL: System prompt already handles all conversational design principles
    this.config = {
      enabled: config.enabled !== false, // Enabled for error handling and tracking
      intrusiveMode: config.intrusiveMode === true, // False by default - never modify responses
      applyToStreaming: config.applyToStreaming === true, // False by default - never modify streaming
      addMarkersByDefault: config.addMarkersByDefault === true, // False by default - system prompt handles this
      processResponses: config.processResponses === true, // False by default - system prompt handles responses
      ...config
    };
    
    // Conversation state
    this.conversationState = {
      turnCount: 0,
      currentSpeaker: null, // 'user' | 'assistant' | null
      lastUserInput: null,
      lastAssistantResponse: null,
      errorCount: 0,
      confirmationNeeded: false,
      pendingAction: null,
      conversationContext: {
        timeOfDay: null,
        userEmotion: null,
        userPersonality: null,
        conversationDepth: 0
      }
    };

    // Error tracking
    this.errorHistory = [];
    this.maxErrorHistory = 10;

    // Conversational markers library
    this.markers = {
      timelines: ['First', 'Next', 'Then', 'After that', 'Finally', 'Last', 'Halfway there', 'Almost done'],
      acknowledgements: ['Thanks', 'Got it', 'Alright', 'Okay', 'Right', 'Understood', 'Sure', 'Certainly'],
      positiveFeedback: ['Good job', 'Nice to hear that', 'Excellent', 'Well done', 'Perfect', 'Great'],
      discourseMarkers: ['Ah', 'Right', 'So', 'Actually', 'Well', 'Now', 'Then', 'Okay'],
      fillers: ['uh', 'uhm', 'hmm', 'ah', 'like']
    };

    // Confirmation thresholds
    this.confirmationThresholds = {
      lowConfidence: 0.5,      // Require explicit confirmation
      moderateConfidence: 0.7,  // Implicit confirmation
      highConfidence: 0.9       // No confirmation needed
    };

    // Initialize
    this.updateTimeOfDay();
  }

  /**
   * Update time of day for context-aware responses
   */
  updateTimeOfDay() {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) {
      this.conversationState.conversationContext.timeOfDay = 'morning';
    } else if (hour >= 12 && hour < 18) {
      this.conversationState.conversationContext.timeOfDay = 'afternoon';
    } else if (hour >= 18 && hour < 22) {
      this.conversationState.conversationContext.timeOfDay = 'evening';
    } else {
      this.conversationState.conversationContext.timeOfDay = 'night';
    }
  }

  /**
   * Apply Gricean Maxims to response
   * - Maxim of Quality: Truthful and accurate
   * - Maxim of Quantity: Just the right amount of information
   * - Maxim of Relevance: Appropriate and relevant
   * - Maxim of Manner: Clear, cooperative communication
   */
  applyGriceanMaxims(response, userInput, context = {}) {
    let enhancedResponse = response;

    // Maxim of Quantity: Ensure appropriate length
    const wordCount = response.split(/\s+/).length;
    const queryType = this.classifyQueryType(userInput);
    
    if (queryType === 'command' && wordCount > 15) {
      // Commands should be brief
      enhancedResponse = this.trimToEssentials(enhancedResponse, 15);
    } else if (queryType === 'explanation' && wordCount < 20) {
      // Explanations should be comprehensive
      // (System prompt already handles this, but we can validate)
    }

    // Maxim of Relevance: Check if response addresses the query
    if (!this.isResponseRelevant(enhancedResponse, userInput)) {
      log.warn('[ConversationalDesign] Response may not be relevant to query');
      this.emit('design:warning', { type: 'relevance', response, userInput });
    }

    // Maxim of Manner: Ensure clarity
    enhancedResponse = this.ensureClarity(enhancedResponse);

    return enhancedResponse;
  }

  /**
   * Classify query type for appropriate response length
   */
  classifyQueryType(input) {
    const lowerInput = input.toLowerCase();
    
    // Commands
    if (lowerInput.match(/\b(turn on|turn off|open|close|set|create|delete|start|stop|launch)\b/)) {
      return 'command';
    }
    
    // Questions
    if (lowerInput.match(/\b(what|when|where|who|why|how|which|is|are|can|will)\b/)) {
      return 'question';
    }
    
    // Explanations
    if (lowerInput.match(/\b(explain|describe|tell me about|what is|how does|why does)\b/)) {
      return 'explanation';
    }
    
    // Conversational
    if (lowerInput.match(/\b(hello|hi|hey|how are you|thanks|thank you|goodbye)\b/)) {
      return 'conversational';
    }
    
    return 'general';
  }

  /**
   * Trim response to essential information (Maxim of Quantity)
   */
  trimToEssentials(response, maxWords) {
    const sentences = response.split(/[.!?]+/).filter(s => s.trim());
    const words = response.split(/\s+/);
    
    if (words.length <= maxWords) {
      return response;
    }
    
    // Keep first sentence if it's informative
    if (sentences.length > 0) {
      const firstSentence = sentences[0].trim();
      const firstWords = firstSentence.split(/\s+/).length;
      
      if (firstWords <= maxWords) {
        return firstSentence + (firstSentence.match(/[.!?]$/) ? '' : '.');
      }
    }
    
    // Otherwise, truncate to maxWords
    return words.slice(0, maxWords).join(' ') + '...';
  }

  /**
   * Check if response is relevant to user input (Maxim of Relevance)
   */
  isResponseRelevant(response, userInput) {
    const responseLower = response.toLowerCase();
    const inputLower = userInput.toLowerCase();
    
    // Extract key terms from input
    const inputKeywords = inputLower
      .split(/\s+/)
      .filter(word => word.length > 3 && !this.isStopWord(word));
    
    // Check if response contains key terms
    const matches = inputKeywords.filter(keyword => responseLower.includes(keyword));
    
    return matches.length > 0 || inputKeywords.length === 0;
  }

  /**
   * Check if word is a stop word
   */
  isStopWord(word) {
    const stopWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from'];
    return stopWords.includes(word.toLowerCase());
  }

  /**
   * Ensure response clarity (Maxim of Manner)
   */
  ensureClarity(response) {
    // Remove redundant phrases
    let cleaned = response
      .replace(/\b(um|uh|er|ah)\b/gi, '') // Remove fillers (unless intentional)
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim();
    
    return cleaned;
  }

  /**
   * Add conversational markers to response
   * Types: Timelines, Acknowledgements, Positive Feedback
   */
  addConversationalMarkers(response, markerType = 'auto', position = 'start') {
    if (!response || !response.trim()) {
      return response;
    }

    let marker = '';
    
    if (markerType === 'auto') {
      // Auto-select based on context
      const turnCount = this.conversationState.turnCount;
      
      if (turnCount === 1) {
        marker = this.getRandomMarker('acknowledgements');
      } else if (turnCount > 3) {
        marker = this.getRandomMarker('timelines');
      } else {
        // No marker needed
        return response;
      }
    } else {
      marker = this.getRandomMarker(markerType);
    }

    if (!marker) {
      return response;
    }

    // Add marker with proper punctuation
    if (position === 'start') {
      return `${marker}. ${response.charAt(0).toLowerCase() + response.slice(1)}`;
    } else {
      return `${response} ${marker}.`;
    }
  }

  /**
   * Get random marker from category
   */
  getRandomMarker(category) {
    const markers = this.markers[category] || [];
    if (markers.length === 0) {
      return null;
    }
    return markers[Math.floor(Math.random() * markers.length)];
  }

  /**
   * Determine if confirmation is needed and what type
   * Returns: 'explicit' | 'implicit' | 'none'
   */
  determineConfirmationType(userInput, confidence = 1.0, actionType = 'general') {
    // Critical actions always need explicit confirmation
    const criticalActions = ['delete', 'remove', 'shutdown', 'restart', 'kill', 'uninstall', 'format'];
    const isCritical = criticalActions.some(action => 
      userInput.toLowerCase().includes(action)
    );

    if (isCritical) {
      return 'explicit';
    }

    // Low confidence requires explicit confirmation
    if (confidence < this.confirmationThresholds.lowConfidence) {
      return 'explicit';
    }

    // Moderate confidence uses implicit confirmation
    if (confidence < this.confirmationThresholds.moderateConfidence) {
      return 'implicit';
    }

    // High confidence - no confirmation needed
    return 'none';
  }

  /**
   * Generate explicit confirmation prompt
   */
  generateExplicitConfirmation(userInput, interpretedAction) {
    return `I think you want to ${interpretedAction}. Is that right?`;
  }

  /**
   * Generate implicit confirmation (acknowledgement + action)
   */
  generateImplicitConfirmation(action) {
    const acknowledgement = this.getRandomMarker('acknowledgements');
    return `${acknowledgement}, ${action}...`;
  }

  /**
   * Handle errors according to the 4 error types
   */
  handleError(errorType, context = {}) {
    this.conversationState.errorCount++;
    this.errorHistory.push({
      type: errorType,
      timestamp: Date.now(),
      context
    });

    // Keep error history limited
    if (this.errorHistory.length > this.maxErrorHistory) {
      this.errorHistory.shift();
    }

    let errorResponse = '';

    switch (errorType) {
      case 'no_speech_detected':
        errorResponse = this.handleNoSpeechError(context);
        break;
      
      case 'speech_not_recognized':
        errorResponse = this.handleNotRecognizedError(context);
        break;
      
      case 'correct_recognition_wrong_action':
        errorResponse = this.handleWrongActionError(context);
        break;
      
      case 'incorrect_recognition':
        errorResponse = this.handleIncorrectRecognitionError(context);
        break;
      
      default:
        errorResponse = "I'm having trouble understanding. Could you try again?";
    }

    this.emit('design:error', {
      type: errorType,
      response: errorResponse,
      context
    });

    return errorResponse;
  }

  /**
   * Error Type 1: No speech detected
   */
  handleNoSpeechError(context) {
    const attempts = context.attempts || 1;
    
    if (attempts === 1) {
      return "I didn't catch that. Could you speak again?";
    } else if (attempts === 2) {
      return "Still having trouble hearing you. Please try speaking a bit louder.";
    } else {
      return "I'm not picking up any speech. You might want to check your microphone.";
    }
  }

  /**
   * Error Type 2: Speech detected but nothing recognized
   */
  handleNotRecognizedError(context) {
    const attempts = context.attempts || 1;
    const variations = [
      "I heard something, but couldn't make it out. Could you repeat that?",
      "I'm not sure what you said. Could you try again?",
      "That didn't come through clearly. Mind repeating?"
    ];
    
    return variations[(attempts - 1) % variations.length];
  }

  /**
   * Error Type 3: Correctly recognized but wrong action
   */
  handleWrongActionError(context) {
    return `I understood "${context.recognizedText}", but I'm not sure what you want me to do with that. Could you clarify?`;
  }

  /**
   * Error Type 4: Incorrect recognition
   */
  handleIncorrectRecognitionError(context) {
    const attempts = context.attempts || 1;
    
    if (attempts === 1) {
      return `I think you said "${context.recognizedText}", but I'm not certain. Could you confirm?`;
    } else {
      return "I'm still not getting that right. Could you rephrase it differently?";
    }
  }

  /**
   * Manage turn-taking
   * Ensures one speaker at a time and explicit turn exchanges
   */
  manageTurnTaking(speaker, action = 'start') {
    if (action === 'start') {
      // Check if other speaker is still active
      if (this.conversationState.currentSpeaker && 
          this.conversationState.currentSpeaker !== speaker) {
        log.warn(`[ConversationalDesign] Turn conflict: ${this.conversationState.currentSpeaker} still speaking, ${speaker} trying to start`);
        return false; // Turn denied
      }
      
      this.conversationState.currentSpeaker = speaker;
      this.conversationState.turnCount++;
      
      if (speaker === 'assistant') {
        this.updateTimeOfDay(); // Update context for assistant turns
      }
      
      this.emit('design:turn-started', { speaker, turnCount: this.conversationState.turnCount });
      return true;
    } else if (action === 'end') {
      if (this.conversationState.currentSpeaker === speaker) {
        this.conversationState.currentSpeaker = null;
        this.emit('design:turn-ended', { speaker });
        return true;
      }
    }
    
    return false;
  }

  /**
   * Apply Usability Heuristics to response
   * Implements the 17 heuristics from Wei & Landay, 2018
   */
  applyUsabilityHeuristics(response, userInput, context = {}) {
    let enhancedResponse = response;

    // S11: Keep feedback and prompts short
    enhancedResponse = this.ensureAppropriateLength(enhancedResponse, userInput);

    // S12: Confirm input intelligently
    if (context.needsConfirmation) {
      enhancedResponse = this.addConfirmation(enhancedResponse, context);
    }

    // S13: Use speech-recognition confidence
    if (context.confidence !== undefined) {
      enhancedResponse = this.adjustForConfidence(enhancedResponse, context.confidence);
    }

    // S6: Use spoken language characteristics
    enhancedResponse = this.addSpokenLanguageCharacteristics(enhancedResponse, context);

    // S3: Speak the user's language
    enhancedResponse = this.ensureUserLanguage(enhancedResponse, context);

    return enhancedResponse;
  }

  /**
   * S11: Keep feedback and prompts short
   */
  ensureAppropriateLength(response, userInput) {
    const queryType = this.classifyQueryType(userInput);
    const wordCount = response.split(/\s+/).length;

    // Commands: 1-3 sentences max
    if (queryType === 'command' && wordCount > 20) {
      return this.trimToEssentials(response, 15);
    }

    // Lists: Keep to 3-5 items
    const listMatch = response.match(/(\d+\.\s+[^\n]+(?:\n|$))/g);
    if (listMatch && listMatch.length > 5) {
      const firstFive = listMatch.slice(0, 5).join('\n');
      return `${firstFive}\nWould you like to hear more?`;
    }

    return response;
  }

  /**
   * S12: Confirm input intelligently
   */
  addConfirmation(response, context) {
    const confirmationType = this.determineConfirmationType(
      context.userInput || '',
      context.confidence || 1.0,
      context.actionType || 'general'
    );

    if (confirmationType === 'explicit') {
      return this.generateExplicitConfirmation(
        context.userInput || '',
        context.interpretedAction || 'do that'
      );
    } else if (confirmationType === 'implicit') {
      return this.generateImplicitConfirmation(response);
    }

    return response;
  }

  /**
   * S13: Use speech-recognition confidence
   */
  adjustForConfidence(response, confidence) {
    if (confidence < this.confirmationThresholds.lowConfidence) {
      // Low confidence: Re-prompt
      return "Say that again?";
    } else if (confidence < this.confirmationThresholds.moderateConfidence) {
      // Moderate: Confirm input
      return this.generateImplicitConfirmation(response);
    }
    // High confidence: Do it and tell (no change needed)
    return response;
  }

  /**
   * S6: Use spoken language characteristics
   */
  addSpokenLanguageCharacteristics(response, context) {
    // Add discourse markers occasionally (not every time)
    if (Math.random() > 0.7 && this.conversationState.turnCount > 1) {
      const marker = this.getRandomMarker('discourseMarkers');
      if (marker) {
        response = `${marker}, ${response.charAt(0).toLowerCase() + response.slice(1)}`;
      }
    }

    return response;
  }

  /**
   * S3: Speak the user's language
   */
  ensureUserLanguage(response, context) {
    // Remove technical jargon if user hasn't used it
    // This is handled more by the system prompt, but we can validate here
    const technicalTerms = ['API', 'endpoint', 'HTTP', 'JSON', 'WebSocket'];
    const userUsedTechnical = technicalTerms.some(term => 
      (context.userInput || '').toLowerCase().includes(term.toLowerCase())
    );

    // If user didn't use technical terms, try to keep response accessible
    // (System prompt already handles this, but we validate)
    
    return response;
  }

  /**
   * Process response through all design principles
   * CRITICAL: Fully non-intrusive - system prompt handles all response design
   * This service only handles errors and tracking, never modifies normal responses
   */
  processResponse(response, userInput, context = {}) {
    if (!response || !response.trim()) {
      return response;
    }

    // If disabled, return response as-is
    if (!this.config.enabled) {
      return response;
    }

    // CRITICAL: System prompt already handles all conversational design
    // Only process errors, never modify normal responses
    if (!context.isError && !this.config.processResponses) {
      // Update conversation state for tracking (analytics only)
      this.conversationState.lastUserInput = userInput;
      this.conversationState.lastAssistantResponse = response;
      
      // Return response completely unchanged - system prompt handles everything
      return response;
    }

    // Only process if it's an error or explicitly requested
    // For streaming sentences, never modify
    if (context.isStreaming === true) {
      return response; // Always return streaming as-is
    }

    // For error responses only, apply error handling
    if (context.isError === true) {
      // Error handling is appropriate - system prompt doesn't cover this
      let processedResponse = this.ensureClarity(response);
      
      // Update state
      this.conversationState.lastAssistantResponse = processedResponse;
      this.conversationState.errorCount++;
      
      this.emit('design:response-processed', {
        original: response,
        processed: processedResponse,
        userInput,
        context,
        isError: true
      });
      
      return processedResponse;
    }

    // If processResponses is explicitly enabled (shouldn't happen in normal operation)
    if (this.config.processResponses) {
      // Update conversation state
      this.conversationState.lastUserInput = userInput;
      this.conversationState.lastAssistantResponse = response;

      // Light touch processing only
      let processedResponse = this.applyGriceanMaximsLight(response, userInput, context);

      if (context.applyHeuristics !== false) {
        processedResponse = this.applyUsabilityHeuristicsLight(processedResponse, userInput, {
          ...context,
          userInput,
          confidence: context.confidence || 1.0
        });
      }

      // Update state
      this.conversationState.lastAssistantResponse = processedResponse;

      if (processedResponse !== response) {
        this.emit('design:response-processed', {
          original: response,
          processed: processedResponse,
          userInput,
          context
        });
      }

      return processedResponse;
    }

    // Default: return unchanged
    return response;
  }

  /**
   * Light touch Gricean Maxims - only validate, minimal modification
   */
  applyGriceanMaximsLight(response, userInput, context = {}) {
    // Only check for obvious issues, don't heavily modify
    // Maxim of Manner: Ensure basic clarity
    let enhancedResponse = this.ensureClarity(response);

    // Maxim of Quantity: Only trim if extremely verbose (system prompt handles this)
    const wordCount = enhancedResponse.split(/\s+/).length;
    const queryType = this.classifyQueryType(userInput);
    
    // Only trim if response is clearly too long (system prompt should prevent this)
    if (queryType === 'command' && wordCount > 30) {
      enhancedResponse = this.trimToEssentials(enhancedResponse, 20);
    }

    return enhancedResponse;
  }

  /**
   * Light touch Usability Heuristics - only apply when necessary
   */
  applyUsabilityHeuristicsLight(response, userInput, context = {}) {
    let enhancedResponse = response;

    // S11: Keep feedback short - only if clearly too long
    const wordCount = enhancedResponse.split(/\s+/).length;
    const queryType = this.classifyQueryType(userInput);
    
    if (queryType === 'command' && wordCount > 25) {
      enhancedResponse = this.trimToEssentials(enhancedResponse, 20);
    }

    // S12: Confirmations - only if explicitly needed (system prompt handles this)
    if (context.needsConfirmation === true) {
      enhancedResponse = this.addConfirmation(enhancedResponse, context);
    }

    // S13: Confidence-based adjustments - only for low confidence
    if (context.confidence !== undefined && context.confidence < this.confirmationThresholds.lowConfidence) {
      // Low confidence: Re-prompt (but system prompt should handle this)
      return "Say that again?";
    }

    return enhancedResponse;
  }

  /**
   * Get conversation state for debugging
   */
  getState() {
    return {
      ...this.conversationState,
      errorHistory: this.errorHistory.slice(-5) // Last 5 errors
    };
  }

  /**
   * Reset conversation state
   */
  reset() {
    this.conversationState = {
      turnCount: 0,
      currentSpeaker: null,
      lastUserInput: null,
      lastAssistantResponse: null,
      errorCount: 0,
      confirmationNeeded: false,
      pendingAction: null,
      conversationContext: {
        timeOfDay: null,
        userEmotion: null,
        userPersonality: null,
        conversationDepth: 0
      }
    };
    this.errorHistory = [];
    this.updateTimeOfDay();
    
    this.emit('design:reset');
  }
}

