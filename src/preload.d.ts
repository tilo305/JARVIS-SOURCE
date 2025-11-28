/**
 * Preload API Type Definitions
 * TypeScript definitions for APIs exposed to renderer process
 * 
 * @module PreloadTypes
 * @version 2.0.0
 */

// === COMMON TYPES ===
interface APIResult<T = any> {
  success: boolean;
  data?: T;
  value?: T;
  error?: string;
}

// === ENV API ===
interface EnvAPI {
  get(key: string, fallback?: string): string | undefined;
  has(key: string): boolean;
  all(): Record<string, string>;
  keys(): string[];
}

// === SYSTEM API ===
interface SystemInfo {
  platform: string;
  arch: string;
  nodeVersion: string;
  electronVersion: string;
  chromeVersion: string;
  v8Version: string;
}

interface PerformanceMetrics {
  memory: {
    rss: number;
    heapTotal: number;
    heapUsed: number;
    external: number;
    arrayBuffers: number;
  };
  cpu: {
    user: number;
    system: number;
  };
  uptime: number;
}

interface SystemAPI {
  getInfo(): Promise<SystemInfo>;
  getPerformanceMetrics(): Promise<PerformanceMetrics>;
}

// === WINDOW API ===
interface WindowState {
  maximized?: boolean;
  minimized?: boolean;
  isCollapsed?: boolean;
  isMaximized?: boolean;
}

interface WindowAPI {
  minimize(): void;
  maximize(): void;
  close(): void;
  isMaximized(): Promise<boolean>;
  toggleDevTools(): Promise<{ success: boolean }>;
  onStateChanged(callback: (state: WindowState) => void): () => void;
}

// === FILE API ===
interface FileSelectOptions {
  multiple?: boolean;
  filters?: Array<{ name: string; extensions: string[] }>;
}

interface FileSelectResult {
  success: boolean;
  paths?: string[];
  path?: string;
}

interface FileAPI {
  selectFile(options?: FileSelectOptions): Promise<FileSelectResult>;
  saveFile(options?: any): Promise<{ success: boolean; path?: string }>;
  read(filePath: string): Promise<{ success: boolean; content?: string; error?: string }>;
  write(filePath: string, content: string): Promise<{ success: boolean; error?: string }>;
}

// === SETTINGS API ===
interface SettingsAPI {
  get<T = any>(key?: string): Promise<{ success: boolean; value?: T; error?: string }>;
  set(key: string, value: any): Promise<{ success: boolean; error?: string }>;
  delete(key: string): Promise<{ success: boolean; error?: string }>;
  clear(): Promise<{ success: boolean; error?: string }>;
}

// === DIALOG API ===
interface DialogAPI {
  showMessage(options: any): Promise<{ success: boolean; response?: number; error?: string }>;
}

// === LOG API ===
interface LogAPI {
  error(data: any): Promise<{ success: boolean; error?: string }>;
  warn(data: any): Promise<{ success: boolean; error?: string }>;
  info(data: any): Promise<{ success: boolean; error?: string }>;
}

// === SHELL API ===
interface ShellAPI {
  openExternal(url: string): Promise<{ success: boolean; error?: string }>;
}

// === CARTESIA API ===
interface CartesiaStatus {
  initialized: boolean;
  stt: { connected: boolean };
  tts: { connected: boolean };
}

interface CartesiaSTT {
  start(): Promise<{ success: boolean }>;
  stop(): Promise<{ success: boolean }>;
  sendAudio(audioBuffer: ArrayBuffer): Promise<{ success: boolean }>;
  finalize(): Promise<{ success: boolean }>;
  getTranscript(): Promise<{ success: boolean; transcript?: string }>;
  clearTranscript(): Promise<{ success: boolean }>;
}

interface CartesiaTTS {
  speak(text: string, options?: any): Promise<{ success: boolean; contextId?: string }>;
  cancel(): Promise<{ success: boolean }>;
}

interface CartesiaAPI {
  initialize(config?: any): Promise<{ success: boolean; status?: CartesiaStatus }>;
  connect(config?: any): Promise<{ success: boolean; status?: CartesiaStatus }>;
  disconnect(): Promise<{ success: boolean }>;
  getStatus(): Promise<{ success: boolean; status?: CartesiaStatus }>;
  getStats(): Promise<{ success: boolean; stats?: any }>;
  stt: CartesiaSTT;
  tts: CartesiaTTS;
  on(event: string, callback: (data: any) => void): () => void;
  removeListener(event: string): void;
}

// === WAKE WORD API ===
interface WakeWordStatus {
  success: boolean;
  isInitialized?: boolean;
  initialized?: boolean;
  error?: string;
}

interface WakeWordAPI {
  sendAudioToWakeWord(audioBuffer: ArrayBuffer): Promise<{ success: boolean; error?: string }>;
  checkWakeWordStatus(): Promise<WakeWordStatus>;
  on(event: string, callback: (data: any) => void): void;
  removeListener(event: string, callback?: (data: any) => void): void;
}

// === VOICE API ===
interface VoiceAPI {
  initialize(): Promise<{ success: boolean; bridge?: any; cartesia?: any; error?: string }>;
  sendAudio(audioBuffer: ArrayBuffer): Promise<{ success: boolean; error?: string }>;
  startListening(): Promise<{ success: boolean; error?: string }>;
  endSpeech(): Promise<{ success: boolean; error?: string }>;
  sendTextMessage(text: string, isStreaming?: boolean): Promise<{ success: boolean; result?: any; error?: string }>;
  interrupt(): Promise<{ success: boolean; error?: string }>;
  close(): Promise<{ success: boolean; error?: string }>;
  sendAudioToWakeWord(audioBuffer: ArrayBuffer): Promise<{ success: boolean; error?: string }>;
  checkWakeWordStatus(): Promise<WakeWordStatus>;
  generateWakeWordGreeting(): Promise<{ success: boolean; greeting?: string; error?: string }>;
  on(event: string, callback: (data: any) => void): () => void;
  removeListener(event: string, callback?: (data: any) => void): void;
}

// === VOICE BRIDGE API ===
interface VoiceBridgeAPI {
  initialize(): Promise<any>;
  startListening(): Promise<any>;
  stopListening(): Promise<any>;
  processText(text: string): Promise<any>;
  interrupt(): Promise<any>;
  generateWakeWordGreeting(): Promise<any>;
  on(event: string, callback: (data: any) => void): () => void;
}

// === OLLAMA API ===
interface OllamaModelInfo {
  model: string;
  modelType: string;
  loaded: boolean;
}

interface OllamaAPI {
  getModelInfo(): Promise<OllamaModelInfo | { error: string }>;
  switchModel(modelName: string): Promise<{ success: boolean; error?: string }>;
  switchModelType(modelType: string): Promise<{ success: boolean; error?: string }>;
  listModels(): Promise<any>;
  chat(message: string, options?: any): Promise<any>;
  getHistory(limit?: number): Promise<any>;
  clearHistory(): Promise<{ success: boolean }>;
  getMetrics(): Promise<any>;
  checkHealth(): Promise<{ healthy: boolean; timestamp: Date } | { error: string }>;
  executeParallel(operations: any[]): Promise<any>;
  on(event: string, callback: (data: any) => void): () => void;
  removeListener(event: string): void;
}

// === MEMORY API ===
interface MemorySession {
  id: string;
  title: string;
  mode: string;
  created_at: string;
}

interface MemoryAPI {
  initSession(title: string, mode: string): Promise<{ success: boolean; sessionId?: string; error?: string }>;
  endSession(): Promise<{ success: boolean; error?: string }>;
  getSession(): Promise<{ success: boolean; sessionId?: string; error?: string }>;
  setSession(sessionId: string): Promise<{ success: boolean; sessionId?: string; error?: string }>;
  listSessions(userId?: string, limit?: number): Promise<{ success: boolean; sessions?: MemorySession[]; count?: number; error?: string }>;
  deleteSession(sessionId: string): Promise<{ success: boolean; error?: string }>;
  chat(message: string, options?: any): Promise<any>;
  getHistory(limit?: number): Promise<{ success: boolean; history?: any[]; count?: number; error?: string }>;
  search(query: string, limit?: number): Promise<{ success: boolean; results?: any[]; count?: number; error?: string }>;
  addMessage(role: string, content: string, metadata?: any): Promise<{ success: boolean; message?: any; messageId?: string; error?: string }>;
  setRAG(enabled: boolean): Promise<{ success: boolean; enabled?: boolean; error?: string }>;
  getContext(query: string, recentLimit?: number, similarLimit?: number, threshold?: number): Promise<{ success: boolean; context?: any; error?: string }>;
  checkHealth(): Promise<{ success: boolean; health?: any; allHealthy?: boolean; error?: string }>;
  getMetrics(): Promise<{ success: boolean; metrics?: any; error?: string }>;
  getStatus(): Promise<{ success: boolean; status?: any; error?: string }>;
}

// === MCP API ===
interface MCPServer {
  name: string;
  connected: boolean;
  tools?: string[];
  resources?: string[];
}

interface MCPAPI {
  initialize(): Promise<{ success: boolean; error?: string }>;
  listServers(): Promise<{ success: boolean; servers?: MCPServer[]; error?: string }>;
  connectServer(serverName: string): Promise<{ success: boolean; error?: string }>;
  disconnectServer(serverName: string): Promise<{ success: boolean; error?: string }>;
  callTool(serverName: string, toolName: string, args?: any): Promise<{ success: boolean; error?: string }>;
  listTools(serverName: string): Promise<{ success: boolean; tools?: any[]; error?: string }>;
  listResources(serverName: string): Promise<{ success: boolean; resources?: any[]; error?: string }>;
  getResource(serverName: string, resourceUri: string): Promise<{ success: boolean; error?: string }>;
  getStatus(): Promise<{ success: boolean; status?: any; error?: string }>;
  on(event: string, callback: (data: any) => void): () => void;
}

// === VISION API ===
interface VisionAnalysisResult {
  success: boolean;
  analysis?: string;
  error?: string;
}

interface VisionAPI {
  analyzeImage(imagePath: string, prompt?: string, options?: any): Promise<VisionAnalysisResult>;
  analyzeBase64(base64Image: string, prompt?: string): Promise<VisionAnalysisResult>;
  captureScreen(): Promise<{ success: boolean; image?: string; error?: string }>;
  captureActiveWindow(): Promise<{ success: boolean; image?: string; error?: string }>;
  listModels(): Promise<{ success: boolean; models?: string[]; error?: string }>;
  switchModel(model: string): Promise<{ success: boolean; error?: string }>;
}

// === SYSTEM CONTROL API ===
interface SystemControlAPI {
  execute(command: string, context?: any): Promise<{ success: boolean; result?: any; error?: string }>;
  isSystemCommand(command: string): Promise<{ isSystem: boolean } | { error: string }>;
}

// === VAD API ===
interface VADStatus {
  enabled: boolean;
  threshold: number;
  silenceDuration: number;
}

interface VADAPI {
  enable(): Promise<{ success: boolean; enabled?: boolean; error?: string }>;
  disable(): Promise<{ success: boolean; enabled?: boolean; error?: string }>;
  getStatus(): Promise<{ success: boolean; status?: VADStatus; error?: string }>;
  setThreshold(threshold: number): Promise<{ success: boolean; threshold?: number; error?: string }>;
  setSilenceDuration(duration: number): Promise<{ success: boolean; duration?: number; error?: string }>;
  on(event: string, callback: (data: any) => void): () => void;
}

// === CONFIG API ===
interface SafeConfig {
  nodeEnv: string;
  logLevel: string;
  cartesia: {
    enabled: boolean;
    voiceId?: string;
    version?: string;
    model?: string;
    voiceSpeed: number;
    voiceEmotion: string;
    voiceVolume: number;
    maxSilenceSecs: number;
  };
  ollama: {
    enabled: boolean;
    baseUrl: string;
    model?: string;
    embeddingModel?: string;
    embeddingDimension: number;
    timeout: number;
  };
  supabase: {
    enabled: boolean;
    url: string | null;
  };
  googleHome: {
    enabled: boolean;
    projectId?: string;
    agentUserId?: string;
  };
  externalAPIs: {
    weather: boolean;
    tavily: boolean;
    perplexity: boolean;
    n8n: boolean;
    relevanceAI: boolean;
    huggingface: boolean;
  };
  yahooFantasy: {
    enabled: boolean;
  };
}

interface ConfigAPI {
  getSafe(): Promise<SafeConfig>;
  checkService(serviceName: string): Promise<{ service: string; configured: boolean }>;
  listConfigured(): Promise<{ services: string[]; count: number }>;
}

// === BLENDER API ===
interface BlenderAPI {
  checkAvailable(): Promise<{ success: boolean; available?: boolean; version?: string; error?: string }>;
  processHologram(inputPath: string, outputPath: string): Promise<{ success: boolean; result?: any; error?: string }>;
  getStatus(): Promise<{ success: boolean; processing?: boolean; error?: string }>;
  cancel(): Promise<{ success: boolean; error?: string }>;
}

// === DOCKER API ===
interface DockerContainer {
  id: string;
  name: string;
  status: string;
  image: string;
}

interface DockerAPI {
  checkAvailable(): Promise<{ success: boolean; available?: boolean; error?: string }>;
  listContainers(): Promise<{ success: boolean; containers?: DockerContainer[]; error?: string }>;
  createMCPServer(config: any): Promise<{ success: boolean; containerId?: string; error?: string }>;
}

// === GOOGLE HOME API ===
interface GoogleHomeDevice {
  id: string;
  name: string;
  type: string;
  room?: string;
}

interface GoogleHomeAPI {
  initialize(): Promise<{ success: boolean; error?: string }>;
  getAuthUrl(): Promise<{ success: boolean; url?: string; error?: string }>;
  handleAuthCallback(code: string): Promise<{ success: boolean; error?: string }>;
  listDevices(): Promise<{ success: boolean; devices?: GoogleHomeDevice[]; error?: string }>;
  executeCommand(command: string, context?: any): Promise<{ success: boolean; result?: any; error?: string }>;
  on(event: string, callback: (data: any) => void): () => void;
}

// === GLOBAL WINDOW INTERFACE ===
declare global {
  interface Window {
    // Core APIs
    envAPI: EnvAPI;
    systemAPI: SystemAPI;
    windowAPI: WindowAPI;
    fileAPI: FileAPI;
    settingsAPI: SettingsAPI;
    dialogAPI: DialogAPI;
    logAPI: LogAPI;
    shellAPI: ShellAPI;
    
    // Voice & Audio APIs
    cartesiaAPI: CartesiaAPI;
    wakeWordAPI: WakeWordAPI;
    voiceAPI: VoiceAPI;
    voiceBridgeAPI: VoiceBridgeAPI;
    vadAPI: VADAPI;
    
    // AI Services APIs
    ollamaAPI: OllamaAPI;
    memoryAPI: MemoryAPI;
    visionAPI: VisionAPI;
    
    // System & Integration APIs
    systemControlAPI: SystemControlAPI;
    configAPI: ConfigAPI;
    mcpAPI: MCPAPI;
    blenderAPI: BlenderAPI;
    dockerAPI: DockerAPI;
    googleHomeAPI: GoogleHomeAPI;
  }
}

export {};
