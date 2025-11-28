
# JARVIS Desktop Voice AI - Cartesia Documentation
## Comprehensive Cartesia API Documentation & Best Practices for Desktop Applications

> **Last Updated:** November 9, 2025  
> **Version:** 2.3.0 (2025-11-17)  
> **Official Docs:** https://docs.cartesia.ai/get-started/overview
> **Type:** Desktop Application (NO web components)

---

## 🚨 CRITICAL: MANDATORY RESEARCH PROTOCOL

### **⚠️ ALWAYS DO THIS FIRST - BEFORE ANY RESEARCH ON THIS DOCUMENT**

When this document is referenced or when working with Cartesia integration, you **MUST** follow this strict research order:

#### **STEP 1: Comprehensive Research on Official Site (MANDATORY)**
**BEFORE** reading or using this documentation, you **MUST** conduct a comprehensive research session on:

```
https://docs.cartesia.ai/
```

**Search and review:**
- ✅ **Latest API updates** - Check the Changelog section
- ✅ **Current model versions** - Verify latest Sonic, Ink, and Llamba models
- ✅ **API endpoints** - Confirm current endpoint structures
- ✅ **Authentication methods** - Review latest auth requirements
- ✅ **WebSocket protocols** - Check for any protocol changes
- ✅ **SDK updates** - Verify latest SDK versions and methods
- ✅ **Breaking changes** - Review any deprecated features
- ✅ **New features** - Check for recently added capabilities
- ✅ **Pricing updates** - Review current pricing model
- ✅ **Best practices** - Check for updated recommendations

**Why This Is Critical:**
- This documentation may be outdated
- Cartesia frequently updates their API
- New features may have been added since this doc was written
- Breaking changes could affect your implementation
- Best practices evolve with the platform

**Research Time:** Spend **5-10 minutes** doing comprehensive research on the official site first.

#### **STEP 2: Comprehensive Research on This Document**
**AFTER** completing Step 1, then conduct a comprehensive research of this document:

- ✅ Read through relevant sections in this document
- ✅ Compare official docs findings with this document
- ✅ Identify any discrepancies
- ✅ Note any outdated information
- ✅ Use official site as the source of truth
- ✅ Apply corrections based on latest official documentation

**Research Approach:**
1. Use semantic search to find relevant sections
2. Read complete sections, not just snippets
3. Cross-reference with official site findings
4. Verify examples against current API
5. Check version numbers and dates

#### **STEP 3: Implementation with Both Sources**
When implementing:
1. **Verify against official site** - Always confirm current API behavior
2. **Reference this doc** - Use for implementation patterns and examples
3. **Prioritize official site** - If there's a conflict, official site wins
4. **Update this doc** - If you find outdated info, note it for future updates

---

### **⚠️ NEVER Skip the Official Site Research**

**DO NOT:**
- ❌ Jump straight to this document without checking the official site first
- ❌ Assume this document is up-to-date
- ❌ Ignore breaking changes from the official site
- ❌ Implement based solely on this document
- ❌ Skip the comprehensive research phase

**ALWAYS:**
- ✅ Start with official site research
- ✅ Use official site as source of truth
- ✅ Compare this document with official findings
- ✅ Verify all examples against current API
- ✅ Check version numbers and compatibility
- ✅ Update this document when you find discrepancies

---

### **Key Resources to Check on Official Site:**

1. **Changelog** - https://docs.cartesia.ai/changelog
2. **API Reference** - https://docs.cartesia.ai/api-reference
3. **Get Started** - https://docs.cartesia.ai/get-started
4. **Models Documentation** - https://docs.cartesia.ai/models
5. **SDK Documentation** - https://docs.cartesia.ai/use-an-sdk
6. **Integration Guides** - https://docs.cartesia.ai/integrations
7. **Best Practices** - https://docs.cartesia.ai/best-practices

---

**Remember:** This document is a comprehensive reference, but **ALWAYS** verify against the official site first to ensure you're using the latest, most up-to-date information!

---

---

## 📋 Table of Contents

1. [Desktop Overview](#desktop-overview)
2. [Desktop Getting Started](#desktop-getting-started)
3. [Desktop Models](#desktop-models)
4. [Desktop API Integration](#desktop-api-integration)
5. [Desktop SDKs](#desktop-sdks)
6. [Desktop Cartesia Line SDK](#desktop-cartesia-line-sdk)
7. [Desktop Cartesia Edge Library](#desktop-cartesia-edge-library)
8. [Desktop Cartesia MCP Server](#desktop-cartesia-mcp-server)
9. [Desktop Authentication](#desktop-authentication)
10. [Desktop Tool Integration](#desktop-tool-integration)
11. [Desktop Voice Configuration](#desktop-voice-configuration)
12. [Desktop Speech-to-Text (STT) Integration](#desktop-speech-to-text-stt-integration)
13. [Desktop WebSocket & Streaming](#desktop-websocket--streaming)
14. [Desktop Build System](#desktop-build-system)
15. [Desktop Production Deployment](#desktop-production-deployment)
16. [Desktop Troubleshooting](#desktop-troubleshooting)
17. [Desktop Debugging](#desktop-debugging)
18. [Desktop Testing](#desktop-testing)
19. [Desktop Error Logging](#desktop-error-logging)
20. [Desktop Error Handling](#desktop-error-handling)
21. [Desktop Observability](#desktop-observability)
22. [Desktop Best Practices](#desktop-best-practices)
23. [Desktop Code Examples](#desktop-code-examples)
24. [Desktop Performance Optimization](#desktop-performance-optimization)
25. [Desktop Security](#desktop-security)

---

## 🎯 Desktop Overview

Cartesia is a **cutting-edge AI platform** designed to facilitate real-time, multimodal AI experiences through ultra-realistic voice AI. For JARVIS Desktop Voice AI, Cartesia provides state-of-the-art models for both **Text-to-Speech (TTS)** and **Speech-to-Text (STT)**, enabling seamless conversational AI applications in desktop environments.

### Desktop Key Features

- **Ultra-Fast Performance**: Sonic 2 streams first byte in 90ms, Sonic Turbo in 40ms
- **Real-Time Desktop Capabilities**: Purpose-built for conversational AI in desktop applications
- **Desktop Voice Cloning**: Full control over pronunciation and accent for desktop users
- **Desktop Streaming Support**: WebSocket-based real-time streaming for desktop applications
- **Desktop Multi-Language**: Support for multiple languages and accents in desktop environments
- **Desktop Dynamic Chunking**: Advanced audio processing for STT in desktop applications
- **Desktop Enterprise Ready**: SSO, organizations, and scalable infrastructure for desktop deployments
- **Desktop Integration**: Native Electron integration for desktop applications
- **Real-time Desktop Processing**: Live audio processing and voice synthesis for desktop users

### Use Cases

- Conversational AI agents
- Real-time voice applications
- Dubbing and narration
- AI avatars and virtual assistants
- Telephony and customer service
- Voice-enabled interfaces
- Interactive voice response (IVR)

---

## 🚀 Getting Started

### Prerequisites

- API Key from Cartesia Dashboard
- Node.js 16+ (for JavaScript/TypeScript) or Python 3.8+
- Basic understanding of REST APIs and WebSockets
- HTTPS-enabled environment for production

### Quick Start

1. **Sign up** at [Cartesia](https://cartesia.ai)
2. **Generate API Key** from your dashboard
3. **Install SDK** (optional but recommended)
4. **Make your first API call**

### Installation

#### JavaScript/TypeScript
```bash
npm install @cartesia/cartesia-js
# or
yarn add @cartesia/cartesia-js
```

#### Python
```bash
pip install cartesia
```

### First API Request

#### REST API (cURL)
```bash
curl -X POST https://api.cartesia.ai/tts/bytes \
  -H "Cartesia-Version: 2025-04-16" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model_id": "sonic-2",
    "transcript": "Hello from Cartesia!",
    "voice": {
      "mode": "id",
      "id": "voice_id_here"
    },
    "output_format": {
      "container": "raw",
      "encoding": "pcm_f32le",
      "sample_rate": 44100
    }
  }'
```

---

## 🎙️ Models

### Sonic Models (Text-to-Speech)

Cartesia offers multiple Sonic model variants optimized for different use cases:

#### **Sonic 2** (Recommended)
- **Performance**: First byte in ~90ms
- **Quality**: Ultra-realistic, state-of-the-art
- **Use Case**: Real-time conversational AI, dubbing, narration
- **Features**: Enhanced voice cloning, advanced emotion control, accent manipulation

#### **Sonic Turbo**
- **Performance**: First byte in ~40ms
- **Quality**: High-quality, optimized for speed
- **Use Case**: Ultra-low latency applications
- **Features**: Fastest TTS model available

#### Model Comparison

| Feature | Sonic 2 | Sonic Turbo |
|---------|---------|-------------|
| Latency (TTFB) | 90ms | 40ms |
| Quality | Ultra-realistic | High-quality |
| Voice Cloning | ✅ Enhanced | ✅ Yes |
| Streaming | ✅ Yes | ✅ Yes |
| Emotion Control | ✅ Advanced | ✅ Standard |
| Accent Manipulation | ✅ Advanced | ✅ Standard |

### Ink Models (Speech-to-Text)

#### **Ink-Whisper**
- **Performance**: Optimized for real-time streaming
- **Accuracy**: Enhanced handling of telephony artifacts, noise, accents
- **Pricing**: $0.13/hour (most affordable streaming STT)
- **Features**: Dynamic chunking, improved proper noun handling

#### Key Features

- **Dynamic Chunking**: Processes variable-length audio segments
- **Enhanced Noise Handling**: Robust against background noise
- **Improved Accent Support**: Better handling of diverse accents
- **Advanced Proper Nouns**: Enhanced recognition of names and technical terms
- **Low Hallucination**: Reduced errors during pauses/gaps
- **Word-level Timestamps**: Precise timing information

### Llamba Models (On-Device Intelligence) - **NEW 2025**

Cartesia Edge introduces the **Llamba** family of distilled state space models for on-device processing:

#### **Llamba-1B** (Released Feb 24, 2025)
- **Size**: 1 billion parameters
- **Use Case**: Mobile devices, IoT applications
- **Performance**: Ultra-efficient, real-time processing
- **Features**: Lightweight, battery-optimized

#### **Llamba-3B** (Released Feb 24, 2025)
- **Size**: 3 billion parameters
- **Use Case**: Balanced performance and efficiency
- **Performance**: High-quality on-device processing
- **Features**: Optimal balance of speed and accuracy

#### **Llamba-8B** (Released Feb 24, 2025)
- **Size**: 8 billion parameters
- **Use Case**: High-performance devices
- **Performance**: Maximum quality on-device processing
- **Features**: Advanced reasoning capabilities

#### Llamba Model Comparison

| Feature | Llamba-1B | Llamba-3B | Llamba-8B |
|---------|-----------|-----------|-----------|
| Parameters | 1B | 3B | 8B |
| Device Target | Mobile/IoT | Balanced | High-end |
| Processing Speed | Ultra-fast | Fast | Moderate |
| Quality | Good | High | Maximum |
| Memory Usage | Minimal | Moderate | High |
| Battery Impact | Minimal | Low | Moderate |

---

## 🔌 API Integration

### API Conventions

#### Versioning
All API requests **must** include a `Cartesia-Version` header:

```http
Cartesia-Version: 2025-04-16
```

**Why?** This ensures compatibility and provides timely deprecation notices. Use the date (`YYYY-MM-DD`) when you tested your integration.

#### Response Codes

Cartesia uses standard HTTP response codes:

| Code | Meaning | Action |
|------|---------|--------|
| 200 | Success | Process response |
| 400 | Bad Request | Check request parameters |
| 401 | Unauthorized | Verify API key |
| 403 | Forbidden | Check permissions |
| 429 | Rate Limited | Implement backoff, reduce frequency |
| 500 | Server Error | Retry with exponential backoff |
| 503 | Service Unavailable | Wait and retry |

**Reference**: [HTTP Status Codes](https://httpstatuses.io)

#### Data Transmission

- **GET Requests**: Use query parameters
- **POST Requests**: Use JSON body or `multipart/form-data`

#### Endpoints

##### TTS Endpoints
```
POST /tts/bytes        # Get complete audio as bytes
POST /tts/websocket    # Stream audio via WebSocket
GET  /voices           # List available voices
POST /voices/clone     # Clone a voice
```

##### STT Endpoints
```
POST /stt/websocket    # Stream transcription via WebSocket
POST /stt/bytes        # Transcribe audio bytes
```

##### Voice Agent Endpoints (NEW 2025)
```
POST /agents/create          # Create voice agents
POST /agents/deploy          # Deploy voice agents
GET  /agents/list            # List deployed agents
GET  /agents/{id}            # Get agent details
PUT  /agents/{id}            # Update agent configuration
DELETE /agents/{id}          # Delete agent
POST /agents/convert         # Convert chatbot to voice agent
POST /agents/{id}/start      # Start agent session
POST /agents/{id}/stop       # Stop agent session
```

##### Edge Model Endpoints (NEW 2025)
```
GET  /models/edge            # List available Edge models
POST /models/edge/infer     # Run Edge model inference
GET  /models/edge/{id}      # Get Edge model details
POST /models/edge/load      # Load Edge model
POST /models/edge/unload    # Unload Edge model
```

##### MCP Server Endpoints (NEW 2025)
```
POST /mcp/connect           # MCP server connection
GET  /mcp/status            # MCP server status
POST /mcp/tools/list        # List available MCP tools
POST /mcp/tools/call        # Call MCP tool
```

---

## 📦 SDKs

### JavaScript/TypeScript SDK

#### Installation
```bash
# Core Cartesia SDK
npm install @cartesia/cartesia-js
# or
yarn add @cartesia/cartesia-js

# NEW: Cartesia Line SDK for voice agents
npm install @cartesia/line
# or
yarn add @cartesia/line

# NEW: Cartesia MCP Server for development tools
npm install @cartesia/mcp-server
# or
yarn add @cartesia/mcp-server
```

#### Basic Usage
```typescript
import Cartesia from '@cartesia/cartesia-js';

const cartesia = new Cartesia({
  apiKey: process.env.CARTESIA_API_KEY,
  version: '2025-04-16'
});

// Text-to-Speech
const audio = await cartesia.tts.bytes({
  model_id: "sonic-2",
  transcript: "Hello from Cartesia!",
  voice: {
    mode: "id",
    id: "voice_id_here"
  },
  output_format: {
    container: "raw",
    encoding: "pcm_f32le",
    sample_rate: 44100
  }
});

// Streaming TTS
const stream = await cartesia.tts.stream({
  model_id: "sonic-2",
  transcript: "Streaming audio in real-time!",
  voice: { mode: "id", id: "voice_id_here" }
});

for await (const chunk of stream) {
  // Process audio chunk
  console.log('Received chunk:', chunk);
}
```

### Python SDK

#### Installation
```bash
# Core Cartesia SDK
pip install cartesia

# NEW: Cartesia Line SDK for voice agents
pip install cartesia-line

# NEW: Cartesia Edge Library for on-device processing
pip install cartesia-edge
```

#### Basic Usage
```python
from cartesia import Cartesia

client = Cartesia(api_key="YOUR_API_KEY")

# Text-to-Speech
audio = client.tts.bytes(
    model_id="sonic-2",
    transcript="Hello from Cartesia!",
    voice={
        "mode": "id",
        "id": "voice_id_here"
    },
    output_format={
        "container": "raw",
        "encoding": "pcm_f32le",
        "sample_rate": 44100
    }
)

# Streaming TTS
for chunk in client.tts.stream(
    model_id="sonic-2",
    transcript="Streaming audio in real-time!",
    voice={"mode": "id", "id": "voice_id_here"}
):
    # Process audio chunk
    print(f"Received chunk: {len(chunk)} bytes")
```

### Enhanced SDK Features (NEW 2025)

#### JavaScript/TypeScript SDK Enhancements
- **Batch Processing**: Enhanced batch STT processing capabilities
- **Word-level Timestamps**: Improved timestamp accuracy for transcription
- **OpenAI Compatibility**: Easy migration from OpenAI audio APIs
- **Async Support**: Full asynchronous operation support
- **TypeScript Definitions**: Complete type definitions for better development experience
- **Error Handling**: Enhanced error handling with detailed error types

#### Python SDK Enhancements
- **Batch STT Processing**: Process multiple audio files efficiently
- **Word-level Timestamps**: Precise timing information for transcribed text
- **OpenAI Format Compatibility**: Compatible with OpenAI's audio transcription format
- **Async/Await Support**: Full asynchronous operation support
- **Memory Optimization**: Efficient memory usage for large audio files
- **Progress Callbacks**: Real-time progress tracking for long operations

#### SDK Comparison

| Feature | JavaScript SDK | Python SDK |
|---------|----------------|------------|
| Batch Processing | ✅ Yes | ✅ Enhanced |
| Word Timestamps | ✅ Yes | ✅ Enhanced |
| OpenAI Compatibility | ✅ Yes | ✅ Yes |
| Async Support | ✅ Native | ✅ Full |
| TypeScript Support | ✅ Complete | ❌ N/A |
| Memory Optimization | ✅ Good | ✅ Excellent |
| Progress Tracking | ✅ Basic | ✅ Advanced |

---

## 🔐 Authentication

### API Key Authentication

For **server-side** applications:

```http
Authorization: Bearer YOUR_API_KEY
```

### Access Token Authentication

For **client-side** applications (prevents exposing API key):

1. **Generate Access Token** (server-side):
```javascript
const token = await cartesia.auth.createAccessToken({
  expiresIn: '1h', // Token expiration
  scopes: ['tts:read'] // Limited permissions
});
```

2. **Use Access Token** (client-side):
```javascript
const cartesia = new Cartesia({
  accessToken: token
});
```

### Security Best Practices

✅ **DO:**
- Store API keys in environment variables
- Use Access Tokens for client applications
- Rotate API keys regularly
- Implement rate limiting
- Use HTTPS for all requests

❌ **DON'T:**
- Hardcode API keys in source code
- Commit API keys to version control
- Share API keys publicly
- Use API keys directly in browser/mobile apps

---

## 🎙️ Cartesia Line SDK

### Overview

**Cartesia Line** is a comprehensive SDK for building intelligent, low-latency voice agents with background reasoning capabilities. It enables rapid creation and deployment of voice agents, conversion of existing chatbots into voice agents, and provides production-ready features.

### Key Features

- **Voice Agent Creation**: Build voice agents from scratch with minimal configuration
- **Chatbot Conversion**: Convert existing chatbots or text agents into voice agents
- **Template Library**: Ready-made templates for common use cases (support, scheduling, etc.)
- **Production Deployment**: Auto-scaling, telephony integration, metrics, and call analytics
- **Background Reasoning**: Intelligent processing while maintaining low latency
- **Real-time Interaction**: Bidirectional voice communication with users

### Installation

#### JavaScript/TypeScript
```bash
npm install @cartesia/line
# or
yarn add @cartesia/line
```

#### Python
```bash
pip install cartesia-line
```

### Basic Usage

#### Creating a Voice Agent

```typescript
import { VoiceAgent } from '@cartesia/line';

const agent = new VoiceAgent({
  name: 'Customer Support Agent',
  voice: {
    mode: 'id',
    id: 'professional_voice_id'
  },
  reasoning: 'background',
  personality: 'helpful and professional',
  capabilities: ['answer_questions', 'schedule_appointments', 'transfer_calls']
});

// Deploy the agent
await agent.deploy({
  telephony: true,
  autoScaling: true,
  metrics: true
});
```

#### Converting Existing Chatbot

```typescript
import { VoiceAgent } from '@cartesia/line';

// Convert existing chatbot to voice agent
const voiceAgent = VoiceAgent.fromChatbot(existingChatbot, {
  voice: 'professional',
  reasoning: 'background',
  telephony: true
});

await voiceAgent.deploy();
```

#### Using Templates

```typescript
import { VoiceAgent, Templates } from '@cartesia/line';

// Use pre-built template
const supportAgent = Templates.createSupportAgent({
  companyName: 'Acme Corp',
  businessHours: '9 AM - 5 PM EST',
  escalationEmail: 'support@acme.com'
});

await supportAgent.deploy({
  telephony: true,
  autoScaling: true
});
```

### Advanced Configuration

#### Custom Reasoning Engine

```typescript
const agent = new VoiceAgent({
  name: 'Smart Assistant',
  voice: 'professional',
  reasoning: {
    type: 'background',
    model: 'llamba-3b', // Use Edge model for on-device processing
    contextWindow: 4000,
    responseTime: 200 // Target response time in ms
  },
  tools: [
    {
      name: 'get_weather',
      description: 'Get current weather',
      handler: async (params) => {
        // Custom tool implementation
        return await fetchWeather(params.location);
      }
    }
  ]
});
```

#### Telephony Integration

```typescript
const agent = new VoiceAgent({
  name: 'Phone Assistant',
  voice: 'professional',
  telephony: {
    provider: 'twilio', // or 'vonage', 'plivo'
    phoneNumber: '+1234567890',
    webhook: 'https://your-app.com/webhook'
  },
  callHandling: {
    greeting: 'Hello! How can I help you today?',
    holdMusic: 'https://your-app.com/hold-music.mp3',
    transferOptions: ['sales', 'support', 'billing']
  }
});
```

### Production Features

#### Auto-scaling

```typescript
const agent = new VoiceAgent({
  name: 'Scalable Agent',
  scaling: {
    minInstances: 2,
    maxInstances: 100,
    targetCPU: 70,
    scaleUpCooldown: 300, // 5 minutes
    scaleDownCooldown: 600 // 10 minutes
  }
});
```

#### Metrics and Analytics

```typescript
const agent = new VoiceAgent({
  name: 'Analytics Agent',
  metrics: {
    callDuration: true,
    userSatisfaction: true,
    responseTime: true,
    errorRate: true,
    customEvents: ['appointment_scheduled', 'issue_resolved']
  },
  analytics: {
    dashboard: true,
    realTimeMonitoring: true,
    alerts: ['high_error_rate', 'long_response_time']
  }
});
```

### Python Usage

```python
from cartesia_line import VoiceAgent, Templates

# Create voice agent
agent = VoiceAgent(
    name="Python Assistant",
    voice="professional",
    reasoning="background"
)

# Convert chatbot
voice_agent = VoiceAgent.from_chatbot(existing_chatbot)

# Use template
support_agent = Templates.create_support_agent(
    company_name="Python Corp",
    business_hours="9 AM - 5 PM EST"
)

# Deploy
await agent.deploy(
    telephony=True,
    auto_scaling=True,
    metrics=True
)
```

### Best Practices

#### Performance Optimization
- Use **background reasoning** for complex tasks
- Implement **caching** for frequently asked questions
- Set appropriate **response time targets**
- Use **Edge models** for on-device processing when possible

#### Error Handling
```typescript
agent.on('error', (error) => {
  console.error('Agent error:', error);
  // Implement fallback behavior
});

agent.on('call_failed', (callId, reason) => {
  console.log(`Call ${callId} failed: ${reason}`);
  // Log for analysis
});
```

#### Monitoring
```typescript
agent.on('metrics', (metrics) => {
  console.log('Agent metrics:', metrics);
  // Send to monitoring system
});

agent.on('call_completed', (callData) => {
  console.log('Call completed:', callData);
  // Store call data for analysis
});
```

---

## 🧠 Cartesia Edge Library

### Overview

**Cartesia Edge** is an open-source library designed to support the research and deployment of efficient state space models (SSMs) for on-device applications. It provides computationally efficient alternatives to Transformer models, enabling real-time AI processing on various hardware platforms.

### Key Features

- **On-Device Processing**: Run models locally without cloud dependency
- **Multiple Accelerators**: Support for various hardware platforms (CPU, GPU, NPU)
- **Custom Inference Kernels**: Optimized performance for different architectures
- **Llamba Model Family**: New distilled models (Llamba-1B, Llamba-3B, Llamba-8B)
- **Real-time Performance**: Ultra-low latency for interactive applications
- **Memory Efficient**: Optimized memory usage for resource-constrained devices

### Installation

#### Python
```bash
pip install cartesia-edge
```

#### JavaScript/TypeScript (Coming Soon)
```bash
npm install @cartesia/edge
```

### Llamba Model Family (Released Feb 24, 2025)

The Llamba family represents Cartesia's latest advancement in on-device AI models:

#### **Llamba-1B**
- **Parameters**: 1 billion
- **Target**: Mobile devices, IoT applications
- **Performance**: Ultra-efficient, real-time processing
- **Memory**: ~2GB RAM requirement
- **Use Cases**: Voice assistants, mobile apps, embedded systems

#### **Llamba-3B**
- **Parameters**: 3 billion
- **Target**: Balanced performance and efficiency
- **Performance**: High-quality on-device processing
- **Memory**: ~6GB RAM requirement
- **Use Cases**: Desktop applications, edge servers, tablets

#### **Llamba-8B**
- **Parameters**: 8 billion
- **Target**: High-performance devices
- **Performance**: Maximum quality on-device processing
- **Memory**: ~16GB RAM requirement
- **Use Cases**: Workstations, high-end mobile devices, edge computing

### Basic Usage

#### Loading Models

```python
from cartesia_edge import LlambaModel, EdgeConfig

# Load Llamba-3B model
model = LlambaModel.load('llamba-3b')

# Load with custom configuration
config = EdgeConfig(
    device='cuda',  # or 'cpu', 'mps' for Apple Silicon
    precision='fp16',  # or 'fp32', 'int8'
    batch_size=1,
    max_length=2048
)

model = LlambaModel.load('llamba-3b', config=config)
```

#### Running Inference

```python
# Text generation
prompt = "Hello, how can I help you today?"
response = model.generate(
    prompt=prompt,
    max_length=100,
    temperature=0.7,
    top_p=0.9
)

print(f"Response: {response}")

# Streaming generation
for chunk in model.stream_generate(prompt, max_length=100):
    print(chunk, end='', flush=True)
```

#### Batch Processing

```python
# Process multiple inputs
prompts = [
    "What's the weather like?",
    "How do I reset my password?",
    "Can you help me with my order?"
]

responses = model.batch_generate(
    prompts=prompts,
    max_length=50,
    temperature=0.7
)

for prompt, response in zip(prompts, responses):
    print(f"Q: {prompt}")
    print(f"A: {response}\n")
```

### Advanced Configuration

#### Custom Hardware Optimization

```python
from cartesia_edge import EdgeConfig, HardwareProfile

# Configure for specific hardware
config = EdgeConfig(
    hardware_profile=HardwareProfile.APPLE_SILICON,  # or NVIDIA_GPU, INTEL_CPU
    optimization_level='aggressive',  # or 'balanced', 'conservative'
    memory_pool_size='auto',  # or specific size in MB
    enable_kernel_fusion=True,
    enable_quantization=True
)

model = LlambaModel.load('llamba-3b', config=config)
```

#### Memory Management

```python
# Load model with memory constraints
config = EdgeConfig(
    max_memory_usage='4GB',
    enable_memory_mapping=True,
    swap_threshold=0.8
)

model = LlambaModel.load('llamba-1b', config=config)

# Monitor memory usage
memory_stats = model.get_memory_stats()
print(f"Memory usage: {memory_stats['used']} / {memory_stats['total']}")
```

### Performance Optimization

#### Model Quantization

```python
# Load quantized model for better performance
config = EdgeConfig(
    quantization='int8',  # or 'int4', 'fp16'
    calibration_data='path/to/calibration_data.json'
)

model = LlambaModel.load('llamba-3b', config=config)
```

#### Multi-GPU Support

```python
# Distribute model across multiple GPUs
config = EdgeConfig(
    device_map='auto',  # Automatically distribute across available GPUs
    tensor_parallel_size=2,  # Use 2 GPUs for tensor parallelism
    pipeline_parallel_size=1
)

model = LlambaModel.load('llamba-8b', config=config)
```

### Integration with Cartesia Services

#### Voice Agent Integration

```python
from cartesia_edge import LlambaModel
from cartesia_line import VoiceAgent

# Use Edge model for voice agent reasoning
model = LlambaModel.load('llamba-3b')

agent = VoiceAgent(
    name='Edge-Powered Agent',
    reasoning={
        'type': 'background',
        'model': model,  # Use Edge model
        'response_time': 150  # Target 150ms response time
    }
)
```

#### Real-time Processing

```python
import asyncio
from cartesia_edge import LlambaModel

class RealTimeProcessor:
    def __init__(self):
        self.model = LlambaModel.load('llamba-1b')
        self.queue = asyncio.Queue()
    
    async def process_stream(self, input_stream):
        async for input_data in input_stream:
            # Process with minimal latency
            response = await self.model.async_generate(
                input_data,
                max_length=50,
                temperature=0.7
            )
            yield response
    
    async def start_processing(self):
        async for response in self.process_stream(self.input_stream):
            await self.handle_response(response)
```

### Best Practices

#### Model Selection
- **Llamba-1B**: Use for mobile apps, IoT devices, real-time applications
- **Llamba-3B**: Use for desktop apps, edge servers, balanced performance
- **Llamba-8B**: Use for high-end devices, complex reasoning tasks

#### Performance Tips
- Use **quantization** for better performance on resource-constrained devices
- Enable **kernel fusion** for optimized execution
- Use **batch processing** when possible for better throughput
- Monitor **memory usage** to prevent OOM errors

#### Error Handling
```python
try:
    response = model.generate(prompt, max_length=100)
except MemoryError:
    # Fallback to smaller model or reduce batch size
    model = LlambaModel.load('llamba-1b')
    response = model.generate(prompt, max_length=50)
except RuntimeError as e:
    print(f"Runtime error: {e}")
    # Handle hardware-specific errors
```

### Monitoring and Debugging

#### Performance Metrics

```python
# Enable performance monitoring
config = EdgeConfig(
    enable_profiling=True,
    profile_output='profile.json'
)

model = LlambaModel.load('llamba-3b', config=config)

# Get performance stats
stats = model.get_performance_stats()
print(f"Average inference time: {stats['avg_inference_time']}ms")
print(f"Memory peak usage: {stats['peak_memory']}MB")
print(f"Throughput: {stats['throughput']} tokens/sec")
```

#### Debugging Tools

```python
# Enable debug mode
config = EdgeConfig(
    debug=True,
    log_level='verbose',
    save_intermediate_outputs=True
)

model = LlambaModel.load('llamba-3b', config=config)

# Debug specific operations
with model.debug_mode():
    response = model.generate(prompt, max_length=100)
    debug_info = model.get_debug_info()
    print(f"Debug info: {debug_info}")
```

---

## 🔌 Cartesia MCP Server

### Overview

**Cartesia MCP Server** is the official Model Context Protocol (MCP) server that enables seamless integration between Cartesia's API and popular AI development tools. It provides a standardized way for clients to interact with Cartesia's services through a unified interface.

### Supported Clients

- **Cursor IDE**: Direct integration for AI-assisted coding with voice capabilities
- **Claude Desktop**: Desktop application integration for voice interactions
- **OpenAI Agents**: Agent framework integration for voice-enabled applications
- **Custom MCP Clients**: Any MCP-compatible client can connect

### Key Features

- **Unified API Access**: Single interface for all Cartesia services
- **Tool Integration**: Access to TTS, STT, voice cloning, and agent management
- **Real-time Communication**: WebSocket support for streaming operations
- **Authentication Management**: Secure API key handling
- **Error Handling**: Comprehensive error reporting and recovery
- **Performance Monitoring**: Built-in metrics and logging

### Installation

#### Node.js
```bash
npm install @cartesia/mcp-server
# or
yarn add @cartesia/mcp-server
```

#### Global Installation
```bash
npm install -g @cartesia/mcp-server
```

### Configuration

#### Basic Setup

```json
{
  "mcpServers": {
    "cartesia": {
      "command": "npx",
      "args": ["@cartesia/mcp-server"],
      "env": {
        "CARTESIA_API_KEY": "your-api-key-here"
      }
    }
  }
}
```

#### Advanced Configuration

```json
{
  "mcpServers": {
    "cartesia": {
      "command": "npx",
      "args": ["@cartesia/mcp-server", "--config", "./cartesia-mcp.json"],
      "env": {
        "CARTESIA_API_KEY": "your-api-key-here",
        "CARTESIA_VERSION": "2025-11-20",
        "LOG_LEVEL": "info"
      }
    }
  }
}
```

#### Configuration File (cartesia-mcp.json)

```json
{
  "api": {
    "baseUrl": "https://api.cartesia.ai",
    "version": "2025-11-20",
    "timeout": 30000
  },
  "features": {
    "tts": true,
    "stt": true,
    "voiceCloning": true,
    "agents": true,
    "edge": true
  },
  "limits": {
    "maxConcurrentRequests": 10,
    "rateLimitPerMinute": 100
  },
  "logging": {
    "level": "info",
    "file": "./cartesia-mcp.log"
  }
}
```

### Available Tools

#### Text-to-Speech Tools

```typescript
// Generate speech from text
const audio = await mcpClient.callTool('cartesia.tts.generate', {
  text: "Hello from MCP!",
  voice: "professional",
  model: "sonic-2"
});

// Stream speech generation
const stream = await mcpClient.callTool('cartesia.tts.stream', {
  text: "Streaming audio generation",
  voice: "professional",
  model: "sonic-2"
});
```

#### Speech-to-Text Tools

```typescript
// Transcribe audio
const transcript = await mcpClient.callTool('cartesia.stt.transcribe', {
  audio: audioBuffer,
  model: "ink-whisper"
});

// Stream transcription
const stream = await mcpClient.callTool('cartesia.stt.stream', {
  audioStream: audioStream,
  model: "ink-whisper"
});
```

#### Voice Management Tools

```typescript
// List available voices
const voices = await mcpClient.callTool('cartesia.voices.list');

// Clone a voice
const clonedVoice = await mcpClient.callTool('cartesia.voices.clone', {
  audio: audioBuffer,
  name: "My Custom Voice",
  description: "Cloned from sample"
});
```

#### Agent Management Tools

```typescript
// Create voice agent
const agent = await mcpClient.callTool('cartesia.agents.create', {
  name: "MCP Agent",
  voice: "professional",
  reasoning: "background"
});

// Deploy agent
await mcpClient.callTool('cartesia.agents.deploy', {
  agentId: agent.id,
  telephony: true,
  autoScaling: true
});
```

#### Edge Model Tools

```typescript
// Load Edge model
const model = await mcpClient.callTool('cartesia.edge.load', {
  model: "llamba-3b",
  device: "cuda"
});

// Run inference
const response = await mcpClient.callTool('cartesia.edge.infer', {
  modelId: model.id,
  prompt: "Hello, how can I help?",
  maxLength: 100
});
```

### Cursor IDE Integration

#### Setup in Cursor

1. **Install MCP Server**:
```bash
npm install -g @cartesia/mcp-server
```

2. **Configure Cursor**:
Add to your Cursor settings:
```json
{
  "mcp.servers": {
    "cartesia": {
      "command": "cartesia-mcp-server",
      "args": [],
      "env": {
        "CARTESIA_API_KEY": "your-api-key"
      }
    }
  }
}
```

3. **Use in Cursor**:
```typescript
// In Cursor, you can now use Cartesia tools directly
const audio = await cartesia.tts.generate({
  text: "Generate speech for this code comment",
  voice: "professional"
});
```

### Claude Desktop Integration

#### Setup for Claude Desktop

1. **Create MCP Configuration**:
```json
{
  "mcpServers": {
    "cartesia": {
      "command": "npx",
      "args": ["@cartesia/mcp-server"],
      "env": {
        "CARTESIA_API_KEY": "your-api-key"
      }
    }
  }
}
```

2. **Add to Claude Desktop Config**:
Place the configuration in your Claude Desktop MCP settings.

3. **Use in Claude Desktop**:
```
@cartesia Can you generate speech for this text: "Hello, I'm Claude with voice capabilities!"
```

### Custom Client Integration

#### JavaScript/TypeScript Client

```typescript
import { MCPClient } from '@cartesia/mcp-server';

const client = new MCPClient({
  serverUrl: 'ws://localhost:3000/mcp',
  apiKey: process.env.CARTESIA_API_KEY
});

// Connect to MCP server
await client.connect();

// Use Cartesia tools
const audio = await client.callTool('cartesia.tts.generate', {
  text: "Hello from custom client!",
  voice: "professional"
});

// Disconnect
await client.disconnect();
```

#### Python Client

```python
import asyncio
from cartesia_mcp import MCPClient

async def main():
    client = MCPClient(
        server_url="ws://localhost:3000/mcp",
        api_key="your-api-key"
    )
    
    # Connect to MCP server
    await client.connect()
    
    # Use Cartesia tools
    audio = await client.call_tool('cartesia.tts.generate', {
        'text': 'Hello from Python client!',
        'voice': 'professional'
    })
    
    # Disconnect
    await client.disconnect()

asyncio.run(main())
```

### Error Handling

#### Common Error Scenarios

```typescript
try {
  const audio = await mcpClient.callTool('cartesia.tts.generate', params);
} catch (error) {
  switch (error.code) {
    case 'AUTHENTICATION_FAILED':
      console.error('Invalid API key');
      break;
    case 'RATE_LIMIT_EXCEEDED':
      console.error('Rate limit exceeded, retrying...');
      await delay(1000);
      break;
    case 'MODEL_NOT_AVAILABLE':
      console.error('Model not available, using fallback');
      params.model = 'sonic-2';
      break;
    default:
      console.error('Unknown error:', error.message);
  }
}
```

#### Retry Logic

```typescript
async function callWithRetry(toolName: string, params: any, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await mcpClient.callTool(toolName, params);
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      
      if (error.code === 'RATE_LIMIT_EXCEEDED') {
        await delay(Math.pow(2, i) * 1000); // Exponential backoff
      } else {
        throw error; // Don't retry on other errors
      }
    }
  }
}
```

### Performance Optimization

#### Connection Pooling

```typescript
const mcpClient = new MCPClient({
  serverUrl: 'ws://localhost:3000/mcp',
  apiKey: process.env.CARTESIA_API_KEY,
  connectionPool: {
    minConnections: 2,
    maxConnections: 10,
    idleTimeout: 30000
  }
});
```

#### Caching

```typescript
const mcpClient = new MCPClient({
  serverUrl: 'ws://localhost:3000/mcp',
  apiKey: process.env.CARTESIA_API_KEY,
  cache: {
    enabled: true,
    ttl: 3600000, // 1 hour
    maxSize: 1000
  }
});
```

### Monitoring and Debugging

#### Enable Debug Logging

```bash
# Set environment variable
export LOG_LEVEL=debug

# Or use command line flag
cartesia-mcp-server --log-level debug
```

#### Performance Metrics

```typescript
// Get server metrics
const metrics = await mcpClient.getMetrics();
console.log('Server metrics:', metrics);

// Monitor tool usage
mcpClient.on('toolCalled', (toolName, duration) => {
  console.log(`Tool ${toolName} took ${duration}ms`);
});
```

### Best Practices

#### Security
- **Never expose API keys** in client-side code
- **Use environment variables** for sensitive configuration
- **Implement proper authentication** for custom clients
- **Monitor usage** to detect unauthorized access

#### Performance
- **Use connection pooling** for high-throughput applications
- **Implement caching** for frequently used operations
- **Monitor rate limits** and implement backoff strategies
- **Use streaming** for real-time applications

#### Error Handling
- **Implement retry logic** for transient failures
- **Handle rate limiting** gracefully
- **Provide fallback options** for critical operations
- **Log errors** for debugging and monitoring

---

## 🌐 WebSocket & Streaming

### WebSocket Connection

WebSocket provides **real-time bidirectional** communication for streaming audio.

#### Connection Flow

```javascript
const ws = cartesia.tts.websocket({
  model_id: "sonic-2",
  voice: { mode: "id", id: "voice_id_here" },
  output_format: {
    container: "raw",
    encoding: "pcm_f32le",
    sample_rate: 44100
  }
});

// Listen for audio chunks
ws.on('message', (chunk) => {
  // Process audio chunk
  playAudio(chunk);
});

// Send text to synthesize
ws.send({
  type: 'text',
  text: 'Hello, streaming world!'
});

// Handle errors
ws.on('error', (error) => {
  console.error('WebSocket error:', error);
});

// Clean up
ws.close();
```

#### WebSocket Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `text` | Client → Server | Text to synthesize |
| `audio` | Server → Client | Audio chunk |
| `done` | Server → Client | Synthesis complete |
| `error` | Server → Client | Error occurred |

#### Streaming Best Practices

1. **Buffer Management**: Implement proper buffering to handle network latency
2. **Error Recovery**: Handle reconnection on connection loss
3. **Cleanup**: Always close WebSocket connections
4. **Backpressure**: Handle backpressure when audio generation is faster than playback

---

## 🛠️ Tool Integration

Cartesia supports **tool integration**, allowing agents to call external functions and APIs during conversations.

### Tool Integration Pattern

#### Components

1. **Tool Calls**: Agents request function execution via `ToolCall` events
2. **Tool Results**: Functions return results via `ToolResult` events
3. **Asynchronous Execution**: Tools can execute synchronously or asynchronously
4. **Error Handling**: Failed tool calls managed gracefully with error information

#### Implementation Example

```typescript
// Define a tool
const weatherTool = {
  name: 'get_weather',
  description: 'Get current weather for a location',
  parameters: {
    type: 'object',
    properties: {
      location: { type: 'string' }
    }
  },
  handler: async (params) => {
    // Call external weather API
    const weather = await fetchWeather(params.location);
    return { temperature: weather.temp, condition: weather.condition };
  }
};

// Register tool with agent
agent.registerTool(weatherTool);

// Handle tool calls
agent.on('tool_call', async (toolCall) => {
  try {
    const result = await weatherTool.handler(toolCall.parameters);
    
    // Return tool result
    agent.sendToolResult({
      tool_call_id: toolCall.id,
      result: result
    });
  } catch (error) {
    // Handle tool failure
    agent.sendToolResult({
      tool_call_id: toolCall.id,
      error: error.message
    });
  }
});
```

#### Tool Integration Best Practices

✅ **Error Handling**: Always handle tool failures gracefully  
✅ **Async Operations**: Use async functions for I/O operations  
✅ **Argument Validation**: Validate tool arguments before execution  
✅ **Context Preservation**: Include tool results in conversation context  
✅ **Tool Discovery**: Implement tool registration and discovery patterns  
✅ **Correlation IDs**: Use `tool_call_id` to match calls with results  
✅ **Timeout Handling**: Set reasonable timeouts for tool execution  

---

## 🎨 Voice Configuration

### Voice Selection

#### Using Predefined Voices

```javascript
{
  "voice": {
    "mode": "id",
    "id": "voice_id_here"  // Get from /voices endpoint
  }
}
```

#### Voice Cloning

```javascript
// Clone a voice from audio sample
const clonedVoice = await cartesia.voices.clone({
  audio_file: audioBuffer,
  name: "Custom Voice",
  description: "Cloned from sample"
});

// Use cloned voice
{
  "voice": {
    "mode": "id",
    "id": clonedVoice.id
  }
}
```

#### Voice Embedding

```javascript
{
  "voice": {
    "mode": "embedding",
    "embedding": [0.1, 0.2, 0.3, ...] // 192-dimensional vector
  }
}
```

### Voice Parameters

#### Speed Control
```javascript
{
  "speed": 1.0  // Range: 0.5 to 2.0 (1.0 = normal)
}
```

#### Emotion Control
```javascript
{
  "emotion": {
    "type": "happy",
    "intensity": 0.8  // Range: 0.0 to 1.0
  }
}
```

Supported emotions: `happy`, `sad`, `angry`, `neutral`, `excited`, `calm`

---

## 🎤 Speech-to-Text (STT) Integration

### Overview

Cartesia's Speech-to-Text (STT) service provides real-time transcription of audio using the **Ink-Whisper** model. STT supports streaming WebSocket connections for ultra-low latency transcription, making it perfect for real-time voice applications.

### Key Features

- **Ink-Whisper Model**: Optimized for conversational AI with enhanced noise handling
- **Streaming Support**: Real-time transcription via WebSocket
- **Dynamic Chunking**: Advanced audio processing for variable-length segments
- **Low Cost**: $0.13/hour (most affordable streaming STT)
- **High Accuracy**: Enhanced handling of accents, proper nouns, and background noise
- **Word-level Timestamps**: Precise timing information for transcribed text

### Basic STT Usage

#### Synchronous Transcription

```javascript
import Cartesia from '@cartesia/cartesia-js';

const cartesia = new Cartesia({
  apiKey: process.env.CARTESIA_API_KEY,
  version: '2025-04-16'
});

// Transcribe audio bytes
const transcript = await cartesia.stt.transcribe({
  audio: audioBuffer, // ensure audio is 16 kHz (resample from 48 kHz if needed)
  model: 'ink-whisper',
  format: 'pcm_f32le',
  sample_rate: 16000
});

console.log('Transcript:', transcript.text);
console.log('Words:', transcript.words); // Word-level timestamps
```

#### Batch STT Processing

```javascript
// Process multiple audio files
const audioFiles = ['audio1.wav', 'audio2.wav', 'audio3.wav'];

const transcripts = await Promise.all(
  audioFiles.map(async (file) => {
    const audioBuffer = await fs.readFile(file);
    return await cartesia.stt.transcribe({
      audio: audioBuffer,
      model: 'ink-whisper'
    });
  })
);

transcripts.forEach((transcript, index) => {
  console.log(`File ${index + 1}:`, transcript.text);
});
```

### STT Audio Requirements

#### Supported Formats

| Format | Sample Rate | Channels | Bit Depth |
|--------|-------------|----------|-----------|
| PCM 16-bit | 16 kHz | Mono | 16-bit |
| PCM 16-bit | 48 kHz | Mono | 16-bit |
| PCM 32-bit Float | 16 kHz | Mono | 32-bit |
| PCM 32-bit Float | 48 kHz | Mono | 32-bit |

#### Audio Format Conversion

```javascript
// Convert audio to required format
function convertToSTTFormat(audioBuffer, targetSampleRate = 16000) {
  const audioContext = new AudioContext({ sampleRate: targetSampleRate });
  
  return audioContext.decodeAudioData(audioBuffer).then((decodedData) => {
    // Extract mono channel
    const channelData = decodedData.getChannelData(0);
    
    // Convert to 16-bit PCM
    const pcm16 = new Int16Array(channelData.length);
    for (let i = 0; i < channelData.length; i++) {
      const s = Math.max(-1, Math.min(1, channelData[i]));
      pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    
    return Buffer.from(pcm16.buffer);
  });
}
```

### STT Configuration Options

#### Full Configuration

```javascript
const transcript = await cartesia.stt.transcribe({
  audio: audioBuffer,
  model: 'ink-whisper',
  format: 'pcm_f32le',
  sample_rate: 16000,
  language: 'en', // Optional: ISO 639-1 language code
  punctuation: true, // Add punctuation
  diarize: false, // Speaker diarization
  word_timestamps: true, // Include word-level timestamps
  phrase_timestamps: false, // Include phrase-level timestamps
  confidence_threshold: 0.5 // Minimum confidence score
});
```

#### Response Format

```javascript
{
  text: "Hello, this is a transcription.",
  words: [
    {
      word: "Hello",
      start: 0.0,
      end: 0.5,
      confidence: 0.95
    },
    {
      word: "this",
      start: 0.6,
      end: 0.8,
      confidence: 0.92
    }
  ],
  language: "en",
  duration: 5.2
}
```

### STT WebSocket Streaming

Note: For optimal compatibility and per Cartesia guidance, configure STT at 16 kHz. If your capture pipeline runs at 48 kHz (e.g., AudioWorklet), resample 48 kHz → 16 kHz before sending.

#### Real-time Transcription

```javascript
import WebSocket from 'ws';

class CartesiaSTTStream {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.ws = null;
    this.isConnected = false;
    this.transcriptBuffer = '';
  }

  async connect() {
    return new Promise((resolve, reject) => {
      const wsUrl = `wss://api.cartesia.ai/stt/websocket?api_key=${this.apiKey}&cartesia_version=2025-04-16`;
      
      this.ws = new WebSocket(wsUrl);

      this.ws.on('open', () => {
        console.log('STT WebSocket connected');
        this.isConnected = true;
        
        // Send configuration
        this.ws.send(JSON.stringify({
          model: 'ink-whisper',
          sample_rate: 16000, // send 16 kHz; resample client-side from 48 kHz
          format: 'pcm_f32le',
          word_timestamps: true
        }));
        
        resolve();
      });

      this.ws.on('message', (data) => {
        this.handleMessage(data);
      });

      this.ws.on('error', (error) => {
        console.error('STT WebSocket error:', error);
        reject(error);
      });

      this.ws.on('close', () => {
        console.log('STT WebSocket closed');
        this.isConnected = false;
      });
    });
  }

  handleMessage(data) {
    try {
      const message = JSON.parse(data);
      
      switch (message.type) {
        case 'transcript':
          // CRITICAL: Cartesia API uses 'transcript' message with is_final flag
          // NOT separate 'partial' and 'final' messages!
          // Verified: October 31, 2025 - Live API returns this format
          if (message.is_final) {
            // Final transcription
            console.log('Final:', message.text);
            this.transcriptBuffer += message.text + ' ';
            this.emit('final', message.text);
          } else {
            // Partial transcription (interim results)
            console.log('Partial:', message.text);
            this.emit('partial', message.text);
          }
          break;
          
        // Legacy support (kept for backward compatibility if API reverts)
        case 'partial':
          console.log('Partial (legacy):', message.text);
          this.emit('partial', message.text);
          break;
          
        case 'final':
          console.log('Final (legacy):', message.text);
          this.transcriptBuffer += message.text + ' ';
          this.emit('final', message.text);
          break;
          
        case 'word':
          // Word-level timestamp
          this.emit('word', message);
          break;
          
        case 'done':
          // Transcription complete
          this.emit('done', this.transcriptBuffer.trim());
          break;
          
        case 'error':
          // Error occurred
          this.emit('error', new Error(message.error));
          break;
      }
    } catch (error) {
      console.error('Failed to parse STT message:', error);
    }
  }

  sendAudio(audioChunk) {
    if (!this.isConnected) {
      throw new Error('Not connected to STT WebSocket');
    }
    
    // Send audio chunk as raw PCM binary (16 kHz Float32)
    // Convert Float32Array to Buffer and send as binary (resample to 16 kHz first)
    const buffer = Buffer.from(audioChunk.buffer);
    this.ws.send(buffer);
  }

  close() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  emit(event, data) {
    // Event emitter implementation
    if (this[`on${event}`]) {
      this[`on${event}`](data);
    }
  }
}

// Usage
const sttStream = new CartesiaSTTStream(process.env.CARTESIA_API_KEY);

sttStream.onpartial = (text) => {
  console.log('Interim:', text);
};

sttStream.onfinal = (text) => {
  console.log('Final:', text);
};

sttStream.onword = (word) => {
  console.log(`Word: ${word.word} (${word.start}s - ${word.end}s)`);
};

sttStream.ondone = (fullTranscript) => {
  console.log('Complete transcript:', fullTranscript);
};

await sttStream.connect();

// Send audio chunks as they arrive
audioStream.on('data', (chunk) => {
  sttStream.sendAudio(chunk);
});
```

### STT Integration Patterns

#### Voice Activity Detection (VAD) Integration

```javascript
class VoiceTranscriber {
  constructor(cartesia) {
    this.cartesia = cartesia;
    this.sttStream = null;
    this.isRecording = false;
    this.silenceThreshold = 0.01;
    this.silenceDuration = 2000; // 2 seconds
    this.lastSpeechTime = Date.now();
  }

  async start() {
    this.sttStream = new CartesiaSTTStream(process.env.CARTESIA_API_KEY);
    await this.sttStream.connect();
    this.isRecording = true;
  }

  processAudio(audioChunk, audioLevel) {
    if (!this.isRecording) return;

    // Detect speech activity
    if (audioLevel > this.silenceThreshold) {
      this.lastSpeechTime = Date.now();
      this.sttStream.sendAudio(audioChunk);
    } else {
      // Check for silence timeout
      const silenceDuration = Date.now() - this.lastSpeechTime;
      if (silenceDuration > this.silenceDuration) {
        this.sttStream.close();
        this.isRecording = false;
      }
    }
  }

  stop() {
    this.isRecording = false;
    if (this.sttStream) {
      this.sttStream.close();
    }
  }
}
```

#### Real-time Conversation Flow

```javascript
class ConversationManager {
  constructor() {
    this.cartesia = new Cartesia({ apiKey: process.env.CARTESIA_API_KEY });
    this.sttStream = null;
    this.currentTranscript = '';
  }

  async startConversation() {
    // Initialize STT stream
    this.sttStream = new CartesiaSTTStream(process.env.CARTESIA_API_KEY);
    await this.sttStream.connect();

    // Set up handlers
    this.sttStream.onfinal = async (text) => {
      this.currentTranscript = text;
      console.log('User said:', text);
      
      // Generate TTS response
      await this.generateResponse(text);
    };
  }

  async generateResponse(userText) {
    // Generate AI response (using your LLM/chatbot)
    const aiResponse = await this.chatbot.generateResponse(userText);
    
    // Convert to speech using TTS
    const audio = await this.cartesia.tts.bytes({
      model_id: 'sonic-2',
      transcript: aiResponse,
      voice: { mode: 'id', id: 'voice_id' }
    });
    
    // Play audio response
    this.playAudio(audio);
  }

  processAudioChunk(chunk) {
    if (this.sttStream && this.sttStream.isConnected) {
      this.sttStream.sendAudio(chunk);
    }
  }
}
```

### STT Error Handling

#### Common STT Errors

```javascript
class STTErrorHandler {
  handleError(error) {
    switch (error.code) {
      case 'AUDIO_FORMAT_ERROR':
        console.error('Invalid audio format');
        return 'Please check audio format and sample rate';
        
      case 'MODEL_NOT_AVAILABLE':
        console.error('STT model not available');
        return 'STT service temporarily unavailable';
        
      case 'RATE_LIMIT_EXCEEDED':
        console.error('Rate limit exceeded');
        return 'Too many requests, please try again later';
        
      case 'AUTHENTICATION_FAILED':
        console.error('Authentication failed');
        return 'Invalid API key';
        
      default:
        console.error('Unknown STT error:', error);
        return 'An error occurred during transcription';
    }
  }

  async retryWithBackoff(operation, maxRetries = 3) {
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await operation();
      } catch (error) {
        if (i === maxRetries - 1) throw error;
        
        const delay = Math.pow(2, i) * 1000;
        console.log(`Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
}
```

### STT Best Practices

#### Performance Optimization

✅ **DO**:
- Use 16 kHz sample rate for optimal performance
- Implement audio buffering for consistent chunk sizes
- Use WebSocket streaming for real-time applications
- Cache transcripts for repeated audio

❌ **DON'T**:
- Send audio chunks that are too small (< 100ms)
- Use sample rates above 48 kHz
- Send audio continuously without breaks
- Ignore interim results

#### Accuracy Improvement

```javascript
// Pre-process audio for better accuracy
function preprocessAudio(audioBuffer) {
  // 1. Noise reduction
  const denoised = applyNoiseReduction(audioBuffer);
  
  // 2. Normalize audio levels
  const normalized = normalizeAudio(denoised);
  
  // 3. Apply high-pass filter (remove low-frequency noise)
  const filtered = applyHighPassFilter(normalized, 80); // 80 Hz cutoff
  
  return filtered;
}

// Post-process transcript for better accuracy
function postprocessTranscript(transcript) {
  // Remove common errors
  let text = transcript.text;
  
  // Fix common mispronunciations
  text = text.replace(/teh /g, 'the ');
  text = text.replace(/yeah/g, 'yes');
  
  // Capitalize sentences
  text = text.replace(/(^|\. )([a-z])/g, (match, p1, p2) => {
    return p1 + p2.toUpperCase();
  });
  
  return text;
}
```

### STT Troubleshooting

#### Issue: Poor Transcription Accuracy

**Causes**:
- Audio quality issues
- Background noise
- Incorrect sample rate
- Mic positioning

**Solutions**:
```javascript
// Use audio preprocessing
const preprocessedAudio = preprocessAudio(audioBuffer);

// Enable enhanced mode
const transcript = await cartesia.stt.transcribe({
  audio: preprocessedAudio,
  model: 'ink-whisper',
  enhanced_mode: true, // Enable enhanced processing
  noise_reduction: true
});
```

#### Issue: Delayed Transcription

**Causes**:
- Slow network connection
- Large audio chunks
- High latency

**Solutions**:
```javascript
// Use smaller, more frequent chunks
const CHUNK_SIZE = 1600; // 100ms at 16kHz

function processAudioInChunks(audioBuffer) {
  const chunks = [];
  for (let i = 0; i < audioBuffer.length; i += CHUNK_SIZE) {
    chunks.push(audioBuffer.slice(i, i + CHUNK_SIZE));
  }
  return chunks;
}

// Send chunks more frequently
const chunks = processAudioInChunks(audioBuffer);
chunks.forEach((chunk, index) => {
  setTimeout(() => {
    sttStream.sendAudio(chunk);
  }, index * 100); // Send every 100ms
});
```

---

## 🌐 WebSocket & Streaming

### Overview

Cartesia provides **WebSocket-based streaming** for both TTS and STT operations, enabling real-time bidirectional communication for ultra-low latency voice applications.

### WebSocket Architecture

#### Connection Lifecycle

```
1. Connect → 2. Configure → 3. Stream Data → 4. Close
```

#### WebSocket URL Structure

```
TTS: wss://api.cartesia.ai/tts/websocket?api_key=YOUR_KEY&cartesia_version=2025-04-16
STT: wss://api.cartesia.ai/stt/websocket?api_key=YOUR_KEY&cartesia_version=2025-04-16
```

### TTS WebSocket Streaming

#### Complete TTS WebSocket Implementation

```javascript
class CartesiaTTSWebSocket {
  constructor(apiKey, options = {}) {
    this.apiKey = apiKey;
    this.options = {
      model: options.model || 'sonic-2',
      voice: options.voice || 'default',
      sampleRate: options.sampleRate || 44100,
      ...options
    };
    this.ws = null;
    this.isConnected = false;
    this.audioQueue = [];
    this.eventHandlers = {};
  }

  async connect() {
    return new Promise((resolve, reject) => {
      const wsUrl = `wss://api.cartesia.ai/tts/websocket?api_key=${this.apiKey}&cartesia_version=2025-04-16`;
      
      this.ws = new WebSocket(wsUrl);

      this.ws.on('open', () => {
        console.log('TTS WebSocket connected');
        this.isConnected = true;
        
        // Send configuration
        this.ws.send(JSON.stringify({
          model_id: this.options.model,
          voice: {
            mode: 'id',
            id: this.options.voice
          },
          output_format: {
            container: 'raw',
            encoding: 'pcm_f32le',
            sample_rate: this.options.sampleRate
          }
        }));
        
        this.emit('connected');
        resolve();
      });

      this.ws.on('message', (data) => {
        this.handleMessage(data);
      });

      this.ws.on('error', (error) => {
        console.error('TTS WebSocket error:', error);
        this.emit('error', error);
        reject(error);
      });

      this.ws.on('close', () => {
        console.log('TTS WebSocket closed');
        this.isConnected = false;
        this.emit('disconnected');
      });
    });
  }

  handleMessage(data) {
    try {
      const message = JSON.parse(data);
      
      switch (message.type) {
        case 'audio':
          // Audio chunk received (raw PCM binary)
          // Data is already a Buffer from WebSocket binary message
          const audioBuffer = data; // Direct binary audio data
          this.audioQueue.push(audioBuffer);
          this.emit('audio', audioBuffer);
          break;
          
        case 'done':
          // Synthesis complete
          this.emit('done');
          break;
          
        case 'error':
          // Error occurred
          this.emit('error', new Error(message.error));
          break;
          
        case 'progress':
          // Progress update
          this.emit('progress', message);
          break;
      }
    } catch (error) {
      console.error('Failed to parse TTS message:', error);
    }
  }

  sendText(text) {
    if (!this.isConnected) {
      throw new Error('Not connected to TTS WebSocket');
    }
    
    this.ws.send(JSON.stringify({
      type: 'text',
      text: text
    }));
  }

  getNextAudioChunk() {
    return this.audioQueue.shift();
  }

  close() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  on(event, handler) {
    if (!this.eventHandlers[event]) {
      this.eventHandlers[event] = [];
    }
    this.eventHandlers[event].push(handler);
  }

  emit(event, data) {
    if (this.eventHandlers[event]) {
      this.eventHandlers[event].forEach(handler => handler(data));
    }
  }
}

// Usage
const ttsWs = new CartesiaTTSWebSocket(process.env.CARTESIA_API_KEY, {
  model: 'sonic-2',
  voice: 'voice_id',
  sampleRate: 44100
});

ttsWs.on('connected', () => {
  console.log('TTS ready');
});

ttsWs.on('audio', (chunk) => {
  playAudioChunk(chunk);
});

ttsWs.on('done', () => {
  console.log('Speech synthesis complete');
});

await ttsWs.connect();
ttsWs.sendText('Hello from WebSocket!');
```

### STT WebSocket Streaming

#### Complete STT WebSocket Implementation

```javascript
class CartesiaSTTWebSocket {
  constructor(apiKey, options = {}) {
    this.apiKey = apiKey;
    this.options = {
      model: options.model || 'ink-whisper',
      sampleRate: options.sampleRate || 16000, // resample client-side from 48 kHz if needed
      wordTimestamps: options.wordTimestamps || true,
      ...options
    };
    this.ws = null;
    this.isConnected = false;
    this.transcriptBuffer = '';
    this.eventHandlers = {};
  }

  async connect() {
    return new Promise((resolve, reject) => {
      const wsUrl = `wss://api.cartesia.ai/stt/websocket?api_key=${this.apiKey}&cartesia_version=2025-04-16`;
      
      this.ws = new WebSocket(wsUrl);

      this.ws.on('open', () => {
        console.log('STT WebSocket connected');
        this.isConnected = true;
        
        // Send configuration
        this.ws.send(JSON.stringify({
          model: this.options.model,
          sample_rate: this.options.sampleRate,
          format: 'pcm_f32le',
          word_timestamps: this.options.wordTimestamps
        }));
        
        this.emit('connected');
        resolve();
      });

      this.ws.on('message', (data) => {
        this.handleMessage(data);
      });

      this.ws.on('error', (error) => {
        console.error('STT WebSocket error:', error);
        this.emit('error', error);
        reject(error);
      });

      this.ws.on('close', () => {
        console.log('STT WebSocket closed');
        this.isConnected = false;
        this.emit('disconnected');
      });
    });
  }

  handleMessage(data) {
    try {
      const message = JSON.parse(data);
      
      switch (message.type) {
        case 'partial':
          // Interim result
          this.emit('partial', message.text);
          break;
          
        case 'final':
          // Final transcription
          this.transcriptBuffer += message.text + ' ';
          this.emit('final', message.text);
          break;
          
        case 'word':
          // Word with timestamp
          this.emit('word', message);
          break;
          
        case 'done':
          // Transcription complete
          this.emit('done', this.transcriptBuffer.trim());
          break;
          
        case 'error':
          // Error occurred
          this.emit('error', new Error(message.error));
          break;
      }
    } catch (error) {
      console.error('Failed to parse STT message:', error);
    }
  }

  sendAudio(audioChunk) {
    if (!this.isConnected) {
      throw new Error('Not connected to STT WebSocket');
    }
    
    // Send raw PCM binary audio (not base64)
    const buffer = Buffer.from(audioChunk.buffer);
    this.ws.send(buffer);
  }

  end() {
    if (this.isConnected) {
      // CRITICAL FIX: Send plain text "done" (not JSON object)
      // Per docs.cartesia.ai STT WebSocket API documentation
      this.ws.send('done');
    }
  }

  close() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  on(event, handler) {
    if (!this.eventHandlers[event]) {
      this.eventHandlers[event] = [];
    }
    this.eventHandlers[event].push(handler);
  }

  emit(event, data) {
    if (this.eventHandlers[event]) {
      this.eventHandlers[event].forEach(handler => handler(data));
    }
  }
}

// Usage
const sttWs = new CartesiaSTTWebSocket(process.env.CARTESIA_API_KEY, {
  model: 'ink-whisper',
  sampleRate: 16000,
  wordTimestamps: true
});

sttWs.on('connected', () => {
  console.log('STT ready');
});

sttWs.on('partial', (text) => {
  console.log('Interim:', text);
});

sttWs.on('final', (text) => {
  console.log('Final:', text);
});

sttWs.on('word', (word) => {
  console.log(`Word: ${word.word} (${word.start}s - ${word.end}s)`);
});

await sttWs.connect();

// Send audio chunks
audioStream.on('data', (chunk) => {
  sttWs.sendAudio(chunk);
});
```

### Bidirectional WebSocket Communication

#### Complete Voice Conversation System

```javascript
class VoiceConversationSystem {
  constructor() {
    this.ttsWs = new CartesiaTTSWebSocket(process.env.CARTESIA_API_KEY);
    this.sttWs = new CartesiaSTTWebSocket(process.env.CARTESIA_API_KEY);
    this.conversationState = 'idle';
  }

  async initialize() {
    // Connect to both TTS and STT
    await Promise.all([
      this.ttsWs.connect(),
      this.sttWs.connect()
    ]);

    // Set up conversation flow
    this.setupHandlers();
  }

  setupHandlers() {
    // STT: When user speaks
    this.sttWs.on('final', async (text) => {
      console.log('User:', text);
      this.conversationState = 'processing';
      
      // Generate response
      const response = await this.generateResponse(text);
      
      // Speak response via TTS
      this.ttsWs.sendText(response);
    });

    // TTS: When audio chunk is ready
    this.ttsWs.on('audio', (chunk) => {
      this.playAudio(chunk);
    });

    // TTS: When done speaking
    this.ttsWs.on('done', () => {
      this.conversationState = 'listening';
      console.log('Ready for next input');
    });
  }

  async generateResponse(userText) {
    // Your LLM/chatbot logic here
    // This is a placeholder
    return `You said: ${userText}`;
  }

  processMicrophoneInput(audioChunk) {
    if (this.conversationState === 'listening') {
      this.sttWs.sendAudio(audioChunk);
    }
  }

  playAudio(chunk) {
    // Your audio playback logic here
    console.log('Playing audio chunk:', chunk.length, 'bytes');
  }
}

// Usage
const conversation = new VoiceConversationSystem();
await conversation.initialize();

// Process microphone input
microphoneStream.on('data', (chunk) => {
  conversation.processMicrophoneInput(chunk);
});
```

### WebSocket Best Practices

#### Connection Management

✅ **DO**:
- Implement reconnection logic with exponential backoff
- Keep connections alive with heartbeat/ping
- Clean up connections properly on application exit
- Handle network interruptions gracefully

❌ **DON'T**:
- Create multiple connections unnecessarily
- Ignore connection errors
- Forget to close connections
- Send data before connection is established

#### Performance Optimization

```javascript
// Batch audio chunks for better performance
class AudioBatcher {
  constructor(batchSize = 3200) { // 200ms at 16kHz
    this.batchSize = batchSize;
    this.buffer = Buffer.alloc(0);
  }

  addChunk(chunk) {
    this.buffer = Buffer.concat([this.buffer, chunk]);
    
    if (this.buffer.length >= this.batchSize) {
      const batch = this.buffer.slice(0, this.batchSize);
      this.buffer = this.buffer.slice(this.batchSize);
      return batch;
    }
    
    return null;
  }

  flush() {
    if (this.buffer.length > 0) {
      const remaining = this.buffer;
      this.buffer = Buffer.alloc(0);
      return remaining;
    }
    return null;
  }
}

// Use batcher
const batcher = new AudioBatcher();

audioStream.on('data', (chunk) => {
  const batch = batcher.addChunk(chunk);
  if (batch) {
    sttWs.sendAudio(batch);
  }
});

// Flush remaining on silence
onSilence(() => {
  const remaining = batcher.flush();
  if (remaining) {
    sttWs.sendAudio(remaining);
  }
});
```

---

## 🏗️ Desktop Build System

### Overview

The JARVIS Desktop Voice AI build system supports multiple build configurations for development, testing, and production deployments. This section covers the complete build process, environment setup, and build optimization.

### Prerequisites

#### System Requirements
- **Node.js**: >=22.0.0 (Required for native ESM support)
- **npm**: >=9.0.0 (Required for modern package management)
- **Python**: 3.8+ (Optional, for Python integrations)
- **Build Tools**: Platform-specific build tools (Visual Studio Build Tools for Windows)

#### Platform-Specific Tools
- **Windows**: Visual Studio Build Tools, Windows SDK
- **macOS**: Xcode Command Line Tools
- **Linux**: build-essential, python3-dev

### Environment Setup

#### Initial Setup
```bash
# Clone repository
git clone <repository-url>
cd JARVIS-FULLY-LOADED

# Install dependencies
npm install

# Validate environment
npm run validate-env
```

#### Environment Variables

Create a `.env` file in the root directory:

```bash
# Application Configuration
NODE_ENV=development
PORT=3001
HOST=localhost

# Cartesia Configuration
CARTESIA_API_KEY=your_api_key_here
CARTESIA_URL=https://api.cartesia.ai
CARTESIA_VERSION=2025-04-16

# Audio Configuration
AUDIO_SAMPLE_RATE=48000
AUDIO_CHANNELS=1
AUDIO_BIT_DEPTH=16

# WebSocket Configuration
WS_HEARTBEAT_INTERVAL=30000
WS_MAX_CONNECTIONS=100

# Voice Processing
VOICE_BUFFER_SIZE=1024
VOICE_SILENCE_THRESHOLD=0.01
VOICE_VAD_ENABLED=true

# Chat Bot Configuration
CHAT_BOT_MODEL=gpt-3.5-turbo
CHAT_BOT_MAX_TOKENS=1000
CHAT_BOT_TEMPERATURE=0.7

# Logging
LOG_LEVEL=info
```

### Build Configurations

#### Development Build

**Purpose**: Fast builds with hot-reload and debugging support

```bash
# Start development server
npm run dev

# Development with Electron
npm run dev:electron

# Optimized development build
npm run dev:optimized
```

**Features**:
- Hot module replacement
- Source maps enabled
- Debug logging enabled
- DevTools integration
- Fast rebuild times

#### Production Build

**Purpose**: Optimized builds for deployment

```bash
# Build backend
npm run build:backend

# Build Electron application
npm run build:electron

# Full production build
npm run build
```

**Features**:
- Code minification
- Tree shaking
- Production optimizations
- No source maps
- Optimized bundle size

#### TypeScript Compilation

```bash
# Compile TypeScript
npm run build:types

# Type checking only
npm run type-check
```

**Configuration** (`tsconfig.json`):
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "lib": ["ES2022"],
    "moduleResolution": "node",
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}
```

### Electron Build Process

#### Desktop Application Build

```bash
# Build for Windows
npm run electron:build:win

# Build for macOS
npm run electron:build:mac

# Build for Linux
npm run electron:build:linux

# Build for all platforms
npm run electron:build:all
```

#### Electron Builder Configuration

The `package.json` includes comprehensive Electron Builder configuration:

```json
{
  "build": {
    "appId": "com.jarvis.voice-backend",
    "productName": "JARVIS Voice Backend",
    "directories": {
      "output": "dist"
    },
    "files": [
      "src/**/*",
      "package.json",
      "!node_modules/**/*",
      "!dist/**/*",
      "!tests/**/*",
      "!scripts/**/*"
    ],
    "mac": {
      "category": "public.app-category.developer-tools",
      "target": "dmg",
      "icon": "assets/icon.icns"
    },
    "win": {
      "target": "nsis",
      "icon": "assets/icon.ico"
    },
    "linux": {
      "target": "AppImage",
      "icon": "assets/icon.png"
    },
    "nsis": {
      "oneClick": false,
      "allowToChangeInstallationDirectory": true
    }
  }
}
```

### Backend Build Process

#### Server Build Steps

```bash
# 1. Install dependencies
npm install

# 2. Validate environment
npm run validate-env

# 3. Type check
npm run type-check

# 4. Build backend
npm run build:backend

# 5. Start production server
npm run start:production
```

#### Build Optimization

**Production Optimizations**:
- Node.js native ESM for faster imports
- Experimental flag optimizations (`--experimental-strip-types`)
- Request module support
- Memory-efficient streaming
- Reduced logging overhead

```bash
# Optimized production start
npm run start:optimized
```

### Dependency Management

#### Installing Dependencies

```bash
# Install all dependencies
npm install

# Install production dependencies only
npm install --production

# Install with clean slate
rm -rf node_modules package-lock.json
npm install
```

#### Updating Dependencies

```bash
# Check for outdated packages
npm outdated

# Update dependencies
npm update

# Update to latest (use with caution)
npm install package@latest

# Audit dependencies
npm audit
npm audit fix
```

#### Dependency Categories

**Runtime Dependencies**:
- Core frameworks (Express, Electron)
- Cartesia SDK
- WebSocket libraries
- Audio processing libraries

**Development Dependencies**:
- Build tools (TypeScript, Babel)
- Testing frameworks (Jest, Cypress)
- Linting tools (ESLint, Prettier)
- Development servers

### Build Scripts Reference

#### Development Scripts
```bash
npm run dev                # Full development mode
npm run dev:backend        # Backend development
npm run dev:electron       # Electron development
npm run dev:optimized      # Optimized development
```

#### Build Scripts
```bash
npm run build              # Full production build
npm run build:backend      # Backend production build
npm run build:electron     # Electron production build
npm run build:types        # TypeScript build
```

#### Production Scripts
```bash
npm run electron              # Start production server
npm run start:optimized    # Optimized production start
npm run start:production   # Full production start
```

#### Testing Scripts
```bash
npm run test               # Run all tests
npm run test:watch         # Watch mode tests
npm run test:coverage      # Coverage report
npm run test:ci            # CI test suite
npm run test:unit          # Unit tests only
npm run test:integration   # Integration tests
```

#### Debugging Scripts
```bash
npm run debug              # Debug mode
npm run debug:optimized    # Optimized debug
npm run debug:electron     # Electron debug
npm run debug:cli          # CLI debug
npm run debug:monitor      # Monitor debug
```

### Build Troubleshooting

#### Common Build Issues

**Issue 1: Module Resolution Errors**
```bash
# Symptoms: Cannot find module errors
# Solution: Clear cache and reinstall
npm run clean:cache
rm -rf node_modules package-lock.json
npm install
```

**Issue 2: TypeScript Compilation Errors**
```bash
# Symptoms: Type errors during build
# Solution: Check tsconfig.json and run type check
npm run type-check
```

**Issue 3: Electron Build Failures**
```bash
# Symptoms: Electron packaging fails
# Solution: Clean build and rebuild
npm run clean
npm run build:electron
```

**Issue 4: Environment Variable Errors**
```bash
# Symptoms: Missing environment variables
# Solution: Validate environment
npm run validate-env
```

#### Build Verification

```bash
# Comprehensive verification
npm run verify-100-percent

# Individual verifications
npm run verify-integration   # Integration verification
npm run verify-electron      # Electron verification
npm run verify-audioworklet  # AudioWorklet verification
npm run verify-websocket      # WebSocket verification
npm run verify-live           # Live system verification
```

### Build Performance Optimization

#### Faster Builds

```bash
# Use parallel builds
npm run build -- --parallel

# Skip unnecessary steps
npm run build -- --skip-tests

# Cache builds
npm run build -- --cache
```

#### Build Monitoring

```bash
# Monitor build performance
npm run build -- --profile

# Generate build report
npm run build -- --report
```

### Continuous Integration Builds

#### GitHub Actions Example

```yaml
name: Build and Test

on: [push, pull_request]

jobs:
  build:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '22'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Validate environment
        run: npm run validate-env
        
      - name: Type check
        run: npm run type-check
        
      - name: Build
        run: npm run build
        
      - name: Test
        run: npm run test:ci
        
      - name: Upload coverage
        uses: codecov/codecov-action@v3
```

### Deployment Builds

#### Production Deployment Checklist

```bash
# 1. Update dependencies
npm update

# 2. Validate environment
npm run validate-env

# 3. Run tests
npm run test:ci

# 4. Build for production
npm run build

# 5. Verify build
npm run verify-100-percent

# 6. Deploy
npm run start:production
```

#### Environment-Specific Builds

```bash
# Development environment
NODE_ENV=development npm run build

# Staging environment
NODE_ENV=staging npm run build

# Production environment
NODE_ENV=production npm run build
```

### Build Artifacts

#### Generated Files

- `dist/` - Compiled output directory
- `coverage/` - Test coverage reports
- `logs/` - Build and runtime logs
- `.build/` - Temporary build files

#### Cleanup

```bash
# Clean build artifacts
npm run clean

# Clean cache
npm run clean:cache

# Clean everything
npm run clean:all
```

### Build Best Practices

#### Version Control

✅ **DO**:
- Commit `package.json` and `package-lock.json`
- Use semantic versioning
- Tag releases
- Document breaking changes

❌ **DON'T**:
- Commit `node_modules/`
- Commit build artifacts
- Commit `.env` files
- Commit IDE-specific files

#### Build Optimization

✅ **DO**:
- Use production builds for deployment
- Enable tree shaking
- Minimize bundle size
- Cache builds in CI/CD

❌ **DON'T**:
- Deploy development builds
- Include source maps in production
- Build with debug flags
- Skip tests in production builds

---

## 🚀 Production Deployment

### Overview

Cartesia provides comprehensive production deployment features for voice agents and applications, including auto-scaling, telephony integration, monitoring, and analytics. This section covers best practices for deploying Cartesia-powered applications in production environments.

### Auto-scaling Configuration

#### Horizontal Scaling

```typescript
import { VoiceAgent } from '@cartesia/line';

const agent = new VoiceAgent({
  name: 'Production Agent',
  scaling: {
    // Horizontal scaling configuration
    minInstances: 2,
    maxInstances: 100,
    targetCPU: 70,           // Scale up when CPU > 70%
    targetMemory: 80,        // Scale up when memory > 80%
    scaleUpCooldown: 300,    // 5 minutes cooldown before scaling up
    scaleDownCooldown: 600,  // 10 minutes cooldown before scaling down
    scaleUpStep: 2,         // Add 2 instances at a time
    scaleDownStep: 1        // Remove 1 instance at a time
  }
});
```

#### Vertical Scaling

```typescript
const agent = new VoiceAgent({
  name: 'Vertical Scaling Agent',
  scaling: {
    // Vertical scaling configuration
    instanceTypes: ['small', 'medium', 'large'],
    currentInstanceType: 'medium',
    scaleUpThreshold: 85,    // CPU threshold for scaling up
    scaleDownThreshold: 30,   // CPU threshold for scaling down
    memoryThreshold: 90      // Memory threshold for scaling up
  }
});
```

#### Custom Scaling Policies

```typescript
const agent = new VoiceAgent({
  name: 'Custom Scaling Agent',
  scaling: {
    policies: [
      {
        name: 'peak-hours',
        schedule: '0 9 * * 1-5',  // 9 AM weekdays
        minInstances: 10,
        maxInstances: 50
      },
      {
        name: 'off-hours',
        schedule: '0 18 * * 1-5', // 6 PM weekdays
        minInstances: 2,
        maxInstances: 10
      },
      {
        name: 'weekend',
        schedule: '0 0 * * 6,0',   // All weekend
        minInstances: 1,
        maxInstances: 5
      }
    ]
  }
});
```

### Telephony Integration

#### Multi-Provider Support

```typescript
const agent = new VoiceAgent({
  name: 'Multi-Provider Agent',
  telephony: {
    providers: [
      {
        name: 'twilio',
        config: {
          accountSid: process.env.TWILIO_ACCOUNT_SID,
          authToken: process.env.TWILIO_AUTH_TOKEN,
          phoneNumber: '+1234567890'
        }
      },
      {
        name: 'vonage',
        config: {
          apiKey: process.env.VONAGE_API_KEY,
          apiSecret: process.env.VONAGE_API_SECRET,
          phoneNumber: '+1987654321'
        }
      }
    ],
    failover: true,  // Automatically failover between providers
    loadBalancing: 'round-robin'
  }
});
```

#### Advanced Call Handling

```typescript
const agent = new VoiceAgent({
  name: 'Advanced Call Agent',
  callHandling: {
    greeting: {
      message: 'Hello! Thank you for calling. How can I help you today?',
      voice: 'professional',
      language: 'en-US'
    },
    holdMusic: {
      url: 'https://your-cdn.com/hold-music.mp3',
      duration: 30  // Loop every 30 seconds
    },
    transferOptions: [
      {
        name: 'sales',
        phoneNumber: '+1234567891',
        prompt: 'Transferring you to our sales team...'
      },
      {
        name: 'support',
        phoneNumber: '+1234567892',
        prompt: 'Transferring you to technical support...'
      },
      {
        name: 'billing',
        phoneNumber: '+1234567893',
        prompt: 'Transferring you to billing department...'
      }
    ],
    voicemail: {
      enabled: true,
      message: 'I\'m sorry, I couldn\'t understand your request. Please leave a message and I\'ll get back to you.',
      emailNotification: 'support@yourcompany.com'
    }
  }
});
```

### Monitoring and Analytics

#### Real-time Metrics

```typescript
const agent = new VoiceAgent({
  name: 'Monitored Agent',
  metrics: {
    // System metrics
    systemMetrics: {
      cpu: true,
      memory: true,
      disk: true,
      network: true
    },
    // Application metrics
    applicationMetrics: {
      callDuration: true,
      responseTime: true,
      errorRate: true,
      throughput: true
    },
    // Custom metrics
    customMetrics: [
      'user_satisfaction',
      'issue_resolution_rate',
      'appointment_scheduled',
      'call_transfer_rate'
    ],
    // Real-time monitoring
    realTimeMonitoring: {
      enabled: true,
      dashboard: true,
      alerts: true
    }
  }
});
```

#### Alerting Configuration

```typescript
const agent = new VoiceAgent({
  name: 'Alerting Agent',
  alerts: [
    {
      name: 'high_error_rate',
      condition: 'error_rate > 5%',
      duration: '5m',
      actions: ['email', 'slack', 'webhook'],
      recipients: ['ops@yourcompany.com']
    },
    {
      name: 'long_response_time',
      condition: 'avg_response_time > 2000ms',
      duration: '3m',
      actions: ['email', 'pagerduty'],
      recipients: ['oncall@yourcompany.com']
    },
    {
      name: 'low_availability',
      condition: 'availability < 99%',
      duration: '10m',
      actions: ['email', 'slack', 'webhook'],
      recipients: ['ops@yourcompany.com', 'cto@yourcompany.com']
    }
  ]
});
```

### Load Balancing and High Availability

#### Load Balancer Configuration

```typescript
const agent = new VoiceAgent({
  name: 'HA Agent',
  loadBalancing: {
    strategy: 'least-connections',  // or 'round-robin', 'weighted'
    healthCheck: {
      enabled: true,
      interval: 30,  // seconds
      timeout: 5,    // seconds
      path: '/health',
      expectedStatus: 200
    },
    stickySessions: false,
    failover: {
      enabled: true,
      timeout: 30,  // seconds
      retryAttempts: 3
    }
  }
});
```

#### Multi-Region Deployment

```typescript
const agent = new VoiceAgent({
  name: 'Multi-Region Agent',
  regions: [
    {
      name: 'us-east-1',
      primary: true,
      instances: 5,
      telephony: true
    },
    {
      name: 'us-west-2',
      primary: false,
      instances: 3,
      telephony: true
    },
    {
      name: 'eu-west-1',
      primary: false,
      instances: 2,
      telephony: false  // Backup region
    }
  ],
  trafficRouting: {
    strategy: 'geo-routing',  // Route based on caller location
    fallback: 'us-east-1'
  }
});
```

### Security and Compliance

#### Security Configuration

```typescript
const agent = new VoiceAgent({
  name: 'Secure Agent',
  security: {
    // Authentication
    authentication: {
      enabled: true,
      methods: ['api-key', 'oauth2', 'jwt'],
      rateLimiting: {
        requestsPerMinute: 100,
        burstLimit: 200
      }
    },
    // Encryption
    encryption: {
      inTransit: 'TLS 1.3',
      atRest: 'AES-256',
      keyRotation: '30d'
    },
    // Access control
    accessControl: {
      ipWhitelist: ['192.168.1.0/24', '10.0.0.0/8'],
      userRoles: ['admin', 'operator', 'viewer'],
      permissions: {
        admin: ['all'],
        operator: ['read', 'write'],
        viewer: ['read']
      }
    },
    // Audit logging
    auditLogging: {
      enabled: true,
      events: ['call_start', 'call_end', 'agent_update', 'config_change'],
      retention: '90d'
    }
  }
});
```

#### Compliance Features

```typescript
const agent = new VoiceAgent({
  name: 'Compliant Agent',
  compliance: {
    // Data privacy
    dataPrivacy: {
      gdpr: true,
      ccpa: true,
      dataRetention: '7y',
      dataAnonymization: true
    },
    // Call recording
    callRecording: {
      enabled: true,
      consent: 'required',
      retention: '90d',
      encryption: true
    },
    // PCI compliance
    pciCompliance: {
      enabled: true,
      tokenization: true,
      encryption: 'AES-256'
    }
  }
});
```

### Performance Optimization

#### Caching Strategy

```typescript
const agent = new VoiceAgent({
  name: 'Cached Agent',
  caching: {
    // Response caching
    responseCache: {
      enabled: true,
      ttl: 3600,  // 1 hour
      maxSize: '1GB',
      strategy: 'LRU'
    },
    // Voice caching
    voiceCache: {
      enabled: true,
      ttl: 86400,  // 24 hours
      maxSize: '10GB',
      compression: true
    },
    // Model caching
    modelCache: {
      enabled: true,
      models: ['sonic-2', 'sonic-2', 'llamba-3b'],
      preload: true
    }
  }
});
```

#### Database Optimization

```typescript
const agent = new VoiceAgent({
  name: 'Optimized Agent',
  database: {
    // Connection pooling
    connectionPool: {
      min: 5,
      max: 50,
      idleTimeout: 30000,
      acquireTimeout: 60000
    },
    // Read replicas
    readReplicas: {
      enabled: true,
      count: 3,
      loadBalancing: 'round-robin'
    },
    // Query optimization
    queryOptimization: {
      enabled: true,
      slowQueryThreshold: 1000,  // ms
      indexOptimization: true
    }
  }
});
```

### Deployment Strategies

#### Blue-Green Deployment

```typescript
const agent = new VoiceAgent({
  name: 'Blue-Green Agent',
  deployment: {
    strategy: 'blue-green',
    environments: {
      blue: {
        instances: 5,
        version: 'v1.2.0',
        traffic: 0  // No traffic during deployment
      },
      green: {
        instances: 5,
        version: 'v1.3.0',
        traffic: 100  // All traffic after deployment
      }
    },
    rollback: {
      enabled: true,
      automatic: false,
      threshold: 'error_rate > 10%'
    }
  }
});
```

#### Canary Deployment

```typescript
const agent = new VoiceAgent({
  name: 'Canary Agent',
  deployment: {
    strategy: 'canary',
    stages: [
      {
        name: 'canary',
        traffic: 5,    // 5% of traffic
        duration: '10m',
        successCriteria: 'error_rate < 1%'
      },
      {
        name: 'gradual',
        traffic: 25,  // 25% of traffic
        duration: '20m',
        successCriteria: 'error_rate < 1%'
      },
      {
        name: 'full',
        traffic: 100, // 100% of traffic
        duration: '30m',
        successCriteria: 'error_rate < 1%'
      }
    ]
  }
});
```

### Disaster Recovery

#### Backup and Recovery

```typescript
const agent = new VoiceAgent({
  name: 'DR Agent',
  disasterRecovery: {
    // Automated backups
    backups: {
      enabled: true,
      frequency: 'daily',
      retention: '30d',
      encryption: true,
      compression: true
    },
    // Cross-region replication
    replication: {
      enabled: true,
      regions: ['us-west-2', 'eu-west-1'],
      latency: 'async',
      consistency: 'eventual'
    },
    // Recovery procedures
    recovery: {
      rto: '15m',  // Recovery Time Objective
      rpo: '5m',  // Recovery Point Objective
      procedures: 'automated'
    }
  }
});
```

### Cost Optimization

#### Resource Optimization

```typescript
const agent = new VoiceAgent({
  name: 'Cost-Optimized Agent',
  costOptimization: {
    // Instance optimization
    instances: {
      spotInstances: true,
      reservedInstances: true,
      autoShutdown: {
        enabled: true,
        schedule: '0 0 * * 6,0'  // Shutdown on weekends
      }
    },
    // Storage optimization
    storage: {
      compression: true,
      deduplication: true,
      lifecycle: {
        hot: '7d',
        warm: '30d',
        cold: '90d',
        archive: '1y'
      }
    },
    // Network optimization
    network: {
      cdn: true,
      compression: true,
      caching: true
    }
  }
});
```

### Best Practices

#### Production Checklist

✅ **Infrastructure**
- [ ] Auto-scaling configured
- [ ] Load balancing enabled
- [ ] Health checks configured
- [ ] Monitoring and alerting set up
- [ ] Backup and recovery procedures

✅ **Security**
- [ ] Authentication and authorization
- [ ] Encryption in transit and at rest
- [ ] Access controls and IP whitelisting
- [ ] Audit logging enabled
- [ ] Compliance requirements met

✅ **Performance**
- [ ] Caching strategy implemented
- [ ] Database optimization
- [ ] CDN configuration
- [ ] Resource monitoring
- [ ] Performance testing completed

✅ **Operations**
- [ ] Deployment procedures documented
- [ ] Rollback procedures tested
- [ ] Incident response plan
- [ ] Team training completed
- [ ] SLA monitoring configured

---

## 🔧 Troubleshooting

### Common Issues

#### 🔴 CRITICAL: Scratchy/Static/Hissing Audio - JSON-as-Buffer & Byte Accumulation (2025-01-28)

**⚠️ PRIMARY ROOT CAUSE**: This is the **MOST COMMON** cause of scratchy, static, and hissing audio in Cartesia TTS implementations using Node.js WebSocket library.

**Symptoms**:
- Audio output is scratchy, static-filled, and has constant hissing
- All audio chunks show corruption warnings with extreme values like `7.92e+34`, `1.31e+36`
- No audio plays correctly - all chunks are rejected as corrupted
- Console logs show: `CRITICAL: Corruption detected in Float32Array`
- Hex dumps show ASCII text like `{"type":"chunk"` instead of binary audio

**Root Causes**:

1. **JSON Messages Treated as Binary Audio** (PRIMARY ISSUE)
   - Cartesia TTS sends audio chunks as **JSON messages** with Base64-encoded data
   - Node.js `ws` library sends **ALL messages** (both JSON and binary) as `Buffer` objects
   - Code checking `if (Buffer.isBuffer(data))` immediately treats everything as binary audio
   - JSON bytes (like `{"type":"chunk"`) get interpreted as Float32 audio samples
   - This produces garbage values like `7.92e+34` (interpreting ASCII `{` as a float)

2. **Byte Accumulation Data Loss** (SECONDARY ISSUE)
   - Incoming audio chunks may not be 4-byte aligned (required for Float32Array)
   - Code was **truncating** `Buffer.byteLength` to a multiple of 4 **BEFORE** accumulation
   - This causes **data loss** - remainder bytes were dropped instead of being accumulated
   - Subsequent chunks couldn't form complete 4-byte samples, causing corruption

**Diagnostic Evidence**:
```
[Cartesia TTS] 📦 Received chunk: 34967 bytes (3 remainder) - will accumulate
[Cartesia TTS] ⚠️ CRITICAL: Corruption detected in Float32Array at sample 0: 7.922623627956321e+34
[Cartesia TTS] ⚠️ First 32 bytes (hex): 7b 22 74 79 70 65 22 3a 22 63 68 75 6e 6b 22
                                                      ↑
                                              This is ASCII: {"type":"chunk"
```

**How to Fix It**:

**Fix 1: JSON-as-Buffer Detection** (CRITICAL)

**File**: `services/cartesia/tts-websocket.js`  
**Method**: `handleMessage()`

```javascript
handleMessage(data) {
  // CRITICAL FIX: Node.js ws library sends ALL messages as Buffers (both JSON and binary)
  // Must check if Buffer contains JSON first - otherwise JSON gets processed as binary audio!
  if (Buffer.isBuffer(data)) {
    // Check if this Buffer contains JSON (Cartesia sends JSON messages as Buffers)
    const firstByte = data[0];
    const secondByte = data.length > 1 ? data[1] : 0;
    // Check for JSON object '{' or array '[' or whitespace before '{'
    const isLikelyJSON = firstByte === 0x7B || // '{'
                        firstByte === 0x5B || // '['
                        (firstByte === 0x20 && secondByte === 0x7B) || // ' {'
                        (firstByte === 0x0A && secondByte === 0x7B) || // '\n{'
                        (firstByte === 0x0D && secondByte === 0x7B); // '\r{'
    
    if (isLikelyJSON) {
      // Likely JSON - try to parse it
      try {
        const messageStr = data.toString('utf8').trim();
        const message = JSON.parse(messageStr);
        
        if (message.type === 'chunk' && message.data) {
          // CRITICAL: Cartesia sends audio chunks as JSON with Base64 data
          this.handleBase64AudioChunk(message); // ✅ Route to Base64 handler
        } else if (message.type === 'done') {
          this.emit('done', { contextId: message.context_id });
          if (message.context_id === this.contextId) {
            this.byteAccumulator = new Uint8Array(0); // Clear accumulator
          }
        } else if (message.type === 'error') {
          this.emit('error', new Error(message.message || message.error));
        } else if (message.context_id) {
          this.contextId = message.context_id;
        }
        return; // Successfully handled as JSON - DO NOT process as binary!
      } catch (error) {
        // Not valid JSON - fall through to binary handling
      }
    }
    
    // Binary audio data (or invalid JSON that looks like binary)
    this.handleBinaryAudioChunk(data); // ✅ Only actual binary goes here
  }
  // ... handle other types (ArrayBuffer, String, etc.)
}
```

**Fix 2: Byte Accumulation Preservation** (CRITICAL)

**File**: `services/cartesia/tts-websocket.js`  
**Method**: `handleBinaryAudioChunk()`

```javascript
handleBinaryAudioChunk(data) {
  // CRITICAL FIX: Per BYTE-ACCUMULATION-LOGIC-COMPREHENSIVE.md
  // We MUST preserve ALL bytes from incoming chunks (even if not 4-byte aligned)
  // The byte accumulation logic will handle alignment AFTER combining with accumulator
  // DO NOT truncate bytes before accumulation - this causes data loss!
  let dataArray;
  
  if (data instanceof ArrayBuffer) {
    // ArrayBuffer - preserve ALL bytes
    dataArray = new Uint8Array(data);
  } else if (Buffer.isBuffer(data)) {
    // Buffer - CRITICAL: Preserve ALL bytes
    // DO NOT truncate byteLength - all bytes must be preserved for accumulation!
    if (data.byteLength > 0) {
      // Create explicit copy preserving ALL bytes (handles byteOffset automatically)
      dataArray = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    } else {
      dataArray = new Uint8Array(0);
    }
  } else {
    dataArray = new Uint8Array(data);
  }
  
  // Now combine with accumulator (preserving ALL bytes)
  const combined = new Uint8Array(this.byteAccumulator.length + dataArray.length);
  combined.set(this.byteAccumulator, 0);
  combined.set(dataArray, this.byteAccumulator.length);
  
  // Extract complete 4-byte samples (alignment happens HERE, not before)
  const completeSampleBytes = Math.floor(combined.length / 4) * 4;
  const verifiedCompleteBytes = Math.floor(completeSampleBytes / 4) * 4; // Double verification
  
  // Extract complete samples
  const completeSamples = new Uint8Array(combined.buffer, 0, verifiedCompleteBytes);
  
  // Save remainder for next chunk
  const remainder = combined.slice(verifiedCompleteBytes);
  this.byteAccumulator = remainder;
  
  // Process complete samples...
}
```

**Specific Implementation Details**:
- **Location**: `services/cartesia/tts-websocket.js`
- **JSON Detection**: Lines 86-160 (check for `{` character before treating as binary)
- **Byte Accumulation**: Lines 162-280 (preserve all bytes, extract 4-byte samples AFTER combining)
- **Key Principle**: Preserve ALL bytes, extract complete 4-byte samples AFTER combining with accumulator
- **Why It Works**: JSON bytes are never interpreted as Float32, and no data is lost during accumulation

**Verification**:
- ✅ JSON messages correctly detected and routed to Base64 handler
- ✅ Binary audio correctly routed to binary handler
- ✅ Proper byte accumulation (no data loss)
- ✅ Clean audio output without static/scratchy/hissing
- ✅ No more "CRITICAL: Corruption detected" errors

**Related Documentation**:
- `SOURCE CODE/BYTE-ACCUMULATION-LOGIC-COMPREHENSIVE.md` - Complete byte accumulation guide
- `SOURCE CODE/wEbSoCkEt DoCs.md` - WebSocket Buffer handling details
- `SOURCE CODE/hissing-fix.md` Section 1 - Complete fix documentation
- `SOURCE CODE/scratchy.md` Section 1 - Scratchy audio root cause
- `SOURCE CODE/static-fix.md` Section 1 - Static audio root cause
- `debug/SCRATCHY-AUDIO-DEBUGGER/JSON-AS-BINARY-FIX-2025-01-28.md` - Detailed fix documentation
- `debug/SCRATCHY-AUDIO-DEBUGGER/BYTE-ACCUMULATION-PRESERVATION-FIX-2025-01-28.md` - Byte accumulation fix details

---

#### Issue 1: 401 Unauthorized
**Symptoms**: API returns 401 status code  
**Causes**:
- Invalid or expired API key
- Missing Authorization header
- Incorrect API key format

**Solutions**:
```javascript
// ✅ Correct
headers: {
  'Authorization': 'Bearer YOUR_API_KEY'
}

// ❌ Incorrect
headers: {
  'Authorization': 'YOUR_API_KEY'  // Missing "Bearer"
}
```

#### Issue 2: 429 Rate Limit Exceeded
**Symptoms**: Too many requests error  
**Causes**:
- Exceeding API rate limits
- Bursting too many requests

**Solutions**:
```javascript
// Implement exponential backoff
async function retryWithBackoff(fn, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (error.status === 429 && i < maxRetries - 1) {
        const delay = Math.pow(2, i) * 1000; // 1s, 2s, 4s
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw error;
    }
  }
}
```

#### Issue 3: Poor Audio Quality
**Symptoms**: Distorted or low-quality audio  
**Causes**:
- Incorrect output format
- Low sample rate
- Network issues

**Solutions**:
```javascript
// Use higher quality settings
{
  "output_format": {
    "container": "wav",
    "encoding": "pcm_s16le",
    "sample_rate": 44100  // Or 48000 for even better quality
  }
}
```

#### Issue 4: WebSocket Connection Fails
**Symptoms**: WebSocket won't connect or disconnects  
**Causes**:
- Network firewall blocking WebSocket
- Incorrect WebSocket URL
- Authentication issues

**Solutions**:
```javascript
// Implement reconnection logic
let reconnectAttempts = 0;
const maxReconnects = 5;

function connect() {
  const ws = new WebSocket(url);
  
  ws.onclose = () => {
    if (reconnectAttempts < maxReconnects) {
      reconnectAttempts++;
      setTimeout(connect, 1000 * reconnectAttempts);
    }
  };
  
  ws.onopen = () => {
    reconnectAttempts = 0; // Reset on successful connection
  };
}
```

#### Issue 5: Latency/Delay Issues
**Symptoms**: Slow response times  
**Causes**:
- Network latency
- Using wrong model (Sonic 2 vs Turbo)
- Server load

**Solutions**:
- Switch to Sonic Turbo for lower latency
- Use WebSocket streaming instead of REST
- Implement local buffering
- Check network connection

#### Issue 6: Cartesia WebSocket Connection Issues
**Symptoms**: WebSocket connection fails or disconnects frequently  
**Causes**:
- Network instability
- Firewall blocking WebSocket connections
- Incorrect API version header
- Authentication token expiration

**Solutions**:
```javascript
// Implement connection retry logic
class CartesiaWebSocket {
  constructor(apiKey, options = {}) {
    this.apiKey = apiKey;
    this.maxRetries = options.maxRetries || 5;
    this.retryDelay = options.retryDelay || 1000;
    this.connection = null;
    this.isConnected = false;
  }

  async connect() {
    for (let attempt = 0; attempt < this.maxRetries; attempt++) {
      try {
        await this.attemptConnection();
        return;
      } catch (error) {
        console.error(`Connection attempt ${attempt + 1} failed:`, error);
        if (attempt < this.maxRetries - 1) {
          await this.delay(this.retryDelay * Math.pow(2, attempt));
        }
      }
    }
    throw new Error('Failed to connect after all retry attempts');
  }

  async attemptConnection() {
    return new Promise((resolve, reject) => {
      const wsUrl = `wss://api.cartesia.ai/tts/websocket?api_key=${this.apiKey}&cartesia_version=2025-04-16`;
      this.connection = new WebSocket(wsUrl);

      this.connection.on('open', () => {
        this.isConnected = true;
        resolve();
      });

      this.connection.on('error', (error) => {
        this.isConnected = false;
        reject(error);
      });

      this.connection.on('close', () => {
        this.isConnected = false;
      });
    });
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
```

#### Issue 7: Audio Format Compatibility Issues
**Symptoms**: Audio playback fails or sounds distorted  
**Causes**:
- Incompatible audio format
- Wrong sample rate
- Incorrect encoding

**Solutions**:
```javascript
// Ensure correct audio format conversion
const audioFormat = {
  container: 'raw',
  encoding: 'pcm_f32le',
  sample_rate: 44100
};

// Convert audio if needed
function convertAudioFormat(audioBuffer, targetFormat) {
  // Implementation for audio format conversion
  // Use libraries like 'audio-buffer-utils' or native Web Audio API
}
```

#### Issue 8: API Rate Limiting
**Symptoms**: Requests fail with 429 status code  
**Causes**:
- Exceeding API rate limits
- Burst requests
- Missing rate limit handling

**Solutions**:
```javascript
// Implement rate limiter
import Bottleneck from 'bottleneck';

const limiter = new Bottleneck({
  maxConcurrent: 5,
  minTime: 200, // Minimum 200ms between requests
  reservoir: 100, // 100 requests per reservoir
  reservoirRefreshAmount: 100,
  reservoirRefreshInterval: 60 * 1000 // Per minute
});

// Use limiter for API calls
const audio = await limiter.schedule(() => 
  cartesia.tts.bytes({...})
);
```

#### Issue 9: Voice ID Not Found
**Symptoms**: Error "Voice ID not found"  
**Causes**:
- Invalid voice ID
- Voice not cloned
- Voice ID expired

**Solutions**:
```javascript
// Validate voice ID before use
async function validateVoiceId(voiceId) {
  try {
    const voices = await cartesia.voices.list();
    const voice = voices.find(v => v.id === voiceId);
    
    if (!voice) {
      throw new Error(`Voice ID ${voiceId} not found`);
    }
    
    return voice;
  } catch (error) {
    console.error('Voice validation failed:', error);
    throw error;
  }
}

// Use validated voice
const voice = await validateVoiceId('your_voice_id');
```

#### Issue 10: Sample Rate Mismatch
**Symptoms**: Audio speed or pitch issues  
**Causes**:
- Incorrect sample rate conversion
- Mismatch between capture and playback rates

**Solutions**:
```javascript
// Implement proper sample rate conversion
import { AudioBuffer } from 'audio-buffer-utils';

function convertSampleRate(audioBuffer, targetSampleRate) {
  const ratio = targetSampleRate / audioBuffer.sampleRate;
  const newLength = Math.round(audioBuffer.length * ratio);
  const newBuffer = new AudioBuffer({
    numberOfChannels: audioBuffer.numberOfChannels,
    length: newLength,
    sampleRate: targetSampleRate
  });

  // Resample using linear interpolation
  for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
    const inputData = audioBuffer.getChannelData(channel);
    const outputData = newBuffer.getChannelData(channel);
    
    for (let i = 0; i < newLength; i++) {
      const index = i / ratio;
      const indexFloor = Math.floor(index);
      const indexCeil = Math.min(indexFloor + 1, inputData.length - 1);
      const indexFrac = index - indexFloor;
      
      outputData[i] = inputData[indexFloor] * (1 - indexFrac) + 
                      inputData[indexCeil] * indexFrac;
    }
  }
  
  return newBuffer;
}
```

### Monitoring & Diagnostics

#### Check API Status
```javascript
// Monitor API health
const response = await fetch('https://status.cartesia.ai');
```

#### Log Request/Response Times
```javascript
const startTime = Date.now();
const response = await cartesia.tts.bytes({...});
const latency = Date.now() - startTime;
console.log(`Request took ${latency}ms`);
```

---

## 🐛 Debugging

### Comprehensive Logging

#### Log Levels

Use appropriate log levels for different scenarios:

```javascript
// DEBUG: Detailed diagnostic information
console.debug('Request payload:', payload);

// INFO: General informational messages
console.info('TTS request initiated');

// WARN: Warning messages
console.warn('Rate limit approaching: 90% used');

// ERROR: Error messages
console.error('TTS request failed:', error);
```

#### Structured Logging

```javascript
const logger = {
  log(level, message, metadata = {}) {
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      level,
      message,
      ...metadata
    }));
  }
};

// Usage
logger.log('INFO', 'TTS request', {
  model: 'sonic-2',
  voice_id: 'abc123',
  text_length: 150
});
```

#### Request/Response Logging

```javascript
// Log all API requests
async function loggedRequest(url, options) {
  const requestId = generateUUID();
  
  console.log({
    requestId,
    type: 'REQUEST',
    url,
    method: options.method,
    headers: options.headers,
    timestamp: new Date().toISOString()
  });
  
  try {
    const response = await fetch(url, options);
    
    console.log({
      requestId,
      type: 'RESPONSE',
      status: response.status,
      headers: response.headers,
      timestamp: new Date().toISOString()
    });
    
    return response;
  } catch (error) {
    console.error({
      requestId,
      type: 'ERROR',
      error: error.message,
      timestamp: new Date().toISOString()
    });
    throw error;
  }
}
```

### Observability (Cartesia Built-in)

Cartesia provides comprehensive observability features:

#### Deployment Logs
Each agent deployment generates a **unique deployment ID**, allowing you to view logs specific to that deployment.

```javascript
// Access deployment logs
const logs = await cartesia.deployments.getLogs(deploymentId);
```

#### Call Logs
Detailed logs for each call, including:
- Logging statements from reasoning code
- Request/response details
- Execution time
- Error details

```javascript
// Access call logs
const callLogs = await cartesia.calls.getLogs(callId);
```

#### Transcripts
Each call has a transcript with:
- Independently separated transcribed audio and text
- Granular turn-level timestamps
- User and agent messages

```javascript
// Get call transcript
const transcript = await cartesia.calls.getTranscript(callId);
```

#### Custom Events & Metrics

Log custom events without tying them to tool calls:

```javascript
// Log custom event
await cartesia.observability.logEvent({
  type: 'custom_metric',
  name: 'voice_quality_score',
  value: 0.95,
  metadata: {
    voice_id: 'abc123',
    model: 'sonic-2'
  }
});
```

### Debugging Tools

#### Unit Testing
```javascript
import { describe, it, expect } from 'vitest';

describe('Cartesia TTS', () => {
  it('should generate audio from text', async () => {
    const audio = await cartesia.tts.bytes({
      model_id: 'sonic-2',
      transcript: 'Test'
    });
    
    expect(audio).toBeDefined();
    expect(audio.length).toBeGreaterThan(0);
  });
});
```

#### Code Profiling
```javascript
// Profile performance
console.time('tts_request');
const audio = await cartesia.tts.bytes({...});
console.timeEnd('tts_request');
```

#### Remote Debugging
For cloud/production environments:
- Use distributed tracing (OpenTelemetry)
- Implement correlation IDs
- Use remote debugging tools (Chrome DevTools, VS Code)

---

## ✅ Testing

### Unit Testing

#### Test Individual Components

```javascript
// test/cartesia.test.js
import { describe, it, expect, beforeAll } from 'vitest';
import Cartesia from '@cartesia/cartesia-js';

describe('Cartesia API', () => {
  let cartesia;
  
  beforeAll(() => {
    cartesia = new Cartesia({
      apiKey: process.env.TEST_API_KEY
    });
  });
  
  it('should authenticate successfully', async () => {
    const voices = await cartesia.voices.list();
    expect(voices).toBeDefined();
    expect(Array.isArray(voices)).toBe(true);
  });
  
  it('should generate TTS audio', async () => {
    const audio = await cartesia.tts.bytes({
      model_id: 'sonic-2',
      transcript: 'Unit test',
      voice: { mode: 'id', id: 'test_voice' }
    });
    
    expect(audio).toBeDefined();
    expect(audio.length).toBeGreaterThan(0);
  });
  
  it('should handle errors gracefully', async () => {
    await expect(
      cartesia.tts.bytes({
        model_id: 'invalid_model',
        transcript: 'Test'
      })
    ).rejects.toThrow();
  });
});
```

### Integration Testing

#### Test Component Interactions

```javascript
// test/integration.test.js
describe('Cartesia Integration', () => {
  it('should complete full TTS workflow', async () => {
    // 1. List voices
    const voices = await cartesia.voices.list();
    const voice = voices[0];
    
    // 2. Generate speech
    const audio = await cartesia.tts.bytes({
      model_id: 'sonic-2',
      transcript: 'Integration test',
      voice: { mode: 'id', id: voice.id }
    });
    
    // 3. Verify audio
    expect(audio.length).toBeGreaterThan(0);
  });
});
```

### Load Testing

#### Test Under Load

```javascript
// test/load.test.js
import { check, sleep } from 'k6';
import http from 'k6/http';

export const options = {
  stages: [
    { duration: '30s', target: 10 },  // Ramp up
    { duration: '1m', target: 50 },   // Sustained load
    { duration: '30s', target: 0 },   // Ramp down
  ],
};

export default function () {
  const payload = JSON.stringify({
    model_id: 'sonic-2',
    transcript: 'Load test',
    voice: { mode: 'id', id: 'voice_id' }
  });
  
  const params = {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${__ENV.API_KEY}`,
      'Cartesia-Version': '2025-04-16'
    },
  };
  
  const response = http.post(
    'https://api.cartesia.ai/tts/bytes',
    payload,
    params
  );
  
  check(response, {
    'status is 200': (r) => r.status === 200,
    'response time < 500ms': (r) => r.timings.duration < 500,
  });
  
  sleep(1);
}
```

### Testing Best Practices

✅ **Test Independence**: Each test should run independently  
✅ **Descriptive Names**: Use clear, descriptive test names  
✅ **Edge Cases**: Test boundary conditions and edge cases  
✅ **Error Scenarios**: Test error handling paths  
✅ **Sandbox Environment**: Use test/sandbox environment  
✅ **Cleanup**: Clean up resources after tests  
✅ **Assertions**: Add liberal assertions to validate state  
✅ **Mock External Services**: Mock when appropriate to isolate tests  

---

## 📊 Error Logging

### Logging Strategy

#### Centralized Logging

```javascript
// logger.js
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  defaultMeta: { service: 'cartesia-integration' },
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

export default logger;
```

#### Error Context

Always log sufficient context:

```javascript
try {
  const audio = await cartesia.tts.bytes(params);
} catch (error) {
  logger.error('TTS request failed', {
    error: error.message,
    stack: error.stack,
    requestParams: params,
    timestamp: new Date().toISOString(),
    userId: user.id,
    requestId: request.id
  });
}
```

#### Correlation IDs

Track requests across services:

```javascript
const correlationId = generateUUID();

// Add to all logs
logger.info('TTS request initiated', {
  correlationId,
  userId: user.id
});

// Pass to API
const response = await fetch(url, {
  headers: {
    'X-Correlation-ID': correlationId
  }
});

// Log response
logger.info('TTS response received', {
  correlationId,
  status: response.status
});
```

### Log Levels

| Level | Use Case | Example |
|-------|----------|---------|
| **DEBUG** | Detailed diagnostic info | Request payloads, internal state |
| **INFO** | General information | Request initiated, completed |
| **WARN** | Warning conditions | Rate limit approaching, deprecated API |
| **ERROR** | Error conditions | Failed requests, exceptions |
| **FATAL** | Critical failures | Service unavailable, system crash |

### Sensitive Data Sanitization

❌ **DON'T LOG:**
- API keys
- Access tokens
- Personal identifiable information (PII)
- Passwords
- Credit card numbers

```javascript
// Sanitize before logging
function sanitize(obj) {
  const sanitized = { ...obj };
  const sensitiveFields = ['apiKey', 'password', 'token', 'ssn'];
  
  for (const field of sensitiveFields) {
    if (sanitized[field]) {
      sanitized[field] = '***REDACTED***';
    }
  }
  
  return sanitized;
}

logger.info('Request', sanitize(requestData));
```

---

## 🚨 Error Handling

### Error Classification

#### Error Types

```typescript
enum ErrorType {
  AUTHENTICATION = 'authentication',
  RATE_LIMIT = 'rate_limit',
  VALIDATION = 'validation',
  NETWORK = 'network',
  SERVER = 'server',
  UNKNOWN = 'unknown'
}
```

#### Custom Error Classes

```javascript
class CartesiaError extends Error {
  constructor(message, type, statusCode, details = {}) {
    super(message);
    this.name = 'CartesiaError';
    this.type = type;
    this.statusCode = statusCode;
    this.details = details;
    this.timestamp = new Date().toISOString();
  }
}

// Usage
throw new CartesiaError(
  'Rate limit exceeded',
  ErrorType.RATE_LIMIT,
  429,
  { limit: 100, used: 100 }
);
```

### Retry Logic

#### Exponential Backoff

```javascript
async function retryWithExponentialBackoff(
  fn,
  maxRetries = 3,
  initialDelay = 1000
) {
  let lastError;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      
      // Don't retry on client errors (4xx except 429)
      if (error.statusCode >= 400 && 
          error.statusCode < 500 && 
          error.statusCode !== 429) {
        throw error;
      }
      
      // Calculate delay with jitter
      const delay = initialDelay * Math.pow(2, attempt);
      const jitter = Math.random() * 1000;
      const totalDelay = delay + jitter;
      
      logger.warn(`Retry attempt ${attempt + 1}/${maxRetries} after ${totalDelay}ms`);
      
      await sleep(totalDelay);
    }
  }
  
  throw lastError;
}

// Usage
const audio = await retryWithExponentialBackoff(async () => {
  return await cartesia.tts.bytes({...});
}, 3);
```

#### Circuit Breaker

```javascript
class CircuitBreaker {
  constructor(threshold = 5, timeout = 60000) {
    this.failureCount = 0;
    this.threshold = threshold;
    this.timeout = timeout;
    this.state = 'CLOSED'; // CLOSED, OPEN, HALF_OPEN
    this.nextAttempt = Date.now();
  }
  
  async execute(fn) {
    if (this.state === 'OPEN') {
      if (Date.now() < this.nextAttempt) {
        throw new Error('Circuit breaker is OPEN');
      }
      this.state = 'HALF_OPEN';
    }
    
    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }
  
  onSuccess() {
    this.failureCount = 0;
    this.state = 'CLOSED';
  }
  
  onFailure() {
    this.failureCount++;
    if (this.failureCount >= this.threshold) {
      this.state = 'OPEN';
      this.nextAttempt = Date.now() + this.timeout;
    }
  }
}

// Usage
const breaker = new CircuitBreaker();
const audio = await breaker.execute(async () => {
  return await cartesia.tts.bytes({...});
});
```

### Graceful Degradation

```javascript
async function generateSpeech(text, voice) {
  try {
    // Try Sonic 2 first
    return await cartesia.tts.bytes({
      model_id: 'sonic-2',
      transcript: text,
      voice
    });
  } catch (error) {
    logger.warn('Sonic 2 failed, falling back to Sonic Turbo', { error });
    
    try {
      // Fallback to Sonic Turbo
      return await cartesia.tts.bytes({
        model_id: 'sonic-2',
        transcript: text,
        voice
      });
    } catch (fallbackError) {
      logger.error('All TTS attempts failed', { fallbackError });
      
      // Final fallback: return text or cached audio
      return { error: true, message: text };
    }
  }
}
```

### User-Friendly Error Messages

```javascript
function getUserFriendlyMessage(error) {
  const messages = {
    401: 'Authentication failed. Please check your credentials.',
    429: 'Too many requests. Please try again in a moment.',
    500: 'Service temporarily unavailable. Please try again later.',
    503: 'Service is currently down for maintenance.'
  };
  
  return messages[error.statusCode] || 
         'An unexpected error occurred. Please try again.';
}

// Usage
try {
  const audio = await cartesia.tts.bytes({...});
} catch (error) {
  const userMessage = getUserFriendlyMessage(error);
  showNotification(userMessage);
  logger.error('TTS error', error);
}
```

---

## 👁️ Observability

### Metrics Collection

#### System Metrics (Built-in)

Cartesia automatically calculates system metrics for all calls:

- `system_call_success`: Whether the call succeeded
- `system_text_to_speech_ttfb`: Time to first byte for TTS
- `system_duration`: Total call duration
- `system_tokens_used`: Tokens consumed
- `system_latency`: API latency

#### Custom Metrics

Define custom metrics using "LLM as a Judge":

```javascript
const customMetric = await cartesia.metrics.create({
  name: 'voice_quality',
  description: 'Evaluate voice quality',
  prompt: `Rate the quality of the generated voice on a scale of 1-10.
           Consider clarity, naturalness, and emotional expression.`
});
```

### Monitoring Integration

#### Prometheus

```javascript
import { register, Counter, Histogram } from 'prom-client';

// Define metrics
const ttsRequests = new Counter({
  name: 'cartesia_tts_requests_total',
  help: 'Total TTS requests',
  labelNames: ['model', 'status']
});

const ttsLatency = new Histogram({
  name: 'cartesia_tts_latency_seconds',
  help: 'TTS request latency',
  labelNames: ['model']
});

// Track metrics
async function generateSpeechWithMetrics(params) {
  const start = Date.now();
  
  try {
    const audio = await cartesia.tts.bytes(params);
    
    ttsRequests.inc({ 
      model: params.model_id, 
      status: 'success' 
    });
    
    return audio;
  } catch (error) {
    ttsRequests.inc({ 
      model: params.model_id, 
      status: 'error' 
    });
    throw error;
  } finally {
    const duration = (Date.now() - start) / 1000;
    ttsLatency.observe({ model: params.model_id }, duration);
  }
}
```

#### DataDog

```javascript
import { StatsD } from 'node-dogstatsd';

const dogstatsd = new StatsD();

async function generateSpeechWithDD(params) {
  const start = Date.now();
  
  try {
    const audio = await cartesia.tts.bytes(params);
    
    dogstatsd.increment('cartesia.tts.success', {
      model: params.model_id
    });
    
    return audio;
  } catch (error) {
    dogstatsd.increment('cartesia.tts.error', {
      model: params.model_id,
      error_type: error.type
    });
    throw error;
  } finally {
    dogstatsd.timing('cartesia.tts.latency', Date.now() - start, {
      model: params.model_id
    });
  }
}
```

### Distributed Tracing

#### OpenTelemetry

```javascript
import { trace } from '@opentelemetry/api';

const tracer = trace.getTracer('cartesia-client');

async function generateSpeechWithTracing(params) {
  const span = tracer.startSpan('cartesia.tts.bytes', {
    attributes: {
      'tts.model': params.model_id,
      'tts.text_length': params.transcript.length
    }
  });
  
  try {
    const audio = await cartesia.tts.bytes(params);
    span.setStatus({ code: SpanStatusCode.OK });
    return audio;
  } catch (error) {
    span.setStatus({ 
      code: SpanStatusCode.ERROR, 
      message: error.message 
    });
    span.recordException(error);
    throw error;
  } finally {
    span.end();
  }
}
```

---

## 🎯 Best Practices

### Architecture Best Practices

#### 1. **Fail Fast**
Detect and handle errors as early as possible.

```javascript
function validateParams(params) {
  if (!params.transcript) {
    throw new Error('Transcript is required');
  }
  if (params.transcript.length > 10000) {
    throw new Error('Transcript too long (max 10000 characters)');
  }
}
```

#### 2. **Modular Design**
Separate concerns into distinct modules.

```javascript
// tts-service.js
export class TTSService {
  constructor(cartesia) {
    this.cartesia = cartesia;
  }
  
  async generateSpeech(text, voice) {
    // TTS logic
  }
}

// voice-service.js
export class VoiceService {
  constructor(cartesia) {
    this.cartesia = cartesia;
  }
  
  async listVoices() {
    // Voice management logic
  }
}
```

#### 3. **Dependency Injection**
Inject dependencies for testability.

```javascript
class Application {
  constructor(cartesia, logger, cache) {
    this.cartesia = cartesia;
    this.logger = logger;
    this.cache = cache;
  }
}

// Easy to test with mocks
const app = new Application(
  mockCartesia,
  mockLogger,
  mockCache
);
```

### Performance Best Practices

#### 1. **Caching**

```javascript
import NodeCache from 'node-cache';

const voiceCache = new NodeCache({ stdTTL: 3600 });

async function getVoices() {
  const cached = voiceCache.get('voices');
  if (cached) return cached;
  
  const voices = await cartesia.voices.list();
  voiceCache.set('voices', voices);
  return voices;
}
```

#### 2. **Request Batching**

```javascript
class BatchProcessor {
  constructor(cartesia, batchSize = 10, delay = 100) {
    this.cartesia = cartesia;
    this.batchSize = batchSize;
    this.delay = delay;
    this.queue = [];
  }
  
  async add(request) {
    return new Promise((resolve, reject) => {
      this.queue.push({ request, resolve, reject });
      
      if (this.queue.length >= this.batchSize) {
        this.processBatch();
      } else {
        this.scheduleProcess();
      }
    });
  }
  
  scheduleProcess() {
    if (this.timer) return;
    this.timer = setTimeout(() => {
      this.processBatch();
    }, this.delay);
  }
  
  async processBatch() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    
    const batch = this.queue.splice(0, this.batchSize);
    
    // Process batch in parallel
    const results = await Promise.allSettled(
      batch.map(item => this.cartesia.tts.bytes(item.request))
    );
    
    // Resolve/reject individual promises
    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        batch[index].resolve(result.value);
      } else {
        batch[index].reject(result.reason);
      }
    });
  }
}
```

#### 3. **Connection Pooling**

```javascript
import http from 'http';

const agent = new http.Agent({
  keepAlive: true,
  maxSockets: 10,
  maxFreeSockets: 5,
  timeout: 60000
});

const cartesia = new Cartesia({
  apiKey: API_KEY,
  httpAgent: agent
});
```

### Security Best Practices

#### 1. **API Key Rotation**

```javascript
class APIKeyManager {
  constructor() {
    this.keys = [
      process.env.CARTESIA_KEY_PRIMARY,
      process.env.CARTESIA_KEY_SECONDARY
    ];
    this.currentIndex = 0;
  }
  
  getCurrentKey() {
    return this.keys[this.currentIndex];
  }
  
  rotate() {
    this.currentIndex = (this.currentIndex + 1) % this.keys.length;
  }
}
```

#### 2. **Rate Limiting**

```javascript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per minute
  message: 'Too many requests from this IP'
});

app.use('/api/tts', limiter);
```

#### 3. **Input Validation**

```javascript
import { z } from 'zod';

const TTSRequestSchema = z.object({
  transcript: z.string().min(1).max(10000),
  voice_id: z.string().uuid(),
  model_id: z.enum(['sonic-2', 'sonic-2'])
});

function validateRequest(data) {
  return TTSRequestSchema.parse(data);
}
```

### Development Best Practices

#### 1. **Documentation**

```javascript
/**
 * Generates speech from text using Cartesia TTS
 * 
 * @param {string} text - The text to convert to speech
 * @param {string} voiceId - The ID of the voice to use
 * @param {Object} options - Additional options
 * @param {string} options.model - Model to use (default: 'sonic-2')
 * @returns {Promise<Buffer>} Audio buffer
 * @throws {CartesiaError} If TTS generation fails
 * 
 * @example
 * const audio = await generateSpeech('Hello', 'voice_123', {
 *   model: 'sonic-2'
 * });
 */
async function generateSpeech(text, voiceId, options = {}) {
  // Implementation
}
```

#### 2. **CI/CD Integration**

```yaml
# .github/workflows/test.yml
name: Test

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: npm ci
      - run: npm test
        env:
          CARTESIA_API_KEY: ${{ secrets.CARTESIA_API_KEY }}
```

#### 3. **Environment Configuration**

```javascript
// config.js
import dotenv from 'dotenv';

dotenv.config();

export const config = {
  cartesia: {
    apiKey: process.env.CARTESIA_API_KEY,
    version: process.env.CARTESIA_VERSION || '2025-04-16',
    timeout: parseInt(process.env.CARTESIA_TIMEOUT || '30000')
  },
  environment: process.env.NODE_ENV || 'development'
};

// Validate required config
if (!config.cartesia.apiKey) {
  throw new Error('CARTESIA_API_KEY is required');
}
```

---

## 💻 Code Examples

### Complete TTS Implementation

```typescript
// tts-client.ts
import Cartesia from '@cartesia/cartesia-js';
import { EventEmitter } from 'events';

interface TTSOptions {
  model?: 'sonic-2' | 'sonic-2';
  voice?: string;
  speed?: number;
  sampleRate?: number;
}

export class TTSClient extends EventEmitter {
  private cartesia: Cartesia;
  private defaultVoice: string;
  
  constructor(apiKey: string, defaultVoice: string) {
    super();
    this.cartesia = new Cartesia({ apiKey });
    this.defaultVoice = defaultVoice;
  }
  
  async generateSpeech(
    text: string, 
    options: TTSOptions = {}
  ): Promise<Buffer> {
    const {
      model = 'sonic-2',
      voice = this.defaultVoice,
      speed = 1.0,
      sampleRate = 44100
    } = options;
    
    this.emit('start', { text, model, voice });
    
    try {
      const audio = await this.cartesia.tts.bytes({
        model_id: model,
        transcript: text,
        voice: { mode: 'id', id: voice },
        speed,
        output_format: {
          container: 'raw',
          encoding: 'pcm_f32le',
          sample_rate: sampleRate
        }
      });
      
      this.emit('complete', { text, audio });
      return audio;
      
    } catch (error) {
      this.emit('error', error);
      throw error;
    }
  }
  
  async *streamSpeech(
    text: string,
    options: TTSOptions = {}
  ): AsyncGenerator<Buffer> {
    const {
      model = 'sonic-2',
      voice = this.defaultVoice
    } = options;
    
    const stream = await this.cartesia.tts.stream({
      model_id: model,
      transcript: text,
      voice: { mode: 'id', id: voice }
    });
    
    for await (const chunk of stream) {
      this.emit('chunk', chunk);
      yield chunk;
    }
    
    this.emit('complete', { text });
  }
}

// Usage
const tts = new TTSClient(process.env.CARTESIA_API_KEY!, 'voice_id');

tts.on('start', (data) => console.log('Started:', data));
tts.on('chunk', (chunk) => console.log('Chunk:', chunk.length));
tts.on('complete', () => console.log('Complete'));
tts.on('error', (error) => console.error('Error:', error));

// Generate speech
const audio = await tts.generateSpeech('Hello, world!', {
  model: 'sonic-2',
  speed: 1.2
});

// Stream speech
for await (const chunk of tts.streamSpeech('Streaming audio!')) {
  playAudioChunk(chunk);
}
```

### Voice Cloning Example

```javascript
// voice-cloner.js
export class VoiceCloner {
  constructor(cartesia) {
    this.cartesia = cartesia;
  }
  
  async cloneVoice(audioFile, name, description) {
    // Read audio file
    const audioBuffer = await fs.readFile(audioFile);
    
    // Clone voice
    const voice = await this.cartesia.voices.clone({
      audio: audioBuffer,
      name: name,
      description: description
    });
    
    return voice;
  }
  
  async testClonedVoice(voiceId, testText) {
    const audio = await this.cartesia.tts.bytes({
      model_id: 'sonic-2',
      transcript: testText,
      voice: { mode: 'id', id: voiceId }
    });
    
    return audio;
  }
}

// Usage
const cloner = new VoiceCloner(cartesia);

const voice = await cloner.cloneVoice(
  './my-voice-sample.wav',
  'My Custom Voice',
  'Cloned from personal recording'
);

const testAudio = await cloner.testClonedVoice(
  voice.id,
  'Testing my cloned voice!'
);
```

### WebSocket Streaming Implementation

```javascript
// websocket-tts.js
export class WebSocketTTS {
  constructor(cartesia) {
    this.cartesia = cartesia;
    this.ws = null;
    this.audioQueue = [];
  }
  
  async connect(voiceId) {
    this.ws = await this.cartesia.tts.websocket({
      model_id: 'sonic-2',
      voice: { mode: 'id', id: voiceId },
      output_format: {
        container: 'raw',
        encoding: 'pcm_f32le',
        sample_rate: 44100
      }
    });
    
    this.ws.on('message', (data) => {
      if (data.type === 'audio') {
        this.audioQueue.push(data.audio);
      } else if (data.type === 'done') {
        this.onComplete();
      }
    });
    
    this.ws.on('error', (error) => {
      this.onError(error);
    });
  }
  
  sendText(text) {
    if (!this.ws) throw new Error('Not connected');
    
    this.ws.send({
      type: 'text',
      text: text
    });
  }
  
  getNextChunk() {
    return this.audioQueue.shift();
  }
  
  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
  
  onComplete() {
    console.log('Speech synthesis complete');
  }
  
  onError(error) {
    console.error('WebSocket error:', error);
  }
}

// Usage
const wsTTS = new WebSocketTTS(cartesia);
await wsTTS.connect('voice_id');

// Send text to synthesize
wsTTS.sendText('Hello from WebSocket!');

// Process audio chunks
setInterval(() => {
  const chunk = wsTTS.getNextChunk();
  if (chunk) {
    playAudio(chunk);
  }
}, 100);
```

### Interruption Handling

```javascript
// interruption-handler.js
export class InterruptionHandler {
  constructor(agent) {
    this.agent = agent;
    this.currentTask = null;
  }
  
  setupInterruptions() {
    this.agent.on('user_started_speaking', async () => {
      await this.handleInterruption();
    });
    
    this.agent.on('user_stopped_speaking', async () => {
      await this.resumeOrRestart();
    });
  }
  
  async handleInterruption() {
    if (this.currentTask) {
      // Cancel current generation
      this.currentTask.cancel();
      
      // Cleanup resources
      await this.cleanup();
      
      // Save state for potential resume
      this.savedState = this.getCurrentState();
    }
  }
  
  async resumeOrRestart() {
    // Decide whether to resume or restart
    if (this.shouldResume()) {
      await this.resume();
    } else {
      await this.restart();
    }
  }
  
  shouldResume() {
    // Logic to determine if we should resume
    return false; // For simplicity, always restart
  }
  
  async cleanup() {
    // Stop audio playback
    // Clear buffers
    // Release resources
  }
  
  getCurrentState() {
    return {
      position: this.currentPosition,
      context: this.context
    };
  }
}
```

### Cartesia Line SDK Examples

#### Complete Voice Agent Implementation

```typescript
// voice-agent.ts
import { VoiceAgent, Templates } from '@cartesia/line';
import { EventEmitter } from 'events';

interface AgentConfig {
  name: string;
  voice: string;
  personality: string;
  capabilities: string[];
  telephony?: boolean;
  autoScaling?: boolean;
}

export class CompleteVoiceAgent extends EventEmitter {
  private agent: VoiceAgent;
  private config: AgentConfig;
  
  constructor(config: AgentConfig) {
    super();
    this.config = config;
    this.agent = new VoiceAgent({
      name: config.name,
      voice: { mode: 'id', id: config.voice },
      reasoning: 'background',
      personality: config.personality,
      capabilities: config.capabilities
    });
    
    this.setupEventHandlers();
  }
  
  private setupEventHandlers() {
    this.agent.on('call_started', (callData) => {
      this.emit('call_started', callData);
      console.log(`Call started: ${callData.callId}`);
    });
    
    this.agent.on('call_ended', (callData) => {
      this.emit('call_ended', callData);
      console.log(`Call ended: ${callData.callId}, Duration: ${callData.duration}s`);
    });
    
    this.agent.on('user_speaking', () => {
      this.emit('user_speaking');
      console.log('User started speaking');
    });
    
    this.agent.on('agent_speaking', () => {
      this.emit('agent_speaking');
      console.log('Agent started speaking');
    });
    
    this.agent.on('error', (error) => {
      this.emit('error', error);
      console.error('Agent error:', error);
    });
  }
  
  async deploy(): Promise<void> {
    try {
      await this.agent.deploy({
        telephony: this.config.telephony || false,
        autoScaling: this.config.autoScaling || false,
        metrics: true,
        monitoring: true
      });
      
      this.emit('deployed');
      console.log(`Agent ${this.config.name} deployed successfully`);
    } catch (error) {
      this.emit('deployment_error', error);
      throw error;
    }
  }
  
  async updateConfig(newConfig: Partial<AgentConfig>): Promise<void> {
    this.config = { ...this.config, ...newConfig };
    
    await this.agent.update({
      personality: this.config.personality,
      capabilities: this.config.capabilities
    });
    
    this.emit('config_updated', this.config);
  }
  
  async getMetrics(): Promise<any> {
    return await this.agent.getMetrics();
  }
  
  async shutdown(): Promise<void> {
    await this.agent.shutdown();
    this.emit('shutdown');
  }
}

// Usage
const agent = new CompleteVoiceAgent({
  name: 'Customer Support Agent',
  voice: 'professional_voice_id',
  personality: 'helpful, patient, and professional',
  capabilities: ['answer_questions', 'schedule_appointments', 'transfer_calls'],
  telephony: true,
  autoScaling: true
});

agent.on('call_started', (callData) => {
  console.log('New call received:', callData);
});

agent.on('call_ended', (callData) => {
  console.log('Call completed:', callData);
});

await agent.deploy();
```

#### Template-Based Agent Creation

```typescript
// template-agents.ts
import { Templates } from '@cartesia/line';

// Customer Support Agent
const supportAgent = Templates.createSupportAgent({
  companyName: 'Acme Corporation',
  businessHours: '9 AM - 5 PM EST',
  escalationEmail: 'support@acme.com',
  phoneNumber: '+1-800-SUPPORT',
  services: ['technical_support', 'billing_inquiries', 'product_info']
});

// Appointment Scheduling Agent
const schedulingAgent = Templates.createSchedulingAgent({
  calendarProvider: 'google',
  timeSlots: ['9:00 AM', '10:00 AM', '11:00 AM', '2:00 PM', '3:00 PM'],
  services: ['consultation', 'demo', 'support'],
  confirmationMethod: 'email_and_sms'
});

// Sales Agent
const salesAgent = Templates.createSalesAgent({
  products: ['Product A', 'Product B', 'Product C'],
  pricing: {
    'Product A': '$99/month',
    'Product B': '$199/month',
    'Product C': '$299/month'
  },
  discountEligibility: 'new_customers',
  followUpMethod: 'email'
});

// Deploy all agents
await Promise.all([
  supportAgent.deploy({ telephony: true }),
  schedulingAgent.deploy({ telephony: true }),
  salesAgent.deploy({ telephony: true })
]);
```

### Cartesia Edge Library Examples

#### On-Device Voice Assistant

```python
# edge-voice-assistant.py
import asyncio
from cartesia_edge import LlambaModel, EdgeConfig
from cartesia import Cartesia
import numpy as np

class EdgeVoiceAssistant:
    def __init__(self, model_size='llamba-3b'):
        self.model_size = model_size
        self.model = None
        self.cartesia = Cartesia(api_key=os.getenv('CARTESIA_API_KEY'))
        self.conversation_history = []
        
    async def initialize(self):
        """Initialize the Edge model"""
        config = EdgeConfig(
            device='cuda' if torch.cuda.is_available() else 'cpu',
            precision='fp16',
            max_length=2048,
            enable_profiling=True
        )
        
        self.model = LlambaModel.load(self.model_size, config=config)
        print(f"Loaded {self.model_size} model successfully")
        
    async def process_voice_input(self, audio_data):
        """Process voice input using Edge model"""
        try:
            # Transcribe audio using Cartesia STT
            transcript = await self.cartesia.stt.transcribe(
                audio=audio_data,
                model='ink-whisper'
            )
            
            # Generate response using Edge model
            response = await self.model.async_generate(
                prompt=self.build_prompt(transcript),
                max_length=200,
                temperature=0.7,
                top_p=0.9
            )
            
            # Update conversation history
            self.conversation_history.append({
                'user': transcript,
                'assistant': response,
                'timestamp': asyncio.get_event_loop().time()
            })
            
            # Generate speech using Cartesia TTS
            audio_response = await self.cartesia.tts.generate(
                text=response,
                voice='professional',
                model='sonic-2'
            )
            
            return {
                'transcript': transcript,
                'response': response,
                'audio': audio_response
            }
            
        except Exception as e:
            print(f"Error processing voice input: {e}")
            return None
    
    def build_prompt(self, user_input):
        """Build context-aware prompt"""
        context = "\n".join([
            f"User: {entry['user']}\nAssistant: {entry['assistant']}"
            for entry in self.conversation_history[-5:]  # Last 5 exchanges
        ])
        
        return f"""You are a helpful voice assistant. Respond naturally and concisely.

Previous conversation:
{context}

User: {user_input}
Assistant:"""
    
    async def get_performance_stats(self):
        """Get model performance statistics"""
        if self.model:
            stats = self.model.get_performance_stats()
            return {
                'avg_inference_time': stats['avg_inference_time'],
                'memory_usage': stats['peak_memory'],
                'throughput': stats['throughput'],
                'model_size': self.model_size
            }
        return None

# Usage
async def main():
    assistant = EdgeVoiceAssistant('llamba-3b')
    await assistant.initialize()
    
    # Process voice input
    result = await assistant.process_voice_input(audio_data)
    if result:
        print(f"User said: {result['transcript']}")
        print(f"Assistant replied: {result['response']}")
        # Play audio_response
    
    # Get performance stats
    stats = await assistant.get_performance_stats()
    print(f"Performance stats: {stats}")

asyncio.run(main())
```

#### Real-time Edge Processing

```python
# real-time-edge.py
import asyncio
import queue
from cartesia_edge import LlambaModel, EdgeConfig
import threading

class RealTimeEdgeProcessor:
    def __init__(self, model_size='llamba-1b'):
        self.model_size = model_size
        self.model = None
        self.input_queue = queue.Queue()
        self.output_queue = queue.Queue()
        self.processing = False
        
    async def initialize(self):
        """Initialize Edge model for real-time processing"""
        config = EdgeConfig(
            device='cpu',  # Use CPU for consistent latency
            precision='int8',  # Use quantization for speed
            max_length=512,
            batch_size=1,
            enable_kernel_fusion=True
        )
        
        self.model = LlambaModel.load(self.model_size, config=config)
        print(f"Real-time processor initialized with {self.model_size}")
        
    def start_processing(self):
        """Start real-time processing loop"""
        self.processing = True
        processing_thread = threading.Thread(target=self._processing_loop)
        processing_thread.daemon = True
        processing_thread.start()
        
    def _processing_loop(self):
        """Main processing loop"""
        while self.processing:
            try:
                # Get input from queue (non-blocking)
                input_data = self.input_queue.get(timeout=0.1)
                
                # Process with Edge model
                start_time = time.time()
                response = self.model.generate(
                    prompt=input_data,
                    max_length=100,
                    temperature=0.7
                )
                processing_time = time.time() - start_time
                
                # Put result in output queue
                self.output_queue.put({
                    'input': input_data,
                    'response': response,
                    'processing_time': processing_time,
                    'timestamp': time.time()
                })
                
            except queue.Empty:
                continue
            except Exception as e:
                print(f"Processing error: {e}")
                
    def add_input(self, text):
        """Add input for processing"""
        self.input_queue.put(text)
        
    def get_output(self):
        """Get processed output"""
        try:
            return self.output_queue.get_nowait()
        except queue.Empty:
            return None
            
    def stop_processing(self):
        """Stop processing loop"""
        self.processing = False

# Usage
processor = RealTimeEdgeProcessor('llamba-1b')
await processor.initialize()
processor.start_processing()

# Add inputs
processor.add_input("What's the weather like?")
processor.add_input("How do I reset my password?")
processor.add_input("Can you help me with my order?")

# Get outputs
while True:
    output = processor.get_output()
    if output:
        print(f"Input: {output['input']}")
        print(f"Response: {output['response']}")
        print(f"Processing time: {output['processing_time']:.3f}s")
    else:
        await asyncio.sleep(0.1)
```

### Cartesia MCP Server Examples

#### Custom MCP Client Implementation

```typescript
// mcp-client.ts
import { EventEmitter } from 'events';

interface MCPTool {
  name: string;
  description: string;
  parameters: any;
}

interface MCPResponse {
  success: boolean;
  data?: any;
  error?: string;
}

export class CustomMCPClient extends EventEmitter {
  private serverUrl: string;
  private apiKey: string;
  private connected: boolean = false;
  private tools: Map<string, MCPTool> = new Map();
  
  constructor(serverUrl: string, apiKey: string) {
    super();
    this.serverUrl = serverUrl;
    this.apiKey = apiKey;
  }
  
  async connect(): Promise<void> {
    try {
      // Connect to MCP server
      const response = await fetch(`${this.serverUrl}/mcp/connect`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`Connection failed: ${response.statusText}`);
      }
      
      this.connected = true;
      await this.loadTools();
      this.emit('connected');
      
    } catch (error) {
      this.emit('connection_error', error);
      throw error;
    }
  }
  
  private async loadTools(): Promise<void> {
    try {
      const response = await fetch(`${this.serverUrl}/mcp/tools/list`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });
      
      const tools = await response.json();
      tools.forEach((tool: MCPTool) => {
        this.tools.set(tool.name, tool);
      });
      
      this.emit('tools_loaded', Array.from(this.tools.keys()));
      
    } catch (error) {
      this.emit('tools_load_error', error);
      throw error;
    }
  }
  
  async callTool(toolName: string, parameters: any): Promise<MCPResponse> {
    if (!this.connected) {
      throw new Error('Not connected to MCP server');
    }
    
    if (!this.tools.has(toolName)) {
      throw new Error(`Tool ${toolName} not available`);
    }
    
    try {
      const startTime = Date.now();
      
      const response = await fetch(`${this.serverUrl}/mcp/tools/call`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          tool: toolName,
          parameters: parameters
        })
      });
      
      const result = await response.json();
      const duration = Date.now() - startTime;
      
      this.emit('tool_called', {
        tool: toolName,
        duration: duration,
        success: result.success
      });
      
      return result;
      
    } catch (error) {
      this.emit('tool_error', { tool: toolName, error });
      throw error;
    }
  }
  
  async generateSpeech(text: string, voice: string = 'professional'): Promise<Buffer> {
    const result = await this.callTool('cartesia.tts.generate', {
      text,
      voice,
      model: 'sonic-2'
    });
    
    if (!result.success) {
      throw new Error(result.error);
    }
    
    // Return raw PCM audio buffer (no base64 decoding needed)
    return Buffer.isBuffer(result.data.audio) 
      ? result.data.audio 
      : Buffer.from(result.data.audio);
  }
  
  async transcribeAudio(audio: Buffer): Promise<string> {
    // Send audio as raw PCM buffer (not base64 encoded)
    const result = await this.callTool('cartesia.stt.transcribe', {
      audio: audio, // Raw PCM buffer
      model: 'ink-whisper'
    });
    
    if (!result.success) {
      throw new Error(result.error);
    }
    
    return result.data.transcript;
  }
  
  async createVoiceAgent(config: any): Promise<any> {
    const result = await this.callTool('cartesia.agents.create', config);
    
    if (!result.success) {
      throw new Error(result.error);
    }
    
    return result.data;
  }
  
  async loadEdgeModel(model: string, device: string = 'cpu'): Promise<any> {
    const result = await this.callTool('cartesia.edge.load', {
      model,
      device
    });
    
    if (!result.success) {
      throw new Error(result.error);
    }
    
    return result.data;
  }
  
  async disconnect(): Promise<void> {
    this.connected = false;
    this.tools.clear();
    this.emit('disconnected');
  }
}

// Usage
const mcpClient = new CustomMCPClient(
  'ws://localhost:3000/mcp',
  process.env.CARTESIA_API_KEY!
);

mcpClient.on('connected', () => {
  console.log('Connected to MCP server');
});

mcpClient.on('tools_loaded', (tools) => {
  console.log('Available tools:', tools);
});

mcpClient.on('tool_called', (data) => {
  console.log(`Tool ${data.tool} called in ${data.duration}ms`);
});

await mcpClient.connect();

// Use Cartesia tools
const audio = await mcpClient.generateSpeech('Hello from MCP client!');
const transcript = await mcpClient.transcribeAudio(audioBuffer);
const agent = await mcpClient.createVoiceAgent({
  name: 'MCP Agent',
  voice: 'professional'
});

await mcpClient.disconnect();
```

#### Cursor IDE Integration Example

```typescript
// cursor-integration.ts
// This example shows how to integrate Cartesia MCP with Cursor IDE

import { MCPClient } from '@cartesia/mcp-server';

class CursorCartesiaIntegration {
  private mcpClient: MCPClient;
  
  constructor() {
    this.mcpClient = new MCPClient({
      serverUrl: 'ws://localhost:3000/mcp',
      apiKey: process.env.CARTESIA_API_KEY
    });
  }
  
  async initialize(): Promise<void> {
    await this.mcpClient.connect();
    console.log('Cartesia MCP connected to Cursor');
  }
  
  // Generate voice for code comments
  async generateCodeCommentVoice(comment: string): Promise<Buffer> {
    return await this.mcpClient.callTool('cartesia.tts.generate', {
      text: comment,
      voice: 'professional',
      model: 'sonic-2'
    });
  }
  
  // Transcribe voice notes for code documentation
  async transcribeVoiceNote(audio: Buffer): Promise<string> {
    // Send audio as raw PCM buffer (not base64 encoded)
    return await this.mcpClient.callTool('cartesia.stt.transcribe', {
      audio: audio, // Raw PCM buffer
      model: 'ink-whisper'
    });
  }
  
  // Create voice agent for code assistance
  async createCodeAssistant(): Promise<any> {
    return await this.mcpClient.callTool('cartesia.agents.create', {
      name: 'Code Assistant',
      voice: 'professional',
      personality: 'helpful coding assistant',
      capabilities: ['explain_code', 'suggest_improvements', 'debug_issues']
    });
  }
  
  // Use Edge model for code analysis
  async analyzeCodeWithEdge(code: string): Promise<string> {
    const model = await this.mcpClient.callTool('cartesia.edge.load', {
      model: 'llamba-3b',
      device: 'cpu'
    });
    
    return await this.mcpClient.callTool('cartesia.edge.infer', {
      modelId: model.id,
      prompt: `Analyze this code and provide suggestions:\n\n${code}`,
      maxLength: 500
    });
  }
}

// Cursor extension integration
export function activateCartesiaIntegration(context: any) {
  const integration = new CursorCartesiaIntegration();
  
  // Register commands
  context.subscriptions.push(
    vscode.commands.registerCommand('cartesia.generateVoice', async () => {
      const editor = vscode.window.activeTextEditor;
      if (editor) {
        const selectedText = editor.document.getText(editor.selection);
        const audio = await integration.generateCodeCommentVoice(selectedText);
        // Play audio or save to file
      }
    })
  );
  
  context.subscriptions.push(
    vscode.commands.registerCommand('cartesia.transcribeVoice', async () => {
      // Record voice input and transcribe
      const audio = await recordVoice();
      const transcript = await integration.transcribeVoiceNote(audio);
      // Insert transcript into editor
    })
  );
  
  context.subscriptions.push(
    vscode.commands.registerCommand('cartesia.analyzeCode', async () => {
      const editor = vscode.window.activeTextEditor;
      if (editor) {
        const code = editor.document.getText();
        const analysis = await integration.analyzeCodeWithEdge(code);
        // Show analysis in panel
      }
    })
  );
}
```

---

## ⚡ Performance Optimization

### Latency Optimization

#### 1. **Choose Right Model**

```javascript
// For ultra-low latency
const audio = await cartesia.tts.bytes({
  model_id: 'sonic-2',  // 40ms TTFB
  // ...
});

// For best quality
const audio = await cartesia.tts.bytes({
  model_id: 'sonic-2',  // 90ms TTFB
  // ...
});
```

#### 2. **Use WebSocket Streaming**

WebSocket streaming provides lower latency than REST API:

```javascript
// REST: Wait for entire audio
const audio = await cartesia.tts.bytes({...}); // Wait for complete

// WebSocket: Stream chunks as they're generated
for await (const chunk of cartesia.tts.stream({...})) {
  playChunk(chunk); // Start playing immediately
}
```

#### 3. **Prefetch & Cache**

```javascript
class PrefetchCache {
  constructor(cartesia) {
    this.cartesia = cartesia;
    this.cache = new Map();
    this.prefetchQueue = [];
  }
  
  async get(text, voice) {
    const key = `${text}:${voice}`;
    
    if (this.cache.has(key)) {
      return this.cache.get(key);
    }
    
    const audio = await this.cartesia.tts.bytes({
      transcript: text,
      voice: { mode: 'id', id: voice }
    });
    
    this.cache.set(key, audio);
    return audio;
  }
  
  prefetch(text, voice) {
    this.prefetchQueue.push({ text, voice });
    this.processPrefetchQueue();
  }
  
  async processPrefetchQueue() {
    if (this.processing) return;
    this.processing = true;
    
    while (this.prefetchQueue.length > 0) {
      const { text, voice } = this.prefetchQueue.shift();
      await this.get(text, voice);
    }
    
    this.processing = false;
  }
}
```

#### 4. **Parallel Requests**

```javascript
// Sequential (slow)
const audio1 = await cartesia.tts.bytes({...});
const audio2 = await cartesia.tts.bytes({...});

// Parallel (fast)
const [audio1, audio2] = await Promise.all([
  cartesia.tts.bytes({...}),
  cartesia.tts.bytes({...})
]);
```

### Memory Optimization

#### 1. **Stream Processing**

```javascript
// Bad: Load entire audio into memory
const audio = await cartesia.tts.bytes({...});
const allData = Buffer.concat(audio);

// Good: Process in chunks
for await (const chunk of cartesia.tts.stream({...})) {
  processChunk(chunk); // Process immediately
  // Chunk is garbage collected after processing
}
```

#### 2. **Limit Cache Size**

```javascript
import LRU from 'lru-cache';

const cache = new LRU({
  max: 100,  // Maximum 100 items
  maxSize: 100 * 1024 * 1024,  // 100MB total
  sizeCalculation: (value) => value.length
});
```

### Network Optimization

#### 1. **Connection Reuse**

```javascript
// Use HTTP keep-alive
const agent = new http.Agent({
  keepAlive: true,
  maxSockets: 10
});
```

#### 2. **Request Compression**

```javascript
import zlib from 'zlib';

// Compress request payload
const compressed = zlib.gzipSync(JSON.stringify(payload));
```

---

## 🔒 Security

### API Key Management

#### 1. **Environment Variables**

```bash
# .env
CARTESIA_API_KEY=your_api_key_here
CARTESIA_VERSION=2025-04-16
```

```javascript
// config.js
import dotenv from 'dotenv';
dotenv.config();

export const apiKey = process.env.CARTESIA_API_KEY;
```

#### 2. **Secret Management**

```javascript
// AWS Secrets Manager
import { SecretsManager } from 'aws-sdk';

const secretsManager = new SecretsManager();

async function getAPIKey() {
  const secret = await secretsManager.getSecretValue({
    SecretId: 'cartesia-api-key'
  }).promise();
  
  return JSON.parse(secret.SecretString).apiKey;
}
```

#### 3. **Vault Integration**

```javascript
// HashiCorp Vault
import vault from 'node-vault';

const vaultClient = vault({
  endpoint: 'https://vault.example.com',
  token: process.env.VAULT_TOKEN
});

async function getAPIKey() {
  const { data } = await vaultClient.read('secret/cartesia');
  return data.apiKey;
}
```

### Rate Limiting

```javascript
import Bottleneck from 'bottleneck';

const limiter = new Bottleneck({
  maxConcurrent: 10,    // Max 10 concurrent requests
  minTime: 100,         // Min 100ms between requests
  reservoir: 100,       // 100 requests
  reservoirRefreshAmount: 100,
  reservoirRefreshInterval: 60 * 1000  // Per minute
});

// Wrap API calls
const audio = await limiter.schedule(() => 
  cartesia.tts.bytes({...})
);
```

### Input Sanitization

```javascript
import DOMPurify from 'isomorphic-dompurify';

function sanitizeInput(text) {
  // Remove HTML tags
  const clean = DOMPurify.sanitize(text, { 
    ALLOWED_TAGS: [] 
  });
  
  // Limit length
  if (clean.length > 10000) {
    throw new Error('Text too long');
  }
  
  // Remove control characters
  return clean.replace(/[\x00-\x1F\x7F]/g, '');
}

// Usage
const cleanText = sanitizeInput(userInput);
const audio = await cartesia.tts.bytes({
  transcript: cleanText,
  // ...
});
```

### HTTPS Enforcement

```javascript
// Middleware to enforce HTTPS
function enforceHTTPS(req, res, next) {
  if (!req.secure && req.get('x-forwarded-proto') !== 'https') {
    return res.redirect('https://' + req.get('host') + req.url);
  }
  next();
}

app.use(enforceHTTPS);
```

### Audit Logging

```javascript
class AuditLogger {
  constructor() {
    this.logs = [];
  }
  
  log(event, user, details) {
    const entry = {
      timestamp: new Date().toISOString(),
      event,
      user,
      details,
      ip: details.ip,
      userAgent: details.userAgent
    };
    
    this.logs.push(entry);
    
    // Send to audit system
    this.sendToAuditSystem(entry);
  }
  
  async sendToAuditSystem(entry) {
    // Send to centralized audit logging system
    await fetch('https://audit.example.com/logs', {
      method: 'POST',
      body: JSON.stringify(entry)
    });
  }
}

// Usage
const auditLogger = new AuditLogger();

auditLogger.log('tts_request', user.id, {
  model: 'sonic-2',
  text_length: text.length,
  ip: req.ip,
  userAgent: req.get('user-agent')
});
```

---

## 📚 Additional Resources

### Official Documentation
- **Overview**: https://docs.cartesia.ai/get-started/overview
- **API Reference**: https://docs.cartesia.ai/api-reference
- **SDKs**: https://docs.cartesia.ai/use-an-sdk
- **Integrations**: https://docs.cartesia.ai/integrations

### Community & Support
- **Discord**: Join the Cartesia Discord server
- **Email**: support@cartesia.ai
- **Status Page**: https://status.cartesia.ai
- **Playground**: https://cartesia.ai/playground

### Related Technologies
- **WebSocket Protocol**: https://tools.ietf.org/html/rfc6455
- **HTTP/2**: https://http2.github.io/
- **gRPC**: https://grpc.io/
- **OpenTelemetry**: https://opentelemetry.io/

---

## 🎓 Key Takeaways

### ✅ Essential Best Practices

1. **Always include `Cartesia-Version` header** in API requests
2. **Use Access Tokens for client-side applications**, not API keys
3. **Implement exponential backoff** for retry logic
4. **Use WebSocket streaming** for lowest latency
5. **Cache voices** to reduce API calls
6. **Implement circuit breakers** to prevent cascade failures
7. **Log with correlation IDs** for distributed tracing
8. **Sanitize all user inputs** before sending to API
9. **Monitor metrics** (latency, error rate, usage)
10. **Test thoroughly** including error scenarios

### 🚀 Performance Tips

- Use **Sonic Turbo** for ultra-low latency (40ms TTFB)
- Implement **prefetching** for predictable text
- Use **parallel requests** when possible
- Enable **HTTP keep-alive** for connection reuse
- Stream audio chunks instead of waiting for complete audio

### 🛡️ Security Checklist

- ✅ Store API keys in environment variables or secrets manager
- ✅ Use HTTPS for all API communication
- ✅ Implement rate limiting on your endpoints
- ✅ Validate and sanitize all inputs
- ✅ Enable audit logging for compliance
- ✅ Rotate API keys regularly
- ✅ Use Access Tokens for browser/mobile apps

---

## 📝 Version History

| Version | Date | Changes |
|---------|------|---------|
| 2.3.0 | 2025-11-17 | **CRITICAL UPDATE**: Added Mandatory Research Protocol requiring comprehensive research on official Cartesia site BEFORE using this document |
| 2.2.0 | 2025-11-17 | **UPDATE**: Added comprehensive STT Integration, expanded WebSocket streaming documentation, bidirectional communication patterns |
| 2.1.0 | 2025-11-17 | **UPDATE**: Added Desktop Build System, enhanced troubleshooting with 10+ new issues, improved error handling examples |
| 2.0.0 | 2025-11-20 | **MAJOR UPDATE**: Added Cartesia Line SDK, Edge Library, MCP Server, Production Deployment, and comprehensive new features |
| 1.0.0 | 2025-04-16 | Initial comprehensive documentation |

### Version 2.3.0 Changes (November 20, 2025)

#### 🚨 **CRITICAL: Mandatory Research Protocol Added**
- **MANDATORY STEP 1**: Comprehensive research on https://docs.cartesia.ai/ must be done FIRST
- **MANDATORY STEP 2**: Then comprehensive research on this document
- **MANDATORY STEP 3**: Implementation with both sources, prioritizing official site
- Added prominent warning at top of document about this protocol
- Includes detailed checklist of what to research on official site
- Lists all key resources to check on official Cartesia documentation
- Emphasizes official site as source of truth
- Provides 5-10 minute research time guideline
- Version bumped to 2.3.0

**Why This Was Critical:**
- This documentation may become outdated as Cartesia updates their API
- Ensures developers always use latest, most accurate information
- Prevents implementation based on potentially outdated documentation
- Requires verification of current API status before implementation
- Establishes clear research methodology

### Version 2.2.0 Changes (November 20, 2025)

#### 🆕 **New Major Sections Added:**
- **Speech-to-Text (STT) Integration**: Complete STT documentation covering:
  - Basic STT usage and batch processing
  - Audio format requirements and conversion
  - STT configuration options
  - Real-time WebSocket streaming for STT
  - VAD integration patterns
  - Conversation flow management
  - Error handling and troubleshooting
  - Best practices for accuracy and performance

- **Enhanced WebSocket & Streaming**: Expanded WebSocket documentation including:
  - TTS WebSocket implementation
  - STT WebSocket implementation
  - Bidirectional communication patterns
  - Complete voice conversation system
  - Audio batching and performance optimization
  - Connection management best practices

#### 📊 **New Capabilities Documented:**
- Complete STT API integration
- Real-time audio transcription
- WebSocket streaming for both TTS and STT
- Bidirectional voice conversation systems
- Audio preprocessing and postprocessing
- Word-level timestamp handling
- Error recovery and retry logic

#### 🎯 **Key New Features:**
- **STT Integration**: Full documentation for Ink-Whisper model
- **WebSocket Streaming**: Comprehensive TTS and STT WebSocket examples
- **Bidirectional Communication**: Complete voice conversation system
- **Audio Processing**: Format conversion and optimization
- **Error Handling**: STT-specific error handling patterns
- **Best Practices**: Performance and accuracy optimization

### Version 2.1.0 Changes (November 20, 2025)

#### 🆕 **New Major Section Added:**
- **Desktop Build System**: Complete build documentation covering:
  - Prerequisites and system requirements
  - Environment setup and configuration
  - Development and production builds
  - TypeScript compilation
  - Electron build process
  - Backend build optimization
  - Dependency management
  - Build scripts reference
  - Build troubleshooting
  - CI/CD integration
  - Deployment builds
  - Build artifacts and cleanup
  - Build best practices

#### 🔄 **Enhanced Existing Sections:**
- **Troubleshooting**: Added 5 new common issues:
  - Issue 6: Cartesia WebSocket Connection Issues
  - Issue 7: Audio Format Compatibility Issues
  - Issue 8: API Rate Limiting
  - Issue 9: Voice ID Not Found
  - Issue 10: Sample Rate Mismatch

#### 📊 **New Capabilities Documented:**
- Complete build system workflow
- Environment variable management
- Build verification procedures
- CI/CD pipeline configuration
- Advanced troubleshooting scenarios
- Audio format conversion
- Rate limiting implementation
- Voice validation patterns

#### 🎯 **Key New Features:**
- **Build System**: Comprehensive build documentation for all platforms
- **WebSocket Troubleshooting**: Connection retry logic and error handling
- **Audio Format Handling**: Sample rate conversion and format compatibility
- **Rate Limiting**: API rate limit management and mitigation
- **Voice Validation**: Voice ID validation and error prevention
- **Build Best Practices**: Production-ready build procedures

### Version 2.0.0 Changes (November 20, 2025)

#### 🆕 **New Major Sections Added:**
- **Cartesia Line SDK**: Complete voice agent development framework
- **Cartesia Edge Library**: On-device AI processing with Llamba models
- **Cartesia MCP Server**: Development tool integration (Cursor, Claude Desktop)
- **Production Deployment**: Auto-scaling, telephony, monitoring, analytics

#### 🔄 **Enhanced Existing Sections:**
- **Models**: Added Llamba model family (Llamba-1B, Llamba-3B, Llamba-8B)
- **API Integration**: Added agent management and Edge model endpoints
- **SDKs**: Updated with new packages and enhanced features
- **Code Examples**: Added comprehensive examples for all new services

#### 📊 **New Capabilities Documented:**
- Voice agent creation and deployment
- On-device AI processing
- Development tool integration
- Production-ready deployment features
- Advanced telephony integration
- Real-time monitoring and analytics
- Multi-region deployment strategies
- Security and compliance features

#### 🎯 **Key New Features:**
- **Llamba Models**: State space models for on-device processing (Released Feb 24, 2025)
- **Voice Agents**: Complete framework for building conversational AI
- **MCP Integration**: Seamless integration with Cursor IDE and Claude Desktop
- **Production Features**: Auto-scaling, load balancing, disaster recovery
- **Template Library**: Ready-made voice agent templates
- **Edge Processing**: Ultra-low latency on-device AI

---

## 📄 License

This documentation is provided for reference purposes. Cartesia API usage is subject to Cartesia's Terms of Service.

---

**🎯 Ready to build with Cartesia?** Start with the [Quick Start](#getting-started) section and refer to the [Code Examples](#code-examples) for implementation guidance!

For questions or support, reach out to support@cartesia.ai or join the Discord community.

**Happy building! 🚀**

