/**
 * Response Accuracy Console Debugger
 * Real-time monitoring in the Electron console
 * 
 * INTEGRATES WITH: Voice Bridge Service
 * MONITORS: Every transcript → Ollama request → response flow
 * DISPLAYS: Classification, context, response accuracy
 * 
 * This runs in the renderer process console and captures live data
 * from IPC events to help debug incorrect responses in real-time.
 */

(function() {
  'use strict';
  
  console.log('\n' + '═'.repeat(80));
  console.log('📊 Response Accuracy Console Debugger INITIALIZED');
  console.log('═'.repeat(80));
  console.log('Monitoring all voice interactions for response accuracy...\n');
  
  // State tracking
  const sessionLog = {
    startTime: Date.now(),
    turns: [],
    issues: []
  };
  
  let currentTurn = null;
  
  /**
   * Format console output with colors
   */
  function logSection(title, color = '#00ff00') {
    console.log(`\n%c${title}`, `color: ${color}; font-weight: bold; font-size: 14px;`);
    console.log('─'.repeat(80));
  }
  
  function logItem(label, value, color = '#ffffff') {
    console.log(`%c${label}:%c ${value}`, 
      'color: #888; font-weight: bold;', 
      `color: ${color};`);
  }
  
  function logSuccess(message) {
    console.log(`%c✅ ${message}`, 'color: #00ff00;');
  }
  
  function logWarning(message) {
    console.log(`%c⚠️ ${message}`, 'color: #ff9900;');
  }
  
  function logError(message) {
    console.log(`%c❌ ${message}`, 'color: #ff0000;');
  }
  
  /**
   * Monitor transcript received
   */
  if (window.voiceAPI && window.voiceAPI.on) {
    // STT Complete (user finished speaking)
    window.voiceAPI.on('voice:stt:complete', (data) => {
      const transcript = data.transcript || data.text || '';
      
      if (transcript.length < 3) return; // Skip short transcripts
      
      // Start new turn
      currentTurn = {
        turnNumber: sessionLog.turns.length + 1,
        timestamp: new Date().toISOString(),
        userTranscript: transcript,
        startTime: Date.now(),
        classification: null,
        ollamaResponse: null,
        finalResponse: null,
        issues: []
      };
      
      console.log('\n' + '═'.repeat(80));
      logSection(`🎤 TURN ${currentTurn.turnNumber}: USER SPOKE`, '#00d9ff');
      logItem('Transcript', `"${transcript}"`, '#ffffff');
      logItem('Length', `${transcript.length} characters`, '#888');
      
      // Try to classify locally (simple heuristics)
      const classification = classifyQuery(transcript);
      currentTurn.classification = classification;
      
      logSection('🔍 QUERY CLASSIFICATION', '#ffaa00');
      logItem('Type', classification.type, '#ffaa00');
      logItem('Expected Response', classification.expectedBehavior, '#888');
    });
    
    // Ollama response (AI generated response)
    window.voiceAPI.on('voice:ollama:response', (data) => {
      if (!currentTurn) return;
      
      const response = data.response || '';
      const latency = data.latency || 0;
      
      currentTurn.ollamaResponse = response;
      currentTurn.ollamaLatency = latency;
      
      logSection('🤖 OLLAMA RESPONSE', '#ff00ff');
      logItem('Latency', `${latency}ms`, latency > 2000 ? '#ff0000' : '#00ff00');
      logItem('Response', `"${response}"`, '#ffffff');
      logItem('Length', `${response.length} characters`, '#888');
      
      // Check for issues
      checkResponseAccuracy(currentTurn);
    });
    
    // TTS Generation (what will be spoken)
    window.voiceAPI.on('voice:tts:generating', (data) => {
      if (!currentTurn) return;
      
      const text = data.text || '';
      
      if (text.length > 0) {
        currentTurn.finalResponse = text;
        
        logSection('🎤 TTS OUTPUT', '#00ff00');
        logItem('Speaking', `"${text}"`, '#00ff00');
        logItem('Length', `${text.length} characters`, '#888');
      }
    });
    
    // TTS Done (finished speaking)
    window.voiceAPI.on('voice:tts:done', (data) => {
      if (!currentTurn) return;
      
      const totalLatency = Date.now() - currentTurn.startTime;
      currentTurn.totalLatency = totalLatency;
      
      logSection('📊 TURN SUMMARY', '#00d9ff');
      logItem('Total time', `${totalLatency}ms`, totalLatency > 3000 ? '#ff9900' : '#00ff00');
      
      if (currentTurn.issues.length > 0) {
        logSection('⚠️ ISSUES DETECTED', '#ff0000');
        currentTurn.issues.forEach(issue => {
          logError(issue);
        });
      } else {
        logSuccess('No issues detected - Response appears correct');
      }
      
      // Save turn
      sessionLog.turns.push(currentTurn);
      currentTurn = null;
      
      console.log('═'.repeat(80) + '\n');
    });
    
    // Error events
    window.voiceAPI.on('voice:error', (data) => {
      if (!currentTurn) return;
      
      const error = data.error || data.message || 'Unknown error';
      currentTurn.issues.push(`Error: ${error}`);
      
      logError(`Voice pipeline error: ${error}`);
    });
  }
  
  /**
   * Classify query (simple local heuristics)
   */
  function classifyQuery(transcript) {
    const lower = transcript.toLowerCase();
    
    // Simple time/date query
    if ((lower.includes('what') && (lower.includes('time') || lower.includes('date') || lower.includes('day')))) {
      return {
        type: 'SIMPLE_INFO',
        expectedBehavior: 'Brief factual answer (time/date)'
      };
    }
    
    // Command
    if (lower.match(/^(turn|set|change|open|close|start|stop|play|pause)/)) {
      return {
        type: 'COMMAND',
        expectedBehavior: 'Brief confirmation'
      };
    }
    
    // Question (educational)
    if (lower.match(/^(what is|what are|how does|how do|why|explain)/)) {
      return {
        type: 'EDUCATIONAL',
        expectedBehavior: 'Detailed explanation (multiple sentences)'
      };
    }
    
    // Default: conversational
    return {
      type: 'CONVERSATIONAL',
      expectedBehavior: 'Natural conversation (adaptive length)'
    };
  }
  
  /**
   * Check if response is accurate
   */
  function checkResponseAccuracy(turn) {
    const transcript = turn.userTranscript.toLowerCase();
    const response = (turn.ollamaResponse || '').toLowerCase();
    
    // Check 1: Time query should mention time
    if (transcript.includes('time') && transcript.includes('what')) {
      if (!response.match(/\d+:\d+/) && 
          !response.includes('time') && 
          !response.includes('clock') &&
          !response.includes('am') && 
          !response.includes('pm')) {
        turn.issues.push('Time query but response does not mention time');
      }
    }
    
    // Check 2: Date query should mention date
    if (transcript.includes('date') && transcript.includes('what')) {
      if (!response.includes('date') && 
          !response.match(/\d+/) &&
          !response.includes('day') && 
          !response.includes('month')) {
        turn.issues.push('Date query but response does not mention date');
      }
    }
    
    // Check 3: Response too short (< 10 chars suggests error or missing response)
    if (response.length < 10) {
      turn.issues.push('Response suspiciously short');
    }
    
    // Check 4: Generic non-answer
    const genericPhrases = [
      'i cannot', 'i don\'t have', 'i\'m unable to',
      'i apologize', 'i\'m sorry', 'no real-time access'
    ];
    
    if (turn.classification.type === 'SIMPLE_INFO') {
      if (genericPhrases.some(phrase => response.includes(phrase))) {
        turn.issues.push('Simple info query got generic non-answer');
      }
    }
  }
  
  /**
   * Export session log
   */
  window.exportResponseAccuracyLog = function() {
    console.log('\n' + '═'.repeat(80));
    console.log('📊 SESSION SUMMARY');
    console.log('═'.repeat(80));
    
    const duration = Date.now() - sessionLog.startTime;
    const minutes = Math.floor(duration / 60000);
    const seconds = Math.floor((duration % 60000) / 1000);
    
    console.log(`Session duration: ${minutes}m ${seconds}s`);
    console.log(`Total turns: ${sessionLog.turns.length}`);
    
    const turnsWithIssues = sessionLog.turns.filter(t => t.issues.length > 0).length;
    console.log(`Turns with issues: ${turnsWithIssues}`);
    
    if (turnsWithIssues > 0) {
      console.log('\n⚠️ Issues summary:');
      sessionLog.turns.forEach(turn => {
        if (turn.issues.length > 0) {
          console.log(`\nTurn ${turn.turnNumber}:`);
          console.log(`  User: "${turn.userTranscript}"`);
          console.log(`  Response: "${turn.ollamaResponse}"`);
          turn.issues.forEach(issue => {
            console.log(`  ❌ ${issue}`);
          });
        }
      });
    }
    
    console.log('\n' + '═'.repeat(80));
    
    // Return for programmatic access
    return sessionLog;
  };
  
  // Export to global for debugging
  window.responseAccuracySessionLog = sessionLog;
  
  console.log('✅ Response Accuracy Console Debugger ready');
  console.log('💡 Call window.exportResponseAccuracyLog() to export session summary\n');
})();

