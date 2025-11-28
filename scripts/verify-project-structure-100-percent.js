/**
 * Comprehensive Project Structure Verification Script
 * 
 * Verifies that ALL files match docs/PROJECT-STRUCTURE-FILE-LOCATION-GUIDE.md
 * 
 * @module VerifyProjectStructure
 */

import { readFileSync, existsSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

const results = {
  rootFiles: { status: 'pending', details: [], issues: [] },
  srcFiles: { status: 'pending', details: [], issues: [] },
  ipcHandlers: { status: 'pending', details: [], issues: [] },
  services: { status: 'pending', details: [], issues: [] },
  publicFiles: { status: 'pending', details: [], issues: [] },
  docs: { status: 'pending', details: [], issues: [] },
  imports: { status: 'pending', details: [], issues: [] },
  overall: { status: 'pending', score: 0, total: 0 }
};

/**
 * Verify Root Level Files
 */
function verifyRootFiles() {
  console.log('\n🔍 Verifying Root Level Files...');
  
  const requiredRootFiles = [
    '.cursorrules',
    '.gitignore',
    '.gitattributes',
    '.npmrc',
    'package.json',
    'eslint.config.js',
    'jest.config.js',
    'README.md',
    'preload.cjs',
    'preload.js'
  ];
  
  let found = 0;
  let missing = [];
  
  requiredRootFiles.forEach(file => {
    const path = join(projectRoot, file);
    if (existsSync(path)) {
      found++;
      results.rootFiles.details.push(`✅ ${file}`);
    } else {
      missing.push(file);
      results.rootFiles.issues.push(`❌ Missing: ${file}`);
      results.rootFiles.details.push(`❌ ${file} - MISSING`);
    }
  });
  
  results.rootFiles.status = missing.length === 0 ? '✅ PASS' : '⚠️ PARTIAL';
  results.overall.total += requiredRootFiles.length;
  results.overall.score += found;
}

/**
 * Verify src/ Files
 */
function verifySrcFiles() {
  console.log('\n🔍 Verifying src/ Files...');
  
  const requiredSrcFiles = [
    'src/main.js',
    'src/preload.cjs',
    'src/preload.js'
  ];
  
  let found = 0;
  let missing = [];
  
  requiredSrcFiles.forEach(file => {
    const path = join(projectRoot, file);
    if (existsSync(path)) {
      found++;
      results.srcFiles.details.push(`✅ ${file}`);
    } else {
      missing.push(file);
      results.srcFiles.issues.push(`❌ Missing: ${file}`);
      results.srcFiles.details.push(`❌ ${file} - MISSING`);
    }
  });
  
  // Check for files that should NOT be in src/
  const forbiddenInSrc = [
    'src/services/',
    'src/ipc/'
  ];
  
  forbiddenInSrc.forEach(path => {
    const fullPath = join(projectRoot, path);
    if (existsSync(fullPath)) {
      results.srcFiles.issues.push(`⚠️ Should not exist: ${path}`);
    }
  });
  
  results.srcFiles.status = missing.length === 0 ? '✅ PASS' : '⚠️ PARTIAL';
  results.overall.total += requiredSrcFiles.length;
  results.overall.score += found;
}

/**
 * Verify IPC Handlers
 */
function verifyIPCHandlers() {
  console.log('\n🔍 Verifying IPC Handlers...');
  
  const requiredHandlers = [
    'ipc/index.js',
    'ipc/ollama-ipc-handlers.js',
    'ipc/cartesia-ipc-handlers.js',
    'ipc/voice-bridge-ipc-handlers.js',
    'ipc/supabase-ipc-handlers.js',
    'ipc/system-control-ipc-handlers.js',
    'ipc/porcupine-ipc-handlers.js'
  ];
  
  let found = 0;
  let missing = [];
  
  requiredHandlers.forEach(file => {
    const path = join(projectRoot, file);
    if (existsSync(path)) {
      found++;
      // Check naming convention
      if (file.includes('-ipc-handlers.js') || file === 'ipc/index.js' || file === 'ipc/ipc-utils.js') {
        results.ipcHandlers.details.push(`✅ ${file}`);
      } else {
        results.ipcHandlers.issues.push(`⚠️ Naming convention: ${file}`);
        results.ipcHandlers.details.push(`⚠️ ${file} - Check naming`);
      }
    } else {
      missing.push(file);
      results.ipcHandlers.issues.push(`❌ Missing: ${file}`);
      results.ipcHandlers.details.push(`❌ ${file} - MISSING`);
    }
  });
  
  results.ipcHandlers.status = missing.length === 0 ? '✅ PASS' : '⚠️ PARTIAL';
  results.overall.total += requiredHandlers.length;
  results.overall.score += found;
}

/**
 * Verify Services
 */
function verifyServices() {
  console.log('\n🔍 Verifying Services...');
  
  const requiredServices = [
    'services/ai/agentic-ollama-service.js',
    'services/ai/voice-bridge-service.js',
    'services/cartesia/bidirectional-client.js',
    'services/memory/integrated-memory-service.js',
    'services/memory/conversation-memory-service.js',
    'services/memory/supabase-client.js',
    'services/hardware/porcupineWakeWord.js',
    'services/system-control/index.js'
  ];
  
  let found = 0;
  let missing = [];
  
  requiredServices.forEach(file => {
    const path = join(projectRoot, file);
    if (existsSync(path)) {
      found++;
      results.services.details.push(`✅ ${file}`);
    } else {
      missing.push(file);
      results.services.issues.push(`❌ Missing: ${file}`);
      results.services.details.push(`❌ ${file} - MISSING`);
    }
  });
  
  // Check that services are NOT in src/services/
  const forbiddenPath = join(projectRoot, 'src/services');
  if (existsSync(forbiddenPath)) {
    results.services.issues.push(`⚠️ Services should not be in src/services/`);
  }
  
  results.services.status = missing.length === 0 ? '✅ PASS' : '⚠️ PARTIAL';
  results.overall.total += requiredServices.length;
  results.overall.score += found;
}

/**
 * Verify Public Files
 */
function verifyPublicFiles() {
  console.log('\n🔍 Verifying public/ Files...');
  
  const requiredPublicFiles = [
    'public/index.html',
    'public/renderer.js',
    'public/styles.css'
  ];
  
  let found = 0;
  let missing = [];
  
  requiredPublicFiles.forEach(file => {
    const path = join(projectRoot, file);
    if (existsSync(path)) {
      found++;
      results.publicFiles.details.push(`✅ ${file}`);
    } else {
      missing.push(file);
      results.publicFiles.issues.push(`❌ Missing: ${file}`);
      results.publicFiles.details.push(`❌ ${file} - MISSING`);
    }
  });
  
  results.publicFiles.status = missing.length === 0 ? '✅ PASS' : '⚠️ PARTIAL';
  results.overall.total += requiredPublicFiles.length;
  results.overall.score += found;
}

/**
 * Verify Documentation
 */
function verifyDocs() {
  console.log('\n🔍 Verifying Documentation...');
  
  const requiredDocs = [
    'docs/PROJECT-STRUCTURE-FILE-LOCATION-GUIDE.md',
    'docs/OLLAMA_FULL_INTEGRATION_VERIFIED.md'
  ];
  
  let found = 0;
  let missing = [];
  
  requiredDocs.forEach(file => {
    const path = join(projectRoot, file);
    if (existsSync(path)) {
      found++;
      results.docs.details.push(`✅ ${file}`);
    } else {
      missing.push(file);
      results.docs.issues.push(`❌ Missing: ${file}`);
      results.docs.details.push(`❌ ${file} - MISSING`);
    }
  });
  
  results.docs.status = missing.length === 0 ? '✅ PASS' : '⚠️ PARTIAL';
  results.overall.total += requiredDocs.length;
  results.overall.score += found;
}

/**
 * Verify Import Paths
 */
function verifyImports() {
  console.log('\n🔍 Verifying Import Paths...');
  
  try {
    const mainJsPath = join(projectRoot, 'src/main.js');
    if (existsSync(mainJsPath)) {
      const content = readFileSync(mainJsPath, 'utf-8');
      
      // Check for correct relative paths
      const correctPatterns = [
        /from ['"]\.\.\/services\//,
        /from ['"]\.\.\/ipc\//,
        /from ['"]\.\.\/utils\//
      ];
      
      const incorrectPatterns = [
        /from ['"]\.\/services\//,
        /from ['"]\.\/ipc\//,
        /from ['"]services\//,
        /from ['"]ipc\//
      ];
      
      let correct = 0;
      let incorrect = 0;
      
      correctPatterns.forEach(pattern => {
        if (pattern.test(content)) {
          correct++;
          results.imports.details.push(`✅ Correct import pattern found`);
        }
      });
      
      incorrectPatterns.forEach(pattern => {
        if (pattern.test(content)) {
          incorrect++;
          results.imports.issues.push(`❌ Incorrect import pattern found`);
        }
      });
      
      if (incorrect === 0 && correct > 0) {
        results.imports.status = '✅ PASS';
        results.imports.details.push(`✅ All import paths correct in src/main.js`);
      } else {
        results.imports.status = '⚠️ PARTIAL';
      }
      
      results.overall.total += 1;
      results.overall.score += incorrect === 0 ? 1 : 0;
    } else {
      results.imports.status = '❌ FAIL';
      results.imports.issues.push('❌ src/main.js not found');
    }
  } catch (error) {
    results.imports.status = '❌ FAIL';
    results.imports.issues.push(`❌ Error: ${error.message}`);
  }
}

/**
 * Print Results
 */
function printResults() {
  console.log('\n' + '='.repeat(80));
  console.log('📊 PROJECT STRUCTURE VERIFICATION RESULTS');
  console.log('='.repeat(80));
  
  for (const [name, result] of Object.entries(results)) {
    if (name === 'overall') continue;
    
    console.log(`\n${name.toUpperCase()}: ${result.status}`);
    if (result.details.length > 0) {
      result.details.forEach(detail => {
        console.log(`  ${detail}`);
      });
    }
    if (result.issues.length > 0) {
      console.log('\n  Issues:');
      result.issues.forEach(issue => {
        console.log(`  ${issue}`);
      });
    }
  }
  
  console.log('\n' + '='.repeat(80));
  console.log('\nOVERALL SCORE:');
  const percentage = results.overall.total > 0 
    ? ((results.overall.score / results.overall.total) * 100).toFixed(1)
    : 0;
  console.log(`  ${results.overall.score}/${results.overall.total} checks passed (${percentage}%)`);
  
  if (percentage === 100) {
    results.overall.status = '✅ 100% COMPLETE';
    console.log('\n✅ ALL CHECKS PASSED - Project structure is 100% correct!');
  } else if (percentage >= 90) {
    results.overall.status = '⚠️ MOSTLY COMPLETE';
    console.log('\n⚠️ MOSTLY COMPLETE - Review issues above');
  } else {
    results.overall.status = '❌ NEEDS WORK';
    console.log('\n❌ NEEDS WORK - Review issues above');
  }
  
  console.log('='.repeat(80) + '\n');
}

/**
 * Main execution
 */
async function main() {
  console.log('🚀 Starting Project Structure Verification...\n');
  
  verifyRootFiles();
  verifySrcFiles();
  verifyIPCHandlers();
  verifyServices();
  verifyPublicFiles();
  verifyDocs();
  verifyImports();
  
  printResults();
  
  // Exit with appropriate code
  const percentage = results.overall.total > 0 
    ? ((results.overall.score / results.overall.total) * 100)
    : 0;
  process.exit(percentage === 100 ? 0 : 1);
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(error => {
    console.error('❌ Verification failed:', error);
    process.exit(1);
  });
}

export { verifyRootFiles, verifySrcFiles, verifyIPCHandlers, verifyServices, verifyPublicFiles, verifyDocs, verifyImports };
