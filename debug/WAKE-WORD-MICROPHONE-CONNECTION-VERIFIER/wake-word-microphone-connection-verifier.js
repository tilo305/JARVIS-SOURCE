/**
 * Wake Word Microphone Connection Verifier
 * 
 * Comprehensive tool to verify that the microphone is fully connected,
 * integrated, bridged, and working correctly with the wake word detection system.
 * 
 * Tests the complete connection chain:
 * 1. Microphone access (getUserMedia)
 * 2. AudioContext creation
 * 3. AudioWorklet processor setup
 * 4. Audio routing (sendToWakeWord flag)
 * 5. IPC communication (preload bridge)
 * 6. Backend service connection
 * 7. Event forwarding
 */

const CONNECTION_VERIFIER = {
  results: {
    microphone: { status: 'pending', details: [] },
    audioContext: { status: 'pending', details: [] },
    audioWorklet: { status: 'pending', details: [] },
    audioRouting: { status: 'pending', details: [] },
    ipcBridge: { status: 'pending', details: [] },
    backendService: { status: 'pending', details: [] },
    eventForwarding: { status: 'pending', details: [] },
    endToEnd: { status: 'pending', details: [] }
  },
  
  /**
   * Test 1: Microphone Access
   */
  async testMicrophoneAccess() {
    console.log('[Connection Verifier] 🎤 Testing microphone access...');
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false
        }
      });
      
      const tracks = stream.getAudioTracks();
      if (tracks.length === 0) {
        this.results.microphone = {
          status: 'failed',
          details: ['No audio tracks found in stream']
        };
        return false;
      }
      
      const track = tracks[0];
      const settings = track.getSettings();
      
      this.results.microphone = {
        status: 'success',
        details: [
          `✅ Microphone accessed successfully`,
          `Device: ${track.label || 'Unknown'}`,
          `Sample Rate: ${settings.sampleRate || 'Unknown'} Hz`,
          `Channel Count: ${settings.channelCount || 'Unknown'}`,
          `Device ID: ${settings.deviceId || 'Unknown'}`
        ]
      };
      
      // Clean up
      tracks.forEach(track => track.stop());
      
      return true;
    } catch (error) {
      this.results.microphone = {
        status: 'failed',
        details: [
          `❌ Failed to access microphone: ${error.message}`,
          `Error: ${error.name}`,
          `Permission denied: ${error.name === 'NotAllowedError'}`
        ]
      };
      return false;
    }
  },
  
  /**
   * Test 2: AudioContext Creation
   */
  async testAudioContext() {
    console.log('[Connection Verifier] 🔊 Testing AudioContext creation...');
    
    try {
      const audioContext = new AudioContext({ sampleRate: 16000 });
      
      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }
      
      if (audioContext.sampleRate !== 16000) {
        this.results.audioContext = {
          status: 'warning',
          details: [
            `⚠️ AudioContext created but sample rate mismatch`,
            `Expected: 16000 Hz`,
            `Actual: ${audioContext.sampleRate} Hz`,
            `Note: Browser may override requested sample rate`
          ]
        };
        return true; // Still works, just different sample rate
      }
      
      this.results.audioContext = {
        status: 'success',
        details: [
          `✅ AudioContext created successfully`,
          `Sample Rate: ${audioContext.sampleRate} Hz`,
          `State: ${audioContext.state}`,
          `Base Latency: ${audioContext.baseLatency} seconds`
        ]
      };
      
      await audioContext.close();
      return true;
    } catch (error) {
      this.results.audioContext = {
        status: 'failed',
        details: [
          `❌ Failed to create AudioContext: ${error.message}`
        ]
      };
      return false;
    }
  },
  
  /**
   * Test 3: AudioWorklet Processor Setup
   */
  async testAudioWorklet() {
    console.log('[Connection Verifier] 🔧 Testing AudioWorklet processor...');
    
    try {
      const audioContext = new AudioContext({ sampleRate: 16000 });
      
      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }
      
      // Load AudioWorklet module
      await audioContext.audioWorklet.addModule('audio-capture-processor.js');
      
      // Create AudioWorkletNode with wake word configuration
      const audioWorkletNode = new AudioWorkletNode(
        audioContext,
        'audio-capture-processor',
        {
          numberOfInputs: 1,
          numberOfOutputs: 0,
          channelCount: 1,
          processorOptions: {
            targetSampleRate: 16000,
            sendToWakeWord: true // CRITICAL: Flag to route audio to wake word
          }
        }
      );
      
      // Verify processor started
      let processorStarted = false;
      audioWorkletNode.port.onmessage = (event) => {
        if (event.data.type === 'capture-started') {
          processorStarted = true;
        }
      };
      
      // Start processor
      audioWorkletNode.port.postMessage({ type: 'start' });
      
      // Wait for confirmation
      await new Promise(resolve => setTimeout(resolve, 100));
      
      this.results.audioWorklet = {
        status: processorStarted ? 'success' : 'warning',
        details: [
          processorStarted ? '✅ AudioWorklet processor loaded and started' : '⚠️ Processor loaded but start confirmation not received',
          `Processor: audio-capture-processor`,
          `Send to Wake Word: true`,
          `Target Sample Rate: 16000 Hz`
        ]
      };
      
      await audioContext.close();
      return processorStarted;
    } catch (error) {
      this.results.audioWorklet = {
        status: 'failed',
        details: [
          `❌ Failed to setup AudioWorklet: ${error.message}`,
          `Stack: ${error.stack}`
        ]
      };
      return false;
    }
  },
  
  /**
   * Test 4: Audio Routing (sendToWakeWord flag)
   */
  async testAudioRouting() {
    console.log('[Connection Verifier] 🔀 Testing audio routing...');
    
    try {
      if (!window.voiceAPI || !window.wakeWordAPI) {
        this.results.audioRouting = {
          status: 'failed',
          details: [
            '❌ Voice APIs not available',
            `voiceAPI: ${!!window.voiceAPI}`,
            `wakeWordAPI: ${!!window.wakeWordAPI}`
          ]
        };
        return false;
      }
      
      // Check if sendAudioToWakeWord method exists
      if (typeof window.voiceAPI.sendAudioToWakeWord !== 'function') {
        this.results.audioRouting = {
          status: 'failed',
          details: [
            '❌ sendAudioToWakeWord method not found on voiceAPI'
          ]
        };
        return false;
      }
      
      if (typeof window.wakeWordAPI.sendAudioToWakeWord !== 'function') {
        this.results.audioRouting = {
          status: 'failed',
          details: [
            '❌ sendAudioToWakeWord method not found on wakeWordAPI'
          ]
        };
        return false;
      }
      
      this.results.audioRouting = {
        status: 'success',
        details: [
          '✅ Audio routing APIs available',
          `voiceAPI.sendAudioToWakeWord: ${typeof window.voiceAPI.sendAudioToWakeWord}`,
          `wakeWordAPI.sendAudioToWakeWord: ${typeof window.wakeWordAPI.sendAudioToWakeWord}`
        ]
      };
      
      return true;
    } catch (error) {
      this.results.audioRouting = {
        status: 'failed',
        details: [
          `❌ Audio routing test failed: ${error.message}`
        ]
      };
      return false;
    }
  },
  
  /**
   * Test 5: IPC Bridge Communication
   */
  async testIPCBridge() {
    console.log('[Connection Verifier] 🌉 Testing IPC bridge...');
    
    try {
      if (!window.wakeWordAPI) {
        this.results.ipcBridge = {
          status: 'failed',
          details: ['❌ wakeWordAPI not available']
        };
        return false;
      }
      
      // Test status check (this will test IPC communication)
      const statusResult = await window.wakeWordAPI.checkWakeWordStatus();
      
      if (statusResult.success === false && statusResult.error?.includes('not initialized')) {
        // Service not initialized yet - this is OK, just means IPC is working
        this.results.ipcBridge = {
          status: 'success',
          details: [
            '✅ IPC bridge is working',
            'Service not yet initialized (expected if app just started)',
            `IPC response: ${JSON.stringify(statusResult)}`
          ]
        };
        return true;
      }
      
      if (statusResult.success === true) {
        this.results.ipcBridge = {
          status: 'success',
          details: [
            '✅ IPC bridge is working',
            `Service initialized: ${statusResult.isInitialized || statusResult.initialized}`,
            `Status: ${JSON.stringify(statusResult)}`
          ]
        };
        return true;
      }
      
      this.results.ipcBridge = {
        status: 'failed',
        details: [
          `❌ IPC bridge test returned unexpected result: ${JSON.stringify(statusResult)}`
        ]
      };
      return false;
    } catch (error) {
      // Check if it's an IPC handler error
      if (error.message?.includes('No handler registered')) {
        this.results.ipcBridge = {
          status: 'failed',
          details: [
            '❌ IPC handler not registered',
            `Error: ${error.message}`,
            'Fix: Ensure IPC handlers are registered early in main.js'
          ]
        };
        return false;
      }
      
      this.results.ipcBridge = {
        status: 'failed',
        details: [
          `❌ IPC bridge test failed: ${error.message}`
        ]
      };
      return false;
    }
  },
  
  /**
   * Test 6: Backend Service Connection
   */
  async testBackendService() {
    console.log('[Connection Verifier] 🖥️ Testing backend service...');
    
    try {
      if (!window.wakeWordAPI) {
        this.results.backendService = {
          status: 'failed',
          details: ['❌ wakeWordAPI not available']
        };
        return false;
      }
      
      const status = await window.wakeWordAPI.checkWakeWordStatus();
      
      if (status.success && status.isInitialized) {
        this.results.backendService = {
          status: 'success',
          details: [
            '✅ Backend Porcupine service is initialized',
            `Keyword: ${status.keyword || 'Unknown'}`,
            `Sample Rate: ${status.sampleRate || 'Unknown'} Hz`,
            `Frame Length: ${status.frameLength || 'Unknown'} samples`,
            `Sensitivity: ${status.sensitivity || 'Unknown'}`
          ]
        };
        return true;
      } else if (status.success && !status.isInitialized) {
        this.results.backendService = {
          status: 'warning',
          details: [
            '⚠️ Backend service exists but not initialized',
            `Error: ${status.error || 'Unknown error'}`,
            'This may be normal if service initialization failed (e.g., missing API key)'
          ]
        };
        return false;
      } else {
        this.results.backendService = {
          status: 'failed',
          details: [
            '❌ Backend service check failed',
            `Error: ${status.error || 'Unknown error'}`
          ]
        };
        return false;
      }
    } catch (error) {
      this.results.backendService = {
        status: 'failed',
        details: [
          `❌ Backend service test failed: ${error.message}`
        ]
      };
      return false;
    }
  },
  
  /**
   * Test 7: Event Forwarding
   */
  async testEventForwarding() {
    console.log('[Connection Verifier] 📡 Testing event forwarding...');
    
    try {
      if (!window.voiceAPI) {
        this.results.eventForwarding = {
          status: 'failed',
          details: ['❌ voiceAPI not available']
        };
        return false;
      }
      
      // Set up event listeners for all wake word events
      let eventReceived = false;
      let eventsReceived = [];
      
      const eventListener = (eventData) => {
        eventReceived = true;
        eventsReceived.push(eventData);
      };
      
      // Listen for wake word events
      window.voiceAPI.on('wake-word:initialized', eventListener);
      window.voiceAPI.on('wake-word:detected', eventListener);
      window.voiceAPI.on('wake-word:activated', eventListener);
      window.voiceAPI.on('wake-word:error', eventListener);
      
      // Wait a bit to see if any events come through
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      if (eventsReceived.length > 0) {
        this.results.eventForwarding = {
          status: 'success',
          details: [
            '✅ Event forwarding is working',
            `Received ${eventsReceived.length} event(s)`,
            `Events: ${eventsReceived.map(e => e.type || 'unknown').join(', ')}`
          ]
        };
        return true;
      } else {
        // No events received - could be because service not initialized or no activity
        this.results.eventForwarding = {
          status: 'warning',
          details: [
            '⚠️ Event listeners set up but no events received',
            'This may be normal if service is not initialized or no wake word detected yet'
          ]
        };
        return true; // Still consider it working if listeners are set up
      }
    } catch (error) {
      this.results.eventForwarding = {
        status: 'failed',
        details: [
          `❌ Event forwarding test failed: ${error.message}`
        ]
      };
      return false;
    }
  },
  
  /**
   * Test 8: End-to-End Connection
   */
  async testEndToEnd() {
    console.log('[Connection Verifier] 🔄 Testing end-to-end connection...');
    
    try {
      // Test complete flow: microphone → AudioWorklet → IPC → backend
      const audioContext = new AudioContext({ sampleRate: 16000 });
      
      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }
      
      // Get microphone stream
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false
        }
      });
      
      // Load AudioWorklet
      await audioContext.audioWorklet.addModule('audio-capture-processor.js');
      
      // Create AudioWorkletNode
      let audioReceived = false;
      let audioSentToBackend = false;
      
      const audioWorkletNode = new AudioWorkletNode(
        audioContext,
        'audio-capture-processor',
        {
          numberOfInputs: 1,
          numberOfOutputs: 0,
          channelCount: 1,
          processorOptions: {
            targetSampleRate: 16000,
            sendToWakeWord: true
          }
        }
      );
      
      // Listen for audio from AudioWorklet
      audioWorkletNode.port.onmessage = async (event) => {
        if (event.data.type === 'audio' && event.data.sendToWakeWord === true) {
          audioReceived = true;
          
          // Try to send to backend
          try {
            if (window.voiceAPI && window.voiceAPI.sendAudioToWakeWord) {
              await window.voiceAPI.sendAudioToWakeWord(event.data.audio);
              audioSentToBackend = true;
            }
          } catch (error) {
            console.error('[Connection Verifier] Error sending audio:', error);
          }
        }
      };
      
      // Connect microphone to AudioWorklet
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(audioWorkletNode);
      
      // Start processor
      audioWorkletNode.port.postMessage({ type: 'start' });
      
      // Wait for audio to flow
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Clean up
      stream.getTracks().forEach(track => track.stop());
      await audioContext.close();
      
      if (audioReceived && audioSentToBackend) {
        this.results.endToEnd = {
          status: 'success',
          details: [
            '✅ End-to-end connection verified!',
            'Audio captured from microphone',
            'Audio processed by AudioWorklet',
            'Audio sent to backend via IPC',
            'Complete pipeline is working!'
          ]
        };
        return true;
      } else if (audioReceived && !audioSentToBackend) {
        this.results.endToEnd = {
          status: 'warning',
          details: [
            '⚠️ Audio captured but not sent to backend',
            'AudioWorklet is working',
            'IPC communication may have issues',
            `audioReceived: ${audioReceived}`,
            `audioSentToBackend: ${audioSentToBackend}`
          ]
        };
        return false;
      } else {
        this.results.endToEnd = {
          status: 'failed',
          details: [
            '❌ End-to-end test failed',
            'No audio received from AudioWorklet',
            `audioReceived: ${audioReceived}`,
            `audioSentToBackend: ${audioSentToBackend}`
          ]
        };
        return false;
      }
    } catch (error) {
      this.results.endToEnd = {
        status: 'failed',
        details: [
          `❌ End-to-end test error: ${error.message}`,
          `Stack: ${error.stack}`
        ]
      };
      return false;
    }
  },
  
  /**
   * Run all tests
   */
  async runAllTests() {
    console.log('[Connection Verifier] 🚀 Starting comprehensive connection verification...');
    console.log('='.repeat(80));
    
    const tests = [
      { name: 'Microphone Access', fn: () => this.testMicrophoneAccess() },
      { name: 'AudioContext Creation', fn: () => this.testAudioContext() },
      { name: 'AudioWorklet Setup', fn: () => this.testAudioWorklet() },
      { name: 'Audio Routing', fn: () => this.testAudioRouting() },
      { name: 'IPC Bridge', fn: () => this.testIPCBridge() },
      { name: 'Backend Service', fn: () => this.testBackendService() },
      { name: 'Event Forwarding', fn: () => this.testEventForwarding() },
      { name: 'End-to-End Connection', fn: () => this.testEndToEnd() }
    ];
    
    const results = [];
    
    for (const test of tests) {
      console.log(`\n[Connection Verifier] Running: ${test.name}...`);
      try {
        const result = await test.fn();
        results.push({ name: test.name, passed: result });
      } catch (error) {
        console.error(`[Connection Verifier] ❌ Test ${test.name} threw error:`, error);
        results.push({ name: test.name, passed: false, error: error.message });
      }
    }
    
    // Generate report
    this.generateReport(results);
    
    return results;
  },
  
  /**
   * Generate comprehensive report
   */
  generateReport(testResults) {
    console.log('\n' + '='.repeat(80));
    console.log('[Connection Verifier] 📊 VERIFICATION REPORT');
    console.log('='.repeat(80));
    
    let allPassed = true;
    
    Object.keys(this.results).forEach((key) => {
      const result = this.results[key];
      const statusIcon = result.status === 'success' ? '✅' : 
                        result.status === 'warning' ? '⚠️' : '❌';
      const statusText = result.status.toUpperCase();
      
      console.log(`\n${statusIcon} ${key.toUpperCase().replace(/_/g, ' ')}: ${statusText}`);
      
      result.details.forEach(detail => {
        console.log(`   ${detail}`);
      });
      
      if (result.status !== 'success') {
        allPassed = false;
      }
    });
    
    console.log('\n' + '='.repeat(80));
    
    const passedCount = testResults.filter(r => r.passed).length;
    const totalCount = testResults.length;
    
    console.log(`\n📈 SUMMARY: ${passedCount}/${totalCount} tests passed`);
    
    if (allPassed) {
      console.log('✅ ALL CONNECTIONS VERIFIED - Microphone is fully connected to wake word!');
    } else {
      console.log('⚠️ Some connections need attention - see details above');
    }
    
    console.log('='.repeat(80));
    
    return {
      allPassed,
      results: this.results,
      summary: {
        passed: passedCount,
        total: totalCount,
        percentage: Math.round((passedCount / totalCount) * 100)
      }
    };
  }
};

// Auto-run if in browser context
if (typeof window !== 'undefined') {
  window.WAKE_WORD_MICROPHONE_CONNECTION_VERIFIER = CONNECTION_VERIFIER;
  
  // Auto-run after a short delay to allow APIs to initialize
  if (document.readyState === 'complete') {
    setTimeout(() => {
      console.log('[Connection Verifier] Auto-running verification in 3 seconds...');
      setTimeout(() => CONNECTION_VERIFIER.runAllTests(), 3000);
    }, 1000);
  } else {
    window.addEventListener('load', () => {
      setTimeout(() => {
        console.log('[Connection Verifier] Auto-running verification in 3 seconds...');
        setTimeout(() => CONNECTION_VERIFIER.runAllTests(), 3000);
      }, 1000);
    });
  }
}

// Export for Node.js/CommonJS
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONNECTION_VERIFIER;
}

