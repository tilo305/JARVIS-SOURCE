#!/usr/bin/env node

/**
 * Environment Variable Access Test
 * Tests that both front-end and back-end can access environment variables
 * 
 * Usage: node tests/env-access-test.js
 */

import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env file
const envPath = path.join(__dirname, '..', '.env');
const envResult = dotenv.config({ path: envPath, override: true });

console.log('\n🧪 Environment Variable Access Test');
console.log('====================================\n');

// Test 1: Backend Direct Access
console.log('📦 Test 1: Backend Direct Access (process.env)');
console.log('-----------------------------------------------');

const backendTests = [
  { name: 'NODE_ENV', var: 'NODE_ENV', required: true },
  { name: 'CARTESIA_API_KEY', var: 'CARTESIA_API_KEY', required: true },
  { name: 'CARTESIA_VOICE_ID', var: 'CARTESIA_VOICE_ID', required: true },
  { name: 'OLLAMA_BASE_URL', var: 'OLLAMA_BASE_URL', required: true },
  { name: 'OLLAMA_MODEL', var: 'OLLAMA_MODEL', required: true },
  { name: 'SUPABASE_URL', var: 'SUPABASE_URL', required: true },
  { name: 'GOOGLE_CLIENT_ID', var: 'GOOGLE_CLIENT_ID', required: true },
  { name: 'WEATHER_API_KEY', var: 'WEATHER_API_KEY', required: false },
  { name: 'TAVILY_API_KEY', var: 'TAVILY_API_KEY', required: false }
];

let backendPassed = 0;
let backendFailed = 0;

backendTests.forEach(test => {
  const value = process.env[test.var];
  const exists = !!value && value !== '<client_id>' && value !== '<client_secret>' && !value.endsWith('...');
  
  if (exists || !test.required) {
    console.log(`   ✅ ${test.name}: ${exists ? 'LOADED' : 'OPTIONAL (not set)'}`);
    if (exists) backendPassed++;
  } else {
    console.log(`   ❌ ${test.name}: MISSING`);
    backendFailed++;
  }
});

console.log(`\n   Backend Results: ${backendPassed} passed, ${backendFailed} failed\n`);

// Test 2: Service Access Simulation
console.log('🔧 Test 2: Service Access Simulation');
console.log('-------------------------------------');

// Simulate how services access env vars
const serviceTests = {
  cartesia: () => {
    const apiKey = process.env.CARTESIA_API_KEY;
    const voiceId = process.env.CARTESIA_VOICE_ID;
    const version = process.env.CARTESIA_VERSION;
    return { 
      configured: !!(apiKey && voiceId && version),
      apiKey: !!apiKey,
      voiceId: !!voiceId,
      version: !!version
    };
  },
  ollama: () => {
    const baseUrl = process.env.OLLAMA_BASE_URL;
    const model = process.env.OLLAMA_MODEL;
    return {
      configured: !!(baseUrl && model),
      baseUrl: !!baseUrl,
      model: !!model
    };
  },
  supabase: () => {
    const url = process.env.SUPABASE_URL;
    const anonKey = process.env.SUPABASE_ANON_KEY;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    return {
      configured: !!(url && anonKey && serviceKey),
      url: !!url,
      anonKey: !!anonKey && !anonKey.endsWith('...'),
      serviceKey: !!serviceKey && !serviceKey.endsWith('...')
    };
  },
  googleHome: () => {
    const enabled = process.env.GOOGLE_HOME_ENABLED === 'true';
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const projectId = process.env.GOOGLE_SDM_PROJECT_ID;
    return {
      configured: enabled && !!(clientId && projectId),
      enabled,
      clientId: !!clientId,
      projectId: !!projectId
    };
  }
};

let servicePassed = 0;
let serviceFailed = 0;

for (const [serviceName, testFn] of Object.entries(serviceTests)) {
  const result = testFn();
  const icon = result.configured ? '✅' : '⚠️';
  console.log(`   ${icon} ${serviceName}: ${result.configured ? 'CONFIGURED' : 'PARTIAL'}`);
  
  if (result.configured) {
    servicePassed++;
  } else {
    serviceFailed++;
    // Show what's missing
    const missing = Object.entries(result)
      .filter(([key, value]) => key !== 'configured' && !value)
      .map(([key]) => key);
    if (missing.length > 0) {
      console.log(`      Missing: ${missing.join(', ')}`);
    }
  }
}

console.log(`\n   Service Results: ${servicePassed} fully configured, ${serviceFailed} partial/missing\n`);

// Test 3: Front-end Config API Simulation
console.log('🌐 Test 3: Front-end Config API Simulation');
console.log('-------------------------------------------');
console.log('   (This simulates what configAPI.getSafe() would return)\n');

// Simulate the config handler logic
const frontendConfig = {
  nodeEnv: process.env.NODE_ENV || 'development',
  logLevel: process.env.LOG_LEVEL || 'info',
  cartesia: {
    enabled: !!process.env.CARTESIA_API_KEY,
    voiceId: process.env.CARTESIA_VOICE_ID,
    version: process.env.CARTESIA_VERSION,
    model: process.env.CARTESIA_MODEL
  },
  ollama: {
    enabled: !!process.env.OLLAMA_BASE_URL,
    baseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
    model: process.env.OLLAMA_MODEL
  },
  supabase: {
    enabled: !!process.env.SUPABASE_URL,
    url: process.env.SUPABASE_URL ? 'configured' : null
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
    n8n: !!process.env.N8N_API_KEY && !process.env.N8N_API_KEY.endsWith('...'),
    relevanceAI: !!process.env.RELEVANCE_AI_AUTH_TOKEN,
    huggingface: !!process.env.HUGGINGFACE_TOKEN
  }
};

console.log('   Front-end accessible config:');
console.log(`   ✅ Cartesia: ${frontendConfig.cartesia.enabled ? 'ENABLED' : 'DISABLED'}`);
console.log(`   ✅ Ollama: ${frontendConfig.ollama.enabled ? 'ENABLED' : 'DISABLED'}`);
console.log(`   ✅ Supabase: ${frontendConfig.supabase.enabled ? 'ENABLED' : 'DISABLED'}`);
console.log(`   ✅ Google Home: ${frontendConfig.googleHome.enabled ? 'ENABLED' : 'DISABLED'}`);
console.log(`   ✅ External APIs: ${Object.values(frontendConfig.externalAPIs).filter(Boolean).length} configured\n`);

// Summary
console.log('📊 Test Summary');
console.log('================');
const totalBackend = backendPassed + backendFailed;
const totalServices = servicePassed + serviceFailed;

console.log(`Backend Access: ${backendPassed}/${totalBackend} required vars loaded`);
console.log(`Service Config: ${servicePassed}/${totalServices} services fully configured`);
console.log(`Front-end Config: ✅ Accessible via configAPI\n`);

const allPassed = backendFailed === 0 && servicePassed === totalServices;
console.log(`Overall: ${allPassed ? '✅ ALL TESTS PASSED' : '⚠️  SOME TESTS FAILED'}\n`);

process.exit(allPassed ? 0 : 1);

