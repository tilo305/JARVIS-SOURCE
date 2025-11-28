# Environment Configuration for Ollama
## JARVIS-UNIVERSAL Desktop Application

**Purpose:** Complete environment variable configuration for Ollama integration

---

## 📋 Complete .env File Template

Copy this content to your `.env` file in the project root:

```bash
# ============================================
# DESKTOP APPLICATION: JARVIS-UNIVERSAL
# ============================================

# ============================================
# CARTESIA CONFIGURATION (Voice Services)
# ============================================

CARTESIA_API_KEY=your_cartesia_api_key_here
CARTESIA_VERSION=2025-04-16
JARVIS_VOICE_ID=your_voice_id_here

# ============================================
# OLLAMA CONFIGURATION (Local LLM)
# ============================================

# API endpoint (local server)
OLLAMA_BASE_URL=http://localhost:11434

# Request timeout in milliseconds
OLLAMA_TIMEOUT=30000

# ============================================
# OLLAMA MODELS
# ============================================

# Voice Model (fast, real-time responses)
# Install with: ollama pull llama3.1:8b-instruct-q8_0
OLLAMA_MODEL_VOICE=llama3.1:8b-instruct-q8_0

# Chat Model (balanced conversations)
OLLAMA_MODEL_CHAT=llama3.1:8b-instruct-q8_0

# Reasoning Model (complex tasks, deep thinking)
# Install with: ollama pull deepseek-r1:32b
OLLAMA_MODEL_REASONING=deepseek-r1:32b

# Creative Model (storytelling, content generation)
# Install with: ollama pull llama3.3:70b
OLLAMA_MODEL_CREATIVE=llama3.3:70b

# Default model (fallback)
OLLAMA_MODEL=llama3.1:8b-instruct-q8_0

# Embedding model (for RAG/semantic search)
# Install with: ollama pull nomic-embed-text
OLLAMA_MODEL_EMBEDDINGS=nomic-embed-text
OLLAMA_EMBEDDING_DIMENSION=768

# ============================================
# OLLAMA PERFORMANCE OPTIMIZATION
# ============================================

# Keep models loaded in memory (prevents reload delays)
# Options: -1 (forever), 5m, 1h, etc.
OLLAMA_KEEP_ALIVE=1h

# Number of parallel requests to handle
OLLAMA_NUM_PARALLEL=4

# Maximum models to keep in memory simultaneously
OLLAMA_MAX_LOADED_MODELS=3

# GPU offloading
# -1 = use all available GPU layers
# 0 = CPU only
# N = use N GPU layers
OLLAMA_NUM_GPU=-1

# CPU threads for processing
# Set to number of CPU cores for best performance
OLLAMA_NUM_THREADS=16

# Flash attention (faster processing)
# 1 = enabled, 0 = disabled
OLLAMA_FLASH_ATTENTION=1

# ============================================
# VOICE AI OPTIMIZATION
# ============================================

# Temperature (randomness in responses)
# 0.0 = deterministic, 1.0 = very creative
# Voice AI recommended: 0.1 (consistent, fast)
JARVIS_TEMPERATURE=0.1

# Maximum tokens per response
# 25 = ~1 sentence (fastest for voice)
# 150 = ~1 paragraph
# 500 = detailed response
JARVIS_MAX_TOKENS=25

# Context window (conversation memory)
# 2048 = recent context
# 4096 = extended context
JARVIS_CONTEXT_WINDOW=2048

# ============================================
# PICOVOICE WAKE WORD (Porcupine)
# ============================================

PICOVOICE_ACCESS_KEY=your_picovoice_access_key_here

# ============================================
# LOGGING
# ============================================

# Log level for application
# Options: error, warn, info, debug
LOG_LEVEL=info

# ============================================
# DEVELOPMENT
# ============================================

# Environment mode
# Options: development, production
NODE_ENV=development
```

---

## 🔑 Required Variables

**Minimum configuration to get started:**

```bash
# Essential for Ollama
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL_VOICE=llama3.1:8b-instruct-q8_0
JARVIS_TEMPERATURE=0.1
JARVIS_MAX_TOKENS=25
```

---

## 🎨 Customization Examples

### For Voice AI (Fast & Brief)
```bash
OLLAMA_MODEL_VOICE=llama3.1:8b-instruct-q8_0
JARVIS_TEMPERATURE=0.1      # Consistent
JARVIS_MAX_TOKENS=25        # 1 sentence
JARVIS_CONTEXT_WINDOW=2048  # Recent context
```

### For Chat (Balanced)
```bash
OLLAMA_MODEL_CHAT=llama3.1:8b-instruct-q8_0
JARVIS_TEMPERATURE=0.7      # Balanced
JARVIS_MAX_TOKENS=500       # Paragraph
JARVIS_CONTEXT_WINDOW=4096  # Extended context
```

### For Reasoning (Deep Thinking)
```bash
OLLAMA_MODEL_REASONING=deepseek-r1:32b
JARVIS_TEMPERATURE=0.3      # Focused
JARVIS_MAX_TOKENS=2048      # Detailed
JARVIS_CONTEXT_WINDOW=8192  # Maximum context
```

### For Creative (Storytelling)
```bash
OLLAMA_MODEL_CREATIVE=llama3.3:70b
JARVIS_TEMPERATURE=0.9      # Creative
JARVIS_MAX_TOKENS=1024      # Long-form
JARVIS_CONTEXT_WINDOW=4096  # Extended context
```

---

## ⚙️ Performance Tuning

### Maximum Speed (Voice AI)
```bash
OLLAMA_MODEL=llama3.1:8b-instruct-q8_0
OLLAMA_NUM_GPU=-1
OLLAMA_KEEP_ALIVE=1h
OLLAMA_NUM_PARALLEL=4
JARVIS_TEMPERATURE=0.1
JARVIS_MAX_TOKENS=25
```

### Maximum Quality
```bash
OLLAMA_MODEL=llama3.3:70b
OLLAMA_NUM_GPU=-1
OLLAMA_KEEP_ALIVE=-1
JARVIS_TEMPERATURE=0.7
JARVIS_MAX_TOKENS=500
JARVIS_CONTEXT_WINDOW=8192
```

### Balanced (Recommended)
```bash
OLLAMA_MODEL=llama3.1:8b-instruct-q8_0
OLLAMA_NUM_GPU=-1
OLLAMA_KEEP_ALIVE=1h
OLLAMA_NUM_PARALLEL=4
JARVIS_TEMPERATURE=0.5
JARVIS_MAX_TOKENS=150
JARVIS_CONTEXT_WINDOW=4096
```

---

## 🚀 Installation Steps

### Step 1: Copy Configuration

```bash
# Copy this entire template to .env file in project root
cp OLLAMA/ENVIRONMENT-CONFIGURATION.md .env

# Edit the file and replace placeholders with actual values
```

### Step 2: Install Ollama

**Windows:**
- Download from https://ollama.com/download
- Run installer

**macOS:**
```bash
brew install ollama
```

**Linux:**
```bash
curl -fsSL https://ollama.com/install.sh | sh
```

### Step 3: Start Ollama

```bash
ollama serve
```

### Step 4: Pull Models

```bash
# Required (voice model) - 8.5GB
ollama pull llama3.1:8b-instruct-q8_0

# Optional models
ollama pull nomic-embed-text     # Embeddings - 274MB
ollama pull deepseek-r1:32b      # Reasoning - 19GB
ollama pull llama3.3:70b         # Creative - 40GB
```

### Step 5: Verify

```bash
# Check Ollama version
curl http://localhost:11434/api/version

# List installed models
ollama list

# Test a model
ollama run llama3.1:8b-instruct-q8_0 "Hello"
```

### Step 6: Install Project Dependencies

```bash
npm install
```

### Step 7: Test

```bash
npm run test:ollama:availability
```

---

## ⚠️ Important Notes

### GPU Configuration

**NVIDIA GPU:**
```bash
OLLAMA_NUM_GPU=-1  # Use all GPU layers
```

**No GPU:**
```bash
OLLAMA_NUM_GPU=0   # CPU only
```

**Partial GPU:**
```bash
OLLAMA_NUM_GPU=35  # Offload 35 layers to GPU
```

### Model Sizes

Be aware of model sizes before pulling:

| Model | Size | RAM Required |
|-------|------|--------------|
| llama3.1:8b-instruct-q8_0 | 8.5GB | 8GB |
| nomic-embed-text | 274MB | 1GB |
| deepseek-r1:32b | 19GB | 32GB |
| llama3.3:70b | 40GB | 64GB+ |

### Keep Alive Settings

```bash
OLLAMA_KEEP_ALIVE=5m   # 5 minutes
OLLAMA_KEEP_ALIVE=1h   # 1 hour (recommended)
OLLAMA_KEEP_ALIVE=-1   # Forever (for dedicated servers)
```

---

## 🔍 Verification Checklist

- [ ] Ollama installed and running (`ollama serve`)
- [ ] At least one model pulled (`ollama list`)
- [ ] `.env` file created with configuration
- [ ] `OLLAMA_BASE_URL` set correctly
- [ ] Models specified in environment variables
- [ ] Dependencies installed (`npm install`)
- [ ] Tests pass (`npm run test:ollama:availability`)
- [ ] Application starts successfully

---

## 📞 Support

**If you encounter issues:**

1. Check Ollama status: `ollama serve`
2. Verify models: `ollama list`
3. Test connectivity: `curl http://localhost:11434/api/version`
4. Run debuggers: `npm run debug:ollama:manager`
5. Check logs in `logs/` directory
6. Review documentation in `OLLAMA/` directory

---

## 🎓 Next Steps

After configuration:

1. **Test the system:** `npm run test:ollama:all`
2. **Start the application:** `npm start`
3. **Try model switching:** Voice command "Switch to chat mode"
4. **Try parallel execution:** "Ask all models about AI"
5. **Monitor performance:** Check metrics via IPC or logs

---

**Configuration Template Version:** 2.0.0  
**Last Updated:** 2025  
**Status:** ✅ Production-Ready

