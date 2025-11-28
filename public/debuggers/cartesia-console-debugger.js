/**
 * Cartesia Console Debugger
 * Real-time Cartesia STT/TTS connection monitoring and diagnostics
 * Access via: window.CARTESIA_DEBUG in F12 console
 */

class CartesiaConsoleDebugger {
  constructor() {
    this.status = null;
    this.stats = null;
    this.monitoring = false;
    this.eventLog = [];
    this.maxLogSize = 100;
    this.eventListeners = [];
    this.init();
  }
  
  init() {
    console.log('%c🎤 Cartesia Debugger Loaded', 'color: #ff6b6b; font-weight: bold;');
    console.log('%c   Use CARTESIA_DEBUG.help() for available commands', 'color: #8892b0;');
  }
  
  async setupEventListeners() {
    if (!window.cartesiaAPI) {
      console.warn('%c⚠️ Cartesia API not available', 'color: #ffaa00;');
      return;
    }
    
    // Setup event listeners for Cartesia events
    const events = [
      'ready', 'disconnected',
      'stt:connected', 'stt:disconnected', 'stt:transcript-interim', 'stt:transcript-final', 'stt:error',
      'tts:connected', 'tts:disconnected', 'tts:generating', 'tts:done', 'tts:error',
      'listening-started', 'listening-stopped', 'speech-canceled', 'interruption'
    ];
    
    events.forEach(event => {
      const unsubscribe = window.cartesiaAPI.on(event, (data) => {
        this.logEvent(event, data);
      });
      this.eventListeners.push(unsubscribe);
    });
    
    console.log('%c✅ Cartesia event listeners setup', 'color: #00ff88;');
  }
  
  logEvent(event, data) {
    const logEntry = {
      timestamp: Date.now(),
      event,
      data
    };
    
    this.eventLog.push(logEntry);
    if (this.eventLog.length > this.maxLogSize) {
      this.eventLog.shift();
    }
    
    if (this.monitoring) {
      const icon = this.getEventIcon(event);
      const color = this.getEventColor(event);
      console.log(`%c${icon} ${event}`, `color: ${color};`, data);
    }
  }
  
  getEventIcon(event) {
    if (event.includes('connected')) return '✅';
    if (event.includes('disconnected')) return '🔌';
    if (event.includes('error')) return '❌';
    if (event.includes('transcript')) return '📝';
    if (event.includes('generating') || event.includes('done')) return '🎵';
    if (event.includes('started')) return '▶️';
    if (event.includes('stopped') || event.includes('canceled')) return '⏹️';
    return '📢';
  }
  
  getEventColor(event) {
    if (event.includes('error')) return '#ff4444';
    if (event.includes('connected')) return '#00ff88';
    if (event.includes('disconnected')) return '#ffaa00';
    if (event.includes('transcript')) return '#00d9ff';
    if (event.includes('generating') || event.includes('done')) return '#8b5cf6';
    return '#8892b0';
  }
  
  // ========== PUBLIC API ==========
  
  help() {
    console.log('%c🎤 Cartesia Console Debugger - Commands', 'color: #ff6b6b; font-size: 14px; font-weight: bold;');
    console.log('');
    console.log('%cConnection Management:', 'color: #00ff88; font-weight: bold;');
    console.log('  CARTESIA_DEBUG.status()        - Show connection status');
    console.log('  CARTESIA_DEBUG.stats()         - Show statistics');
    console.log('  CARTESIA_DEBUG.connect()       - Connect to Cartesia');
    console.log('  CARTESIA_DEBUG.disconnect()    - Disconnect from Cartesia');
    console.log('');
    console.log('%cSTT (Speech-to-Text):', 'color: #00ff88; font-weight: bold;');
    console.log('  CARTESIA_DEBUG.startListening() - Start listening');
    console.log('  CARTESIA_DEBUG.stopListening()  - Stop listening');
    console.log('  CARTESIA_DEBUG.getTranscript()  - Get current transcript');
    console.log('');
    console.log('%cTTS (Text-to-Speech):', 'color: #00ff88; font-weight: bold;');
    console.log('  CARTESIA_DEBUG.speak(text)     - Generate speech');
    console.log('  CARTESIA_DEBUG.cancelSpeech()  - Cancel current speech');
    console.log('');
    console.log('%cMonitoring:', 'color: #00ff88; font-weight: bold;');
    console.log('  CARTESIA_DEBUG.startMonitor()  - Start live event monitoring');
    console.log('  CARTESIA_DEBUG.stopMonitor()   - Stop live event monitoring');
    console.log('  CARTESIA_DEBUG.events(limit)   - Show recent events');
    console.log('  CARTESIA_DEBUG.clearEvents()   - Clear event log');
    console.log('');
    console.log('%cDiagnostics:', 'color: #00ff88; font-weight: bold;');
    console.log('  CARTESIA_DEBUG.analyze()       - Analyze connection health');
    console.log('  CARTESIA_DEBUG.detectIssues()  - Detect connection issues');
    console.log('  CARTESIA_DEBUG.testSTT()       - Test STT connection');
    console.log('  CARTESIA_DEBUG.testTTS()       - Test TTS connection');
  }
  
  async status() {
    if (!window.cartesiaAPI) {
      console.error('%c❌ Cartesia API not available', 'color: #ff4444;');
      return null;
    }
    
    try {
      const result = await window.cartesiaAPI.getStatus();
      this.status = result;
      
      console.log('%c📊 Cartesia Connection Status', 'color: #ff6b6b; font-size: 14px; font-weight: bold;');
      console.table({
        'Initialized': result?.initialized ? '✅' : '❌',
        'Listening': result?.listening ? '✅' : '❌',
        'STT Connected': result?.stt?.connected ? '✅' : '❌',
        'STT Connecting': result?.stt?.connecting ? '⏳' : '❌',
        'TTS Connected': result?.tts?.connected ? '✅' : '❌',
        'TTS Connecting': result?.tts?.connecting ? '⏳' : '❌',
        'Active Context': result?.currentSpeechContextId || 'None'
      });
      
      return result;
    } catch (error) {
      console.error('%c❌ Failed to get status:', 'color: #ff4444;', error);
      return null;
    }
  }
  
  async stats() {
    if (!window.cartesiaAPI) {
      console.error('%c❌ Cartesia API not available', 'color: #ff4444;');
      return null;
    }
    
    try {
      const result = await window.cartesiaAPI.getStats();
      this.stats = result;
      
      console.log('%c📈 Cartesia Statistics', 'color: #ff6b6b; font-size: 14px; font-weight: bold;');
      
      if (result?.stt) {
        console.log('%cSTT Stats:', 'color: #00d9ff; font-weight: bold;');
        console.table({
          'Audio Chunks Sent': result.stt.audioChunksSent || 0,
          'Bytes Transmitted': (result.stt.bytesTransmitted || 0) / 1024 + ' KB',
          'Transcripts Received': result.stt.transcriptsReceived || 0,
          'Final Transcripts': result.stt.finalTranscripts || 0,
          'Interim Transcripts': result.stt.interimTranscripts || 0,
          'Errors': result.stt.errors || 0,
          'Reconnections': result.stt.reconnections || 0
        });
      }
      
      if (result?.tts) {
        console.log('%cTTS Stats:', 'color: #8b5cf6; font-weight: bold;');
        console.table({
          'Audio Chunks Received': result.tts.audioChunksReceived || 0,
          'Bytes Received': (result.tts.bytesReceived || 0) / 1024 + ' KB',
          'Samples Generated': result.tts.samplesGenerated || 0,
          'Requests Sent': result.tts.requestsSent || 0,
          'Completed Requests': result.tts.completedRequests || 0,
          'Avg TTFB': (result.tts.avgTTFB || 0).toFixed(2) + ' ms',
          'Errors': result.tts.errors || 0
        });
      }
      
      return result;
    } catch (error) {
      console.error('%c❌ Failed to get stats:', 'color: #ff4444;', error);
      return null;
    }
  }
  
  async connect() {
    if (!window.cartesiaAPI) {
      console.error('%c❌ Cartesia API not available', 'color: #ff4444;');
      return false;
    }
    
    try {
      console.log('%c🔌 Connecting to Cartesia...', 'color: #ff6b6b;');
      const result = await window.cartesiaAPI.connect();
      
      if (result?.success) {
        console.log('%c✅ Connected to Cartesia', 'color: #00ff88;');
        await this.setupEventListeners();
        return true;
      } else {
        console.error('%c❌ Connection failed:', 'color: #ff4444;', result?.error);
        return false;
      }
    } catch (error) {
      console.error('%c❌ Connection error:', 'color: #ff4444;', error);
      return false;
    }
  }
  
  async disconnect() {
    if (!window.cartesiaAPI) {
      console.error('%c❌ Cartesia API not available', 'color: #ff4444;');
      return false;
    }
    
    try {
      console.log('%c🔌 Disconnecting from Cartesia...', 'color: #ff6b6b;');
      
      // Cleanup event listeners
      this.eventListeners.forEach(unsubscribe => unsubscribe());
      this.eventListeners = [];
      
      const result = await window.cartesiaAPI.disconnect();
      
      if (result?.success) {
        console.log('%c✅ Disconnected from Cartesia', 'color: #00ff88;');
        return true;
      } else {
        console.error('%c❌ Disconnect failed:', 'color: #ff4444;', result?.error);
        return false;
      }
    } catch (error) {
      console.error('%c❌ Disconnect error:', 'color: #ff4444;', error);
      return false;
    }
  }
  
  async startListening() {
    if (!window.cartesiaAPI) {
      console.error('%c❌ Cartesia API not available', 'color: #ff4444;');
      return false;
    }
    
    try {
      console.log('%c🎤 Starting listening...', 'color: #ff6b6b;');
      const result = await window.cartesiaAPI.startListening();
      
      if (result?.success) {
        console.log('%c✅ Listening started', 'color: #00ff88;');
        return true;
      } else {
        console.error('%c❌ Failed to start listening:', 'color: #ff4444;', result?.error);
        return false;
      }
    } catch (error) {
      console.error('%c❌ Start listening error:', 'color: #ff4444;', error);
      return false;
    }
  }
  
  async stopListening() {
    if (!window.cartesiaAPI) {
      console.error('%c❌ Cartesia API not available', 'color: #ff4444;');
      return false;
    }
    
    try {
      console.log('%c🛑 Stopping listening...', 'color: #ff6b6b;');
      const result = await window.cartesiaAPI.stopListening();
      
      if (result?.success) {
        console.log('%c✅ Listening stopped', 'color: #00ff88;');
        return true;
      } else {
        console.error('%c❌ Failed to stop listening:', 'color: #ff4444;', result?.error);
        return false;
      }
    } catch (error) {
      console.error('%c❌ Stop listening error:', 'color: #ff4444;', error);
      return false;
    }
  }
  
  async speak(text) {
    if (!window.cartesiaAPI) {
      console.error('%c❌ Cartesia API not available', 'color: #ff4444;');
      return false;
    }
    
    if (!text) {
      console.error('%c❌ Please provide text to speak', 'color: #ff4444;');
      return false;
    }
    
    try {
      console.log(`%c🎵 Speaking: "${text}"`, 'color: #8b5cf6;');
      const result = await window.cartesiaAPI.speak(text);
      
      if (result?.success) {
        console.log(`%c✅ Speech generation started (context: ${result.contextId})`, 'color: #00ff88;');
        return result.contextId;
      } else {
        console.error('%c❌ Failed to generate speech:', 'color: #ff4444;', result?.error);
        return false;
      }
    } catch (error) {
      console.error('%c❌ Speak error:', 'color: #ff4444;', error);
      return false;
    }
  }
  
  async cancelSpeech() {
    if (!window.cartesiaAPI) {
      console.error('%c❌ Cartesia API not available', 'color: #ff4444;');
      return false;
    }
    
    try {
      console.log('%c🛑 Canceling speech...', 'color: #ff6b6b;');
      const result = await window.cartesiaAPI.cancelSpeech();
      
      if (result?.success) {
        console.log('%c✅ Speech canceled', 'color: #00ff88;');
        return true;
      } else {
        console.error('%c❌ Failed to cancel speech:', 'color: #ff4444;', result?.error);
        return false;
      }
    } catch (error) {
      console.error('%c❌ Cancel speech error:', 'color: #ff4444;', error);
      return false;
    }
  }
  
  startMonitor() {
    this.monitoring = true;
    this.setupEventListeners();
    console.log('%c▶️ Live Cartesia monitoring started', 'color: #ff6b6b;');
    console.log('%c   All Cartesia events will be logged in real-time', 'color: #8892b0;');
  }
  
  stopMonitor() {
    this.monitoring = false;
    console.log('%c⏹️ Live Cartesia monitoring stopped', 'color: #ff6b6b;');
  }
  
  events(limit = 20) {
    console.log('%c📜 Recent Cartesia Events', 'color: #ff6b6b; font-size: 14px; font-weight: bold;');
    
    if (this.eventLog.length === 0) {
      console.log('%c⚠️ No events logged yet', 'color: #ffaa00;');
      return;
    }
    
    const recent = this.eventLog.slice(-limit);
    
    console.table(recent.map(event => ({
      Time: new Date(event.timestamp).toLocaleTimeString(),
      Event: event.event,
      Data: typeof event.data === 'object' ? JSON.stringify(event.data).substring(0, 50) : String(event.data).substring(0, 50)
    })));
  }
  
  clearEvents() {
    this.eventLog = [];
    console.log('%c🗑️ Event log cleared', 'color: #ff6b6b;');
  }
  
  async analyze() {
    const status = await this.status();
    const stats = await this.stats();
    
    if (!status) {
      console.log('%c❌ Cannot analyze - no status available', 'color: #ff4444;');
      return;
    }
    
    console.log('%c🔍 Cartesia Connection Analysis', 'color: #ff6b6b; font-size: 14px; font-weight: bold;');
    console.log('');
    
    const health = [];
    
    // Check initialization
    health.push({
      Status: status.initialized ? '✅' : '❌',
      Check: 'Initialization',
      Result: status.initialized ? 'Initialized' : 'Not initialized',
      Severity: status.initialized ? 'OK' : 'ERROR'
    });
    
    // Check STT connection
    health.push({
      Status: status.stt?.connected ? '✅' : '❌',
      Check: 'STT Connection',
      Result: status.stt?.connected ? 'Connected' : 'Not connected',
      Severity: status.stt?.connected ? 'OK' : 'ERROR'
    });
    
    // Check TTS connection
    health.push({
      Status: status.tts?.connected ? '✅' : '❌',
      Check: 'TTS Connection',
      Result: status.tts?.connected ? 'Connected' : 'Not connected',
      Severity: status.tts?.connected ? 'OK' : 'ERROR'
    });
    
    // Check error rates
    if (stats) {
      const sttErrors = stats.stt?.errors || 0;
      const ttsErrors = stats.tts?.errors || 0;
      
      health.push({
        Status: (sttErrors + ttsErrors) === 0 ? '✅' : '⚠️',
        Check: 'Error Rate',
        Result: `${sttErrors + ttsErrors} total errors`,
        Severity: (sttErrors + ttsErrors) === 0 ? 'OK' : 'WARNING'
      });
    }
    
    console.table(health);
    
    // Recommendations
    const errors = health.filter(h => h.Severity === 'ERROR');
    const warnings = health.filter(h => h.Severity === 'WARNING');
    
    if (errors.length === 0 && warnings.length === 0) {
      console.log('%c✅ Cartesia connection is healthy!', 'color: #00ff88; font-weight: bold;');
    } else {
      console.log('');
      console.log('%cRecommendations:', 'color: #00d9ff; font-weight: bold;');
      errors.forEach(error => {
        console.log(`%c  ❌ ${error.Check}: ${error.Result}`, 'color: #ff4444;');
      });
      warnings.forEach(warning => {
        console.log(`%c  ⚠️ ${warning.Check}: ${warning.Result}`, 'color: #ffaa00;');
      });
    }
  }
  
  detectIssues() {
    console.log('%c🔍 Detecting Cartesia Issues...', 'color: #ff6b6b; font-size: 14px; font-weight: bold;');
    console.log('');
    
    const issues = [];
    
    // Check for errors in event log
    const errorEvents = this.eventLog.filter(e => e.event.includes('error'));
    if (errorEvents.length > 0) {
      issues.push({
        Severity: 'ERROR',
        Issue: 'Error Events Detected',
        Count: errorEvents.length,
        Fix: 'Review error logs and check connection'
      });
    }
    
    // Check for frequent disconnections
    const disconnectEvents = this.eventLog.filter(e => e.event.includes('disconnected'));
    if (disconnectEvents.length > 3) {
      issues.push({
        Severity: 'WARNING',
        Issue: 'Frequent Disconnections',
        Count: disconnectEvents.length,
        Fix: 'Check network stability and API credentials'
      });
    }
    
    if (issues.length === 0) {
      console.log('%c✅ No Cartesia issues detected!', 'color: #00ff88; font-weight: bold;');
      return;
    }
    
    console.table(issues);
  }
  
  async testSTT() {
    console.log('%c🧪 Testing STT Connection...', 'color: #ff6b6b; font-size: 14px; font-weight: bold;');
    
    const connected = await this.connect();
    if (!connected) {
      console.error('%c❌ Cannot test - connection failed', 'color: #ff4444;');
      return false;
    }
    
    const started = await this.startListening();
    if (!started) {
      console.error('%c❌ Cannot test - failed to start listening', 'color: #ff4444;');
      return false;
    }
    
    console.log('%c✅ STT test started - speak into your microphone', 'color: #00ff88;');
    console.log('%c   Use CARTESIA_DEBUG.stopListening() to stop', 'color: #8892b0;');
    
    return true;
  }
  
  async testTTS() {
    console.log('%c🧪 Testing TTS Connection...', 'color: #ff6b6b; font-size: 14px; font-weight: bold;');
    
    const connected = await this.connect();
    if (!connected) {
      console.error('%c❌ Cannot test - connection failed', 'color: #ff4444;');
      return false;
    }
    
    const testText = 'Hello, this is a test of the Cartesia text to speech system.';
    const contextId = await this.speak(testText);
    
    if (contextId) {
      console.log('%c✅ TTS test started', 'color: #00ff88;');
      console.log(`%c   Speaking: "${testText}"`, 'color: #8892b0;');
      return true;
    }
    
    return false;
  }
}

// Initialize and expose globally
if (typeof window !== 'undefined') {
  window.CARTESIA_DEBUG = new CartesiaConsoleDebugger();
}

// Export for Node.js testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CartesiaConsoleDebugger;
}

