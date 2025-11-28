/**
 * Project Structure Verification Script
 * 
 * Verifies all files are in correct locations according to
 * docs/PROJECT-STRUCTURE-FILE-LOCATION-GUIDE.md
 * 
 * @module VerifyProjectStructure
 */

import { readFile, stat } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

const results = {
  passed: [],
  failed: [],
  warnings: [],
  filesToCheck: []
};

/**
 * Verify file locations according to guide
 */
async function verifyFileLocations() {
  console.log('🔍 Verifying Project Structure...\n');

  // Check 1: Preload files
  const preloadInSrc = existsSync(join(projectRoot, 'src', 'preload.cjs'));
  const preloadInRoot = existsSync(join(projectRoot, 'preload.cjs'));
  
  if (preloadInSrc) {
    results.passed.push('✅ preload.cjs exists in src/ (used by main.js)');
  } else {
    results.failed.push('❌ preload.cjs missing in src/');
  }
  
  if (preloadInRoot) {
    results.warnings.push('⚠️  preload.cjs also exists in root (may be duplicate)');
  }

  // Check 2: Audio processors in public/
  const captureInPublic = existsSync(join(projectRoot, 'public', 'audio-capture-processor.js'));
  const playbackInPublic = existsSync(join(projectRoot, 'public', 'audio-playback-processor.js'));
  
  if (captureInPublic) {
    results.passed.push('✅ audio-capture-processor.js exists in public/');
  } else {
    results.failed.push('❌ audio-capture-processor.js missing in public/');
  }
  
  if (playbackInPublic) {
    results.passed.push('✅ audio-playback-processor.js exists in public/');
  } else {
    results.failed.push('❌ audio-playback-processor.js missing in public/');
  }

  // Check 3: IPC handlers in ipc/
  const ipcIndex = existsSync(join(projectRoot, 'ipc', 'index.js'));
  const ollamaIPC = existsSync(join(projectRoot, 'ipc', 'ollama-ipc-handlers.js'));
  
  if (ipcIndex) {
    results.passed.push('✅ ipc/index.js exists');
  } else {
    results.failed.push('❌ ipc/index.js missing');
  }
  
  if (ollamaIPC) {
    results.passed.push('✅ ipc/ollama-ipc-handlers.js exists');
  } else {
    results.failed.push('❌ ipc/ollama-ipc-handlers.js missing');
  }

  // Check 4: Services in services/
  const ollamaService = existsSync(join(projectRoot, 'services', 'ai', 'agentic-ollama-service.js'));
  const voiceBridge = existsSync(join(projectRoot, 'services', 'ai', 'voice-bridge-service.js'));
  const memoryService = existsSync(join(projectRoot, 'services', 'memory', 'integrated-memory-service.js'));
  
  if (ollamaService) {
    results.passed.push('✅ services/ai/agentic-ollama-service.js exists');
  } else {
    results.failed.push('❌ services/ai/agentic-ollama-service.js missing');
  }
  
  if (voiceBridge) {
    results.passed.push('✅ services/ai/voice-bridge-service.js exists');
  } else {
    results.failed.push('❌ services/ai/voice-bridge-service.js missing');
  }
  
  if (memoryService) {
    results.passed.push('✅ services/memory/integrated-memory-service.js exists');
  } else {
    results.failed.push('❌ services/memory/integrated-memory-service.js missing');
  }

  // Check 5: Main.js in src/
  const mainJs = existsSync(join(projectRoot, 'src', 'main.js'));
  if (mainJs) {
    results.passed.push('✅ src/main.js exists');
  } else {
    results.failed.push('❌ src/main.js missing');
  }

  // Check 6: Renderer in public/
  const renderer = existsSync(join(projectRoot, 'public', 'renderer.js'));
  if (renderer) {
    results.passed.push('✅ public/renderer.js exists');
  } else {
    results.failed.push('❌ public/renderer.js missing');
  }

  // Check 7: Documentation in docs/
  const projectGuide = existsSync(join(projectRoot, 'docs', 'PROJECT-STRUCTURE-FILE-LOCATION-GUIDE.md'));
  if (projectGuide) {
    results.passed.push('✅ docs/PROJECT-STRUCTURE-FILE-LOCATION-GUIDE.md exists');
  } else {
    results.failed.push('❌ docs/PROJECT-STRUCTURE-FILE-LOCATION-GUIDE.md missing');
  }
}

/**
 * Verify import paths in main.js
 */
async function verifyImportPaths() {
  console.log('\n🔍 Verifying Import Paths...\n');
  
  try {
    const mainJs = await readFile(join(projectRoot, 'src', 'main.js'), 'utf8');
    
    // Check service imports
    if (mainJs.includes("from '../services/")) {
      results.passed.push('✅ main.js uses correct relative paths to services/');
    } else {
      results.failed.push('❌ main.js import paths may be incorrect');
    }
    
    // Check IPC imports
    if (mainJs.includes("from '../ipc/")) {
      results.passed.push('✅ main.js uses correct relative paths to ipc/');
    } else {
      results.failed.push('❌ main.js IPC import paths may be incorrect');
    }
    
    // Check utils imports
    if (mainJs.includes("from '../utils/")) {
      results.passed.push('✅ main.js uses correct relative paths to utils/');
    } else {
      results.failed.push('❌ main.js utils import paths may be incorrect');
    }
    
  } catch (error) {
    results.failed.push(`❌ Error checking import paths: ${error.message}`);
  }
}

/**
 * Verify Ollama integration
 */
async function verifyOllamaIntegration() {
  console.log('\n🔍 Verifying Ollama Integration...\n');
  
  const checks = [
    { file: 'src/main.js', pattern: 'initializeOllama', name: 'Ollama initialization' },
    { file: 'src/main.js', pattern: 'services.ollama', name: 'Ollama service storage' },
    { file: 'ipc/ollama-ipc-handlers.js', pattern: 'setupOllamaIPC', name: 'IPC handler setup' },
    { file: 'src/preload.cjs', pattern: 'ollamaAPI', name: 'Preload API exposure' },
    { file: 'services/ai/agentic-ollama-service.js', pattern: 'AgenticOllamaService', name: 'Service class' }
  ];
  
  for (const check of checks) {
    try {
      const content = await readFile(join(projectRoot, check.file), 'utf8');
      if (content.includes(check.pattern)) {
        results.passed.push(`✅ ${check.name} verified in ${check.file}`);
      } else {
        results.failed.push(`❌ ${check.name} not found in ${check.file}`);
      }
    } catch (error) {
      results.failed.push(`❌ Error checking ${check.file}: ${error.message}`);
    }
  }
}

/**
 * Print summary
 */
function printSummary() {
  console.log('\n' + '='.repeat(80));
  console.log('📊 PROJECT STRUCTURE VERIFICATION SUMMARY');
  console.log('='.repeat(80));
  
  console.log(`\n✅ Passed: ${results.passed.length}`);
  console.log(`❌ Failed: ${results.failed.length}`);
  console.log(`⚠️  Warnings: ${results.warnings.length}`);
  
  if (results.passed.length > 0) {
    console.log('\n✅ PASSED CHECKS:');
    results.passed.forEach(check => console.log(`   ${check}`));
  }
  
  if (results.failed.length > 0) {
    console.log('\n❌ FAILED CHECKS:');
    results.failed.forEach(check => console.log(`   ${check}`));
  }
  
  if (results.warnings.length > 0) {
    console.log('\n⚠️  WARNINGS:');
    results.warnings.forEach(check => console.log(`   ${check}`));
  }
  
  console.log('\n' + '='.repeat(80));
  
  const totalChecks = results.passed.length + results.failed.length;
  const passRate = totalChecks > 0 ? ((results.passed.length / totalChecks) * 100).toFixed(1) : 0;
  
  console.log(`\n📈 Overall Pass Rate: ${passRate}%`);
  
  if (results.failed.length === 0) {
    console.log('\n🎉 SUCCESS: All files are in correct locations!');
  } else {
    console.log('\n⚠️  ATTENTION: Some files may need to be moved or fixed.');
  }
  
  console.log('='.repeat(80) + '\n');
}

/**
 * Main verification function
 */
async function verifyProjectStructure() {
  await verifyFileLocations();
  await verifyImportPaths();
  await verifyOllamaIntegration();
  printSummary();
  
  return {
    passed: results.passed.length,
    failed: results.failed.length,
    warnings: results.warnings.length,
    results
  };
}

// Run if called directly
verifyProjectStructure()
  .then((summary) => {
    process.exit(summary.failed > 0 ? 1 : 0);
  })
  .catch((error) => {
    console.error('❌ Verification failed:', error);
    process.exit(1);
  });

export { verifyProjectStructure };
