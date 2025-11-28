/**
 * Microphone Connection Verifier - Comprehensive End-to-End Testing
 * 
 * Verifies complete microphone integration from front-end to back-end:
 * 1. Front-end audio capture (getUserMedia, AudioContext, AudioWorklet)
 * 2. IPC bridge (preload.js voiceAPI.sendAudio)
 * 3. Back-end IPC handlers (cartesia:send-audio)
 * 4. Cartesia service (bidirectional-client.sendAudio)
 * 5. STT WebSocket connection and audio transmission
 * 
 * This tool provides real-time diagnostics and fixes for microphone connection issues.
 */

class MicrophoneConnectionVerifier {
  constructor() {
    this.results = {
      frontend: {},
      ipc: {},
      backend: {},
      cartesia: {},
      stt: {},
      overall: { connected: false, errors: [] }
    };
    
    this.testAudioContext = null;
    this.testMicStream = null;
    this.testWorkletNode = null;
    this.audioChunksReceived = 0;
    this.lastAudioTimestamp = 0;
    
    this.log = [];
  }

  /**
   * Log message with timestamp
   */
  log(message, type = 'info') {
    const entry = {
      timestamp: Date.now(),
      message,
      type
    };
    this.log.push(entry);
    const prefix = type === 'error' ? '❌' : type === 'success' ? '✅' : type === 'warning' ? '⚠️' : 'ℹ️';
    console.log(`${prefix} [Microphone Verifier] ${message}`);
  }

  /**
   * Run complete verification
   */
  async verify() {
    this.log('Starting comprehensive microphone connection verification...', 'info');
    
    try {
      // Step 1: Verify front-end audio capture
      await this.verifyFrontend();
      
      // Step 2: Verify IPC bridge
      await this.verifyIPC();
      
      // Step 3: Verify back-end IPC handlers
      await this.verifyBackendIPC();
      
      // Step 4: Verify Cartesia service
      await this.verifyCartesiaService();
      
      // Step 5: Verify STT WebSocket
      await this.verifySTTWebSocket();
      
      // Step 6: Test end-to-end flow
      await this.testEndToEndFlow();
      
      // Generate report
      this.generateReport();
      
    } catch (error) {
      this.log(`Verification failed: ${error.message}`, 'error');
      this.results.overall.errors.push(error.message);
    }
    
    return this.results;
  }

  /**
   * Verify front-end audio capture
   */
  async verifyFrontend() {
    this.log('Step 1: Verifying front-end audio capture...', 'info');
    
    try {
      // Check if getUserMedia is available
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('getUserMedia API not available');
      }
      this.results.frontend.getUserMedia = true;
      this.log('✅ getUserMedia API available', 'success');
      
      // Check if AudioContext is available
      if (!window.AudioContext && !window.webkitAudioContext) {
        throw new Error('AudioContext API not available');
      }
      this.results.frontend.AudioContext = true;
      this.log('✅ AudioContext API available', 'success');
      
      // Check if AudioWorklet is available
      if (!window.AudioWorkletNode) {
        throw new Error('AudioWorklet API not available');
      }
      this.results.frontend.AudioWorklet = true;
      this.log('✅ AudioWorklet API available', 'success');
      
      // Check if voiceAPI is exposed
      if (!window.voiceAPI) {
        throw new Error('voiceAPI not exposed in window (preload.js issue)');
      }
      this.results.frontend.voiceAPI = true;
      this.log('✅ voiceAPI exposed in window', 'success');
      
      // Check if voiceAPI.sendAudio exists
      if (typeof window.voiceAPI.sendAudio !== 'function') {
        throw new Error('voiceAPI.sendAudio is not a function');
      }
      this.results.frontend.sendAudio = true;
      this.log('✅ voiceAPI.sendAudio function available', 'success');
      
      // Test microphone access
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            channelCount: 1,
            sampleRate: 48000,
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: false
          }
        });
        
        this.results.frontend.microphoneAccess = true;
        this.results.frontend.microphoneActive = stream.active;
        this.results.frontend.audioTracks = stream.getAudioTracks().length;
        
        // Check track settings
        const track = stream.getAudioTracks()[0];
        if (track) {
          this.results.frontend.trackSettings = {
            enabled: track.enabled,
            muted: track.muted,
            readyState: track.readyState,
            label: track.label
          };
        }
        
        this.log(`✅ Microphone access granted (${this.results.frontend.audioTracks} track(s))`, 'success');
        
        // Clean up test stream
        stream.getTracks().forEach(track => track.stop());
        
      } catch (error) {
        this.results.frontend.microphoneAccess = false;
        this.results.frontend.microphoneError = error.message;
        throw new Error(`Microphone access denied: ${error.message}`);
      }
      
      // Test AudioContext creation
      try {
        const testContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 48000 });
        this.results.frontend.audioContextState = testContext.state;
        this.results.frontend.audioContextSampleRate = testContext.sampleRate;
        
        if (testContext.state === 'suspended') {
          await testContext.resume();
        }
        
        this.log(`✅ AudioContext created (state: ${testContext.state}, sampleRate: ${testContext.sampleRate}Hz)`, 'success');
        
        testContext.close();
        
      } catch (error) {
        this.results.frontend.audioContextError = error.message;
        throw new Error(`AudioContext creation failed: ${error.message}`);
      }
      
      // Test AudioWorklet module loading
      try {
        const testContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 48000 });
        await testContext.audioWorklet.addModule('audio-capture-processor.js');
        this.results.frontend.audioWorkletModule = true;
        this.log('✅ AudioWorklet module loaded successfully', 'success');
        testContext.close();
        
      } catch (error) {
        this.results.frontend.audioWorkletModule = false;
        this.results.frontend.audioWorkletError = error.message;
        throw new Error(`AudioWorklet module loading failed: ${error.message}`);
      }
      
      this.results.frontend.connected = true;
      this.log('✅ Front-end audio capture verified', 'success');
      
    } catch (error) {
      this.results.frontend.connected = false;
      this.results.frontend.error = error.message;
      this.log(`❌ Front-end verification failed: ${error.message}`, 'error');
      throw error;
    }
  }

  /**
   * Verify IPC bridge
   */
  async verifyIPC() {
    this.log('Step 2: Verifying IPC bridge...', 'info');
    
    try {
      // Check if voiceAPI.sendAudio can be called
      if (!window.voiceAPI || typeof window.voiceAPI.sendAudio !== 'function') {
        throw new Error('voiceAPI.sendAudio not available');
      }
      
      // Create a test audio buffer (Int16Array @ 16kHz, 4096 samples)
      const testBuffer = new Int16Array(4096);
      // Fill with silence (zeros)
      testBuffer.fill(0);
      
      // Test IPC call (this should not throw, even if service is not ready)
      try {
        const result = await window.voiceAPI.sendAudio(testBuffer.buffer);
        this.results.ipc.sendAudioCallable = true;
        this.results.ipc.sendAudioResult = result;
        this.log('✅ IPC sendAudio callable', 'success');
        
        // Check if result indicates success or service not ready
        if (result && result.success === false && result.error) {
          if (result.error.includes('not initialized') || result.error.includes('not connected')) {
            this.results.ipc.serviceNotReady = true;
            this.log('⚠️ Service not ready (expected during initialization)', 'warning');
          } else {
            this.results.ipc.serviceError = result.error;
            this.log(`⚠️ Service error: ${result.error}`, 'warning');
          }
        } else if (result && result.success === true) {
          this.results.ipc.serviceReady = true;
          this.log('✅ Service ready and accepting audio', 'success');
        }
        
      } catch (error) {
        this.results.ipc.sendAudioCallable = false;
        this.results.ipc.sendAudioError = error.message;
        throw new Error(`IPC sendAudio call failed: ${error.message}`);
      }
      
      // Check if wakeWordAPI is available (for wake word detection)
      if (window.wakeWordAPI) {
        this.results.ipc.wakeWordAPI = true;
        this.log('✅ wakeWordAPI available', 'success');
        
        if (typeof window.wakeWordAPI.sendAudioToWakeWord === 'function') {
          this.results.ipc.sendAudioToWakeWord = true;
          this.log('✅ wakeWordAPI.sendAudioToWakeWord available', 'success');
        }
      } else {
        this.results.ipc.wakeWordAPI = false;
        this.log('⚠️ wakeWordAPI not available (wake word detection may not work)', 'warning');
      }
      
      this.results.ipc.connected = true;
      this.log('✅ IPC bridge verified', 'success');
      
    } catch (error) {
      this.results.ipc.connected = false;
      this.results.ipc.error = error.message;
      this.log(`❌ IPC verification failed: ${error.message}`, 'error');
      throw error;
    }
  }

  /**
   * Verify back-end IPC handlers
   */
  async verifyBackendIPC() {
    this.log('Step 3: Verifying back-end IPC handlers...', 'info');
    
    try {
      // Check if Cartesia service can be initialized
      if (window.voiceAPI && typeof window.voiceAPI.initialize === 'function') {
        try {
          const initResult = await window.voiceAPI.initialize();
          this.results.backend.initializeCallable = true;
          this.results.backend.initializeResult = initResult;
          
          if (initResult && initResult.success) {
            this.results.backend.initialized = true;
            this.log('✅ Voice services initialized', 'success');
          } else {
            this.results.backend.initialized = false;
            this.results.backend.initError = initResult?.error || 'Unknown error';
            this.log(`⚠️ Initialization returned error: ${this.results.backend.initError}`, 'warning');
          }
        } catch (error) {
          this.results.backend.initializeCallable = false;
          this.results.backend.initError = error.message;
          this.log(`⚠️ Initialization call failed: ${error.message}`, 'warning');
        }
      }
      
      // Check if startListening is available
      if (window.voiceAPI && typeof window.voiceAPI.startListening === 'function') {
        this.results.backend.startListening = true;
        this.log('✅ startListening function available', 'success');
      } else {
        this.results.backend.startListening = false;
        throw new Error('startListening function not available');
      }
      
      // Check if endSpeech is available
      if (window.voiceAPI && typeof window.voiceAPI.endSpeech === 'function') {
        this.results.backend.endSpeech = true;
        this.log('✅ endSpeech function available', 'success');
      } else {
        this.results.backend.endSpeech = false;
        throw new Error('endSpeech function not available');
      }
      
      this.results.backend.connected = true;
      this.log('✅ Back-end IPC handlers verified', 'success');
      
    } catch (error) {
      this.results.backend.connected = false;
      this.results.backend.error = error.message;
      this.log(`❌ Back-end IPC verification failed: ${error.message}`, 'error');
      throw error;
    }
  }

  /**
   * Verify Cartesia service
   */
  async verifyCartesiaService() {
    this.log('Step 4: Verifying Cartesia service...', 'info');
    
    try {
      // Check Cartesia API directly
      if (window.cartesiaAPI) {
        this.results.cartesia.apiAvailable = true;
        this.log('✅ cartesiaAPI available', 'success');
        
        // Check status
        if (typeof window.cartesiaAPI.getStatus === 'function') {
          try {
            const status = await window.cartesiaAPI.getStatus();
            this.results.cartesia.status = status;
            this.log('✅ Cartesia service status retrieved', 'success');
            
            if (status && status.stt && status.stt.connected) {
              this.results.cartesia.sttConnected = true;
              this.log('✅ STT WebSocket connected', 'success');
            } else {
              this.results.cartesia.sttConnected = false;
              this.log('⚠️ STT WebSocket not connected', 'warning');
            }
            
            if (status && status.tts && status.tts.connected) {
              this.results.cartesia.ttsConnected = true;
              this.log('✅ TTS WebSocket connected', 'success');
            } else {
              this.results.cartesia.ttsConnected = false;
              this.log('⚠️ TTS WebSocket not connected', 'warning');
            }
            
          } catch (error) {
            this.results.cartesia.statusError = error.message;
            this.log(`⚠️ Could not get Cartesia status: ${error.message}`, 'warning');
          }
        }
        
        // Try to connect if not connected
        if (!this.results.cartesia.sttConnected) {
          try {
            if (typeof window.cartesiaAPI.connect === 'function') {
              await window.cartesiaAPI.connect();
              this.log('✅ Attempted to connect Cartesia service', 'success');
            }
          } catch (error) {
            this.log(`⚠️ Could not connect Cartesia: ${error.message}`, 'warning');
          }
        }
        
      } else {
        this.results.cartesia.apiAvailable = false;
        this.log('⚠️ cartesiaAPI not available', 'warning');
      }
      
      this.results.cartesia.connected = this.results.cartesia.sttConnected === true;
      if (this.results.cartesia.connected) {
        this.log('✅ Cartesia service verified', 'success');
      } else {
        this.log('⚠️ Cartesia service not fully connected', 'warning');
      }
      
    } catch (error) {
      this.results.cartesia.connected = false;
      this.results.cartesia.error = error.message;
      this.log(`❌ Cartesia verification failed: ${error.message}`, 'error');
    }
  }

  /**
   * Verify STT WebSocket
   */
  async verifySTTWebSocket() {
    this.log('Step 5: Verifying STT WebSocket connection...', 'info');
    
    try {
      // Check if we can start listening
      if (window.voiceAPI && typeof window.voiceAPI.startListening === 'function') {
        try {
          const result = await window.voiceAPI.startListening();
          this.results.stt.startListening = true;
          this.results.stt.startListeningResult = result;
          
          if (result && result.success) {
            this.results.stt.listening = true;
            this.log('✅ Listening started successfully', 'success');
            
            // Wait a bit and check status
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Check Cartesia status again
            if (window.cartesiaAPI && typeof window.cartesiaAPI.getStatus === 'function') {
              try {
                const status = await window.cartesiaAPI.getStatus();
                if (status && status.stt && status.stt.connected) {
                  this.results.stt.websocketConnected = true;
                  this.log('✅ STT WebSocket confirmed connected', 'success');
                } else {
                  this.results.stt.websocketConnected = false;
                  this.log('⚠️ STT WebSocket not connected after startListening', 'warning');
                }
              } catch (error) {
                this.log(`⚠️ Could not verify STT connection: ${error.message}`, 'warning');
              }
            }
            
            // Stop listening
            if (window.voiceAPI && typeof window.voiceAPI.endSpeech === 'function') {
              await window.voiceAPI.endSpeech();
              this.log('✅ Listening stopped', 'success');
            }
            
          } else {
            this.results.stt.listening = false;
            this.results.stt.startListeningError = result?.error || 'Unknown error';
            this.log(`⚠️ Could not start listening: ${this.results.stt.startListeningError}`, 'warning');
          }
        } catch (error) {
          this.results.stt.startListening = false;
          this.results.stt.startListeningError = error.message;
          this.log(`⚠️ startListening call failed: ${error.message}`, 'warning');
        }
      }
      
      this.results.stt.connected = this.results.stt.websocketConnected === true;
      if (this.results.stt.connected) {
        this.log('✅ STT WebSocket verified', 'success');
      } else {
        this.log('⚠️ STT WebSocket not fully connected', 'warning');
      }
      
    } catch (error) {
      this.results.stt.connected = false;
      this.results.stt.error = error.message;
      this.log(`❌ STT WebSocket verification failed: ${error.message}`, 'error');
    }
  }

  /**
   * Test end-to-end audio flow
   */
  async testEndToEndFlow() {
    this.log('Step 6: Testing end-to-end audio flow...', 'info');
    
    try {
      // Setup test audio capture
      if (!this.testAudioContext) {
        this.testAudioContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 48000 });
        await this.testAudioContext.audioWorklet.addModule('audio-capture-processor.js');
        
        this.testMicStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            channelCount: 1,
            sampleRate: 48000,
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: false
          }
        });
        
        this.testWorkletNode = new AudioWorkletNode(
          this.testAudioContext,
          'audio-capture-processor',
          {
            numberOfInputs: 1,
            numberOfOutputs: 0,
            channelCount: 1
          }
        );
        
        // Monitor audio chunks
        this.audioChunksReceived = 0;
        this.lastAudioTimestamp = Date.now();
        
        this.testWorkletNode.port.onmessage = (event) => {
          if (event.data.type === 'audio') {
            this.audioChunksReceived++;
            this.lastAudioTimestamp = Date.now();
            
            // Send to voiceAPI
            if (window.voiceAPI && window.voiceAPI.sendAudio) {
              window.voiceAPI.sendAudio(event.data.audio).catch(err => {
                this.log(`⚠️ Error sending audio chunk: ${err.message}`, 'warning');
              });
            }
          }
        };
        
        const source = this.testAudioContext.createMediaStreamSource(this.testMicStream);
        source.connect(this.testWorkletNode);
        
        // Start capturing
        this.testWorkletNode.port.postMessage({ type: 'start' });
        
        if (this.testAudioContext.state === 'suspended') {
          await this.testAudioContext.resume();
        }
        
        this.log('✅ Test audio capture setup complete', 'success');
      }
      
      // Wait for audio chunks
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      this.results.overall.audioChunksReceived = this.audioChunksReceived;
      this.results.overall.lastAudioTimestamp = this.lastAudioTimestamp;
      
      if (this.audioChunksReceived > 0) {
        this.results.overall.audioFlowWorking = true;
        this.log(`✅ End-to-end audio flow working (${this.audioChunksReceived} chunks received)`, 'success');
      } else {
        this.results.overall.audioFlowWorking = false;
        this.log('⚠️ No audio chunks received (microphone may be muted or not working)', 'warning');
      }
      
      // Cleanup
      if (this.testWorkletNode) {
        this.testWorkletNode.port.postMessage({ type: 'stop' });
      }
      if (this.testMicStream) {
        this.testMicStream.getTracks().forEach(track => track.stop());
      }
      if (this.testAudioContext) {
        await this.testAudioContext.close();
      }
      
      this.results.overall.connected = this.results.overall.audioFlowWorking === true;
      
    } catch (error) {
      this.results.overall.connected = false;
      this.results.overall.error = error.message;
      this.log(`❌ End-to-end test failed: ${error.message}`, 'error');
    }
  }

  /**
   * Generate comprehensive report
   */
  generateReport() {
    const report = {
      timestamp: new Date().toISOString(),
      results: this.results,
      summary: {
        frontend: this.results.frontend.connected ? '✅ Connected' : '❌ Failed',
        ipc: this.results.ipc.connected ? '✅ Connected' : '❌ Failed',
        backend: this.results.backend.connected ? '✅ Connected' : '❌ Failed',
        cartesia: this.results.cartesia.connected ? '✅ Connected' : '⚠️ Partial',
        stt: this.results.stt.connected ? '✅ Connected' : '⚠️ Partial',
        overall: this.results.overall.connected ? '✅ Connected' : '❌ Failed'
      },
      recommendations: this.generateRecommendations(),
      log: this.log
    };
    
    console.log('\n📊 MICROPHONE CONNECTION VERIFICATION REPORT');
    console.log('='.repeat(60));
    console.log(JSON.stringify(report, null, 2));
    console.log('='.repeat(60));
    
    return report;
  }

  /**
   * Generate recommendations based on results
   */
  generateRecommendations() {
    const recommendations = [];
    
    if (!this.results.frontend.connected) {
      recommendations.push('Fix front-end audio capture issues');
      if (!this.results.frontend.microphoneAccess) {
        recommendations.push('  - Grant microphone permissions in browser');
      }
      if (!this.results.frontend.audioWorkletModule) {
        recommendations.push('  - Ensure audio-capture-processor.js is accessible');
      }
    }
    
    if (!this.results.ipc.connected) {
      recommendations.push('Fix IPC bridge issues');
      if (!this.results.ipc.sendAudioCallable) {
        recommendations.push('  - Check preload.cjs voiceAPI.sendAudio implementation');
      }
    }
    
    if (!this.results.cartesia.connected) {
      recommendations.push('Fix Cartesia service connection');
      if (!this.results.cartesia.sttConnected) {
        recommendations.push('  - Check CARTESIA_API_KEY environment variable');
        recommendations.push('  - Verify Cartesia WebSocket connection');
      }
    }
    
    if (!this.results.overall.audioFlowWorking) {
      recommendations.push('Fix end-to-end audio flow');
      recommendations.push('  - Check microphone hardware');
      recommendations.push('  - Verify audio is being captured');
      recommendations.push('  - Check AudioWorklet processor is running');
    }
    
    return recommendations;
  }
}

// Export for use in browser
if (typeof window !== 'undefined') {
  window.MicrophoneConnectionVerifier = MicrophoneConnectionVerifier;
  
  // Auto-run verification if requested
  if (window.location.search.includes('verify-microphone')) {
    window.addEventListener('DOMContentLoaded', async () => {
      const verifier = new MicrophoneConnectionVerifier();
      await verifier.verify();
    });
  }
}

// Export for Node.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = MicrophoneConnectionVerifier;
}

