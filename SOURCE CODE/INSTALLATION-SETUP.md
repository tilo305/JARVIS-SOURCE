# Complete Installation & Setup Guide
## Ollama Integration for JARVIS-UNIVERSAL

**Time Required:** 10-15 minutes  
**Difficulty:** Easy  
**Prerequisites:** Node.js 18+, npm

---

## 📋 Step-by-Step Installation

### Step 1: Install Ollama (5 minutes)

Choose your operating system:

#### Windows
1. Go to https://ollama.com/download
2. Download the Windows installer
3. Run the installer
4. Follow the installation wizard
5. Verify installation:
   ```cmd
   ollama --version
   ```

#### macOS
```bash
# Using Homebrew
brew install ollama

# Verify
ollama --version
```

#### Linux
```bash
# Automated installation
curl -fsSL https://ollama.com/install.sh | sh

# Verify
ollama --version
```

**Expected output:** `ollama version X.X.X`

---

### Step 2: Start Ollama Server (1 minute)

Open a terminal and start the Ollama server:

```bash
ollama serve
```

**Expected output:**
```
Ollama server is running on http://localhost:11434
```

**Keep this terminal open!** The server must remain running.

**Alternative (Background):**
```bash
# macOS/Linux
nohup ollama serve > ollama.log 2>&1 &

# Windows (PowerShell)
Start-Process ollama -ArgumentList "serve" -WindowStyle Hidden
```

---

### Step 3: Pull Models (5-60 minutes depending on model size)

Open a **new terminal** (keep server running) and pull models:

#### Required: Voice Model (8.5GB)
```bash
ollama pull llama3.1:8b-instruct-q8_0
```

**Progress will show:**
```
pulling manifest
pulling 5b8e3c8c7b69... 100% ▕████████████████████████▏ 8.5 GB
verifying sha256 digest
writing manifest
success
```

#### Optional: Embedding Model (274MB)
```bash
ollama pull nomic-embed-text
```

#### Optional: Reasoning Model (19GB)
```bash
ollama pull deepseek-r1:32b
```

#### Optional: Creative Model (40GB)
```bash
ollama pull llama3.3:70b
```

**Verify models:**
```bash
ollama list
```

**Expected output:**
```
NAME                              ID              SIZE      MODIFIED
llama3.1:8b-instruct-q8_0        5b8e3c8c7b69    8.5 GB    2 minutes ago
nomic-embed-text:latest          0a109f422b47    274 MB    5 minutes ago
```

---

### Step 4: Verify Ollama (30 seconds)

Test the Ollama server:

```bash
# Check version
curl http://localhost:11434/api/version

# List models
curl http://localhost:11434/api/tags

# Test a model
ollama run llama3.1:8b-instruct-q8_0 "Hello, respond with one word"
```

**Expected:** Quick response from the model

---

### Step 5: Configure Environment (2 minutes)

Create `.env` file in project root directory:

**Location:** `JARVIS-UNIVERSAL/.env`

**Minimum configuration:**
```bash
# Ollama
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL_VOICE=llama3.1:8b-instruct-q8_0
OLLAMA_MODEL_CHAT=llama3.1:8b-instruct-q8_0

# Voice optimization
JARVIS_TEMPERATURE=0.1
JARVIS_MAX_TOKENS=25
JARVIS_CONTEXT_WINDOW=2048

# Performance
OLLAMA_NUM_GPU=-1
OLLAMA_KEEP_ALIVE=1h

# Logging
LOG_LEVEL=info
```

**Full configuration template:** See `OLLAMA/ENVIRONMENT-CONFIGURATION.md`

---

### Step 6: Install Project Dependencies (1 minute)

Navigate to project root and install:

```bash
cd JARVIS-UNIVERSAL
npm install
```

**Expected:** All dependencies installed including `node-fetch@^3.3.2`

---

### Step 7: Test Installation (2 minutes)

#### Quick Test (Node.js)
```bash
node -e "import('./src/services/ollama-service.js').then(m => {const o = new m.OllamaService(); o.checkHealth().then(h => console.log('Ollama Healthy:', h))})"
```

**Expected output:** `Ollama Healthy: true`

#### Manual Test
Create `test-ollama.js`:

```javascript
import { OllamaService } from './src/services/ollama-service.js';

const ollama = new OllamaService();

console.log('Testing Ollama...\n');

// Check health
const healthy = await ollama.checkHealth();
console.log('Health:', healthy ? '✅' : '❌');

if (healthy) {
  // Test chat
  console.log('\nSending message...');
  const response = await ollama.chat('Hello', { stream: false });
  console.log('Response:', response);
  
  // Get metrics
  const metrics = ollama.getMetrics();
  console.log('\nMetrics:');
  console.log('  TTFB:', metrics.avgTTFB, 'ms');
  console.log('  Success rate:', metrics.successRate);
}

console.log('\n✅ Test complete!');
```

Run:
```bash
node test-ollama.js
```

---

### Step 8: Start Application (1 minute)

```bash
npm start
```

**Expected:** Application starts and Ollama is integrated!

---

## ✅ Installation Complete!

You now have:
- ✅ Ollama server running
- ✅ At least one model pulled
- ✅ Environment configured
- ✅ Dependencies installed
- ✅ System tested
- ✅ Application ready

---

## 🎯 Quick Usage

### Basic Chat
```javascript
import { OllamaService } from './src/services/ollama-service.js';

const ollama = new OllamaService();
const response = await ollama.chat('Hello');
console.log(response);
```

### Model Switching
```javascript
import { OllamaModelManager } from './src/services/ollama-model-manager.js';

const manager = new OllamaModelManager();
await manager.switchModel('reasoning');
```

### Parallel Execution
```javascript
const results = await manager.executeParallel(
  'What is AI?',
  ['voice', 'chat', 'reasoning']
);
```

### With Tools (Advanced)
```javascript
import { AgenticOllamaService } from './src/services/AgenticOllamaService.js';

const agentic = new AgenticOllamaService({ enableToolUse: true });
const response = await agentic.chat('User input');
```

---

## 🔧 Troubleshooting

### Issue: "Ollama not available"

**Check 1:** Is Ollama running?
```bash
ps aux | grep ollama
# If not running: ollama serve
```

**Check 2:** Is server responding?
```bash
curl http://localhost:11434/api/version
# Should return version JSON
```

**Check 3:** Is port 11434 available?
```bash
# Windows
netstat -an | findstr "11434"

# macOS/Linux
lsof -i :11434
```

### Issue: "Model not found"

**Check:** List installed models
```bash
ollama list
```

**Fix:** Pull the model
```bash
ollama pull llama3.1:8b-instruct-q8_0
```

### Issue: "Module not found: node-fetch"

**Fix:** Install dependencies
```bash
npm install node-fetch@^3.3.2
```

### Issue: Too slow

**Check 1:** Using quantized model?
```bash
# Good (fast)
llama3.1:8b-instruct-q8_0

# Slower
llama3.1:8b
```

**Check 2:** GPU enabled?
```bash
# Add to .env
OLLAMA_NUM_GPU=-1
```

**Check 3:** Model kept in memory?
```bash
# Add to .env
OLLAMA_KEEP_ALIVE=1h
```

---

## 🎓 Learning Path

**Beginner:**
1. ✅ Complete this installation guide
2. ✅ Read `OLLAMA/README.md`
3. ✅ Try Example 1 from `OLLAMA/USAGE-EXAMPLES.md`

**Intermediate:**
1. ✅ Read `OLLAMA/OLLAMA-IMPLEMENTATION-GUIDE.md`
2. ✅ Try model switching (Example 2)
3. ✅ Try parallel execution (Example 3)

**Advanced:**
1. ✅ Study `OLLAMA/oLLaMa CoMpLeTe.md`
2. ✅ Try agentic capabilities (Example 4)
3. ✅ Implement custom tools
4. ✅ Set up RAG with embeddings

---

## 📊 System Requirements

### Minimum (Voice Model Only)
- **CPU:** 4 cores
- **RAM:** 8GB
- **Disk:** 10GB free
- **OS:** Windows 10+, macOS 11+, Linux (Ubuntu 20.04+)

### Recommended (Voice + Chat)
- **CPU:** 8 cores
- **RAM:** 16GB
- **GPU:** NVIDIA RTX 3060+ (optional but recommended)
- **Disk:** 50GB free

### Optimal (All Models)
- **CPU:** 16+ cores
- **RAM:** 32GB+
- **GPU:** NVIDIA RTX 4090
- **Disk:** 100GB+ NVMe SSD

---

## 🚀 Performance Optimization

After installation, optimize for best performance:

### 1. Enable GPU (if available)
```bash
# Add to .env
OLLAMA_NUM_GPU=-1
```

### 2. Keep Models Loaded
```bash
# Add to .env
OLLAMA_KEEP_ALIVE=1h
```

### 3. Use Quantized Models
```bash
# Already using q8_0 quantization ✅
llama3.1:8b-instruct-q8_0
```

### 4. Optimize for Voice
```bash
# Add to .env
JARVIS_TEMPERATURE=0.1
JARVIS_MAX_TOKENS=25
```

---

## ✅ Verification Checklist

Run through this checklist to ensure everything is working:

```bash
# 1. Ollama installed
ollama --version
# ✅ Should show version number

# 2. Server running
curl http://localhost:11434/api/version
# ✅ Should return JSON with version

# 3. Model pulled
ollama list
# ✅ Should show llama3.1:8b-instruct-q8_0

# 4. Model works
ollama run llama3.1:8b-instruct-q8_0 "Hi"
# ✅ Should get response

# 5. .env exists
cat .env
# ✅ Should show your configuration

# 6. Dependencies installed
npm list node-fetch
# ✅ Should show node-fetch@3.3.2 or similar

# 7. Service works
node test-ollama.js
# ✅ Should show "Healthy: true"

# 8. Application starts
npm start
# ✅ Should start without errors
```

**All checkboxes checked?** 🎉 **You're ready!**

---

## 🎊 Success!

**Your Ollama integration is now:**
- ✅ Installed
- ✅ Configured
- ✅ Tested
- ✅ Ready to use

**Next:** Start using it in your application!

```javascript
import { OllamaService } from './src/services/ollama-service.js';
const ollama = new OllamaService();
const response = await ollama.chat('Hello, JARVIS!');
```

---

## 📞 Support

**Having issues?**

1. **Check logs:**
   - Ollama logs: Terminal where `ollama serve` is running
   - Application logs: `logs/` directory

2. **Run diagnostics:**
   ```bash
   # Check Ollama
   curl http://localhost:11434/api/tags
   
   # Check models
   ollama list
   
   # Test model
   ollama run llama3.1:8b-instruct-q8_0 "Test"
   ```

3. **Review documentation:**
   - `OLLAMA/README.md` - Quick overview
   - `OLLAMA/OLLAMA-IMPLEMENTATION-GUIDE.md` - Complete guide
   - `OLLAMA/USAGE-EXAMPLES.md` - Code examples

4. **Common solutions:**
   - Restart Ollama: `ollama serve`
   - Re-pull model: `ollama pull llama3.1:8b-instruct-q8_0`
   - Check .env file
   - Reinstall dependencies: `npm install`

---

## 🎯 What You've Accomplished

✅ **Installed Ollama** - Local LLM server  
✅ **Downloaded models** - AI models on your machine  
✅ **Configured environment** - Optimal settings  
✅ **Verified functionality** - Everything working  
✅ **Ready for production** - Start building!

---

**Congratulations! You're now ready to use local LLM processing in JARVIS-UNIVERSAL!** 🎉

**Version:** 2.0.0  
**Status:** ✅ Installation Complete  
**Last Updated:** 2025

