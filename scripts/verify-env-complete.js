#!/usr/bin/env node

/**
 * Complete Environment Variable Verification
 * Verifies that the .env file is properly loaded and accessible
 * in both backend and front-end contexts
 */

import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('\n🔍 Complete Environment Variable Verification');
console.log('==============================================\n');

// Step 1: Check .env file exists
const envPath = path.join(__dirname, '..', '.env');
console.log('📁 Step 1: Checking .env file');
console.log(`   Path: ${envPath}`);

if (!fs.existsSync(envPath)) {
  console.error('   ❌ .env file not found!');
  process.exit(1);
}
console.log('   ✅ .env file exists\n');

// Step 2: Load .env file
console.log('📦 Step 2: Loading .env file');
const envResult = dotenv.config({ path: envPath, override: true });

if (envResult.error) {
  console.error(`   ❌ Error loading .env: ${envResult.error.message}`);
  process.exit(1);
}
console.log('   ✅ .env file loaded successfully\n');

// Step 3: Verify critical variables
console.log('🔑 Step 3: Verifying critical environment variables');

const criticalVars = [
  'NODE_ENV',
  'CARTESIA_API_KEY',
  'CARTESIA_VOICE_ID',
  'OLLAMA_BASE_URL',
  'OLLAMA_MODEL',
  'SUPABASE_URL'
];

let allCriticalPresent = true;
criticalVars.forEach(varName => {
  const value = process.env[varName];
  if (value && value !== '<client_id>' && value !== '<client_secret>' && !value.endsWith('...')) {
    console.log(`   ✅ ${varName}: Loaded`);
  } else {
    console.log(`   ❌ ${varName}: Missing or placeholder`);
    allCriticalPresent = false;
  }
});

if (!allCriticalPresent) {
  console.log('\n   ⚠️  Some critical variables are missing or have placeholder values');
} else {
  console.log('\n   ✅ All critical variables loaded\n');
}

// Step 4: Test variable expansion (SUPABASE_KEY)
console.log('🔄 Step 4: Testing variable expansion');
const supabaseKey = process.env.SUPABASE_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (supabaseKey && supabaseServiceKey) {
  if (supabaseKey === supabaseServiceKey) {
    console.log('   ✅ SUPABASE_KEY correctly references SUPABASE_SERVICE_ROLE_KEY');
  } else {
    console.log('   ⚠️  SUPABASE_KEY does not match SUPABASE_SERVICE_ROLE_KEY');
    console.log(`      SUPABASE_KEY: ${supabaseKey.substring(0, 20)}...`);
    console.log(`      SUPABASE_SERVICE_ROLE_KEY: ${supabaseServiceKey.substring(0, 20)}...`);
  }
} else {
  console.log('   ⚠️  SUPABASE_KEY or SUPABASE_SERVICE_ROLE_KEY not set');
}
console.log('');

// Step 5: Simulate service initialization
console.log('🔧 Step 5: Simulating service initialization');

const services = {
  cartesia: {
    apiKey: process.env.CARTESIA_API_KEY,
    voiceId: process.env.CARTESIA_VOICE_ID,
    version: process.env.CARTESIA_VERSION
  },
  ollama: {
    baseUrl: process.env.OLLAMA_BASE_URL,
    model: process.env.OLLAMA_MODEL
  },
  supabase: {
    url: process.env.SUPABASE_URL,
    anonKey: process.env.SUPABASE_ANON_KEY,
    serviceKey: process.env.SUPABASE_SERVICE_ROLE_KEY
  }
};

let servicesReady = 0;
let servicesTotal = Object.keys(services).length;

for (const [serviceName, config] of Object.entries(services)) {
  const allPresent = Object.values(config).every(v => 
    v && v !== '<client_id>' && v !== '<client_secret>' && !v.endsWith('...')
  );
  
  if (allPresent) {
    console.log(`   ✅ ${serviceName}: Ready`);
    servicesReady++;
  } else {
    const missing = Object.entries(config)
      .filter(([_, v]) => !v || v === '<client_id>' || v === '<client_secret>' || v.endsWith('...'))
      .map(([k]) => k);
    console.log(`   ⚠️  ${serviceName}: Missing ${missing.join(', ')}`);
  }
}

console.log(`\n   Services ready: ${servicesReady}/${servicesTotal}\n`);

// Step 6: Front-end config simulation
console.log('🌐 Step 6: Front-end config API simulation');

const frontendConfig = {
  cartesia: { enabled: !!process.env.CARTESIA_API_KEY },
  ollama: { enabled: !!process.env.OLLAMA_BASE_URL },
  supabase: { enabled: !!process.env.SUPABASE_URL },
  googleHome: { enabled: process.env.GOOGLE_HOME_ENABLED === 'true' }
};

const enabledServices = Object.entries(frontendConfig)
  .filter(([_, config]) => config.enabled)
  .map(([name]) => name);

console.log(`   ✅ Front-end can detect ${enabledServices.length} enabled services`);
console.log(`   Services: ${enabledServices.join(', ')}\n`);

// Final Summary
console.log('📊 Verification Summary');
console.log('=======================');
console.log(`✅ .env file: Loaded`);
console.log(`✅ Critical variables: ${allCriticalPresent ? 'All present' : 'Some missing'}`);
console.log(`✅ Services: ${servicesReady}/${servicesTotal} ready`);
console.log(`✅ Front-end config: Accessible\n`);

const allPassed = allCriticalPresent && servicesReady === servicesTotal;
console.log(`Overall Status: ${allPassed ? '✅ PASS' : '⚠️  PARTIAL'}\n`);

process.exit(allPassed ? 0 : 1);

