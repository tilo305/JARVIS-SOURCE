/**
 * Audio Manager Usage Example
 * Demonstrates how to use the AudioManager class
 */

// Example usage of AudioManager

async function initializeAudio() {
  // Create audio manager instance
  const audioManager = new AudioManager();

  // Set up event handlers
  audioManager.onAudioData = (audioData, metadata) => {
    console.log('Received audio data:', {
      sampleRate: metadata.sampleRate,
      format: metadata.format,
      size: audioData.byteLength
    });
    // Send audio to your backend/API
    // sendAudioToBackend(audioData);
  };

  audioManager.onSpeechStarted = (data) => {
    console.log('Speech started:', data);
    // Update UI to show recording
  };

  audioManager.onSpeechEnded = (data) => {
    console.log('Speech ended:', data);
    // Update UI to show processing
  };

  audioManager.onPlaybackStarted = () => {
    console.log('Playback started');
    // Update UI to show playing
  };

  audioManager.onPlaybackStopped = () => {
    console.log('Playback stopped');
    // Update UI to show ready
  };

  audioManager.onScramblingDetected = (data) => {
    console.error('Audio scrambling detected:', data);
    // Handle audio corruption
  };

  audioManager.onWakeWordAudio = async (audioData) => {
    console.log('Wake word audio received');
    // Send to wake word detection service
    // await detectWakeWord(audioData);
  };

  try {
    // Initialize audio input
    await audioManager.setupAudioInput();
    console.log('Audio input initialized');

    // Initialize audio output
    await audioManager.setupAudioOutput();
    console.log('Audio output initialized');

    // Optionally start wake word detection
    // await audioManager.startContinuousWakeWordDetection();
    // console.log('Wake word detection started');

    return audioManager;
  } catch (error) {
    console.error('Failed to initialize audio:', error);
    throw error;
  }
}

// Example: Start capturing audio
async function startRecording(audioManager) {
  audioManager.startCapture();
  console.log('Recording started');
}

// Example: Stop capturing audio
async function stopRecording(audioManager) {
  audioManager.stopCapture();
  console.log('Recording stopped');
}

// Example: Play TTS audio
function playTTSAudio(audioManager, audioChunk) {
  // audioChunk should be Float32Array at 48kHz
  audioManager.sendAudioChunkToPlayback(audioChunk);
}

// Example: Reset playback
function resetPlayback(audioManager) {
  audioManager.resetPlaybackBuffer();
  console.log('Playback buffer reset');
}

// Example: Configure VAD
function configureVAD(audioManager) {
  // Enable VAD (enabled by default)
  audioManager.enableVAD();

  // Set silence threshold (0.005-0.03 range)
  audioManager.setVADThreshold(0.01);

  // Set silence duration (ms)
  audioManager.setVADDuration(3000); // 3 seconds

  // Enable debug mode
  audioManager.enableDebug(100); // Report every 100ms
}

// Example: Complete workflow
async function completeAudioWorkflow() {
  try {
    // 1. Initialize audio
    const audioManager = await initializeAudio();

    // 2. Configure VAD
    configureVAD(audioManager);

    // 3. Start capturing
    startRecording(audioManager);

    // 4. Audio will be automatically sent via onAudioData callback
    // 5. Speech start/end events will be handled via callbacks

    // 6. When TTS audio arrives, play it
    // playTTSAudio(audioManager, ttsAudioChunk);

    // 7. Cleanup when done
    // await audioManager.cleanup();

    return audioManager;
  } catch (error) {
    console.error('Audio workflow failed:', error);
  }
}

// Export for use in modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    initializeAudio,
    startRecording,
    stopRecording,
    playTTSAudio,
    resetPlayback,
    configureVAD,
    completeAudioWorkflow
  };
}

// Make available globally if needed
if (typeof window !== 'undefined') {
  window.audioExamples = {
    initializeAudio,
    startRecording,
    stopRecording,
    playTTSAudio,
    resetPlayback,
    configureVAD,
    completeAudioWorkflow
  };
}

