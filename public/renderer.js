/**
 * Voice AI Assistant - Fresh Clean Implementation
 * Renderer Process for Electron
 */

// DOM Elements - Will be initialized after DOM loads
let statusEl = null;
let messagesEl = null;
let micButton = null;
let textInput = null;
let sendButton = null;
let devToolsButton = null;
let timeDisplay = null;

/**
 * Initialize DOM element references
 * CRITICAL FIX: Must be called after DOM is loaded to prevent null reference errors
 */
function initializeDOMElements() {
  statusEl = document.getElementById('status');
  messagesEl = document.getElementById('messages');
  micButton = document.getElementById('mic-button');
  textInput = document.getElementById('text-input');
  sendButton = document.getElementById('send-button');
  devToolsButton = document.getElementById('devtools-button');
  timeDisplay = document.getElementById('time-display');

  // Verify critical elements exist
  if (!statusEl) {
    console.error('❌ CRITICAL: status element not found in DOM!');
  }
  if (!messagesEl) {
    console.error('❌ CRITICAL: messages element not found in DOM!');
  }
  if (!micButton) {
    console.error('❌ CRITICAL: mic-button element not found in DOM!');
  }
}

// State
let isListening = false;
let audioContext = null;
let micStream = null;
let audioWorkletNode = null;
let audioOutputContext = null;
let audioPlaybackNode = null;

// Wake Word Detection - Separate audio pipeline for continuous detection
let wakeWordAudioContext = null;
let wakeWordMicStream = null;
let wakeWordAudioWorkletNode = null;
let wakeWordDetectionActive = false;

// Continuous Conversation Mode - ALWAYS ENABLED (embedded in system)
const isContinuousMode = true;
const vadEnabled = true;
const autoRestartAfterResponse = true;

// Flow control variables (prevent duplicates)
let isAISpeaking = false;
let pendingRestart = false;
let isTTSPlaying = false;
let playbackFinished = false;
let isInterrupting = false;
let lastRestartTime = 0;

// Processing timeout management
let processingTimeout = null;

// Wake word activation tracking
let wakeWordActivationTime = 0;
const WAKE_WORD_GRACE_PERIOD_MS = 2500;

// Settings cache
let settingsCache = null;

/**
 * Load settings from settings.json
 * @private
 */
async function loadSettings() {
  try {
    if (!settingsCache && window?.settingsAPI) {
      const result = await window.settingsAPI.get();
      if (result?.success && result.value) {
        settingsCache = result.value;
        console.log('✅ Settings loaded from settings.json');
      }
    }
    return settingsCache;
  } catch (error) {
    console.warn('Failed to load settings, using defaults:', error);
    return null;
  }
}

/**
 * Get timeout value from settings or use default
 * @private
 */
async function getTimeout(key, defaultValue) {
  const settings = await loadSettings();
  return settings?.timeouts?.[key] ?? defaultValue;
}

/**
 * Add message to conversation
 */
function addMessage(text, type = 'user') {
  if (!messagesEl) {
    console.warn('⚠️ addMessage called but messagesEl is null - DOM may not be loaded yet');
    return;
  }
  const messageEl = document.createElement('div');
  messageEl.className = `message ${type}`;
  messageEl.textContent = text;
  messagesEl.appendChild(messageEl);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

/**
 * Update status indicator
 */
function setStatus(text, state = 'default') {
  if (!statusEl) {
    console.warn('⚠️ setStatus called but statusEl is null - DOM may not be loaded yet');
    return;
  }
  statusEl.textContent = text;
  statusEl.className = `status-indicator ${state}`;
}

/**
 * Update time display (12-hour format, EST/EDT timezone)
 */
function updateTime() {
  if (!timeDisplay) return;

  const now = new Date();
  const estTime = new Date(now.toLocaleString('en-US', { timeZone: 'America/New_York' }));

  let hours = estTime.getHours();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;

  const minutes = String(estTime.getMinutes()).padStart(2, '0');
  const seconds = String(estTime.getSeconds()).padStart(2, '0');

  timeDisplay.textContent = `${hours}:${minutes}:${seconds} ${ampm}`;
}

/**
 * Start time display updates
 */
function startTimeDisplay() {
  updateTime();
  setInterval(updateTime, 1000);
}

/**
 * Initialize the application
 */
async function initialize() {
  try {
    setStatus('Initializing...', 'default');

    // Load backend ready timeout from settings.json (was hardcoded: 3000ms)
    const backendReadyTimeout = await getTimeout('backendReady', 3000);

    const backendReady = await new Promise((resolve) => {
      const timeout = setTimeout(() => {
        // Silent timeout - not an error, backend will initialize when needed
        // Backend has retry mechanism that will continue trying
        resolve(false);
      }, backendReadyTimeout); // From settings.json (default: 3s)

      const readyHandler = () => {
        clearTimeout(timeout);
        console.log('✅ Backend services ready');
        // Remove listener to prevent memory leaks
        if (window.voiceAPI && typeof window.voiceAPI.removeListener === 'function') {
          window.voiceAPI.removeListener('voice:bridge:ready', readyHandler);
        }
        resolve(true);
      };

      if (window.voiceAPI && window.voiceAPI.on) {
        window.voiceAPI.on('voice:bridge:ready', readyHandler);
      } else {
        clearTimeout(timeout);
        resolve(false);
      }
    });

    // No warning needed - backend will initialize when ready
    // The service works even if ready event is missed (it's informational, not critical)

    if (!window.voiceAPI) {
      setStatus('Voice API not available', 'error');
      addMessage('Error: Voice API not available', 'system');
      return;
    }

    const result = await window.voiceAPI.initialize();

    if (result.success) {
      setStatus('Ready', 'ready');
      if (micButton) {
        micButton.disabled = false;
      }
      
      await setupWakeWordDetection();
    } else {
      setStatus('Initialization failed', 'error');
      addMessage(`Error: ${result.error}`, 'system');
    }
  } catch (error) {
    console.error('Initialization error:', error);
    setStatus('Error', 'error');
    addMessage(`Failed to initialize: ${error.message}`, 'system');
  }
}

/**
 * Setup audio input (microphone)
 */
async function setupAudioInput() {
  try {
    micStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        sampleRate: 48000,
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false
      }
    });

    audioContext = new AudioContext({ sampleRate: 48000 });
    await audioContext.audioWorklet.addModule('audio-capture-processor.js');

    audioWorkletNode = new AudioWorkletNode(audioContext, 'audio-capture-processor', {
      numberOfInputs: 1,
      numberOfOutputs: 0,
      channelCount: 1
    });

    audioWorkletNode.port.onmessage = (event) => {
      switch (event.data.type) {
        case 'audio':
          if (window.voiceAPI) {
            window.voiceAPI.sendAudio(event.data.audio);
          }
          break;

        case 'speech-started':
          console.log('🗣️ VAD: Speech started', event.data);

          if (isTTSPlaying || isAISpeaking) {
            console.log('🛑 INTERRUPTION: User speaking during AI response!');
            isInterrupting = true;

            if (audioPlaybackNode) {
              audioPlaybackNode.port.postMessage({ type: 'reset' });
            }

            if (window.voiceAPI && window.voiceAPI.interrupt) {
              window.voiceAPI.interrupt().then(() => {
                console.log('   ✅ TTS generation canceled');
              }).catch(err => {
                console.error('   ❌ Failed to interrupt:', err);
              });
            }

            isTTSPlaying = false;
            isAISpeaking = false;
            playbackFinished = true;
            pendingRestart = false;

            setTimeout(() => {
              isInterrupting = false;
            }, 500);
          }

          setStatus('Speaking...', 'listening');
          break;

        case 'speech-ended':
          console.log('🤫 VAD: Speech ended - silence detected', event.data);

          const timeSinceRestart = Date.now() - lastRestartTime;
          if (lastRestartTime > 0 && timeSinceRestart < 500) {
            console.log(`⏭️  Ignoring stale VAD event (${timeSinceRestart}ms since restart)`);
            break;
          }

          if (isContinuousMode && vadEnabled) {
            console.log('✅ VAD: Auto-finalizing speech after 3s silence');
            stopListening();
          }
          break;

        case 'vad-enabled':
          console.log('✅ VAD: Enabled');
          break;

        case 'vad-disabled':
          console.log('⚠️ VAD: Disabled');
          break;
      }
    };

    audioWorkletNode.port.postMessage({ type: 'enable-vad' });
    audioWorkletNode.port.postMessage({ 
      type: 'set-vad-duration', 
      duration: 3000
    });
    
    console.log('✅ Continuous conversation mode enabled by default');
    console.log('✅ VAD silence duration set to 3000ms (3 seconds)');

    if (window.vadDebugger) {
      window.vadDebugger.initialize(audioWorkletNode);
    }

    const source = audioContext.createMediaStreamSource(micStream);
    source.connect(audioWorkletNode);

    console.log('✅ Audio input setup complete');

  } catch (error) {
    console.error('❌ Audio input setup failed:', error);
    throw error;
  }
}

/**
 * Setup audio output (speakers)
 */
async function setupAudioOutput() {
  try {
    if (!audioOutputContext) {
      // CRITICAL FIX: Check actual sample rate - browser may override to device rate
      audioOutputContext = new AudioContext({ sampleRate: 48000 });
      const actualSampleRate = audioOutputContext.sampleRate;
      
      console.log(`[Audio] 🔊 AudioContext created - Requested: 48000 Hz, Actual: ${actualSampleRate} Hz`);
      console.log(`[Audio] 📊 AudioContext initial state: ${audioOutputContext.state}`);
      
      if (actualSampleRate !== 48000) {
        console.warn(`[Audio] ⚠️ Sample rate mismatch! Requested 48000 Hz but got ${actualSampleRate} Hz`);
        console.warn(`[Audio] ⚠️ This may cause audio quality issues. Audio will be resampled by browser.`);
      }
      
      // CRITICAL FIX: Set up user interaction handler to resume AudioContext
      // This ensures audio can play as soon as user interacts with the page
      const resumeOnInteraction = async () => {
        if (audioOutputContext && audioOutputContext.state === 'suspended') {
          try {
            await audioOutputContext.resume();
            console.log(`[Audio] ✅ AudioContext resumed via user interaction - State: ${audioOutputContext.state}`);
            // Remove listeners after first successful resume
            document.removeEventListener('click', resumeOnInteraction);
            document.removeEventListener('touchstart', resumeOnInteraction);
            document.removeEventListener('keydown', resumeOnInteraction);
          } catch (e) {
            // Ignore errors - will retry on next interaction
          }
        }
      };
      
      // Add listeners for user interaction
      document.addEventListener('click', resumeOnInteraction, { once: true });
      document.addEventListener('touchstart', resumeOnInteraction, { once: true });
      document.addEventListener('keydown', resumeOnInteraction, { once: true });
      console.log('[Audio] 📌 User interaction listeners added to resume AudioContext');
      
      await audioOutputContext.audioWorklet.addModule('audio-playback-processor.js');

      audioPlaybackNode = new AudioWorkletNode(
        audioOutputContext,
        'audio-playback-processor',
        {
          processorOptions: {
            expectedSampleRate: actualSampleRate
          }
        }
      );

      audioPlaybackNode.connect(audioOutputContext.destination);

      audioPlaybackNode.port.onmessage = (event) => {
        const { type } = event.data;

        if (type === 'scrambling-detected') {
          console.error('🚨 SCRAMBLING DETECTED AT:', new Date().toISOString());
          addMessage('🚨 SCRAMBLING DETECTED! Saving report...', 'system');

          const report = {
            timestamp: new Date().toISOString(),
            ...event.data
          };

          if (window.voiceAPI && window.voiceAPI.saveScramblingReport) {
            window.voiceAPI.saveScramblingReport(report).then(() => {
              console.error('✅ Scrambling report saved');
              addMessage('✅ Report saved - AI will analyze automatically', 'system');
            }).catch(err => {
              console.error('❌ Failed to save report:', err);
            });
          }
        }

        if (type === 'buffer-state') {
          console.log(`📊 Buffer: ${event.data.utilization}% full (chunk #${event.data.chunkNumber}), maxAbs: ${event.data.maxAbsValue}`);
        }

        if (type === 'debug') {
          console.log(`[AudioWorklet] ${event.data.message}`, event.data);
        }

        if (type === 'playback-stopped') {
          console.log('🔇 Audio playback actually completed (buffer empty)');

          if (isInterrupting) {
            console.log('⏭️  Skipping auto-restart during interruption');
            return;
          }

          if ((isContinuousMode || autoRestartAfterResponse) && !pendingRestart && !isListening) {
            pendingRestart = true;

            console.log('⏱️  Waiting 1 second after playback completion before auto-restart...');

            setTimeout(async () => {
              const canRestart = (
                playbackFinished &&
                !isListening &&
                !isTTSPlaying &&
                !isAISpeaking &&
                !isInterrupting
              );

              if (canRestart) {
                console.log('🔄 Continuous Mode: Auto-restarting after playback completion...');
                lastRestartTime = Date.now();

                if (!wakeWordDetectionActive) {
                  console.log('[Wake Word] 🔄 Restarting continuous wake word detection for next activation');
                  try {
                    await startContinuousWakeWordDetection();
                    console.log('[Wake Word] ✅ Wake word detection restarted successfully');
                  } catch (error) {
                    console.error('[Wake Word] ❌ Failed to restart wake word detection:', error);
                  }
                }

                setStatus('Ready - Speak when ready', 'ready');
                await startListening();

                pendingRestart = false;
              } else {
                console.log('⏭️ Skipping auto-restart after playback - conditions not met');
                pendingRestart = false;
              }
            }, 1000);
          }
        } else if (type === 'playback-started') {
          console.log('▶️  Audio playback started');
        }
      };
    }

    if (audioOutputContext.state === 'suspended') {
      await audioOutputContext.resume();
    }

    console.log('✅ Audio output setup complete');

  } catch (error) {
    console.error('❌ Audio output setup failed:', error);
    throw error;
  }
}

/**
 * Start voice listening
 */
async function startListening() {
  if (isListening) {
    console.log('⚠️  Already listening, ignoring duplicate start request');
    return;
  }

  if (isTTSPlaying || isAISpeaking) {
    console.log('⚠️  AI is speaking, cannot start listening yet');
    return;
  }

  try {
    setStatus('Starting...', 'default');

    if (!audioContext) {
      await setupAudioInput();
    }

    if (!audioOutputContext) {
      await setupAudioOutput();
    }

    if (audioContext.state === 'suspended') {
      await audioContext.resume();
    }

    if (audioPlaybackNode) {
      audioPlaybackNode.port.postMessage({ type: 'reset' });
      console.log('✅ Playback buffer reset for new voice session');
    }

    if (audioWorkletNode) {
      audioWorkletNode.port.postMessage({ type: 'start' });
    }

    if (window.voiceAPI) {
      await window.voiceAPI.startListening();
    }

    isListening = true;
    if (micButton) {
      micButton.classList.add('active');
      const span = micButton.querySelector('span');
      if (span) {
        span.textContent = 'Stop Voice';
      }
    }
    setStatus('Listening...', 'listening');

    console.log('✅ Started listening');

  } catch (error) {
    console.error('❌ Failed to start listening:', error);
    addMessage(`Error: ${error.message}`, 'system');
    setStatus('Error', 'error');
  }
}

/**
 * Stop voice listening
 */
async function stopListening() {
  console.log('🔵 stopListening() called');

  try {
    if (audioWorkletNode) {
      audioWorkletNode.port.postMessage({ type: 'stop' });
    }

    if (window.voiceAPI && window.voiceAPI.endSpeech) {
      await window.voiceAPI.endSpeech();
    }

    isListening = false;

    if (micButton) {
      micButton.classList.remove('active');
      const span = micButton.querySelector('span');
      if (span) {
        span.textContent = 'Start Voice';
      }
    }

    setStatus('Processing...', 'default');

    if (processingTimeout) {
      clearTimeout(processingTimeout);
      processingTimeout = null;
    }

    // Load processing timeout from settings.json (was hardcoded: 10000ms)
    const processingTimeoutMs = await getTimeout('processing', 15000);
    
    processingTimeout = setTimeout(() => {
      const statusEl = document.getElementById('status');
      if (statusEl && statusEl.textContent === 'Processing...') {
        console.warn('⚠️ Processing timeout - resetting status');
        setStatus('Ready', 'ready');
        addMessage('No response received. Please try again.', 'system');
      }
      processingTimeout = null;
    }, processingTimeoutMs); // From settings.json (default: 15s)

  } catch (error) {
    console.error('❌ Failed to stop listening:', error);
    setStatus('Error', 'error');
  }
}

/**
 * Play TTS audio
 * CRITICAL FIX: Use ArrayBuffer when available to preserve 32-bit float precision
 * This prevents scratchy/static audio caused by precision loss in IPC serialization
 */
async function playTTSAudio(audioData) {
  try {
    if (!audioOutputContext || !audioPlaybackNode) {
      await setupAudioOutput();
    }
    
    // CRITICAL FIX: Resume AudioContext if suspended (browser autoplay policy)
    if (audioOutputContext && audioOutputContext.state === 'suspended') {
      console.log('[Audio] 🔄 AudioContext is suspended, attempting to resume...');
      try {
        await audioOutputContext.resume();
        console.log(`[Audio] ✅ AudioContext resumed - State: ${audioOutputContext.state}`);
      } catch (resumeError) {
        console.error('[Audio] ❌ Failed to resume AudioContext:', resumeError);
        console.error('[Audio] ⚠️ Audio playback may not work until user interacts with the page');
        // Don't return - still try to play audio in case it works
      }
    }

    let audioSamples;
    
    // High-precision path: Use ArrayBuffer if available (preserves 32-bit float precision)
    if (audioData.audioBuffer instanceof ArrayBuffer) {
      console.log('[Audio] ✅ Using high-precision ArrayBuffer path:', audioData.audioBuffer.byteLength, 'bytes');
      
      // CRITICAL FIX: Ensure 4-byte alignment for Float32Array (per Cartesia requirements)
      // Float32 = 4 bytes per sample, so byteLength must be multiple of 4
      const byteLength = audioData.audioBuffer.byteLength;
      const alignedByteLength = Math.floor(byteLength / 4) * 4; // Round down to nearest multiple of 4
      
      if (alignedByteLength === 0) {
        console.error('[Audio] ❌ ArrayBuffer too small (< 4 bytes) - cannot create Float32Array');
        return;
      }
      
      if (alignedByteLength < byteLength) {
        console.warn(`[Audio] ⚠️ ArrayBuffer not 4-byte aligned (${byteLength} bytes) - truncating to ${alignedByteLength} bytes`);
      }
      
      // Create properly aligned ArrayBuffer copy
      const alignedBuffer = new ArrayBuffer(alignedByteLength);
      const sourceView = new Uint8Array(audioData.audioBuffer, 0, alignedByteLength);
      const destView = new Uint8Array(alignedBuffer);
      destView.set(sourceView);
      
      // Now create Float32Array from aligned buffer (guaranteed 4-byte aligned)
      audioSamples = new Float32Array(alignedBuffer);
      
      // CRITICAL: Verify ArrayBuffer integrity - check for corruption
      if (audioSamples.length === 0) {
        console.error('[Audio] ❌ ArrayBuffer is empty after alignment!');
        return;
      }
      
      // Check for obvious corruption (all zeros, all NaN, etc.)
      let zeroCount = 0;
      let nanCount = 0;
      let infCount = 0;
      for (let i = 0; i < Math.min(100, audioSamples.length); i++) {
        if (audioSamples[i] === 0) zeroCount++;
        if (isNaN(audioSamples[i])) nanCount++;
        if (!isFinite(audioSamples[i])) infCount++;
      }
      
      if (nanCount > 0 || infCount > 0) {
        console.error(`[Audio] ❌ ArrayBuffer corruption detected! NaN: ${nanCount}, Inf: ${infCount}`);
      }
      
      if (zeroCount === Math.min(100, audioSamples.length)) {
        console.warn('[Audio] ⚠️ ArrayBuffer appears to be all zeros (silence)');
      }
    } 
    // Fallback path: Convert Array to Float32Array (may have precision loss)
    else if (audioData.audio) {
      console.log('[Audio] ⚠️ Using fallback Array path (may have precision loss):', audioData.audio.length, 'samples');
      audioSamples = new Float32Array(audioData.audio);
    } 
    else {
      console.error('❌ TTS playback error: No audio data provided', audioData);
      return;
    }
    
    console.log('[Audio] 📊 Audio samples prepared:', audioSamples.length, 'samples');
    
    // Check sample rate match
    const expectedSampleRate = audioData.sampleRate || 48000;
    const actualSampleRate = audioOutputContext.sampleRate;
    if (expectedSampleRate !== actualSampleRate) {
      console.warn(`[Audio] ⚠️ Sample rate mismatch: Audio is ${expectedSampleRate} Hz but AudioContext is ${actualSampleRate} Hz`);
      console.warn(`[Audio] ⚠️ Browser will resample, which may cause quality degradation`);
    }

    // CRITICAL FIX: Don't modify the original buffer - create a new one
    // Modifying the original can cause issues with ArrayBuffer transfer
    const processedSamples = new Float32Array(audioSamples.length);
    
    // CRITICAL FIX: Aggressive validation and clamping to prevent static/hissing
    // Normalize volume to 90% max to prevent clipping artifacts
    const maxVolume = 0.9;
    let maxSample = 0;
    let invalidCount = 0;
    let outOfRangeCount = 0;
    
    for (let i = 0; i < audioSamples.length; i++) {
      let sample = audioSamples[i];
      
      // Handle NaN and Infinity - replace with silence
      if (isNaN(sample) || !isFinite(sample)) {
        processedSamples[i] = 0;
        invalidCount++;
      } else {
        // CRITICAL FIX: Only clamp if actually out of range (prevents unnecessary quantization)
        // Don't clamp values that are already in valid range to avoid introducing artifacts
        const originalSample = sample;
        
        // Only clamp if actually out of range
        if (sample < -1.0 || sample > 1.0) {
          sample = Math.max(-1.0, Math.min(1.0, sample));
          outOfRangeCount++;
        }
        
        processedSamples[i] = sample;
        maxSample = Math.max(maxSample, Math.abs(sample));
      }
    }
    
    if (invalidCount > 0) {
      console.warn(`[Audio] ⚠️ Found ${invalidCount} invalid samples (NaN/Inf) - replaced with silence`);
    }
    if (outOfRangeCount > 0) {
      console.warn(`[Audio] ⚠️ Found ${outOfRangeCount} out-of-range samples - clamped to valid range`);
    }
    
    // Apply gentle normalization if needed (prevent clipping)
    if (maxSample > maxVolume) {
      const scale = maxVolume / maxSample;
      console.log(`[Audio] 📉 Normalizing audio (scale: ${scale.toFixed(3)}) to prevent clipping`);
      for (let i = 0; i < processedSamples.length; i++) {
        processedSamples[i] *= scale;
      }
    }
    
    // Log audio statistics (per Cartesia requirements - values outside [-1.0, 1.0] indicate corruption)
    if (maxSample > 0) {
      const rms = Math.sqrt(processedSamples.reduce((sum, s) => sum + s * s, 0) / processedSamples.length);
      console.log(`[Audio] 📊 Audio stats - Max: ${maxSample.toFixed(3)}, RMS: ${rms.toFixed(4)}, Samples: ${processedSamples.length}, Invalid: ${invalidCount}, OutOfRange: ${outOfRangeCount}`);
      
      // Warn if we detected corruption (per Cartesia requirements)
      if (outOfRangeCount > 0) {
        console.warn(`[Audio] ⚠️ CORRUPTION DETECTED: ${outOfRangeCount} out-of-range samples - indicates misalignment/corruption causing static`);
      }
    }

    // CRITICAL FIX: Create completely independent ArrayBuffer for transfer
    // Even though processedSamples has its own buffer, we create a final copy
    // to ensure absolute independence and prevent any potential transfer issues
    const finalBuffer = new ArrayBuffer(processedSamples.byteLength);
    const finalView = new Float32Array(finalBuffer);
    finalView.set(processedSamples);
    
    console.log('[Audio] 🎵 Sending audio chunk to playback processor:', processedSamples.length, 'samples');
    audioPlaybackNode.port.postMessage({
      type: 'audio-chunk',
      data: finalBuffer
    }, [finalBuffer]);
    console.log('[Audio] ✅ Audio chunk sent to playback processor');

  } catch (error) {
    console.error('❌ TTS playback error:', error);
  }
}

/**
 * Send text message
 */
async function sendTextMessage() {
  if (!textInput) {
    console.warn('⚠️ sendTextMessage called but textInput is null');
    return;
  }

  const text = textInput.value.trim();

  if (!text) return;

  addMessage(text, 'user');
  textInput.value = '';
  setStatus('Processing...', 'default');

  try {
    if (window.voiceAPI && window.voiceAPI.sendTextMessage) {
      await window.voiceAPI.sendTextMessage(text, false);
    }
  } catch (error) {
    console.error('❌ Failed to send message:', error);
    addMessage(`Error: ${error.message}`, 'system');
    setStatus('Error', 'error');
    
    if (processingTimeout) {
      clearTimeout(processingTimeout);
      processingTimeout = null;
    }
  }
}

/**
 * Setup continuous wake word detection
 */
async function setupWakeWordDetection() {
  try {
    console.log('[Wake Word] Setting up continuous wake word detection...');
    
    if (!window.voiceAPI) {
      console.warn('[Wake Word] ⚠️ voiceAPI not available');
      return;
    }
    
    // CRITICAL: Use wakeWordAPI for wake word events (dedicated API)
    // Fallback to voiceAPI for backward compatibility
    const wakeWordEventAPI = window.wakeWordAPI || window.voiceAPI;
    
    if (!wakeWordEventAPI) {
      console.warn('[Wake Word] ⚠️ Neither wakeWordAPI nor voiceAPI available for events');
      return;
    }

    wakeWordEventAPI.on('wake-word:initialized', async () => {
      console.log('[Wake Word] ✅ Service initialized - starting continuous detection...');
      await startContinuousWakeWordDetection();
    });

    wakeWordEventAPI.on('wake-word:detected', () => {
      console.log('[Wake Word] 🎯 Wake word detected!');
      setStatus('Wake Word Detected', 'listening');
    });

    wakeWordEventAPI.on('wake-word:activated', async () => {
      console.log('[Wake Word] ✅ Wake word activated - generating natural greeting...');
      
      setStatus('Wake Word Activated', 'listening');
      addMessage('🎯 Wake word detected - generating greeting...', 'system');
      
      wakeWordActivationTime = Date.now();
      console.log(`[Wake Word] Grace period active for ${WAKE_WORD_GRACE_PERIOD_MS}ms (ignoring empty transcripts)`);
      
      if (wakeWordDetectionActive) {
        console.log('[Wake Word] 🛑 Stopping continuous wake word detection (conversation starting)');
        stopContinuousWakeWordDetection();
      }
      
      try {
        const naturalPause = 250;
        console.log(`[Wake Word] ⏸️  Natural pause (${naturalPause}ms) before greeting...`);
        await new Promise(resolve => setTimeout(resolve, naturalPause));
        
        // CRITICAL FIX: Set TTS flags BEFORE greeting to prevent audio feedback loop
        // This ensures startListening() won't be called while TTS is playing
        // See: sCrAmBlE.md - Issue #6: Audio Feedback Loop Prevention
        console.log('[Wake Word] 🔊 Setting TTS flags to prevent audio feedback...');
        isTTSPlaying = true;
        isAISpeaking = true;
        playbackFinished = false;
        
        console.log('[Wake Word] 🎤 Generating natural greeting via Ollama...');
        if (window.voiceAPI && window.voiceAPI.generateWakeWordGreeting) {
          const greetingResult = await window.voiceAPI.generateWakeWordGreeting();
          
          if (greetingResult && greetingResult.success) {
            console.log(`[Wake Word] ✅ Greeting spoken: "${greetingResult.greeting}"`);
            addMessage(`💬 ${greetingResult.greeting}`, 'assistant');
            
            // CRITICAL FIX: Wait for TTS playback to complete BEFORE starting to listen
            // This prevents the microphone from picking up the TTS output (audio feedback loop)
            // The greeting is typically short (1-3 seconds), so we wait for playback-stopped event
            console.log('[Wake Word] ⏳ Waiting for greeting TTS playback to complete...');
            
            await new Promise((resolve) => {
              // Maximum wait time for greeting (5 seconds should be plenty for short greetings)
              const maxWaitMs = 5000;
              let resolved = false;
              
              const timeoutId = setTimeout(() => {
                if (!resolved) {
                  resolved = true;
                  console.log('[Wake Word] ⏰ Greeting playback timeout reached, proceeding...');
                  resolve();
                }
              }, maxWaitMs);
              
              // Listen for playback completion
              const playbackHandler = (event) => {
                if (event.data && event.data.type === 'playback-stopped' && !resolved) {
                  resolved = true;
                  clearTimeout(timeoutId);
                  console.log('[Wake Word] ✅ Greeting TTS playback complete');
                  // Small additional delay to ensure audio has fully stopped
                  setTimeout(resolve, 200);
                }
              };
              
              // Attach one-time listener to audio playback node
              if (audioPlaybackNode) {
                const originalHandler = audioPlaybackNode.port.onmessage;
                audioPlaybackNode.port.onmessage = (event) => {
                  // Call original handler first
                  if (originalHandler) {
                    originalHandler(event);
                  }
                  // Then check for playback-stopped
                  playbackHandler(event);
                };
              } else {
                // If no playback node, use timeout-based approach
                console.log('[Wake Word] ⚠️ No playback node, using timeout-based wait');
                setTimeout(() => {
                  if (!resolved) {
                    resolved = true;
                    clearTimeout(timeoutId);
                    resolve();
                  }
                }, 2000); // 2 second fallback for greeting length
              }
            });
          } else {
            console.warn('[Wake Word] ⚠️ Greeting generation failed:', greetingResult?.error);
          }
        }
        
        // Reset TTS flags after greeting completes
        console.log('[Wake Word] 🔇 Resetting TTS flags after greeting completion');
        isTTSPlaying = false;
        isAISpeaking = false;
        playbackFinished = true;
        
        if (!isListening) {
          console.log('[Wake Word] 🎧 Starting to listen for user input...');
          await startListening();
        }
      } catch (error) {
        console.error('[Wake Word] ❌ Error during greeting generation:', error);
        // Reset flags on error
        isTTSPlaying = false;
        isAISpeaking = false;
        playbackFinished = true;
        if (!isListening) {
          await startListening();
        }
      }
    });

    wakeWordEventAPI.on('wake-word:error', (error) => {
      console.error('[Wake Word] ❌ Error:', error);
      addMessage(`Wake Word Error: ${error.message || error}`, 'system');
      setStatus('Wake Word Error', 'error');
    });

    const checkWakeWordStatus = async (retryCount = 0, maxRetries = 5) => {
      try {
        // CRITICAL FIX: Use wakeWordAPI (dedicated API) instead of voiceAPI
        // wakeWordAPI is the correct API for wake word operations as defined in preload.cjs
        const api = window.wakeWordAPI;
        
        // Check if wakeWordAPI is available before calling
        if (!api || typeof api.checkWakeWordStatus !== 'function') {
          if (retryCount < maxRetries - 1) {
            // Silent retry - this is expected during initialization
            setTimeout(() => checkWakeWordStatus(retryCount + 1, maxRetries), 2000);
          } else {
            // Only warn after all retries exhausted - may not be critical
            console.log('[Wake Word] ⚠️ wakeWordAPI.checkWakeWordStatus not available (Porcupine may not be installed)');
          }
          return;
        }
        
        const status = await api.checkWakeWordStatus();
        
        if (status?.success && (status?.isInitialized || status?.initialized)) {
          if (!wakeWordDetectionActive) {
            console.log('[Wake Word] ✅ Service initialized but detection not active - starting detection...');
            await startContinuousWakeWordDetection();
          } else {
            console.log('[Wake Word] ✅ Service initialized and detection already active');
          }
        } else {
          // Service not ready yet - retry silently
          if (retryCount < maxRetries - 1) {
            setTimeout(() => checkWakeWordStatus(retryCount + 1, maxRetries), 2000);
          } else {
            // Silent failure - Porcupine may not be installed, which is optional
            console.log('[Wake Word] ⚠️ Service not initialized (Porcupine package may be missing)');
          }
        }
      } catch (error) {
        // Suppress expected initialization errors
        if (error.message && error.message.includes('Cannot read properties of undefined')) {
          // This is expected during initialization - retry silently
          if (retryCount < maxRetries - 1) {
            setTimeout(() => checkWakeWordStatus(retryCount + 1, maxRetries), 2000);
          }
          return;
        }
        
        // Only log unexpected errors
        if (retryCount >= maxRetries - 1) {
          console.error(`[Wake Word] ❌ Status check failed after all retries:`, error.message);
        } else {
          // Retry silently for other errors
          setTimeout(() => checkWakeWordStatus(retryCount + 1, maxRetries), 2000);
        }
      }
    };
    
    setTimeout(() => checkWakeWordStatus(), 1000);

    console.log('[Wake Word] ✅ Event listeners registered');
  } catch (error) {
    console.error('[Wake Word] ❌ Setup failed:', error);
  }
}

/**
 * Start continuous wake word detection
 */
async function startContinuousWakeWordDetection() {
  if (wakeWordDetectionActive) {
    console.log('[Wake Word] ⚠️ Already active, skipping...');
    return;
  }

  try {
    console.log('🎤 Setting up continuous wake word detection...');

    wakeWordMicStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        sampleRate: 16000,
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false
      }
    });

    wakeWordAudioContext = new AudioContext({ sampleRate: 16000 });
    console.log('[Wake Word] ✅ AudioContext created - sample rate:', wakeWordAudioContext.sampleRate, 'Hz');

    const processorUrl = await fetch('audio-capture-processor.js')
      .then(response => response.blob())
      .then(blob => URL.createObjectURL(blob));
    
    await wakeWordAudioContext.audioWorklet.addModule(processorUrl);
    URL.revokeObjectURL(processorUrl);

    wakeWordAudioWorkletNode = new AudioWorkletNode(
      wakeWordAudioContext,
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

    wakeWordAudioWorkletNode.port.onmessage = async (event) => {
      if (event.data.type === 'capture-started') {
        console.log('[Wake Word] ✅ AudioWorklet processor started capturing audio');
        return;
      }
      
      if (event.data.type === 'audio' && event.data.sendToWakeWord === true) {
        const audioData = event.data.audio;
        if (audioData && wakeWordDetectionActive) {
          try {
            // CRITICAL: Use wakeWordAPI (dedicated API) for wake word operations
            // Fallback to voiceAPI if wakeWordAPI not available (backward compatibility)
            const api = window.wakeWordAPI || window.voiceAPI;
            
            if (!api) {
              console.warn('[Wake Word] ⚠️ Neither wakeWordAPI nor voiceAPI available - skipping audio send');
              return;
            }
            
            if (typeof api.sendAudioToWakeWord !== 'function') {
              console.warn('[Wake Word] ⚠️ sendAudioToWakeWord not available - skipping audio send');
              return;
            }
            
            const result = await api.sendAudioToWakeWord(audioData);
            
            // Only log success if API call succeeded
            if (result && result.success !== false) {
              if (!window.wakeWordAudioLogCounter) window.wakeWordAudioLogCounter = 0;
              if (++window.wakeWordAudioLogCounter % 10 === 0) {
                console.log(`[Wake Word Audio] Sent ${window.wakeWordAudioLogCounter} chunks to Porcupine service`);
              }
            } else if (result && result.error) {
              // Suppress expected errors (API not available during initialization)
              if (!result.error.includes('not available')) {
                console.warn(`[Wake Word] ⚠️ Audio send failed: ${result.error}`);
              }
            }
          } catch (error) {
            // Suppress expected errors during initialization
            if (error.message && !error.message.includes('Cannot read properties of undefined')) {
              console.error('[Wake Word] ❌ Error sending audio:', error);
            }
          }
        }
      }
    };

    const source = wakeWordAudioContext.createMediaStreamSource(wakeWordMicStream);
    source.connect(wakeWordAudioWorkletNode);

    wakeWordAudioWorkletNode.port.postMessage({ type: 'start' });
    console.log('[Wake Word] ✅ Sent start message to AudioWorklet processor');
    
    wakeWordDetectionActive = true;
    
    console.log('✅ Continuous wake word detection started');

  } catch (error) {
    console.error('[Wake Word] ❌ Failed to start continuous detection:', error);
    wakeWordDetectionActive = false;
  }
}

/**
 * Stop continuous wake word detection
 */
function stopContinuousWakeWordDetection() {
  console.log('🛑 Stopping continuous wake word detection...');
  
  if (wakeWordAudioWorkletNode) {
    try {
      wakeWordAudioWorkletNode.port.postMessage({ type: 'stop' });
      wakeWordAudioWorkletNode.disconnect();
      wakeWordAudioWorkletNode = null;
    } catch (error) {
      console.error('[Wake Word] Error stopping AudioWorklet:', error);
    }
  }

  if (wakeWordMicStream) {
    try {
      wakeWordMicStream.getTracks().forEach(track => track.stop());
      wakeWordMicStream = null;
    } catch (error) {
      console.error('[Wake Word] Error stopping microphone stream:', error);
    }
  }

  if (wakeWordAudioContext) {
    try {
      wakeWordAudioContext.close().then(() => {
        console.log('[Wake Word] ✅ AudioContext closed');
      }).catch(error => {
        console.error('[Wake Word] Error closing AudioContext:', error);
      });
      wakeWordAudioContext = null;
    } catch (error) {
      console.error('[Wake Word] Error closing AudioContext:', error);
    }
  }

  wakeWordDetectionActive = false;
  console.log('✅ Continuous wake word detection stopped');
}

/**
 * Setup DOM event listeners
 */
function setupDOMEventListeners() {
  if (micButton) {
    micButton.addEventListener('click', async () => {
      if (!isListening) {
        await startListening();
      } else {
        await stopListening();
      }
    });
  } else {
    console.error('❌ CRITICAL: micButton not found - event listener not registered');
  }

  if (sendButton) {
    sendButton.addEventListener('click', sendTextMessage);
  } else {
    console.warn('⚠️ sendButton not found - event listener not registered');
  }

  if (textInput) {
    textInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendTextMessage();
      }
    });
  } else {
    console.warn('⚠️ textInput not found - event listener not registered');
  }

  if (devToolsButton) {
    devToolsButton.addEventListener('click', async () => {
      try {
        if (window.windowAPI && window.windowAPI.toggleDevTools) {
          await window.windowAPI.toggleDevTools();
        }
      } catch (error) {
        console.error('Failed to toggle DevTools:', error);
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'F12') {
      e.preventDefault();
      if (window.windowAPI && window.windowAPI.toggleDevTools) {
        window.windowAPI.toggleDevTools();
      }
    }
  });
}

/**
 * Voice API Event Handlers
 */
function setupEventListeners() {
  setupDOMEventListeners();

  if (!window.voiceAPI) {
    console.warn('Voice API not available');
    return;
  }

  window.voiceAPI.on('voice:stt:interim', (data) => {
    console.log('STT interim:', data.text);
  });

  window.voiceAPI.on('voice:stt:complete', async (data) => {
    console.log('📝 STT COMPLETE EVENT RECEIVED');
    console.log('Transcript:', data.transcript);
    
    const timeSinceWakeWord = wakeWordActivationTime > 0 ? Date.now() - wakeWordActivationTime : Infinity;
    const isEmpty = !data.transcript || data.transcript.trim().length === 0;
    const withinGracePeriod = timeSinceWakeWord < WAKE_WORD_GRACE_PERIOD_MS;
    
    if (isEmpty && withinGracePeriod && wakeWordActivationTime > 0) {
      console.log(`[Wake Word] ⏭️  Ignoring empty transcript within grace period (${timeSinceWakeWord}ms since wake word)`);
      wakeWordActivationTime = 0;
      return;
    }
    
    if (isEmpty && wakeWordActivationTime === 0 && wakeWordDetectionActive) {
      console.log('[Wake Word] ⏭️  Ignoring empty transcript from auto-started continuous listening');
      return;
    }
    
    if (!isEmpty) {
      wakeWordActivationTime = 0;
    }

    addMessage(data.transcript, 'user');
    setStatus('Processing...', 'default');

    if (isListening) {
      console.log('🛑 Final transcript received - stopping listening immediately');
      try {
        await stopListening();
        console.log('✅ stopListening() completed');
      } catch (error) {
        console.error('❌ stopListening() failed:', error);
      }
    }
  });

  window.voiceAPI.on('voice:ai:speaking', async (data) => {
    console.log('🎵 AI speaking:', data.text?.substring(0, 100));

    if (processingTimeout) {
      clearTimeout(processingTimeout);
      processingTimeout = null;
      console.log('  ✅ Processing timeout cleared - response received');
    }

    if (isListening && audioWorkletNode) {
      console.log('🔇 Stopping microphone to prevent audio feedback');
      audioWorkletNode.port.postMessage({ type: 'stop' });
      isListening = false;
    }

    const responseText = data.text || data.response || '';
    if (responseText) {
      addMessage(responseText, 'ai');
    }
    
    setStatus('Speaking...', 'speaking');

    isAISpeaking = true;
    isTTSPlaying = true;
    playbackFinished = false;
    pendingRestart = false;

    if (micButton) {
      micButton.classList.remove('active');
    }
  });

  if (window.voiceBridgeAPI) {
    window.voiceBridgeAPI.on('voice-bridge:ollama-token', (data) => {
      console.log('📝 Ollama token:', data.token);
    });

    window.voiceBridgeAPI.on('voice-bridge:ollama-sentence', (data) => {
      console.log('📝 Ollama sentence:', data.sentence);
    });
  }

  window.voiceAPI.on('voice:ai:done', () => {
    console.log('🔇 AI speech generation complete (TTS done)');

    isAISpeaking = false;
    isTTSPlaying = false;
    playbackFinished = true;

    console.log('⏳ Waiting for audio playback to complete naturally...');
  });

  window.voiceAPI.on('voice:tts:audio', async (data) => {
    console.log('[Audio] 🔊 Received TTS audio chunk:', {
      hasAudioBuffer: data.audioBuffer instanceof ArrayBuffer,
      audioBufferSize: data.audioBuffer?.byteLength,
      hasAudio: !!data.audio,
      audioLength: data.audio?.length,
      sampleRate: data.sampleRate,
      format: data.format
    });
    await playTTSAudio(data);
  });

  window.voiceAPI.on('voice:error', (error) => {
    console.error('Voice error:', error);

    if (processingTimeout) {
      clearTimeout(processingTimeout);
      processingTimeout = null;
      console.log('  ✅ Processing timeout cleared - error occurred');
    }

    addMessage(`Error: ${error.message || error}`, 'system');
    setStatus('Error', 'error');
    
    isAISpeaking = false;
    isTTSPlaying = false;
    playbackFinished = false;
    pendingRestart = false;
  });

  if (window.voiceBridgeAPI) {
    window.voiceBridgeAPI.on('voice-bridge:processing-started', () => {
      console.log('🔄 Processing started - Ollama generating response...');
      setStatus('Processing...', 'default');
    });

    window.voiceBridgeAPI.on('voice-bridge:pipeline-complete', () => {
      console.log('✅ Pipeline complete - full conversation turn finished');
    });

    window.voiceBridgeAPI.on('voice-bridge:pipeline-error', (error) => {
      console.error('❌ Pipeline error:', error);
      addMessage(`Pipeline Error: ${error.message || error}`, 'system');
      setStatus('Error', 'error');
    });

    window.voiceBridgeAPI.on('voice-bridge:model-changed', (data) => {
      console.log('🔄 Model changed:', data.model);
      addMessage(`Model switched to: ${data.model}`, 'system');
    });
  }

  if (window.ollamaAPI) {
    window.ollamaAPI.on('ollama:ready', () => {
      console.log('✅ Ollama service ready');
    });

    window.ollamaAPI.on('ollama:error', (error) => {
      console.error('❌ Ollama error:', error);
      addMessage(`Ollama Error: ${error.message || error}`, 'system');
    });
  }

  console.log('✅ Event listeners setup complete');
}

/**
 * Window state management for responsive UI
 */
function setupWindowStateListener() {
  if (!window.windowAPI || !window.windowAPI.onStateChanged) {
    console.warn('⚠️ Window API not available');
    return;
  }

  window.windowAPI.onStateChanged((state) => {
    console.log('🪟 Window state changed:', state);

    const body = document.body;
    body.classList.remove('window-collapsed', 'window-expanded', 'window-maximized');

    if (state.isCollapsed) {
      body.classList.add('window-collapsed');
    } else {
      body.classList.add('window-expanded');
    }

    if (state.isMaximized) {
      body.classList.add('window-maximized');
    }
  });

  if (window.windowAPI && window.windowAPI.isMaximized) {
    window.windowAPI.isMaximized().then((isMax) => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const isCollapsed = width < 1200 || height < 800;

      const body = document.body;

      if (isCollapsed) {
        body.classList.add('window-collapsed');
      } else {
        body.classList.add('window-expanded');
      }

      if (isMax) {
        body.classList.add('window-maximized');
      }
    });
  }
}

/**
 * Initialize on load
 */
window.addEventListener('DOMContentLoaded', () => {
  console.log('🚀 Voice AI Assistant - Fresh Start');
  
  initializeDOMElements();
  
  startTimeDisplay();
  setupEventListeners();
  setupWindowStateListener();
  initialize();
});

/**
 * Cleanup on unload
 */
window.addEventListener('beforeunload', async () => {
  try {
    stopContinuousWakeWordDetection();

    if (audioWorkletNode) {
      audioWorkletNode.port.postMessage({ type: 'stop' });
      audioWorkletNode.disconnect();
    }

    if (audioPlaybackNode) {
      audioPlaybackNode.disconnect();
    }

    if (micStream) {
      micStream.getTracks().forEach(track => track.stop());
    }

    if (audioContext) {
      await audioContext.close();
    }

    if (audioOutputContext) {
      await audioOutputContext.close();
    }

    if (window.voiceAPI && window.voiceAPI.close) {
      await window.voiceAPI.close();
    }

    console.log('✅ Cleanup complete');
  } catch (error) {
    console.error('❌ Cleanup error:', error);
  }
});
