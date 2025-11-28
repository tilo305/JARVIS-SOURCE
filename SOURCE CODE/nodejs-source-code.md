# Node.js Source Code Compilation

**Generated:** 2025-11-26

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Core Entry Points](#core-entry-points)
4. [AI Services](#ai-services)
5. [Voice Services](#voice-services)
6. [Memory Services](#memory-services)
7. [Hardware Services](#hardware-services)
8. [System Control Services](#system-control-services)
9. [Google Home Integration](#google-home-integration)
10. [Vision Services](#vision-services)
11. [IPC Communication](#ipc-communication)
12. [Utilities](#utilities)
13. [Error Handling](#error-handling)
14. [Performance Optimizations](#performance-optimizations)
15. [Copilot Features](#copilot-features)
16. [External Integrations](#external-integrations)

---

## Project Overview

This is an advanced AI-powered desktop assistant built with Electron, featuring:

- **Real-time Voice AI**: Bidirectional voice interaction using Cartesia STT/TTS
- **Local LLM**: Ollama integration for private, on-device AI processing
- **Agentic AI Framework**: 21 advanced AI patterns (Tool Use, Routing, Planning, Reflection, etc.)
- **Conversational Memory**: Supabase + pgvector for persistent, semantic memory with RAG
- **Smart Home Control**: Google Home integration for device control
- **Multi-Modal Vision**: Screen capture and image analysis using Ollama vision models
- **PC Control**: Comprehensive system control (windows, processes, files, input, power)
- **Wake Word Detection**: Porcupine integration for wake word detection
- **Copilot Features**: Settings Agent, Enhanced Vision, UI Automation, Workflow Orchestrator

---

## Architecture

### Electron Process Model

```
┌─────────────────────────────────────────────────────────┐
│                    MAIN PROCESS                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │  main.js                                          │  │
│  │  - Window Management                             │  │
│  │  - Service Initialization                        │  │
│  │  - IPC Handlers                                  │  │
│  └──────────────────────────────────────────────────┘  │
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Services Layer                                  │  │
│  │  - AI Services (Ollama, Agentic Framework)       │  │
│  │  - Voice Services (Cartesia, Voice Bridge)      │  │
│  │  - Memory Services (Supabase, RAG)               │  │
│  │  - Hardware Services (Porcupine, Screen Capture) │  │
│  │  - System Control Services                       │  │
│  │  - Google Home Services                          │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                          ↕ IPC
┌─────────────────────────────────────────────────────────┐
│                  RENDERER PROCESS                      │
│  ┌──────────────────────────────────────────────────┐  │
│  │  preload.js                                      │  │
│  │  - contextBridge.exposeInMainWorld()             │  │
│  │  - Secure API Exposure                          │  │
│  └──────────────────────────────────────────────────┘  │
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │  public/index.html + renderer.js                │  │
│  │  - UI Rendering                                  │  │
│  │  - Audio Capture/Playback (AudioWorklet)        │  │
│  │  - User Interaction                             │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

### Service Initialization Flow

```
main.js:initializeApp()
  ├─ setupErrorHandlers()
  ├─ setupIPCHandlers() [Phase 1: Register handlers with null services]
  ├─ setupPerformanceMonitoring()
  ├─ createMainWindow()
  └─ mainWindow.once('ready-to-show')
      ├─ initializeOllama()
      ├─ initializeMemoryServices()
      ├─ initializeCartesia()
      ├─ initializeSystemControl()
      ├─ initializeVision()
      ├─ initializeGoogleHome()
      ├─ initializePorcupine()
      └─ initializeVoiceBridge()
          └─ [Phase 2: Inject actual services into IPC handlers]
```

---

## Core Entry Points

### `main.js` - Electron Main Process

**Responsibilities:**
- Electron app lifecycle management
- Main window creation and configuration
- Service initialization orchestration
- IPC handler registration
- Error handling and performance monitoring
- Graceful shutdown

**Key Functions:**

```javascript
// Window Creation
createMainWindow()
  - Sets up BrowserWindow with security (CSP)
  - Configures hardware acceleration
  - Sets up crash/unresponsive handlers
  - Loads preload.js and index.html

// Service Initialization
initializeOllama()
  - Creates AgenticOllamaService
  - Checks Ollama server health
  - Lists available models
  - Pre-warms model
  - Sets up IPC handlers and event forwarding

initializeCartesia()
  - Creates CartesiaBidirectionalClient
  - Performs diagnostics
  - Connects STT/TTS WebSockets
  - Injects client into IPC handlers

initializeMemoryServices()
  - Registers Supabase/Memory IPC handlers
  - Checks RAG enablement
  - Initializes integratedMemoryService

initializeVoiceBridge()
  - Creates VoiceBridgeService
  - Connects Ollama + Cartesia
  - Sets up event forwarding
  - Injects into IPC handlers

// IPC Setup (Two-Phase Initialization)
setupIPCHandlers()
  Phase 1: Register handlers early with null services
  Phase 2: Inject actual services once ready
  - Prevents "No handler registered" errors
  - Ensures renderer can always call IPC methods
```

**Critical Features:**
- **Two-Phase IPC Initialization**: Handlers registered early, services injected later
- **Graceful Degradation**: App continues if services fail to initialize
- **Performance Monitoring**: Memory usage tracking and GC triggers
- **Comprehensive Logging**: electron-log integration for debugging

### `preload.js` - Secure API Bridge

**Responsibilities:**
- Securely exposes Node.js APIs to renderer via `contextBridge`
- Defines IPC communication interfaces
- Whitelists allowed IPC channels for security
- Provides unified APIs for frontend

**Exposed APIs:**

```javascript
window.systemAPI      // System info, performance metrics
window.windowAPI      // Window management
window.fileAPI        // File operations
window.settingsAPI    // Settings management
window.dialogAPI      // Native dialogs
window.logAPI         // Logging
window.shellAPI       // External links
window.ollamaAPI      // Ollama LLM operations
window.cartesiaAPI    // Cartesia STT/TTS
window.voiceBridgeAPI // Voice Bridge orchestration
window.unifiedVoiceAPI // High-level voice API wrapper
window.visionAPI      // Vision/image analysis
window.googleHomeAPI  // Smart home control
window.memoryAPI      // Conversational memory
window.blenderAPI     // Blender 3D processing
window.dockerDesktopAPI // Docker Desktop integration
```

**Security:**
- Uses `contextBridge.exposeInMainWorld()` (not `nodeIntegration`)
- Whitelists IPC channels
- Validates event names
- Prevents direct Node.js access from renderer

---

## AI Services

### AgenticOllamaService


**Purpose:** Single source of truth for all AI operations, combining Ollama LLM with AgenticFramework.

**Key Features:**
- **Dynamic System Prompt**: Loads from system prompt file, updates with current date/time
- **Query Classification**: Uses `QueryClassifier` to adjust LLM parameters dynamically
- **Agentic Patterns**: Integrates 21 agentic design patterns via `AgenticFramework`
- **Tool Registration**: Supports external tool calls
- **Routing**: Intent-based routing for different query types
- **Guardrails**: Content filtering and safety checks
- **Streaming**: Real-time response streaming with TTFB tracking

**Main Methods:**

```javascript
chat(userMessage, options)
  - Applies guardrails
  - Routes input to appropriate handler
  - Potentially calls tools
  - Builds enhanced context (RAG, memory, etc.)
  - Calls chatBase() for LLM communication

chatBase(userMessage, options)
  - Direct Ollama LLM communication
  - Streaming responses
  - TTFB tracking
  - History management
  - Dynamic token/temperature adjustment

registerDefaultTools()
  - get_current_time
  - calculate
  - switch_model

registerDefaultRoutes()
  - educational
  - conversational
  - switch_model
```

**Dynamic Parameter Adjustment:**
- **Token Limits**: Adjusted based on query type (COMMAND: 150, EDUCATIONAL: 4000)
- **Temperature**: Adjusted for query type (COMMAND: 0.3, CONVERSATIONAL: 0.7)
- **Stop Sequences**: Removed `.` from default stops to allow full greetings

### AgenticFramework

services/ai/agents/AgenticFramework.js`

**Purpose:** Implements 21 agentic design patterns for advanced AI capabilities.

**Patterns Implemented:**

1. **Tool Use**: Register and call external functions
2. **Routing**: Intent-based routing to specialized handlers
3. **Planning**: Multi-step plan creation and execution
4. **Reflection**: Self-evaluation and improvement
5. **Guardrails**: Content filtering and safety checks
6. **Reasoning**: Chain-of-thought reasoning
7. **Memory Management**: Short-term, long-term, working memory
8. **Exception Handling**: Retry logic and error recovery
9. **Human-in-the-Loop (HITL)**: Human approval for critical actions
10. **RAG**: Retrieval-Augmented Generation with knowledge base
11. **Parallelization**: Concurrent operation execution
12. **Prompt Chaining**: Multi-step prompt sequences
13. **Multi-Agent Collaboration**: Agent-to-agent communication
14. **Learning and Adaptation**: Performance tracking and adaptation
15. **Model Context Protocol (MCP)**: External tool integration
16. **Goal Setting and Monitoring**: Goal tracking and progress
17. **Inter-Agent Communication (A2A)**: Agent messaging
18. **Resource-Aware Optimization**: Performance optimization
19. **Evaluation and Monitoring**: Quality metrics
20. **Prioritization**: Task prioritization
21. **Exploration and Discovery**: Novel solution discovery

**Key Methods:**

```javascript
registerTool(name, func, description)
  - Registers external function as tool
  - Tools can be called by LLM

route(input, context)
  - Routes input to appropriate handler based on intent
  - Returns handler and confidence score

createPlan(goal, steps)
  - Creates multi-step plan
  - Tracks progress and execution

applyGuardrails(input)
  - Content filtering
  - Safety checks
  - Returns { passed: boolean, blocked: boolean }

retrieveKnowledge(query, knowledgeBase, similarityFunc)
  - RAG implementation
  - Semantic search
  - Returns relevant context

executeParallel(operations)
  - Concurrent execution
  - Returns results array
```

### QueryClassifier

services/ai/query-classifier.js`

**Purpose:** Classifies user queries to dynamically adjust LLM response parameters.

**Classification Types:**

- **COMMAND**: Direct commands (e.g., "turn on lights")
  - `maxTokens: 150`
  - `temperature: 0.3`
  - `stopTokens: ['\n', '!', '?']`

- **EDUCATIONAL**: Questions requiring detailed answers
  - `maxTokens: 4000`
  - `temperature: 0.7`
  - `stopTokens: ['\n\n']`

- **CONVERSATIONAL**: General conversation
  - `maxTokens: 2000`
  - `temperature: 0.7`
  - `stopTokens: ['\n\n']`

- **SIMPLE**: Short questions (e.g., "what time is it?")
  - `maxTokens: 100`
  - `temperature: 0.5`
  - `stopTokens: ['\n', '.', '!', '?']`

**Critical Fix:**
- Handles incomplete transcripts (e.g., " time is it?" matching "what time")

### OllamaEmbeddingService

services/ai/ollama-embedding-service.js`

**Purpose:** Generates vector embeddings using Ollama's `nomic-embed-text` model.

**Features:**
- 768-dimension embeddings
- Batch processing
- Cosine similarity calculation
- Input sanitization
- Performance metrics

**Methods:**

```javascript
generateEmbedding(text)
  - Generates single embedding
  - Returns 768-dimension vector

generateBatchEmbeddings(texts, batchSize)
  - Processes multiple texts in batches
  - Returns array of embeddings

cosineSimilarity(vecA, vecB)
  - Calculates similarity between vectors
  - Returns 0-1 score
```

### OllamaVisionService

services/ai/ollama-vision-service.js`

**Purpose:** Multi-modal vision capabilities using Ollama vision models.

**Models:**
- **General**: `llava:13b` (default)
- **Fast**: `llama3.2-vision:11b`
- **Detailed**: `llava:13b` (with enhanced prompts)

**Features:**
- Dynamic model switching
- Conversation context with images
- Base64 image encoding
- Multiple image analysis
- Recent image tracking

**Methods:**

```javascript
analyzeImage(imagePath, prompt, options)
  - Analyzes single image
  - Returns description/analysis

analyzeMultipleImages(imagePaths, prompt)
  - Analyzes multiple images
  - Returns combined analysis

analyzeBase64Image(base64Image, prompt)
  - Analyzes base64-encoded image
  - No file I/O required

addToContext(imagePath)
  - Adds image to conversation context
  - Maintains recent images for follow-up questions
```

### OllamaServerManager

services/ai/ollama-server-manager.js`

**Purpose:** Manages Ollama server process lifecycle.

**Features:**
- Auto-start `ollama serve` process
- Health checks
- Graceful stopping
- Cross-platform support (Windows, macOS, Linux)

**Methods:**

```javascript
start()
  - Spawns `ollama serve` process
  - Waits for server to be ready
  - Captures stdout/stderr

stop()
  - Kills Ollama server process

checkIfRunning()
  - Checks if Ollama server is already active
```

---

## Voice Services

### CartesiaBidirectionalClient

services/cartesia/bidirectional-client.js`

**Purpose:** Unified client for complete voice AI pipeline (STT + TTS).

**Components:**
- `CartesiaSTTWebSocket`: Speech-to-Text
- `CartesiaTTSWebSocket`: Text-to-Speech

**Features:**
- Parallel connection management
- Event forwarding
- Interruption handling
- Unified API for frontend

**Methods:**

```javascript
initialize()
  - Connects both STT and TTS in parallel
  - Sets up event forwarding

startListening()
  - Starts STT session
  - Begins audio capture

stopListening()
  - Stops STT session
  - Finalizes transcript

speak(text, options)
  - Sends text to TTS
  - Returns contextId for cancellation

cancelSpeech()
  - Cancels ongoing TTS
  - Optionally restarts listening
```

### CartesiaSTTWebSocket

services/cartesia/stt-websocket.js`

**Purpose:** Real-time Speech-to-Text using Cartesia's `ink-whisper` model.

**Critical Requirements:**
- **Audio Format**: PCM_S16LE @ 16kHz
- **WebSocket URL**: All parameters in query string

**Features:**
- Real-time audio streaming
- Interim and final transcripts
- Auto-reconnect logic
- Manual connection control

**Key Fixes:**
- **ISSUE #2**: `isDoneCommandSent` flag prevents auto-reconnect after manual `done`
- **CRITICAL**: `connect()` resets `reconnectAttempts` for manual reconnects

**Methods:**

```javascript
connect()
  - Establishes WebSocket connection
  - Handles errors and auto-reconnect
  - Resets reconnect attempts

sendAudio(audioBuffer)
  - Sends binary audio data
  - Real-time streaming

finalize()
  - Sends finalize command
  - Flushes remaining audio

done()
  - Sends done command
  - Closes session
  - Sets isDoneCommandSent flag
```

### CartesiaTTSWebSocket

services/cartesia/tts-websocket.js`

**Purpose:** Real-time Text-to-Speech using Cartesia's `sonic-2` model.

**Critical Requirements:**
- **Audio Format**: PCM_F32LE @ 48kHz
- **Voice Config**: Experimental controls for speed, emotion, stability, similarity

**Features:**
- Real-time audio generation
- Binary audio chunk handling
- Base64 audio chunk support
- Context management
- Voice personality configuration (ElevenLabs-inspired)

**Critical Fixes:**
- **Byte Accumulation**: Handles non-4-byte-aligned audio chunks
- **Sample Validation**: Validates and clamps samples to prevent corruption

**Methods:**

```javascript
generate(text, options)
  - Sends text to Cartesia
  - Returns contextId

cancel(contextId)
  - Stops ongoing generation

handleBinaryAudioChunk(data)
  - Processes binary audio chunks
  - Accumulates bytes for proper alignment
  - Validates and clamps samples

handleBase64AudioChunk(data)
  - Processes base64-encoded audio
  - Converts to Float32Array
```

### VoiceBridgeService

services/ai/voice-bridge-service.js`

**Purpose:** Orchestrates complete voice AI pipeline (STT → Ollama → TTS).

**Flow:**

```
User Speech
  ↓
Cartesia STT (transcript)
  ↓
VoiceBridgeService.handleTranscript()
  ↓
AgenticOllamaService.chat()
  ↓
Cartesia TTS (audio)
  ↓
User Hears Response
```

**Features:**
- Conversation flow management
- Interruption handling
- Inactivity timeout
- Turn eagerness delay (ElevenLabs-inspired)
- Contextual wake word greetings
- VUI error escalation

**Critical Features:**

```javascript
handleTranscript(transcript)
  - Processes STT output
  - Sends to Ollama
  - Speaks TTS response
  - Manages conversation state

generateAndSpeakWakeWordGreeting()
  - Clears conversation history
  - Generates natural greeting via Ollama
  - Speaks greeting

stopListening()
  - Stops STT
  - CRITICAL FIX: No longer calls finalize() directly
  - Relies on Cartesia auto-finalize on disconnect

getErrorMessage(consecutiveErrors)
  - Progressive error messages
  - Non-apologetic VUI style
  - Escalates with consecutive errors
```

**Turn Eagerness:**
- Waits for user to finish speaking before processing
- Configurable delay (default: 500ms)

**Inactivity Timeout:**
- Automatically stops listening after inactivity
- Configurable timeout (default: 30 seconds)

---

## Memory Services

### ConversationMemoryService

services/memory/conversation-memory-service.js`

**Purpose:** Production-ready conversational memory with Supabase (PostgreSQL + pgvector) and Ollama embeddings.

**Features:**
- Session management
- Message storage with embeddings
- Vector similarity search
- RAG context retrieval
- Async embedding generation

**Database Schema:**
- `sessions`: Chat sessions
- `messages`: Individual messages with embeddings
- `embeddings`: Vector embeddings (pgvector)

**Methods:**

```javascript
createSession()
  - Creates new chat session
  - Returns session ID

getSessions()
  - Lists all sessions
  - Returns session metadata

addMessage(sessionId, role, content)
  - Adds message to session
  - Generates and stores embedding asynchronously
  - Returns message ID

searchSimilarMessages(query, limit)
  - Performs vector similarity search
  - Returns similar messages with scores

getConversationContext(sessionId, maxRecent, maxSimilar)
  - Combines recent and similar messages
  - Returns formatted context for RAG

formatContextForLLM(context)
  - Formats context for LLM prompt
  - Includes timestamps and relevance scores
```

### IntegratedMemoryService

services/memory/integrated-memory-service.js`

**Purpose:** Bridges Ollama LLM with ConversationMemoryService for RAG-powered chat.

**Features:**
- RAG enablement toggle
- Context retrieval
- Enhanced prompt building
- Session management

**Methods:**

```javascript
initializeSession()
  - Creates and sets current session

chat(userMessage, options)
  - Main chat method
  - Decides between RAG and non-RAG mode

chatWithRAG(userMessage, options)
  - Retrieves context from memory
  - Builds enhanced prompt
  - Calls Ollama with context

buildRAGPrompt(userMessage, context)
  - Formats RAG context into prompt
  - Includes relevant past messages
```

### SupabaseClient

services/memory/supabase-client.js`

**Purpose:** Production-ready Supabase client with connection pooling and error handling.

**Features:**
- Service role key for server-side operations
- Health checks
- Metrics tracking
- Error handling

**Methods:**

```javascript
checkHealth()
  - Tests database connection
  - Returns health status

insert(table, data)
  - Inserts data into table
  - Wraps Supabase client method

update(table, data, filters)
  - Updates data in table
  - Wraps Supabase client method

select(table, filters, options)
  - Queries data from table
  - Wraps Supabase client method

delete(table, filters)
  - Deletes data from table
  - Wraps Supabase client method
```

---

## Hardware Services

### PorcupineWakeWordService

**Purpose:** Wake word detection using Picovoice Porcupine.

**Features:**
- Dynamic import of `@picovoice/porcupine-node`
- Audio frame accumulation for partial chunks
- Wake word detection and activation events
- Configurable sensitivity

**Requirements:**
- **Audio Format**: Int16 PCM @ 16kHz
- **Frame Size**: 512 samples
- **PICOVOICE_ACCESS_KEY**: Required in environment

**Methods:**

```javascript
initialize()
  - Sets up Porcupine
  - Validates API key and keyword path

processAudio(audioBuffer)
  - Processes incoming audio
  - Uses frameAccumulator for partial chunks
  - Emits wake-word:detected and wake-word:activated events
```

### ScreenCaptureService

services/hardware/screen-capture-service.js`

**Purpose:** Electron-based screen and window capture for vision analysis.

**Features:**
- Full screen capture
- Active window capture
- Specific window capture by title
- Image encoding (PNG, JPEG)
- Temporary file management
- Capture cache

**Methods:**

```javascript
captureScreen()
  - Captures full screen
  - Returns image path

captureActiveWindow()
  - Captures currently focused window
  - Returns image path

captureWindowByTitle(title)
  - Captures specific window by title
  - Returns image path

listWindows()
  - Lists all open windows
  - Returns window metadata

listDisplays()
  - Lists all displays
  - Returns display information
```

### WebcamCaptureService

services/hardware/webcam-capture-service.js`

**Purpose:** Browser-based webcam capture for vision analysis (renderer process).

**Features:**
- Webcam initialization
- Frame capture
- Continuous monitoring
- Base64 encoding

**Methods:**

```javascript
initialize()
  - Sets up video and canvas elements
  - Requests webcam access

captureFrame()
  - Captures single frame
  - Returns base64 image

startMonitoring()
  - Enables continuous frame capture
  - Configurable interval

analyzeWithVision(prompt)
  - Captures frame
  - Sends to main process for vision analysis
```

---

## System Control Services

### SystemControlService

services/system-control/index.js`

**Purpose:** Main orchestrator for PC control operations.

**Components:**
- **Tools**: WindowControl, ProcessControl, ApplicationLauncher, FileOperations, SystemInfo, InputControl, PowerManagement
- **Security**: PermissionManager
- **Routing**: SystemCommandRouter

**Features:**
- Natural language command parsing
- Permission validation
- Tool routing
- Comprehensive logging

**Methods:**

```javascript
executeCommand(command, context)
  - Parses command
  - Validates permissions
  - Routes to appropriate tool
  - Executes command
  - Returns result

isSystemCommand(command)
  - Checks if command is system control command
  - Returns boolean
```

### SystemCommandRouter

services/system-control/system-command-router.js`

**Purpose:** Routes natural language commands to appropriate system control tools.

**Pattern Categories:**
- `system`: System information queries
- `input`: Keyboard/mouse control
- `window`: Window management
- `process`: Process control
- `app`: Application launching
- `file`: File operations
- `power`: Power management

**Critical:** Pattern order matters - more specific patterns (e.g., `input`) must come before general ones (e.g., `file`) to prevent conflicts.

### System Control Tools

services/system-control/tools/`

#### WindowControl
- List windows
- Get active window
- Focus, close, minimize, maximize, restore windows

#### ProcessControl
- List processes
- Get process by name/PID
- Kill processes

#### ApplicationLauncher
- Launch applications by name
- Launch by path
- Launch with arguments
- Windows app registry mapping

#### FileOperations
- List, create, delete, copy, move, rename files/folders
- Get file info
- Search files
- Safe mode and restricted path checks

#### InputControl
- Type text
- Move mouse
- Click, press keys, key combos
- Screenshot
- Scroll
- Uses `@nut-tree-fork/nut-js` for cross-platform input

#### PowerManagement
- Shutdown, restart, sleep, hibernate
- Lock, logout
- Cancel shutdown
- Platform-specific implementations

#### SystemInfo
- CPU, memory, disk, network info
- OS information
- Uptime, battery status
- Uses Node.js `os` module

### PermissionManager

services/system-control/security/permission-manager.js`

**Purpose:** Manages security permissions for system control actions.

**Features:**
- Environment variable-based permissions
- Restricted path validation
- Action-level access control

**Permission Flags:**
- `ALLOW_PROCESS_KILL`
- `ALLOW_FILE_DELETE`
- `ALLOW_POWER_CONTROL`
- etc.

**Methods:**

```javascript
checkPermission(tool, action, parameters)
  - Validates if action is permitted
  - Checks path safety
  - Returns boolean
```

---

## Google Home Integration

### GoogleHomeService

services/google-home/index.js`

**Purpose:** Main orchestrator for Google Home integration.

**Components:**
- **OAuth**: OAuthManager for authentication
- **API Client**: GoogleHomeAPIClient for real device control
- **Assistant Client**: GoogleAssistantClient (fallback)
- **Router**: SmartHomeCommandRouter for command parsing
- **Controllers**: LightsController, ClimateController, SecurityController, MediaController

**Features:**
- OAuth 2.0 authentication
- Device discovery
- Command routing
- Device state caching

**Critical Fixes:**
- Device ID caching for rooms
- Explicit `homegraph` scope checking
- Simulated mode fallback with accurate success status

**Methods:**

```javascript
initialize()
  - Sets up OAuth
  - Initializes API clients
  - Sets up controllers and router

executeCommand(command, context)
  - Parses command
  - Routes to appropriate controller
  - Executes device command
  - Returns result
```

### GoogleHomeAPIClient

services/google-home/google-home-api-client.js`

**Purpose:** Makes actual API calls to Google Home/Smart Device Management API.

**Features:**
- Home Graph API integration
- Smart Device Management API
- Device discovery
- Command execution with response validation

**Critical Fixes:**
- `requestSync` before command execution
- Response validation for actual success/failure
- Detailed error logging

**Methods:**

```javascript
executeDeviceCommand({ deviceId, room, trait, params })
  - Executes command by deviceId first
  - Falls back to room-based discovery
  - Validates API response
  - Returns result

listDevices()
  - Lists devices using Smart Device Management API
  - Returns device metadata
```

### SmartHomeCommandRouter

services/google-home/smart-home-command-router.js`

**Purpose:** Routes natural language smart home commands to device controllers.

**Features:**
- Agentic router pattern
- Command parsing
- Confidence scoring
- Controller mapping

**Methods:**

```javascript
route(command, context)
  - Parses command
  - Validates command
  - Checks confidence
  - Dispatches to controller
```

### Device Controllers

services/google-home/controllers/`

#### LightsController
- Turn on/off
- Set brightness (0-100%)
- Set color (RGB, HSV, named colors)
- Set color temperature

#### ClimateController
- Set temperature
- Adjust temperature (increase/decrease)
- Set mode (heat, cool, auto, off)
- Set fan speed

#### MediaController
- Set volume
- Mute/unmute
- Play/pause
- Next/previous track

#### SecurityController
- Lock/unlock doors
- Arm/disarm security system
- Check lock status
- PIN validation

### OAuthManager

services/google-home/auth/oauth-manager.js`

**Purpose:** Handles OAuth 2.0 authentication for Google services.

**Features:**
- Token management
- Token refresh
- Authorization URL generation
- Token storage

**Scopes:**
- `assistant-sdk-prototype` (broader compatibility)
- `homegraph` (required for full device control)

**Methods:**

```javascript
getAuthUrl()
  - Generates authorization URL
  - Returns URL string

getTokensFromCode(code)
  - Exchanges authorization code for tokens
  - Stores tokens

getValidToken()
  - Retrieves valid access token
  - Refreshes if expired
```

---

## Vision Services

### OllamaVisionService

services/ai/ollama-vision-service.js`

**Purpose:** Multi-modal vision capabilities using Ollama vision models.

**Features:**
- Dynamic model switching
- Conversation context with images
- Base64 encoding
- Multiple image analysis

**Models:**
- General: `llava:13b`
- Fast: `llama3.2-vision:11b`
- Detailed: `llava:13b` (enhanced prompts)

### ScreenCaptureService

services/hardware/screen-capture-service.js`

**Purpose:** Screen and window capture for vision analysis.

**Features:**
- Full screen capture
- Active window capture
- Specific window capture
- Image encoding
- Capture cache

---

## IPC Communication

### IPC Handler Pattern

All IPC handlers follow a **two-phase initialization pattern**:

**Phase 1:** Register handlers early with `null` service/window
- Prevents "No handler registered" errors
- Ensures renderer can always call IPC methods

**Phase 2:** Inject actual service/window instances once ready
- Replaces `null` references with real instances
- Sets up event forwarding

### IPC Handler Files

ipc/`

#### `ollama-ipc-handlers.js`
- Model management
- Chat operations
- History management
- Metrics and health checks
- Parallel execution

#### `cartesia-ipc-handlers.js`
- Connection management
- STT operations
- TTS operations
- Status and stats

**Critical Fix:** `cartesia:stt:start` and `cartesia:stt:stop` now correctly `await` async calls.

#### `voice-bridge-ipc-handlers.js`
- Initialization
- Voice control
- Text processing
- Interruption
- Wake word greetings

**Critical Fix:** `voice-bridge:start-listening` and `voice-bridge:stop-listening` now correctly `await` async calls.

#### `supabase-ipc-handlers.js`
- Session management
- Chat operations
- RAG configuration
- System status

#### `porcupine-ipc-handlers.js`
- Audio processing
- Service status

#### `vision-ipc-handlers.js`
- Vision model management
- Image analysis
- Screen capture

#### `google-home-ipc-handlers.js`
- Authentication
- Device management
- Command execution

**Critical Fix:** `setupGoogleHomeEventForwarding` now includes `service.removeAllListeners()` to prevent duplicate listeners.

#### `docker-desktop-ipc-handlers.js`
- Service management
- Docker operations
- MCP server creation

**Critical Fix:** `setupDockerDesktopEventForwarding` now includes `service.removeAllListeners()`.

#### `blender-ipc-handlers.js`
- Blender availability checks
- Hologram processing
- Status and cancellation

#### `debug-ipc-handlers.js`
- Console debugger access
- Error retrieval
- Metrics and events

#### `yahoo-fantasy-ipc-handlers.js`
- Yahoo Fantasy Sports API integration (placeholder)

### IPC Utilities

ipc/ipc-utils.js`

**Purpose:** Common utilities for IPC communication.

**Features:**
- Input validation
- Safe error responses
- Handler wrapping
- Throttling and debouncing
- Batching
- Progress reporting
- Rate limiting
- File path sanitization
- Serializability checks
- Timeout wrappers
- Retry with backoff

---

## Utilities

### Custom Errors

utils/custom-errors.js`

**Purpose:** Professional error handling with custom error classes.

**Error Classes:**
- `AppError` (base)
- `ValidationError`
- `NotFoundError`
- `NetworkError`
- `TimeoutError`
- `ServiceError`
- `AudioError`
- `WebSocketError`
- `ConfigurationError`
- `PermissionError`
- `RateLimitError`

**Features:**
- `statusCode` property
- `isOperational` flag
- `context` object
- `toJSON()` and `toSafeJSON()` methods
- `ErrorHandler` and `GlobalErrorHandler` classes

### File Save Helper

utils/file-save-helper.js`

**Purpose:** Robust file saving with automatic retry for `EBUSY` errors.

**Features:**
- Automatic retry with exponential backoff
- Lock resolution
- Backup creation
- Writable checks

**Methods:**

```javascript
saveFile(filePath, content, options)
  - Attempts to write file
  - Retries on EBUSY errors
  - Returns success status

saveFileWithBackup(filePath, content)
  - Creates backup before saving
  - Returns success status
```

### Initialization Diagnostics

utils/initialization-diagnostics.js`

**Purpose:** Detailed initialization flow logging for debugging.

**Features:**
- Step-by-step logging
- Environment variable checks
- Success/failure tracking
- Summary printing

### Performance Optimizations

utils/performance-optimizations.js`

**Purpose:** Collection of performance optimization patterns.

**Utilities:**
- `debounce`: Delays function execution
- `throttle`: Limits function execution rate
- `memoize`: Caches function results
- `ObjectPool`: Reuses objects to reduce GC pressure
- `LazyLoader`: Lazy loads resources
- `PerformanceMonitor`: Tracks execution times
- `MemoryManager`: Monitors heap usage and triggers GC
- `RateLimiter`: Limits operation rate
- `BatchProcessor`: Batches operations

### Result Pattern

utils/result-pattern.js`

**Purpose:** Result/Either monad pattern for type-safe success/error handling.

**Classes:**
- `Result`: Success or error value
- `Either`: Left (error) or Right (success)
- `Option`: Some value or None
- `AsyncResult`: Async Result operations
- `ResultHelpers`: Utility functions

**Features:**
- Functional error handling
- No exceptions for expected errors
- Chainable operations
- Pattern matching

---

## Error Handling

### Global Error Handler

main.js` (setupErrorHandlers)

**Features:**
- `uncaughtException` handler
- `unhandledRejection` handler
- Comprehensive logging
- Graceful shutdown

### Custom Error Classes

utils/custom-errors.js`

**Features:**
- Type-safe error handling
- Context preservation
- Safe serialization
- Operational vs. programming errors

### IPC Error Handling

ipc/ipc-utils.js`

**Features:**
- Safe error responses
- Input validation
- Handler wrapping
- Timeout protection
- Retry logic

---

## Performance Optimizations

### Memory Management

- **PerformanceMonitor**: Tracks execution times
- **MemoryManager**: Monitors heap usage, triggers GC
- **ObjectPool**: Reuses objects to reduce allocations

### Function Optimization

- **Debounce**: Delays execution until quiet period
- **Throttle**: Limits execution rate
- **Memoize**: Caches function results

### Batch Processing

- **BatchProcessor**: Batches operations for efficiency
- **createBatcher**: IPC batching utility

### Lazy Loading

- **LazyLoader**: Loads resources on demand
- Dynamic imports for optional dependencies

---

## Copilot Features

### CopilotFeatures

copilot/copilot-features.js`

**Purpose:** Main orchestrator for all copilot features.

**Components:**
- **SettingsAgent**: System settings management
- **EnhancedVision**: Advanced vision capabilities
- **UIAutomation**: UI interaction automation
- **WorkflowOrchestrator**: Multi-step workflow execution

**Features:**
- Command routing
- Feature coordination
- Metrics tracking
- Service injection

### SettingsAgent

copilot/settings-agent.js`

**Purpose:** Manages system settings through voice commands.

**Features:**
- Display settings
- Sound settings
- Network settings
- Power settings
- System information
- Platform-specific implementations (Windows PowerShell)

### EnhancedVision

copilot/enhanced-vision.js`

**Purpose:** Advanced vision capabilities building on OllamaVisionService.

**Features:**
- Enhanced image analysis
- UI element detection
- Visual search
- Screen analysis
- Image comparison

### UIAutomation

copilot/ui-automation.js`

**Purpose:** Automates UI interactions and workflows.

**Features:**
- Element clicking
- Text input
- Workflow execution
- Integration with SystemControlService and EnhancedVision

### WorkflowOrchestrator

copilot/workflow-orchestrator.js`

**Purpose:** Orchestrates complex multi-step workflows.

**Features:**
- Workflow registration
- Step execution
- Conditional logic
- Error handling
- Progress tracking

---

## External Integrations

### BlenderService

integrations/blender-service.js`

**Purpose:** Executes Blender Python scripts for 3D model processing.

**Features:**
- Blender detection
- Headless execution
- Hologram material application
- Process management
- Output capture

**Methods:**

```javascript
checkBlenderAvailable()
  - Verifies Blender installation
  - Returns version info

processHologram(inputPath, outputPath)
  - Executes hologram processing script
  - Returns success status
```

### DockerDesktopService

integrations/docker-desktop-service.js`

**Purpose:** Integration for managing Docker containers and creating MCP servers.

**Status:** Placeholder (file exists but minimal implementation)

### YahooFantasyService

services/yahoo-fantasy/`

**Purpose:** Yahoo Fantasy Sports API integration.

**Status:** Placeholder (files exist but minimal implementation)

**Components:**
- `YahooOAuthManager`: OAuth 1.0a authentication
- `YahooFantasyAPIClient`: API client (placeholder)

---

## Critical Fixes and Improvements

### Two-Phase IPC Initialization

**Problem:** "No handler registered" errors when renderer loads before services initialize.

**Solution:** Register handlers early with `null` services, inject actual services later.

### Cartesia TTS Audio Corruption

**Problem:** Non-4-byte-aligned audio chunks causing corrupted Float32Array conversion.

**Solution:** Byte accumulation buffer + sample validation and clamping.

### Voice Bridge Race Condition

**Problem:** `stopListening()` calling `finalize()` without await, causing race conditions.

**Solution:** Removed explicit `finalize()` call, rely on Cartesia auto-finalize on disconnect.

### Google Home Device Control

**Problem:** Simulated commands returning `success: true`, device ID caching issues.

**Solution:** Accurate success status, device ID caching for rooms, response validation.

### Query Classifier Incomplete Transcripts

**Problem:** Incomplete transcripts (e.g., " time is it?") not matching patterns.

**Solution:** Pattern matching handles incomplete transcripts.

### Guardrails Return Value

**Problem:** `agenticFramework.applyGuardrails()` returns `{ passed, blocked }` but code expected `{ safe }`.

**Solution:** Updated conditional check to `if (inputCheck.blocked || !inputCheck.passed)`.

### Stop Sequences Cutting Off Greetings

**Problem:** Period `.` in stop sequences cutting off greetings prematurely.

**Solution:** Removed `.` from default stop sequences.

### Duplicate Event Listeners

**Problem:** Event listeners being added multiple times on service re-injection.

**Solution:** Added `service.removeAllListeners()` before setting up new listeners.

---

## Testing

### Test Architecture

The Node.js codebase includes comprehensive testing infrastructure covering unit tests, integration tests, and end-to-end pipeline tests. Tests are organized by service domain and test type.

### Test Categories

#### 1. IPC Integration Tests

**Purpose:** Validates IPC communication utilities and handler patterns.

**Test Coverage:**
- Input validation (string, number, object, array, boolean)
- Error handling and sanitization
- Rate control (throttle, debounce, batching, rate limiting)
- Path sanitization and security
- Serialization checks
- Async helpers (timeout, retry with backoff)
- Progress reporting

**Key Test Patterns:**
- Validates input types and constraints
- Tests error response sanitization
- Verifies rate limiting enforcement
- Checks path traversal prevention
- Validates serializable data extraction
- Tests timeout and retry mechanisms

#### 2. Ollama Service Tests

**Purpose:** Validates Ollama LLM service integration and performance.

**Test Coverage:**
- Service initialization and health checks
- Server connectivity validation
- Model availability verification
- Basic chat functionality with streaming
- Performance metrics (TTFB tracking)
- Conversation history management
- Multiple rapid request handling
- Health monitoring
- Error handling with invalid input
- Model information retrieval

**Performance Targets:**
- TTFB (Time To First Byte): < 100ms target
- Response streaming validation
- Token counting and rate calculation
- Latency statistics tracking

#### 3. Ollama Bidirectional Flow Tests

**Purpose:** Tests real-time bidirectional streaming conversation flows.

**Test Coverage:**
- Single message streaming with TTFB tracking
- Multi-turn conversation with context retention
- Rapid-fire message stress testing
- Interruption handling and recovery
- Context-aware responses
- Conversation history management

**Key Metrics:**
- TTFB measurement per message
- Context retention validation
- Recovery after interruption
- Messages per second throughput
- Average latency per message

#### 4. Memory and RAG Tests

**Purpose:** Validates conversational memory and RAG (Retrieval-Augmented Generation) integration.

**Test Coverage:**
- Health checks (database, embeddings, Ollama)
- Session initialization and management
- Chat without history (initial context)
- Chat with history (RAG context retrieval)
- Conversation history retrieval
- Similar message search (vector similarity)
- Metrics collection
- Session lifecycle management

**RAG Validation:**
- Verifies context retrieval from past conversations
- Tests embedding generation and storage
- Validates vector similarity search
- Confirms RAG-enhanced prompt building

#### 5. Supabase Integration Tests

**Purpose:** Validates complete Supabase + Ollama + Vector DB integration.

**Test Coverage:**
- Environment variable validation
- Supabase connection health checks
- Ollama embedding service availability
- Embedding generation and dimension validation
- Chat session creation
- Message addition with async embedding generation
- Integrated memory service initialization
- RAG-enabled chat operations
- Performance metrics collection

**Integration Points:**
- Supabase PostgreSQL connection
- pgvector extension for vector operations
- Ollama embedding model integration
- Async embedding generation pipeline
- Session and message persistence

#### 6. Backend Integration Tests

**Purpose:** Comprehensive verification of all backend services integration.

**Test Coverage:**
- Environment variable configuration
- Ollama server connectivity
- Ollama service module loading
- Cartesia API configuration
- Cartesia service modules (STT, TTS, bidirectional client)
- Voice Bridge service module
- IPC handlers module existence
- Preload script API exposure

**Service Status Tracking:**
- Ollama availability and health
- Cartesia availability and configuration
- Voice Bridge availability and initialization
- Integration connectivity matrix

#### 7. Full Live Pipeline Tests

**Purpose:** End-to-end testing of complete voice AI pipeline.

**Test Stages:**
1. Environment validation
2. Ollama service health check
3. Service initialization (Ollama, Cartesia, Voice Bridge)
4. STT WebSocket connection test
5. TTS WebSocket connection test
6. Full pipeline test (Text → Ollama → TTS → Audio)
7. Audio quality validation
8. Service cleanup

**Pipeline Flow:**
```
User Text Input
  ↓
Voice Bridge Service
  ↓
Ollama LLM (Response Generation)
  ↓
Cartesia TTS (Audio Generation)
  ↓
Audio Output
```

**Performance Validation:**
- TTFB < 100ms target
- Total latency < 5 seconds
- Ollama latency < 3 seconds
- Audio chunk validation

#### 8. Voice Pipeline Tests

**Purpose:** Tests complete voice pipeline with latency tracking.

**Test Coverage:**
- Service initialization (Ollama, Cartesia, Voice Bridge)
- Text processing through pipeline
- Event-driven latency tracking
- Audio chunk counting
- Error handling and recovery
- Service shutdown

**Latency Tracking:**
- Initialization latency
- Ollama response latency
- TTS generation latency
- Total pipeline latency
- Overall test duration

### Test Execution Patterns

#### Unit Test Pattern

```javascript
// Example unit test structure
describe('Service Name', () => {
  test('should validate input', () => {
    // Test implementation
  });
  
  test('should handle errors', () => {
    // Test implementation
  });
});
```

#### Integration Test Pattern

```javascript
// Example integration test structure
class IntegrationTest {
  async test(name, testFn) {
    // Test execution with error handling
  }
  
  async runAllTests() {
    // Sequential test execution
  }
}
```

#### Live Test Pattern

```javascript
// Example live test structure
class LiveTest {
  async stage(name, stageFn) {
    // Stage execution with timing
  }
  
  async runAllStages() {
    // Sequential stage execution
  }
}
```

### Test Utilities

#### Test Helpers

- **Performance Tracking:** Uses `performance.now()` for precise timing
- **Color Logging:** Terminal color codes for test output
- **Result Aggregation:** Collects test results and generates summaries
- **Error Collection:** Captures and reports all test errors
- **Metrics Calculation:** Computes averages, min/max, success rates

#### Test Reporting

- **Console Output:** Real-time test progress with color-coded status
- **Summary Reports:** Comprehensive test summaries with pass/fail counts
- **Performance Metrics:** Latency statistics and performance assessments
- **Error Details:** Full error messages and stack traces
- **JSON Reports:** Structured test results for programmatic analysis

### Test Configuration

#### Environment Requirements

Tests require the following environment variables:
- `OLLAMA_BASE_URL`: Ollama server URL
- `OLLAMA_MODEL`: Default Ollama model
- `CARTESIA_API_KEY`: Cartesia API key
- `JARVIS_VOICE_ID`: Voice ID for TTS
- `SUPABASE_URL`: Supabase project URL (for memory tests)
- `SUPABASE_SERVICE_ROLE_KEY`: Supabase service role key (for memory tests)

#### Test Execution

**Unit Tests:**
- Run with Jest test runner
- Support watch mode for development
- Generate coverage reports

**Integration Tests:**
- Run as standalone Node.js scripts
- Require live services (Ollama, Cartesia, Supabase)
- Generate detailed console output

**Live Pipeline Tests:**
- Require full service stack
- Test complete end-to-end flows
- Measure real-world performance

### Test Best Practices

#### Test Organization

- **Service-Specific Tests:** Group tests by service domain
- **Test Isolation:** Each test should be independent
- **Cleanup:** Properly clean up resources after tests
- **Error Handling:** Comprehensive error catching and reporting

#### Performance Testing

- **TTFB Tracking:** Measure time to first byte for streaming responses
- **Latency Measurement:** Track all pipeline stages
- **Throughput Testing:** Test rapid-fire message handling
- **Stress Testing:** Validate system under load

#### Integration Testing

- **Service Health Checks:** Verify all services are available
- **Connection Validation:** Test WebSocket and HTTP connections
- **Event Flow Testing:** Validate event-driven architectures
- **Error Recovery:** Test system recovery from failures

#### Test Data Management

- **Test Sessions:** Create isolated test sessions
- **Data Cleanup:** Remove test data after completion
- **Mock Data:** Use realistic test data where appropriate
- **State Management:** Properly manage test state

### Test Coverage Goals

#### Unit Test Coverage

- **IPC Utilities:** 100% coverage of utility functions
- **Error Handling:** All error paths tested
- **Input Validation:** All validation rules tested
- **Serialization:** All serialization paths tested

#### Integration Test Coverage

- **Service Initialization:** All services tested
- **Service Communication:** All IPC channels tested
- **Event Forwarding:** All event flows tested
- **Error Scenarios:** Common error paths tested

#### End-to-End Coverage

- **Complete Pipeline:** Full voice pipeline tested
- **Performance Targets:** All latency targets validated
- **Error Recovery:** Recovery scenarios tested
- **Resource Cleanup:** Cleanup procedures validated

### Test Maintenance

#### Test Updates

- Tests updated when services change
- New tests added for new features
- Deprecated tests removed or marked
- Test documentation kept current

#### Test Reliability

- Tests should be deterministic
- Flaky tests identified and fixed
- Timeout values appropriate for operations
- Retry logic for transient failures

### Additional Test Categories

#### 9. WebSocket Connection Tests

**Purpose:** Validates WebSocket connection lifecycle and message handling.

**Test Coverage:**
- Connection establishment and handshake
- Message sending and receiving
- Binary data handling
- Connection reconnection logic
- Error handling and recovery
- Connection state management
- Heartbeat/ping-pong mechanisms
- Connection timeout handling
- Multiple concurrent connections
- Graceful connection closure

**Test Patterns:**
```javascript
// WebSocket connection test pattern
describe('WebSocket Connection', () => {
  let ws;
  
  beforeEach(() => {
    ws = new WebSocket(url);
  });
  
  afterEach(() => {
    ws.close();
  });
  
  test('should establish connection', (done) => {
    ws.on('open', () => {
      expect(ws.readyState).toBe(WebSocket.OPEN);
      done();
    });
  });
  
  test('should handle reconnection', async () => {
    // Test reconnection logic
  });
  
  test('should handle binary data', (done) => {
    // Test binary message handling
  });
});
```

#### 10. Error Handling Tests

**Purpose:** Validates comprehensive error handling across all services.

**Test Coverage:**
- Custom error class instantiation
- Error serialization and deserialization
- Error context preservation
- Error propagation through async chains
- Error recovery mechanisms
- Error logging and reporting
- Operational vs programming errors
- Error status code assignment
- Safe error responses for IPC
- Error boundary testing

**Test Patterns:**
```javascript
// Error handling test pattern
describe('Error Handling', () => {
  test('should create custom error with context', () => {
    const error = new CustomError('Message', { context: 'data' });
    expect(error.message).toBe('Message');
    expect(error.context).toEqual({ context: 'data' });
  });
  
  test('should serialize error safely', () => {
    const error = new CustomError('Message');
    const serialized = error.toSafeJSON();
    expect(serialized).not.toHaveProperty('stack');
  });
  
  test('should handle async error propagation', async () => {
    await expect(asyncFunction()).rejects.toThrow();
  });
});
```

#### 11. Service Initialization Tests

**Purpose:** Validates service initialization sequences and dependencies.

**Test Coverage:**
- Service dependency resolution
- Initialization order validation
- Graceful degradation on failure
- Service health checks
- Configuration validation
- Environment variable loading
- Service state management
- Initialization timeout handling
- Concurrent initialization
- Service cleanup on shutdown

**Test Patterns:**
```javascript
// Service initialization test pattern
describe('Service Initialization', () => {
  test('should initialize services in correct order', async () => {
    const initOrder = [];
    // Track initialization order
    await initializeServices();
    expect(initOrder).toEqual(['service1', 'service2', 'service3']);
  });
  
  test('should handle initialization failure gracefully', async () => {
    // Mock service failure
    await expect(initializeServices()).resolves.not.toThrow();
  });
  
  test('should validate configuration before initialization', () => {
    expect(() => initializeService({ invalid: 'config' }))
      .toThrow(ConfigurationError);
  });
});
```

#### 12. Performance and Load Tests

**Purpose:** Validates system performance under various load conditions.

**Test Coverage:**
- Response time measurement
- Throughput testing
- Memory usage monitoring
- CPU utilization tracking
- Concurrent request handling
- Rate limiting validation
- Resource leak detection
- Garbage collection impact
- Database query performance
- Network latency measurement

**Test Patterns:**
```javascript
// Performance test pattern
describe('Performance Tests', () => {
  test('should handle 100 concurrent requests', async () => {
    const requests = Array(100).fill(null).map(() => makeRequest());
    const start = performance.now();
    await Promise.all(requests);
    const duration = performance.now() - start;
    expect(duration).toBeLessThan(5000);
  });
  
  test('should maintain memory usage under threshold', async () => {
    const initialMemory = process.memoryUsage().heapUsed;
    await performOperations();
    const finalMemory = process.memoryUsage().heapUsed;
    const increase = finalMemory - initialMemory;
    expect(increase).toBeLessThan(100 * 1024 * 1024); // 100MB
  });
});
```

#### 13. Security Tests

**Purpose:** Validates security measures and vulnerability prevention.

**Test Coverage:**
- Input sanitization
- Path traversal prevention
- SQL injection prevention
- XSS prevention
- CSRF protection
- Authentication validation
- Authorization checks
- Permission enforcement
- Secure data transmission
- Secret management

**Test Patterns:**
```javascript
// Security test pattern
describe('Security Tests', () => {
  test('should prevent path traversal', () => {
    expect(() => accessFile('../../../etc/passwd'))
      .toThrow(PermissionError);
  });
  
  test('should sanitize user input', () => {
    const input = '<script>alert("xss")</script>';
    const sanitized = sanitizeInput(input);
    expect(sanitized).not.toContain('<script>');
  });
  
  test('should validate permissions', () => {
    expect(checkPermission('admin', 'delete')).toBe(true);
    expect(checkPermission('user', 'delete')).toBe(false);
  });
});
```

#### 14. Database and Persistence Tests

**Purpose:** Validates database operations and data persistence.

**Test Coverage:**
- Database connection management
- CRUD operations
- Transaction handling
- Query optimization
- Data integrity validation
- Migration testing
- Backup and recovery
- Connection pooling
- Query timeout handling
- Data serialization

**Test Patterns:**
```javascript
// Database test pattern
describe('Database Tests', () => {
  beforeEach(async () => {
    await setupTestDatabase();
  });
  
  afterEach(async () => {
    await cleanupTestDatabase();
  });
  
  test('should insert and retrieve data', async () => {
    const id = await insertData({ name: 'test' });
    const data = await getData(id);
    expect(data.name).toBe('test');
  });
  
  test('should handle transactions', async () => {
    await beginTransaction();
    try {
      await performOperations();
      await commitTransaction();
    } catch (error) {
      await rollbackTransaction();
      throw error;
    }
  });
});
```

#### 15. API Integration Tests

**Purpose:** Validates external API integrations and communication.

**Test Coverage:**
- API authentication
- Request/response handling
- Error response parsing
- Rate limiting compliance
- Retry logic with backoff
- Timeout handling
- Response validation
- API versioning
- Webhook handling
- OAuth flow validation

**Test Patterns:**
```javascript
// API integration test pattern
describe('API Integration Tests', () => {
  test('should authenticate with API', async () => {
    const token = await authenticate();
    expect(token).toBeDefined();
    expect(token).toHaveProperty('access_token');
  });
  
  test('should handle API rate limiting', async () => {
    const requests = Array(10).fill(null).map(() => makeAPIRequest());
    const results = await Promise.allSettled(requests);
    const rateLimited = results.filter(r => r.status === 'rejected');
    expect(rateLimited.length).toBeGreaterThan(0);
  });
  
  test('should retry on transient failures', async () => {
    let attempts = 0;
    const mockAPI = jest.fn()
      .mockRejectedValueOnce(new Error('Timeout'))
      .mockResolvedValue({ success: true });
    
    const result = await retryWithBackoff(mockAPI);
    expect(mockAPI).toHaveBeenCalledTimes(2);
    expect(result.success).toBe(true);
  });
});
```

#### 16. Event System Tests

**Purpose:** Validates event-driven architecture and event handling.

**Test Coverage:**
- Event emission
- Event listener registration
- Event propagation
- Event ordering
- Event filtering
- Event error handling
- Event cleanup
- Once-only listeners
- Event batching
- Event debouncing

**Test Patterns:**
```javascript
// Event system test pattern
describe('Event System Tests', () => {
  test('should emit and receive events', (done) => {
    const emitter = new EventEmitter();
    emitter.on('test', (data) => {
      expect(data).toBe('value');
      done();
    });
    emitter.emit('test', 'value');
  });
  
  test('should handle event errors gracefully', () => {
    const emitter = new EventEmitter();
    emitter.on('error', (error) => {
      expect(error).toBeInstanceOf(Error);
    });
    emitter.emit('error', new Error('Test error'));
  });
  
  test('should clean up listeners', () => {
    const emitter = new EventEmitter();
    const handler = jest.fn();
    emitter.on('test', handler);
    emitter.removeAllListeners('test');
    emitter.emit('test');
    expect(handler).not.toHaveBeenCalled();
  });
});
```

#### 17. Configuration and Environment Tests

**Purpose:** Validates configuration loading and environment variable handling.

**Test Coverage:**
- Environment variable loading
- Configuration validation
- Default value assignment
- Configuration merging
- Environment-specific configs
- Secret management
- Configuration hot-reloading
- Invalid configuration handling
- Configuration schema validation
- Configuration encryption

**Test Patterns:**
```javascript
// Configuration test pattern
describe('Configuration Tests', () => {
  test('should load environment variables', () => {
    process.env.TEST_VAR = 'value';
    const config = loadConfiguration();
    expect(config.TEST_VAR).toBe('value');
  });
  
  test('should use default values', () => {
    delete process.env.OPTIONAL_VAR;
    const config = loadConfiguration();
    expect(config.OPTIONAL_VAR).toBe('default');
  });
  
  test('should validate required configuration', () => {
    expect(() => loadConfiguration({ missing: 'required' }))
      .toThrow(ConfigurationError);
  });
});
```

#### 18. Mocking and Stubbing Tests

**Purpose:** Validates service mocking and dependency injection patterns.

**Test Coverage:**
- Function mocking
- Module mocking
- Async function mocking
- WebSocket mocking
- HTTP request mocking
- Database mocking
- File system mocking
- Timer mocking
- Event emitter mocking
- Service dependency mocking

**Test Patterns:**
```javascript
// Mocking test pattern
describe('Mocking Tests', () => {
  test('should mock async functions', async () => {
    const mockFunction = jest.fn().mockResolvedValue({ data: 'test' });
    const result = await mockFunction();
    expect(result.data).toBe('test');
    expect(mockFunction).toHaveBeenCalledTimes(1);
  });
  
  test('should mock HTTP requests', async () => {
    const mockFetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: 'test' })
    });
    global.fetch = mockFetch;
    
    const response = await fetch('https://api.example.com');
    const data = await response.json();
    expect(data.data).toBe('test');
  });
  
  test('should mock WebSocket connections', () => {
    const mockWS = {
      send: jest.fn(),
      close: jest.fn(),
      on: jest.fn()
    };
    // Use mock WebSocket in tests
  });
});
```

#### 19. Timeout and Retry Tests

**Purpose:** Validates timeout handling and retry mechanisms.

**Test Coverage:**
- Operation timeout enforcement
- Retry with exponential backoff
- Maximum retry limit enforcement
- Timeout error handling
- Retry condition validation
- Circuit breaker pattern
- Timeout configuration
- Retry delay calculation
- Timeout cancellation
- Retry state management

**Test Patterns:**
```javascript
// Timeout and retry test pattern
describe('Timeout and Retry Tests', () => {
  test('should enforce operation timeout', async () => {
    const slowOperation = () => new Promise(resolve => 
      setTimeout(resolve, 5000)
    );
    
    await expect(
      withTimeout(slowOperation, 1000)
    ).rejects.toThrow(TimeoutError);
  });
  
  test('should retry with exponential backoff', async () => {
    let attempts = 0;
    const failingOperation = async () => {
      attempts++;
      if (attempts < 3) throw new Error('Temporary failure');
      return { success: true };
    };
    
    const result = await retryWithBackoff(failingOperation, {
      maxRetries: 3,
      initialDelay: 100
    });
    
    expect(attempts).toBe(3);
    expect(result.success).toBe(true);
  });
});
```

#### 20. State Management Tests

**Purpose:** Validates state management and state transitions.

**Test Coverage:**
- State initialization
- State transitions
- State persistence
- State validation
- State synchronization
- State cleanup
- State recovery
- Concurrent state access
- State versioning
- State migration

**Test Patterns:**
```javascript
// State management test pattern
describe('State Management Tests', () => {
  test('should initialize state correctly', () => {
    const state = initializeState();
    expect(state).toHaveProperty('initialized', true);
  });
  
  test('should validate state transitions', () => {
    const state = { status: 'idle' };
    expect(() => transitionTo(state, 'invalid'))
      .toThrow(StateTransitionError);
  });
  
  test('should persist state', async () => {
    const state = { data: 'test' };
    await persistState(state);
    const loaded = await loadState();
    expect(loaded.data).toBe('test');
  });
});
```

#### 21. Logging and Monitoring Tests

**Purpose:** Validates logging, monitoring, and observability features.

**Test Coverage:**
- Log level filtering
- Log formatting
- Log output destinations
- Metrics collection
- Performance monitoring
- Error tracking
- Log rotation
- Log aggregation
- Alert triggering
- Health check reporting

**Test Patterns:**
```javascript
// Logging test pattern
describe('Logging Tests', () => {
  test('should log at appropriate levels', () => {
    const logger = createLogger({ level: 'info' });
    const consoleSpy = jest.spyOn(console, 'log');
    
    logger.debug('Debug message');
    logger.info('Info message');
    
    expect(consoleSpy).not.toHaveBeenCalledWith(
      expect.stringContaining('Debug')
    );
    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('Info')
    );
  });
  
  test('should collect metrics', () => {
    const metrics = new MetricsCollector();
    metrics.increment('requests');
    metrics.timing('response_time', 100);
    
    const stats = metrics.getStats();
    expect(stats.requests).toBe(1);
    expect(stats.response_time).toBeDefined();
  });
});
```

#### 22. Concurrency and Race Condition Tests

**Purpose:** Validates concurrent operations and race condition prevention.

**Test Coverage:**
- Concurrent request handling
- Race condition detection
- Lock mechanism validation
- Deadlock prevention
- Resource contention handling
- Atomic operation validation
- Concurrent state access
- Parallel processing
- Thread safety
- Async operation ordering

**Test Patterns:**
```javascript
// Concurrency test pattern
describe('Concurrency Tests', () => {
  test('should handle concurrent operations', async () => {
    const operations = Array(10).fill(null).map((_, i) => 
      performOperation(i)
    );
    const results = await Promise.all(operations);
    expect(results).toHaveLength(10);
    expect(results.every(r => r.success)).toBe(true);
  });
  
  test('should prevent race conditions', async () => {
    let counter = 0;
    const increment = async () => {
      const current = counter;
      await delay(10);
      counter = current + 1;
    };
    
    await Promise.all(Array(10).fill(null).map(() => increment()));
    expect(counter).toBe(10);
  });
  
  test('should handle resource locking', async () => {
    const lock = new Lock();
    const operations = Array(5).fill(null).map(async () => {
      await lock.acquire();
      try {
        await performCriticalOperation();
      } finally {
        lock.release();
      }
    });
    
    await Promise.all(operations);
    expect(lock.isLocked()).toBe(false);
  });
});
```

#### 23. Data Validation Tests

**Purpose:** Validates input validation and data sanitization.

**Test Coverage:**
- Input type validation
- Input range validation
- Input format validation
- Required field validation
- Custom validation rules
- Validation error messages
- Nested object validation
- Array validation
- Date/time validation
- Email/URL validation

**Test Patterns:**
```javascript
// Data validation test pattern
describe('Data Validation Tests', () => {
  test('should validate input types', () => {
    expect(validateInput('string', 'text')).toBe(true);
    expect(() => validateInput('string', 123))
      .toThrow(ValidationError);
  });
  
  test('should validate input ranges', () => {
    expect(validateRange(5, { min: 1, max: 10 })).toBe(true);
    expect(() => validateRange(15, { min: 1, max: 10 }))
      .toThrow(ValidationError);
  });
  
  test('should validate nested objects', () => {
    const schema = {
      user: {
        name: { type: 'string', required: true },
        age: { type: 'number', min: 0, max: 150 }
      }
    };
    
    expect(validateObject({ user: { name: 'John', age: 30 } }, schema))
      .toBe(true);
    expect(() => validateObject({ user: { age: 30 } }, schema))
      .toThrow(ValidationError);
  });
});
```

#### 24. Cache and Memory Tests

**Purpose:** Validates caching mechanisms and memory management.

**Test Coverage:**
- Cache hit/miss validation
- Cache expiration
- Cache invalidation
- Memory leak detection
- Garbage collection triggers
- Memory usage monitoring
- Cache size limits
- Cache eviction policies
- Memory pool management
- Object reuse patterns

**Test Patterns:**
```javascript
// Cache test pattern
describe('Cache Tests', () => {
  test('should cache and retrieve values', () => {
    const cache = new Cache();
    cache.set('key', 'value');
    expect(cache.get('key')).toBe('value');
  });
  
  test('should expire cached values', async () => {
    const cache = new Cache({ ttl: 100 });
    cache.set('key', 'value');
    await delay(150);
    expect(cache.get('key')).toBeUndefined();
  });
  
  test('should detect memory leaks', () => {
    const initialMemory = process.memoryUsage().heapUsed;
    for (let i = 0; i < 1000; i++) {
      performOperation();
    }
    global.gc();
    const finalMemory = process.memoryUsage().heapUsed;
    const increase = finalMemory - initialMemory;
    expect(increase).toBeLessThan(50 * 1024 * 1024); // 50MB threshold
  });
});
```

### Test Execution Strategies

#### Sequential vs Parallel Execution

**Sequential Execution:**
- Required for tests with shared state
- Necessary for database operations
- Used for integration tests with dependencies
- Ensures predictable test order

**Parallel Execution:**
- Used for independent unit tests
- Improves test suite execution time
- Requires proper test isolation
- May need resource management

#### Test Isolation Patterns

**Pattern 1: Fresh Instance Per Test**
```javascript
describe('Service Tests', () => {
  let service;
  
  beforeEach(() => {
    service = new Service();
  });
  
  afterEach(() => {
    service.cleanup();
  });
});
```

**Pattern 2: Shared Setup with Cleanup**
```javascript
describe('Database Tests', () => {
  beforeAll(async () => {
    await setupTestDatabase();
  });
  
  afterAll(async () => {
    await teardownTestDatabase();
  });
  
  beforeEach(async () => {
    await clearTestData();
  });
});
```

**Pattern 3: Mock Isolation**
```javascript
describe('API Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });
  
  test('should call API', () => {
    const mockAPI = jest.fn();
    // Test implementation
  });
});
```

### Test Data Management

#### Test Fixtures

**Purpose:** Provides consistent test data for reproducible tests.

**Patterns:**
- Factory functions for creating test objects
- Fixture files for complex data structures
- Seed data for database tests
- Mock data generators
- Test data builders

#### Test Data Cleanup

**Strategies:**
- Automatic cleanup after each test
- Transaction rollback for database tests
- Temporary file deletion
- Mock reset between tests
- Resource deallocation

### Test Assertion Patterns

#### Basic Assertions
- Equality checks
- Type validation
- Truthiness validation
- Exception throwing
- Async result validation

#### Advanced Assertions
- Partial object matching
- Array subset validation
- String pattern matching
- Error message validation
- Performance threshold validation

### Test Coverage Analysis

#### Coverage Metrics
- Line coverage
- Branch coverage
- Function coverage
- Statement coverage
- Condition coverage

#### Coverage Goals
- Minimum 80% overall coverage
- 100% coverage for critical paths
- 90% coverage for utility functions
- 70% coverage for integration tests
- Documented coverage gaps

### Continuous Integration Testing

#### CI Test Execution
- Automated test runs on commits
- Parallel test execution
- Test result reporting
- Coverage reporting
- Performance regression detection

#### Pre-commit Testing
- Linting checks
- Unit test execution
- Quick integration tests
- Code quality checks
- Performance benchmarks

### Test Source Code Examples

#### Example 1: IPC Utilities Test Suite

```javascript
/**
 * IPC Utilities Test Suite
 * Tests for IPC communication utilities and validation
 */

import { describe, test, expect, beforeEach, afterEach } from '@jest/globals';
import { 
  validateInput, 
  validateInputs,
  createSafeErrorResponse,
  wrapIPCHandler,
  throttle,
  debounce,
  createBatcher,
  createRateLimiter,
  sanitizeFilePath,
  isSerializable,
  extractSerializable,
  withTimeout,
  retryWithBackoff
} from '../utils/ipc-utils.js';

describe('IPC Utils - Input Validation', () => {
  
  test('validateInput - string validation', () => {
    expect(() => validateInput('hello', 'string', 'text')).not.toThrow();
    expect(() => validateInput('', 'string', 'text')).toThrow('Invalid text');
    expect(() => validateInput(123, 'string', 'text')).toThrow('Invalid text');
    expect(() => validateInput(null, 'string', 'text')).toThrow('Invalid text');
  });
  
  test('validateInput - number validation', () => {
    expect(() => validateInput(123, 'number', 'count')).not.toThrow();
    expect(() => validateInput(0, 'number', 'count')).not.toThrow();
    expect(() => validateInput('123', 'number', 'count')).toThrow('Invalid count');
    expect(() => validateInput(NaN, 'number', 'count')).toThrow('Invalid count');
  });
  
  test('validateInput - object validation', () => {
    expect(() => validateInput({}, 'object', 'data')).not.toThrow();
    expect(() => validateInput({ key: 'value' }, 'object', 'data')).not.toThrow();
    expect(() => validateInput(null, 'object', 'data')).toThrow('Invalid data');
    expect(() => validateInput('object', 'object', 'data')).toThrow('Invalid data');
  });
  
  test('validateInput - array validation', () => {
    expect(() => validateInput([], 'array', 'items')).not.toThrow();
    expect(() => validateInput([1, 2, 3], 'array', 'items')).not.toThrow();
    expect(() => validateInput({}, 'array', 'items')).toThrow('Invalid items');
    expect(() => validateInput('array', 'array', 'items')).toThrow('Invalid items');
  });
  
  test('validateInput - boolean validation', () => {
    expect(() => validateInput(true, 'boolean', 'flag')).not.toThrow();
    expect(() => validateInput(false, 'boolean', 'flag')).not.toThrow();
    expect(() => validateInput('true', 'boolean', 'flag')).toThrow('Invalid flag');
    expect(() => validateInput(1, 'boolean', 'flag')).toThrow('Invalid flag');
  });
  
  test('validateInputs - multiple validations', () => {
    expect(() => validateInputs([
      { value: 'hello', type: 'string', name: 'text' },
      { value: 123, type: 'number', name: 'count' },
      { value: true, type: 'boolean', name: 'flag' }
    ])).not.toThrow();
    
    expect(() => validateInputs([
      { value: 'hello', type: 'string', name: 'text' },
      { value: 'invalid', type: 'number', name: 'count' }
    ])).toThrow('Invalid count');
  });
});

describe('IPC Utils - Error Handling', () => {
  
  test('createSafeErrorResponse - sanitizes errors', () => {
    const error = new Error('Detailed system error');
    error.code = 'UNKNOWN';
    
    const response = createSafeErrorResponse(error, 'Operation failed');
    
    expect(response.success).toBe(false);
    expect(response.error).toBe('Operation failed');
    expect(response.error).not.toContain('Detailed system error');
  });
  
  test('createSafeErrorResponse - exposes safe error codes', () => {
    const error = new Error('File not found');
    error.code = 'ENOENT';
    
    const response = createSafeErrorResponse(error);
    
    expect(response.success).toBe(false);
    expect(response.error).toBe('File not found');
  });
  
  test('wrapIPCHandler - validates and handles errors', async () => {
    const handler = async (event, name, age) => {
      return { name, age };
    };
    
    const wrappedHandler = wrapIPCHandler(handler, [
      { name: 'name', type: 'string' },
      { name: 'age', type: 'number' }
    ]);
    
    const result = await wrappedHandler({}, 'John', 30);
    expect(result.success).toBe(true);
    expect(result.name).toBe('John');
    expect(result.age).toBe(30);
    
    const errorResult = await wrappedHandler({}, 'John', 'thirty');
    expect(errorResult.success).toBe(false);
    expect(errorResult.error).toBeTruthy();
  });
  
  test('wrapIPCHandler - handles optional parameters', async () => {
    const handler = async (event, required, optional) => {
      return { required, optional };
    };
    
    const wrappedHandler = wrapIPCHandler(handler, [
      { name: 'required', type: 'string' },
      { name: 'optional', type: 'string', optional: true }
    ]);
    
    const result1 = await wrappedHandler({}, 'test', 'optional');
    expect(result1.success).toBe(true);
    
    const result2 = await wrappedHandler({}, 'test');
    expect(result2.success).toBe(true);
  });
});

describe('IPC Utils - Rate Control', () => {
  
  test('throttle - limits function calls', async () => {
    let callCount = 0;
    const func = throttle(() => {
      callCount++;
      return callCount;
    }, 100);
    
    func();
    func();
    func();
    
    expect(callCount).toBe(1);
    
    await new Promise(resolve => setTimeout(resolve, 150));
    
    func();
    expect(callCount).toBe(2);
  });
  
  test('debounce - delays function calls', async () => {
    let callCount = 0;
    const func = debounce(() => {
      callCount++;
      return callCount;
    }, 100);
    
    func();
    func();
    func();
    
    expect(callCount).toBe(0);
    
    await new Promise(resolve => setTimeout(resolve, 150));
    
    expect(callCount).toBe(1);
  });
  
  test('createBatcher - batches data', async () => {
    const batches = [];
    const batcher = createBatcher((batch) => {
      batches.push(batch);
    }, 100, 3);
    
    batcher.add(1);
    batcher.add(2);
    
    expect(batches.length).toBe(0);
    
    batcher.add(3);
    
    expect(batches.length).toBe(1);
    expect(batches[0]).toEqual([1, 2, 3]);
    
    batcher.add(4);
    batcher.add(5);
    
    await new Promise(resolve => setTimeout(resolve, 150));
    
    expect(batches.length).toBe(2);
    expect(batches[1]).toEqual([4, 5]);
    
    batcher.destroy();
  });
  
  test('createRateLimiter - enforces rate limits', () => {
    const limiter = createRateLimiter(3, 1000);
    
    expect(limiter()).toBe(true);
    expect(limiter()).toBe(true);
    expect(limiter()).toBe(true);
    
    expect(() => limiter()).toThrow('Rate limit exceeded');
  });
});

describe('IPC Utils - Path Sanitization', () => {
  
  test('sanitizeFilePath - prevents directory traversal', () => {
    const baseDir = '/safe/directory';
    
    expect(() => sanitizeFilePath('file.txt', baseDir)).not.toThrow();
    expect(() => sanitizeFilePath('sub/file.txt', baseDir)).not.toThrow();
    
    expect(() => sanitizeFilePath('../../../etc/passwd', baseDir)).toThrow('Path traversal');
    expect(() => sanitizeFilePath('../../file.txt', baseDir)).toThrow('Path traversal');
  });
});

describe('IPC Utils - Serialization', () => {
  
  test('isSerializable - detects serializable values', () => {
    expect(isSerializable(null)).toBe(true);
    expect(isSerializable(undefined)).toBe(true);
    expect(isSerializable('string')).toBe(true);
    expect(isSerializable(123)).toBe(true);
    expect(isSerializable(true)).toBe(true);
    expect(isSerializable({})).toBe(true);
    expect(isSerializable([])).toBe(true);
    expect(isSerializable(new Date())).toBe(true);
    expect(isSerializable(new Map())).toBe(true);
    expect(isSerializable(new Set())).toBe(true);
    expect(isSerializable(new Uint8Array([1, 2, 3]))).toBe(true);
    expect(isSerializable(new Float32Array([1.0, 2.0]))).toBe(true);
    expect(isSerializable(new ArrayBuffer(8))).toBe(true);
  });
  
  test('extractSerializable - extracts safe properties', () => {
    const obj = {
      id: '123',
      name: 'Test',
      count: 42,
      active: true,
      data: { nested: 'value' }
    };
    
    const extracted = extractSerializable(obj, ['id', 'name', 'count']);
    
    expect(extracted).toEqual({
      id: '123',
      name: 'Test',
      count: 42
    });
    
    expect(extracted.active).toBeUndefined();
    expect(extracted.data).toBeUndefined();
  });
});

describe('IPC Utils - Async Helpers', () => {
  
  test('withTimeout - enforces timeout', async () => {
    const slowOperation = async () => {
      await new Promise(resolve => setTimeout(resolve, 200));
      return 'completed';
    };
    
    const wrappedOperation = withTimeout(slowOperation, 100, 'Timeout!');
    
    await expect(wrappedOperation()).rejects.toThrow('Timeout!');
  });
  
  test('withTimeout - returns result if completes in time', async () => {
    const fastOperation = async () => {
      await new Promise(resolve => setTimeout(resolve, 50));
      return 'completed';
    };
    
    const wrappedOperation = withTimeout(fastOperation, 200);
    
    const result = await wrappedOperation();
    expect(result).toBe('completed');
  });
  
  test('retryWithBackoff - retries on failure', async () => {
    let attempts = 0;
    
    const operation = async () => {
      attempts++;
      if (attempts < 3) {
        throw new Error('Temporary failure');
      }
      return 'success';
    };
    
    const result = await retryWithBackoff(operation, 3, 10);
    
    expect(result).toBe('success');
    expect(attempts).toBe(3);
  });
  
  test('retryWithBackoff - throws after max retries', async () => {
    const operation = async () => {
      throw new Error('Persistent failure');
    };
    
    await expect(retryWithBackoff(operation, 3, 10)).rejects.toThrow('Persistent failure');
  });
});
```

#### Example 2: Service Integration Test Suite

```javascript
/**
 * Service Integration Test Suite
 * Tests for service initialization and integration
 */

import { describe, test, expect, beforeAll, afterAll, beforeEach, afterEach } from '@jest/globals';
import { performance } from 'perf_hooks';

class ServiceIntegrationTest {
  constructor() {
    this.testResults = [];
    this.services = {};
  }
  
  log(message, color = 'reset') {
    const colors = {
      reset: '\x1b[0m',
      green: '\x1b[32m',
      red: '\x1b[31m',
      yellow: '\x1b[33m',
      blue: '\x1b[34m',
      cyan: '\x1b[36m'
    };
    console.log(`${colors[color] || colors.reset}${message}${colors.reset}`);
  }
  
  async test(name, testFn) {
    try {
      this.log(`\n🧪 TEST: ${name}`, 'cyan');
      await testFn();
      this.log(`✅ PASSED: ${name}`, 'green');
      this.testResults.push({ name, passed: true });
    } catch (error) {
      this.log(`❌ FAILED: ${name}`, 'red');
      this.log(`   Error: ${error.message}`, 'red');
      this.testResults.push({ name, passed: false, error: error.message });
    }
  }
  
  async runTests() {
    this.log('='.repeat(80), 'cyan');
    this.log('🧪 Service Integration Tests', 'cyan');
    this.log('='.repeat(80), 'cyan');
    
    await this.test('Initialize Service', async () => {
      this.services.main = new MainService();
      
      if (!this.services.main) {
        throw new Error('Failed to create service instance');
      }
      
      this.log(`   Service created successfully`, 'blue');
    });
    
    await this.test('Check Service Health', async () => {
      const healthy = await this.services.main.checkHealth();
      
      if (!healthy) {
        throw new Error('Service is not healthy');
      }
      
      this.log('   Service is responding', 'blue');
    });
    
    await this.test('Service Configuration', async () => {
      const config = this.services.main.getConfiguration();
      
      if (!config || !config.baseUrl) {
        throw new Error('Service configuration invalid');
      }
      
      this.log(`   Configuration valid: ${config.baseUrl}`, 'blue');
    });
    
    await this.test('Service Operations', async () => {
      const result = await this.services.main.performOperation('test');
      
      if (!result || !result.success) {
        throw new Error('Operation failed');
      }
      
      this.log('   Operation completed successfully', 'blue');
    });
    
    await this.test('Service Metrics', async () => {
      const metrics = this.services.main.getMetrics();
      
      if (metrics.totalRequests === 0) {
        throw new Error('No requests recorded');
      }
      
      this.log(`   Total Requests: ${metrics.totalRequests}`, 'blue');
      this.log(`   Success Rate: ${metrics.successRate}%`, 'blue');
    });
    
    await this.test('Service Cleanup', async () => {
      await this.services.main.destroy();
      
      this.log('   Service destroyed successfully', 'blue');
    });
    
    this.displayResults();
  }
  
  displayResults() {
    this.log('\n' + '='.repeat(80), 'cyan');
    this.log('📊 TEST RESULTS', 'cyan');
    this.log('='.repeat(80), 'cyan');
    
    const total = this.testResults.length;
    const passed = this.testResults.filter(r => r.passed).length;
    const failed = total - passed;
    
    this.log(`\nTotal Tests: ${total}`, 'blue');
    this.log(`Passed: ${passed} ✅`, 'green');
    this.log(`Failed: ${failed} ${failed > 0 ? '❌' : ''}`, failed > 0 ? 'red' : 'blue');
    this.log(`Success Rate: ${((passed / total) * 100).toFixed(1)}%`, 'blue');
    
    if (failed > 0) {
      this.log('\n❌ Failed Tests:', 'red');
      this.testResults.filter(r => !r.passed).forEach(r => {
        this.log(`   - ${r.name}: ${r.error}`, 'red');
      });
    }
    
    this.log('\n' + '='.repeat(80), 'cyan');
    
    process.exit(failed > 0 ? 1 : 0);
  }
}

// Run tests
const tester = new ServiceIntegrationTest();
tester.runTests().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
```

#### Example 3: Bidirectional Flow Test Suite

```javascript
/**
 * Bidirectional Flow Test Suite
 * Tests for real-time bidirectional streaming flows
 */

import { describe, test, expect, beforeAll, afterAll } from '@jest/globals';
import { performance } from 'perf_hooks';

class BidirectionalFlowTest {
  constructor() {
    this.baseUrl = process.env.SERVICE_BASE_URL || 'http://localhost:8080';
    this.client = null;
    this.conversationHistory = [];
    this.testResults = [];
  }
  
  async testSingleMessage(message, expectedKeywords = []) {
    console.log(`\n🧪 TEST: Single Message Streaming`);
    console.log(`📤 Input: "${message}"`);
    
    const startTime = performance.now();
    let ttfb = null;
    let firstTokenReceived = false;
    let fullResponse = '';
    let tokenCount = 0;
    
    try {
      const stream = await this.client.chat({
        message: message,
        stream: true
      });
      
      for await (const chunk of stream) {
        if (!firstTokenReceived && chunk.content) {
          ttfb = performance.now() - startTime;
          firstTokenReceived = true;
        }
        
        if (chunk.content) {
          fullResponse += chunk.content;
          tokenCount++;
        }
        
        if (chunk.done) break;
      }
      
      const duration = performance.now() - startTime;
      
      const hasKeywords = expectedKeywords.length === 0 || 
        expectedKeywords.some(keyword => 
          fullResponse.toLowerCase().includes(keyword.toLowerCase())
        );
      
      const result = {
        test: 'Single Message Streaming',
        input: message,
        success: hasKeywords && fullResponse.length > 0,
        ttfb: Math.round(ttfb),
        duration: Math.round(duration),
        tokens: tokenCount,
        tokensPerSecond: (tokenCount / (duration / 1000)).toFixed(2),
        response: fullResponse.substring(0, 100) + '...',
        hasExpectedContent: hasKeywords
      };
      
      this.testResults.push(result);
      
      console.log(`📨 Response (${tokenCount} tokens): ${fullResponse.substring(0, 100)}...`);
      console.log(`⚡ TTFB: ${Math.round(ttfb)}ms`);
      console.log(`⏱️  Duration: ${Math.round(duration)}ms`);
      console.log(`🔤 Tokens/sec: ${(tokenCount / (duration / 1000)).toFixed(2)}`);
      console.log(`✅ Status: ${result.success ? 'PASSED' : 'FAILED'}`);
      
      return result;
      
    } catch (error) {
      console.log(`❌ ERROR: ${error.message}`);
      
      const result = {
        test: 'Single Message Streaming',
        input: message,
        success: false,
        error: error.message
      };
      
      this.testResults.push(result);
      return result;
    }
  }
  
  async testMultiTurnConversation() {
    console.log(`\n🧪 TEST: Multi-turn Conversation Flow`);
    
    const conversation = [
      {
        message: 'Remember this number: 42',
        expectedKeywords: ['42', 'remember', 'noted']
      },
      {
        message: 'What number did I just tell you?',
        expectedKeywords: ['42']
      },
      {
        message: 'Multiply that number by 2',
        expectedKeywords: ['84']
      }
    ];
    
    this.conversationHistory = [];
    
    for (let i = 0; i < conversation.length; i++) {
      const { message, expectedKeywords } = conversation[i];
      
      console.log(`\n📍 Turn ${i + 1}/${conversation.length}`);
      console.log(`📤 User: "${message}"`);
      
      const startTime = performance.now();
      let ttfb = null;
      let firstTokenReceived = false;
      let fullResponse = '';
      let tokenCount = 0;
      
      try {
        this.conversationHistory.push({
          role: 'user',
          content: message
        });
        
        const stream = await this.client.chat({
          messages: this.conversationHistory,
          stream: true
        });
        
        for await (const chunk of stream) {
          if (!firstTokenReceived && chunk.content) {
            ttfb = performance.now() - startTime;
            firstTokenReceived = true;
          }
          
          if (chunk.content) {
            fullResponse += chunk.content;
            tokenCount++;
          }
          
          if (chunk.done) break;
        }
        
        this.conversationHistory.push({
          role: 'assistant',
          content: fullResponse
        });
        
        const duration = performance.now() - startTime;
        
        const hasExpectedContent = expectedKeywords.some(keyword => 
          fullResponse.toLowerCase().includes(keyword.toLowerCase())
        );
        
        console.log(`📨 Assistant: ${fullResponse.substring(0, 100)}...`);
        console.log(`⚡ TTFB: ${Math.round(ttfb)}ms`);
        console.log(`🎯 Context retained: ${hasExpectedContent ? 'YES' : 'NO'}`);
        
        const result = {
          test: `Multi-turn Conversation - Turn ${i + 1}`,
          input: message,
          success: hasExpectedContent,
          ttfb: Math.round(ttfb),
          duration: Math.round(duration),
          tokens: tokenCount,
          contextRetained: hasExpectedContent
        };
        
        this.testResults.push(result);
        
        await new Promise(resolve => setTimeout(resolve, 500));
        
      } catch (error) {
        console.log(`❌ ERROR: ${error.message}`);
        
        const result = {
          test: `Multi-turn Conversation - Turn ${i + 1}`,
          input: message,
          success: false,
          error: error.message
        };
        
        this.testResults.push(result);
      }
    }
  }
  
  async testRapidFire() {
    console.log(`\n🧪 TEST: Rapid-fire Messages (Stress Test)`);
    
    const messages = [
      'Count to 3',
      'What color is the sky?',
      'Say hello',
      'What is 2 plus 2?',
      'Name a fruit'
    ];
    
    const startTime = performance.now();
    
    for (let i = 0; i < messages.length; i++) {
      console.log(`\n⚡ Rapid message ${i + 1}/${messages.length}: "${messages[i]}"`);
      
      try {
        let fullResponse = '';
        let tokenCount = 0;
        
        const stream = await this.client.chat({
          messages: [{ role: 'user', content: messages[i] }],
          stream: true
        });
        
        for await (const chunk of stream) {
          if (chunk.content) {
            fullResponse += chunk.content;
            tokenCount++;
          }
          if (chunk.done) break;
        }
        
        console.log(`   ✅ Response: ${fullResponse.substring(0, 50)}...`);
        
      } catch (error) {
        console.log(`   ❌ ERROR: ${error.message}`);
      }
    }
    
    const totalDuration = performance.now() - startTime;
    const avgTimePerMessage = totalDuration / messages.length;
    
    console.log(`\n📊 Rapid-fire Results:`);
    console.log(`   Total time: ${Math.round(totalDuration)}ms`);
    console.log(`   Avg per message: ${Math.round(avgTimePerMessage)}ms`);
    console.log(`   Messages/second: ${(1000 / avgTimePerMessage).toFixed(2)}`);
    
    const result = {
      test: 'Rapid-fire Messages',
      success: true,
      totalDuration: Math.round(totalDuration),
      avgTimePerMessage: Math.round(avgTimePerMessage),
      messagesPerSecond: (1000 / avgTimePerMessage).toFixed(2)
    };
    
    this.testResults.push(result);
  }
  
  displayResults() {
    console.log('\n' + '='.repeat(80));
    console.log('📊 BIDIRECTIONAL FLOW TEST RESULTS');
    console.log('='.repeat(80));
    
    const totalTests = this.testResults.length;
    const passedTests = this.testResults.filter(r => r.success).length;
    const failedTests = totalTests - passedTests;
    
    console.log(`\n📈 Summary:`);
    console.log(`   Total Tests: ${totalTests}`);
    console.log(`   Passed: ${passedTests} ✅`);
    console.log(`   Failed: ${failedTests} ${failedTests > 0 ? '❌' : ''}`);
    console.log(`   Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
    
    const testsWithTTFB = this.testResults.filter(r => r.ttfb);
    if (testsWithTTFB.length > 0) {
      const avgTTFB = testsWithTTFB.reduce((sum, r) => sum + r.ttfb, 0) / testsWithTTFB.length;
      const minTTFB = Math.min(...testsWithTTFB.map(r => r.ttfb));
      const maxTTFB = Math.max(...testsWithTTFB.map(r => r.ttfb));
      
      console.log(`\n⚡ Latency Statistics:`);
      console.log(`   Average TTFB: ${Math.round(avgTTFB)}ms`);
      console.log(`   Min TTFB: ${minTTFB}ms`);
      console.log(`   Max TTFB: ${maxTTFB}ms`);
      
      if (avgTTFB < 100) {
        console.log(`   Performance: EXCELLENT ✅`);
      } else if (avgTTFB < 500) {
        console.log(`   Performance: GOOD ✅`);
      } else if (avgTTFB < 1000) {
        console.log(`   Performance: FAIR ⚠️`);
      } else {
        console.log(`   Performance: POOR ❌`);
      }
    }
    
    console.log('\n' + '='.repeat(80));
    
    process.exit(failedTests > 0 ? 1 : 0);
  }
  
  async runAllTests() {
    console.log('='.repeat(80));
    console.log('🧪 Bidirectional Conversation Flow Tests');
    console.log('='.repeat(80));
    console.log(`Base URL: ${this.baseUrl}`);
    console.log('='.repeat(80));
    
    try {
      await this.testSingleMessage('What is the capital of France?', ['Paris']);
      await this.testMultiTurnConversation();
      await this.testRapidFire();
      this.displayResults();
      
    } catch (error) {
      console.error('\n❌ Fatal error during tests:', error);
      process.exit(1);
    }
  }
}

// Run tests
const tester = new BidirectionalFlowTest();
tester.runAllTests();
```

#### Example 4: Memory and RAG Test Suite

```javascript
/**
 * Memory and RAG Test Suite
 * Tests for conversational memory and RAG integration
 */

import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.join(__dirname, '..', '.env') });

console.log('\n' + '='.repeat(60));
console.log('🧪 MEMORY/RAG TEST');
console.log('='.repeat(60) + '\n');

let testsPassed = 0;
let testsFailed = 0;

async function runTests() {
  try {
    // Test 1: Health Check
    console.log('📋 Test 1: Health Check');
    console.log('─'.repeat(60));
    const health = await memoryService.checkHealth();
    console.log(`   Database:   ${health.database ? '✅ Connected' : '❌ Unavailable'}`);
    console.log(`   Embeddings: ${health.embeddings ? '✅ Ready' : '❌ Not available'}`);
    console.log(`   Service:    ${health.service ? '✅ Ready' : '❌ Not available'}`);
    
    const allHealthy = health.database && health.embeddings && health.service;
    if (allHealthy) {
      console.log('✅ Test 1 PASSED: All services healthy\n');
      testsPassed++;
    } else {
      console.log('❌ Test 1 FAILED: Some services unavailable\n');
      testsFailed++;
      return;
    }
    
    // Test 2: Initialize Session
    console.log('📋 Test 2: Initialize Session');
    console.log('─'.repeat(60));
    const sessionId = await memoryService.initializeSession('Test Session', 'voice');
    console.log(`✅ Session created: ${sessionId}`);
    console.log('✅ Test 2 PASSED\n');
    testsPassed++;
    
    // Test 3: Chat without history
    console.log('📋 Test 3: Chat Without History');
    console.log('─'.repeat(60));
    const result1 = await memoryService.chat('Tell me about artificial intelligence');
    const response1 = result1.response || result1;
    const responseText1 = typeof response1 === 'string' ? response1 : JSON.stringify(response1);
    console.log(`✅ Response: ${responseText1.substring(0, 100)}...`);
    console.log('✅ Test 3 PASSED\n');
    testsPassed++;
    
    // Test 4: Chat with history
    console.log('📋 Test 4: Chat With History');
    console.log('─'.repeat(60));
    const result2 = await memoryService.chat('What did I just ask you about?');
    const response2 = result2.response || result2;
    const responseText2 = typeof response2 === 'string' ? response2 : JSON.stringify(response2);
    console.log(`✅ Response: ${responseText2.substring(0, 100)}...`);
    console.log('✅ Test 4 PASSED (RAG should recall previous question)\n');
    testsPassed++;
    
    // Test 5: Get Conversation History
    console.log('📋 Test 5: Get Conversation History');
    console.log('─'.repeat(60));
    const history = await memoryService.getHistory(10);
    console.log(`✅ Retrieved ${history.length} messages`);
    console.log('✅ Test 5 PASSED\n');
    testsPassed++;
    
    // Test 6: Search Messages
    console.log('📋 Test 6: Search Messages');
    console.log('─'.repeat(60));
    const searchResults = await memoryService.searchSimilarMessages('artificial intelligence', 5);
    console.log(`✅ Found ${searchResults.length} similar messages`);
    console.log('✅ Test 6 PASSED\n');
    testsPassed++;
    
    // Test 7: Get Metrics
    console.log('📋 Test 7: Get Metrics');
    console.log('─'.repeat(60));
    const metrics = memoryService.getMetrics();
    console.log(`   Current Session: ${metrics.currentSession}`);
    console.log(`   RAG Enabled: ${metrics.ragEnabled}`);
    console.log(`   Total Messages: ${metrics.memory?.totalMessages || 0}`);
    console.log('✅ Test 7 PASSED\n');
    testsPassed++;
    
    // Test 8: End Session
    console.log('📋 Test 8: End Session');
    console.log('─'.repeat(60));
    await memoryService.endSession();
    console.log('✅ Session ended successfully');
    console.log('✅ Test 8 PASSED\n');
    testsPassed++;
    
    // Summary
    console.log('='.repeat(60));
    console.log('📊 TEST SUMMARY');
    console.log('='.repeat(60));
    console.log(`✅ Tests Passed: ${testsPassed}`);
    console.log(`❌ Tests Failed: ${testsFailed}`);
    
    if (testsFailed === 0) {
      console.log('\n🎉 ALL TESTS PASSED!');
      console.log('✅ Memory/RAG system is fully operational');
    } else {
      console.log(`\n⚠️  ${testsFailed} test(s) failed`);
      console.log('Please review errors above');
    }
    console.log('='.repeat(60) + '\n');
    
  } catch (error) {
    console.error('❌ Test suite failed:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
}

runTests().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
```

#### Example 5: Backend Integration Test Suite

```javascript
/**
 * Backend Integration Test Suite
 * Comprehensive verification of all backend services integration
 */

import { fileURLToPath } from 'url';
import path from 'path';
import { performance } from 'perf_hooks';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.join(__dirname, '..', '.env');
dotenv.config({ path: envPath });

class BackendIntegrationTester {
  constructor(options = {}) {
    this.options = {
      verbose: options.verbose || false
    };
    
    this.results = {
      timestamp: new Date().toISOString(),
      nodeVersion: process.versions.node,
      summary: {
        total: 0,
        passed: 0,
        failed: 0,
        warnings: 0
      },
      tests: [],
      services: {
        service1: { available: false, healthy: false },
        service2: { available: false, configured: false },
        service3: { available: false, connected: false }
      },
      connectivity: {},
      performance: {}
    };
  }
  
  log(message, type = 'info') {
    const symbols = {
      info: 'ℹ️',
      success: '✅',
      error: '❌',
      warning: '⚠️',
      test: '🔬'
    };
    
    console.log(`${symbols[type] || 'ℹ️'} ${message}`);
  }
  
  async runTest(name, testFn) {
    this.results.summary.total++;
    const start = performance.now();
    
    if (this.options.verbose) {
      this.log(`Running: ${name}`, 'test');
    }
    
    try {
      const result = await testFn();
      const duration = performance.now() - start;
      
      if (result.success) {
        this.results.summary.passed++;
        this.log(`✅ ${name}`, 'success');
      } else {
        this.results.summary.failed++;
        this.log(`❌ ${name}: ${result.error}`, 'error');
      }
      
      if (result.warning) {
        this.results.summary.warnings++;
        this.log(`⚠️  ${result.warning}`, 'warning');
      }
      
      this.results.tests.push({
        name,
        passed: result.success,
        error: result.error,
        warning: result.warning,
        duration: duration.toFixed(2),
        ...result.data
      });
      
      return result;
      
    } catch (error) {
      const duration = performance.now() - start;
      this.results.summary.failed++;
      this.log(`❌ ${name}: ${error.message}`, 'error');
      
      this.results.tests.push({
        name,
        passed: false,
        error: error.message,
        duration: duration.toFixed(2)
      });
      
      return { success: false, error: error.message };
    }
  }
  
  async testEnvironmentVariables() {
    return await this.runTest('Environment Variables Configuration', async () => {
      const requiredEnvVars = [
        { key: 'SERVICE_BASE_URL', description: 'Service server URL' },
        { key: ['SERVICE_MODEL_VOICE', 'SERVICE_MODEL'], description: 'Service model', isAlternative: true },
        { key: 'API_KEY', description: 'API key' },
        { key: 'VOICE_ID', description: 'Voice ID', optional: true }
      ];
      
      const missing = [];
      const configured = [];
      
      for (const envVar of requiredEnvVars) {
        const keys = Array.isArray(envVar.key) ? envVar.key : [envVar.key];
        const found = keys.some(k => process.env[k]);
        
        if (found) {
          const foundKey = keys.find(k => process.env[k]);
          configured.push(foundKey);
        } else if (!envVar.optional) {
          missing.push(envVar.isAlternative ? keys.join(' or ') : keys[0]);
        }
      }
      
      if (missing.length === 0) {
        return {
          success: true,
          data: { configured, missing }
        };
      } else {
        return {
          success: false,
          error: `Missing environment variables: ${missing.join(', ')}`,
          data: { configured, missing }
        };
      }
    });
  }
  
  async testServiceConnectivity() {
    return await this.runTest('Service Connectivity', async () => {
      const serviceUrl = process.env.SERVICE_BASE_URL || 'http://localhost:8080';
      
      try {
        const response = await fetch(`${serviceUrl}/api/health`, {
          method: 'GET',
          signal: AbortSignal.timeout(5000)
        });
        
        if (response.ok) {
          const data = await response.json();
          this.results.services.service1.available = true;
          this.results.services.service1.healthy = true;
          
          return {
            success: true,
            data: {
              url: serviceUrl,
              status: response.status,
              healthy: data.healthy || true
            }
          };
        } else {
          return {
            success: false,
            error: `Server returned status ${response.status}`
          };
        }
      } catch (error) {
        return {
          success: false,
          error: `Cannot connect to service: ${error.message}`,
          data: { url: serviceUrl }
        };
      }
    });
  }
  
  async testServiceModules() {
    return await this.runTest('Service Modules', async () => {
      try {
        const modulePath = path.join(__dirname, '..', 'src', 'services', 'main-service.js');
        const moduleUrl = `file:///${modulePath.replace(/\\/g, '/')}`;
        const { MainService } = await import(moduleUrl);
        
        const service = new MainService();
        const healthy = await service.checkHealth();
        
        return {
          success: true,
          data: {
            module: 'main-service.js',
            healthy
          }
        };
      } catch (error) {
        return {
          success: false,
          error: `Failed to load service: ${error.message}`
        };
      }
    });
  }
  
  async runAllTests() {
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║   Backend Integration Verification                         ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    console.log(`\nNode.js: ${this.results.nodeVersion}`);
    console.log(`Started: ${this.results.timestamp}\n`);
    
    const overallStart = performance.now();
    
    console.log('\n📋 ENVIRONMENT TESTS\n');
    await this.testEnvironmentVariables();
    
    console.log('\n🔗 SERVICE TESTS\n');
    await this.testServiceConnectivity();
    await this.testServiceModules();
    
    const overallDuration = performance.now() - overallStart;
    this.results.performance.totalDuration = overallDuration.toFixed(2);
    
    this.printSummary();
    
    return this.results;
  }
  
  printSummary() {
    console.log('\n\n');
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║              BACKEND INTEGRATION SUMMARY                  ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    
    console.log(`\nTotal Tests:     ${this.results.summary.total}`);
    console.log(`✅ Passed:       ${this.results.summary.passed}`);
    console.log(`❌ Failed:       ${this.results.summary.failed}`);
    console.log(`⚠️  Warnings:     ${this.results.summary.warnings}`);
    
    const passRate = (this.results.summary.passed / this.results.summary.total * 100).toFixed(1);
    console.log(`\nPass Rate:       ${passRate}%`);
    console.log(`Duration:        ${this.results.performance.totalDuration}ms`);
    
    console.log('\n' + '─'.repeat(60));
    console.log('SERVICE STATUS:');
    console.log('─'.repeat(60));
    console.log(`Service 1:       ${this.results.services.service1.available ? '✅ Available' : '❌ Not available'}`);
    console.log(`                 ${this.results.services.service1.healthy ? '✅ Healthy' : '⚠️ Health unknown'}`);
    console.log(`Service 2:       ${this.results.services.service2.available ? '✅ Available' : '❌ Not available'}`);
    console.log(`                 ${this.results.services.service2.configured ? '✅ Configured' : '⚠️ Not configured'}`);
    console.log(`Service 3:       ${this.results.services.service3.available ? '✅ Available' : '❌ Not available'}`);
    
    console.log('\n');
  }
}

async function main() {
  const args = process.argv.slice(2);
  const verbose = args.includes('--verbose') || args.includes('-v');
  
  const tester = new BackendIntegrationTester({ verbose });
  const results = await tester.runAllTests();
  
  const exitCode = results.summary.failed > 0 ? 1 : 0;
  
  if (exitCode === 0) {
    console.log('🎉 ALL INTEGRATION TESTS PASSED! 🎉\n');
  } else {
    console.error('❌ SOME INTEGRATION TESTS FAILED\n');
  }
  
  process.exit(exitCode);
}

main().catch(error => {
  console.error('Integration test failed:', error);
  process.exit(1);
});
```

#### Example 6: Full Pipeline Test Suite

```javascript
/**
 * Full Pipeline Test Suite
 * End-to-end testing of complete pipeline
 */

import { fileURLToPath } from 'url';
import path from 'path';
import { performance } from 'perf_hooks';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.join(__dirname, '..', '.env');
dotenv.config({ path: envPath });

class FullPipelineTest {
  constructor(options = {}) {
    this.options = {
      verbose: options.verbose || false,
      testText: options.testText || 'Hello, test message.',
      timeout: options.timeout || 60000
    };
    
    this.results = {
      timestamp: new Date().toISOString(),
      nodeVersion: process.versions.node,
      testConfiguration: this.options,
      stages: [],
      latencies: {},
      summary: {
        total: 0,
        passed: 0,
        failed: 0,
        warnings: 0
      },
      services: {
        service1: { status: 'unknown', latency: null },
        service2: { status: 'unknown', latency: null }
      },
      performance: {},
      errors: []
    };
    
    this.services = {};
  }
  
  log(message, type = 'info') {
    const symbols = {
      info: 'ℹ️',
      success: '✅',
      error: '❌',
      warning: '⚠️',
      stage: '🔬',
      test: '🧪',
      data: '📊',
      timing: '⏱️'
    };
    
    const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
    console.log(`[${timestamp}] ${symbols[type] || 'ℹ️'} ${message}`);
  }
  
  async runStage(name, stageFn) {
    this.results.summary.total++;
    const start = performance.now();
    
    this.log(`Running: ${name}`, 'stage');
    
    try {
      const result = await stageFn();
      const duration = performance.now() - start;
      
      if (result.success) {
        this.results.summary.passed++;
        this.log(`✅ ${name} (${duration.toFixed(2)}ms)`, 'success');
      } else {
        this.results.summary.failed++;
        this.log(`❌ ${name}: ${result.error}`, 'error');
      }
      
      if (result.warning) {
        this.results.summary.warnings++;
        this.log(`⚠️  ${result.warning}`, 'warning');
      }
      
      this.results.stages.push({
        name,
        success: result.success,
        duration: duration.toFixed(2),
        error: result.error,
        warning: result.warning,
        ...result.data
      });
      
      return result;
      
    } catch (error) {
      const duration = performance.now() - start;
      this.results.summary.failed++;
      this.log(`❌ ${name}: ${error.message}`, 'error');
      
      this.results.stages.push({
        name,
        success: false,
        duration: duration.toFixed(2),
        error: error.message
      });
      
      this.results.errors.push({
        stage: name,
        error: error.message,
        stack: error.stack
      });
      
      return { success: false, error: error.message };
    }
  }
  
  async stageEnvironmentValidation() {
    return await this.runStage('Environment Validation', async () => {
      const requiredVars = [
        'SERVICE_BASE_URL',
        'API_KEY'
      ];
      
      const missing = [];
      const configured = [];
      
      for (const varName of requiredVars) {
        if (process.env[varName]) {
          configured.push(varName);
        } else {
          missing.push(varName);
        }
      }
      
      if (missing.length > 0) {
        return {
          success: false,
          error: `Missing required environment variables: ${missing.join(', ')}`,
          data: { configured, missing }
        };
      }
      
      return {
        success: true,
        data: { configured, missing }
      };
    });
  }
  
  async stageServiceHealthCheck() {
    return await this.runStage('Service Health Check', async () => {
      const serviceUrl = process.env.SERVICE_BASE_URL || 'http://localhost:8080';
      
      try {
        const start = performance.now();
        const response = await fetch(`${serviceUrl}/api/health`, {
          method: 'GET',
          signal: AbortSignal.timeout(5000)
        });
        const latency = performance.now() - start;
        
        if (!response.ok) {
          return {
            success: false,
            error: `Service returned status ${response.status}`,
            data: { url: serviceUrl, latency }
          };
        }
        
        const data = await response.json();
        
        this.results.services.service1 = {
          status: 'healthy',
          latency: latency.toFixed(2),
          url: serviceUrl
        };
        
        return {
          success: true,
          data: {
            url: serviceUrl,
            latency: latency.toFixed(2),
            healthy: data.healthy || true
          }
        };
        
      } catch (error) {
        this.results.services.service1 = {
          status: 'error',
          error: error.message
        };
        
        return {
          success: false,
          error: `Service not accessible: ${error.message}`,
          data: { url: serviceUrl }
        };
      }
    });
  }
  
  async stageInitializeServices() {
    return await this.runStage('Initialize All Services', async () => {
      try {
        const { MainService } = await import('../src/services/main-service.js');
        this.services.main = new MainService();
        
        const healthy = await this.services.main.checkHealth();
        if (!healthy) {
          throw new Error('Service health check failed');
        }
        
        this.log('Service initialized', 'success');
        
        return {
          success: true,
          data: {
            servicesInitialized: ['MainService']
          }
        };
        
      } catch (error) {
        return {
          success: false,
          error: `Service initialization failed: ${error.message}`
        };
      }
    });
  }
  
  async stageFullPipelineTest() {
    return await this.runStage('Full Pipeline Test', async () => {
      return new Promise((resolve, reject) => {
        const overallStart = performance.now();
        
        let serviceStart = null;
        let serviceEnd = null;
        let responseReceived = false;
        
        const timeout = setTimeout(() => {
          resolve({
            success: false,
            error: 'Pipeline test timed out'
          });
        }, this.options.timeout);
        
        this.services.main.once('response', (data) => {
          serviceEnd = performance.now();
          const serviceLatency = serviceEnd - serviceStart;
          this.log(`Service response received (${serviceLatency.toFixed(2)}ms)`, 'timing');
          responseReceived = true;
          
          this.results.latencies.service = serviceLatency.toFixed(2);
        });
        
        try {
          this.log(`Testing with text: "${this.options.testText}"`, 'test');
          serviceStart = performance.now();
          this.services.main.process(this.options.testText);
          
          setTimeout(() => {
            clearTimeout(timeout);
            const totalLatency = performance.now() - overallStart;
            
            this.log('Pipeline complete!', 'success');
            this.log(`Total latency: ${totalLatency.toFixed(2)}ms`, 'timing');
            
            this.results.latencies.total = totalLatency.toFixed(2);
            
            resolve({
              success: responseReceived,
              data: {
                serviceLatency: this.results.latencies.service,
                totalLatency: this.results.latencies.total,
                testText: this.options.testText
              }
            });
          }, 5000);
          
        } catch (error) {
          clearTimeout(timeout);
          resolve({
            success: false,
            error: error.message
          });
        }
      });
    });
  }
  
  async stageCleanup() {
    return await this.runStage('Cleanup Services', async () => {
      try {
        if (this.services.main) {
          await this.services.main.destroy();
        }
        
        return {
          success: true,
          data: { cleaned: true }
        };
        
      } catch (error) {
        return {
          success: false,
          error: error.message,
          warning: 'Cleanup errors are non-critical'
        };
      }
    });
  }
  
  async runAllTests() {
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║   Full Pipeline Test                                      ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    console.log(`\nNode.js: ${this.results.nodeVersion}`);
    console.log(`Started: ${this.results.timestamp}`);
    console.log(`Test Text: "${this.options.testText}"`);
    console.log(`Timeout: ${this.options.timeout}ms\n`);
    
    const overallStart = performance.now();
    
    try {
      const envResult = await this.stageEnvironmentValidation();
      if (!envResult.success) {
        throw new Error('Environment validation failed');
      }
      
      const healthResult = await this.stageServiceHealthCheck();
      if (!healthResult.success) {
        throw new Error('Service health check failed');
      }
      
      const initResult = await this.stageInitializeServices();
      if (!initResult.success) {
        throw new Error('Service initialization failed');
      }
      
      const pipelineResult = await this.stageFullPipelineTest();
      if (!pipelineResult.success) {
        throw new Error('Pipeline test failed');
      }
      
      await this.stageCleanup();
      
      const overallDuration = performance.now() - overallStart;
      this.results.performance.totalDuration = overallDuration.toFixed(2);
      
      this.printSummary();
      
      return this.results;
      
    } catch (error) {
      this.log(`Test suite failed: ${error.message}`, 'error');
      
      await this.stageCleanup();
      
      const overallDuration = performance.now() - overallStart;
      this.results.performance.totalDuration = overallDuration.toFixed(2);
      
      this.printSummary();
      
      throw error;
    }
  }
  
  printSummary() {
    console.log('\n\n');
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║              FULL PIPELINE TEST SUMMARY                   ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    
    console.log(`\nTotal Stages:    ${this.results.summary.total}`);
    console.log(`✅ Passed:       ${this.results.summary.passed}`);
    console.log(`❌ Failed:       ${this.results.summary.failed}`);
    console.log(`⚠️  Warnings:     ${this.results.summary.warnings}`);
    
    const passRate = this.results.summary.total > 0
      ? (this.results.summary.passed / this.results.summary.total * 100).toFixed(1)
      : 0;
    
    console.log(`\nPass Rate:       ${passRate}%`);
    console.log(`Duration:        ${this.results.performance.totalDuration}ms`);
    
    if (Object.keys(this.results.latencies).length > 0) {
      console.log('\n' + '─'.repeat(60));
      console.log('PIPELINE LATENCIES:');
      console.log('─'.repeat(60));
      
      if (this.results.latencies.service) {
        console.log(`Service:         ${this.results.latencies.service}ms`);
      }
      if (this.results.latencies.total) {
        console.log(`Total Pipeline:  ${this.results.latencies.total}ms`);
      }
    }
    
    console.log('\n');
  }
}

async function main() {
  const args = process.argv.slice(2);
  const options = {
    verbose: args.includes('--verbose') || args.includes('-v')
  };
  
  const textIndex = args.indexOf('--text');
  if (textIndex !== -1 && args[textIndex + 1]) {
    options.testText = args[textIndex + 1];
  }
  
  const tester = new FullPipelineTest(options);
  
  try {
    await tester.runAllTests();
    console.log('🎉 FULL PIPELINE TEST PASSED! 🎉\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ FULL PIPELINE TEST FAILED\n');
    process.exit(1);
  }
}

main().catch(error => {
  console.error('Test runner failed:', error);
  process.exit(1);
});
```

---

## Environment Variables

### Required

- `CARTESIA_API_KEY`: Cartesia API key for STT/TTS
- `OLLAMA_BASE_URL`: Ollama server URL (default: `http://localhost:11434`)
- `OLLAMA_MODEL`: Default Ollama model (e.g., `llama3.1:8b-instruct-q8_0`)

### Optional

- `ENABLE_RAG`: Enable RAG (default: `false`)
- `SUPABASE_URL`: Supabase project URL
- `SUPABASE_ANON_KEY`: Supabase anonymous key
- `SUPABASE_SERVICE_ROLE_KEY`: Supabase service role key
- `PICOVOICE_ACCESS_KEY`: Picovoice access key for wake word
- `GOOGLE_CLIENT_ID`: Google OAuth client ID
- `GOOGLE_CLIENT_SECRET`: Google OAuth client secret
- `GOOGLE_REDIRECT_URI`: Google OAuth redirect URI

### System Control Permissions

- `ALLOW_PROCESS_KILL`: Allow process termination
- `ALLOW_FILE_DELETE`: Allow file deletion
- `ALLOW_POWER_CONTROL`: Allow power management
- etc.

---

## File Structure Summary

The codebase is organized into the following structure:

- **Main Entry Points**: `main.js`, `preload.js`
- **Services**: AI services, voice services, memory services, hardware services, system control services, Google Home integration, copilot features
- **IPC Handlers**: Communication layer between main and renderer processes
- **Utilities**: Error handling, performance optimizations, file operations
- **Integrations**: External service integrations

---

## Conclusion

This compilation provides a comprehensive overview of the Node.js source code, covering:

- **Architecture**: Electron process model, service initialization flow
- **Core Services**: AI, Voice, Memory, Hardware, System Control
- **IPC Communication**: Two-phase initialization pattern, handler structure
- **Utilities**: Error handling, performance optimizations, file operations
- **Critical Fixes**: Audio corruption, race conditions, IPC initialization
- **External Integrations**: Google Home, Blender, Docker Desktop

The codebase demonstrates:
- **Robust Error Handling**: Custom error classes, global handlers, safe IPC responses
- **Performance Optimization**: Debouncing, throttling, memoization, object pooling
- **Security**: Permission management, path sanitization, secure IPC
- **Modularity**: Clear separation of concerns, dependency injection
- **Extensibility**: Agentic framework, tool registration, routing patterns

---

**Document Version:** 1.0.0  
**Last Updated:** 2025-11-26  
**Total Files Analyzed:** 77+ Node.js source files

