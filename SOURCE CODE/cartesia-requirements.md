# cArTeSiA rEqUiReMeNtS - WebSocket Bidirectional Conversational Flow

## COMPREHENSIVE SPECIFICATION DOCUMENT

This document contains every single specification, requirement, dependency, and intricate detail for building a bidirectional conversational flow using Cartesia AI's WebSocket APIs for real-time STT (Speech-to-Text) and TTS (Text-to-Speech) services.

---

## TABLE OF CONTENTS

1. [WebSocket Endpoints](#websocket-endpoints)
2. [Authentication](#authentication)
3. [Speech-to-Text (STT) WebSocket API](#speech-to-text-stt-websocket-api)
4. [Text-to-Speech (TTS) WebSocket API](#text-to-speech-tts-websocket-api)
5. [Message Passing & Protocols](#message-passing--protocols)
6. [Clients & Processors](#clients--processors)
7. [Bidirectional Conversational Flow Architecture](#bidirectional-conversational-flow-architecture)
8. [Optimal Latency Strategies](#optimal-latency-strategies)
9. [Dependencies & Requirements](#dependencies--requirements)
10. [Error Handling & Timeouts](#error-handling--timeouts)
11. [Advanced Features](#advanced-features)

---

## WEBSOCKET ENDPOINTS

### STT WebSocket Endpoint
- **URL**: `wss://api.cartesia.ai/stt/websocket`
- **Method**: `GET`
- **Protocol**: WebSocket (`wss://` for secure connection)
- **Status**: `101 Switching Protocols` on successful connection
- **Connection Type**: Persistent bidirectional connection
- **Support**: Real-time streaming audio input → text output

### TTS WebSocket Endpoint
- **URL**: `wss://api.cartesia.ai/tts/websocket`
- **Method**: `GET`
- **Protocol**: WebSocket (`wss://` for secure connection)
- **Status**: `101 Switching Protocols` on successful connection
- **Connection Type**: Persistent bidirectional connection
- **Support**: Real-time text input → streaming audio output

---

## AUTHENTICATION

### API Key Requirements
- **Required**: Yes, mandatory for all connections
- **Location Options**:
  1. **HTTP Headers** (preferred for server-side):
     - `X-API-Key: YOUR_API_KEY`
     - `Cartesia-Version: 2025-04-16` (API version specification)
  2. **Query Parameters** (required for browser-based applications):
     - `api_key=YOUR_API_KEY`
     - `cartesia_version=2025-04-16` (alternative to header)
- **Security**: Use secure WebSocket (`wss://`) to encrypt API key in transit
- **Best Practice**: Never expose API keys in client-side code; use server-side proxy if necessary

### API Version
- **Current Version**: `2025-04-16`
- **Header**: `Cartesia-Version: 2025-04-16`
- **Query Parameter Alternative**: `cartesia_version=2025-04-16`
- **Purpose**: Ensures API compatibility and allows version-specific features

---

## SPEECH-TO-TEXT (STT) WEBSOCKET API

### Model Specifications
- **Model ID**: `ink-whisper`
- **Type**: Real-time streaming transcription model
- **Capabilities**: Continuous speech recognition with interim results

### Connection Parameters
**CRITICAL**: All STT parameters MUST be specified in the WebSocket URL query string, NOT sent as a configuration message after connection. Sending a configuration message will result in "invalid sample rate" errors.

#### Required Parameters (URL Query String)
These parameters must be included in the WebSocket connection URL:
- **`api_key`**: Your Cartesia API key (query parameter)
- **`cartesia_version`**: API version (e.g., `2025-04-16`)
- **`model`**: `ink-whisper` (model identifier)
- **`encoding`**: Audio encoding format
  - **REQUIRED**: `pcm_s16le` (16-bit signed PCM, little-endian)
  - **OFFICIAL SPECIFICATION**: This is the required and recommended format
  - **NOT SUPPORTED**: `pcm_f32le` (Float32) is NOT accepted by STT WebSocket
  - **Description**: Signed 16-bit integer PCM format, little-endian byte order
- **`sample_rate`**: Audio sample rate in Hz
  - **REQUIRED**: `16000` Hz (16 kHz)
  - **OFFICIAL SPECIFICATION**: This is the required sample rate for optimal performance
  - **NOT SUPPORTED**: 48 kHz, 44.1 kHz, or other rates are NOT accepted directly
  - **Resampling**: Client must resample from higher rates (e.g., 48 kHz) to 16 kHz before sending

#### Optional Parameters (URL Query String)
- **`language`**: ISO-639-1 language code (e.g., `en` for English)
- **`min_volume`**: Volume threshold for voice activity detection
  - **Type**: Float
  - **Range**: `0.0` to `1.0`
  - **Purpose**: Filters out silence and low-volume noise
  - **Default**: Varies by model configuration
- **`max_silence_duration_secs`**: Maximum duration of silence before considering utterance complete
  - **Type**: Float (seconds)
  - **Purpose**: Determines when to finalize a transcription segment
  - **Default**: Model-dependent

#### URL Construction Example
```
wss://api.cartesia.ai/stt/websocket?api_key=YOUR_API_KEY&cartesia_version=2025-04-16&model=ink-whisper&encoding=pcm_s16le&sample_rate=16000
```

**IMPORTANT**: Do NOT send a configuration message after connection. All parameters must be in the URL.

#### Optional Parameters
- **`min_volume`**: Volume threshold for voice activity detection
  - **Type**: Float
  - **Range**: `0.0` to `1.0`
  - **Purpose**: Filters out silence and low-volume noise
  - **Default**: Varies by model configuration
- **`max_silence_duration_secs`**: Maximum duration of silence before considering utterance complete
  - **Type**: Float (seconds)
  - **Purpose**: Determines when to finalize a transcription segment
  - **Default**: Model-dependent

### Message Types: Outgoing (Client → Server)

#### 1. Binary Audio Data Messages
- **Format**: Binary WebSocket message
- **Content**: Raw audio data matching specified `encoding` and `sample_rate`
- **Encoding**: Must match `pcm_s16le` format
- **Chunking Strategy**: 
  - **Optimal**: 100ms intervals for minimal latency
  - **Purpose**: Enables real-time streaming and processing
- **Size**: Small, frequent chunks preferred over large batches

#### 2. Text Command: `finalize`
- **Format**: Text WebSocket message
- **Content**: String `"finalize"`
- **Purpose**: Flush any remaining audio in the buffer
- **Response**: Server sends `flush_done` acknowledgment
- **Use Case**: When user stops speaking but wants final transcription

#### 3. Text Command: `done`
- **Format**: Plain text WebSocket message (NOT JSON)
- **Content**: Literal string `"done"` (not a JSON object)
- **Purpose**: 
  - Flush remaining audio
  - Trigger final transcription processing
  - Close the current session
  - Clean up server-side resources
- **Response**: Server sends `done` acknowledgment (JSON message with `type: "done"`)
- **Use Case**: Ending the transcription session when user stops speaking
- **CRITICAL**: Send as plain text string, NOT `{"type": "done"}` or any JSON format
- **Note**: The `done` response message does NOT contain the transcribed text. The complete transcript must be accumulated from final `transcript` messages (where `is_final: true`) before the `done` message arrives.

### Message Types: Incoming (Server → Client)

#### 1. Transcription Response
```json
{
  "type": "transcript",
  "text": "Transcribed text here",
  "is_final": false,
  "start_time": 0.0,
  "end_time": 2.5,
  "confidence": 0.95,
  "words": [
    {
      "word": "Hello",
      "start": 0.0,
      "end": 0.5
    },
    {
      "word": "world",
      "start": 0.6,
      "end": 1.0
    }
  ]
}
```
- **`type`**: Always `"transcript"` for transcription messages
- **`text`**: The transcribed text string
- **`is_final`**: Boolean indicating if this is a final transcription
  - `false`: Interim/partial result (may change)
  - `true`: Final result (stable, won't change)
- **`start_time`**: Start timestamp of the audio segment (in seconds)
- **`end_time`**: End timestamp of the audio segment (in seconds)
- **`confidence`**: Confidence score of the transcription (0.0-1.0)
- **`words`**: Array of word-level timestamps
  - Each word object contains:
    - `word`: The transcribed word
    - `start`: Start time in seconds
    - `end`: End time in seconds

#### 2. Flush Done Response
```json
{
  "type": "flush_done",
  "status_code": 200
}
```
- **`type`**: Always `"flush_done"`
- **`status_code`**: HTTP status code (typically `200`)
- **Purpose**: Acknowledgment that `finalize` command was processed

#### 3. Done Response
```json
{
  "type": "done",
  "status_code": 200
}
```
- **`type`**: Always `"done"`
- **`status_code`**: HTTP status code (typically `200`)
- **Purpose**: Acknowledgment that session is closing

#### 4. Error Response
```json
{
  "type": "error",
  "message": "Error description",
  "code": "ERROR_CODE"
}
```
- **`type`**: Always `"error"`
- **`message`**: Human-readable error description
- **`code`**: Machine-readable error code
- **Handling**: Client should handle errors gracefully and potentially reconnect

### Timeout Behavior
- **Inactivity Timeout**: 20 seconds
- **Trigger**: If no audio data or commands are sent for 20 seconds
- **Action**: WebSocket automatically disconnects
- **Reset**: Timeout resets with each message (audio or command) sent to server
- **Keep-Alive Strategy**:
  - **Recommended**: Send WebSocket ping frames every 25 seconds (before 30-second server timeout)
  - **Implementation**: Use WebSocket's native `ping()` method if available
  - **Fallback**: Send text message `{"type": "ping"}` if ping method not available
  - **Purpose**: Prevents idle connections from timing out
  - **Best Practice**: Set ping interval to 25 seconds to ensure connection stays alive

### Audio Format Requirements
- **Encoding**: `pcm_s16le` (16-bit signed PCM, little-endian)
- **Sample Rate**: `16000` Hz (recommended)
- **Channels**: Mono (single channel)
- **Byte Order**: Little-endian
- **Bit Depth**: 16 bits per sample
- **Data Flow**: Continuous stream of raw PCM samples

### Best Practices for STT
1. **Chunking**: Send audio in 100ms intervals for optimal latency
2. **Format Consistency**: Ensure audio format matches `encoding` and `sample_rate` exactly
3. **Real-time Processing**: Process interim transcripts for immediate user feedback
4. **Finalization**: Use `finalize` command when user pauses to get final transcription
5. **Error Handling**: Implement robust reconnection logic for timeouts/disconnections
6. **Volume Thresholding**: Tune `min_volume` to filter out background noise

---

## TEXT-TO-SPEECH (TTS) WEBSOCKET API

### Model Specifications
- **Model IDs Available**:
  - **`sonic-2`**: Lowest latency (approximately 40ms first byte) - **RECOMMENDED for real-time bidirectional flow**
  - **`sonic-2`**: Standard quality (approximately 90ms first byte)
  - **`sonic`**: Original model (higher latency)
- **Type**: Real-time streaming speech synthesis
- **Capabilities**: 
  - Streaming audio generation
  - Word-level timestamps
  - Prosody maintenance across messages
  - Context-aware voice generation
- **Optimal Model for Bidirectional Flow**: `sonic-2` for lowest latency

### Connection Parameters
Parameters are sent as part of the generation request message (not handshake):

#### Generation Request Fields
```json
{
  "model_id": "sonic-2",
  "transcript": "Text to be converted to speech",
  "voice": {
    "mode": "id",
    "id": "voice_identifier_here"
  },
  "language": "en",
  "context_id": "unique_context_identifier",
  "output_format": {
    "container": "raw",
    "encoding": "pcm_s16le",
    "sample_rate": 8000
  },
  "add_timestamps": true,
  "continue": false,
  "max_buffer_delay_ms": 200
}
```

#### Detailed Field Specifications

**`model_id`** (Required)
- **Type**: String
- **Values**: 
  - `"sonic-2"` - **RECOMMENDED**: Lowest latency (~40ms first byte)
  - `"sonic-2"` - Standard quality (~90ms first byte)
  - `"sonic"` - Original model (higher latency)
- **Purpose**: Specifies which TTS model to use
- **Best Practice**: Use `"sonic-2"` for optimal latency in bidirectional conversations

**`transcript`** (Required)
- **Type**: String
- **Content**: Text to be converted to speech
- **CRITICAL**: Field name is `transcript`, NOT `text`
- **Best Practices**:
  - Include proper punctuation and spacing
  - Proper capitalization enhances prosody
  - Multiple sentences supported

**`voice`** (Required)
- **Type**: Object
- **Structure**:
  ```json
  {
    "mode": "id",
    "id": "voice_identifier"
  }
  ```
- **`mode`**: Voice selection mode
  - `"id"`: Select voice by identifier (recommended)
  - `"name"`: Select voice by name (if supported)
- **`id`**: Voice identifier string
  - Get available voices from Cartesia API
  - Each voice has unique characteristics

**`language`** (Required)
- **Type**: String
- **Format**: ISO-639-1 language code
- **Examples**: `"en"`, `"es"`, `"fr"`, `"de"`, etc.
- **Purpose**: Ensures correct pronunciation and accent

**`context_id`** (Required)
- **Type**: String
- **Format**: Unique identifier per conversation turn
- **Validation Rules**:
  - **REQUIRED**: Must contain only alphanumeric characters (a-z, A-Z, 0-9), underscores (`_`), and hyphens (`-`)
  - **INVALID**: Spaces, special characters, or empty strings will be rejected
  - **Error Message**: `"invalid context ID: ''. Context ID should only contain alphanumeric characters, underscores, and hyphens"`
  - **Sanitization**: Generate UUIDs or sanitize with: `.replace(/[^a-z0-9_-]/gi, '')`
- **Purpose**: 
  - Maintains prosody across multiple messages
  - Enables conversation continuity
  - Allows multiple conversations over single connection
- **Best Practice**: Generate unique UUID per conversational turn
- **Multiple Contexts**: Use different `context_id` for different conversations/turns

**`output_format`** (Required)
- **Type**: Object
- **Structure**:
  ```json
  {
    "container": "raw",
    "encoding": "pcm_s16le",
    "sample_rate": 8000
  }
  ```
- **`container`**: Audio container format
  - `"raw"`: Raw PCM data (recommended for streaming)
  - `"wav"`: WAV container (if supported)
- **`encoding`**: Audio encoding format
  - `"pcm_f32le"`: 32-bit float PCM, little-endian (**REQUIRED for WebSocket streaming**)
  - `"pcm_s16le"`: 16-bit signed integer PCM, little-endian (alternative)
  - **CRITICAL**: For optimal quality and compatibility, use `pcm_f32le`
- **`sample_rate`**: Audio sample rate in Hz
  - **Recommended**: `48000` Hz (optimal quality/latency balance)
  - **Alternative**: `16000` Hz (lower bandwidth, slightly lower quality)
  - **Alternative**: `8000` Hz (lowest bandwidth, lower quality)
  - **Note**: Must match playback device capabilities
  - **Best Practice**: Use `48000` Hz with `pcm_f32le` for best quality

**`add_timestamps`** (Optional)
- **Type**: Boolean
- **Default**: `false`
- **Purpose**: If `true`, receive word-level timestamps in response
- **Use Case**: Subtitles, lip-sync, animation timing

**`continue`** (Optional)
- **Type**: Boolean
- **Default**: `false`
- **Purpose**: Continue generation in the same context
- **Use Case**: Maintaining prosody across sentence boundaries

**`max_buffer_delay_ms`** (Optional)
- **Type**: Integer (milliseconds)
- **Default**: Model-dependent
- **Purpose**: Maximum delay allowed for buffering
- **Range**: Typically 0-500ms
- **Best Practice**: Lower values reduce latency but may affect quality
- **Recommendation**: `200ms` for optimal balance

### Message Types: Outgoing (Client → Server)

#### 1. Generation Request
- **Format**: JSON WebSocket message (text)
- **Structure**: See above for complete JSON structure
- **Purpose**: Request speech synthesis for given text
- **Multiple Requests**: Can send multiple requests with different `context_id` over same connection

#### 2. Cancel Context Request
```json
{
  "context_id": "context_to_cancel",
  "cancel": true
}
```
- **Format**: JSON WebSocket message (text)
- **Purpose**: Cancel a specific context's generation
- **Use Case**: User interruption, error recovery
- **Response**: Context generation stops, no further chunks sent

### Message Types: Incoming (Server → Client)

#### 1. Audio Chunk Response
**CRITICAL**: Cartesia TTS WebSocket sends raw binary PCM audio data directly. Audio chunks arrive as binary WebSocket frames.

- **Format**: Binary WebSocket message (NOT JSON)
- **Content**: Raw PCM audio data in the specified `output_format.encoding` format
- **Encoding**: Matches `output_format.encoding` specification (typically `pcm_f32le`)
- **Sample Rate**: Matches `output_format.sample_rate` specification (e.g., 48000 Hz)
- **Data Structure**: 
  - Each sample is a 32-bit float (little-endian) if `pcm_f32le`
  - Each sample is 4 bytes
  - Buffer length = number of samples × 4 bytes
- **Processing**:
  - Receive as binary Buffer or ArrayBuffer
  - No JSON parsing needed
  - Stream directly to audio output buffer
- **Chunk Identification**: 
  - Audio chunks arrive as separate binary messages
  - There is no JSON wrapper around binary audio
  - Control messages (done, error, timestamps) arrive as separate JSON text messages
- **Message Type Detection**:
  - **Binary Messages**: Use `Buffer.isBuffer(data)` or `data instanceof ArrayBuffer` to detect
  - **Text Messages**: Attempt JSON parsing for control messages
  - **Best Practice**: Always check message type before processing
- **Best Practice**: 
  - Handle binary messages immediately for lowest latency
  - Play audio chunks as they arrive (streaming playback)
  - Don't wait for all chunks - stream directly to audio device
  - Process JSON control messages separately to track completion and errors

#### Critical Implementation Notes: Binary Audio Chunk Handling

**⚠️ IMPORTANT**: Binary audio chunks from Cartesia TTS may arrive in **arbitrary sizes** that are not necessarily multiples of 4 bytes (the size of one `pcm_f32le` sample).

**Common Issues**:
- Chunks may be 134 bytes, 181 bytes, or any size (not always 4-byte aligned)
- Truncating non-aligned chunks loses audio data
- Misaligned Float32Array conversion produces corrupted audio (out-of-range values)

**Required Implementation Pattern**:

1. **Byte Accumulation**: Accumulate partial bytes across chunks
   ```javascript
   // Initialize accumulator
   if (!byteAccumulator) {
     byteAccumulator = new Uint8Array(0);
   }
   
   // Combine new chunk with leftover bytes from previous chunks
   const combined = new Uint8Array(byteAccumulator.length + newChunk.length);
   combined.set(byteAccumulator, 0);
   combined.set(newChunk, byteAccumulator.length);
   ```

2. **Extract Complete Samples Only**: Only convert multiples of 4 bytes
   ```javascript
   const totalBytes = combined.length;
   const remainderBytes = totalBytes % 4;
   const completeSampleBytes = totalBytes - remainderBytes;
   
   // Only process complete 4-byte samples
   if (completeSampleBytes > 0) {
     const samplesBuffer = new ArrayBuffer(completeSampleBytes);
     new Uint8Array(samplesBuffer).set(combined.slice(0, completeSampleBytes));
     const audioSamples = new Float32Array(samplesBuffer);
     // ... process audioSamples
   }
   
   // Save leftover bytes for next chunk
   if (remainderBytes > 0) {
     byteAccumulator = combined.slice(completeSampleBytes);
   } else {
     byteAccumulator = new Uint8Array(0);
   }
   ```

3. **Float32Array Alignment Requirements**: 
   - **BOTH** length AND byteOffset must be multiples of 4
   - Using `new ArrayBuffer()` ensures byteOffset = 0 (aligned)
   - Creating Float32Array from a Buffer slice may preserve unaligned byteOffset

4. **Immediate Validation**: Validate samples immediately after conversion
   ```javascript
   // Validate and clamp to valid audio range [-1.0, 1.0]
   for (let i = 0; i < audioSamples.length; i++) {
     let sample = audioSamples[i];
     if (!isFinite(sample)) {
       sample = 0; // Replace NaN/Infinity
     } else {
       sample = Math.max(-1.0, Math.min(1.0, sample)); // Clamp to valid range
     }
     validatedSamples[i] = sample;
   }
   ```

**Why This Matters**:
- Values outside `[-1.0, 1.0]` indicate corruption/misalignment
- Corrupted samples cause static noise instead of clear audio
- Proper accumulation ensures no audio data is lost at chunk boundaries

#### 2. Word Timestamps Response
```json
{
  "type": "timestamps",
  "done": false,
  "status_code": 200,
  "context_id": "unique_context_identifier",
  "word_timestamps": {
    "words": ["Hello", "world"],
    "start": [0.0, 0.5],
    "end": [0.5, 1.0]
  }
}
```
- **`type`**: Always `"timestamps"` for timestamp data
- **`done`**: Boolean indicating if timestamps are complete
- **`status_code`**: HTTP status code
- **`context_id`**: Context identifier
- **`word_timestamps`**: Object containing timing information
  - **`words`**: Array of words (strings)
  - **`start`**: Array of start times (seconds, corresponding to words)
  - **`end`**: Array of end times (seconds, corresponding to words)
- **Requirement**: Only sent if `add_timestamps: true` in request

#### 3. Done Response
```json
{
  "type": "done",
  "done": true,
  "status_code": 200,
  "context_id": "unique_context_identifier"
}
```
- **`type`**: Always `"done"`
- **`done`**: Always `true`
- **`status_code`**: HTTP status code (typically `200`)
- **`context_id`**: Context identifier
- **Purpose**: Indicates generation is complete for this context

#### 4. Error Response
```json
{
  "type": "error",
  "message": "Error description",
  "code": "ERROR_CODE",
  "context_id": "unique_context_identifier"
}
```
- **`type`**: Always `"error"`
- **`message`**: Human-readable error description
- **`code`**: Machine-readable error code
- **`context_id`**: Context identifier (if applicable)
- **Handling**: Client should handle errors gracefully

### Multiplexing Multiple Conversations
- **Single Connection**: One WebSocket connection can handle multiple generations
- **Context Isolation**: Each generation uses unique `context_id`
- **Parallel Processing**: Server processes multiple contexts simultaneously
- **Best Practice**: Use connection pooling for multiple users

### Best Practices for TTS
1. **Pre-establish Connection**: Connect before first generation to avoid ~200ms connection latency
2. **Unique Context IDs**: Use separate `context_id` for each generation turn
3. **Prosody Maintenance**: Use same `context_id` across sentences to maintain prosody
4. **Punctuation**: Include proper punctuation and spacing in `transcript`
5. **Buffering**: Use `max_buffer_delay_ms` to let model manage buffering intelligently
6. **Streaming Playback**: Play audio chunks immediately as they arrive (don't wait for all chunks)
7. **Context Cancellation**: Cancel contexts on user interruption for natural conversation flow
8. **Binary Chunk Accumulation**: **CRITICAL** - Accumulate partial bytes across chunks (see "Critical Implementation Notes" above)
   - Chunks may not be multiples of 4 bytes
   - Always extract complete 4-byte samples only
   - Save leftover bytes for next chunk
   - Validate samples immediately after conversion

---

## MESSAGE PASSING & PROTOCOLS

### WebSocket Protocol Details
- **Protocol**: RFC 6455 WebSocket Protocol
- **Security**: TLS 1.2+ (via `wss://`)
- **Message Types**:
  1. **Text Messages**: JSON-encoded data (TTS requests, commands)
  2. **Binary Messages**: Raw audio data (STT audio input)
- **Framing**: WebSocket frames with appropriate opcodes

### Message Serialization

#### TTS Messages (JSON)
- **Encoding**: UTF-8
- **Format**: JSON objects
- **Validation**: Ensure valid JSON structure before sending
- **Size Limits**: Check Cartesia documentation for message size limits

#### STT Messages (Binary)
- **Encoding**: Raw PCM bytes
- **Endianness**: Little-endian (for `pcm_s16le`)
- **Chunking**: Small, frequent chunks (100ms recommended)
- **Alignment**: No specific byte alignment requirements (but follow PCM format)

### Message Ordering
- **TTS**: Responses may arrive out of order; use `context_id` to match
- **STT**: Responses maintain chronological order relative to audio input
- **Guarantees**: WebSocket provides message ordering within single connection

### Flow Control
- **Backpressure**: Monitor connection state and buffer levels
- **Rate Limiting**: Be aware of API rate limits (check Cartesia documentation)
- **Throttling**: Implement client-side throttling if needed

---

## CLIENTS & PROCESSORS

### Client Architecture

#### STT Client Responsibilities
1. **Audio Capture**: Capture microphone/audio input
2. **Format Conversion**: Convert to required PCM format (`pcm_s16le`, 16kHz)
3. **Chunking**: Split audio into 100ms chunks
4. **WebSocket Management**: Maintain persistent WebSocket connection
5. **Message Sending**: Send binary audio chunks and text commands
6. **Response Handling**: Process transcript messages (interim and final)
7. **Error Handling**: Handle disconnections, timeouts, errors
8. **Reconnection**: Implement reconnection logic

#### TTS Client Responsibilities
1. **Text Input**: Receive text to synthesize
2. **Request Formatting**: Format generation requests with all required fields
3. **WebSocket Management**: Maintain persistent WebSocket connection
4. **Message Sending**: Send JSON generation requests
5. **Response Handling**: 
   - **Message Type Detection**: 
     - **Binary Messages**: Raw PCM audio data (Buffer/ArrayBuffer)
     - **Text Messages**: JSON control messages (done, error, timestamps)
   - Handle raw binary PCM audio chunks directly (NOT JSON)
   - Process binary Buffer/ArrayBuffer directly
   - Handle timestamps (if requested) from separate JSON messages
   - Track completion per context from separate JSON control messages
6. **Audio Playback**: Stream raw PCM audio directly to output device
7. **Context Management**: Generate and track unique `context_id` values
8. **Error Handling**: Handle errors and cancellations

**Message Type Detection Implementation**:
```javascript
ws.on('message', (data) => {
  // Check if message is binary (audio) or text (JSON control)
  if (Buffer.isBuffer(data) || data instanceof ArrayBuffer) {
    // Binary audio chunk - process as raw PCM
    const audioBuffer = Buffer.isBuffer(data) ? data : Buffer.from(data);
    // Stream directly to audio output
  } else {
    // JSON control message
    const message = JSON.parse(data.toString());
    // Handle: done, error, timestamps, etc.
  }
});
```

### Processor Architecture

#### STT Processor
```
Audio Input → Format Conversion → Chunking → WebSocket → Server
                                                        ↓
Audio Playback ← Transcription Display ← JSON Parsing ← Response
```

**Components**:
- **Audio Capture Processor**: Captures raw audio from input device
- **Format Converter**: Converts to PCM format (sample rate, encoding)
- **Chunk Buffer**: Buffers audio into optimal chunk sizes
- **WebSocket Client**: Manages connection and message sending
- **Response Parser**: Parses JSON transcription responses
- **Transcript Accumulator**: Combines interim and final transcripts

#### TTS Processor
```
Text Input → Request Builder → WebSocket → Server
                                          ↓
Audio Playback ← Audio Buffer ← Raw Binary PCM ← Response
```

**Components**:
- **Request Builder**: Constructs JSON generation requests
- **Context Manager**: Generates and manages `context_id` values
- **WebSocket Client**: Manages connection and message sending
- **Response Handler**: 
  - Detects binary vs JSON messages
  - Handles raw binary PCM audio directly (no decoding needed)
  - Parses JSON control messages (timestamps, done, error)
- **Audio Buffer**: Buffers raw PCM audio samples
- **Playback Engine**: Streams raw PCM audio directly to output device

### Client Implementation Requirements

#### Programming Languages
- **Python**: `websockets`, `asyncio`, `pyaudio`
- **JavaScript/Node.js**: `ws`, `WebSocket` (browser), `node-speaker` or `wave` library
- **Other Languages**: Any with WebSocket support

#### Required Libraries
1. **WebSocket Client Library**:
   - Python: `websockets` or `websocket-client`
   - JavaScript: Native `WebSocket` or `ws` package
2. **JSON Handling**: Standard library (usually built-in)
3. **Audio Processing**:
   - Python: `pyaudio`, `sounddevice`, `numpy`
   - JavaScript: `Web Audio API` (browser), `node-speaker` (Node.js)
   - **Note**: Handle raw binary PCM data directly from WebSocket
4. **Binary Data Handling**: 
   - Handle Buffer/ArrayBuffer directly from WebSocket
   - Process raw PCM samples (Float32Array for pcm_f32le, Int16Array for pcm_s16le)
5. **UUID Generation**: For `context_id` generation

#### Platform-Specific Considerations

**Browser (JavaScript)**:
- Use query parameters for authentication (headers not always supported)
- Use `Web Audio API` for audio processing
- Use `MediaRecorder API` or `getUserMedia` for audio capture
- Consider CORS restrictions

**Node.js**:
- Use `ws` package for WebSocket
- Use `node-speaker` or `wave` for audio playback
- Use `node-record-lpcm16` or similar for audio capture
- Handle binary data with `Buffer`

**Python**:
- Use `asyncio` for async WebSocket handling
- Use `pyaudio` or `sounddevice` for audio I/O
- Handle raw binary PCM data directly from WebSocket
- Use `struct` module for binary PCM format conversion if needed
- Use `uuid` module for context ID generation

---

## BIDIRECTIONAL CONVERSATIONAL FLOW ARCHITECTURE

### High-Level Flow
```
User Speech → STT WebSocket → Transcription → LLM/AI Processing
                                                      ↓
Audio Playback ← TTS WebSocket ← Text Response ← Response Generation
```

### Detailed Flow Diagram

#### Phase 1: Speech Input
1. **Audio Capture**: Microphone captures user speech
2. **Format Conversion**: Convert to PCM format (`pcm_s16le`, 16kHz)
3. **Streaming**: Send audio chunks to STT WebSocket (100ms intervals)
4. **Interim Results**: Display interim transcripts for real-time feedback
5. **Finalization**: Send `finalize` command when user pauses
6. **Final Transcript**: Receive and process final transcription

#### Phase 2: Processing
1. **Text Processing**: Send transcription to LLM/AI system
2. **Response Generation**: Generate text response
3. **Context Management**: Maintain conversation context

#### Phase 3: Speech Output
1. **TTS Request**: Format generation request with:
   - Unique `context_id`
   - Text response
   - Voice configuration
   - Output format
2. **Streaming Audio**: Receive audio chunks from TTS WebSocket
3. **Immediate Playback**: Play chunks as they arrive (streaming)
4. **Completion**: Handle `done` response when generation complete

### Context Management

#### Context ID Generation
- **Format**: UUID v4 (recommended) or unique string
- **Uniqueness**: Each conversational turn gets new `context_id`
- **Purpose**: Maintains prosody and manages multiple conversations

#### Prosody Continuation
- **Same Context**: Use same `context_id` across sentences to maintain prosody
- **New Context**: Start new `context_id` for new topics or interruptions
- **Best Practice**: Use same `context_id` within a single agent response

### Interruption Handling

#### User Interrupts Agent
1. **Detect**: Monitor for new STT input while TTS is playing
2. **Cancel TTS**: Send cancel context request for current TTS generation
3. **New Context**: Start new TTS context with new `context_id` after processing
4. **Natural Flow**: Allows for natural conversation with interruptions

#### Agent Interrupts User
- **Not Applicable**: Agent doesn't interrupt user in typical flow
- **Alternative**: Queue agent responses until user finishes speaking

### Multiplexing Strategy

#### Single Connection Multiplexing
- **Multiple Contexts**: One TTS connection can handle multiple `context_id` values
- **Parallel Generations**: Server processes multiple contexts simultaneously
- **Client Management**: Client must track which `context_id` corresponds to which request

#### Multiple User Support
- **Connection Pooling**: Maintain pool of WebSocket connections
- **Per-User Contexts**: Each user gets separate context IDs
- **Load Balancing**: Distribute users across connections if needed

### State Management

#### Conversation State
- **Transcript History**: Maintain history of STT transcripts
- **Response History**: Maintain history of TTS generations
- **Context Mapping**: Map `context_id` to conversation turns
- **User State**: Track current user state (speaking, listening, etc.)

#### Connection State
- **STT Connection**: Track connection state (connected, disconnected, error)
- **TTS Connection**: Track connection state
- **Reconnection Logic**: Implement automatic reconnection on failure
- **Health Monitoring**: Monitor connection health and latency

---

## OPTIMAL LATENCY STRATEGIES

### Connection Latency Reduction

#### Pre-establish Connections
- **Strategy**: Open WebSocket connections before first use
- **Benefit**: Avoids ~200ms connection establishment latency
- **Implementation**: 
  - Connect on application startup
  - Keep connections alive
  - Monitor and reconnect if needed

#### Connection Pooling
- **Strategy**: Maintain pool of ready connections
- **Benefit**: Instant availability when needed
- **Trade-off**: Resource usage vs. latency

### Audio Streaming Optimization

#### STT Chunking Strategy
- **Optimal Size**: 100ms audio chunks
- **Frequency**: Send chunks continuously as captured
- **Benefit**: Minimal latency from capture to processing
- **Buffer Management**: Small buffers to reduce delay

#### TTS Streaming Playback
- **Strategy**: Play audio chunks immediately as received
- **Benefit**: Perceived latency reduced significantly
- **Implementation**: 
  - Don't wait for all chunks
  - Stream to audio buffer directly
  - Handle timing carefully

### Processing Optimization

#### Parallel Processing
- **STT + LLM**: Process transcription while STT continues
- **TTS + LLM**: Start TTS as soon as first sentence ready
- **Pipelining**: Overlap processing stages

#### Buffer Management
- **TTS `max_buffer_delay_ms`**: 
  - Lower values = lower latency
  - Recommended: `200ms` for balance
  - Adjust based on network conditions

### Network Optimization

#### WebSocket Frame Sizing
- **Small Frames**: Smaller frames reduce transmission delay
- **Batch Carefully**: Don't wait too long to batch, but don't send tiny frames

#### Compression
- **Note**: Audio data is binary, may not compress well
- **JSON**: Standard WebSocket compression applies to JSON messages

### Measurement & Monitoring

#### Latency Metrics
- **STT Latency**: Time from audio capture to transcript
- **Processing Latency**: Time from transcript to response
- **TTS Latency**: Time from request to first audio chunk
- **End-to-End**: Total time from user speech to agent response

#### Monitoring
- **`step_time`**: Monitor step times in TTS responses
- **Network RTT**: Monitor WebSocket round-trip time
- **Buffer Levels**: Monitor audio buffer levels

---

## DEPENDENCIES & REQUIREMENTS

### System Requirements

#### Network
- **Protocol**: WebSocket (RFC 6455) support
- **Security**: TLS 1.2+ support (for `wss://`)
- **Bandwidth**: Sufficient for real-time audio streaming
- **Latency**: Low-latency connection to Cartesia servers (< 100ms RTT ideal)

#### Hardware
- **Audio Input**: Microphone or audio capture device
- **Audio Output**: Speakers or audio playback device
- **Processing**: Sufficient CPU for real-time audio processing

### Software Dependencies

#### Python Environment
```bash
pip install websockets
pip install pyaudio  # or sounddevice
pip install numpy
pip install uuid
```
- **Python Version**: 3.6 or higher
- **Async Support**: `asyncio` (built-in)
- **Audio Libraries**: Choose based on platform
  - `pyaudio`: Cross-platform, requires PortAudio
  - `sounddevice`: Simpler, uses PortAudio
  - `wave`: File I/O only, not real-time

#### Node.js Environment
```bash
npm install ws
npm install node-speaker  # for audio playback
npm install node-record-lpcm16  # for audio capture (optional)
```
- **Node.js Version**: 14.x or higher
- **WebSocket**: `ws` package or native `WebSocket` (browser)

#### Browser Environment
- **WebSocket API**: Native support (all modern browsers)
  - Handle binary messages via `ws.binaryType = 'arraybuffer'`
- **Web Audio API**: For audio processing
  - Process raw Float32Array PCM samples directly
- **MediaRecorder API**: For audio capture (or `getUserMedia`)
- **Binary Data**: Use `ArrayBuffer`, `Float32Array`, or `Int16Array` for PCM data
- **UUID**: Use `crypto.randomUUID()` or library

### API Key Requirements
- **Obtain API Key**: Register with Cartesia and obtain API key
- **Storage**: Secure storage (environment variables, secure vault)
- **Rotation**: Support API key rotation if needed

### Environment Configuration
- **API Key**: `CARTESIA_API_KEY` environment variable
- **API Version**: `CARTESIA_API_VERSION` (default: `2025-04-16`)
- **Endpoints**: Configure endpoints if using custom/regional endpoints

---

## ERROR HANDLING & TIMEOUTS

### Error Types

#### Connection Errors
- **WebSocket Connection Failure**: Network issues, DNS problems
- **Authentication Errors**: Invalid API key, expired key
- **TLS Errors**: Certificate validation failures
- **Handling**: Retry with exponential backoff, validate API key

#### Message Errors
- **Invalid JSON**: Malformed request structure
- **Missing Fields**: Required fields not provided
- **Invalid Values**: Out-of-range or unsupported parameter values
- **Handling**: Validate before sending, parse error messages

#### Server Errors
- **Rate Limiting**: Too many requests
- **Service Unavailable**: Server maintenance or overload
- **Internal Errors**: Server-side issues
- **Handling**: Retry with backoff, implement circuit breaker

### Timeout Handling

#### STT Timeout
- **Inactivity Timeout**: 20 seconds without audio data
- **Action**: WebSocket disconnects automatically
- **Prevention**: Send keepalive or periodic data
- **Recovery**: Reconnect and resume

#### TTS Timeout
- **Generation Timeout**: Long generation may timeout
- **Action**: Connection may close
- **Prevention**: Monitor `step_time`, cancel if too long
- **Recovery**: Retry with new context

#### Network Timeout
- **Connection Timeout**: Time to establish connection
- **Read Timeout**: Time waiting for response
- **Write Timeout**: Time to send message
- **Handling**: Set appropriate timeout values, implement retries

### Reconnection Strategy

#### Automatic Reconnection
- **Trigger**: On disconnect or error
- **Backoff**: Exponential backoff (1s, 2s, 4s, 8s, max 30s)
- **Max Retries**: Limit retries to avoid infinite loops
- **State Preservation**: Preserve conversation state during reconnection

#### Manual Reconnection
- **User-Triggered**: Allow user to manually reconnect
- **Health Check**: Periodic health checks
- **Graceful Degradation**: Fallback to non-real-time if WebSocket unavailable

### Error Response Handling

#### STT Error Responses
```json
{
  "type": "error",
  "message": "Error description",
  "code": "ERROR_CODE"
}
```
- **Parse**: Extract error message and code
- **Log**: Log error for debugging
- **User Feedback**: Inform user of error (if appropriate)
- **Recovery**: Attempt recovery based on error code

#### TTS Error Responses
```json
{
  "type": "error",
  "message": "Error description",
  "code": "ERROR_CODE",
  "context_id": "context_identifier"
}
```
- **Context-Specific**: Errors tied to specific `context_id`
- **Handle**: Cancel or retry based on error
- **Isolation**: Errors in one context don't affect others

---

## ADVANCED FEATURES

### Word-Level Timestamps

#### STT Timestamps
- **Automatic**: Included in transcript responses
- **Format**: `words` array with `start` and `end` times
- **Use Cases**:
  - Live subtitles with timing
  - Synchronized highlighting
  - Audio-text alignment

#### TTS Timestamps
- **Request**: Set `add_timestamps: true`
- **Response**: Separate `timestamps` messages
- **Format**: `word_timestamps` object with arrays
- **Use Cases**:
  - Lip-sync animation
  - Subtitle generation
  - Visual feedback

### Prosody Management

#### Context Continuity
- **Same Context**: Use same `context_id` to maintain prosody
- **Prosody Preservation**: Natural intonation across sentences
- **Use Case**: Multi-sentence responses with natural flow

#### Context Transitions
- **New Context**: Start new `context_id` for topic changes
- **Interruptions**: New context for interrupted responses
- **Best Practice**: Balance continuity with flexibility

### Multiplexing Multiple Conversations

#### Single Connection Multiplexing
- **Multiple Contexts**: One connection, multiple `context_id` values
- **Parallel Processing**: Server handles multiple contexts simultaneously
- **Client Tracking**: Client must track context mappings

#### Connection Pooling
- **Multiple Connections**: Pool of connections for scalability
- **Load Distribution**: Distribute contexts across connections
- **Resource Management**: Balance connection count vs. resource usage

### Real-Time Features

#### Interim Transcripts
- **Real-Time Feedback**: Display interim transcripts as user speaks
- **Finalization**: Wait for final transcript for accuracy
- **UI Updates**: Update UI with interim results for responsiveness

#### Streaming Audio Playback
- **Chunk-by-Chunk**: Play audio as chunks arrive
- **Low Latency**: Minimal delay from generation to playback
- **Buffer Management**: Small buffers to reduce latency

### Performance Optimization

#### Connection Reuse
- **Persistent Connections**: Keep connections alive between uses
- **Connection Pooling**: Maintain pool of ready connections
- **Resource Efficiency**: Reduce connection overhead

#### Caching Strategies
- **Voice Configurations**: Cache voice settings
- **Connection State**: Cache connection configurations
- **Avoid**: Don't cache audio or transcripts (privacy/security)

---

## IMPLEMENTATION CHECKLIST

### Setup Phase
- [ ] Obtain Cartesia API key
- [ ] Install required dependencies (WebSocket, audio libraries)
- [ ] Configure environment variables
- [ ] Set up audio input/output devices

### STT Implementation
- [ ] Implement WebSocket connection to STT endpoint
- [ ] Implement audio capture and format conversion
- [ ] Implement 100ms chunking strategy
- [ ] Handle binary message sending
- [ ] Implement transcript response parsing
- [ ] Handle interim and final transcripts
- [ ] Implement `finalize` and `done` commands
- [ ] Handle 20-second timeout
- [ ] Implement error handling and reconnection

### TTS Implementation
- [x] Implement WebSocket connection to TTS endpoint
- [x] Implement generation request formatting
- [x] Generate and manage unique `context_id` values
- [x] Send JSON generation requests with all required and optional fields
- [x] **Handle raw binary PCM audio chunks** (NOT JSON) - ✅ IMPLEMENTED
- [x] **Handle JSON control messages** (done, error, timestamps) - ✅ IMPLEMENTED
- [x] **Implement message type detection** (binary vs JSON) - ✅ IMPLEMENTED
- [x] Handle `done` response messages (JSON) - ✅ IMPLEMENTED
- [x] Handle `error` response messages (JSON) - ✅ IMPLEMENTED  
- [x] Handle `timestamps` response messages (JSON) - ✅ IMPLEMENTED
- [x] Implement `add_timestamps` parameter support - ✅ IMPLEMENTED
- [x] Implement `continue` parameter for prosody continuation - ✅ IMPLEMENTED
- [x] Implement `max_buffer_delay_ms` parameter - ✅ IMPLEMENTED
- [x] Implement context cancellation (`cancel: true`) - ✅ IMPLEMENTED
- [x] Decode and play audio chunks (raw PCM, no decoding needed)
- [x] Implement error handling and reconnection

### Bidirectional Flow
- [ ] Connect STT and TTS pipelines
- [ ] Implement context management
- [ ] Handle interruptions (cancel TTS on new STT)
- [ ] Implement prosody continuation
- [ ] Measure and optimize latency

### Testing & Optimization
- [ ] Test connection establishment
- [ ] Test audio format compatibility
- [ ] Test chunking strategies
- [ ] Test error handling and recovery
- [ ] Measure end-to-end latency
- [ ] Optimize buffer sizes
- [ ] Test interruption handling
- [ ] Test multiple contexts
- [ ] Load testing (if applicable)

---

## REFERENCE LINKS

### Official Documentation
- **TTS WebSocket API**: `https://docs.cartesia.ai/2025-04-16/api-reference/tts/tts`
- **STT WebSocket API**: `https://docs.cartesia.ai/api-reference/stt/stt`
- **API Comparison**: `https://docs.cartesia.ai/api-reference/tts/compare-tts-endpoints`

### SDK & Libraries
- **Python SDK**: `https://github.com/cartesia-ai/cartesia-python`
- **Pipecat Integration**: `https://docs.pipecat.ai/server/services/tts/cartesia`

---

## CONCLUSION

This document provides comprehensive specifications for implementing bidirectional conversational flows using Cartesia AI's WebSocket APIs. Follow these specifications carefully to achieve optimal latency and real-time performance.

### Key Takeaways
1. **Pre-establish connections** to avoid ~200ms latency
2. **Use 100ms audio chunks** for STT for optimal latency
3. **Stream TTS audio chunks** immediately for low perceived latency
4. **Use unique `context_id`** for each conversational turn
5. **Handle interruptions** by canceling contexts and starting new ones
6. **Implement robust error handling** and reconnection logic
7. **Monitor latency metrics** to optimize performance

---

---

**Document Version**: 1.0  
**Last Updated**: Based on Cartesia API version `2025-04-16`  
**Comprehensive Research**: Complete specifications from `docs.cartesia.ai`

