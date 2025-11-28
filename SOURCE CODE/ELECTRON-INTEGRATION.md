# Ollama Electron Integration
## How Ollama Works with `npm run electron`

**Desktop Application: JARVIS-UNIVERSAL**

---

## ✅ INTEGRATION COMPLETE

All Ollama services are now fully integrated into the Electron application and work automatically when you run:

```bash
npm run electron
```

---

## 🔄 How It Works

### Startup Sequence

When you run `npm run electron`, this happens automatically:

```
1. Electron starts (src/main.js)
   ↓
2. Environment variables load (.env)
   ↓
3. IPC handlers register (including Ollama)
   ↓
4. Main window creates
   ↓
5. Ollama services initialize:
   - OllamaModelManager checks model health
   - AgenticOllamaService starts with agentic capabilities
   - Model pre-warming for instant first response
   - Health monitoring starts (every 60s)
   - OllamaEmbeddingService initializes (if RAG enabled)
   ↓
6. Ollama integrates with voice (if available)
   ↓
7. Renderer receives 'ollama:ready' event
   ↓
8. ✅ Application ready with Ollama!
```

---

## 📦 What's Integrated

### In Main Process (src/main.js)

**Added:**
- Import of all Ollama services
- Global service references (`ollamaService`, `ollamaModelManager`, `ollamaEmbeddingService`)
- `initializeOllama()` function (full initialization)
- `setupOllamaEventHandlers()` function (event forwarding)
- Ollama initialization in `initializeAllServices()`
- Graceful shutdown for Ollama services
- Integration with voice conversation

**Automatically runs when:** `npm run electron` or `npm start`

### In Preload (src/preload.js)

**Added:**
- Complete `ollamaAPI` exposure to renderer
- Methods:
  - `getModelInfo()` - Get current model
  - `switchModel()` - Switch by name
  - `switchModelType()` - Switch by type (voice/chat/reasoning/creative)
  - `getAvailableModels()` - List from server
  - `checkModelsHealth()` - Check all models
  - `executeParallel()` - Run on multiple models
  - `getConfiguredModels()` - Get config
  - `getMetrics()` - Performance metrics
  - `getConversationHistory()` - Get history
  - `clearConversationHistory()` - Clear history
  - `chat()` - Direct chat
- Event listeners:
  - `onModelChanged()` - Model switch events
  - `onToolUsed()` - Tool execution events
  - `onIntentDetected()` - Intent routing events

### In IPC Handlers (src/ipc/ollama-model-ipc-handlers.js)

**Handles:**
- `ollama:model:info` - Get model information
- `ollama:model:switch` - Switch model by name
- `ollama:model:switch-type` - Switch model by type
- `ollama:models:available` - List available models
- `ollama:models:health` - Check model health
- `ollama:execute:parallel` - Parallel execution
- `ollama:models:configured` - Get configured models
- `ollama:metrics:get` - Get performance metrics
- `ollama:conversation:history` - Get conversation history
- `ollama:conversation:clear` - Clear history
- `ollama:chat` - Direct chat with Ollama

---

## 🎯 Using Ollama in Your App

### From Renderer Process

```javascript
// The ollamaAPI is automatically available (exposed via preload)

// Example 1: Get model info
const info = await ollamaAPI.getModelInfo();
console.log('Current model:', info.name);

// Example 2: Switch model
const result = await ollamaAPI.switchModelType('reasoning');
console.log('Switched to:', result.name);

// Example 3: Chat with Ollama
const response = await ollamaAPI.chat('Hello, how are you?', { stream: false });
console.log('AI:', response.response);

// Example 4: Parallel execution
const results = await ollamaAPI.executeParallel(
  'What is quantum computing?',
  ['voice', 'chat', 'reasoning']
);

// Example 5: Listen for events
ollamaAPI.onModelChanged((data) => {
  console.log('Model changed:', data);
  document.getElementById('model-name').textContent = data.newModel;
});

ollamaAPI.onToolUsed((data) => {
  console.log('Tool used:', data.toolName);
});

ollamaAPI.onIntentDetected((data) => {
  console.log('Intent:', data.intent);
});

// Example 6: Listen via electronAPI.on()
electronAPI.on('ollama:ready', (data) => {
  console.log('Ollama ready!', data);
});

electronAPI.on('ollama:response', (data) => {
  console.log('Ollama response:', data);
});

electronAPI.on('agentic:tool_used', (data) => {
  console.log('Tool used:', data.toolName);
});
```

### From Main Process

If you need to use Ollama directly in main process:

```javascript
// Already available as global references:
// - ollamaService (AgenticOllamaService)
// - ollamaModelManager (OllamaModelManager)
// - ollamaEmbeddingService (OllamaEmbeddingService)

// Example: Chat
if (ollamaService) {
  const response = await ollamaService.chat('Hello');
  console.log(response);
}

// Example: Switch model
if (ollamaModelManager) {
  await ollamaModelManager.switchModel('reasoning');
}

// Example: Get metrics
const metrics = ollamaService.getAgenticMetrics();
console.log('TTFB:', metrics.ollama.avgTTFB, 'ms');
```

---

## 🎛️ Configuration

### Required Environment Variables

Add to your `.env` file:

```bash
# Ollama Configuration
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL_VOICE=llama3.1:8b-instruct-q8_0
OLLAMA_MODEL_CHAT=llama3.1:8b-instruct-q8_0

# Voice AI Optimization
JARVIS_TEMPERATURE=0.1
JARVIS_MAX_TOKENS=25
JARVIS_CONTEXT_WINDOW=2048
```

### Optional Configuration

```bash
# Additional models
OLLAMA_MODEL_REASONING=deepseek-r1:32b
OLLAMA_MODEL_CREATIVE=llama3.3:70b
OLLAMA_MODEL_EMBEDDINGS=nomic-embed-text

# Feature flags (default: enabled, set to false to disable)
OLLAMA_ENABLED=true                    # Enable/disable Ollama entirely
OLLAMA_ENABLE_TOOLS=true               # Tool use
OLLAMA_ENABLE_ROUTING=true             # Intent routing
OLLAMA_ENABLE_PLANNING=true            # Multi-step planning
OLLAMA_ENABLE_REFLECTION=true          # Self-reflection
OLLAMA_ENABLE_GUARDRAILS=true          # Safety guardrails
OLLAMA_ENABLE_REASONING=true           # Chain-of-thought
OLLAMA_ENABLE_PARALLEL=true            # Parallelization
OLLAMA_ENABLE_CHAINS=true              # Prompt chaining
OLLAMA_ENABLE_HITL=false               # Human-in-the-loop (default: disabled)
OLLAMA_ENABLE_RAG=false                # RAG / embeddings (default: disabled)
OLLAMA_ENABLE_EMBEDDINGS=false         # Embedding service

# Performance
OLLAMA_TIMEOUT=30000
OLLAMA_NUM_GPU=-1
OLLAMA_KEEP_ALIVE=1h
OLLAMA_NUM_PARALLEL=4
```

---

## 🚀 Running the Application

### Auto-Start (Automatic - No Manual Steps Required)

The Ollama server now starts **automatically** when the app launches! Just run:

```bash
npm run electron
```

**Or:**

```bash
npm start  # Same as npm run electron
```

The app will:
1. ✅ Automatically start the Ollama server process
2. ✅ Wait for server to be ready (up to 30 seconds)
3. ✅ Initialize Ollama services
4. ✅ Continue with app startup

**No manual `ollama serve` required!**

### Manual Start (Optional - Only If Auto-Start Fails)

If auto-start fails or you prefer manual control:

**Terminal 1: Start Ollama Server**
```bash
ollama serve
```

**Terminal 2: Start Application**
```bash
npm run electron
```

---

## 📊 Console Output

When you run `npm run electron`, you'll see:

```
[Ollama] Service initialized with model: llama3.1:8b-instruct-q8_0
[OllamaModelManager] Initialized with models: voice,chat,reasoning,creative
🔄 Initializing Ollama LLM services...
✅ Ollama Model Manager initialized
📊 Model Health: 2/4 models available
✅ Agentic Ollama Service initialized
✅ Ollama server healthy
🔥 Pre-warming model...
✅ Model pre-warmed
✅ Health monitoring started
✅ Ollama services ready
✅ Ollama integrated with voice conversation
```

---

## 🎯 Features Available via IPC

### Model Management

```javascript
// Get current model
const info = await ollamaAPI.getModelInfo();

// Switch model by name
await ollamaAPI.switchModel('llama3.1:8b-instruct-q8_0');

// Switch model by type
await ollamaAPI.switchModelType('reasoning');  // voice, chat, reasoning, creative

// List available models
const { models } = await ollamaAPI.getAvailableModels();

// Check health
const { health } = await ollamaAPI.checkModelsHealth();

// Get configured models
const { models } = await ollamaAPI.getConfiguredModels();
```

### Chat & Conversation

```javascript
// Chat with Ollama
const { response } = await ollamaAPI.chat('Hello!', { stream: false });

// Get conversation history
const { history } = await ollamaAPI.getConversationHistory();

// Clear history
await ollamaAPI.clearConversationHistory();
```

### Parallel Execution

```javascript
// Compare multiple models
const { results } = await ollamaAPI.executeParallel(
  'What is the meaning of life?',
  ['voice', 'chat', 'reasoning'],
  { stream: false, maxTokens: 200 }
);

results.forEach(r => {
  if (r.success) {
    console.log(`${r.modelType}: ${r.result.response}`);
  }
});
```

### Metrics & Monitoring

```javascript
// Get performance metrics
const { metrics } = await ollamaAPI.getMetrics();
console.log('Avg TTFB:', metrics.ollama.avgTTFB, 'ms');
console.log('Success Rate:', metrics.ollama.successRate);
console.log('Tools Used:', metrics.framework.toolCallsTotal);
```

---

## 🎙️ Voice Integration

Ollama is automatically integrated with the voice service when both are available:

```javascript
// In main process (automatic):
if (voiceConversation && ollamaService) {
  voiceConversation.ollamaService = ollamaService;
  // ✅ Voice queries now processed by Ollama!
}
```

**This means:**
- User speaks → STT → Ollama processes → TTS speaks response
- Automatic intent detection
- Tool execution when needed
- Model switching via voice commands

---

## 🔍 Event Flow

### Main Process → Renderer

When Ollama events occur, they're automatically forwarded to renderer:

```javascript
// In your renderer.js or wherever:
electronAPI.on('ollama:ready', (data) => {
  console.log('✅ Ollama ready');
  console.log('Models available:', data.modelsAvailable);
  console.log('Features enabled:', data.featuresEnabled);
});

electronAPI.on('ollama:model:changed', (data) => {
  console.log(`Model changed: ${data.from} → ${data.to}`);
});

electronAPI.on('agentic:intent_detected', (data) => {
  console.log(`Intent: ${data.intent} (${data.confidence})`);
});

electronAPI.on('agentic:tool_used', (data) => {
  console.log(`Tool: ${data.toolName}`, data.result);
});

electronAPI.on('ollama:ttfb', (data) => {
  console.log(`⚡ First token in ${data.ttfb}ms`);
});

electronAPI.on('ollama:error', (error) => {
  console.error('Ollama error:', error);
});
```

---

## 🛡️ Error Handling

### Graceful Degradation

If Ollama is not available, the application continues without it:

```javascript
// In main.js:
catch (error) {
  logger.error('❌ Ollama initialization failed:', error);
  logger.warn('⚠️ Application will continue without Ollama');
  // Don't throw - allow app to continue
}
```

**What this means:**
- App starts even if Ollama is not running
- Voice still works (if Cartesia is configured)
- You get warnings in console
- You can start Ollama later

### Checking Ollama Status

```javascript
// From renderer:
const info = await ollamaAPI.getModelInfo();

if (info.error) {
  console.log('Ollama not available:', info.error);
} else {
  console.log('Ollama ready:', info.name);
}
```

---

## 🧪 Testing the Integration

### Quick Test After Starting

```bash
# Terminal 1: Start Ollama
ollama serve

# Terminal 2: Start app
npm run electron

# In app console (DevTools):
ollamaAPI.getModelInfo().then(console.log)
ollamaAPI.chat('Hello!').then(console.log)
```

### Using the Test Script

```bash
# Before starting the app
node test-ollama-basic.js
```

---

## 🎯 Voice Commands

With Ollama integrated, users can:

```
"Switch to chat mode"              → Switches to chat model
"Use the reasoning model"          → Switches to reasoning model
"Compare voice and chat for: ..."  → Parallel execution
"What's 25 + 17?"                  → Uses calculate tool
```

**These work automatically via:**
1. Voice → STT → Ollama
2. AgenticOllamaService routes intent
3. Executes appropriate tool/model
4. Returns response → TTS → Speaker

---

## 📊 Monitoring

### In Console

When running, you'll see:

```
✅ Ollama Model Manager initialized
📊 Model Health: 2/4 models available
✅ Agentic Ollama Service initialized
✅ Ollama server healthy
🔥 Pre-warming model...
✅ Model pre-warmed
✅ Health monitoring started
✅ Ollama services ready
✅ Ollama integrated with voice conversation
```

### Via DevTools

```javascript
// Get real-time metrics
setInterval(async () => {
  const { metrics } = await ollamaAPI.getMetrics();
  console.log('TTFB:', metrics.ollama.avgTTFB, 'ms', metrics.ollama.performanceRating);
}, 5000);
```

---

## 🔧 Customization

### Adding Custom Tools

In `src/main.js`, after `initializeOllama()`:

```javascript
// Add custom tools
if (ollamaService) {
  ollamaService.registerTool('get_weather', {
    description: 'Get weather information',
    parameters: {
      location: { type: 'string', required: true }
    },
    function: async ({ location }) => {
      // Your weather API call here
      return {
        success: true,
        response: `Weather in ${location}: Sunny, 72°F`,
        data: { temp: 72, condition: 'Sunny' }
      };
    }
  });
  
  logger.info('✅ Custom tools registered');
}
```

### Changing Configuration

Just update `.env` and restart:

```bash
# In .env:
JARVIS_TEMPERATURE=0.5  # Was 0.1
JARVIS_MAX_TOKENS=150   # Was 25

# Restart:
npm run electron
```

---

## 🐛 Troubleshooting

### Issue: "Ollama service not initialized"

**Check 1:** Is Ollama running?
```bash
curl http://localhost:11434/api/version
```

**Check 2:** Is it enabled in .env?
```bash
# Should NOT be set to false
OLLAMA_ENABLED=true
```

**Check 3:** Check console logs when app starts

### Issue: "Model not available"

**Check:** Pull the model
```bash
ollama pull llama3.1:8b-instruct-q8_0
ollama list
```

### Issue: App still works but no Ollama

**This is expected!** The app continues without Ollama if it's not available.

**To fix:**
1. Start Ollama: `ollama serve`
2. Pull model: `ollama pull llama3.1:8b-instruct-q8_0`
3. Restart app: `npm run electron`

---

## 🎨 Example: Complete Renderer Usage

```javascript
// In your renderer.js or UI code

async function setupOllama() {
  // Wait for Ollama ready
  electronAPI.on('ollama:ready', async (data) => {
    console.log('✅ Ollama ready!');
    console.log('Models available:', data.modelsAvailable);
    console.log('Features:', data.featuresEnabled);
    
    // Get current model
    const info = await ollamaAPI.getModelInfo();
    document.getElementById('current-model').textContent = info.name;
    
    // Set up model switcher buttons
    document.getElementById('btn-voice').onclick = async () => {
      await ollamaAPI.switchModelType('voice');
    };
    
    document.getElementById('btn-chat').onclick = async () => {
      await ollamaAPI.switchModelType('chat');
    };
    
    document.getElementById('btn-reasoning').onclick = async () => {
      await ollamaAPI.switchModelType('reasoning');
    };
    
    // Listen for model changes
    ollamaAPI.onModelChanged((data) => {
      document.getElementById('current-model').textContent = data.to;
      showNotification(`Switched to ${data.to} model`);
    });
    
    // Listen for tool usage
    ollamaAPI.onToolUsed((data) => {
      showNotification(`Used tool: ${data.toolName}`);
    });
    
    // Listen for TTFB (performance)
    electronAPI.on('ollama:ttfb', (data) => {
      document.getElementById('ttfb').textContent = `${data.ttfb}ms`;
    });
  });
  
  // Chat interface
  document.getElementById('send-btn').onclick = async () => {
    const message = document.getElementById('input').value;
    const { response } = await ollamaAPI.chat(message, { stream: false });
    addMessage('AI', response);
  };
  
  // Parallel comparison
  document.getElementById('compare-btn').onclick = async () => {
    const prompt = document.getElementById('input').value;
    const { results } = await ollamaAPI.executeParallel(
      prompt,
      ['voice', 'chat', 'reasoning']
    );
    
    results.forEach(r => {
      if (r.success) {
        addMessage(r.modelType, r.result.response);
      }
    });
  };
}

// Initialize on page load
setupOllama();
```

---

## 🔄 Lifecycle

### Initialization (Automatic)

```
npm run electron
    ↓
Electron starts
    ↓
main.js loads
    ↓
setupIPC() registers Ollama handlers
    ↓
initializeAllServices()
    ↓
initializeOllama()
    ↓
Services start, model pre-warms
    ↓
Renderer receives 'ollama:ready'
    ↓
✅ Ready to use!
```

### During Operation

```
User interacts with UI
    ↓
Renderer calls ollamaAPI methods
    ↓
IPC sends to main process
    ↓
Ollama services process
    ↓
Events fire, forwarded to renderer
    ↓
UI updates
```

### Shutdown (Automatic)

```
app.quit() or window close
    ↓
'before-quit' event
    ↓
Ollama health monitoring stops
    ↓
Ollama service destroys
    ↓
All listeners removed
    ↓
✅ Clean shutdown
```

---

## 💡 Best Practices

### 1. Always Check Availability

```javascript
const info = await ollamaAPI.getModelInfo();
if (info.error) {
  showMessage('Ollama not available. Voice-only mode.');
} else {
  showMessage(`Using ${info.name} model`);
}
```

### 2. Handle Errors Gracefully

```javascript
try {
  const response = await ollamaAPI.chat(message);
  if (response.error) {
    showError(response.error);
  } else {
    displayResponse(response.response);
  }
} catch (error) {
  showError('Failed to chat with Ollama');
}
```

### 3. Monitor Performance

```javascript
electronAPI.on('ollama:ttfb', (data) => {
  if (data.ttfb > 100) {
    console.warn('Performance degraded:', data.ttfb, 'ms');
  }
});
```

### 4. Listen for Events

```javascript
// Know when things happen
ollamaAPI.onModelChanged((data) => {
  updateUI(data);
});

ollamaAPI.onToolUsed((data) => {
  logActivity(data);
});
```

---

## 🎓 Complete Example

See `OLLAMA/USAGE-EXAMPLES.md` Example 11 for complete Electron integration example.

---

## ✅ Verification

After running `npm run electron`, verify:

```javascript
// In DevTools Console:

// 1. Check Ollama is available
await ollamaAPI.getModelInfo()
// Should return model info, not error

// 2. Test chat
await ollamaAPI.chat('Hello!')
// Should return response

// 3. Check health
await ollamaAPI.checkModelsHealth()
// Should show available models

// 4. Test model switching
await ollamaAPI.switchModelType('chat')
// Should switch successfully

// 5. Get metrics
await ollamaAPI.getMetrics()
// Should show performance data
```

**All working?** ✅ **Ollama is fully integrated!**

---

## 📦 What's Integrated

- ✅ Ollama services start automatically
- ✅ IPC handlers registered automatically
- ✅ Events forwarded automatically
- ✅ Model pre-warming automatic
- ✅ Health monitoring automatic
- ✅ Voice integration automatic (if voice enabled)
- ✅ Graceful shutdown automatic
- ✅ Error handling automatic

**You just run `npm run electron` and everything works!** 🎯

---

## 🚀 Summary

**Before:** Just voice and system control

**Now:** Voice + System Control + **Local LLM with Ollama**

**How to use:** 
1. Start Ollama server (`ollama serve`)
2. Run application (`npm run electron`)
3. Use `ollamaAPI` in renderer
4. Everything works automatically!

**That's it!** 🎉

---

**Version:** 2.0.0  
**Status:** ✅ Fully Integrated with Electron  
**Works with:** `npm run electron` and `npm start`  
**Last Updated:** 2025

