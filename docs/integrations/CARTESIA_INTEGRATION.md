# Cartesia Integration - Complete Architecture

## Overview
This document describes the complete integration of Cartesia (STT/TTS) with Ollama (AI) and the frontend/backend.

## Integration Flow

### 1. Audio Input (Frontend → Cartesia STT)
```
Frontend AudioWorklet → sends audio chunks → IPC → Backend → Cartesia STT WebSocket
```

### 2. Speech-to-Text (Cartesia STT → VoiceBridge)
```
Cartesia STT receives audio → processes → emits 'transcript-final'
→ Cartesia BidirectionalClient forwards event
→ VoiceBridge receives 'transcript-final' event
→ VoiceBridge.handleTranscript() processes transcript
```

### 3. AI Processing (VoiceBridge → Ollama)
```
VoiceBridge receives transcript → calls Ollama.chat(transcript, { stream: true })
→ Ollama processes with streaming enabled
→ Ollama emits real-time events:
  - 'ttfb' (Time To First Byte)
  - 'token' (each token as it arrives)
  - 'sentence' (complete sentences for TTS)
  - 'complete' (full response complete)
  - 'response' (full response with metrics)
```

### 4. Text-to-Speech (Ollama → Cartesia TTS)
```
Ollama emits 'sentence' events → VoiceBridge receives them
→ VoiceBridge sends sentences to Cartesia TTS via speak()
→ Cartesia TTS generates audio chunks
→ Cartesia emits 'audio-chunk' events
→ VoiceBridge forwards to frontend
```

### 5. Audio Output (Cartesia TTS → Frontend)
```
Cartesia TTS emits 'audio-chunk' → VoiceBridge forwards via IPC
→ Frontend receives 'voice:tts:audio' events
→ Frontend plays audio via AudioWorklet
```

## Event Flow Diagram

```
┌─────────────┐
│  Frontend   │
│ AudioWorklet│
└──────┬──────┘
       │ audio chunks
       ▼
┌──────────────────────┐
│   IPC Layer          │
│   (preload.js)       │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐      ┌──────────────────┐
│  Cartesia STT        │─────▶│  transcript-final│
│  WebSocket           │      │  event           │
└──────┬───────────────┘      └──────────────────┘
       │                              │
       │                              ▼
       │                    ┌──────────────────────┐
       │                    │ VoiceBridge Service  │
       │                    │ handleTranscript()   │
       │                    └──────────┬───────────┘
       │                               │
       │                               ▼
       │                    ┌──────────────────────┐
       │                    │ Ollama Service       │
       │                    │ chat(stream: true)   │
       │                    └──────────┬───────────┘
       │                               │
       │                    ┌──────────┴───────────┐
       │                    │                       │
       │            ┌───────▼────────┐    ┌────────▼──────┐
       │            │ sentence events│    │ token events  │
       │            └───────┬────────┘    └────────┬──────┘
       │                    │                      │
       │                    └──────────┬───────────┘
       │                               │
       │                               ▼
       │                    ┌──────────────────────┐
       │                    │ Cartesia TTS         │
       │                    │ speak(sentence)      │
       │                    └──────────┬───────────┘
       │                               │
       │                    ┌──────────┴───────────┐
       │                    │ audio-chunk events   │
       │                    └──────────┬───────────┘
       │                               │
       │                               ▼
       │                    ┌──────────────────────┐
       │                    │ Frontend AudioOutput │
       │                    │ AudioWorklet         │
       │                    └──────────────────────┘
```

## Key Components

### Backend Services

1. **CartesiaBidirectionalClient** (`services/cartesia/bidirectional-client.js`)
   - Manages STT and TTS WebSocket connections
   - Forwards events from STT/TTS clients
   - Events: `transcript-interim`, `transcript-final`, `audio-chunk`, `tts-generating`, `tts-done`

2. **VoiceBridgeService** (`services/ai/voice-bridge-service.js`)
   - Orchestrates the complete voice AI pipeline
   - Listens to Cartesia transcript events
   - Processes transcripts with Ollama
   - Sends responses to Cartesia TTS
   - Forwards all events to frontend
   - Events: `voice:stt:interim`, `voice:stt:complete`, `voice:ai:speaking`, `voice:tts:audio`, `voice:ai:done`

3. **AgenticOllamaService** (`services/ai/agentic-ollama-service.js`)
   - Processes user queries with AI
   - Supports streaming responses
   - Emits real-time events: `ttfb`, `token`, `sentence`, `complete`, `response`

### IPC Handlers

1. **Cartesia IPC Handlers** (`ipc/cartesia-ipc-handlers.js`)
   - `cartesia:connect` - Initialize Cartesia connections
   - `cartesia:stt:start` - Start listening
   - `cartesia:stt:stop` - Stop listening
   - `cartesia:send-audio` - Send audio chunks to STT
   - `cartesia:tts:speak` - Generate speech
   - Forwards events: `cartesia:transcript`, `cartesia:audio`, `cartesia:tts-generating`, `cartesia:tts-done`

2. **Voice Bridge IPC Handlers** (`ipc/voice-bridge-ipc-handlers.js`)
   - `voice-bridge:initialize` - Initialize voice bridge
   - `voice-bridge:start-listening` - Start voice listening
   - `voice-bridge:stop-listening` - Stop voice listening
   - `voice-bridge:process-text` - Process text message
   - `voice-bridge:interrupt` - Interrupt current speech
   - Forwards events: `voice-bridge:transcript`, `voice-bridge:response`, `voice-bridge:lifecycle`, `voice-bridge:error`

3. **Ollama IPC Handlers** (`ipc/ollama-ipc-handlers.js`)
   - `ollama:chat` - Send message to Ollama (supports streaming)
   - `ollama:list-models` - List available models
   - `ollama:switch-model` - Switch model
   - Forwards events: `ollama:stream-chunk`, `ollama:token`, `ollama:sentence`, `ollama:complete`

### Frontend APIs

1. **voiceAPI** (`preload.js`)
   - Unified API for voice interactions
   - Methods: `initialize()`, `startListening()`, `sendAudio()`, `interrupt()`, `sendTextMessage()`
   - Events: `voice:stt:interim`, `voice:stt:complete`, `voice:ai:speaking`, `voice:tts:audio`, `voice:ai:done`

2. **cartesiaAPI** (`preload.js`)
   - Direct Cartesia API access
   - Methods: `connect()`, `startListening()`, `speak()`, `cancelSpeech()`
   - Events: `cartesia:transcript`, `cartesia:audio`

3. **ollamaAPI** (`preload.js`)
   - Direct Ollama API access
   - Methods: `chat()`, `listModels()`, `switchModel()`
   - Events: `ollama:stream-chunk`, `ollama:token`, `ollama:sentence`

## Event Name Mapping

### Backend → Frontend Event Channels

| Backend Event | IPC Channel | Frontend Event |
|---------------|-------------|----------------|
| `transcript-final` | `cartesia:transcript` | `voice:stt:interim` (interim) |
| `voice:stt:complete` | `voice-bridge:transcript` | `voice:stt:complete` |
| `voice:ai:speaking` | `voice-bridge:response` | `voice:ai:speaking` |
| `audio-chunk` | `cartesia:audio` | `voice:tts:audio` |
| `voice:ai:done` | `voice-bridge:response` | `voice:ai:done` |

## Initialization Order

1. **Ollama Service** - Initialize first (needed by VoiceBridge)
2. **Cartesia Service** - Initialize second (needed by VoiceBridge)
3. **Voice Bridge Service** - Initialize last (depends on both)

## Real-Time Streaming Features

### Enabled Features:
- ✅ Real-time STT transcription (interim results)
- ✅ Real-time Ollama token streaming
- ✅ Real-time sentence-based TTS (sentences spoken as they complete)
- ✅ Ultra-low latency audio playback
- ✅ Event-driven architecture throughout

### Streaming Flow:
1. User speaks → Audio chunks sent to Cartesia STT
2. STT processes → Interim transcripts forwarded to frontend
3. User stops → Final transcript sent to VoiceBridge
4. VoiceBridge → Sends to Ollama with `stream: true`
5. Ollama streams tokens → Sentences detected
6. Each sentence → Immediately sent to Cartesia TTS
7. TTS generates audio → Audio chunks streamed to frontend
8. Frontend plays audio → Real-time playback

## Configuration

### Environment Variables:
- `CARTESIA_API_KEY` - Cartesia API key
- `CARTESIA_VOICE_ID` - Voice ID for TTS
- `CARTESIA_STT_MODEL` - STT model (default: 'ink-whisper')
- `CARTESIA_MODEL` - TTS model (default: 'sonic-2')
- `OLLAMA_BASE_URL` - Ollama server URL (default: 'http://localhost:11434')
- `OLLAMA_MODEL_VOICE` - Ollama model for voice interactions

## Error Handling

All services include comprehensive error handling:
- Connection errors → Auto-reconnect where possible
- API errors → Emitted as error events
- Processing errors → Logged and forwarded to frontend

## Testing the Integration

### Manual Test Flow:
1. Start the application
2. Click "Start Voice" button
3. Speak a question
4. Verify:
   - STT transcripts appear in UI
   - Ollama processes the query
   - TTS audio plays the response
   - All events are logged correctly

### Debug Events:
- Check browser console for frontend events
- Check Electron logs for backend events
- Monitor network tab for WebSocket connections

## Troubleshooting

### Common Issues:

1. **No audio input**
   - Check microphone permissions
   - Verify AudioWorklet is loaded
   - Check Cartesia STT connection

2. **No transcripts**
   - Verify Cartesia API key
   - Check STT WebSocket connection
   - Verify audio format (PCM_S16LE @ 16kHz)

3. **No AI response**
   - Check Ollama service is running
   - Verify model is loaded
   - Check VoiceBridge event listeners

4. **No TTS audio**
   - Verify Cartesia TTS connection
   - Check voice ID configuration
   - Verify audio events are forwarded

## Recent Changes

### Integration Improvements (Latest):
1. ✅ Enabled streaming in VoiceBridge for Ollama responses
2. ✅ Fixed event forwarding from Cartesia → VoiceBridge → Ollama → Frontend
3. ✅ Ensured Cartesia transcript-final events properly trigger Ollama processing
4. ✅ Fixed Ollama response handling to properly send text to Cartesia TTS
5. ✅ Verified all IPC handlers are properly connected and event names match

### Key Changes:
- VoiceBridge now uses `stream: true` for Ollama chat calls
- Real-time sentence-based TTS (sentences sent as they complete from Ollama)
- Comprehensive event forwarding through all layers
- Proper event name mapping for frontend compatibility

