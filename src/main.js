import { app, BrowserWindow, dialog, shell } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import log from 'electron-log';
import { performance } from 'node:perf_hooks';

import envLoader from '../utils/env-loader.cjs';
import { registerAllHandlersPhase1, injectServicesPhase2 } from '../ipc/index.js';
import { CartesiaBidirectionalClient } from '../services/cartesia/bidirectional-client.js';
import { AgenticOllamaService } from '../services/ai/agentic-ollama-service.js';
import { VoiceBridgeService } from '../services/ai/voice-bridge-service.js';
import { IntegratedMemoryService } from '../services/memory/integrated-memory-service.js';
import { SystemControlService } from '../services/system-control/index.js';
import { PorcupineWakeWordService } from '../services/hardware/porcupineWakeWord.js';

const { loadEnv, getEnvMetadata } = envLoader;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class PerformanceMonitor {
  constructor() {
    this.timers = new Map();
    this.metrics = new Map();
  }

  start(label) {
    this.timers.set(label, performance.now());
  }

  end(label) {
    if (!this.timers.has(label)) {
      return 0;
    }
    const duration = performance.now() - this.timers.get(label);
    this.metrics.set(label, duration);
    this.timers.delete(label);
    return duration;
  }

  snapshot() {
    return Object.fromEntries(this.metrics.entries());
  }
}

const perfMonitor = new PerformanceMonitor();

let mainWindow = null;
let shuttingDown = false;
let voiceBridgeForwarders = [];

const services = {
  cartesia: null,
  ollama: null,
  voiceBridge: null,
  memory: null,
  systemControl: null,
  porcupine: null
};

function sanitizeEnv() {
  loadEnv({ silent: true });
  const meta = getEnvMetadata();

  if (meta.loaded) {
    log.info(`✅ Environment loaded from ${meta.path}`);
  } else if (!meta.exists) {
    log.warn(`⚠️ .env not found at ${meta.path} (using process env only)`);
  } else if (meta.error) {
    log.warn(`⚠️ Failed to load env file: ${meta.error.message}`);
  }
}

function createMainWindow() {
  const window = new BrowserWindow({
    show: false,
    width: 1400,
    height: 900,
    minWidth: 1100,
    minHeight: 700,
    backgroundColor: '#000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false
    }
  });

  if (!app.isPackaged) {
    process.env.ELECTRON_DISABLE_SECURITY_WARNINGS = 'true';
    window.webContents.openDevTools({ mode: 'detach' });
  }

  app.commandLine.appendSwitch('--enable-gpu-rasterization');
  app.commandLine.appendSwitch('--enable-zero-copy');

  configureNavigationGuards(window);

  window.loadFile(path.join(__dirname, '../public/index.html'));

  window.once('ready-to-show', () => {
    window.show();
    log.info('✅ Main window displayed');
  });

  window.on('closed', () => {
    mainWindow = null;
  });

  return window;
}

function configureNavigationGuards(window) {
  window.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  window.webContents.on('will-navigate', (event, url) => {
    if (url !== window.webContents.getURL()) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  window.webContents.session.webRequest.onHeadersReceived((details, callback) => {
    const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
    const devCSP = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-eval' 'unsafe-inline' blob:",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: blob:",
      "connect-src 'self' ws://localhost:* http://localhost:* https://api.openai.com https://api.cartesia.ai",
      "media-src 'self' blob: data:",
      "font-src 'self' data: https://fonts.gstatic.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'"
    ].join('; ');

    const prodCSP = [
      "default-src 'self'",
      "script-src 'self' blob:",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: https:",
      "connect-src 'self' https://api.cartesia.ai",
      "media-src 'self' blob: data:",
      "font-src 'self' data: https://fonts.gstatic.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      "upgrade-insecure-requests"
    ].join('; ');

    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [isDev ? devCSP : prodCSP]
      }
    });
  });
}

async function initializeCartesia() {
  if (process.env.CARTESIA_ENABLED === 'false') {
    log.info('🔌 Cartesia service disabled via CARTESIA_ENABLED flag.');
    return null;
  }

  try {
    const client = new CartesiaBidirectionalClient({
      apiKey: process.env.CARTESIA_API_KEY,
      voiceId: process.env.CARTESIA_VOICE_ID,
      sttModel: process.env.CARTESIA_STT_MODEL,
      ttsModel: process.env.CARTESIA_MODEL
    });

    await client.initialize();
    services.cartesia = client;
    log.info('✅ Cartesia bidirectional client initialized');
    return client;
  } catch (error) {
    log.error('❌ Failed to initialize Cartesia client:', error);
    return null;
  }
}

async function initializeOllama() {
  if (process.env.OLLAMA_ENABLED === 'false') {
    log.info('🧠 Ollama disabled via OLLAMA_ENABLED flag.');
    return null;
  }

  try {
    const agenticConfig = {
      systemPrompt: process.env.JARVIS_SYSTEM_PROMPT,
      enableToolUse: process.env.AGENTIC_TOOL_USE !== 'false',
      enablePlanning: process.env.AGENTIC_PLANNING !== 'false',
      enableReflection: process.env.AGENTIC_REFLECTION !== 'false',
      enableRouting: process.env.AGENTIC_ROUTING !== 'false',
      enableGuardrails: process.env.AGENTIC_GUARDRAILS !== 'false'
    };

    const service = new AgenticOllamaService(agenticConfig);
    services.ollama = service;

    await service.checkHealth().catch((error) => {
      log.warn('⚠️ Ollama health check failed:', error?.message || error);
    });

    // Emit ready event for frontend
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('ollama:ready', {
        timestamp: new Date(),
        model: service.model,
        healthy: service.healthy
      });
    }

    log.info('✅ AgenticOllamaService ready');
    return service;
  } catch (error) {
    log.error('❌ Failed to initialize AgenticOllamaService:', error);
    return null;
  }
}

async function initializeSystemControl() {
  try {
    const service = new SystemControlService();
    services.systemControl = service;
    log.info('✅ System control service initialized');
    return service;
  } catch (error) {
    log.warn('⚠️ System control service unavailable:', error?.message || error);
    return null;
  }
}

async function initializeMemory() {
  try {
    const memory = new IntegratedMemoryService({
      useRAG: process.env.ENABLE_RAG === 'true'
    });

    if (services.ollama) {
      memory.setOllamaService(services.ollama);
    }

    services.memory = memory;
    log.info('✅ Integrated memory service initialized');
    return memory;
  } catch (error) {
    log.warn('⚠️ Memory service unavailable:', error?.message || error);
    services.memory = null;
    return null;
  }
}

async function initializeVoiceBridge() {
  if (!services.cartesia || !services.ollama) {
    log.warn('⚠️ Voice bridge requires Cartesia and Ollama services. Skipping initialization.');
    return null;
  }

  try {
    const voiceBridge = new VoiceBridgeService(
      services.cartesia,
      services.ollama,
      null,
      services.systemControl
    );

    if (services.memory && typeof voiceBridge.injectMemoryService === 'function') {
      voiceBridge.injectMemoryService(services.memory);
    }

    services.voiceBridge = voiceBridge;
    attachVoiceBridgeEventBridge();

    log.info('✅ Voice bridge service prepared');
    return voiceBridge;
  } catch (error) {
    log.error('❌ Failed to initialize voice bridge service:', error);
    return null;
  }
}

async function initializeWakeWord() {
  if (process.env.WAKE_WORD_ENABLED === 'false') {
    log.info('🔕 Wake word service disabled via WAKE_WORD_ENABLED flag.');
    services.porcupine = null;
    return null;
  }

  try {
    const wakeWordService = new PorcupineWakeWordService({
      accessKey: process.env.PICOVOICE_ACCESS_KEY,
      keyword: process.env.PORCUPINE_KEYWORD,
      sensitivity: process.env.PORCUPINE_SENSITIVITY
    });

    services.porcupine = wakeWordService;
    const result = await wakeWordService.initialize();

    if (result?.success) {
      log.info('🎯 Wake word service initialized');
    } else {
      log.warn(`⚠️ Wake word service not fully initialized: ${result?.error || 'unknown reason'}`);
    }

    return wakeWordService;
  } catch (error) {
    log.warn('⚠️ Wake word service unavailable:', error?.message || error);
    services.porcupine = null;
    return null;
  }
}

function attachVoiceBridgeEventBridge() {
  if (!services.voiceBridge) {
    return;
  }

  voiceBridgeForwarders.forEach((unsubscribe) => unsubscribe());
  voiceBridgeForwarders = [];

  const forward = (sourceEvent, channel, transform = (payload) => payload) => {
    const handler = (payload = {}) => {
      if (!mainWindow || mainWindow.isDestroyed()) {
        return;
      }
      const data = transform(payload);
      // Skip if transform returns undefined/null (e.g., empty buffers)
      if (data === undefined || data === null) {
        return;
      }
      mainWindow.webContents.send(channel, data);
    };

    services.voiceBridge.on(sourceEvent, handler);
    voiceBridgeForwarders.push(() => {
      services.voiceBridge?.off(sourceEvent, handler);
    });
  };

  forward('ready', 'voice-bridge:lifecycle', () => ({ state: 'ready', timestamp: Date.now() }));
  forward('lifecycle', 'voice-bridge:lifecycle', (payload) => ({
    state: payload.state,
    timestamp: payload.timestamp ?? Date.now(),
    ...payload
  }));
  forward('voice:stt:interim', 'cartesia:transcript', (payload) => ({
    text: payload.text ?? payload.transcript ?? '',
    transcript: payload.transcript ?? payload.text ?? '',
    isFinal: false,
    timestamp: payload.timestamp ?? Date.now()
  }));
  forward('voice:stt:complete', 'voice-bridge:transcript', (payload) => ({
    text: payload.transcript ?? payload.text ?? '',
    transcript: payload.transcript ?? payload.text ?? '',
    isFinal: true,
    timestamp: payload.timestamp ?? Date.now()
  }));
  forward('voice:ai:speaking', 'voice-bridge:response', (payload) => ({
    text: payload.text ?? payload.response ?? payload.sentence ?? '',
    response: payload.response ?? payload.text ?? payload.sentence ?? '',
    sentence: payload.sentence ?? payload.text ?? payload.response ?? '',
    isStreaming: payload.isStreaming ?? true,
    timestamp: payload.timestamp ?? Date.now()
  }));
  forward('voice:ai:done', 'voice-bridge:response', (payload) => ({
    done: true,
    text: payload.text ?? payload.response ?? '',
    response: payload.response ?? payload.text ?? '',
    timestamp: payload.timestamp ?? Date.now()
  }));
  forward('voice:tts:audio', 'cartesia:audio', (payload) => {
    // CRITICAL FIX: Ensure ArrayBuffer is properly formatted for IPC transfer
    // Electron IPC uses structured cloning which supports ArrayBuffer, but we need
    // to ensure it's a proper independent copy to prevent any corruption
    let audioBuffer = payload.audioBuffer;
    
    if (audioBuffer instanceof ArrayBuffer) {
      // Verify the buffer is valid and not empty
      if (audioBuffer.byteLength === 0) {
        console.warn('[IPC] ⚠️ Received empty ArrayBuffer, skipping');
        return; // Skip empty buffers - don't send anything
      }
      
      // Create a fresh independent copy to ensure no shared references
      // This prevents any potential corruption from buffer sharing
      const copy = new ArrayBuffer(audioBuffer.byteLength);
      const sourceView = new Uint8Array(audioBuffer);
      const destView = new Uint8Array(copy);
      destView.set(sourceView);
      audioBuffer = copy;
    } else if (payload.audio && Array.isArray(payload.audio)) {
      // Fallback: Convert array to ArrayBuffer if audioBuffer is missing
      console.warn('[IPC] ⚠️ audioBuffer missing, converting from array (precision loss possible)');
      const floatArray = new Float32Array(payload.audio);
      audioBuffer = floatArray.buffer.slice(0);
    } else {
      // No valid audio data
      console.warn('[IPC] ⚠️ No valid audio data in payload, skipping');
      return; // Skip invalid payloads
    }
    
    return {
      audioBuffer: audioBuffer, // High-precision ArrayBuffer (preserved through IPC)
      audio: payload.audio, // Fallback for compatibility
      audioData: payload.audioData ?? payload.audio,
      format: payload.format,
      sampleRate: payload.sampleRate,
      timestamp: payload.timestamp ?? Date.now()
    };
  });
  forward('voice:error', 'voice-bridge:error', (payload) => ({
    source: payload.source ?? 'voice-bridge',
    error: payload.error ?? payload.message ?? payload
  }));

  [
    'voice-bridge:ollama-token',
    'voice-bridge:ollama-sentence',
    'voice-bridge:ollama-complete',
    'voice-bridge:ollama-response',
    'voice-bridge:ollama-model-switched'
  ].forEach((channel) => forward(channel, channel, (payload) => payload));
}

async function initializeCoreServices() {
  await initializeCartesia();
  await initializeOllama();
  await initializeSystemControl();
  await initializeMemory();
  await initializeVoiceBridge();
  await initializeWakeWord();

  if (mainWindow) {
    try {
      await injectServicesPhase2(
        {
          cartesia: services.cartesia,
          ollama: services.ollama,
          voiceBridge: services.voiceBridge,
          systemControl: services.systemControl,
          porcupine: services.porcupine
        },
        mainWindow
      );
      log.info('✅ IPC handlers completed Phase 2 injection');
    } catch (error) {
      log.error('❌ Failed to inject services into IPC handlers:', error);
    }
  }
}

function setupErrorHandlers() {
  process.on('uncaughtException', (error) => {
    log.error('❌ Uncaught exception:', error);
  });

  process.on('unhandledRejection', (reason) => {
    log.error('❌ Unhandled promise rejection:', reason);
  });
}

function setupPerformanceMonitoring() {
  setInterval(() => {
    const memoryUsage = process.memoryUsage();
    const heapUsage = memoryUsage.heapUsed / memoryUsage.heapTotal;

    if (heapUsage > 0.8) {
      log.warn('⚠️ Memory usage high:', {
        heapUsedMB: (memoryUsage.heapUsed / 1024 / 1024).toFixed(2),
        heapTotalMB: (memoryUsage.heapTotal / 1024 / 1024).toFixed(2),
        usagePercent: (heapUsage * 100).toFixed(1)
      });

      if (global.gc) {
        global.gc();
        log.info('Manual garbage collection triggered');
      }
    }
  }, 30_000);
}

async function bootstrap() {
  perfMonitor.start('app-bootstrap');
  sanitizeEnv();
  setupErrorHandlers();
  setupPerformanceMonitoring();

  try {
    await registerAllHandlersPhase1({ strict: false });
    log.info('✅ IPC handlers registered (Phase 1)');

    mainWindow = createMainWindow();
    await initializeCoreServices();

    const duration = perfMonitor.end('app-bootstrap');
    log.info(`🚀 Application ready in ${duration.toFixed(2)}ms`);
  } catch (error) {
    log.error('❌ Failed to bootstrap application:', error);
    dialog.showErrorBox('Initialization Error', error?.message || String(error));
  }
}

async function shutdown(reason = 'manual') {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;
  log.info(`⚠️ Shutdown requested (${reason})`);

  try {
    await Promise.allSettled([
      services.voiceBridge?.stopListening?.(),
      services.cartesia?.destroy?.(),
      services.ollama?.destroy?.(),
      services.porcupine?.cleanup?.()
    ]);
  } catch (error) {
    log.warn('⚠️ Error while shutting down services:', error);
  } finally {
    app.quit();
  }
}

app.whenReady().then(bootstrap);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    mainWindow = createMainWindow();
    if (services.voiceBridge) {
      attachVoiceBridgeEventBridge();
    }
  }
});

app.on('before-quit', () => {
  shuttingDown = true;
});

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

export { mainWindow, services, perfMonitor };
