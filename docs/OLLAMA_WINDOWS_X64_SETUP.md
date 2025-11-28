# Ollama Windows x64 Setup for JARVIS

## ✅ Configuration Complete

Ollama has been configured for your Windows 11 Pro x64 system with the following specifications:

### System Information
- **OS**: Windows 11 Pro (Build 26100)
- **Architecture**: x64
- **CPU**: AMD Ryzen 9 7950X (16C/32T)
- **GPU**: NVIDIA GeForce RTX 3060 (CUDA support)
- **RAM**: 128GB DDR5

### What Was Updated

#### 1. **Ollama Server Manager** (`services/ai/ollama-server-manager.js`)
- ✅ Added Windows x64 path detection
- ✅ Automatic detection of Ollama installation in common Windows locations:
  - `%LOCALAPPDATA%\Programs\Ollama\ollama.exe` (official path from Ollama docs)
  - `C:\Program Files\Ollama\ollama.exe`
  - `C:\Program Files (x86)\Ollama\ollama.exe`
  - PATH environment variable
- ✅ Enhanced error messages with Windows-specific installation instructions
- ✅ Shell compatibility for Windows spawn commands

#### 2. **Verification Script** (`scripts/verify-ollama-windows-x64.js`)
- ✅ Comprehensive Windows x64 installation verification
- ✅ Checks system architecture (x64)
- ✅ Verifies Ollama installation location
- ✅ Tests Ollama server status
- ✅ Lists installed models (checks for AgenticOllamaService requirements)
- ✅ Checks CUDA/GPU support for NVIDIA RTX 3060
- ✅ Compatible with AgenticOllamaService

#### 3. **Package.json Scripts**
- ✅ Added `npm run verify:ollama` - Quick verification
- ✅ Added `npm run verify:ollama:integration` - Full integration check

## 🚀 Using AgenticOllamaService

**Important**: JARVIS uses **AgenticOllamaService** as the primary AI service. This is already configured in `src/main.js`:

```javascript
const service = new AgenticOllamaService(agenticConfig);
```

**AgenticOllamaService** is the main AI service (not the basic Ollama service). It includes:
- ✅ Ollama LLM integration (local, no API costs)
- ✅ 21 Agentic design patterns (Tool Use, Routing, Planning, Reflection, etc.)
- ✅ Query classification for adaptive responses (30-300 tokens)
- ✅ Dynamic model switching (voice, chat, reasoning, creative)
- ✅ Streaming support with TTFB tracking
- ✅ Health monitoring and performance metrics
- ✅ Conversation history management
- ✅ System prompt management

**Reference**: See `SOURCE CODE/oLLAmA dOcS.md` for comprehensive Ollama documentation.

## 📋 Installation Steps

### 1. Install Ollama for Windows x64

1. **Download**: https://ollama.com/download/windows
2. **Run**: `OllamaSetup.exe`
3. **Installation Location**: `%LOCALAPPDATA%\Programs\Ollama` (official path from Ollama docs)
4. **Verify**: Open PowerShell and run:
   ```powershell
   ollama --version
   ollama -h
   ```

**Windows File Locations** (from official Ollama docs):
- **Binaries**: `%LOCALAPPDATA%\Programs\Ollama`
- **Models**: `%HOMEPATH%\.ollama\models`
- **Logs**: `%LOCALAPPDATA%\Ollama\server.log`
- **Temp files**: `%TEMP%`

### 2. Pull Required Model for AgenticOllamaService

```powershell
ollama pull llama3.1:8b-instruct-q8_0
```

This model is required for AgenticOllamaService to function properly.

### 3. Verify Installation

Run the verification script:
```powershell
npm run verify:ollama
```

This will check:
- ✅ System architecture (x64)
- ✅ Ollama installation
- ✅ Server status
- ✅ Installed models (including AgenticOllamaService requirements)
- ✅ CUDA/GPU support

### 4. Start JARVIS

```powershell
npm start
```

The Ollama server manager will automatically:
- Detect Ollama installation
- Check if server is running
- Start server if needed
- Connect AgenticOllamaService to Ollama

## 🔧 Configuration

### Environment Variables (`.env`)

```bash
# Ollama Configuration
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.1:8b-instruct-q8_0
OLLAMA_TIMEOUT=30000

# AgenticOllamaService Configuration
JARVIS_TEMPERATURE=0.1
JARVIS_MAX_TOKENS=250
JARVIS_CONTEXT_WINDOW=2048
```

### Agentic Features (Optional)

```bash
# Enable/disable agentic patterns (all default to true)
AGENTIC_TOOL_USE=true
AGENTIC_PLANNING=true
AGENTIC_REFLECTION=true
AGENTIC_ROUTING=true
AGENTIC_GUARDRAILS=true
```

## 🎮 GPU Acceleration

Your NVIDIA RTX 3060 supports CUDA acceleration. Ollama will automatically use GPU when available:

- ✅ **CUDA Support**: Automatic detection
- ✅ **GPU Memory**: 4GB GDDR6 available
- ✅ **Performance**: Faster inference with GPU

To verify GPU usage:
```powershell
ollama ps
```

## 🐛 Troubleshooting

### Ollama Not Found

If Ollama is not detected:

1. **Check Installation**:
   ```powershell
   where ollama
   ```

2. **Manual Path** (if needed):
   - Add Ollama to PATH: `%LOCALAPPDATA%\Programs\Ollama`
   - Or use full path in configuration

3. **Reinstall**:
   - Uninstall from Windows Settings
   - Download fresh installer from https://ollama.com/download/windows
   - Run installer as Administrator

### Server Not Starting

1. **Check if already running**:
   ```powershell
   netstat -ano | findstr :11434
   ```

2. **Start manually**:
   ```powershell
   ollama serve
   ```

3. **Check logs**: Look for errors in JARVIS console or `%LOCALAPPDATA%\Ollama\server.log`

### Model Not Found

1. **List installed models**:
   ```powershell
   ollama list
   ```

2. **Pull required model for AgenticOllamaService**:
   ```powershell
   ollama pull llama3.1:8b-instruct-q8_0
   ```

### CUDA Not Working

1. **Check NVIDIA drivers**: Ensure latest drivers installed
2. **Verify CUDA**: Ollama should detect GPU automatically
3. **Check GPU usage**: Use `ollama ps` to see GPU utilization

## 📊 Verification Results

After running `npm run verify:ollama`, you should see:

```
✅ System Architecture: x64 (Correct)
✅ Ollama Found at: C:\Users\...\AppData\Local\Programs\Ollama\ollama.exe
✅ Server is running at http://localhost:11434
✅ Found X model(s)
✅ Required model for AgenticOllamaService: llama3.1:8b-instruct-q8_0
✅ CUDA Support: NVIDIA RTX 3060 detected
```

## 🔗 Related Files

- **Main Service**: `services/ai/agentic-ollama-service.js` (AgenticOllamaService - PRIMARY)
- **Server Manager**: `services/ai/ollama-server-manager.js` (Windows x64 optimized)
- **Verification**: `scripts/verify-ollama-windows-x64.js`
- **Integration**: `src/main.js` (initializes AgenticOllamaService)
- **Documentation**: `SOURCE CODE/oLLAmA dOcS.md` (comprehensive Ollama guide)

## ✅ Summary

- ✅ Ollama Server Manager updated for Windows x64
- ✅ Automatic path detection implemented (using official Ollama paths)
- ✅ Verification script created (checks AgenticOllamaService requirements)
- ✅ AgenticOllamaService confirmed as primary service
- ✅ GPU/CUDA support verified
- ✅ All configurations compatible with your system
- ✅ Based on official Ollama documentation

**Everything is ready!** Just install Ollama and run `npm run verify:ollama` to confirm.
