# Ollama Usage Examples
## JARVIS-UNIVERSAL Desktop Application

Complete code examples for using the Ollama integration.

---

## 🎯 Example 1: Basic Chat (Simplest)

```javascript
import { OllamaService } from './src/services/ollama-service.js';

async function basicChat() {
  // Initialize
  const ollama = new OllamaService({
    baseUrl: 'http://localhost:11434',
    model: 'llama3.1:8b-instruct-q8_0',
    temperature: 0.1,
    maxTokens: 25
  });
  
  // Check health
  const healthy = await ollama.checkHealth();
  
  if (!healthy) {
    console.error('Ollama is not available');
    return;
  }
  
  // Chat (non-streaming)
  const response = await ollama.chat('Hello, how are you?', { stream: false });
  console.log('AI:', response);
  
  // Get metrics
  const metrics = ollama.getMetrics();
  console.log('TTFB:', metrics.avgTTFB, 'ms');
  console.log('Success Rate:', metrics.successRate);
}

basicChat();
```

---

## 🔄 Example 2: Model Switching

```javascript
import { OllamaService } from './src/services/ollama-service.js';
import { OllamaModelManager } from './src/services/ollama-model-manager.js';

async function modelSwitchingExample() {
  // Initialize model manager
  const manager = new OllamaModelManager({
    baseUrl: 'http://localhost:11434'
  });
  
  // Initialize Ollama service
  const ollama = new OllamaService();
  ollama.setModelManager(manager);
  
  // Start with voice model
  console.log('Current model:', ollama.getModelInfo().name);
  
  // Ask simple question
  let response = await ollama.chat('What is 2+2?', { stream: false });
  console.log('Voice model:', response);
  
  // Switch to reasoning model for complex question
  await ollama.switchModelType('reasoning');
  console.log('Switched to:', ollama.getModelInfo().name);
  
  response = await ollama.chat('Explain quantum entanglement', { stream: false });
  console.log('Reasoning model:', response);
  
  // Switch to creative model for storytelling
  await ollama.switchModelType('creative');
  response = await ollama.chat('Tell me a short story', { stream: false });
  console.log('Creative model:', response);
  
  // Get active model info
  const activeModel = manager.getActiveModel();
  console.log('Active:', activeModel.type, '-', activeModel.name);
}

modelSwitchingExample();
```

---

## ⚡ Example 3: Parallel Execution

```javascript
import { OllamaModelManager } from './src/services/ollama-model-manager.js';

async function parallelExecutionExample() {
  const manager = new OllamaModelManager();
  
  // Execute same prompt on multiple models
  const prompt = 'What is the meaning of life?';
  const models = ['voice', 'chat', 'reasoning'];
  
  console.log(`Executing on ${models.length} models in parallel...`);
  
  const results = await manager.executeParallel(prompt, models, {
    stream: false,
    maxTokens: 200
  });
  
  // Display results
  console.log('\nResults:\n');
  
  for (const result of results) {
    if (result.success) {
      console.log(`✅ ${result.modelType}:`);
      console.log(`   ${result.result.response}`);
      console.log('');
    } else {
      console.log(`❌ ${result.modelType}: ${result.error}`);
    }
  }
  
  // Summary
  const successful = results.filter(r => r.success).length;
  console.log(`Success: ${successful}/${results.length}`);
}

parallelExecutionExample();
```

---

## 🧠 Example 4: Agentic Capabilities (Advanced)

```javascript
import { AgenticOllamaService } from './src/services/AgenticOllamaService.js';
import { OllamaModelManager } from './src/services/ollama-model-manager.js';

async function agenticExample() {
  // Initialize with agentic capabilities
  const manager = new OllamaModelManager();
  
  const agentic = new AgenticOllamaService({
    baseUrl: 'http://localhost:11434',
    model: 'llama3.1:8b-instruct-q8_0',
    enableToolUse: true,
    enableRouting: true,
    enablePlanning: true,
    enableReflection: true,
    enableGuardrails: true
  });
  
  agentic.setModelManager(manager);
  
  // Register custom tool
  agentic.registerTool('get_weather', {
    description: 'Get weather information for a location',
    parameters: {
      location: {
        type: 'string',
        required: true,
        description: 'City name or location'
      }
    },
    function: async ({ location }) => {
      // In real app, call weather API
      return {
        success: true,
        response: `The weather in ${location} is sunny and 72°F.`,
        data: {
          location,
          temperature: 72,
          condition: 'Sunny'
        }
      };
    }
  });
  
  // Set up event listeners
  agentic.on('agentic_routed', ({ intent, confidence }) => {
    console.log(`🎯 Intent detected: ${intent} (confidence: ${confidence})`);
  });
  
  agentic.on('agentic_tool_called', ({ toolName, result }) => {
    console.log(`🔧 Tool used: ${toolName}`);
  });
  
  agentic.on('agentic_plan_created', (plan) => {
    console.log(`📋 Plan created: ${plan.goal} (${plan.steps.length} steps)`);
  });
  
  // Test 1: Simple chat
  console.log('\n=== Test 1: Simple Chat ===');
  let response = await agentic.chat('Hello, how are you?');
  console.log('AI:', response);
  
  // Test 2: Weather tool (automatic detection)
  console.log('\n=== Test 2: Tool Use ===');
  response = await agentic.chat("What's the weather in New York?");
  console.log('AI:', response);
  
  // Test 3: Model switching (automatic detection)
  console.log('\n=== Test 3: Model Switching ===');
  response = await agentic.chat('Switch to reasoning model');
  console.log('AI:', response);
  console.log('Current model:', agentic.getModelInfo().name);
  
  // Test 4: Parallel execution (automatic detection)
  console.log('\n=== Test 4: Parallel Execution ===');
  response = await agentic.chat('Compare responses from voice and chat models for: What is AI?');
  console.log('AI:', response);
  
  // Get metrics
  const metrics = agentic.getAgenticMetrics();
  console.log('\n=== Metrics ===');
  console.log('Tool calls:', metrics.framework.toolCallsTotal);
  console.log('Plans executed:', metrics.framework.plansExecuted);
  console.log('Avg TTFB:', metrics.ollama.avgTTFB, 'ms');
}

agenticExample();
```

---

## 📡 Example 5: Streaming Responses

```javascript
import { OllamaService } from './src/services/ollama-service.js';

async function streamingExample() {
  const ollama = new OllamaService();
  
  // Set up event listeners for streaming
  ollama.on('ttfb', ({ ttfb }) => {
    console.log(`⚡ First token in ${ttfb}ms`);
  });
  
  ollama.on('token', ({ content, tokenCount }) => {
    process.stdout.write(content);
  });
  
  ollama.on('complete', ({ fullResponse, metrics }) => {
    console.log('\n');
    console.log(`✅ Complete in ${metrics.totalTime}ms`);
    console.log(`   Tokens: ${metrics.tokenCount}`);
    console.log(`   Speed: ${metrics.tokensPerSecond} tokens/sec`);
  });
  
  // Chat with streaming
  console.log('AI: ');
  await ollama.chat('Tell me about artificial intelligence', { stream: true });
}

streamingExample();
```

---

## 🎙️ Example 6: Voice-Optimized Chat

```javascript
import { OllamaService } from './src/services/ollama-service.js';

async function voiceOptimizedExample() {
  const ollama = new OllamaService({
    // Voice-optimized configuration
    temperature: 0.1,        // Low = consistent
    maxTokens: 25,           // Brief = fast
    topK: 10,                // Aggressive = speed
    stopSequences: ['.', '\n'],  // Stop at first sentence
    maxHistoryLength: 5      // Keep history short
  });
  
  // Pre-warm for instant first response
  console.log('Pre-warming model...');
  await ollama.prewarm();
  console.log('✅ Model ready');
  
  // Rapid-fire questions
  const questions = [
    'What time is it?',
    'What is AI?',
    'Tell me a joke',
    'What is 2+2?',
    'How are you?'
  ];
  
  for (const question of questions) {
    console.log(`\nUser: ${question}`);
    
    const startTime = Date.now();
    const response = await ollama.chat(question, { stream: false });
    const latency = Date.now() - startTime;
    
    console.log(`AI: ${response}`);
    console.log(`⚡ ${latency}ms`);
  }
  
  // Get performance metrics
  const metrics = ollama.getMetrics();
  console.log('\n=== Performance ===');
  console.log('Avg TTFB:', metrics.avgTTFB, 'ms', metrics.performanceRating);
  console.log('Avg Latency:', metrics.avgLatency, 'ms');
  console.log('Success Rate:', metrics.successRate);
}

voiceOptimizedExample();
```

---

## 🔍 Example 7: Health Monitoring

```javascript
import { OllamaService } from './src/services/ollama-service.js';
import { OllamaModelManager } from './src/services/ollama-model-manager.js';

async function healthMonitoringExample() {
  const manager = new OllamaModelManager();
  const ollama = new OllamaService();
  ollama.setModelManager(manager);
  
  // Start periodic health checks
  ollama.startHealthMonitoring(60000); // Every 60 seconds
  
  // Listen to health events
  ollama.on('health_check', ({ healthy, timestamp }) => {
    if (healthy) {
      console.log(`✅ [${timestamp.toISOString()}] Ollama healthy`);
    } else {
      console.log(`❌ [${timestamp.toISOString()}] Ollama unhealthy`);
    }
  });
  
  // Check all models
  const health = await manager.checkModelsHealth();
  
  console.log('\n=== Model Health ===');
  for (const [type, status] of Object.entries(health)) {
    const icon = status.available ? '✅' : '❌';
    console.log(`${icon} ${type}: ${status.name}`);
    
    if (!status.available) {
      console.log(`   Action: ollama pull ${status.name}`);
    }
  }
  
  // Keep running for monitoring
  console.log('\nMonitoring health (Ctrl+C to stop)...');
  
  // Stop monitoring after 5 minutes
  setTimeout(() => {
    ollama.stopHealthMonitoring();
    console.log('Health monitoring stopped');
    process.exit(0);
  }, 300000);
}

healthMonitoringExample();
```

---

## 🧪 Example 8: Vector Embeddings (RAG)

```javascript
import { OllamaEmbeddingService } from './src/services/ollama-embedding-service.js';
import { AgenticOllamaService } from './src/services/AgenticOllamaService.js';

async function embeddingsExample() {
  // Initialize embedding service
  const embeddings = new OllamaEmbeddingService({
    model: 'nomic-embed-text',
    dimension: 768
  });
  
  // Generate single embedding
  console.log('Generating embedding for "Hello world"...');
  const vector = await embeddings.generateEmbedding('Hello world');
  console.log('✅ Vector dimension:', vector.length);
  console.log('First 5 values:', vector.slice(0, 5));
  
  // Generate multiple embeddings
  console.log('\nGenerating batch embeddings...');
  const texts = [
    'Artificial intelligence',
    'Machine learning',
    'Neural networks'
  ];
  
  const vectors = await embeddings.generateBatchEmbeddings(texts);
  console.log('✅ Generated', vectors.length, 'embeddings');
  
  // Calculate similarity
  const similarity = embeddings.cosineSimilarity(vectors[0], vectors[1]);
  console.log('Similarity (AI vs ML):', similarity.toFixed(3));
  
  // Initialize RAG (if you have documents)
  const agentic = new AgenticOllamaService({ enableRAG: true });
  agentic.initializeRAG(null, embeddings); // null = in-memory, no Supabase
  
  // Add documents
  await agentic.addDocumentsToRAG([
    { id: 'doc1', content: 'AI is artificial intelligence...', metadata: {} },
    { id: 'doc2', content: 'Machine learning is a subset of AI...', metadata: {} }
  ]);
  
  console.log('✅ RAG knowledge base ready');
  
  // Chat with RAG
  const response = await agentic.chatWithRAG('What is machine learning?');
  console.log('AI (with RAG):', response);
  
  // Get metrics
  const metrics = embeddings.getMetrics();
  console.log('\n=== Embedding Metrics ===');
  console.log('Total:', metrics.totalEmbeddings);
  console.log('Success rate:', metrics.successRate);
  console.log('Avg latency:', metrics.avgLatency, 'ms');
}

embeddingsExample();
```

---

## 🎨 Example 9: Custom Tools

```javascript
import { AgenticOllamaService } from './src/services/AgenticOllamaService.js';

async function customToolsExample() {
  const agentic = new AgenticOllamaService({
    enableToolUse: true,
    enableRouting: true
  });
  
  // Register weather tool
  agentic.registerTool('get_weather', {
    description: 'Get current weather for a location',
    parameters: {
      location: { type: 'string', required: true }
    },
    function: async ({ location }) => {
      // Call real weather API here
      return {
        success: true,
        response: `It's 72°F and sunny in ${location}.`,
        data: { temp: 72, condition: 'Sunny' }
      };
    }
  });
  
  // Register calculator tool
  agentic.registerTool('calculate', {
    description: 'Perform calculations',
    parameters: {
      expression: { type: 'string', required: true }
    },
    function: async ({ expression }) => {
      try {
        const result = eval(expression);
        return {
          success: true,
          response: `${expression} = ${result}`,
          result
        };
      } catch (error) {
        return {
          success: false,
          error: error.message
        };
      }
    }
  });
  
  // Register reminder tool
  agentic.registerTool('set_reminder', {
    description: 'Set a reminder',
    parameters: {
      message: { type: 'string', required: true },
      time: { type: 'string', required: true }
    },
    function: async ({ message, time }) => {
      return {
        success: true,
        response: `Reminder set: ${message} at ${time}`,
        reminderId: Date.now()
      };
    }
  });
  
  // Listen for tool usage
  agentic.on('agentic_tool_called', ({ toolName, result }) => {
    console.log(`\n🔧 Tool Used: ${toolName}`);
    console.log('   Result:', result);
  });
  
  // Test tools
  console.log('=== Testing Tools ===\n');
  
  await agentic.chat("What's the weather in Seattle?");
  await agentic.chat("Calculate 15 * 23");
  await agentic.chat("Remind me to call mom at 3pm");
  
  // Get framework metrics
  const metrics = agentic.getAgenticMetrics();
  console.log('\n=== Framework Metrics ===');
  console.log('Tools registered:', metrics.framework.toolCount);
  console.log('Tool calls:', metrics.framework.toolCallsTotal);
  console.log('Successful:', metrics.framework.toolCallsSuccessful);
}

customToolsExample();
```

---

## 🎯 Example 10: Intent Routing

```javascript
import { AgenticOllamaService } from './src/services/AgenticOllamaService.js';

async function intentRoutingExample() {
  const agentic = new AgenticOllamaService({
    enableRouting: true,
    enableToolUse: true
  });
  
  // Listen for intent detection
  agentic.on('agentic_routed', ({ intent, confidence, input }) => {
    console.log(`\n🎯 Intent: ${intent} (${confidence.toFixed(2)})`);
    console.log(`   Input: "${input}"`);
  });
  
  // Test various inputs
  const testCases = [
    'Switch to chat mode',
    'What is 25 + 17?',
    "What's the weather?",
    'Compare responses from all models for: What is consciousness?',
    'Tell me about quantum physics'
  ];
  
  console.log('=== Intent Routing Test ===\n');
  
  for (const input of testCases) {
    console.log(`User: "${input}"`);
    const response = await agentic.chat(input, { stream: false });
    console.log(`AI: ${response}\n`);
    
    // Small delay between requests
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
}

intentRoutingExample();
```

---

## 🔗 Example 11: Electron Integration

```javascript
// In your main.js (main process)

import { ipcMain } from 'electron';
import { AgenticOllamaService } from './src/services/AgenticOllamaService.js';
import { OllamaModelManager } from './src/services/ollama-model-manager.js';
import { registerOllamaModelHandlers } from './src/ipc/ollama-model-ipc-handlers.js';

let ollamaService = null;
let modelManager = null;
let mainWindow = null;

async function initializeOllama() {
  // Initialize model manager
  modelManager = new OllamaModelManager();
  
  // Initialize agentic service
  ollamaService = new AgenticOllamaService({
    enableToolUse: true,
    enableRouting: true
  });
  
  ollamaService.setModelManager(modelManager);
  
  // Register IPC handlers
  registerOllamaModelHandlers(
    () => ({ ollamaService }), // Getter for service
    () => mainWindow            // Getter for window
  );
  
  // Check health
  const healthy = await ollamaService.checkHealth();
  
  if (healthy) {
    console.log('✅ Ollama initialized');
    mainWindow.webContents.send('ollama:ready');
  } else {
    console.error('❌ Ollama not available');
    mainWindow.webContents.send('ollama:error', { error: 'Not available' });
  }
}

// Initialize when app is ready
app.whenReady().then(() => {
  createWindow();
  initializeOllama();
});
```

```javascript
// In your renderer.js (renderer process)

async function useOllamaInRenderer() {
  // Get model info
  const info = await ollamaAPI.getModelInfo();
  console.log('Current model:', info.name);
  
  // Switch model
  const result = await ollamaAPI.switchModelType('reasoning');
  if (result.success) {
    console.log('✅ Switched to:', result.name);
  }
  
  // Get available models
  const { models } = await ollamaAPI.getAvailableModels();
  console.log('Available models:', models.length);
  
  // Parallel execution
  const parallelResults = await ollamaAPI.executeParallel(
    'What is quantum computing?',
    ['voice', 'chat'],
    { stream: false, maxTokens: 100 }
  );
  
  parallelResults.results.forEach(r => {
    if (r.success) {
      console.log(`${r.modelType}: ${r.result.response}`);
    }
  });
  
  // Listen for model changes
  const unsubscribe = ollamaAPI.onModelChanged((data) => {
    console.log(`Model changed: ${data.from} → ${data.to}`);
    document.getElementById('current-model').textContent = data.modelName;
  });
  
  // Listen for tool usage
  ollamaAPI.onToolUsed(({ toolName, result }) => {
    console.log(`Tool used: ${toolName}`, result);
  });
  
  // Listen for intent detection
  ollamaAPI.onIntentDetected(({ intent, confidence }) => {
    console.log(`Intent: ${intent} (${confidence})`);
  });
}

// Use in renderer
useOllamaInRenderer();
```

---

## 💾 Example 12: Conversation Management

```javascript
import { OllamaService } from './src/services/ollama-service.js';

async function conversationExample() {
  const ollama = new OllamaService({
    maxHistoryLength: 10  // Keep last 10 exchanges
  });
  
  // Multi-turn conversation
  console.log('=== Conversation ===\n');
  
  let response = await ollama.chat('My name is Alex', { stream: false });
  console.log('User: My name is Alex');
  console.log('AI:', response, '\n');
  
  response = await ollama.chat('What is my name?', { stream: false });
  console.log('User: What is my name?');
  console.log('AI:', response, '\n');
  
  response = await ollama.chat('Tell me about artificial intelligence', { stream: false });
  console.log('User: Tell me about artificial intelligence');
  console.log('AI:', response, '\n');
  
  // Get history
  const history = ollama.getHistory();
  console.log('=== Conversation History ===');
  console.log('Messages:', history.length);
  
  history.forEach((msg, i) => {
    console.log(`${i + 1}. ${msg.role}: ${msg.content.substring(0, 50)}...`);
  });
  
  // Clear history
  ollama.clearHistory();
  console.log('\n✅ History cleared');
  
  // Verify
  console.log('Messages after clear:', ollama.getHistory().length);
}

conversationExample();
```

---

## 🧩 Example 13: Complete Integration

```javascript
import { AgenticOllamaService } from './src/services/AgenticOllamaService.js';
import { OllamaModelManager } from './src/services/ollama-model-manager.js';
import { OllamaEmbeddingService } from './src/services/ollama-embedding-service.js';

async function completeIntegrationExample() {
  // Initialize all services
  const manager = new OllamaModelManager();
  const embeddings = new OllamaEmbeddingService();
  
  const agentic = new AgenticOllamaService({
    enableToolUse: true,
    enableRouting: true,
    enablePlanning: true,
    enableReflection: true,
    enableRAG: true,
    enableParallelization: true
  });
  
  agentic.setModelManager(manager);
  agentic.initializeRAG(null, embeddings);
  
  // Register custom tools
  agentic.registerTool('search_docs', {
    description: 'Search documentation',
    parameters: {
      query: { type: 'string', required: true }
    },
    function: async ({ query }) => {
      return {
        success: true,
        response: `Found 3 results for: ${query}`
      };
    }
  });
  
  // Set up comprehensive event handling
  agentic.on('agentic_routed', ({ intent }) => {
    console.log(`🎯 Intent: ${intent}`);
  });
  
  agentic.on('agentic_tool_called', ({ toolName }) => {
    console.log(`🔧 Tool: ${toolName}`);
  });
  
  agentic.on('agentic_plan_created', ({ goal, steps }) => {
    console.log(`📋 Plan: ${goal} (${steps.length} steps)`);
  });
  
  agentic.on('ttfb', ({ ttfb }) => {
    console.log(`⚡ TTFB: ${ttfb}ms`);
  });
  
  // Add documents to RAG
  await agentic.addDocumentsToRAG([
    {
      content: 'JARVIS is a voice-controlled AI assistant for desktop applications.',
      metadata: { type: 'about' }
    },
    {
      content: 'Ollama enables local LLM processing with no API costs.',
      metadata: { type: 'technology' }
    }
  ]);
  
  console.log('✅ RAG knowledge base initialized\n');
  
  // Interactive conversation
  const questions = [
    'What is JARVIS?',
    'Switch to reasoning mode',
    'What is the square root of 144?',
    'Compare voice and chat model responses for: What is consciousness?'
  ];
  
  for (const question of questions) {
    console.log(`\nUser: ${question}`);
    const response = await agentic.chat(question, { stream: false });
    console.log(`AI: ${response}`);
    
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  // Display comprehensive metrics
  const metrics = agentic.getAgenticMetrics();
  
  console.log('\n=== Final Metrics ===');
  console.log('Ollama:');
  console.log('  Requests:', metrics.ollama.totalRequests);
  console.log('  Success rate:', metrics.ollama.successRate);
  console.log('  Avg TTFB:', metrics.ollama.avgTTFB, 'ms', metrics.ollama.performanceRating);
  
  console.log('\nFramework:');
  console.log('  Tools registered:', metrics.framework.toolCount);
  console.log('  Tool calls:', metrics.framework.toolCallsTotal);
  console.log('  Plans executed:', metrics.framework.plansExecuted);
  console.log('  Reflections:', metrics.framework.reflectionsConducted);
  
  console.log('\nMemory:');
  console.log('  Short-term:', metrics.memory.shortTerm.count);
  console.log('  Long-term:', metrics.memory.longTerm.count);
}

completeIntegrationExample();
```

---

## 🎬 Example 14: Production Usage Pattern

```javascript
/**
 * Production-ready Ollama integration
 * With error handling, health monitoring, and graceful degradation
 */

import { AgenticOllamaService } from './src/services/AgenticOllamaService.js';
import { OllamaModelManager } from './src/services/ollama-model-manager.js';

class OllamaManager {
  constructor() {
    this.manager = null;
    this.service = null;
    this.isInitialized = false;
  }
  
  async initialize() {
    try {
      console.log('🔄 Initializing Ollama...');
      
      // Initialize model manager
      this.manager = new OllamaModelManager({
        baseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
        timeout: 30000
      });
      
      // Initialize agentic service
      this.service = new AgenticOllamaService({
        baseUrl: process.env.OLLAMA_BASE_URL,
        model: process.env.OLLAMA_MODEL_VOICE,
        temperature: parseFloat(process.env.JARVIS_TEMPERATURE) || 0.1,
        maxTokens: parseInt(process.env.JARVIS_MAX_TOKENS) || 25,
        enableToolUse: true,
        enableRouting: true,
        enablePlanning: true,
        enableReflection: true
      });
      
      this.service.setModelManager(this.manager);
      
      // Check health
      const healthy = await this.service.checkHealth();
      
      if (!healthy) {
        throw new Error('Ollama service not available');
      }
      
      // Pre-warm
      await this.service.prewarm();
      
      // Start health monitoring
      this.service.startHealthMonitoring(60000);
      
      // Register custom tools
      this.registerCustomTools();
      
      // Set up error handling
      this.service.on('error', ({ error, userMessage }) => {
        console.error('Ollama error:', error);
        this.handleError(error, userMessage);
      });
      
      this.isInitialized = true;
      console.log('✅ Ollama initialized successfully');
      
      return true;
      
    } catch (error) {
      console.error('❌ Ollama initialization failed:', error);
      this.isInitialized = false;
      return false;
    }
  }
  
  registerCustomTools() {
    // Add your custom tools here
    this.service.registerTool('example_tool', {
      description: 'Example tool',
      function: async (params) => {
        return { success: true };
      }
    });
  }
  
  async chat(message, options = {}) {
    if (!this.isInitialized) {
      return 'Service not initialized';
    }
    
    try {
      return await this.service.chat(message, options);
    } catch (error) {
      console.error('Chat error:', error);
      return 'I apologize, but I encountered an error.';
    }
  }
  
  async switchModel(modelType) {
    if (!this.isInitialized) {
      throw new Error('Service not initialized');
    }
    
    return await this.service.switchModelType(modelType);
  }
  
  getMetrics() {
    if (!this.isInitialized) {
      return null;
    }
    
    return this.service.getAgenticMetrics();
  }
  
  handleError(error, context) {
    // Implement your error handling
    console.error('Ollama error:', error, context);
  }
  
  async shutdown() {
    if (this.service) {
      this.service.stopHealthMonitoring();
      this.service.destroy();
    }
    
    console.log('✅ Ollama shutdown complete');
  }
}

// Export singleton
let instance = null;

export function getOllamaManager() {
  if (!instance) {
    instance = new OllamaManager();
  }
  return instance;
}

// Usage
const ollamaManager = getOllamaManager();
await ollamaManager.initialize();

const response = await ollamaManager.chat('Hello');
console.log(response);
```

---

## 📊 Performance Comparison

```javascript
import { OllamaModelManager } from './src/services/ollama-model-manager.js';

async function performanceComparison() {
  const manager = new OllamaModelManager();
  
  const prompt = 'What is artificial intelligence? (Brief answer)';
  const models = ['voice', 'chat', 'reasoning'];
  
  console.log('=== Performance Comparison ===\n');
  console.log(`Prompt: "${prompt}"\n`);
  
  for (const modelType of models) {
    const config = manager.getModelConfig(modelType);
    console.log(`Testing ${modelType} model...`);
    
    const startTime = Date.now();
    
    try {
      const result = await manager.executeOnModel(modelType, prompt, {
        stream: false,
        maxTokens: config.maxTokens
      });
      
      const duration = Date.now() - startTime;
      
      console.log(`✅ ${modelType}:`);
      console.log(`   Time: ${duration}ms`);
      console.log(`   Response: ${result.response?.substring(0, 100)}...`);
      console.log('');
      
    } catch (error) {
      console.log(`❌ ${modelType}: ${error.message}\n`);
    }
  }
}

performanceComparison();
```

---

## 🎓 Best Practices

### 1. Always Check Health First
```javascript
const healthy = await ollama.checkHealth();
if (!healthy) {
  // Handle gracefully
  return fallbackResponse;
}
```

### 2. Use Pre-warming
```javascript
// Pre-warm on startup
await ollama.prewarm();
// First user request will be instant
```

### 3. Monitor Performance
```javascript
const metrics = ollama.getMetrics();
if (metrics.avgTTFB > 100) {
  console.warn('Performance degraded');
}
```

### 4. Handle Errors Gracefully
```javascript
try {
  const response = await ollama.chat(input);
} catch (error) {
  const fallback = ollama.getFallbackResponse();
  return fallback;
}
```

### 5. Clean Up Resources
```javascript
// On app shutdown
ollama.stopHealthMonitoring();
ollama.destroy();
```

---

## 🔧 Troubleshooting Examples

### Check If Ollama Is Running
```javascript
import fetch from 'node-fetch';

async function checkOllama() {
  try {
    const response = await fetch('http://localhost:11434/api/version');
    const data = await response.json();
    console.log('✅ Ollama version:', data.version);
    return true;
  } catch (error) {
    console.error('❌ Ollama not running');
    console.log('Run: ollama serve');
    return false;
  }
}

checkOllama();
```

### List Available Models
```javascript
async function listModels() {
  const ollama = new OllamaService();
  const models = await ollama.listModels();
  
  console.log(`Found ${models.length} models:`);
  models.forEach((model, i) => {
    const size = (model.size / 1024 / 1024 / 1024).toFixed(2);
    console.log(`${i + 1}. ${model.name} (${size} GB)`);
  });
}

listModels();
```

---

## 📚 More Examples

See the full documentation for additional examples:
- **[OLLAMA/OLLAMA-IMPLEMENTATION-GUIDE.md](OLLAMA/OLLAMA-IMPLEMENTATION-GUIDE.md)** - Complete guide
- **[OLLAMA/oLLaMa CoMpLeTe.md](OLLAMA/oLLaMa%20CoMpLeTe.md)** - All patterns and examples

---

**Version:** 2.0.0  
**Status:** ✅ Production-Ready  
**Last Updated:** 2025

