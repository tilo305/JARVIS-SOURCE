# JARVIS Desktop Voice AI - Ollama Documentation
## The Complete Guide to Ollama for Desktop Applications: Building, Troubleshooting, Debugging, Testing, Error Handling & Best Practices

## 🚨 CRITICAL: MANDATORY RESEARCH PROTOCOL (MUST READ FIRST)

### BEFORE USING THIS DOCUMENTATION, YOU MUST:

#### 1. COMPREHENSIVE RESEARCH ON DOCS.OLLAMA.COM (MANDATORY FIRST STEP)
- **ALWAYS** start by doing comprehensive research on: **https://docs.ollama.com/**
- This is the **official Ollama documentation**
- Covers Ollama CLI, API, models, Modelfiles, and integration patterns
- Essential for understanding Ollama fundamentals before diving into this project-specific guide
- **THIS MUST BE DONE FIRST** before using any content from this document

#### 2. THEN RESEARCH THIS DOCUMENT
- After researching docs.ollama.com, read this document thoroughly
- This document is **Ollama project-specific** for the JARVIS desktop application
- Covers project-specific patterns, configurations, and implementations
- Both documents are complementary and should be used together

#### 3. RESEARCH HIERARCHY
```
1. https://docs.ollama.com/ (FIRST - Official Ollama documentation)
   ↓
2. This document (Project-specific Ollama implementation)
   ↓
3. Related service docs (Node.js, API integration, etc.)
```

#### 4. WHY THIS ORDER MATTERS
- **docs.ollama.com** teaches Ollama fundamentals (CLI, API, models, local LLM concepts)
- **This document** teaches project-specific implementation and best practices
- Understanding Ollama fundamentals first makes project implementation much easier to grasp
- Prevents confusion between general Ollama and project-specific patterns

### ⚠️ CRITICAL WARNINGS
- **DO NOT** skip researching docs.ollama.com - it's essential foundational knowledge
- **DO NOT** confuse Ollama with OpenAI or other cloud LLM services
- **ALWAYS** verify which Ollama version you're working with
- **CHECK** the project structure to confirm Ollama integration and model availability

---

## Table of Contents
1. [Desktop Overview](#desktop-overview)
2. [Desktop Installation & Building](#desktop-installation--building)
3. [Desktop Architecture & Core Concepts](#desktop-architecture--core-concepts)
4. [Desktop Model Management](#desktop-model-management)
5. [Desktop Modelfile Creation & Customization](#desktop-modelfile-creation--customization)
6. [Desktop API & Integration](#desktop-api--integration)
7. [Desktop Configuration & Environment Variables](#desktop-configuration--environment-variables)
8. [Desktop Troubleshooting & Debugging](#desktop-troubleshooting--debugging)
9. [Desktop Testing Strategies](#desktop-testing-strategies)
10. [Desktop Error Logging & Handling](#desktop-error-logging--handling)
11. [Desktop Performance Optimization](#desktop-performance-optimization)
12. [Desktop Deployment & Production](#desktop-deployment--production)
13. [Desktop Best Practices](#desktop-best-practices)
14. [Desktop Security Considerations](#desktop-security-considerations)
15. [Desktop Community & Resources](#desktop-community--resources)
16. [Desktop Advanced Capabilities](#desktop-advanced-capabilities)
    - [Desktop OpenAI API Compatibility](#desktop-openai-api-compatibility)
    - [Desktop Tool Calling & Function Calling](#desktop-tool-calling--function-calling)
    - [Desktop Structured Outputs & JSON Mode](#desktop-structured-outputs--json-mode)
    - [Desktop Vision & Multimodal Models](#desktop-vision--multimodal-models)
    - [Desktop Cloud Models](#desktop-cloud-models)
    - [Desktop Thinking & Reasoning Models](#desktop-thinking--reasoning-models)
    - [Desktop Windows GUI Application](#desktop-windows-gui-application)

---

## Desktop Overview

**What is Ollama for JARVIS Desktop?**

Ollama is a powerful platform designed to run large language models (LLMs) locally on your machine. For JARVIS Desktop Voice AI, Ollama eliminates the need for cloud-based solutions, providing:

- **Desktop Privacy & Control**: Your data stays on your desktop machine
- **No API Costs**: No per-token charges or subscription fees for desktop users
- **Desktop Offline Capability**: Run models without internet connectivity on desktop
- **Desktop Multi-Platform Support**: Works on macOS, Linux, and Windows desktop environments
- **Desktop Model Variety**: Access to models like LLaMA 3.3, Mistral, DeepSeek-R1, Phi-4, Gemma 2, and more for desktop applications

**Desktop Key Features:**
- Local LLM execution with GPU/CPU support for desktop applications
- REST API for easy desktop integration
- Docker support for containerized desktop deployments
- Model customization through Modelfiles for desktop environments
- Streaming response support for desktop applications
- Desktop integration with Electron applications
- Real-time desktop processing capabilities
- Embeddings generation
- Multi-modal capabilities (text, vision, audio)

**Official Website**: https://ollama.com

---

## 🆕 Date/Time Injection System (Nov 13, 2025)

### Feature: Dynamic Date/Time Awareness

JARVIS now automatically knows the current date and time on every request through dynamic system prompt injection.

#### How It Works

1. **Template Placeholder**
   - Located at the top of `SYSTEM/Jarvis Personality.txt`
   - Format: `CURRENT DATE/TIME: {{ $now }}`

2. **Automatic Injection**
   - Happens before EVERY request to Ollama
   - `getCurrentDateTime()` generates human-readable timestamp
   - `injectDateTime()` replaces `{{ $now }}` with actual date/time
   - `updateSystemPromptDateTime()` updates conversation history

3. **Output Format Example**
   ```
   CURRENT DATE/TIME: Thursday, November 13, 2025, 02:45:30 PM EST
   ```

#### Benefits

✅ **Time-Aware Responses**
- "What time is it?" → "It's 2:45 PM, sir."
- "What day is today?" → "Today is Thursday, sir."
- "What's the date?" → "November 13th, 2025, sir."

✅ **Context-Aware Greetings**
- Matches time of day automatically
- "Good morning" vs actual time verification

✅ **Scheduling & Time-Based Tasks**
- "Remind me in 2 hours" → JARVIS knows current time
- Date-based reasoning and calculations

#### Implementation Details

**Files Modified:**
- `src/services/ollama-service.js` (lines 87-164)
- `SYSTEM/Jarvis Personality.txt` (line 1)
- `SYSTEM/sYsTeM pRoMpTs.md` (documentation)

**No configuration required** - works out-of-the-box with zero setup.

#### Performance Impact

- ⚡ **Negligible** (~0.5ms per request)
- Single regex replacement
- No external API calls
- Lightweight date formatting

#### Testing

```javascript
// Test 1: Verify system prompt contains date/time
const history = ollamaService.getConversationHistory();
const systemMsg = history[0];
console.log('Has date/time:', systemMsg.content.includes('CURRENT DATE/TIME:'));

// Test 2: Ask JARVIS the time
const response = await ollamaService.chat("What time is it?");
// Expected: "It's 2:45 PM, sir." (actual current time)
```

**Full Documentation:** `DATETIME-INJECTION-IMPLEMENTATION-COMPLETE.md`

---

## Installation & Building

### Quick Installation

#### macOS & Linux
```bash
curl -fsSL https://ollama.com/install.sh | sh
```

#### Specific Version Installation
```bash
curl -fsSL https://ollama.com/install.sh | OLLAMA_VERSION=0.5.7 sh
```

#### Windows
1. Download `OllamaSetup.exe` from https://ollama.com
2. Run the installer
3. Verify installation by opening PowerShell and running:
```powershell
ollama -h
```

#### Windows (WSL2)
```bash
wsl --install
curl -fsSL https://ollama.com/install.sh | sh
```

### Building from Source

**Prerequisites:**
- Go 1.21 or higher
- Git
- C/C++ compiler (gcc/clang)
- CUDA toolkit (for NVIDIA GPU support)
- ROCm (for AMD GPU support)

**Build Steps:**
```bash
# Clone the repository
git clone https://github.com/ollama/ollama.git
cd ollama

# Build the binary
go build

# Install
sudo make install
```

### Verification

After installation, verify Ollama is working:
```bash
# Check version
ollama --version

# Display help
ollama -h

# List installed models
ollama list
```

### Docker Installation

```bash
# Pull Ollama Docker image
docker pull ollama/ollama

# Run Ollama in Docker
docker run -d -v ollama:/root/.ollama -p 11434:11434 --name ollama ollama/ollama

# Run with GPU support (NVIDIA)
docker run -d --gpus=all -v ollama:/root/.ollama -p 11434:11434 --name ollama ollama/ollama
```

---

## Architecture & Core Concepts

### System Architecture

```
┌─────────────────────────────────────────┐
│         Client Application              │
│  (CLI, API Client, Web Interface)       │
└─────────────────┬───────────────────────┘
                  │
                  │ REST API / CLI
                  │
┌─────────────────▼───────────────────────┐
│          Ollama Server                   │
│  - Request Handler                       │
│  - Model Loader                          │
│  - Context Manager                       │
│  - Response Streamer                     │
└─────────────────┬───────────────────────┘
                  │
                  │ llama.cpp / GPU Libraries
                  │
┌─────────────────▼───────────────────────┐
│        Hardware Layer                    │
│  - CPU (AVX, AVX2)                       │
│  - NVIDIA GPU (CUDA)                     │
│  - AMD GPU (ROCm)                        │
│  - Apple Silicon (Metal)                 │
└──────────────────────────────────────────┘
```

### Core Components

1. **Server**: The main Ollama service running on port 11434 (default)
2. **Model Registry**: Local storage for downloaded models
3. **Model Loader**: Manages model loading and unloading
4. **Inference Engine**: Executes model computations (based on llama.cpp)
5. **API Layer**: REST API for external communication
6. **CLI Interface**: Command-line tool for interaction

### File Locations

**macOS:**
- Models: `~/.ollama/models`
- Logs: `~/.ollama/logs/server.log`
- Config: `~/.ollama/`

**Linux:**
- Models: `/usr/share/ollama/.ollama/models` or `~/.ollama/models`
- Logs: `journalctl -u ollama`
- Config: `~/.ollama/`

**Windows:**
- Models: `%HOMEPATH%\.ollama\models`
- Logs: `%LOCALAPPDATA%\Ollama\server.log`
- Binaries: `%LOCALAPPDATA%\Programs\Ollama`
- Temp files: `%TEMP%`

---

## Model Management

### Pulling Models

```bash
# Pull a specific model (quantized for optimal latency)
ollama pull llama3.1:8b-instruct-q8_0

# Pull with specific version/tag
ollama pull mistral:7b-instruct

# Pull the latest version
ollama pull codellama:latest
```

### Popular Models

**As of 2025, Ollama's library includes over 1,700+ models!**

| Model | Size | Use Case | Command |
|-------|------|----------|---------|
| **Text Models** ||||
| LLaMA 3.3 | 8B, 70B | General purpose, best overall | `ollama pull llama3.3` |
| LLaMA 3.1 | 8B, 70B, 405B | Tool calling support | `ollama pull llama3.1` |
| Mistral | 7B | Fast inference | `ollama pull mistral` |
| Mistral Nemo | 12B | Tool calling, multilingual | `ollama pull mistral-nemo` |
| Phi-4 | 14B | Compact, efficient | `ollama pull phi4` |
| Gemma 2 | 2B, 9B, 27B | Google's model | `ollama pull gemma2` |
| Qwen 2.5 | 0.5B-72B | Multilingual, coding | `ollama pull qwen2.5` |
| Command R | 35B | Cohere's model, RAG optimized | `ollama pull command-r` |
| **Reasoning Models** ||||
| DeepSeek-R1 | 1.5B-70B | Step-by-step reasoning | `ollama pull deepseek-r1:7b` |
| **Code Models** ||||
| CodeLlama | 7B, 13B, 34B | Code generation | `ollama pull codellama` |
| DeepSeek Coder | 1.3B-33B | Code-specific | `ollama pull deepseek-coder` |
| Qwen 3 Coder | 480B (cloud) | Cloud coding, best quality | `ollama run qwen3-coder:480b-cloud` |
| **Vision Models** ||||
| LLaVA | 7B, 13B, 34B | Image understanding | `ollama pull llava:13b` |
| Llama 3.2 Vision | 11B, 90B | Meta's vision model | `ollama pull llama3.2-vision:11b` |
| MiniCPM-V | 8B | Efficient vision | `ollama pull minicpm-v` |
| BakLLaVA | 7B | Enhanced vision | `ollama pull bakllava` |

**Browse all models at**: https://ollama.com/library

### Running Models

```bash
# Run model in interactive mode
ollama run llama3.1:8b-instruct-q8_0

# Run with a single prompt
ollama run llama3.1:8b-instruct-q8_0 "Explain quantum computing"

# Start chat session
ollama chat llama3.1:8b-instruct-q8_0
```

### Managing Models

```bash
# List all downloaded models
ollama list

# Show model information
ollama show llama3.1:8b

# Remove a model
ollama rm llama3.1:8b

# Copy a model
ollama cp llama3.1:8b my-custom-llama

# Update all models
ollama pull --all
```

### Model Selection Guidelines

**For Limited Hardware (8-16GB RAM):**
- DeepSeek-R1:1.5b
- Phi-4 (smaller variants)
- Gemma 2:2b

**For Moderate Hardware (16-32GB RAM, integrated GPU):**
- LLaMA 3.1:8b-instruct-q8_0 (quantized for optimal latency)
- Mistral:7b
- CodeLlama:7b

**For High-End Hardware (32GB+ RAM, dedicated GPU):**
- LLaMA 3.3:70b
- DeepSeek-R1:70b
- Qwen 3 Coder (cloud models)

---

## Modelfile Creation & Customization

### What is a Modelfile?

A Modelfile is Ollama's configuration file for customizing model behavior, similar to a Dockerfile. It allows you to:
- Set system prompts
- Adjust model parameters
- Combine multiple models
- Create specialized versions

### Modelfile Syntax

```modelfile
# Base model
FROM llama3:8b

# Set system prompt
SYSTEM """
You are an AI expert specialized in software engineering.
Provide detailed, structured responses with code examples.
"""

# Set parameters
PARAMETER temperature 0.7
PARAMETER top_p 0.9
PARAMETER top_k 40
PARAMETER repeat_penalty 1.1
PARAMETER num_ctx 4096

# Set adapter weights (for fine-tuned models)
ADAPTER ./path/to/adapter.bin

# Template for formatting prompts
TEMPLATE """
### System:
{{ .System }}

### User:
{{ .Prompt }}

### Assistant:
"""

# Add a message to the conversation history
MESSAGE user "You are a helpful assistant"
MESSAGE assistant "I understand. How may I assist you today?"
```

### Modelfile Parameters

| Parameter | Default | Description |
|-----------|---------|-------------|
| `temperature` | 0.8 | Controls randomness (0.0-2.0) |
| `top_p` | 0.9 | Nucleus sampling threshold |
| `top_k` | 40 | Top-k sampling limit |
| `repeat_penalty` | 1.1 | Penalize repetition |
| `num_ctx` | 2048 | Context window size |
| `num_predict` | 128 | Max tokens to generate |
| `stop` | - | Stop sequences |
| `seed` | - | Random seed for reproducibility |
| `num_gpu` | -1 | GPU layers (-1 = auto) |
| `num_thread` | - | CPU threads to use |
| `mirostat` | 0 | Mirostat sampling (0=disabled) |
| `mirostat_tau` | 5.0 | Mirostat target entropy |
| `mirostat_eta` | 0.1 | Mirostat learning rate |

### Creating Custom Models

**Example 1: Code Assistant**
```modelfile
FROM codellama:7b

SYSTEM """
You are an expert programming assistant. 
- Provide clean, well-documented code
- Explain complex concepts clearly
- Follow best practices and design patterns
- Include error handling
"""

PARAMETER temperature 0.3
PARAMETER top_p 0.95
PARAMETER num_ctx 8192
```

**Example 2: Creative Writer**
```modelfile
FROM llama3:8b

SYSTEM """
You are a creative writing assistant specializing in fiction.
Write engaging, descriptive prose with vivid imagery.
"""

PARAMETER temperature 1.2
PARAMETER top_p 0.95
PARAMETER repeat_penalty 1.2
```

**Example 3: Technical Analyst**
```modelfile
FROM mistral:7b-instruct

SYSTEM """
You are a technical analyst. Provide:
1. Data-driven insights
2. Structured analysis
3. Clear recommendations
"""

PARAMETER temperature 0.5
PARAMETER top_k 30
PARAMETER num_ctx 4096

MESSAGE user "Analyze this data"
MESSAGE assistant "I'll provide a thorough technical analysis with key metrics and insights."
```

### Building and Using Custom Models

```bash
# Create model from Modelfile
ollama create my-code-assistant -f ./Modelfile

# Run your custom model
ollama run my-code-assistant

# Test it
ollama run my-code-assistant "Write a Python function to sort a list"

# Share your model (if you have an account)
ollama push username/my-code-assistant
```

### Advanced Modelfile Techniques

**Multi-Stage Builds:**
```modelfile
# Base model with general knowledge
FROM llama3:8b AS base

# Add specialized knowledge
FROM base
SYSTEM "You are a specialized medical AI assistant."
PARAMETER temperature 0.3
```

**Using Adapters (LoRA):**
```modelfile
FROM llama3:8b
ADAPTER ./my-fine-tuned-adapter.bin
PARAMETER temperature 0.7
```

---

## API & Integration

### REST API Endpoints

Ollama exposes a REST API on `http://localhost:11434` (default).

#### 1. Generate Completion

**Endpoint:** `POST /api/generate`

**Request:**
```json
{
  "model": "llama3:8b",
  "prompt": "Why is the sky blue?",
  "stream": false,
  "options": {
    "temperature": 0.7,
    "top_p": 0.9
  }
}
```

**Response:**
```json
{
  "model": "llama3:8b",
  "created_at": "2024-10-17T12:00:00Z",
  "response": "The sky appears blue because...",
  "done": true,
  "context": [1, 2, 3, ...],
  "total_duration": 5000000000,
  "load_duration": 1000000000,
  "prompt_eval_count": 10,
  "prompt_eval_duration": 1000000000,
  "eval_count": 50,
  "eval_duration": 3000000000
}
```

**Streaming Response:**
```json
{
  "model": "llama3:8b",
  "created_at": "2024-10-17T12:00:00Z",
  "response": "The",
  "done": false
}
{
  "model": "llama3:8b",
  "created_at": "2024-10-17T12:00:00Z",
  "response": " sky",
  "done": false
}
```

#### 2. Chat Completion

**Endpoint:** `POST /api/chat`

**Request:**
```json
{
  "model": "llama3:8b",
  "messages": [
    {
      "role": "system",
      "content": "You are a helpful assistant."
    },
    {
      "role": "user",
      "content": "What is machine learning?"
    }
  ],
  "stream": false
}
```

**Response:**
```json
{
  "model": "llama3:8b",
  "created_at": "2024-10-17T12:00:00Z",
  "message": {
    "role": "assistant",
    "content": "Machine learning is a subset of artificial intelligence..."
  },
  "done": true
}
```

#### 3. Generate Embeddings

**Endpoint:** `POST /api/embeddings`

**Request:**
```json
{
  "model": "llama3:8b",
  "prompt": "The quick brown fox"
}
```

**Response:**
```json
{
  "embedding": [0.123, -0.456, 0.789, ...]
}
```

#### 4. List Models

**Endpoint:** `GET /api/tags`

**Response:**
```json
{
  "models": [
    {
      "name": "llama3:8b",
      "modified_at": "2024-10-17T12:00:00Z",
      "size": 4661211136,
      "digest": "sha256:abc123..."
    }
  ]
}
```

#### 5. Show Model Info

**Endpoint:** `POST /api/show`

**Request:**
```json
{
  "name": "llama3:8b"
}
```

#### 6. Pull Model

**Endpoint:** `POST /api/pull`

**Request:**
```json
{
  "name": "llama3:8b",
  "stream": true
}
```

#### 7. Delete Model

**Endpoint:** `DELETE /api/delete`

**Request:**
```json
{
  "name": "llama3:8b"
}
```

### Client Libraries

#### Python
```python
import requests
import json

def generate(prompt, model="llama3:8b", stream=False):
    url = "http://localhost:11434/api/generate"
    payload = {
        "model": model,
        "prompt": prompt,
        "stream": stream
    }
    
    response = requests.post(url, json=payload, stream=stream)
    
    if stream:
        for line in response.iter_lines():
            if line:
                chunk = json.loads(line)
                if chunk.get("response"):
                    print(chunk["response"], end="", flush=True)
    else:
        return response.json()["response"]

# Usage
result = generate("What is the meaning of life?")
print(result)
```

**Using Official Python Library:**
```bash
pip install ollama
```

```python
import ollama

# Generate completion
response = ollama.generate(
    model='llama3:8b',
    prompt='Why is the ocean salty?'
)
print(response['response'])

# Chat
messages = [
    {'role': 'user', 'content': 'Why is the sky blue?'}
]
response = ollama.chat(model='llama3:8b', messages=messages)
print(response['message']['content'])

# Streaming
for chunk in ollama.generate(model='llama3:8b', prompt='Tell me a story', stream=True):
    print(chunk['response'], end='', flush=True)
```

#### JavaScript/Node.js
```javascript
const fetch = require('node-fetch');

async function generate(prompt, model = 'llama3:8b') {
  const response = await fetch('http://localhost:11434/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: model,
      prompt: prompt,
      stream: false
    })
  });
  
  const data = await response.json();
  return data.response;
}

// Streaming
async function generateStream(prompt, model = 'llama3:8b') {
  const response = await fetch('http://localhost:11434/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: model,
      prompt: prompt,
      stream: true
    })
  });
  
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    
    const chunk = decoder.decode(value);
    const lines = chunk.split('\n').filter(line => line.trim());
    
    for (const line of lines) {
      const data = JSON.parse(line);
      if (data.response) {
        process.stdout.write(data.response);
      }
    }
  }
}

// Usage
generate('Explain quantum physics').then(console.log);
```

#### cURL Examples
```bash
# Generate completion
curl http://localhost:11434/api/generate -d '{
  "model": "llama3:8b",
  "prompt": "Why is the sky blue?"
}'

# Chat
curl http://localhost:11434/api/chat -d '{
  "model": "llama3:8b",
  "messages": [
    {"role": "user", "content": "Hello!"}
  ]
}'

# List models
curl http://localhost:11434/api/tags

# Pull model
curl http://localhost:11434/api/pull -d '{
  "name": "mistral:7b"
}'
```

---

## Configuration & Environment Variables

### Server Configuration

#### Starting the Server
```bash
# Start server (foreground)
ollama serve

# With debug logging
OLLAMA_DEBUG=1 ollama serve

# Custom port
OLLAMA_HOST=0.0.0.0:8080 ollama serve
```

#### Systemd Service (Linux)
```bash
# Start service
sudo systemctl start ollama

# Enable on boot
sudo systemctl enable ollama

# Check status
sudo systemctl status ollama

# Restart service
sudo systemctl restart ollama

# View logs
journalctl -u ollama --no-pager --follow
```

### Environment Variables

#### Core Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `OLLAMA_HOST` | `127.0.0.1:11434` | Server host and port |
| `OLLAMA_MODELS` | OS-specific | Models directory path |
| `OLLAMA_DEBUG` | `0` | Enable debug logging (1=on) |
| `OLLAMA_ORIGINS` | - | CORS allowed origins |
| `OLLAMA_KEEP_ALIVE` | `5m` | Model keep-alive duration |
| `OLLAMA_MAX_LOADED_MODELS` | `1` | Max models in memory |
| `OLLAMA_NUM_PARALLEL` | `1` | Parallel request handling |
| `OLLAMA_MAX_QUEUE` | `512` | Request queue size |

#### GPU Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `OLLAMA_LLM_LIBRARY` | auto | Force specific LLM library |
| `OLLAMA_NUM_GPU` | `-1` | GPU layers to offload (-1=all) |
| `CUDA_VISIBLE_DEVICES` | - | NVIDIA: Specific GPUs to use |
| `HIP_VISIBLE_DEVICES` | - | AMD: Specific GPUs to use |
| `OLLAMA_GPU_OVERHEAD` | - | Reserved GPU memory (bytes) |

**LLM Library Options:**
- `cpu` - Pure CPU mode
- `cpu_avx` - CPU with AVX support
- `cpu_avx2` - CPU with AVX2 support
- `cuda` - NVIDIA CUDA
- `cuda_v11` - CUDA 11.x
- `cuda_v12` - CUDA 12.x
- `rocm` - AMD ROCm

#### Performance Tuning

| Variable | Default | Description |
|----------|---------|-------------|
| `OLLAMA_NUM_THREADS` | auto | CPU threads for computation |
| `OLLAMA_FLASH_ATTENTION` | `0` | Enable flash attention |
| `OLLAMA_RUNNERS_DIR` | - | Custom runners directory |
| `OLLAMA_TMPDIR` | system temp | Temporary files directory |

### Configuration Examples

#### High-Performance Server
```bash
export OLLAMA_HOST="0.0.0.0:11434"
export OLLAMA_MAX_LOADED_MODELS=3
export OLLAMA_NUM_PARALLEL=4
export OLLAMA_NUM_GPU=-1
export OLLAMA_KEEP_ALIVE=30m
ollama serve
```

#### Development Environment
```bash
export OLLAMA_DEBUG=1
export OLLAMA_HOST="127.0.0.1:11434"
export OLLAMA_KEEP_ALIVE=5m
ollama serve
```

#### CPU-Only Mode
```bash
export OLLAMA_LLM_LIBRARY=cpu_avx2
export OLLAMA_NUM_THREADS=8
ollama serve
```

#### Multi-GPU Setup
```bash
export CUDA_VISIBLE_DEVICES=0,1,2
export OLLAMA_NUM_GPU=-1
ollama serve
```

### Windows Configuration

**PowerShell:**
```powershell
# Temporary (current session)
$env:OLLAMA_DEBUG="1"
$env:OLLAMA_HOST="0.0.0.0:11434"

# Permanent (system-wide)
[System.Environment]::SetEnvironmentVariable('OLLAMA_DEBUG', '1', 'Machine')
[System.Environment]::SetEnvironmentVariable('OLLAMA_HOST', '0.0.0.0:11434', 'Machine')
```

**Enable Debug Logging (Windows):**
```powershell
# Quit Ollama from system tray
$env:OLLAMA_DEBUG="1"
& "ollama app.exe"
```

---

## Troubleshooting & Debugging

### Accessing Logs

#### macOS
```bash
# View server logs
cat ~/.ollama/logs/server.log

# Follow logs in real-time
tail -f ~/.ollama/logs/server.log
```

#### Linux (systemd)
```bash
# View all logs
journalctl -u ollama --no-pager

# Follow logs
journalctl -u ollama --follow

# Last 100 lines
journalctl -u ollama -n 100

# Logs since boot
journalctl -u ollama -b

# Logs from specific time
journalctl -u ollama --since "2024-10-17 10:00:00"
```

#### Linux (non-systemd)
```bash
cat ~/.ollama/logs/server.log
```

#### Windows
```powershell
# Open logs directory
explorer %LOCALAPPDATA%\Ollama

# View in PowerShell
Get-Content $env:LOCALAPPDATA\Ollama\server.log -Tail 50 -Wait
```

#### Docker
```bash
# View logs
docker logs ollama

# Follow logs
docker logs -f ollama

# Last 100 lines
docker logs --tail 100 ollama
```

### Enabling Debug Logging

```bash
# Linux/macOS
export OLLAMA_DEBUG=1
ollama serve

# Windows PowerShell
$env:OLLAMA_DEBUG="1"
& "ollama app.exe"
```

### Common Issues & Solutions

#### Issue 1: Server Won't Start

**Symptoms:**
- "Error: could not connect to ollama server"
- "Connection refused"

**Solutions:**
```bash
# Check if server is running
ps aux | grep ollama

# Check port availability
netstat -an | grep 11434

# Manually start server
ollama serve

# Check for port conflicts
lsof -i :11434

# Kill conflicting process
kill -9 <PID>

# Restart with different port
OLLAMA_HOST=127.0.0.1:8080 ollama serve
```

#### Issue 2: GPU Not Detected

**NVIDIA GPU - Linux:**
```bash
# Check driver installation
nvidia-smi

# Load UVM driver
sudo nvidia-modprobe -u

# Verify UVM is loaded
lsmod | grep nvidia_uvm

# Reload driver if needed
sudo rmmod nvidia_uvm
sudo modprobe nvidia_uvm

# Check permissions
ls -l /dev/nvidia*
```

**NVIDIA GPU - Windows:**
```powershell
# Check driver
nvidia-smi

# Update drivers from NVIDIA website
# Restart Ollama after driver update
```

**AMD GPU - Linux:**
```bash
# Check ROCm installation
rocm-smi

# Check device access
ls -l /dev/kfd /dev/dri/*

# Add user to groups
sudo usermod -aG video $USER
sudo usermod -aG render $USER

# Re-login for changes to take effect
```

**Force CPU Mode (Temporary Workaround):**
```bash
export OLLAMA_LLM_LIBRARY=cpu_avx2
ollama serve
```

#### Issue 3: Out of Memory Errors

**Symptoms:**
- "model requires more system memory"
- "failed to allocate memory"
- System freezing or crashing

**Solutions:**
```bash
# Use smaller model
ollama pull llama3:8b  # instead of 70b

# Reduce GPU layers
export OLLAMA_NUM_GPU=20  # partial GPU offloading
ollama serve

# Switch to CPU mode
export OLLAMA_LLM_LIBRARY=cpu_avx2
ollama serve

# Limit context window
# In Modelfile:
PARAMETER num_ctx 2048  # reduce from 4096

# Close other applications
# Increase system swap space (Linux)
sudo fallocate -l 8G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

#### Issue 4: Slow Model Loading

**Symptoms:**
- Models take minutes to load
- Timeout errors

**Solutions:**
```bash
# Increase keep-alive to prevent unloading
export OLLAMA_KEEP_ALIVE=30m
ollama serve

# Reduce model size
ollama pull mistral:7b  # instead of larger models

# Check disk I/O
iostat -x 1

# Move models to faster drive (SSD)
export OLLAMA_MODELS=/path/to/faster/drive
```

#### Issue 5: Windows Slow Networking (WSL2)

**Solution:**
```powershell
# Open Network Adapter Settings
# Disable "Large Send Offload Version 2 (IPv4)"
# Disable "Large Send Offload Version 2 (IPv6)"

# Or via PowerShell:
Disable-NetAdapterLso -Name "Ethernet" -IPv4 -IPv6
```

#### Issue 6: Model Download Fails

**Symptoms:**
- "error pulling model"
- "connection timeout"
- Incomplete downloads

**Solutions:**
```bash
# Check internet connection
ping ollama.com

# Check disk space
df -h

# Retry with longer timeout
# No built-in timeout setting, but retry:
ollama pull llama3:8b

# Check proxy settings if behind corporate firewall
export HTTP_PROXY=http://proxy.company.com:8080
export HTTPS_PROXY=http://proxy.company.com:8080

# Manual download (advanced)
# Download model files manually and place in models directory
```

#### Issue 7: API Connection Errors

**Symptoms:**
- "Connection refused"
- "404 Not Found"
- CORS errors

**Solutions:**
```bash
# Verify server is running
curl http://localhost:11434/api/tags

# Check host configuration
export OLLAMA_HOST=0.0.0.0:11434
ollama serve

# Enable CORS
export OLLAMA_ORIGINS="*"  # or specific domain
ollama serve

# Check firewall
sudo ufw allow 11434
```

#### Issue 8: Performance Issues

**Symptoms:**
- Slow inference
- High latency
- Stuttering responses

**Solutions:**
```bash
# Monitor system resources
htop  # Linux/macOS
# Task Manager (Windows)

# Use smaller model
ollama pull mistral:7b

# Optimize parameters in Modelfile:
PARAMETER num_ctx 2048
PARAMETER num_gpu -1
PARAMETER num_thread 8

# Enable flash attention (if supported)
export OLLAMA_FLASH_ATTENTION=1

# Reduce concurrent requests
export OLLAMA_NUM_PARALLEL=1

# Check for thermal throttling
sensors  # Linux
# Monitor CPU/GPU temperatures
```

### Debugging Workflow

```bash
# Step 1: Check if Ollama is running
ps aux | grep ollama
systemctl status ollama  # Linux

# Step 2: Test API endpoint
curl http://localhost:11434/api/tags

# Step 3: Check logs
journalctl -u ollama --no-pager | tail -50

# Step 4: Enable debug mode
export OLLAMA_DEBUG=1
ollama serve

# Step 5: Test with simple model
ollama run llama3:8b "Hello"

# Step 6: Check hardware detection
# GPU logs will show in debug output

# Step 7: Test specific configurations
export OLLAMA_LLM_LIBRARY=cpu_avx2
ollama run llama3:8b "Test"
```

### Platform-Specific Troubleshooting

#### Linux: Systemd Service Issues

```bash
# Check service status
sudo systemctl status ollama

# View service logs
journalctl -u ollama -n 100

# Edit service file
sudo systemctl edit ollama

# Reload systemd
sudo systemctl daemon-reload

# Restart service
sudo systemctl restart ollama

# Check permissions
ls -l /usr/local/bin/ollama
```

#### Docker: Container Issues

```bash
# Check container status
docker ps -a | grep ollama

# View container logs
docker logs ollama

# Inspect container
docker inspect ollama

# Restart container
docker restart ollama

# Access container shell
docker exec -it ollama /bin/bash

# Check GPU access in container
docker exec ollama nvidia-smi  # NVIDIA
```

---

## Testing Strategies

### Unit Testing

#### Testing Model Availability
```python
import ollama

def test_model_exists():
    """Test if required model is available"""
    models = ollama.list()
    model_names = [m['name'] for m in models['models']]
    assert 'llama3:8b' in model_names, "Required model not found"

def test_generate():
    """Test basic generation"""
    response = ollama.generate(
        model='llama3:8b',
        prompt='Say "test successful"'
    )
    assert response['response'], "No response generated"
    assert len(response['response']) > 0, "Empty response"
```

#### Testing API Endpoints
```python
import requests
import pytest

BASE_URL = "http://localhost:11434/api"

def test_server_running():
    """Test if Ollama server is accessible"""
    try:
        response = requests.get(f"{BASE_URL}/tags", timeout=5)
        assert response.status_code == 200
    except requests.exceptions.ConnectionError:
        pytest.fail("Ollama server is not running")

def test_generate_endpoint():
    """Test /api/generate endpoint"""
    payload = {
        "model": "llama3:8b",
        "prompt": "Test prompt",
        "stream": False
    }
    response = requests.post(f"{BASE_URL}/generate", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert 'response' in data
    assert data['done'] == True

def test_chat_endpoint():
    """Test /api/chat endpoint"""
    payload = {
        "model": "llama3:8b",
        "messages": [
            {"role": "user", "content": "Hello"}
        ],
        "stream": False
    }
    response = requests.post(f"{BASE_URL}/chat", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert 'message' in data
    assert data['message']['role'] == 'assistant'
```

### Integration Testing

#### Testing Complete Workflow
```python
import ollama
import time

def test_full_workflow():
    """Test complete model workflow"""
    
    # Step 1: List models
    models = ollama.list()
    assert len(models['models']) > 0
    
    # Step 2: Generate response
    start_time = time.time()
    response = ollama.generate(
        model='llama3:8b',
        prompt='What is 2+2?'
    )
    duration = time.time() - start_time
    
    # Step 3: Validate response
    assert response['response']
    assert '4' in response['response']
    assert duration < 30, f"Response took too long: {duration}s"
    
    # Step 4: Test streaming
    tokens = []
    for chunk in ollama.generate(
        model='llama3:8b',
        prompt='Count from 1 to 5',
        stream=True
    ):
        if chunk['response']:
            tokens.append(chunk['response'])
    
    assert len(tokens) > 0, "No streaming tokens received"
```

#### Testing Error Handling
```python
import ollama
import pytest

def test_invalid_model():
    """Test handling of non-existent model"""
    with pytest.raises(Exception):
        ollama.generate(
            model='nonexistent-model',
            prompt='Test'
        )

def test_empty_prompt():
    """Test handling of empty prompt"""
    response = ollama.generate(
        model='llama3:8b',
        prompt=''
    )
    # Should handle gracefully
    assert isinstance(response, dict)

def test_malformed_request():
    """Test handling of malformed API request"""
    import requests
    response = requests.post(
        'http://localhost:11434/api/generate',
        json={'invalid': 'payload'}
    )
    # Should return error status
    assert response.status_code >= 400
```

### Performance Testing

#### Benchmarking Inference Speed
```python
import ollama
import time
import statistics

def benchmark_model(model, prompt, num_runs=10):
    """Benchmark model inference speed"""
    latencies = []
    
    # Warm-up run
    ollama.generate(model=model, prompt=prompt)
    
    # Benchmark runs
    for _ in range(num_runs):
        start = time.time()
        response = ollama.generate(model=model, prompt=prompt)
        latency = time.time() - start
        latencies.append(latency)
        
        print(f"Run {_+1}: {latency:.2f}s, {response['eval_count']} tokens")
    
    # Statistics
    avg_latency = statistics.mean(latencies)
    std_latency = statistics.stdev(latencies)
    min_latency = min(latencies)
    max_latency = max(latencies)
    
    print(f"\nResults for {model}:")
    print(f"Average: {avg_latency:.2f}s ± {std_latency:.2f}s")
    print(f"Min: {min_latency:.2f}s, Max: {max_latency:.2f}s")
    
    return {
        'avg': avg_latency,
        'std': std_latency,
        'min': min_latency,
        'max': max_latency
    }

# Usage
benchmark_model('llama3:8b', 'Explain quantum computing in one paragraph')
```

#### Load Testing
```python
import ollama
import concurrent.futures
import time

def stress_test(model, num_requests=100, max_workers=10):
    """Stress test Ollama server"""
    
    def make_request(i):
        start = time.time()
        try:
            response = ollama.generate(
                model=model,
                prompt=f'Test request {i}'
            )
            duration = time.time() - start
            return {'success': True, 'duration': duration}
        except Exception as e:
            duration = time.time() - start
            return {'success': False, 'duration': duration, 'error': str(e)}
    
    # Run concurrent requests
    start_time = time.time()
    with concurrent.futures.ThreadPoolExecutor(max_workers=max_workers) as executor:
        results = list(executor.map(make_request, range(num_requests)))
    total_time = time.time() - start_time
    
    # Analyze results
    successful = sum(1 for r in results if r['success'])
    failed = num_requests - successful
    avg_duration = sum(r['duration'] for r in results) / num_requests
    
    print(f"Stress Test Results:")
    print(f"Total requests: {num_requests}")
    print(f"Successful: {successful}, Failed: {failed}")
    print(f"Total time: {total_time:.2f}s")
    print(f"Requests/sec: {num_requests/total_time:.2f}")
    print(f"Avg duration: {avg_duration:.2f}s")
    
    return results

# Usage
stress_test('llama3:8b', num_requests=50, max_workers=5)
```

### Test Automation

#### pytest Configuration

**conftest.py:**
```python
import pytest
import ollama
import requests
import time

@pytest.fixture(scope="session")
def ollama_server():
    """Ensure Ollama server is running"""
    max_retries = 5
    for i in range(max_retries):
        try:
            response = requests.get('http://localhost:11434/api/tags', timeout=2)
            if response.status_code == 200:
                return True
        except:
            time.sleep(2)
    pytest.fail("Ollama server not accessible")

@pytest.fixture(scope="session")
def test_model():
    """Ensure test model is available"""
    models = ollama.list()
    model_names = [m['name'] for m in models['models']]
    if 'llama3:8b' not in model_names:
        pytest.fail("Test model llama3:8b not found")
    return 'llama3:8b'

@pytest.fixture
def sample_prompt():
    return "What is 2+2? Answer with just the number."
```

**test_ollama.py:**
```python
import pytest
import ollama

def test_basic_generation(ollama_server, test_model, sample_prompt):
    """Test basic model generation"""
    response = ollama.generate(model=test_model, prompt=sample_prompt)
    assert response['done']
    assert len(response['response']) > 0

def test_chat_conversation(ollama_server, test_model):
    """Test multi-turn chat"""
    messages = [
        {'role': 'user', 'content': 'Remember this number: 42'}
    ]
    response1 = ollama.chat(model=test_model, messages=messages)
    
    messages.append(response1['message'])
    messages.append({'role': 'user', 'content': 'What number did I tell you?'})
    
    response2 = ollama.chat(model=test_model, messages=messages)
    assert '42' in response2['message']['content']

@pytest.mark.slow
def test_long_generation(ollama_server, test_model):
    """Test long-form generation"""
    response = ollama.generate(
        model=test_model,
        prompt='Write a detailed explanation of neural networks',
        options={'num_predict': 500}
    )
    assert len(response['response']) > 100
```

**Run Tests:**
```bash
# Run all tests
pytest test_ollama.py -v

# Run specific test
pytest test_ollama.py::test_basic_generation -v

# Run with coverage
pytest test_ollama.py --cov=. --cov-report=html

# Skip slow tests
pytest test_ollama.py -v -m "not slow"
```

---

## Error Logging & Handling

### Python Error Handling

#### Basic Error Handling
```python
import ollama
import logging
import time

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('ollama_app.log'),
        logging.StreamHandler()
    ]
)

logger = logging.getLogger(__name__)

def safe_generate(model, prompt, max_retries=3):
    """Generate with error handling and retry logic"""
    
    for attempt in range(max_retries):
        try:
            logger.info(f"Generating response (attempt {attempt + 1}/{max_retries})")
            response = ollama.generate(model=model, prompt=prompt)
            logger.info(f"Generation successful: {len(response['response'])} chars")
            return response
            
        except ConnectionError as e:
            logger.error(f"Connection error: {e}")
            if attempt < max_retries - 1:
                logger.info(f"Retrying in {2 ** attempt} seconds...")
                time.sleep(2 ** attempt)  # Exponential backoff
            else:
                logger.error("Max retries reached. Giving up.")
                raise
                
        except ValueError as e:
            logger.error(f"Invalid input: {e}")
            raise  # Don't retry on input errors
            
        except TimeoutError as e:
            logger.error(f"Request timeout: {e}")
            if attempt < max_retries - 1:
                logger.info("Retrying...")
            else:
                raise
                
        except Exception as e:
            logger.error(f"Unexpected error: {type(e).__name__}: {e}")
            raise

# Usage
try:
    result = safe_generate('llama3:8b', 'Hello')
    print(result['response'])
except Exception as e:
    print(f"Failed to generate: {e}")
```

#### Advanced Error Handling
```python
import ollama
import logging
from typing import Optional, Dict, Any
from enum import Enum

class OllamaError(Exception):
    """Base exception for Ollama errors"""
    pass

class ModelNotFoundError(OllamaError):
    """Model not found"""
    pass

class ServerUnavailableError(OllamaError):
    """Ollama server not accessible"""
    pass

class GenerationError(OllamaError):
    """Error during generation"""
    pass

class OllamaClient:
    """Robust Ollama client with error handling"""
    
    def __init__(self, logger: Optional[logging.Logger] = None):
        self.logger = logger or logging.getLogger(__name__)
    
    def generate(
        self,
        model: str,
        prompt: str,
        stream: bool = False,
        options: Optional[Dict[str, Any]] = None,
        max_retries: int = 3
    ) -> Optional[Dict[str, Any]]:
        """
        Generate response with comprehensive error handling
        """
        
        for attempt in range(max_retries):
            try:
                self.logger.info(
                    f"Generating with model={model}, attempt={attempt+1}"
                )
                
                response = ollama.generate(
                    model=model,
                    prompt=prompt,
                    stream=stream,
                    options=options or {}
                )
                
                # Validate response
                if not response or not response.get('response'):
                    raise GenerationError("Empty response from model")
                
                self.logger.info("Generation successful")
                return response
                
            except ConnectionError as e:
                self.logger.error(f"Connection error: {e}")
                if attempt < max_retries - 1:
                    wait_time = 2 ** attempt
                    self.logger.info(f"Retrying in {wait_time}s...")
                    time.sleep(wait_time)
                else:
                    raise ServerUnavailableError(
                        "Could not connect to Ollama server"
                    ) from e
                    
            except KeyError as e:
                self.logger.error(f"Invalid response format: {e}")
                raise GenerationError(
                    f"Unexpected response format: {e}"
                ) from e
                
            except Exception as e:
                self.logger.error(f"Unexpected error: {type(e).__name__}: {e}")
                if "not found" in str(e).lower():
                    raise ModelNotFoundError(
                        f"Model '{model}' not found. "
                        f"Try: ollama pull {model}"
                    ) from e
                raise GenerationError(f"Generation failed: {e}") from e
        
        raise GenerationError("Max retries exceeded")
    
    def chat(
        self,
        model: str,
        messages: list,
        stream: bool = False,
        options: Optional[Dict[str, Any]] = None
    ) -> Optional[Dict[str, Any]]:
        """Chat with error handling"""
        
        try:
            self.logger.info(f"Starting chat with model={model}")
            
            if not messages:
                raise ValueError("Messages list cannot be empty")
            
            response = ollama.chat(
                model=model,
                messages=messages,
                stream=stream,
                options=options or {}
            )
            
            if not response or not response.get('message'):
                raise GenerationError("Invalid chat response")
            
            return response
            
        except Exception as e:
            self.logger.error(f"Chat error: {e}")
            raise

# Usage
logger = logging.getLogger(__name__)
client = OllamaClient(logger)

try:
    response = client.generate(
        model='llama3:8b',
        prompt='Explain quantum computing',
        options={'temperature': 0.7}
    )
    print(response['response'])
    
except ModelNotFoundError as e:
    print(f"Model error: {e}")
    # Suggest pulling model
    
except ServerUnavailableError as e:
    print(f"Server error: {e}")
    # Suggest starting Ollama
    
except GenerationError as e:
    print(f"Generation error: {e}")
    # Handle generation failure
```

### JavaScript/Node.js Error Handling

```javascript
const fetch = require('node-fetch');
const winston = require('winston');

// Configure logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

class OllamaClient {
  constructor(baseUrl = 'http://localhost:11434') {
    this.baseUrl = baseUrl;
  }

  async generate(model, prompt, options = {}) {
    const maxRetries = options.maxRetries || 3;
    let lastError;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        logger.info(`Generating response (attempt ${attempt + 1}/${maxRetries})`);

        const response = await fetch(`${this.baseUrl}/api/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: model,
            prompt: prompt,
            stream: false,
            options: options.modelOptions || {}
          }),
          timeout: options.timeout || 30000
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        
        if (!data.response) {
          throw new Error('Empty response from model');
        }

        logger.info('Generation successful');
        return data;

      } catch (error) {
        lastError = error;
        logger.error(`Attempt ${attempt + 1} failed: ${error.message}`);

        if (attempt < maxRetries - 1) {
          const waitTime = Math.pow(2, attempt) * 1000;
          logger.info(`Retrying in ${waitTime}ms...`);
          await new Promise(resolve => setTimeout(resolve, waitTime));
        }
      }
    }

    logger.error(`All ${maxRetries} attempts failed`);
    throw lastError;
  }

  async generateStream(model, prompt, onChunk, options = {}) {
    try {
      logger.info('Starting streaming generation');

      const response = await fetch(`${this.baseUrl}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: model,
          prompt: prompt,
          stream: true,
          options: options.modelOptions || {}
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
          logger.info('Streaming completed');
          break;
        }

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n').filter(line => line.trim());

        for (const line of lines) {
          try {
            const data = JSON.parse(line);
            if (data.response) {
              onChunk(data.response, data);
            }
          } catch (e) {
            logger.error(`Failed to parse chunk: ${e.message}`);
          }
        }
      }

    } catch (error) {
      logger.error(`Streaming error: ${error.message}`);
      throw error;
    }
  }
}

// Usage
const client = new OllamaClient();

async function main() {
  try {
    // Non-streaming
    const response = await client.generate(
      'llama3:8b',
      'What is the meaning of life?',
      { maxRetries: 3, timeout: 30000 }
    );
    console.log(response.response);

    // Streaming
    await client.generateStream(
      'llama3:8b',
      'Tell me a story',
      (chunk) => {
        process.stdout.write(chunk);
      }
    );

  } catch (error) {
    console.error('Error:', error.message);
    logger.error('Fatal error', { error: error.stack });
  }
}

main();
```

### Logging Best Practices

#### Structured Logging
```python
import logging
import json
from datetime import datetime

class StructuredLogger:
    """Logger with structured JSON output"""
    
    def __init__(self, name):
        self.logger = logging.getLogger(name)
        self.logger.setLevel(logging.INFO)
        
        handler = logging.StreamHandler()
        handler.setFormatter(self._json_formatter())
        self.logger.addHandler(handler)
    
    def _json_formatter(self):
        class JSONFormatter(logging.Formatter):
            def format(self, record):
                log_data = {
                    'timestamp': datetime.utcnow().isoformat(),
                    'level': record.levelname,
                    'logger': record.name,
                    'message': record.getMessage(),
                    'module': record.module,
                    'function': record.funcName,
                    'line': record.lineno
                }
                
                if record.exc_info:
                    log_data['exception'] = self.formatException(record.exc_info)
                
                return json.dumps(log_data)
        
        return JSONFormatter()
    
    def info(self, message, **kwargs):
        self.logger.info(message, extra=kwargs)
    
    def error(self, message, **kwargs):
        self.logger.error(message, extra=kwargs)
    
    def warning(self, message, **kwargs):
        self.logger.warning(message, extra=kwargs)

# Usage
logger = StructuredLogger(__name__)
logger.info('Starting generation', model='llama3:8b', prompt_length=100)
```

---

## Performance Optimization

### Hardware Optimization

#### GPU Optimization

**NVIDIA CUDA:**
```bash
# Offload all layers to GPU
export OLLAMA_NUM_GPU=-1

# Partial offloading (20 layers)
export OLLAMA_NUM_GPU=20

# Multiple GPUs
export CUDA_VISIBLE_DEVICES=0,1,2
export OLLAMA_NUM_GPU=-1

# Monitor GPU usage
nvidia-smi -l 1  # Update every second

# Check CUDA version
nvcc --version
```

**AMD ROCm:**
```bash
# Set visible devices
export HIP_VISIBLE_DEVICES=0

# Monitor GPU
rocm-smi -d 0 -l 1
```

**Apple Silicon (Metal):**
```bash
# Metal is used automatically on Apple Silicon
# No configuration needed

# Monitor GPU usage
sudo powermetrics --samplers gpu_power -i 1000
```

#### CPU Optimization

```bash
# Set thread count
export OLLAMA_NUM_THREADS=8  # Match physical cores

# Force CPU mode with best instruction set
export OLLAMA_LLM_LIBRARY=cpu_avx2

# Check CPU capabilities
lscpu | grep -E "avx|sse"

# Disable GPU (CPU only)
export OLLAMA_NUM_GPU=0
```

### Model Optimization

#### Choosing the Right Model Size

```bash
# Small models (4-8GB RAM)
ollama pull llama3:8b
ollama pull mistral:7b
ollama pull phi4:3.8b

# Medium models (16-32GB RAM)
ollama pull llama3:13b
ollama pull codellama:13b

# Large models (32GB+ RAM, good GPU)
ollama pull llama3.3:70b
ollama pull mixtral:8x7b
```

#### Parameter Tuning

**Low Latency (Fast responses):**
```modelfile
FROM llama3:8b
PARAMETER num_ctx 2048      # Smaller context
PARAMETER num_predict 128   # Limit output length
PARAMETER temperature 0.3   # More focused
PARAMETER top_p 0.9
PARAMETER num_gpu -1        # Full GPU acceleration
```

**High Quality (Better responses):**
```modelfile
FROM llama3:8b
PARAMETER num_ctx 4096      # Larger context
PARAMETER num_predict 512   # Longer output
PARAMETER temperature 0.7   # More creative
PARAMETER top_p 0.95
PARAMETER repeat_penalty 1.2
```

**Deterministic (Reproducible):**
```modelfile
FROM llama3:8b
PARAMETER temperature 0.0   # No randomness
PARAMETER top_k 1
PARAMETER seed 12345        # Fixed seed
```

### Server Optimization

#### Production Configuration

```bash
#!/bin/bash
# production_serve.sh

# Performance settings
export OLLAMA_HOST="0.0.0.0:11434"
export OLLAMA_NUM_PARALLEL=4        # Handle 4 concurrent requests
export OLLAMA_MAX_LOADED_MODELS=2   # Keep 2 models in memory
export OLLAMA_KEEP_ALIVE=30m        # Don't unload for 30 minutes
export OLLAMA_MAX_QUEUE=512         # Request queue size

# GPU settings
export OLLAMA_NUM_GPU=-1            # Use all GPU
export CUDA_VISIBLE_DEVICES=0,1     # Use GPUs 0 and 1

# Memory
export OLLAMA_GPU_OVERHEAD=2147483648  # Reserve 2GB GPU memory

# Logging
export OLLAMA_DEBUG=0               # Disable debug in production

# Start server
ollama serve
```

#### Caching Strategy

```python
from functools import lru_cache
import ollama

class CachedOllamaClient:
    """Ollama client with response caching"""
    
    def __init__(self, cache_size=128):
        self._generate_cached = lru_cache(maxsize=cache_size)(
            self._generate_impl
        )
    
    def _generate_impl(self, model, prompt):
        """Actual generation (cacheable)"""
        response = ollama.generate(model=model, prompt=prompt)
        return response['response']
    
    def generate(self, model, prompt, use_cache=True):
        """Generate with optional caching"""
        if use_cache:
            return self._generate_cached(model, prompt)
        else:
            return self._generate_impl(model, prompt)
    
    def clear_cache(self):
        """Clear response cache"""
        self._generate_cached.cache_clear()

# Usage
client = CachedOllamaClient(cache_size=100)

# First call - generates
response1 = client.generate('llama3:8b', 'What is 2+2?')

# Second call - cached (instant)
response2 = client.generate('llama3:8b', 'What is 2+2?')

# Clear cache
client.clear_cache()
```

### Network Optimization

#### Connection Pooling

```python
import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

class OptimizedOllamaClient:
    """Ollama client with connection pooling"""
    
    def __init__(self, base_url='http://localhost:11434'):
        self.base_url = base_url
        self.session = self._create_session()
    
    def _create_session(self):
        """Create session with connection pooling"""
        session = requests.Session()
        
        # Retry strategy
        retry = Retry(
            total=3,
            backoff_factor=0.3,
            status_forcelist=[500, 502, 503, 504]
        )
        
        # Connection pooling
        adapter = HTTPAdapter(
            max_retries=retry,
            pool_connections=10,
            pool_maxsize=20
        )
        
        session.mount('http://', adapter)
        session.mount('https://', adapter)
        
        return session
    
    def generate(self, model, prompt):
        """Generate using pooled connection"""
        response = self.session.post(
            f'{self.base_url}/api/generate',
            json={'model': model, 'prompt': prompt, 'stream': False},
            timeout=30
        )
        response.raise_for_status()
        return response.json()
    
    def __del__(self):
        """Close session on cleanup"""
        self.session.close()

# Usage
client = OptimizedOllamaClient()
response = client.generate('llama3:8b', 'Hello')
```

### Memory Optimization

#### Context Window Management

```python
import ollama

def smart_context_management(model, messages, max_context_tokens=4096):
    """
    Manage context window to prevent overflow
    """
    
    # Estimate tokens (rough: 4 chars = 1 token)
    def estimate_tokens(text):
        return len(text) // 4
    
    # Calculate current context size
    total_tokens = sum(estimate_tokens(m['content']) for m in messages)
    
    # If exceeding limit, trim older messages
    while total_tokens > max_context_tokens and len(messages) > 1:
        # Keep system message, remove oldest user/assistant message
        if messages[1]['role'] in ['user', 'assistant']:
            removed = messages.pop(1)
            total_tokens -= estimate_tokens(removed['content'])
    
    # Generate with optimized context
    response = ollama.chat(model=model, messages=messages)
    return response

# Usage
messages = [
    {'role': 'system', 'content': 'You are a helpful assistant.'},
    {'role': 'user', 'content': 'Tell me about AI' * 1000}  # Very long
]

response = smart_context_management('llama3:8b', messages)
```

### Benchmarking Tools

```python
import ollama
import time
import psutil
import statistics

class OllamaBenchmark:
    """Comprehensive benchmarking tool"""
    
    def __init__(self, model):
        self.model = model
        self.results = []
    
    def benchmark_generation(self, prompt, num_runs=10):
        """Benchmark generation performance"""
        
        latencies = []
        tokens_per_sec = []
        memory_usage = []
        
        # Warm-up
        ollama.generate(model=self.model, prompt=prompt)
        
        for i in range(num_runs):
            # Memory before
            mem_before = psutil.Process().memory_info().rss / 1024 / 1024
            
            # Generate
            start = time.time()
            response = ollama.generate(model=self.model, prompt=prompt)
            latency = time.time() - start
            
            # Memory after
            mem_after = psutil.Process().memory_info().rss / 1024 / 1024
            
            # Calculate metrics
            tokens_generated = response.get('eval_count', 0)
            if tokens_generated > 0 and latency > 0:
                tps = tokens_generated / latency
            else:
                tps = 0
            
            latencies.append(latency)
            tokens_per_sec.append(tps)
            memory_usage.append(mem_after - mem_before)
            
            print(f"Run {i+1}: {latency:.2f}s, {tps:.1f} tokens/s, "
                  f"{mem_after - mem_before:.1f} MB")
        
        # Statistics
        results = {
            'model': self.model,
            'prompt_length': len(prompt),
            'num_runs': num_runs,
            'latency': {
                'mean': statistics.mean(latencies),
                'stdev': statistics.stdev(latencies) if len(latencies) > 1 else 0,
                'min': min(latencies),
                'max': max(latencies)
            },
            'throughput': {
                'mean': statistics.mean(tokens_per_sec),
                'stdev': statistics.stdev(tokens_per_sec) if len(tokens_per_sec) > 1 else 0,
                'min': min(tokens_per_sec),
                'max': max(tokens_per_sec)
            },
            'memory_delta_mb': {
                'mean': statistics.mean(memory_usage),
                'max': max(memory_usage)
            }
        }
        
        self.results.append(results)
        return results
    
    def print_summary(self):
        """Print benchmark summary"""
        print("\n" + "="*60)
        print(f"BENCHMARK SUMMARY: {self.model}")
        print("="*60)
        
        for r in self.results:
            print(f"\nPrompt length: {r['prompt_length']} chars")
            print(f"Latency: {r['latency']['mean']:.2f}s ± {r['latency']['stdev']:.2f}s")
            print(f"Throughput: {r['throughput']['mean']:.1f} ± {r['throughput']['stdev']:.1f} tokens/s")
            print(f"Memory: {r['memory_delta_mb']['mean']:.1f} MB (peak: {r['memory_delta_mb']['max']:.1f} MB)")

# Usage
benchmark = OllamaBenchmark('llama3:8b')

# Short prompt
benchmark.benchmark_generation("What is AI?", num_runs=5)

# Long prompt
benchmark.benchmark_generation("Explain quantum computing " * 50, num_runs=5)

benchmark.print_summary()
```

---

## Deployment & Production

### Systemd Service (Linux)

**Create service file: `/etc/systemd/system/ollama.service`**
```ini
[Unit]
Description=Ollama Service
After=network-online.target

[Service]
Type=simple
User=ollama
Group=ollama
ExecStart=/usr/local/bin/ollama serve
Restart=always
RestartSec=3
Environment="OLLAMA_HOST=0.0.0.0:11434"
Environment="OLLAMA_NUM_PARALLEL=4"
Environment="OLLAMA_MAX_LOADED_MODELS=2"
Environment="OLLAMA_KEEP_ALIVE=30m"

[Install]
WantedBy=multi-user.target
```

**Setup:**
```bash
# Create ollama user
sudo useradd -r -s /bin/false ollama

# Set permissions
sudo chown -R ollama:ollama /usr/share/ollama

# Reload systemd
sudo systemctl daemon-reload

# Enable and start
sudo systemctl enable ollama
sudo systemctl start ollama

# Check status
sudo systemctl status ollama
```

### Docker Deployment

#### Basic Docker Compose

**docker-compose.yml:**
```yaml
version: '3.8'

services:
  ollama:
    image: ollama/ollama:latest
    container_name: ollama
    ports:
      - "11434:11434"
    volumes:
      - ollama_data:/root/.ollama
    environment:
      - OLLAMA_HOST=0.0.0.0:11434
      - OLLAMA_NUM_PARALLEL=4
      - OLLAMA_MAX_LOADED_MODELS=2
      - OLLAMA_KEEP_ALIVE=30m
    restart: unless-stopped
    # For NVIDIA GPU support
    deploy:
      resources:
        reservations:
          devices:
            - driver: nvidia
              count: all
              capabilities: [gpu]

volumes:
  ollama_data:
    driver: local
```

**Start:**
```bash
# Start service
docker-compose up -d

# View logs
docker-compose logs -f ollama

# Pull model
docker-compose exec ollama ollama pull llama3:8b

# Run model
docker-compose exec ollama ollama run llama3:8b
```

#### Production Docker Setup

**Dockerfile:**
```dockerfile
FROM ollama/ollama:latest

# Set environment variables
ENV OLLAMA_HOST=0.0.0.0:11434
ENV OLLAMA_NUM_PARALLEL=4
ENV OLLAMA_MAX_LOADED_MODELS=2
ENV OLLAMA_KEEP_ALIVE=30m

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:11434/api/tags || exit 1

# Expose port
EXPOSE 11434

# Start server
CMD ["serve"]
```

**docker-compose.prod.yml:**
```yaml
version: '3.8'

services:
  ollama:
    build: .
    container_name: ollama-prod
    ports:
      - "11434:11434"
    volumes:
      - ollama_data:/root/.ollama
      - ./models:/models:ro
    environment:
      - OLLAMA_HOST=0.0.0.0:11434
      - OLLAMA_NUM_PARALLEL=8
      - OLLAMA_MAX_LOADED_MODELS=3
      - OLLAMA_KEEP_ALIVE=1h
      - OLLAMA_DEBUG=0
    restart: always
    deploy:
      resources:
        limits:
          cpus: '8'
          memory: 32G
        reservations:
          devices:
            - driver: nvidia
              count: all
              capabilities: [gpu]
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:11434/api/tags"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s

  nginx:
    image: nginx:alpine
    container_name: ollama-nginx
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./ssl:/etc/nginx/ssl:ro
    depends_on:
      - ollama
    restart: always

volumes:
  ollama_data:
    driver: local

networks:
  default:
    driver: bridge
```

**nginx.conf (Reverse Proxy):**
```nginx
events {
    worker_connections 1024;
}

http {
    upstream ollama {
        server ollama:11434;
    }

    server {
        listen 80;
        server_name yourdomain.com;

        # Redirect to HTTPS
        return 301 https://$server_name$request_uri;
    }

    server {
        listen 443 ssl http2;
        server_name yourdomain.com;

        ssl_certificate /etc/nginx/ssl/cert.pem;
        ssl_certificate_key /etc/nginx/ssl/key.pem;

        # Security headers
        add_header X-Frame-Options "SAMEORIGIN";
        add_header X-Content-Type-Options "nosniff";
        add_header X-XSS-Protection "1; mode=block";

        # Rate limiting
        limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
        limit_req zone=api_limit burst=20 nodelay;

        location / {
            proxy_pass http://ollama;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_cache_bypass $http_upgrade;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;

            # Timeouts for long-running requests
            proxy_read_timeout 300s;
            proxy_connect_timeout 75s;

            # Basic authentication
            auth_basic "Ollama API";
            auth_basic_user_file /etc/nginx/.htpasswd;
        }
    }
}
```

### Kubernetes Deployment

**ollama-deployment.yaml:**
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ollama
  labels:
    app: ollama
spec:
  replicas: 1
  selector:
    matchLabels:
      app: ollama
  template:
    metadata:
      labels:
        app: ollama
    spec:
      containers:
      - name: ollama
        image: ollama/ollama:latest
        ports:
        - containerPort: 11434
        env:
        - name: OLLAMA_HOST
          value: "0.0.0.0:11434"
        - name: OLLAMA_NUM_PARALLEL
          value: "4"
        - name: OLLAMA_MAX_LOADED_MODELS
          value: "2"
        volumeMounts:
        - name: ollama-data
          mountPath: /root/.ollama
        resources:
          requests:
            memory: "8Gi"
            cpu: "2"
            nvidia.com/gpu: "1"
          limits:
            memory: "16Gi"
            cpu: "4"
            nvidia.com/gpu: "1"
        livenessProbe:
          httpGet:
            path: /api/tags
            port: 11434
          initialDelaySeconds: 30
          periodSeconds: 30
        readinessProbe:
          httpGet:
            path: /api/tags
            port: 11434
          initialDelaySeconds: 15
          periodSeconds: 10
      volumes:
      - name: ollama-data
        persistentVolumeClaim:
          claimName: ollama-pvc
---
apiVersion: v1
kind: Service
metadata:
  name: ollama-service
spec:
  selector:
    app: ollama
  ports:
  - protocol: TCP
    port: 11434
    targetPort: 11434
  type: LoadBalancer
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: ollama-pvc
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 100Gi
```

**Deploy:**
```bash
# Apply configuration
kubectl apply -f ollama-deployment.yaml

# Check status
kubectl get pods -l app=ollama
kubectl get svc ollama-service

# View logs
kubectl logs -f deployment/ollama

# Execute commands
kubectl exec -it deployment/ollama -- ollama list
```

### Load Balancing

**HAProxy Configuration:**
```conf
global
    log stdout format raw local0
    maxconn 4096

defaults
    mode http
    log global
    option httplog
    timeout connect 5000ms
    timeout client 50000ms
    timeout server 300000ms

frontend ollama_frontend
    bind *:80
    default_backend ollama_backend

backend ollama_backend
    balance roundrobin
    option httpchk GET /api/tags
    server ollama1 10.0.1.10:11434 check
    server ollama2 10.0.1.11:11434 check
    server ollama3 10.0.1.12:11434 check
```

---

## Best Practices

### Development Best Practices

1. **Start Small, Scale Up**
   - Begin with small models (7B) during development
   - Test with larger models only when necessary
   - Use cloud models for occasional large model needs

2. **Version Control Your Modelfiles**
   ```bash
   git add Modelfile
   git commit -m "Update system prompt for code assistant"
   ```

3. **Environment Separation**
   ```bash
   # Development
   export OLLAMA_HOST=127.0.0.1:11434
   export OLLAMA_DEBUG=1
   
   # Production
   export OLLAMA_HOST=0.0.0.0:11434
   export OLLAMA_DEBUG=0
   export OLLAMA_NUM_PARALLEL=8
   ```

4. **Error Handling**
   - Always implement retry logic
   - Handle model not found errors
   - Validate responses before using them
   - Log all errors with context

5. **Testing**
   - Write unit tests for your integration
   - Test with different model sizes
   - Benchmark performance regularly
   - Test error scenarios

### Production Best Practices

1. **Resource Management**
   ```bash
   # Set appropriate limits
   export OLLAMA_MAX_LOADED_MODELS=2
   export OLLAMA_KEEP_ALIVE=30m
   export OLLAMA_NUM_PARALLEL=4
   ```

2. **Monitoring**
   - Monitor GPU/CPU usage
   - Track response latencies
   - Log request/response metrics
   - Set up alerts for failures

3. **Security**
   - Use reverse proxy with authentication
   - Enable HTTPS
   - Restrict CORS origins
   - Don't expose Ollama directly to internet
   - Regularly update Ollama and models

4. **Backup Strategy**
   ```bash
   # Backup models directory
   tar -czf ollama-models-backup.tar.gz ~/.ollama/models
   
   # Backup Modelfiles
   git commit -am "Backup Modelfiles"
   ```

5. **Documentation**
   - Document your Modelfile configurations
   - Maintain API integration documentation
   - Document deployment procedures
   - Keep troubleshooting runbooks

### Code Quality

1. **Type Hints (Python)**
   ```python
   from typing import Dict, List, Optional
   import ollama

   def generate_response(
       model: str,
       prompt: str,
       options: Optional[Dict[str, any]] = None
   ) -> str:
       """Generate response with proper typing"""
       response = ollama.generate(
           model=model,
           prompt=prompt,
           options=options or {}
       )
       return response['response']
   ```

2. **Input Validation**
   ```python
   def validate_model_name(model: str) -> bool:
       """Validate model name format"""
       import re
       pattern = r'^[a-z0-9-_]+:[a-z0-9-_\.]+$'
       return bool(re.match(pattern, model))

   def safe_generate(model: str, prompt: str):
       if not validate_model_name(model):
           raise ValueError(f"Invalid model name: {model}")
       
       if not prompt or len(prompt) < 1:
           raise ValueError("Prompt cannot be empty")
       
       return ollama.generate(model=model, prompt=prompt)
   ```

3. **Configuration Management**
   ```python
   # config.py
   from dataclasses import dataclass
   from typing import Optional

   @dataclass
   class OllamaConfig:
       host: str = "http://localhost:11434"
       default_model: str = "llama3:8b"
       timeout: int = 30
       max_retries: int = 3
       temperature: float = 0.7
       
       @classmethod
       def from_env(cls):
           import os
           return cls(
               host=os.getenv('OLLAMA_HOST', cls.host),
               default_model=os.getenv('OLLAMA_DEFAULT_MODEL', cls.default_model),
               timeout=int(os.getenv('OLLAMA_TIMEOUT', cls.timeout))
           )

   # Usage
   config = OllamaConfig.from_env()
   ```

### Prompt Engineering

1. **Clear Instructions**
   ```python
   # Bad
   prompt = "code python sort"
   
   # Good
   prompt = """
   Write a Python function that sorts a list of integers in ascending order.
   Include:
   - Function signature
   - Docstring
   - Example usage
   - Error handling
   """
   ```

2. **Structured Output**
   ```python
   prompt = """
   Analyze the following code and provide feedback in this format:
   
   ## Issues
   - List any problems found
   
   ## Suggestions
   - List improvement suggestions
   
   ## Refactored Code
   ```python
   # Provide improved version
   ```
   """
   ```

3. **Few-Shot Learning**
   ```python
   prompt = """
   Convert the following descriptions to SQL queries:
   
   Example 1:
   Description: Find all users older than 25
   SQL: SELECT * FROM users WHERE age > 25;
   
   Example 2:
   Description: Count orders by status
   SQL: SELECT status, COUNT(*) FROM orders GROUP BY status;
   
   Now convert this:
   Description: Get top 10 products by sales
   SQL:
   """
   ```

---

## Security Considerations

### Network Security

1. **Don't Expose Ollama Directly**
   ```bash
   # Bad - accessible from anywhere
   export OLLAMA_HOST=0.0.0.0:11434
   
   # Good - localhost only
   export OLLAMA_HOST=127.0.0.1:11434
   ```

2. **Use Reverse Proxy**
   - Add authentication
   - Enable HTTPS/TLS
   - Implement rate limiting
   - Log access

3. **Firewall Rules**
   ```bash
   # Allow only from specific IPs
   sudo ufw allow from 10.0.1.0/24 to any port 11434
   
   # Deny all other access
   sudo ufw deny 11434
   ```

### Authentication

**Basic Auth with Nginx:**
```nginx
location / {
    auth_basic "Ollama API";
    auth_basic_user_file /etc/nginx/.htpasswd;
    proxy_pass http://localhost:11434;
}
```

**Create password file:**
```bash
sudo apt install apache2-utils
sudo htpasswd -c /etc/nginx/.htpasswd admin
```

**API Key Authentication (Python middleware):**
```python
from flask import Flask, request, jsonify
import requests
import os

app = Flask(__name__)

VALID_API_KEYS = set(os.getenv('API_KEYS', '').split(','))
OLLAMA_URL = 'http://localhost:11434'

def require_api_key(f):
    def decorated(*args, **kwargs):
        api_key = request.headers.get('X-API-Key')
        if not api_key or api_key not in VALID_API_KEYS:
            return jsonify({'error': 'Invalid API key'}), 401
        return f(*args, **kwargs)
    return decorated

@app.route('/api/generate', methods=['POST'])
@require_api_key
def generate():
    response = requests.post(
        f'{OLLAMA_URL}/api/generate',
        json=request.json
    )
    return response.json()

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8080)
```

### Model Security

1. **Verify Model Sources**
   - Only use models from official Ollama registry
   - Verify checksums when downloading
   - Be cautious with custom/community models

2. **Model Isolation**
   ```bash
   # Run in container
   docker run --rm -v ollama:/root/.ollama ollama/ollama
   
   # Limit resources
   docker run --rm --memory=8g --cpus=2 ollama/ollama
   ```

3. **Regular Updates**
   ```bash
   # Update Ollama
   curl -fsSL https://ollama.com/install.sh | sh
   
   # Update models
   ollama pull llama3:8b
   ```

### Input Validation

**Prevent Injection:**
```python
import re

def sanitize_prompt(prompt: str) -> str:
    """Sanitize user input"""
    # Remove potential injection attempts
    prompt = re.sub(r'[<>{}]', '', prompt)
    # Limit length
    max_length = 10000
    prompt = prompt[:max_length]
    return prompt

def safe_generate(model: str, user_prompt: str):
    # Sanitize input
    clean_prompt = sanitize_prompt(user_prompt)
    
    # Add system constraints
    full_prompt = f"""
    You are a helpful assistant. Follow these rules:
    1. Do not execute commands
    2. Do not access files
    3. Provide only informational responses
    
    User query: {clean_prompt}
    """
    
    return ollama.generate(model=model, prompt=full_prompt)
```

### Rate Limiting

**Python Rate Limiter:**
```python
from functools import wraps
import time
from collections import defaultdict

class RateLimiter:
    def __init__(self, max_requests=10, window=60):
        self.max_requests = max_requests
        self.window = window
        self.requests = defaultdict(list)
    
    def __call__(self, f):
        @wraps(f)
        def decorated(*args, **kwargs):
            # Get client identifier
            client_id = request.remote_addr  # or use API key
            
            now = time.time()
            # Remove old requests outside window
            self.requests[client_id] = [
                req_time for req_time in self.requests[client_id]
                if now - req_time < self.window
            ]
            
            # Check rate limit
            if len(self.requests[client_id]) >= self.max_requests:
                return jsonify({
                    'error': 'Rate limit exceeded'
                }), 429
            
            # Record request
            self.requests[client_id].append(now)
            
            return f(*args, **kwargs)
        return decorated

# Usage
rate_limiter = RateLimiter(max_requests=10, window=60)

@app.route('/api/generate', methods=['POST'])
@rate_limiter
def generate():
    # ... implementation
```

### Data Privacy

1. **Don't Log Sensitive Data**
   ```python
   # Bad
   logger.info(f"User prompt: {user_prompt}")
   
   # Good
   logger.info(f"Received prompt of length {len(user_prompt)}")
   ```

2. **Local Processing**
   - All data stays on your machine
   - No telemetry by default
   - No cloud dependencies

3. **Secure Storage**
   ```bash
   # Encrypt model directory
   sudo cryptsetup luksFormat /dev/sdb1
   sudo cryptsetup open /dev/sdb1 ollama_encrypted
   sudo mkfs.ext4 /dev/mapper/ollama_encrypted
   sudo mount /dev/mapper/ollama_encrypted /mnt/ollama
   ```

---

## Community & Resources

### Official Resources

- **Website**: https://ollama.com
- **GitHub**: https://github.com/ollama/ollama
- **Documentation**: https://docs.ollama.com
- **Blog**: https://ollama.com/blog
- **Model Library**: https://ollama.com/library

### Community Channels

- **Discord**: https://discord.gg/ollama
- **Twitter**: @ollama_ai
- **Reddit**: r/ollama (unofficial)
- **Stack Overflow**: Tag `ollama`

### Client Libraries

- **Python**: `pip install ollama` - https://github.com/ollama/ollama-python
- **JavaScript**: `npm install ollama` - https://github.com/ollama/ollama-js
- **Go**: https://github.com/ollama/ollama/tree/main/api
- **Rust**: Community maintained
- **Java**: Community maintained

### Integrations

- **LangChain**: Ollama integration for LLM chains
- **LlamaIndex**: Data framework with Ollama support
- **Open WebUI**: Web interface for Ollama
- **AnythingLLM**: Desktop app with Ollama support
- **Continue.dev**: VS Code extension using Ollama
- **Cursor**: AI code editor with Ollama support

### IDE & Editor Integrations

**VS Code Extensions:**
- **Continue.dev**: AI coding assistant powered by Ollama
  - Install from VS Code marketplace
  - Configure to use local Ollama models
  - Inline completions, chat, and code generation

- **Ollama Extension**: Official VS Code extension
  - Model management within VS Code
  - Chat interface in sidebar
  - Code context awareness

**JetBrains IDEs:**
- **Ollama Plugin**: Integration for IntelliJ, PyCharm, WebStorm, etc.
  - Available in JetBrains Marketplace
  - Context-aware code suggestions
  - Model selection per project

**Cursor:**
- Native Ollama support in Cursor AI editor
- Configure custom models for coding assistance

**Zed:**
- Built-in Ollama integration
- Fast, native performance
- Configure via settings

**Xcode:**
- Ollama integration via plugins
- Swift and iOS development assistance

**Other AI Coding Tools:**
- **Cline**: VS Code extension with Ollama support
- **Codex**: Terminal-based coding assistant
- **Droid**: Mobile development assistant
- **Goose**: CLI coding assistant using Ollama
- **Roo Code**: Code generation tool with Ollama backend

### Workflow Automation

**n8n Integration:**
- Low-code workflow automation with Ollama
- Ollama node for n8n workflows
- Automate document processing, data extraction, and more

```javascript
// Example n8n workflow with Ollama
{
  "nodes": [
    {
      "type": "n8n-nodes-ollama",
      "parameters": {
        "model": "llama3:8b",
        "prompt": "Summarize this document: {{ $json.content }}"
      }
    }
  ]
}
```

### Related Projects

- **llama.cpp**: Inference engine (underlying Ollama)
- **Hugging Face**: Model hub
- **PrivateGPT**: Private document Q&A with Ollama
- **LocalAI**: Alternative to Ollama
- **Open WebUI**: Web interface for Ollama
- **AnythingLLM**: Desktop app with Ollama support
- **LangChain**: Framework with Ollama integration
- **LlamaIndex**: Data framework supporting Ollama

### Learning Resources

- **Official Docs**: Start here for basics
- **GitHub Examples**: https://github.com/ollama/ollama/tree/main/examples
- **Community Tutorials**: YouTube, Medium, Dev.to
- **Model Cards**: Each model has documentation on ollama.com/library

### Contributing

**Report Issues:**
- GitHub Issues: https://github.com/ollama/ollama/issues
- Include: OS, Ollama version, model, error logs

**Contribute Code:**
```bash
# Fork and clone
git clone https://github.com/yourusername/ollama.git
cd ollama

# Create branch
git checkout -b feature/my-feature

# Make changes and test
make test

# Submit PR
git push origin feature/my-feature
```

**Create Models:**
```bash
# Create custom model
ollama create my-model -f Modelfile

# Test thoroughly
ollama run my-model

# Share (if desired)
ollama push username/my-model
```

---

## Advanced Capabilities

### OpenAI API Compatibility

Ollama provides compatibility with the OpenAI Chat Completions API, allowing you to use existing tools and libraries built for OpenAI with your local Ollama models.

#### OpenAI-Compatible Endpoints

**Base URL**: `http://localhost:11434/v1`

Ollama implements OpenAI-compatible endpoints:
- `/v1/chat/completions` - Chat completion endpoint
- `/v1/completions` - Text completion endpoint
- `/v1/models` - List available models
- `/v1/embeddings` - Generate embeddings

#### Using OpenAI Libraries with Ollama

**Python (OpenAI Library):**
```python
from openai import OpenAI

# Point to Ollama server
client = OpenAI(
    base_url='http://localhost:11434/v1',
    api_key='ollama'  # required but unused
)

# Use exactly like OpenAI API
response = client.chat.completions.create(
    model="llama3:8b",
    messages=[
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user", "content": "What is quantum computing?"}
    ]
)

print(response.choices[0].message.content)
```

**JavaScript (OpenAI Library):**
```javascript
import OpenAI from 'openai';

const openai = new OpenAI({
    baseURL: 'http://localhost:11434/v1',
    apiKey: 'ollama', // required but unused
});

const response = await openai.chat.completions.create({
    model: 'llama3:8b',
    messages: [
        {role: 'system', content: 'You are a helpful assistant.'},
        {role: 'user', content: 'Explain machine learning'}
    ],
});

console.log(response.choices[0].message.content);
```

**Streaming with OpenAI Compatibility:**
```python
from openai import OpenAI

client = OpenAI(
    base_url='http://localhost:11434/v1',
    api_key='ollama'
)

stream = client.chat.completions.create(
    model="llama3:8b",
    messages=[{"role": "user", "content": "Tell me a story"}],
    stream=True
)

for chunk in stream:
    if chunk.choices[0].delta.content:
        print(chunk.choices[0].delta.content, end='', flush=True)
```

#### Compatibility Notes

- Set `api_key` to any non-empty string (e.g., 'ollama') - it's required by OpenAI libraries but not validated
- Model names use Ollama format (e.g., `llama3:8b` instead of `gpt-4`)
- Not all OpenAI parameters are supported
- Function calling/tool use may have different behavior

### Tool Calling & Function Calling

Ollama supports tool calling (also known as function calling), allowing models to request execution of predefined functions.

#### Tool Calling Example

**Python:**
```python
import ollama
import json

# Define available tools
tools = [
    {
        'type': 'function',
        'function': {
            'name': 'get_current_weather',
            'description': 'Get the current weather for a location',
            'parameters': {
                'type': 'object',
                'properties': {
                    'location': {
                        'type': 'string',
                        'description': 'The city and state, e.g. San Francisco, CA'
                    },
                    'unit': {
                        'type': 'string',
                        'enum': ['celsius', 'fahrenheit'],
                        'description': 'The temperature unit'
                    }
                },
                'required': ['location']
            }
        }
    }
]

# Chat with tool calling
response = ollama.chat(
    model='llama3:8b',
    messages=[
        {'role': 'user', 'content': 'What is the weather in San Francisco?'}
    ],
    tools=tools
)

# Check if model wants to call a tool
if response['message'].get('tool_calls'):
    for tool in response['message']['tool_calls']:
        function_name = tool['function']['name']
        arguments = json.loads(tool['function']['arguments'])
        
        print(f"Model wants to call: {function_name}")
        print(f"With arguments: {arguments}")
        
        # Execute the function (implement your logic here)
        if function_name == 'get_current_weather':
            weather_data = get_weather_api(arguments['location'])
            
            # Send tool response back to model
            response = ollama.chat(
                model='llama3:8b',
                messages=[
                    {'role': 'user', 'content': 'What is the weather in San Francisco?'},
                    response['message'],
                    {
                        'role': 'tool',
                        'content': json.dumps(weather_data)
                    }
                ]
            )
            
            print(response['message']['content'])
```

**API Request Format:**
```json
{
  "model": "llama3:8b",
  "messages": [
    {
      "role": "user",
      "content": "What is the weather like in Boston?"
    }
  ],
  "tools": [
    {
      "type": "function",
      "function": {
        "name": "get_current_weather",
        "description": "Get the current weather for a city",
        "parameters": {
          "type": "object",
          "properties": {
            "location": {
              "type": "string",
              "description": "The city name"
            }
          },
          "required": ["location"]
        }
      }
    }
  ]
}
```

#### Streaming with Tool Calls

```python
import ollama

stream = ollama.chat(
    model='llama3:8b',
    messages=[{'role': 'user', 'content': 'What is 25 * 4?'}],
    tools=tools,
    stream=True
)

for chunk in stream:
    if chunk['message'].get('tool_calls'):
        print(f"Tool call: {chunk['message']['tool_calls']}")
    elif chunk['message'].get('content'):
        print(chunk['message']['content'], end='', flush=True)
```

#### Supported Models for Tool Calling

Not all models support tool calling. Compatible models include:
- `llama3.1:8b` and larger
- `mistral-nemo`
- `qwen2.5`
- `command-r`
- `command-r-plus`
- `gemma2:9b` and larger

### Structured Outputs & JSON Mode

Ollama supports forcing models to output valid JSON, useful for structured data extraction and API responses.

#### JSON Mode

**Basic JSON Output:**
```python
import ollama
import json

response = ollama.chat(
    model='llama3:8b',
    messages=[
        {
            'role': 'user',
            'content': 'Extract name, age, and email from: John Doe is 30 years old, email john@example.com'
        }
    ],
    format='json',  # Force JSON output
    options={
        'temperature': 0
    }
)

data = json.loads(response['message']['content'])
print(data)
# Output: {"name": "John Doe", "age": 30, "email": "john@example.com"}
```

**With Schema Definition:**
```python
import ollama
import json

# Define expected JSON schema
schema = {
    'type': 'object',
    'properties': {
        'name': {'type': 'string'},
        'age': {'type': 'integer'},
        'email': {'type': 'string'},
        'skills': {
            'type': 'array',
            'items': {'type': 'string'}
        }
    },
    'required': ['name', 'email']
}

response = ollama.chat(
    model='llama3:8b',
    messages=[
        {
            'role': 'system',
            'content': f'You are a JSON extractor. Output valid JSON matching this schema: {json.dumps(schema)}'
        },
        {
            'role': 'user',
            'content': 'Parse this: Jane Smith, 28, jane@test.com, knows Python, JavaScript'
        }
    ],
    format='json'
)

print(json.loads(response['message']['content']))
```

**API Request:**
```bash
curl http://localhost:11434/api/chat -d '{
  "model": "llama3:8b",
  "messages": [
    {
      "role": "user",
      "content": "List 3 colors in JSON format"
    }
  ],
  "format": "json",
  "stream": false
}'
```

**Response Format Options:**
```python
# Option 1: Simple JSON mode
format='json'

# Option 2: With explicit schema
format={
    'type': 'object',
    'properties': {
        'name': {'type': 'string'},
        'value': {'type': 'number'}
    }
}
```

#### Use Cases for Structured Outputs

```python
import ollama

# 1. Data Extraction
def extract_invoice_data(text):
    response = ollama.chat(
        model='llama3:8b',
        messages=[
            {
                'role': 'system',
                'content': 'Extract invoice data as JSON with fields: invoice_number, date, amount, vendor'
            },
            {'role': 'user', 'content': text}
        ],
        format='json'
    )
    return json.loads(response['message']['content'])

# 2. Classification
def classify_text(text, categories):
    response = ollama.chat(
        model='llama3:8b',
        messages=[
            {
                'role': 'user',
                'content': f'Classify this text into one of {categories}: {text}'
            }
        ],
        format='json'
    )
    return json.loads(response['message']['content'])['category']

# 3. Structured Analysis
def analyze_sentiment(text):
    response = ollama.chat(
        model='llama3:8b',
        messages=[
            {
                'role': 'user',
                'content': f'Analyze sentiment with JSON output (sentiment: positive/negative/neutral, confidence: 0-1, keywords: array): {text}'
            }
        ],
        format='json'
    )
    return json.loads(response['message']['content'])
```

### Vision & Multimodal Models

Ollama supports multimodal models that can process both text and images.

#### Supported Vision Models

- **LLaVA**: General-purpose vision-language model
  - `llava:7b`, `llava:13b`, `llava:34b`
  - `llava-llama3:8b` - LLaVA with Llama 3 base
  - `llava-phi3` - LLaVA with Phi-3 base

- **BakLLaVA**: Improved LLaVA variant
  - `bakllava:7b`

- **MiniCPM-V**: Efficient vision model
  - `minicpm-v:8b`

- **Llama 3.2 Vision**: Meta's multimodal model
  - `llama3.2-vision:11b`, `llama3.2-vision:90b`

#### Using Vision Models

**Python - Single Image:**
```python
import ollama

# From file path
response = ollama.chat(
    model='llava:7b',
    messages=[
        {
            'role': 'user',
            'content': 'Describe this image in detail',
            'images': ['./image.jpg']
        }
    ]
)

print(response['message']['content'])
```

**Python - Base64 Image:**
```python
import ollama
import base64

def encode_image(image_path):
    with open(image_path, 'rb') as image_file:
        return base64.b64encode(image_file.read()).decode('utf-8')

base64_image = encode_image('./photo.png')

response = ollama.chat(
    model='llava:7b',
    messages=[
        {
            'role': 'user',
            'content': 'What objects are in this image?',
            'images': [base64_image]
        }
    ]
)

print(response['message']['content'])
```

**Python - Multiple Images:**
```python
import ollama

response = ollama.chat(
    model='llava:7b',
    messages=[
        {
            'role': 'user',
            'content': 'Compare these two images. What are the differences?',
            'images': ['./image1.jpg', './image2.jpg']
        }
    ]
)

print(response['message']['content'])
```

**API Request (curl):**
```bash
# Convert image to base64
BASE64_IMAGE=$(base64 -i image.jpg)

curl http://localhost:11434/api/chat -d '{
  "model": "llava:7b",
  "messages": [
    {
      "role": "user",
      "content": "Describe this image",
      "images": ["'$BASE64_IMAGE'"]
    }
  ]
}'
```

**JavaScript:**
```javascript
import ollama from 'ollama';
import fs from 'fs';

// Read image as base64
const imageBuffer = fs.readFileSync('./image.jpg');
const base64Image = imageBuffer.toString('base64');

const response = await ollama.chat({
    model: 'llava:7b',
    messages: [
        {
            role: 'user',
            content: 'What is in this image?',
            images: [base64Image]
        }
    ]
});

console.log(response.message.content);
```

#### Vision Model Use Cases

```python
import ollama

# 1. Image Captioning
def caption_image(image_path):
    response = ollama.chat(
        model='llava:7b',
        messages=[
            {
                'role': 'user',
                'content': 'Generate a detailed caption for this image',
                'images': [image_path]
            }
        ]
    )
    return response['message']['content']

# 2. Object Detection
def detect_objects(image_path):
    response = ollama.chat(
        model='llava:7b',
        messages=[
            {
                'role': 'user',
                'content': 'List all objects visible in this image',
                'images': [image_path]
            }
        ],
        format='json'
    )
    return json.loads(response['message']['content'])

# 3. Visual Question Answering
def ask_about_image(image_path, question):
    response = ollama.chat(
        model='llava:7b',
        messages=[
            {
                'role': 'user',
                'content': question,
                'images': [image_path]
            }
        ]
    )
    return response['message']['content']

# 4. OCR / Text Extraction
def extract_text_from_image(image_path):
    response = ollama.chat(
        model='llava:7b',
        messages=[
            {
                'role': 'user',
                'content': 'Extract all text visible in this image',
                'images': [image_path]
            }
        ]
    )
    return response['message']['content']

# 5. Image Comparison
def compare_images(image1_path, image2_path):
    response = ollama.chat(
        model='llava:7b',
        messages=[
            {
                'role': 'user',
                'content': 'Compare these images and describe the key differences',
                'images': [image1_path, image2_path]
            }
        ]
    )
    return response['message']['content']
```

#### Vision Model Best Practices

1. **Image Format**: Supported formats include JPEG, PNG, GIF, WebP
2. **Image Size**: Resize large images to reduce processing time
3. **Prompt Engineering**: Be specific about what you want to analyze
4. **Model Selection**: 
   - Use smaller models (7B) for speed
   - Use larger models (34B+) for accuracy
5. **Temperature**: Lower temperature (0.1-0.3) for factual descriptions

### Cloud Models

Ollama offers cloud-hosted models for accessing larger, more powerful models without local hardware requirements.

#### Available Cloud Models

**Qwen 3 Coder**:
- `qwen3-coder:480b-cloud` - Massive 480B parameter coding model
- Specialized for code generation and programming tasks

#### Using Cloud Models

**CLI:**
```bash
# Run cloud model
ollama run qwen3-coder:480b-cloud

# Use in scripts
ollama run qwen3-coder:480b-cloud "Write a Python web scraper"
```

**Python:**
```python
import ollama

# Use cloud model exactly like local models
response = ollama.generate(
    model='qwen3-coder:480b-cloud',
    prompt='Write a REST API in Python using FastAPI'
)

print(response['response'])
```

**API:**
```bash
curl http://localhost:11434/api/generate -d '{
  "model": "qwen3-coder:480b-cloud",
  "prompt": "Explain async/await in JavaScript"
}'
```

#### Cloud vs Local Models

| Feature | Local Models | Cloud Models |
|---------|-------------|--------------|
| **Privacy** | Fully private | Data sent to cloud |
| **Cost** | Free (hardware only) | Pay per use |
| **Speed** | Depends on hardware | Generally faster |
| **Availability** | Always available | Requires internet |
| **Model Size** | Limited by RAM/VRAM | Access to largest models |
| **Latency** | Low (local) | Higher (network) |

#### Cloud Model Best Practices

1. **Use for Complex Tasks**: Reserve cloud models for tasks requiring maximum intelligence
2. **Batch Requests**: Combine multiple queries to reduce API calls
3. **Monitor Costs**: Track usage to manage expenses
4. **Fallback Strategy**: Have local model fallbacks for offline scenarios
5. **Caching**: Cache results for repeated queries

### Thinking & Reasoning Models

Ollama supports reasoning models that show their thinking process, similar to OpenAI's o1 models.

#### DeepSeek R1 - Reasoning Model

DeepSeek R1 models are designed for complex reasoning tasks and display their thought process.

**Available Models:**
- `deepseek-r1:1.5b` - Smallest, fastest
- `deepseek-r1:7b` - Balanced performance
- `deepseek-r1:8b` - Enhanced reasoning
- `deepseek-r1:14b` - Better accuracy
- `deepseek-r1:32b` - High-end reasoning
- `deepseek-r1:70b` - Maximum capability

#### Using Reasoning Models

**Basic Usage:**
```python
import ollama

response = ollama.chat(
    model='deepseek-r1:7b',
    messages=[
        {
            'role': 'user',
            'content': 'Solve this problem step by step: If a train travels 120 miles in 2 hours, then stops for 30 minutes, then travels another 90 miles in 1.5 hours, what is the average speed for the entire journey including the stop?'
        }
    ]
)

# Response will include thinking process
print(response['message']['content'])
```

**Accessing Thinking Process:**
```python
import ollama

response = ollama.chat(
    model='deepseek-r1:7b',
    messages=[
        {
            'role': 'user',
            'content': 'Is 17 a prime number? Think through this carefully.'
        }
    ]
)

# The response includes:
# - Thinking process (reasoning steps)
# - Final answer

message = response['message']['content']
print(message)
```

**Streaming Reasoning:**
```python
import ollama

stream = ollama.chat(
    model='deepseek-r1:7b',
    messages=[
        {
            'role': 'user',
            'content': 'Prove that the square root of 2 is irrational'
        }
    ],
    stream=True
)

for chunk in stream:
    if chunk['message'].get('content'):
        print(chunk['message']['content'], end='', flush=True)
```

#### When to Use Reasoning Models

✅ **Good for:**
- Mathematical problem solving
- Logical puzzles and riddles
- Complex multi-step reasoning
- Code debugging and analysis
- Scientific reasoning
- Proof verification

❌ **Not ideal for:**
- Simple factual queries
- Creative writing
- Fast responses needed
- Casual conversation

#### Reasoning Model Configuration

```python
import ollama

# Optimize for reasoning
response = ollama.chat(
    model='deepseek-r1:7b',
    messages=[{'role': 'user', 'content': 'Complex problem here...'}],
    options={
        'temperature': 0.1,      # Low temperature for logical consistency
        'top_p': 0.9,
        'top_k': 40,
        'num_ctx': 8192,         # Large context for complex problems
        'num_predict': 2048      # Allow longer responses
    }
)
```

### Windows GUI Application

Ollama provides an official graphical user interface (GUI) for Windows 11, making it easy to interact with models without using the command line.

#### Features

- **Native Windows App**: No need for WSL or terminal
- **Multimodal Support**: Drag and drop images directly
- **Model Management**: Browse, download, and manage models
- **Chat Interface**: User-friendly conversation interface
- **File Support**: Drop code files, documents, and images
- **GPU Acceleration**: Automatic NVIDIA and AMD GPU support

#### Installation

1. Download from [ollama.com](https://ollama.com)
2. Run `OllamaSetup.exe`
3. Launch from Start Menu or system tray
4. Select a model or download new ones
5. Start chatting!

#### System Requirements

- **OS**: Windows 10 22H2 or newer (Home or Pro)
- **CPU**: 11th Gen Intel or Zen 4 AMD (AVX-512 support recommended)
- **RAM**: 8GB minimum, 16GB recommended
- **GPU**: Optional but recommended (NVIDIA or AMD)
- **Storage**: Varies by model (7B models ~4-5GB)

---

## Conclusion

This comprehensive guide covers everything you need to know about Ollama, from basic installation to advanced production deployment. Key takeaways:

1. **Start Simple**: Begin with small models and basic configurations
2. **Test Thoroughly**: Implement proper testing and error handling
3. **Optimize Gradually**: Profile and optimize based on actual needs
4. **Secure by Default**: Never expose Ollama directly without authentication
5. **Monitor Constantly**: Track performance and errors in production
6. **Stay Updated**: Keep Ollama and models up to date
7. **Engage Community**: Join Discord, contribute, and share experiences
8. **Leverage Advanced Features**: Use vision, tool calling, and structured outputs for enhanced capabilities
9. **Consider Cloud Models**: For tasks requiring maximum model capability
10. **Use Reasoning Models**: For complex logical and mathematical problems

Remember that running LLMs locally with Ollama provides:
- **Privacy**: Your data never leaves your machine
- **Cost Savings**: No per-token API charges
- **Customization**: Full control over models and behavior
- **Offline Capability**: Works without internet connection
- **Flexibility**: Support for vision, tools, structured outputs, and more

**New Capabilities in 2025:**
- OpenAI API compatibility for seamless integration
- Tool/function calling for agentic workflows
- Structured JSON outputs for data extraction
- Vision models for image understanding
- Cloud models for maximum performance
- Reasoning models for complex problem solving
- Native Windows GUI for ease of use

For questions, issues, or contributions, visit the official channels and engage with the vibrant Ollama community.

---

**Document Version**: 2.0  
**Last Updated**: October 23, 2025  
**Author**: JARVIS AI System  
**License**: MIT (for code examples)

---

## Quick Reference

### Essential Commands
```bash
# Installation
curl -fsSL https://ollama.com/install.sh | sh

# Server
ollama serve
ollama list
ollama ps

# Models
ollama pull llama3:8b
ollama run llama3:8b
ollama rm llama3:8b

# Vision models
ollama pull llava:7b
ollama run llava:7b

# Reasoning models
ollama pull deepseek-r1:7b
ollama run deepseek-r1:7b

# Cloud models
ollama run qwen3-coder:480b-cloud

# Custom models
ollama create my-model -f Modelfile
ollama show my-model

# Logs
journalctl -u ollama --follow  # Linux
cat ~/.ollama/logs/server.log  # macOS
```

### Environment Variables
```bash
OLLAMA_HOST=0.0.0.0:11434
OLLAMA_DEBUG=1
OLLAMA_NUM_GPU=-1
OLLAMA_KEEP_ALIVE=30m
OLLAMA_MAX_LOADED_MODELS=2
OLLAMA_NUM_PARALLEL=4
OLLAMA_ORIGINS=*
```

### API Endpoints
```
# Native Ollama API
POST /api/generate    - Generate completion
POST /api/chat        - Chat completion
POST /api/embeddings  - Generate embeddings
GET  /api/tags        - List models
POST /api/show        - Show model info
POST /api/pull        - Pull model
DELETE /api/delete    - Delete model

# OpenAI-Compatible API
POST /v1/chat/completions  - OpenAI chat format
POST /v1/completions       - OpenAI completions format
GET  /v1/models            - List models (OpenAI format)
POST /v1/embeddings        - Generate embeddings (OpenAI format)
```

### Advanced Features Quick Examples

**Tool Calling:**
```python
import ollama
response = ollama.chat(
    model='llama3.1:8b',
    messages=[{'role': 'user', 'content': 'What is the weather?'}],
    tools=[{
        'type': 'function',
        'function': {
            'name': 'get_weather',
            'description': 'Get weather for a location',
            'parameters': {
                'type': 'object',
                'properties': {'location': {'type': 'string'}},
                'required': ['location']
            }
        }
    }]
)
```

**JSON Mode:**
```python
import ollama
response = ollama.chat(
    model='llama3:8b',
    messages=[{'role': 'user', 'content': 'Extract data from text'}],
    format='json'
)
```

**Vision:**
```python
import ollama
response = ollama.chat(
    model='llava:7b',
    messages=[{
        'role': 'user',
        'content': 'Describe this image',
        'images': ['./photo.jpg']
    }]
)
```

**OpenAI Compatibility:**
```python
from openai import OpenAI
client = OpenAI(base_url='http://localhost:11434/v1', api_key='ollama')
response = client.chat.completions.create(
    model='llama3:8b',
    messages=[{'role': 'user', 'content': 'Hello!'}]
)
```

### Recommended Models by Use Case

**General Chat & Assistant:**
- `llama3.3:70b` - Best overall (requires powerful hardware)
- `llama3:8b` - Balanced performance
- `mistral:7b` - Fast and efficient
- `gemma2:9b` - Google's model, good quality

**Coding:**
- `qwen3-coder:480b-cloud` - Best for complex code (cloud)
- `codellama:13b` - Good local coding model
- `deepseek-coder:6.7b` - Fast coding assistance

**Vision & Images:**
- `llava:13b` - Best quality vision model
- `llava:7b` - Faster vision model
- `llama3.2-vision:11b` - Meta's vision model
- `minicpm-v:8b` - Efficient vision model

**Reasoning & Math:**
- `deepseek-r1:70b` - Best reasoning (requires powerful hardware)
- `deepseek-r1:14b` - Balanced reasoning
- `deepseek-r1:7b` - Faster reasoning

**Tool Calling / Agents:**
- `llama3.1:8b` or larger
- `mistral-nemo`
- `qwen2.5`
- `command-r`

**JSON & Structured Output:**
- Any model works with `format='json'`
- Larger models produce more consistent JSON

### Troubleshooting
```bash
# Check if running
curl http://localhost:11434/api/tags

# Test OpenAI compatibility
curl http://localhost:11434/v1/models

# Enable debug
export OLLAMA_DEBUG=1
ollama serve

# Check logs
journalctl -u ollama -n 50

# Force CPU mode
export OLLAMA_LLM_LIBRARY=cpu_avx2

# Test vision model
curl http://localhost:11434/api/chat -d '{
  "model": "llava:7b",
  "messages": [{
    "role": "user",
    "content": "test",
    "images": ["base64_image_here"]
  }]
}'
```

### Common Parameter Values

**Temperature:**
- `0.0` - Deterministic, factual
- `0.3` - Mostly factual, slight variation
- `0.7` - Balanced (default)
- `1.0` - Creative
- `1.5+` - Very creative, experimental

**Context Window (num_ctx):**
- `2048` - Small, fast
- `4096` - Standard (default)
- `8192` - Large, for complex tasks
- `32768+` - Very large (model dependent)

**Top P:**
- `0.9` - Standard (default)
- `0.95` - More diverse
- `1.0` - Maximum diversity

---

**End of Document**

