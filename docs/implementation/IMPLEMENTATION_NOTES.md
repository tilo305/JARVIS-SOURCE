# Real-Time Implementation Notes

## ✅ Real-Time Features Implemented

### 1. **WebSocket-Based Voice Services**
- **CartesiaSTTWebSocket**: Real-time Speech-to-Text with WebSocket streaming
  - PCM_S16LE @ 16kHz audio format
  - Real-time transcript events (interim + final)
  - Auto-reconnection with exponential backoff
  - Event-driven architecture

- **CartesiaTTSWebSocket**: Real-time Text-to-Speech with WebSocket streaming
  - PCM_F32LE @ 48kHz audio format
  - Real-time audio chunk streaming
  - Byte accumulation for non-4-byte-aligned chunks
  - Sample validation and clamping

- **CartesiaBidirectionalClient**: Unified real-time voice pipeline
  - Parallel STT/TTS connection management
  - Real-time event forwarding
  - Interruption handling

### 2. **Streaming LLM Responses**
- **AgenticOllamaService**: Real-time streaming chat
  - Async generator for streaming responses
  - TTFB (Time To First Byte) tracking
  - Real-time chunk emission
  - Non-blocking streaming

### 3. **Voice Bridge Service**
- **VoiceBridgeService**: Real-time voice pipeline orchestration
  - Real-time transcript handling
  - Streaming LLM responses
  - Turn eagerness delay (500ms)
  - Inactivity timeout (30s)
  - Progressive error escalation
  - Event-driven architecture

### 4. **Wake Word Detection**
- **PorcupineWakeWordService**: Real-time wake word detection
  - Frame-based audio processing (512 samples)
  - Frame accumulator for partial chunks
  - Real-time event emission
  - Int16 PCM @ 16kHz format

### 5. **IPC Communication**
- **Real-time event forwarding**: All services emit events
- **Streaming support**: IPC handlers support async generators
- **Non-blocking**: All operations are async and non-blocking

## 🔄 Real-Time Flow

### Voice Pipeline (Real-Time)
```
User Speech (Microphone)
  ↓ [Real-time audio streaming]
Cartesia STT WebSocket
  ↓ [Real-time transcript events]
VoiceBridgeService.handleTranscript()
  ↓ [Streaming LLM response]
AgenticOllamaService.chat() [async generator]
  ↓ [Real-time text chunks]
Cartesia TTS WebSocket
  ↓ [Real-time audio chunks]
Audio Playback
```

### Streaming LLM Response
```
User Message
  ↓
AgenticOllamaService.chat(stream: true)
  ↓ [Async generator]
handleStreamingResponse()
  ↓ [Real-time chunks]
yield { content, done, full }
  ↓ [IPC events]
Renderer Process (Real-time display)
```

## ⚡ Performance Optimizations

1. **Non-blocking operations**: All async/await
2. **Event-driven**: No polling, all event-based
3. **Streaming by default**: LLM responses stream in real-time
4. **Frame accumulation**: Handles partial audio chunks
5. **Byte alignment**: Proper handling of non-aligned audio data

## 🎯 Real-Time Requirements Met

✅ **WebSocket connections**: Real-time bidirectional communication
✅ **Streaming responses**: LLM responses stream token-by-token
✅ **Event-driven architecture**: All services use EventEmitter
✅ **Non-blocking I/O**: All operations are async
✅ **Audio streaming**: Real-time audio processing
✅ **Interim transcripts**: Real-time partial transcript updates
✅ **TTFB tracking**: Time-to-first-byte measurement
✅ **Interruption handling**: Can interrupt ongoing operations

## 📝 Notes

- All services extend `EventEmitter` for real-time events
- Streaming is the default for LLM responses
- Audio processing handles partial chunks correctly
- IPC communication uses events for real-time updates
- No blocking operations in the voice pipeline

