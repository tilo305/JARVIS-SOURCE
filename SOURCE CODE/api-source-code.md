# API SOURCE CODE DOCUMENTATION
**JARVIS ETERNITY - Complete API Integration Reference**

**Last Updated**: 2025-11-26  
**Status**: ✅ Production Ready

---

## 📋 TABLE OF CONTENTS

1. [Overview](#overview)
2. [Google Home API](#google-home-api)
3. [Yahoo Fantasy API](#yahoo-fantasy-api)
4. [Supabase API](#supabase-api)
5. [Cartesia Voice API](#cartesia-voice-api)
6. [Ollama API](#ollama-api)
7. [External API Integrations](#external-api-integrations)
8. [Integration Services](#integration-services)
9. [Authentication & Configuration](#authentication--configuration)
10. [Error Handling](#error-handling)
11. [Performance Metrics](#performance-metrics)

---

## 🎯 OVERVIEW

JARVIS ETERNITY integrates with multiple APIs and services:

### Core APIs
- **Google Home API** - Smart home device control
- **Yahoo Fantasy API** - Fantasy sports management
- **Supabase API** - PostgreSQL database with pgvector
- **Cartesia API** - Real-time voice STT/TTS
- **Ollama API** - Local LLM processing

### External APIs
- **WeatherAPI.com** - Weather data and forecasts
- **Tavily API** - Internet search
- **Perplexity API** - AI-powered search
- **N8N API** - Workflow automation
- **Relevance AI** - AI agent platform
- **HuggingFace** - Model hosting

### Integration Services
- **Blender Service** - 3D model processing
- **Docker Desktop Service** - Container management

---

## 🏠 GOOGLE HOME API

### File Location
```
src/services/google-home/google-home-api-client.js
```

### Class: `GoogleHomeAPIClient`

**Purpose**: Makes authenticated API calls to Google Home/Smart Device Management API for real device control.

**Features**:
- OAuth 2.0 authenticated requests
- Device discovery and listing
- Device state management
- Room-based device control
- Error handling with retries
- API response validation

### Configuration

**Environment Variables**:
```env
GOOGLE_HOME_ENABLED=true
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REDIRECT_URI=http://localhost:3000/oauth/callback
GOOGLE_AGENT_USER_ID=jarvis-user
GOOGLE_SDM_PROJECT_ID=jarvis-fully-loaded-477200
GOOGLE_REFRESH_TOKEN=your-google-refresh-token
```

### API Methods

#### `executeDeviceCommand({ deviceId, room, trait, params })`
Execute a command on a device or room.

**Parameters**:
- `deviceId` (string, optional) - Specific device ID
- `room` (string, optional) - Room name for device discovery
- `trait` (string, required) - Device trait (OnOff, Brightness, ColorSetting, etc.)
- `params` (object, required) - Trait-specific parameters

**Returns**: `Promise<Object>`
```javascript
{
  success: boolean,
  deviceId?: string,
  room?: string,
  trait: string,
  params: object,
  response?: object,
  errorDetails?: array,
  devicesAffected?: number,
  timestamp: number
}
```

**Example**:
```javascript
const result = await apiClient.executeDeviceCommand({
  room: 'living room',
  trait: 'OnOff',
  params: { on: true }
});
```

#### `listDevices(auth)`
List all available devices.

**Returns**: `Promise<Array<Device>>`

**Example**:
```javascript
const devices = await apiClient.listDevices(auth);
```

#### `getDeviceState({ deviceId, room })`
Get current state of a device or all devices in a room.

**Parameters**:
- `deviceId` (string, optional) - Specific device ID
- `room` (string, optional) - Room name

**Returns**: `Promise<Object>`
```javascript
{
  success: boolean,
  state?: object,
  devices?: array,
  online: boolean,
  timestamp: number
}
```

#### `requestSync()`
Request device sync to refresh device list.

**Returns**: `Promise<{ success: boolean }>`

#### `reportState(deviceId, state)`
Report device state for proactive updates.

**Parameters**:
- `deviceId` (string) - Device ID
- `state` (object) - Device state object

**Returns**: `Promise<{ success: boolean }>`

### Implementation Details

**OAuth Flow**:
1. Uses `OAuthManager` for token management
2. Automatic token refresh
3. Validates access tokens before requests

**Device Discovery**:
- Uses Smart Device Management API for device listing
- Normalizes room names for matching
- Filters devices by trait compatibility
- Supports partial room name matching

**Error Handling**:
- Validates API responses for actual success/failure
- Checks for ERROR status in response payload
- Provides detailed error information
- Logs all API interactions

**Room Matching**:
- Normalizes room names (lowercase, trim, remove special chars)
- Supports exact and partial matching
- Checks multiple room fields (room, roomHint, name.room)
- Handles device names containing room information

---

## 🏈 YAHOO FANTASY API

### File Location
```
src/services/yahoo-fantasy/yahoo-fantasy-api-client.js
```

### Class: `YahooFantasyAPIClient`

**Purpose**: Manages Yahoo Fantasy Sports API interactions.

**Features**:
- OAuth 2.0 authentication
- League and team management
- Player data retrieval
- Transaction management

### Configuration

**Environment Variables**:
```env
YAHOO_CLIENT_ID=<client_id>
YAHOO_CLIENT_SECRET=<client_secret>
YAHOO_REDIRECT_URI=http://localhost:3000/oauth/callback
```

### OAuth Manager

**File**: `src/services/yahoo-fantasy/auth/yahoo-oauth-manager.js`

**Features**:
- Token acquisition and refresh
- Secure token storage
- Automatic token renewal

---

## 🗄️ SUPABASE API

### File Location
```
src/services/memory/supabase-client.js
```

### Class: `SupabaseClient`

**Purpose**: Production-ready database client with connection pooling and error handling.

**Features**:
- PostgreSQL database operations
- pgvector for semantic search
- Connection health monitoring
- Performance metrics tracking
- Event-driven architecture

### Configuration

**Environment Variables**:
```env
SUPABASE_URL=https://qqgwpoojqcquybysavts.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_KEY=${SUPABASE_SERVICE_ROLE_KEY}
```

### API Methods

#### `insert(table, data)`
Insert a record into a table.

**Parameters**:
- `table` (string) - Table name
- `data` (object) - Data to insert

**Returns**: `Promise<Object>` - Inserted record

**Example**:
```javascript
const record = await supabaseClient.insert('conversations', {
  user_id: 'user123',
  message: 'Hello',
  timestamp: new Date()
});
```

#### `update(table, filter, data)`
Update records in a table.

**Parameters**:
- `table` (string) - Table name
- `filter` (object) - Filter criteria
- `data` (object) - Data to update

**Returns**: `Promise<Object>` - Updated record

**Example**:
```javascript
const updated = await supabaseClient.update(
  'conversations',
  { id: 123 },
  { message: 'Updated message' }
);
```

#### `select(table, options)`
Select records from a table.

**Parameters**:
- `table` (string) - Table name
- `options` (object, optional) - Query options
  - `columns` (string|array) - Columns to select
  - `filter` (object) - Filter criteria
  - `order` (object) - Ordering: `{ column, ascending }`
  - `limit` (number) - Result limit

**Returns**: `Promise<Array>` - Selected records

**Example**:
```javascript
const records = await supabaseClient.select('conversations', {
  filter: { user_id: 'user123' },
  order: { column: 'timestamp', ascending: false },
  limit: 10
});
```

#### `delete(table, filter)`
Delete records from a table.

**Parameters**:
- `table` (string) - Table name
- `filter` (object) - Filter criteria

**Returns**: `Promise<boolean>` - Success status

#### `callFunction(functionName, params)`
Call a PostgreSQL function.

**Parameters**:
- `functionName` (string) - Function name
- `params` (object) - Function parameters

**Returns**: `Promise<any>` - Function result

#### `checkHealth()`
Check if Supabase connection is healthy.

**Returns**: `Promise<boolean>`

#### `getMetrics()`
Get current performance metrics.

**Returns**: `Object`
```javascript
{
  totalQueries: number,
  successfulQueries: number,
  failedQueries: number,
  totalLatency: number,
  avgLatency: number,
  healthy: boolean,
  lastHealthCheck: Date,
  successRate: string
}
```

### Singleton Pattern

**Usage**:
```javascript
import { getSupabaseClient } from './supabase-client.js';

const client = getSupabaseClient();
await client.insert('table', data);
```

---

## 🎤 CARTESIA VOICE API

### STT WebSocket

**File**: `src/services/cartesia/stt-websocket.js`

**Purpose**: Real-time Speech-to-Text with ink-whisper model.

**Features**:
- Binary PCM_S16LE @ 16kHz audio input
- URL parameter authentication
- Keepalive system (prevents 20s timeout)
- Automatic reconnection with exponential backoff
- Manual close detection

**Configuration**:
```env
CARTESIA_API_KEY=sk_car_GYAnGSmHkAFGYbr52wL9HG
CARTESIA_VERSION=2025-04-16
```

**WebSocket URL**:
```
wss://api.cartesia.ai/tts/v1/stream?api_key={apiKey}&cartesia_version={version}
```

### TTS WebSocket

**File**: `src/services/cartesia/tts-websocket.js`

**Purpose**: Real-time Text-to-Speech with sonic-2 model (40ms TTFB).

**Features**:
- Base64-wrapped PCM_F32LE @ 48kHz output
- Byte accumulation for non-aligned chunks
- Context management for prosody continuation
- TTFB measurement
- Voice quality controls (speed, emotion, stability)

**Configuration**:
```env
CARTESIA_VOICE_ID=95131c95-525c-463b-893d-803bafdf93c4
CARTESIA_VOICE_SPEED=0.8
CARTESIA_VOICE_EMOTION=professional
CARTESIA_VOICE_VOLUME=1.0
CARTESIA_MAX_SILENCE_SECS=5.0
```

**WebSocket URL**:
```
wss://api.cartesia.ai/tts/v1/stream?api_key={apiKey}&cartesia_version={version}
```

### Bidirectional Client

**File**: `src/services/cartesia/bidirectional-client.js`

**Purpose**: Coordinates STT + TTS for full voice pipeline.

**Features**:
- Interruption handling
- Prosody continuation support
- Event-driven architecture
- Automatic flow orchestration

---

## 🤖 OLLAMA API

### Service

**File**: `src/services/ai/ollama-service.js`

**Purpose**: Local LLM chat with streaming.

**Features**:
- Streaming responses with TTFB tracking (<100ms target)
- Conversation history management
- Health monitoring with automatic checks
- Pre-warming to eliminate cold-start
- Performance metrics tracking
- Model switching support

### Configuration

**Environment Variables**:
```env
OLLAMA_MODEL=llama3.1:8b-instruct-q8_0
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_EMBEDDING_MODEL=nomic-embed-text
OLLAMA_EMBEDDING_DIMENSION=768
OLLAMA_TIMEOUT=30000
```

### API Endpoints

**Base URL**: `http://localhost:11434`

**Endpoints**:
- `GET /api/tags` - List available models
- `POST /api/generate` - Generate text
- `POST /api/chat` - Chat completion
- `POST /api/embeddings` - Generate embeddings

### Embedding Service

**File**: `src/services/ai/ollama-embedding-service.js`

**Purpose**: Vector embeddings for RAG and semantic search.

**Features**:
- 768-dimensional embeddings
- Batch processing
- Performance optimization

---

## 🌐 EXTERNAL API INTEGRATIONS

### Weather API

**Provider**: WeatherAPI.com

**Configuration**:
```env
WEATHER_API_KEY=e590897a9ea7a5e7448253861d1e4703
```

**Usage**: Referenced in `AgenticOllamaService.js` for weather queries.

**Capabilities**:
- Current weather
- Forecasts
- Air quality data

### Tavily API

**Provider**: Tavily Search API

**Configuration**:
```env
TAVILY_API_KEY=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
```

**Purpose**: Internet search for real-time information.

**Use Cases**:
- Current/recent information (news, weather, stocks)
- Online search queries
- Real-time data retrieval
- Fact-checking

**Integration**: Referenced in `AgenticOllamaService.js` system prompt.

### Perplexity API

**Provider**: Perplexity AI

**Configuration**:
```env
PERPLEXITY_API_KEY=your-perplexity-api-key
```

**Purpose**: AI-powered search and information retrieval.

### N8N API

**Provider**: N8N Workflow Automation

**Configuration**:
```env
N8N_API_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Purpose**: Workflow automation and integration.

### Relevance AI

**Provider**: Relevance AI Platform

**Configuration**:
```env
RELEVANCE_AI_AUTH_TOKEN=568b2842-56b1-40b4-a4d1-143eb69012ac:sk-YWY3NWU2N2UtZDRmYy00ZmIxLTk0YTktYWVhNWQxYjZkNmMz
```

**Purpose**: AI agent platform integration.

### HuggingFace

**Provider**: HuggingFace Model Hub

**Configuration**:
```env
HUGGINGFACE_TOKEN=your-huggingface-token
```

**Purpose**: Model hosting and inference.

---

## 🔧 INTEGRATION SERVICES

### Blender Service

**File**: `src/services/integrations/blender-service.js`

**Class**: `BlenderService`

**Purpose**: Executes Blender Python scripts for 3D model processing.

**Features**:
- Headless Blender execution
- GLB/GLTF processing
- Hologram material application
- Error handling and logging
- Process timeout management

**Methods**:
- `checkBlenderAvailable()` - Check if Blender is installed
- `processHologram(inputPath, outputPath)` - Process GLB with hologram material
- `executeBlenderScript(scriptPath, args)` - Execute Python script
- `cancel()` - Cancel current processing
- `getStatus()` - Get service status

**Configuration**:
- Auto-detects Blender executable path
- Supports Windows, macOS, Linux
- Configurable timeout (default: 5 minutes)

### Docker Desktop Service

**File**: `src/services/integrations/docker-desktop-service.js`

**Class**: `DockerDesktopService`

**Purpose**: Container management and Docker Desktop integration.

**Features**:
- Container lifecycle management
- Image operations
- Network management
- Volume management

### Home Assistant Client

**File**: `src/services/integrations/home-assistant-client.js`

**Class**: `HomeAssistantClient`

**Purpose**: Home Assistant API integration for smart home control.

---

## 🔐 AUTHENTICATION & CONFIGURATION

### OAuth 2.0 Flow

**Google Home**:
1. Client credentials in `.env`
2. OAuth manager handles token acquisition
3. Automatic token refresh
4. Secure token storage

**Yahoo Fantasy**:
1. OAuth manager in `src/services/yahoo-fantasy/auth/yahoo-oauth-manager.js`
2. Token refresh mechanism
3. Secure storage

### API Key Authentication

**Cartesia**:
- API key in URL query parameters
- Version parameter required
- WebSocket connection

**External APIs**:
- API keys stored in `.env`
- Passed in request headers or query parameters
- Environment-specific configuration

### Environment Variables

**Location**: `.env` (root directory)

**Key Variables**:
```env
# Core
NODE_ENV=development
LOG_LEVEL=info

# Cartesia
CARTESIA_API_KEY=sk_car_...
CARTESIA_VOICE_ID=95131c95-525c-463b-893d-803bafdf93c4
CARTESIA_VERSION=2025-04-16
CARTESIA_MODEL=sonic-2

# Ollama
OLLAMA_MODEL=llama3.1:8b-instruct-q8_0
OLLAMA_BASE_URL=http://localhost:11434

# Supabase
SUPABASE_URL=https://...
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

# Google Home
GOOGLE_HOME_ENABLED=true
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_SDM_PROJECT_ID=...

# External APIs
WEATHER_API_KEY=...
TAVILY_API_KEY=...
PERPLEXITY_API_KEY=...
N8N_API_KEY=...
RELEVANCE_AI_AUTH_TOKEN=...
HUGGINGFACE_TOKEN=...
```

---

## ⚠️ ERROR HANDLING

### Google Home API

**Error Types**:
- Authentication errors (OAuth token issues)
- Device not found
- Trait not supported
- API rate limiting
- Network errors

**Handling**:
- Validates API responses for actual success/failure
- Checks ERROR status in response payload
- Provides detailed error information
- Automatic retry with exponential backoff

### Supabase API

**Error Types**:
- Connection errors
- Query errors
- Authentication errors
- Rate limiting

**Handling**:
- Health checks before operations
- Automatic connection retry
- Detailed error logging
- Metrics tracking

### Cartesia API

**Error Types**:
- WebSocket connection failures
- Authentication errors
- Timeout errors
- Audio format errors

**Handling**:
- Automatic reconnection with exponential backoff
- Keepalive system prevents timeouts
- Manual close detection prevents reconnect loops
- Error event emission

### Ollama API

**Error Types**:
- Service unavailable
- Model not found
- Timeout errors
- Generation errors

**Handling**:
- Health monitoring
- Automatic service checks
- Fallback responses
- Performance metrics

---

## 📊 PERFORMANCE METRICS

### Supabase Metrics

**Tracked**:
- Total queries
- Successful queries
- Failed queries
- Average latency
- Success rate

**Access**:
```javascript
const metrics = await supabaseClient.getMetrics();
```

### Cartesia Metrics

**Tracked**:
- TTFB (Time to First Byte)
- Audio chunk processing time
- Connection uptime
- Reconnection attempts

### Ollama Metrics

**Tracked**:
- TTFB (<100ms target)
- Tokens per second
- Model load time
- Health check latency

### Google Home Metrics

**Tracked**:
- Command execution time
- Device discovery time
- API response time
- Success rate

---

## 🔄 EVENT SYSTEM

### Supabase Events

**Events Emitted**:
- `health:check` - Health check completed
- `data:insert` - Record inserted
- `data:update` - Record updated
- `data:select` - Records selected
- `data:delete` - Record deleted
- `function:call` - Function called

**Usage**:
```javascript
supabaseClient.on('data:insert', ({ table, latency }) => {
  console.log(`Inserted into ${table} in ${latency}ms`);
});
```

### Cartesia Events

**Events Emitted**:
- `connected` - WebSocket connected
- `disconnected` - WebSocket disconnected
- `audio` - Audio data received
- `error` - Error occurred
- `transcript` - STT transcript received

### Google Home Events

**Events Emitted**:
- `command:executed` - Command executed
- `device:discovered` - Device discovered
- `state:updated` - Device state updated
- `error` - Error occurred

---

## 📝 USAGE EXAMPLES

### Google Home - Turn On Lights

```javascript
import { GoogleHomeAPIClient } from './google-home-api-client.js';
import { OAuthManager } from './auth/oauth-manager.js';

const oauthManager = new OAuthManager();
const apiClient = new GoogleHomeAPIClient(oauthManager);

const result = await apiClient.executeDeviceCommand({
  room: 'living room',
  trait: 'OnOff',
  params: { on: true }
});

if (result.success) {
  console.log(`Turned on ${result.devicesAffected} device(s)`);
}
```

### Supabase - Store Conversation

```javascript
import { getSupabaseClient } from './supabase-client.js';

const client = getSupabaseClient();

const conversation = await client.insert('conversations', {
  user_id: 'user123',
  message: 'Hello JARVIS',
  response: 'Hello, how can I help?',
  timestamp: new Date()
});
```

### Cartesia - Voice Pipeline

```javascript
import { CartesiaBidirectionalClient } from './cartesia/bidirectional-client.js';

const client = new CartesiaBidirectionalClient({
  apiKey: process.env.CARTESIA_API_KEY,
  voiceId: process.env.CARTESIA_VOICE_ID
});

// Start voice session
await client.start();

// Send audio for STT
client.sendAudio(audioBuffer);

// Send text for TTS
await client.speak('Hello, how can I help?');
```

### Ollama - Chat Completion

```javascript
import { OllamaService } from './ollama-service.js';

const ollama = new OllamaService({
  baseUrl: process.env.OLLAMA_BASE_URL,
  model: process.env.OLLAMA_MODEL
});

const response = await ollama.chat('Hello, how are you?');
console.log(response.message);
```

---

## 🚀 INTEGRATION PATTERNS

### Service Initialization

**Pattern**: Sequential initialization with dependency management

```javascript
// 1. Initialize OAuth managers
const oauthManager = new OAuthManager();

// 2. Initialize API clients
const apiClient = new GoogleHomeAPIClient(oauthManager);

// 3. Initialize services
const service = new Service(apiClient);

// 4. Health checks
await service.checkHealth();
```

### Error Recovery

**Pattern**: Graceful degradation with fallbacks

```javascript
try {
  const result = await apiClient.executeCommand(params);
  return result;
} catch (error) {
  log.error('API call failed:', error);
  
  // Fallback or retry logic
  if (error.retryable) {
    return await retryWithBackoff(() => apiClient.executeCommand(params));
  }
  
  throw error;
}
```

### Event-Driven Architecture

**Pattern**: Event emission for loose coupling

```javascript
// Service emits events
this.emit('data:inserted', { table, record });

// Consumers listen
service.on('data:inserted', ({ table, record }) => {
  // Handle event
});
```

---

## 🔍 DEBUGGING

### API Debugging Tools

**Console Debuggers** (F12):
- `JARVIS_DEBUG` - Master system debug
- `WS_DEBUG` - WebSocket monitoring
- `AUDIO_DEBUG` - Audio troubleshooting

### Logging

**Log Files**:
- `logs/system-control.log` - System control operations
- `logs/jarvis-main.log` - Main process logs
- `logs/error.log` - Error logs

### Health Checks

**All services support health checks**:
```javascript
const isHealthy = await service.checkHealth();
console.log('Service healthy:', isHealthy);
```

---

## 📚 ADDITIONAL RESOURCES

### Documentation Files
- `@cArTeSiA dOcS.md` - Cartesia API documentation
- `@oLLAmA dOcS.md` - Ollama API documentation
- `@sUpAbAsE pOsTgReS dOcS.md` - Supabase documentation
- `@nOdE dOcS.md` - Node.js integration guide

### Integration Guides
- `BACKEND-INTEGRATION-COMPLETE.md` - Backend integration status
- `INTEGRATION-VERIFICATION-GUIDE.md` - Integration verification

---

## ✅ VERIFICATION CHECKLIST

### Google Home API
- [ ] OAuth credentials configured
- [ ] Device discovery working
- [ ] Command execution successful
- [ ] Error handling tested

### Supabase API
- [ ] Connection established
- [ ] Health check passing
- [ ] CRUD operations working
- [ ] Metrics tracking active

### Cartesia API
- [ ] WebSocket connections stable
- [ ] STT transcription accurate
- [ ] TTS audio quality good
- [ ] TTFB within target (<40ms)

### Ollama API
- [ ] Service running
- [ ] Models available
- [ ] Streaming working
- [ ] Health checks passing

### External APIs
- [ ] API keys configured
- [ ] Requests successful
- [ ] Error handling implemented
- [ ] Rate limiting respected

---

**END OF API SOURCE CODE DOCUMENTATION**

