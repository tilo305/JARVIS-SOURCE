# Microphone to AudioWorklet Connection Fix Guide

## Critical Connection Points

The microphone must be connected through these steps:

### 1. Microphone Access ✅
```javascript
micStream = await navigator.mediaDevices.getUserMedia({
  audio: {
    channelCount: 1,
    sampleRate: 48000,
    echoCancellation: true,  // CRITICAL: Prevents echo feedback
    noiseSuppression: true,  // Better audio quality
    autoGainControl: false   // CRITICAL: Prevents clipping/static
  }
});
```

### 2. AudioContext Creation ✅
```javascript
audioContext = new AudioContext({ sampleRate: 48000 });

// CRITICAL: Resume if suspended (browser autoplay policy)
if (audioContext.state === 'suspended') {
  await audioContext.resume();
}
```

### 3. AudioWorklet Module Loading ✅
```javascript
await audioContext.audioWorklet.addModule('audio-capture-processor.js');

// CRITICAL: Wait for module registration
await new Promise(resolve => setTimeout(resolve, 50));
```

### 4. AudioWorkletNode Creation ✅
```javascript
audioWorkletNode = new AudioWorkletNode(audioContext, 'audio-capture-processor', {
  numberOfInputs: 1,
  numberOfOutputs: 0,  // CRITICAL: No output prevents echo
  channelCount: 1
});
```

### 5. Message Handler Setup ✅
```javascript
audioWorkletNode.port.onmessage = (event) => {
  switch (event.data.type) {
    case 'audio':
      // CRITICAL: Send audio to backend via IPC
      if (window.voiceAPI) {
        window.voiceAPI.sendAudio(event.data.audio);
      }
      break;
    case 'speech-started':
      console.log('🗣️ Speech started');
      break;
    case 'speech-ended':
      console.log('🤫 Silence detected');
      if (window.voiceAPI) {
        window.voiceAPI.endSpeech();
      }
      break;
  }
};
```

### 6. Audio Graph Connection ✅
```javascript
// CRITICAL: Create source from microphone stream
const source = audioContext.createMediaStreamSource(micStream);

// CRITICAL: Connect source to AudioWorkletNode
source.connect(audioWorkletNode);

// CRITICAL: DO NOT connect to destination (prevents echo)
```

### 7. Start Processor ✅
```javascript
// CRITICAL: Start the processor to begin capturing
audioWorkletNode.port.postMessage({ type: 'start' });
```

## Complete setupAudioInput Function

```javascript
async function setupAudioInput() {
  try {
    console.log('🎤 Setting up audio input...');
    
    // Step 1: Get microphone stream
    micStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        sampleRate: 48000,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: false
      }
    });
    
    // Step 2: Create AudioContext
    audioContext = new AudioContext({ sampleRate: 48000 });
    
    // Step 3: Resume if suspended
    if (audioContext.state === 'suspended') {
      console.log('⚠️ AudioContext suspended, resuming...');
      await audioContext.resume();
      console.log('✅ AudioContext resumed, state:', audioContext.state);
    }
    
    // Step 4: Load AudioWorklet module
    await audioContext.audioWorklet.addModule('audio-capture-processor.js');
    
    // Step 5: Wait for module registration
    await new Promise(resolve => setTimeout(resolve, 50));
    
    // Step 6: Create AudioWorkletNode
    audioWorkletNode = new AudioWorkletNode(audioContext, 'audio-capture-processor', {
      numberOfInputs: 1,
      numberOfOutputs: 0,
      channelCount: 1
    });
    
    // Step 7: Setup message handler
    audioWorkletNode.port.onmessage = (event) => {
      switch (event.data.type) {
        case 'audio':
          if (window.voiceAPI) {
            window.voiceAPI.sendAudio(event.data.audio);
          }
          break;
        case 'speech-started':
          console.log('🗣️ Speech started');
          break;
        case 'speech-ended':
          console.log('🤫 Silence detected');
          if (window.voiceAPI) {
            window.voiceAPI.endSpeech();
          }
          break;
        case 'error':
          console.error('AudioWorklet error:', event.data.error);
          break;
      }
    };
    
    // Step 8: Create source and connect
    const source = audioContext.createMediaStreamSource(micStream);
    source.connect(audioWorkletNode);
    
    // Step 9: Start processor (optional - can be started later)
    // audioWorkletNode.port.postMessage({ type: 'start' });
    
    console.log('✅ Audio input setup complete');
    
  } catch (error) {
    console.error('❌ Audio input setup failed:', error);
    throw error;
  }
}
```

## startListening Function

```javascript
async function startListening() {
  if (isListening) {
    console.log('⚠️ Already listening');
    return;
  }
  
  try {
    // Ensure audio input is set up
    if (!audioContext) {
      await setupAudioInput();
    }
    
    // CRITICAL: Resume AudioContext if suspended
    if (audioContext.state === 'suspended') {
      await audioContext.resume();
    }
    
    // CRITICAL: Start the processor
    if (audioWorkletNode) {
      audioWorkletNode.port.postMessage({ type: 'start' });
    }
    
    // CRITICAL: Start listening via voice API
    if (window.voiceAPI) {
      await window.voiceAPI.startListening();
    }
    
    isListening = true;
    console.log('✅ Started listening');
    
  } catch (error) {
    console.error('❌ Failed to start listening:', error);
    throw error;
  }
}
```

## Common Issues & Fixes

### Issue: AudioContext is suspended
**Symptom:** No audio chunks received
**Fix:** 
```javascript
if (audioContext.state === 'suspended') {
  await audioContext.resume();
}
```

### Issue: Processor not started
**Symptom:** No audio chunks received
**Fix:**
```javascript
audioWorkletNode.port.postMessage({ type: 'start' });
```

### Issue: Source not connected
**Symptom:** No audio chunks received
**Fix:**
```javascript
const source = audioContext.createMediaStreamSource(micStream);
source.connect(audioWorkletNode);
```

### Issue: AudioWorkletNode connected to destination
**Symptom:** Echo/feedback
**Fix:**
```javascript
// Ensure numberOfOutputs: 0
audioWorkletNode = new AudioWorkletNode(audioContext, 'audio-capture-processor', {
  numberOfInputs: 1,
  numberOfOutputs: 0,  // CRITICAL
  channelCount: 1
});
```

### Issue: voiceAPI not available
**Symptom:** Audio chunks received but not sent to backend
**Fix:**
```javascript
// Ensure voiceAPI is initialized before setupAudioInput
if (window.voiceAPI) {
  await window.voiceAPI.initialize();
}
```

## Verification Checklist

- [ ] Microphone stream obtained successfully
- [ ] AudioContext created and running (not suspended)
- [ ] AudioWorklet module loaded
- [ ] AudioWorkletNode created
- [ ] Message handler set up
- [ ] Source node created from mic stream
- [ ] Source connected to AudioWorkletNode
- [ ] Processor started (if listening)
- [ ] Audio chunks received in message handler
- [ ] voiceAPI.sendAudio() called with audio chunks
- [ ] IPC handler receives audio in backend

## Testing

Use the verifier tool:
```javascript
microphoneAudioworkletVerifier.start()
```

This will verify all connection points and report any issues.

