/**
 * Verify Ollama Dependencies
 * Checks if all required dependencies for Ollama integration are installed
 */

import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

console.log('🔍 Verifying Ollama Dependencies...\n');

// Check Node.js version
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
console.log(`📦 Node.js Version: ${nodeVersion}`);

if (majorVersion < 22) {
  console.error('❌ Node.js version must be >= 22.0.0');
  process.exit(1);
} else {
  console.log('✅ Node.js version is compatible\n');
}

// Check package.json dependencies
console.log('📋 Checking npm dependencies...');
const packageJson = JSON.parse(readFileSync(join(rootDir, 'package.json'), 'utf8'));

const requiredDeps = {
  'electron': 'Electron framework',
  'electron-log': 'Logging for Electron',
  '@supabase/supabase-js': 'Supabase client (for memory)',
  'dotenv': 'Environment variables',
  'ws': 'WebSocket support'
};

const missingDeps = [];
const installedDeps = { ...packageJson.dependencies, ...packageJson.devDependencies };

for (const [dep, description] of Object.entries(requiredDeps)) {
  if (installedDeps[dep]) {
    console.log(`✅ ${dep} - ${description}`);
  } else {
    console.log(`❌ ${dep} - ${description} - MISSING`);
    missingDeps.push(dep);
  }
}

// Check native Node.js modules (built-in, no installation needed)
console.log('\n📦 Checking native Node.js modules...');
const nativeModules = [
  'events',
  'fs/promises',
  'path',
  'url',
  'stream',
  'http',
  'https'
];

// These are built-in, so we just verify they're available
try {
  await import('events');
  await import('fs/promises');
  await import('path');
  await import('url');
  await import('stream');
  console.log('✅ All native Node.js modules are available');
} catch (error) {
  console.error('❌ Error loading native modules:', error.message);
}

// Check if fetch API is available (Node.js 18+)
console.log('\n🌐 Checking fetch API...');
if (typeof fetch !== 'undefined') {
  console.log('✅ Fetch API is available (Node.js 18+)');
} else {
  console.error('❌ Fetch API is not available. Node.js 18+ required.');
  process.exit(1);
}

// Check if Ollama service files exist
console.log('\n📁 Checking Ollama service files...');
const serviceFiles = [
  'services/ai/agentic-ollama-service.js',
  'services/ai/ollama-embedding-service.js',
  'services/ai/ollama-vision-service.js',
  'services/ai/agentic-framework.js',
  'services/ai/query-classifier.js',
  'ipc/ollama-ipc-handlers.js'
];

let allFilesExist = true;
for (const file of serviceFiles) {
  const filePath = join(rootDir, file);
  if (existsSync(filePath)) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file} - MISSING`);
    allFilesExist = false;
  }
}

// Check Ollama server connection (optional)
console.log('\n🔌 Checking Ollama server connection...');
const ollamaBaseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';

try {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);
  
  const response = await fetch(`${ollamaBaseUrl}/api/tags`, {
    signal: controller.signal
  });
  
  clearTimeout(timeoutId);
  
  if (response.ok) {
    const data = await response.json();
    console.log(`✅ Ollama server is running at ${ollamaBaseUrl}`);
    if (data.models && data.models.length > 0) {
      console.log(`   Available models: ${data.models.map(m => m.name).join(', ')}`);
    } else {
      console.log('   ⚠️  No models installed. Install a model with: ollama pull llama3.1:8b');
    }
  } else {
    console.log(`⚠️  Ollama server responded with status ${response.status}`);
  }
} catch (error) {
  if (error.name === 'AbortError') {
    console.log(`⚠️  Ollama server connection timeout (${ollamaBaseUrl})`);
  } else {
    console.log(`⚠️  Ollama server not reachable at ${ollamaBaseUrl}`);
    console.log('   💡 Make sure Ollama is installed and running:');
    console.log('      - Download from: https://ollama.com/download');
    console.log('      - Start the server: ollama serve');
    console.log('      - Or it should start automatically');
  }
}

// Summary
console.log('\n' + '='.repeat(50));
console.log('📊 Summary:');

if (missingDeps.length === 0 && allFilesExist) {
  console.log('✅ All npm dependencies are installed');
} else {
  if (missingDeps.length > 0) {
    console.log(`❌ Missing dependencies: ${missingDeps.join(', ')}`);
    console.log(`   Run: npm install ${missingDeps.join(' ')}`);
  }
  if (!allFilesExist) {
    console.log('❌ Some service files are missing');
  }
}

console.log('\n💡 Note: Ollama server is a separate application, not an npm package.');
console.log('   Install it from: https://ollama.com/download');
console.log('='.repeat(50));

if (missingDeps.length > 0 || !allFilesExist) {
  process.exit(1);
}

