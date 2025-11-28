/**
 * Auto-Fix All Errors Script
 * Executes all fix instructions from Console Error Live Debugger
 * Based on zEn DeBuGgEr.md
 */

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');
const envPath = join(projectRoot, '.env');

console.log('🔧 AUTO-FIXING ALL ERRORS');
console.log('='.repeat(70));

const fixes = {
  applied: [],
  skipped: [],
  failed: []
};

/**
 * Check if .env file exists
 */
function checkEnvFile() {
  if (!existsSync(envPath)) {
    console.log('\n⚠️ .env file not found');
    console.log('📝 Creating .env file with default values...');
    
    const defaultEnv = `# Ollama Configuration
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2

# Supabase Configuration
SUPABASE_URL=
SUPABASE_ANON_KEY=

# Porcupine Configuration
PICOVOICE_ACCESS_KEY=
PORCUPINE_KEYWORD=jarvis
PORCUPINE_SENSITIVITY=0.5

# Cartesia Configuration
CARTESIA_API_KEY=
`;
    
    writeFileSync(envPath, defaultEnv, 'utf8');
    fixes.applied.push('Created .env file with default values');
    console.log('✅ .env file created');
    return false; // File was just created, need to set values
  }
  
  console.log('✅ .env file exists');
  return true;
}

/**
 * Read and parse .env file
 */
function readEnvFile() {
  if (!existsSync(envPath)) {
    return {};
  }
  
  const content = readFileSync(envPath, 'utf8');
  const env = {};
  
  content.split('\n').forEach(line => {
    line = line.trim();
    if (line && !line.startsWith('#')) {
      const [key, ...valueParts] = line.split('=');
      if (key && valueParts.length > 0) {
        env[key.trim()] = valueParts.join('=').trim();
      }
    }
  });
  
  return env;
}

/**
 * Update .env file
 */
function updateEnvFile(updates) {
  if (!existsSync(envPath)) {
    checkEnvFile();
  }
  
  const content = readFileSync(envPath, 'utf8');
  const lines = content.split('\n');
  const newLines = [];
  const updatedKeys = new Set();
  
  // Update existing keys
  lines.forEach(line => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const [key] = trimmed.split('=');
      if (key && updates[key.trim()]) {
        newLines.push(`${key.trim()}=${updates[key.trim()]}`);
        updatedKeys.add(key.trim());
      } else {
        newLines.push(line);
      }
    } else {
      newLines.push(line);
    }
  });
  
  // Add new keys
  Object.keys(updates).forEach(key => {
    if (!updatedKeys.has(key)) {
      newLines.push(`${key}=${updates[key]}`);
    }
  });
  
  writeFileSync(envPath, newLines.join('\n'), 'utf8');
}

/**
 * Fix 1: Check Ollama
 */
async function fixOllama() {
  console.log('\n🔍 Fix 1: Checking Ollama...');
  
  const env = readEnvFile();
  
  // Check OLLAMA_BASE_URL
  if (!env.OLLAMA_BASE_URL) {
    console.log('  ⚠️ OLLAMA_BASE_URL not set');
    updateEnvFile({ OLLAMA_BASE_URL: 'http://localhost:11434' });
    fixes.applied.push('Set OLLAMA_BASE_URL to http://localhost:11434');
    console.log('  ✅ Set OLLAMA_BASE_URL');
  } else {
    console.log(`  ✅ OLLAMA_BASE_URL: ${env.OLLAMA_BASE_URL}`);
  }
  
  // Check OLLAMA_MODEL
  if (!env.OLLAMA_MODEL) {
    console.log('  ⚠️ OLLAMA_MODEL not set');
    updateEnvFile({ OLLAMA_MODEL: 'llama3.2' });
    fixes.applied.push('Set OLLAMA_MODEL to llama3.2');
    console.log('  ✅ Set OLLAMA_MODEL');
  } else {
    console.log(`  ✅ OLLAMA_MODEL: ${env.OLLAMA_MODEL}`);
  }
  
  // Test Ollama connection
  try {
    const baseUrl = env.OLLAMA_BASE_URL || 'http://localhost:11434';
    console.log(`  🔍 Testing Ollama connection to ${baseUrl}...`);
    
    // Try to check if Ollama is running (this is informational)
    console.log('  💡 To start Ollama: ollama serve');
    console.log('  💡 To test connection: curl http://localhost:11434/api/tags');
    fixes.skipped.push('Ollama connection test (requires Ollama to be running)');
  } catch (error) {
    console.log('  ⚠️ Could not test Ollama connection');
    fixes.skipped.push('Ollama connection test');
  }
}

/**
 * Fix 2: Check Supabase
 */
function fixSupabase() {
  console.log('\n🔍 Fix 2: Checking Supabase...');
  
  const env = readEnvFile();
  
  if (!env.SUPABASE_URL) {
    console.log('  ⚠️ SUPABASE_URL not set');
    console.log('  💡 Set SUPABASE_URL in .env file with your Supabase project URL');
    fixes.skipped.push('SUPABASE_URL (requires user input)');
  } else {
    console.log(`  ✅ SUPABASE_URL: ${env.SUPABASE_URL.substring(0, 30)}...`);
  }
  
  if (!env.SUPABASE_ANON_KEY) {
    console.log('  ⚠️ SUPABASE_ANON_KEY not set');
    console.log('  💡 Set SUPABASE_ANON_KEY in .env file with your Supabase anon key');
    fixes.skipped.push('SUPABASE_ANON_KEY (requires user input)');
  } else {
    console.log(`  ✅ SUPABASE_ANON_KEY: ${env.SUPABASE_ANON_KEY.substring(0, 20)}...`);
  }
  
  console.log('  💡 Verify Supabase project is active and accessible');
  console.log('  💡 Verify database tables are created');
}

/**
 * Fix 3: Check Porcupine
 */
function fixPorcupine() {
  console.log('\n🔍 Fix 3: Checking Porcupine...');
  
  // Check if package is installed
  try {
    const packageJson = JSON.parse(readFileSync(join(projectRoot, 'package.json'), 'utf8'));
    if (packageJson.dependencies && packageJson.dependencies['@picovoice/porcupine-node']) {
      console.log('  ✅ Porcupine package is installed');
      fixes.applied.push('Porcupine package verified');
    } else {
      console.log('  ⚠️ Porcupine package not in dependencies');
      console.log('  📦 Installing Porcupine...');
      try {
        execSync('npm install @picovoice/porcupine-node', { cwd: projectRoot, stdio: 'inherit' });
        fixes.applied.push('Installed @picovoice/porcupine-node');
        console.log('  ✅ Porcupine installed');
      } catch (error) {
        console.log('  ❌ Failed to install Porcupine');
        fixes.failed.push('Porcupine installation');
      }
    }
  } catch (error) {
    console.log('  ❌ Error checking Porcupine package');
    fixes.failed.push('Porcupine package check');
  }
  
  const env = readEnvFile();
  
  if (!env.PICOVOICE_ACCESS_KEY) {
    console.log('  ⚠️ PICOVOICE_ACCESS_KEY not set');
    console.log('  💡 Get your access key from: https://console.picovoice.ai/');
    console.log('  💡 Set PICOVOICE_ACCESS_KEY in .env file');
    fixes.skipped.push('PICOVOICE_ACCESS_KEY (requires user input)');
  } else {
    console.log(`  ✅ PICOVOICE_ACCESS_KEY: ${env.PICOVOICE_ACCESS_KEY.substring(0, 20)}...`);
  }
  
  if (!env.PORCUPINE_KEYWORD) {
    console.log('  ⚠️ PORCUPINE_KEYWORD not set');
    updateEnvFile({ PORCUPINE_KEYWORD: 'jarvis' });
    fixes.applied.push('Set PORCUPINE_KEYWORD to jarvis');
    console.log('  ✅ Set PORCUPINE_KEYWORD to jarvis');
  } else {
    console.log(`  ✅ PORCUPINE_KEYWORD: ${env.PORCUPINE_KEYWORD}`);
  }
  
  if (!env.PORCUPINE_SENSITIVITY) {
    console.log('  ⚠️ PORCUPINE_SENSITIVITY not set');
    updateEnvFile({ PORCUPINE_SENSITIVITY: '0.5' });
    fixes.applied.push('Set PORCUPINE_SENSITIVITY to 0.5');
    console.log('  ✅ Set PORCUPINE_SENSITIVITY to 0.5');
  } else {
    console.log(`  ✅ PORCUPINE_SENSITIVITY: ${env.PORCUPINE_SENSITIVITY}`);
  }
}

/**
 * Fix 4: Check Cartesia
 */
function fixCartesia() {
  console.log('\n🔍 Fix 4: Checking Cartesia...');
  
  const env = readEnvFile();
  
  if (!env.CARTESIA_API_KEY) {
    console.log('  ⚠️ CARTESIA_API_KEY not set');
    console.log('  💡 Get your API key from: https://cartesia.ai/');
    console.log('  💡 Set CARTESIA_API_KEY in .env file');
    fixes.skipped.push('CARTESIA_API_KEY (requires user input)');
  } else {
    console.log(`  ✅ CARTESIA_API_KEY: ${env.CARTESIA_API_KEY.substring(0, 20)}...`);
  }
}

/**
 * Fix 5: Check Voice Bridge dependencies
 */
function fixVoiceBridge() {
  console.log('\n🔍 Fix 5: Checking Voice Bridge dependencies...');
  
  const env = readEnvFile();
  
  const issues = [];
  
  if (!env.CARTESIA_API_KEY) {
    issues.push('CARTESIA_API_KEY not set');
  }
  
  if (!env.OLLAMA_BASE_URL) {
    issues.push('OLLAMA_BASE_URL not set');
  }
  
  if (issues.length > 0) {
    console.log('  ⚠️ Voice Bridge dependencies missing:');
    issues.forEach(issue => console.log(`    - ${issue}`));
    console.log('  💡 Fix the above issues first');
    fixes.skipped.push('Voice Bridge (depends on Cartesia and Ollama)');
  } else {
    console.log('  ✅ Voice Bridge dependencies configured');
    console.log('  💡 Ensure services are initialized in correct order');
  }
}

/**
 * Main execution
 */
async function main() {
  try {
    // Check .env file
    const envExists = checkEnvFile();
    
    // Apply all fixes
    await fixOllama();
    fixSupabase();
    fixPorcupine();
    fixCartesia();
    fixVoiceBridge();
    
    // Summary
    console.log('\n' + '='.repeat(70));
    console.log('📊 FIX SUMMARY');
    console.log('='.repeat(70));
    
    if (fixes.applied.length > 0) {
      console.log('\n✅ APPLIED FIXES:');
      fixes.applied.forEach(fix => console.log(`  - ${fix}`));
    }
    
    if (fixes.skipped.length > 0) {
      console.log('\n⚠️ SKIPPED (Requires user input):');
      fixes.skipped.forEach(skip => console.log(`  - ${skip}`));
    }
    
    if (fixes.failed.length > 0) {
      console.log('\n❌ FAILED:');
      fixes.failed.forEach(fail => console.log(`  - ${fail}`));
    }
    
    console.log('\n💡 Next steps:');
    console.log('  1. Set missing API keys in .env file');
    console.log('  2. Start Ollama: ollama serve');
    console.log('  3. Verify Supabase project is active');
    console.log('  4. Restart the app: npm run electron');
    
    console.log('\n✅ Auto-fix complete!');
    
  } catch (error) {
    console.error('\n❌ Error during auto-fix:', error);
    process.exit(1);
  }
}

main();

