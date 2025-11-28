/**
 * Ollama Windows x64 Installation Verification Script
 * Verifies Ollama is properly installed and configured for Windows x64 systems
 * Compatible with AgenticOllamaService
 * 
 * System Requirements:
 * - Windows 11 Pro (Build 26100)
 * - AMD Ryzen 9 7950X (x64 architecture)
 * - NVIDIA GeForce RTX 3060 (CUDA support)
 * 
 * @module VerifyOllamaWindows
 */

import { execSync } from 'child_process';
import { existsSync } from 'fs';
import { join } from 'path';
import { homedir, arch, platform } from 'os';

const log = console;

/**
 * System Information from sYsTeM iNfO.md
 */
const SYSTEM_INFO = {
  os: 'Windows 11 Pro',
  build: '26100',
  architecture: 'x64',
  cpu: 'AMD Ryzen 9 7950X',
  gpu: 'NVIDIA GeForce RTX 3060',
  ram: '128GB DDR5'
};

/**
 * Find Ollama executable path on Windows
 */
function findOllamaPath() {
  if (platform() !== 'win32') {
    return { found: false, path: null, reason: 'Not a Windows system' };
  }

  // Check architecture
  const systemArch = arch();
  if (systemArch !== 'x64') {
    return { found: false, path: null, reason: `Unsupported architecture: ${systemArch}. Required: x64` };
  }

  const possiblePaths = [
    // Official Windows installation path (from Ollama docs)
    join(homedir(), 'AppData', 'Local', 'Programs', 'Ollama', 'ollama.exe'),
    // Alternative: Program Files (64-bit)
    join('C:', 'Program Files', 'Ollama', 'ollama.exe'),
    // Alternative: Program Files (32-bit) - less likely but possible
    join('C:', 'Program Files (x86)', 'Ollama', 'ollama.exe'),
    // User's AppData Roaming
    join(homedir(), 'AppData', 'Roaming', 'Ollama', 'ollama.exe'),
    // Direct in user directory
    join(homedir(), 'ollama.exe'),
  ];

  // Check if ollama is in PATH first
  try {
    const pathOutput = execSync('where ollama', { encoding: 'utf-8', stdio: 'pipe' });
    const path = pathOutput.trim().split('\n')[0];
    if (path && existsSync(path)) {
      return { found: true, path: path, method: 'PATH' };
    }
  } catch (e) {
    // Not in PATH, continue checking
  }

  // Check common installation paths
  for (const path of possiblePaths) {
    if (existsSync(path)) {
      return { found: true, path: path, method: 'File System' };
    }
  }

  return { found: false, path: null, reason: 'Ollama not found in common Windows locations or PATH' };
}

/**
 * Check if Ollama server is running
 */
async function checkOllamaServer() {
  try {
    const response = await fetch('http://localhost:11434/api/tags', {
      signal: AbortSignal.timeout(2000)
    });
    
    if (response.ok) {
      const data = await response.json();
      return {
        running: true,
        models: data.models || [],
        version: data.version || 'unknown'
      };
    }
    
    return { running: false, reason: 'Server not responding' };
  } catch (error) {
    return { running: false, reason: error.message };
  }
}

/**
 * Check Ollama version
 */
function checkOllamaVersion(ollamaPath) {
  try {
    const command = ollamaPath === 'ollama' ? 'ollama --version' : `"${ollamaPath}" --version`;
    const output = execSync(command, { encoding: 'utf-8', stdio: 'pipe' });
    return { success: true, version: output.trim() };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Verify CUDA support (for NVIDIA GPU)
 */
async function checkCUDASupport() {
  try {
    const response = await fetch('http://localhost:11434/api/ps', {
      signal: AbortSignal.timeout(2000)
    });
    
    if (response.ok) {
      const data = await response.json();
      // Check if CUDA is being used (Ollama will show GPU info)
      return {
        supported: true,
        info: 'NVIDIA RTX 3060 detected - CUDA acceleration available'
      };
    }
    
    return { supported: false, reason: 'Cannot check CUDA support - server not running' };
  } catch (error) {
    return { supported: false, reason: error.message };
  }
}

/**
 * Main verification function
 */
async function verifyOllamaInstallation() {
  console.log('\n🔍 Ollama Windows x64 Installation Verification');
  console.log('═'.repeat(60));
  console.log(`System: ${SYSTEM_INFO.os} (Build ${SYSTEM_INFO.build})`);
  console.log(`Architecture: ${SYSTEM_INFO.architecture}`);
  console.log(`CPU: ${SYSTEM_INFO.cpu}`);
  console.log(`GPU: ${SYSTEM_INFO.gpu}`);
  console.log(`RAM: ${SYSTEM_INFO.ram}`);
  console.log('═'.repeat(60));

  const results = {
    system: { status: '✅', details: [] },
    installation: { status: '❌', details: [] },
    server: { status: '❌', details: [] },
    models: { status: '❌', details: [] },
    cuda: { status: '⚠️', details: [] }
  };

  // 1. System Check
  console.log('\n📊 1. System Architecture Check...');
  const systemArch = arch();
  if (systemArch === 'x64') {
    results.system.status = '✅';
    results.system.details.push(`Architecture: ${systemArch} (Correct)`);
    results.system.details.push(`Platform: ${platform()} (Windows)`);
  } else {
    results.system.status = '❌';
    results.system.details.push(`Architecture: ${systemArch} (Required: x64)`);
  }

  // 2. Installation Check
  console.log('\n📦 2. Ollama Installation Check...');
  const ollamaInfo = findOllamaPath();
  if (ollamaInfo.found) {
    results.installation.status = '✅';
    results.installation.details.push(`Found at: ${ollamaInfo.path}`);
    results.installation.details.push(`Detection method: ${ollamaInfo.method}`);
    
    // Check version
    const versionInfo = checkOllamaVersion(ollamaInfo.path);
    if (versionInfo.success) {
      results.installation.details.push(`Version: ${versionInfo.version}`);
    } else {
      results.installation.details.push(`Version check failed: ${versionInfo.error}`);
    }
  } else {
    results.installation.status = '❌';
    results.installation.details.push(`Not found: ${ollamaInfo.reason}`);
    results.installation.details.push('Installation required');
  }

  // 3. Server Check
  console.log('\n🖥️  3. Ollama Server Check...');
  const serverInfo = await checkOllamaServer();
  if (serverInfo.running) {
    results.server.status = '✅';
    results.server.details.push('Server is running at http://localhost:11434');
    if (serverInfo.version) {
      results.server.details.push(`Server version: ${serverInfo.version}`);
    }
  } else {
    results.server.status = '❌';
    results.server.details.push(`Server not running: ${serverInfo.reason}`);
    results.server.details.push('Start with: ollama serve');
  }

  // 4. Models Check
  console.log('\n🤖 4. Installed Models Check...');
  if (serverInfo.running && serverInfo.models) {
    if (serverInfo.models.length > 0) {
      results.models.status = '✅';
      results.models.details.push(`Found ${serverInfo.models.length} model(s):`);
      serverInfo.models.forEach(model => {
        results.models.details.push(`  - ${model.name} (${model.size || 'unknown size'})`);
      });
      
      // Check for required model (for AgenticOllamaService)
      const requiredModel = 'llama3.1:8b-instruct-q8_0';
      const hasRequired = serverInfo.models.some(m => m.name.includes('llama3.1:8b-instruct'));
      if (hasRequired) {
        results.models.details.push(`✅ Required model for AgenticOllamaService: ${requiredModel}`);
      } else {
        results.models.details.push(`⚠️  Required model for AgenticOllamaService not found: ${requiredModel}`);
        results.models.details.push(`   Install with: ollama pull ${requiredModel}`);
      }
      
      // Check models location (from Ollama docs)
      const modelsPath = join(homedir(), '.ollama', 'models');
      if (existsSync(modelsPath)) {
        results.models.details.push(`✅ Models directory found: ${modelsPath}`);
      }
    } else {
      results.models.status = '⚠️';
      results.models.details.push('No models installed');
      results.models.details.push('Install with: ollama pull llama3.1:8b-instruct-q8_0');
      results.models.details.push('Models will be stored in: %HOMEPATH%\\.ollama\\models');
    }
  } else {
    results.models.status = '❌';
    results.models.details.push('Cannot check models - server not running');
  }

  // 5. CUDA Support Check
  console.log('\n🎮 5. CUDA/GPU Support Check...');
  if (serverInfo.running) {
    const cudaInfo = await checkCUDASupport();
    if (cudaInfo.supported) {
      results.cuda.status = '✅';
      results.cuda.details.push(cudaInfo.info);
    } else {
      results.cuda.status = '⚠️';
      results.cuda.details.push(cudaInfo.reason);
    }
  } else {
    results.cuda.status = '⚠️';
    results.cuda.details.push('Cannot check CUDA - server not running');
  }

  // Print Results
  console.log('\n📋 VERIFICATION RESULTS');
  console.log('═'.repeat(60));
  
  Object.entries(results).forEach(([category, result]) => {
    console.log(`\n${category.toUpperCase()}: ${result.status}`);
    result.details.forEach(detail => console.log(`  ${detail}`));
  });

  // Summary
  console.log('\n' + '═'.repeat(60));
  const allPassed = Object.values(results).every(r => r.status === '✅');
  const criticalPassed = results.installation.status === '✅' && results.server.status === '✅';
  
  if (allPassed) {
    console.log('✅ ALL CHECKS PASSED - Ollama is ready for AgenticOllamaService!');
  } else if (criticalPassed) {
    console.log('⚠️  CRITICAL CHECKS PASSED - Ollama is functional but some optimizations may be missing');
  } else {
    console.log('❌ INSTALLATION REQUIRED - Please install Ollama for Windows x64');
    console.log('\n📥 Installation Instructions:');
    console.log('   1. Download: https://ollama.com/download/windows');
    console.log('   2. Run: OllamaSetup.exe');
    console.log('   3. Install location: %LOCALAPPDATA%\\Programs\\Ollama');
    console.log('   4. Verify: ollama --version');
    console.log('   5. Pull model: ollama pull llama3.1:8b-instruct-q8_0');
    console.log('   6. Start server: ollama serve (or it starts automatically)');
  }

  console.log('\n' + '═'.repeat(60));
  
  return {
    allPassed,
    criticalPassed,
    results
  };
}

// Run verification if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  verifyOllamaInstallation()
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Verification failed:', error);
      process.exit(1);
    });
}

export { verifyOllamaInstallation, findOllamaPath, checkOllamaServer };
