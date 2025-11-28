# AudioWorklet Implementation

**REAL-TIME LIVE AUDIO PROCESSING** - Complete AudioWorklet implementation for JARVIS voice assistant.

All implementations are **LIVE, REAL-TIME, STREAMING** with no batch or offline processing:
- ✅ Real-time microphone capture (streaming)
- ✅ Real-time audio playback (streaming chunks)
- ✅ Real-time Voice Activity Detection (VAD)
- ✅ Real-time wake word detection
- ✅ Ultra-low latency (2.67ms quanta)
- ❌ No file-based processing
- ❌ No batch processing
- ❌ No offline rendering

## Files Created

### Core AudioWorklet Processors

**Location:** `public/` (per PROJECT-STRUCTURE-FILE-LOCATION-GUIDE.md)

1. **`public/audio-capture-processor.js`** - AudioWorklet processor for capturing microphone audio
   - Resamples from 48kHz to 16kHz
   - Converts Float32 to Int16 PCM
   - Voice Activity Detection (VAD) with configurable thresholds
   - Automatic speech start/end detection
   - Supports wake word detection mode
   - ✅ **CRITICAL FIXES:**
     - Echo prevention: Outputs silence to prevent feedback loops
     - Flush on stop: Flushes remaining buffer data when capture stops

2. **`public/audio-playback-processor.js`** - AudioWorklet processor for playing TTS audio
   - Circular buffer (40 seconds @ 48kHz)
   - Ultra-low latency playback (starts at 128 samples ≈ 2.67ms)
   - Scrambling detection (NaN, Infinity, out-of-range values)
   - Buffer overflow protection
   - Automatic playback state management

### Main Thread Integration

3. **`utils/audio-manager.js`** - Main thread audio management class
   - Sets up and manages AudioWorklet processors
   - Handles audio input/output initialization
   - Wake word detection setup
   - VAD configuration
   - Event handling and callbacks
   - Resource cleanup

### Testing & Examples

4. **`audio-worklet.test.js`** - Jest test suite
   - Unit tests for capture processor
   - Unit tests for playback processor
   - Resampling accuracy tests
   - PCM conversion tests
   - Buffer management tests
   - Performance tests

5. **`audio-usage-example.js`** - Usage examples
   - Complete initialization workflow
   - Event handler setup
   - VAD configuration
   - Recording and playback examples

## Features

### Audio Capture Processor

- ✅ **Voice Activity Detection (VAD)**
  - Automatic speech start/end detection
  - Configurable silence threshold (0.005-0.03 RMS)
  - Configurable silence duration (default: 3000ms)
  - Real-time RMS-based detection
  - Debug mode for monitoring

- ✅ **Audio Processing**
  - Resampling: 48kHz → 16kHz
  - Format conversion: Float32 → Int16 PCM
  - Immediate audio sending (not gated by VAD)
  - VAD only controls auto-finalization

- ✅ **Wake Word Support**
  - Separate processor instance for wake word detection
  - Continuous audio streaming
  - Flagged audio routing

### Audio Playback Processor

- ✅ **Ultra-Low Latency**
  - Auto-starts at 128 samples (~2.67ms @ 48kHz)
  - Circular buffer: 1,920,000 samples (40 seconds)

- ✅ **Quality Assurance**
  - Scrambling detection (NaN, Infinity, out-of-range)
  - Buffer overflow protection
  - Buffer state monitoring
  - Automatic cleanup

## Usage

### Basic Setup

```javascript
import { AudioManager } from './audio-manager.js';

// Create audio manager
const audioManager = new AudioManager();

// Set up event handlers
audioManager.onAudioData = (audioData, metadata) => {
  // Send audio to backend
  sendAudioToBackend(audioData);
};

audioManager.onSpeechStarted = (data) => {
  console.log('Speech started');
};

audioManager.onSpeechEnded = (data) => {
  console.log('Speech ended');
};

// Initialize
await audioManager.setupAudioInput();
await audioManager.setupAudioOutput();

// Start capturing
audioManager.startCapture();
```

### VAD Configuration

```javascript
// Enable VAD (enabled by default)
audioManager.enableVAD();

// Set silence threshold (0.005-0.03 range)
audioManager.setVADThreshold(0.01);

// Set silence duration (ms)
audioManager.setVADDuration(3000);

// Enable debug mode
audioManager.enableDebug(100); // Report every 100ms
```

### Playback

```javascript
// Send TTS audio chunk (Float32Array @ 48kHz)
audioManager.sendAudioChunkToPlayback(audioChunk);

// Reset playback buffer
audioManager.resetPlaybackBuffer();
```

### Wake Word Detection

```javascript
// Start continuous wake word detection
await audioManager.startContinuousWakeWordDetection();

// Handle wake word audio
audioManager.onWakeWordAudio = async (audioData) => {
  await detectWakeWord(audioData);
};
```

## Technical Specifications

### Audio Capture
- **Input Sample Rate:** 48kHz (browser default)
- **Target Sample Rate:** 16kHz (STT and wake word)
- **Resample Ratio:** 3:1 (48kHz → 16kHz)
- **Format:** Int16 PCM (pcm_s16le)
- **Buffer Size:** 4096 samples (~85ms @ 48kHz)
- **VAD Threshold:** 0.01 RMS (configurable)
- **VAD Silence Duration:** 3000ms (3 seconds)

### Audio Playback
- **Sample Rate:** 48kHz
- **Format:** Float32 PCM
- **Buffer Size:** 1,920,000 samples (40 seconds)
- **Auto-Start Threshold:** 128 samples (~2.67ms)
- **Quantum Size:** 128 samples per AudioWorklet process call

## Message Protocol

### Capture Processor Messages

**Processor → Main Thread:**
- `{ type: 'audio', audio: ArrayBuffer, sampleRate: 16000, format: 'pcm_s16le' }`
- `{ type: 'speech-started', timestamp, rms, speechDuration }`
- `{ type: 'speech-ended', timestamp, silenceDuration, speechDuration, rms }`
- `{ type: 'vad-debug', rms, threshold, isSpeech, isSpeechActive, timestamp }`

**Main Thread → Processor:**
- `{ type: 'start' }`
- `{ type: 'stop' }`
- `{ type: 'enable-vad' }`
- `{ type: 'disable-vad' }`
- `{ type: 'set-vad-threshold', threshold: number }`
- `{ type: 'set-vad-duration', duration: number }`

### Playback Processor Messages

**Processor → Main Thread:**
- `{ type: 'playback-started', bufferLength, threshold }`
- `{ type: 'playback-stopped' }`
- `{ type: 'buffer-state', ... }`
- `{ type: 'scrambling-detected', ... }`
- `{ type: 'warning', message, dropped? }`

**Main Thread → Processor:**
- `{ type: 'audio-chunk', data: ArrayBuffer }`
- `{ type: 'reset' }`

## Testing

Run the test suite:

```bash
npm test
```

Or with coverage:

```bash
npm run test:coverage
```

## Critical Implementation Notes

1. **Module Registration Delay**: Always wait 50ms after `addModule()` before creating `AudioWorkletNode` to prevent race conditions.

2. **VAD Behavior**: Audio is sent immediately when capturing starts. VAD only controls auto-finalization (ending speech after silence).

3. **Buffer Sizes**: Playback buffer is sized for 40 seconds (1,920,000 samples @ 48kHz) to prevent wraparound collisions during long responses.

4. **Ultra-Low Latency**: Playback auto-starts at 128 samples (one AudioWorklet quantum) for minimal latency.

5. **Global Variables**: In AudioWorklet processors, use `sampleRate`, `currentTime`, and `currentFrame` directly - never redeclare them.

6. **Echo Prevention**: Capture processor explicitly outputs silence to prevent microphone input from playing through speakers (prevents feedback loops).

7. **Buffer Flush**: Capture processor flushes remaining buffered audio when stop command is received to prevent data loss.

## Integration with Electron

For Electron applications, ensure the AudioWorklet processor files are accessible to the renderer process. Place them in a public directory or serve them via the main process.

Example in `main.js`:

```javascript
mainWindow.loadFile('index.html', {
  query: { /* ... */ }
});
```

And in `index.html`:

```html
<script src="audio-manager.js"></script>
```

## Troubleshooting

### Audio not capturing
- Check microphone permissions
- Verify AudioContext is not suspended
- Check browser console for errors

### Playback issues
- Verify audio chunks are Float32Array at 48kHz
- Check for scrambling detection warnings
- Monitor buffer state messages

### VAD not working
- Adjust silence threshold (try 0.005-0.03)
- Increase silence duration for natural pauses
- Enable debug mode to monitor RMS values

## License

MIT

