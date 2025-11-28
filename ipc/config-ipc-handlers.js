import { ipcMain } from 'electron';

/**
 * IPC Handlers for Configuration
 * Exposes safe, non-sensitive configuration to the renderer process
 */

/**
 * Get safe configuration (no API keys or secrets)
 * Only exposes configuration flags and non-sensitive settings
 */
export function setupConfigHandlers() {
  ipcMain.handle('config:get-safe', () => {
    return {
      // Core
      nodeEnv: process.env.NODE_ENV || 'development',
      logLevel: process.env.LOG_LEVEL || 'info',
      
      // Service availability flags (not actual keys)
      cartesia: {
        enabled: !!process.env.CARTESIA_API_KEY,
        voiceId: process.env.CARTESIA_VOICE_ID,
        version: process.env.CARTESIA_VERSION,
        model: process.env.CARTESIA_MODEL,
        voiceSpeed: parseFloat(process.env.CARTESIA_VOICE_SPEED) || 0.8,
        voiceEmotion: process.env.CARTESIA_VOICE_EMOTION || 'professional',
        voiceVolume: parseFloat(process.env.CARTESIA_VOICE_VOLUME) || 1.0,
        maxSilenceSecs: parseFloat(process.env.CARTESIA_MAX_SILENCE_SECS) || 5.0
      },
      
      ollama: {
        enabled: !!process.env.OLLAMA_BASE_URL,
        baseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
        model: process.env.OLLAMA_MODEL,
        embeddingModel: process.env.OLLAMA_EMBEDDING_MODEL,
        embeddingDimension: parseInt(process.env.OLLAMA_EMBEDDING_DIMENSION) || 768,
        timeout: parseInt(process.env.OLLAMA_TIMEOUT) || 30000
      },
      
      supabase: {
        enabled: !!process.env.SUPABASE_URL,
        url: process.env.SUPABASE_URL ? 'configured' : null // Don't expose actual URL
      },
      
      googleHome: {
        enabled: process.env.GOOGLE_HOME_ENABLED === 'true',
        projectId: process.env.GOOGLE_SDM_PROJECT_ID,
        agentUserId: process.env.GOOGLE_AGENT_USER_ID
      },
      
      externalAPIs: {
        weather: !!process.env.WEATHER_API_KEY,
        tavily: !!process.env.TAVILY_API_KEY,
        perplexity: !!process.env.PERPLEXITY_API_KEY,
        n8n: !!process.env.N8N_API_KEY,
        relevanceAI: !!process.env.RELEVANCE_AI_AUTH_TOKEN,
        huggingface: !!process.env.HUGGINGFACE_TOKEN
      },
      
      yahooFantasy: {
        enabled: !!process.env.YAHOO_CLIENT_ID && process.env.YAHOO_CLIENT_ID !== '<client_id>'
      }
    };
  });

  /**
   * Check if a specific service is configured
   */
  ipcMain.handle('config:check-service', (event, serviceName) => {
    const serviceMap = {
      'cartesia': !!process.env.CARTESIA_API_KEY,
      'ollama': !!process.env.OLLAMA_BASE_URL,
      'supabase': !!process.env.SUPABASE_URL,
      'google-home': process.env.GOOGLE_HOME_ENABLED === 'true',
      'weather': !!process.env.WEATHER_API_KEY,
      'tavily': !!process.env.TAVILY_API_KEY,
      'perplexity': !!process.env.PERPLEXITY_API_KEY,
      'n8n': !!process.env.N8N_API_KEY,
      'relevance-ai': !!process.env.RELEVANCE_AI_AUTH_TOKEN,
      'huggingface': !!process.env.HUGGINGFACE_TOKEN,
      'yahoo-fantasy': !!process.env.YAHOO_CLIENT_ID && process.env.YAHOO_CLIENT_ID !== '<client_id>'
    };
    
    return {
      service: serviceName,
      configured: serviceMap[serviceName.toLowerCase()] || false
    };
  });

  /**
   * Get list of all configured services
   */
  ipcMain.handle('config:list-configured', () => {
    const configured = [];
    
    if (process.env.CARTESIA_API_KEY) configured.push('Cartesia');
    if (process.env.OLLAMA_BASE_URL) configured.push('Ollama');
    if (process.env.SUPABASE_URL) configured.push('Supabase');
    if (process.env.GOOGLE_HOME_ENABLED === 'true') configured.push('Google Home');
    if (process.env.WEATHER_API_KEY) configured.push('Weather API');
    if (process.env.TAVILY_API_KEY) configured.push('Tavily');
    if (process.env.PERPLEXITY_API_KEY) configured.push('Perplexity');
    if (process.env.N8N_API_KEY) configured.push('N8N');
    if (process.env.RELEVANCE_AI_AUTH_TOKEN) configured.push('Relevance AI');
    if (process.env.HUGGINGFACE_TOKEN) configured.push('HuggingFace');
    if (process.env.YAHOO_CLIENT_ID && process.env.YAHOO_CLIENT_ID !== '<client_id>') {
      configured.push('Yahoo Fantasy');
    }
    
    return {
      services: configured,
      count: configured.length
    };
  });
}

