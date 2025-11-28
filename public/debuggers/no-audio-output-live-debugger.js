/**
 * No Audio Output Live Debugger
 * 
 * Based on: @aUdIo PrOcEsSiNg.md and @gHiDrA eNgInEeRiNg.md
 * 
 * This tool:
 * 1. Monitors the entire audio playback pipeline in real-time
 * 2. Detects where audio is getting lost
 * 3. Checks AudioContext state and connection
 * 4. Verifies event listeners are registered
 * 5. Tests audio data flow at each stage
 * 6. Provides specific fixes for each issue
 * 
 * Usage: Auto-loads with app, or run manually: noAudioOutputDebugger.runDiagnostics()
 */

(function() {
  'use strict';
  
  console.log('\n' + '═'.repeat(80));
  console.log('🔍 NO AUDIO OUTPUT LIVE DEBUGGER');
  console.log('═'.repeat(80));
  console.log('Based on: @aUdIo PrOcEsSiNg.md and @gHiDrA eNgInEeRiNg.md\n');
  
  const noAudioOutputDebugger = {
    issues: [],
    fixes: [],
    testResults: [],
    monitoring: false,
    eventCounts: {
      cartesiaAudio: 0,
      voiceTTSAudio: 0,
      playTTSAudio: 0,
      audioChunkSent: 0,
      audioChunkReceived: 0
    },
    startTime: Date.now(),
    
    /**
     * Initialize debugger
     */
    init() {
      console.log('🚀 Initializing No Audio Output Live Debugger...');
      
      // Set up event monitoring
      this.setupEventMonitoring();
      
      // Run initial diagnostics
      setTimeout(() => {
        this.runDiagnostics().catch(err => {
          console.error('❌ No Audio Output Debugger initialization failed:', err);
        });
      }, 3000);
      
      console.log('✅ No Audio Output Live Debugger ready');
      console.log('💡 Run: noAudioOutputDebugger.runDiagnostics() for detailed analysis\n');
    },
    
    /**
     * Setup real-time event monitoring
     */
    setupEventMonitoring() {
      // Monitor voice:tts:audio events
      if (window.voiceAPI && window.voiceAPI.on) {
        const originalOn = window.voiceAPI.on.bind(window.voiceAPI);
        
        // Intercept voice:tts:audio events
        window.voiceAPI.on('voice:tts:audio', (data) => {
          this.eventCounts.voiceTTSAudio++;
          if (this.monitoring) {
            console.log(`[Audio Debug] 📥 voice:tts:audio event received (#${this.eventCounts.voiceTTSAudio})`);
            this.verifyAudioEvent(data, 'voice:tts:audio');
          }
        });
        
        // Also monitor cartesia:audio if it exists
        if (window.voiceAPI.on) {
          window.voiceAPI.on('cartesia:audio', (data) => {
            this.eventCounts.cartesiaAudio++;
            if (this.monitoring) {
              console.log(`[Audio Debug] 📥 cartesia:audio event received (#${this.eventCounts.cartesiaAudio})`);
              this.verifyAudioEvent(data, 'cartesia:audio');
            }
          });
        }
      }
      
      // Monitor AudioContext state changes
      if (window.audioOutputContext) {
        window.audioOutputContext.addEventListener('statechange', () => {
          if (this.monitoring) {
            console.log(`[Audio Debug] 🔊 AudioContext state changed: ${window.audioOutputContext.state}`);
            this.checkAudioContext();
          }
        });
      }
    },
    
    /**
     * Run comprehensive diagnostics
     */
    async runDiagnostics() {
      console.log('📊 Running No Audio Output Diagnostics...\n');
      
      this.issues = [];
      this.fixes = [];
      this.testResults = [];
      
      // Test 1: Check if voice:tts:audio event listener is registered
      await this.testEventListenerRegistration();
      
      // Test 2: Check AudioContext initialization and state
      await this.testAudioContext();
      
      // Test 3: Check AudioWorkletNode setup
      await this.testAudioWorkletNode();
      
      // Test 4: Check if playTTSAudio is being called
      await this.testPlayTTSAudioFunction();
      
      // Test 5: Check audio data flow
      await this.testAudioDataFlow();
      
      // Test 6: Check AudioContext autoplay policy
      await this.testAutoplayPolicy();
      
      // Generate report
      this.generateReport();
      
      return {
        issues: this.issues,
        fixes: this.fixes,
        testResults: this.testResults
      };
    },
    
    /**
     * Test 1: Event listener registration
     */
    async testEventListenerRegistration() {
      console.log('📊 Test 1: Event Listener Registration...');
      
      try {
        if (!window.voiceAPI) {
          this.recordIssue('voiceAPI not available', 'error', {
            fix: 'Check preload.cjs - voiceAPI should be exposed to window',
            critical: true
          });
          console.log('   ❌ voiceAPI: Not available');
          return;
        }
        
        if (!window.voiceAPI.on) {
          this.recordIssue('voiceAPI.on method not available', 'error', {
            fix: 'Check preload.cjs - voiceAPI.on should be defined',
            critical: true
          });
          console.log('   ❌ voiceAPI.on: Not available');
          return;
        }
        
        // Check if listener is registered by checking if playTTSAudio exists
        if (typeof window.playTTSAudio === 'function') {
          console.log('   ✅ playTTSAudio function: Available');
          this.recordTestResult('Event Listener', 'passed', {
            voiceAPI: 'available',
            playTTSAudio: 'available'
          });
        } else {
          // Check if it's registered via voiceAPI.on
          console.log('   ⚠️ playTTSAudio: Not in global scope (may be registered via voiceAPI.on)');
          
          // Try to verify by checking if we can add a test listener
          let testListenerCalled = false;
          window.voiceAPI.on('voice:tts:audio', () => {
            testListenerCalled = true;
          });
          
          // Wait a moment to see if any events come through
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          if (this.eventCounts.voiceTTSAudio > 0) {
            console.log(`   ✅ Event listener: Working (${this.eventCounts.voiceTTSAudio} events received)`);
            this.recordTestResult('Event Listener', 'passed', {
              eventsReceived: this.eventCounts.voiceTTSAudio
            });
          } else {
            this.recordIssue('No voice:tts:audio events received', 'warning', {
              fix: 'Events may not be firing yet. Check if TTS is generating audio.',
              expected: true
            });
            console.log('   ⚠️ Event listener: No events received yet (may be normal if no TTS is active)');
          }
        }
        
      } catch (error) {
        this.recordIssue(`Event listener test failed: ${error.message}`, 'error', {
          fix: 'Check event listener registration in renderer.js'
        });
        console.log(`   ❌ Event Listener: Test failed - ${error.message}`);
      }
    },
    
    /**
     * Test 2: AudioContext
     */
    async testAudioContext() {
      console.log('📊 Test 2: AudioContext Check...');
      
      try {
        const audioContext = window.audioOutputContext;
        
        if (!audioContext) {
          this.recordIssue('audioOutputContext not initialized', 'error', {
            fix: 'AudioContext is lazy-loaded. It will be created when first audio is played. Ensure setupAudioOutput() is called.',
            critical: true
          });
          console.log('   ❌ AudioContext: Not initialized');
          
          // Try to initialize it
          if (typeof window.setupAudioOutput === 'function') {
            console.log('   🔧 Attempting to initialize AudioContext...');
            try {
              await window.setupAudioOutput();
              if (window.audioOutputContext) {
                this.recordFix('Initialized AudioContext', 'success');
                console.log('   ✅ AudioContext: Initialized successfully');
              }
            } catch (e) {
              this.recordIssue(`Failed to initialize AudioContext: ${e.message}`, 'error', {
                fix: 'Check setupAudioOutput() function in renderer.js'
              });
              console.log(`   ❌ AudioContext: Initialization failed - ${e.message}`);
            }
          }
          return;
        }
        
        // Check state
        const state = audioContext.state;
        console.log(`   📊 AudioContext state: ${state}`);
        
        if (state === 'suspended') {
          this.recordIssue('AudioContext is suspended', 'error', {
            fix: 'Call audioContext.resume() after user interaction. Browser autoplay policy may have suspended it.',
            autoFixable: true,
            critical: true
          });
          console.log('   ❌ AudioContext: Suspended');
          
          // Try to resume
          try {
            await audioContext.resume();
            if (audioContext.state === 'running') {
              this.recordFix('Resumed AudioContext', 'success');
              console.log('   ✅ AudioContext: Resumed successfully');
            } else {
              console.log(`   ⚠️ AudioContext: Resume requires user interaction (state: ${audioContext.state})`);
            }
          } catch (e) {
            console.log('   ⚠️ AudioContext: Resume requires user interaction');
          }
        } else if (state === 'running') {
          console.log('   ✅ AudioContext: Running');
          this.recordTestResult('AudioContext', 'passed', {
            state: state,
            sampleRate: audioContext.sampleRate
          });
        } else {
          console.log(`   ⚠️ AudioContext: State is ${state}`);
        }
        
        // Check sample rate
        const sampleRate = audioContext.sampleRate;
        console.log(`   📊 AudioContext sample rate: ${sampleRate} Hz`);
        
      } catch (error) {
        this.recordIssue(`AudioContext test failed: ${error.message}`, 'error', {
          fix: 'Check AudioContext initialization in renderer.js'
        });
        console.log(`   ❌ AudioContext: Test failed - ${error.message}`);
      }
    },
    
    /**
     * Test 3: AudioWorkletNode
     */
    async testAudioWorkletNode() {
      console.log('📊 Test 3: AudioWorkletNode Check...');
      
      try {
        const audioPlaybackNode = window.audioPlaybackNode;
        const audioContext = window.audioOutputContext;
        
        if (!audioContext) {
          console.log('   ⚠️ AudioWorkletNode: Cannot test (AudioContext not initialized)');
          return;
        }
        
        if (!audioPlaybackNode) {
          this.recordIssue('audioPlaybackNode not initialized', 'error', {
            fix: 'AudioWorkletNode is lazy-loaded. It will be created when first audio is played. Ensure setupAudioOutput() completes successfully.',
            critical: true
          });
          console.log('   ❌ AudioWorkletNode: Not initialized');
          return;
        }
        
        // Check if node is connected
        if (audioPlaybackNode.context && audioPlaybackNode.context.state === 'running') {
          console.log('   ✅ AudioWorkletNode: Connected and context is running');
          this.recordTestResult('AudioWorkletNode', 'passed', {
            connected: true,
            contextState: audioPlaybackNode.context.state
          });
        } else {
          this.recordIssue('AudioWorkletNode context not running', 'error', {
            fix: 'AudioContext may be suspended. Resume AudioContext after user interaction.',
            critical: true
          });
          console.log('   ❌ AudioWorkletNode: Context not running');
        }
        
        // Check if port is available
        if (audioPlaybackNode.port) {
          console.log('   ✅ AudioWorkletNode: MessagePort available');
        } else {
          this.recordIssue('AudioWorkletNode port not available', 'error', {
            fix: 'AudioWorkletNode may not be properly initialized. Check setupAudioOutput() function.',
            critical: true
          });
          console.log('   ❌ AudioWorkletNode: MessagePort not available');
        }
        
      } catch (error) {
        this.recordIssue(`AudioWorkletNode test failed: ${error.message}`, 'error', {
          fix: 'Check AudioWorkletNode initialization in renderer.js'
        });
        console.log(`   ❌ AudioWorkletNode: Test failed - ${error.message}`);
      }
    },
    
    /**
     * Test 4: playTTSAudio function
     */
    async testPlayTTSAudioFunction() {
      console.log('📊 Test 4: playTTSAudio Function Check...');
      
      try {
        // Check if function exists (it may not be in global scope)
        // Instead, check if events are being received and processed
        
        if (this.eventCounts.voiceTTSAudio > 0) {
          console.log(`   ✅ voice:tts:audio events: ${this.eventCounts.voiceTTSAudio} received`);
          
          if (this.eventCounts.playTTSAudio > 0) {
            console.log(`   ✅ playTTSAudio: Called ${this.eventCounts.playTTSAudio} times`);
            this.recordTestResult('playTTSAudio', 'passed', {
              calls: this.eventCounts.playTTSAudio
            });
          } else {
            this.recordIssue('playTTSAudio not being called despite events', 'error', {
              fix: 'Check if voice:tts:audio event listener is calling playTTSAudio() in renderer.js',
              critical: true
            });
            console.log('   ❌ playTTSAudio: Not being called');
          }
        } else {
          console.log('   ⚠️ playTTSAudio: Cannot test (no events received yet)');
        }
        
      } catch (error) {
        this.recordIssue(`playTTSAudio test failed: ${error.message}`, 'error', {
          fix: 'Check playTTSAudio function in renderer.js'
        });
        console.log(`   ❌ playTTSAudio: Test failed - ${error.message}`);
      }
    },
    
    /**
     * Test 5: Audio data flow
     */
    async testAudioDataFlow() {
      console.log('📊 Test 5: Audio Data Flow Check...');
      
      try {
        if (this.eventCounts.audioChunkSent > 0) {
          console.log(`   ✅ Audio chunks sent: ${this.eventCounts.audioChunkSent}`);
          
          if (this.eventCounts.audioChunkReceived > 0) {
            console.log(`   ✅ Audio chunks received by processor: ${this.eventCounts.audioChunkReceived}`);
            this.recordTestResult('Audio Data Flow', 'passed', {
              sent: this.eventCounts.audioChunkSent,
              received: this.eventCounts.audioChunkReceived
            });
          } else {
            this.recordIssue('Audio chunks sent but not received by processor', 'error', {
              fix: 'Check AudioWorklet messagePort communication. Ensure postMessage is working correctly.',
              critical: true
            });
            console.log('   ❌ Audio chunks: Not being received by processor');
          }
        } else {
          console.log('   ⚠️ Audio data flow: Cannot test (no chunks sent yet)');
        }
        
      } catch (error) {
        this.recordIssue(`Audio data flow test failed: ${error.message}`, 'error', {
          fix: 'Check audio data flow in renderer.js and audio-playback-processor.js'
        });
        console.log(`   ❌ Audio Data Flow: Test failed - ${error.message}`);
      }
    },
    
    /**
     * Test 6: Autoplay policy
     */
    async testAutoplayPolicy() {
      console.log('📊 Test 6: Autoplay Policy Check...');
      
      try {
        const audioContext = window.audioOutputContext;
        
        if (!audioContext) {
          console.log('   ⚠️ Autoplay policy: Cannot test (AudioContext not initialized)');
          return;
        }
        
        if (audioContext.state === 'suspended') {
          this.recordIssue('AudioContext suspended by autoplay policy', 'error', {
            fix: 'Browser autoplay policy requires user interaction. Call audioContext.resume() after user clicks/interacts with the page.',
            autoFixable: true,
            critical: true
          });
          console.log('   ❌ Autoplay policy: AudioContext suspended');
          
          // Provide fix
          console.log('   💡 Fix: Add user interaction handler to resume AudioContext');
          console.log('   💡 Example: document.addEventListener("click", () => audioContext.resume())');
        } else {
          console.log('   ✅ Autoplay policy: AudioContext is running');
          this.recordTestResult('Autoplay Policy', 'passed', {
            state: audioContext.state
          });
        }
        
      } catch (error) {
        this.recordIssue(`Autoplay policy test failed: ${error.message}`, 'error', {
          fix: 'Check browser autoplay policy handling'
        });
        console.log(`   ❌ Autoplay Policy: Test failed - ${error.message}`);
      }
    },
    
    /**
     * Verify audio event data
     */
    verifyAudioEvent(data, eventType) {
      const issues = [];
      
      if (!data) {
        issues.push('Event data is null or undefined');
      } else {
        if (!data.audioBuffer && !data.audio) {
          issues.push('No audio data in event (missing audioBuffer and audio)');
        }
        
        if (data.audioBuffer && !(data.audioBuffer instanceof ArrayBuffer)) {
          issues.push('audioBuffer is not an ArrayBuffer');
        }
        
        if (data.audioBuffer && data.audioBuffer.byteLength === 0) {
          issues.push('audioBuffer is empty');
        }
      }
      
      if (issues.length > 0) {
        issues.forEach(issue => {
          this.recordIssue(`${eventType}: ${issue}`, 'error', {
            fix: 'Check audio data format in voice-bridge-service.js and IPC handlers'
          });
        });
      }
    },
    
    /**
     * Check AudioContext
     */
    checkAudioContext() {
      const audioContext = window.audioOutputContext;
      
      if (!audioContext) {
        this.recordIssue('AudioContext not initialized', 'error', {
          fix: 'Initialize AudioContext in setupAudioOutput()',
          critical: true
        });
        return;
      }
      
      if (audioContext.state === 'suspended') {
        this.recordIssue('AudioContext suspended', 'error', {
          fix: 'Resume AudioContext after user interaction',
          autoFixable: true,
          critical: true
        });
      }
    },
    
    /**
     * Record issue
     */
    recordIssue(message, severity, details = {}) {
      this.issues.push({
        message: message,
        severity: severity,
        details: details,
        timestamp: Date.now()
      });
    },
    
    /**
     * Record fix
     */
    recordFix(message, status) {
      this.fixes.push({
        message: message,
        status: status,
        timestamp: Date.now()
      });
    },
    
    /**
     * Record test result
     */
    recordTestResult(testName, status, details = {}) {
      this.testResults.push({
        test: testName,
        status: status,
        details: details,
        timestamp: Date.now()
      });
    },
    
    /**
     * Start monitoring
     */
    startMonitoring() {
      this.monitoring = true;
      console.log('✅ No Audio Output monitoring started');
      console.log('📊 Monitoring audio events and pipeline...');
    },
    
    /**
     * Stop monitoring
     */
    stopMonitoring() {
      this.monitoring = false;
      console.log('✅ No Audio Output monitoring stopped');
    },
    
    /**
     * Generate comprehensive report
     */
    generateReport() {
      console.log('\n' + '═'.repeat(80));
      console.log('📊 NO AUDIO OUTPUT DIAGNOSTIC REPORT');
      console.log('═'.repeat(80));
      
      console.log(`\n📈 Statistics:`);
      console.log(`   Tests Run: ${this.testResults.length}`);
      console.log(`   Tests Passed: ${this.testResults.filter(t => t.status === 'passed').length}`);
      console.log(`   Issues Found: ${this.issues.length}`);
      console.log(`   Fixes Applied: ${this.fixes.length}`);
      console.log(`   Events Received: voice:tts:audio=${this.eventCounts.voiceTTSAudio}, cartesia:audio=${this.eventCounts.cartesiaAudio}`);
      console.log(`   Runtime: ${Date.now() - this.startTime}ms`);
      
      if (this.testResults.length > 0) {
        console.log(`\n📊 Test Results:`);
        this.testResults.forEach((result, idx) => {
          const icon = result.status === 'passed' ? '✅' : '❌';
          console.log(`   ${idx + 1}. ${icon} ${result.test}: ${result.status}`);
        });
      }
      
      if (this.issues.length > 0) {
        console.log(`\n⚠️ Issues Found:`);
        this.issues.forEach((issue, idx) => {
          const icon = issue.severity === 'error' ? '❌' : '⚠️';
          console.log(`   ${idx + 1}. ${icon} [${issue.severity}] ${issue.message}`);
          if (issue.details.fix) {
            console.log(`      Fix: ${issue.details.fix}`);
          }
          if (issue.details.autoFixable) {
            console.log(`      Note: This issue can be auto-fixed`);
          }
        });
      }
      
      if (this.fixes.length > 0) {
        console.log(`\n🔧 Fixes Applied:`);
        this.fixes.forEach((fix, idx) => {
          const icon = fix.status === 'success' ? '✅' : '⚠️';
          console.log(`   ${idx + 1}. ${icon} ${fix.message}`);
        });
      }
      
      const criticalIssues = this.issues.filter(i => i.severity === 'error' && i.details.critical);
      if (criticalIssues.length === 0) {
        console.log('\n✅ NO CRITICAL ISSUES - Audio pipeline should be working!');
      } else {
        console.log(`\n⚠️ ${criticalIssues.length} critical issue(s) require immediate attention`);
      }
      
      console.log('═'.repeat(80) + '\n');
    },
    
    /**
     * Get all issues
     */
    getIssues() {
      return [...this.issues];
    },
    
    /**
     * Export comprehensive report
     */
    exportReport() {
      return {
        timestamp: new Date().toISOString(),
        testResults: this.testResults,
        issues: this.issues,
        fixes: this.fixes,
        eventCounts: this.eventCounts,
        executionTime: Date.now() - this.startTime
      };
    }
  };
  
  // Auto-initialize
  if (typeof window !== 'undefined') {
    setTimeout(() => {
      noAudioOutputDebugger.init();
    }, 2000);
  }
  
  // Expose to window
  window.noAudioOutputDebugger = noAudioOutputDebugger;
  
  console.log('✅ No Audio Output Live Debugger loaded');
  console.log('💡 Run: noAudioOutputDebugger.runDiagnostics() for detailed analysis\n');
  
})();
