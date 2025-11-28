/**
 * Integration Verification Script
 * Verifies that UI, frontend, and backend are properly integrated, bridged, and connected
 */

import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

const issues = [];
const warnings = [];
const successes = [];

/**
 * Check if a file exists
 */
function checkFile(path, description) {
  const fullPath = join(projectRoot, path);
  if (existsSync(fullPath)) {
    successes.push(`✅ ${description}: ${path}`);
    return true;
  } else {
    issues.push(`❌ ${description}: ${path} NOT FOUND`);
    return false;
  }
}

/**
 * Check if a string exists in a file
 */
function checkInFile(filePath, searchString, description, required = true) {
  const fullPath = join(projectRoot, filePath);
  if (!existsSync(fullPath)) {
    if (required) {
      issues.push(`❌ ${description}: File ${filePath} not found`);
    } else {
      warnings.push(`⚠️  ${description}: File ${filePath} not found`);
    }
    return false;
  }

  try {
    const content = readFileSync(fullPath, 'utf-8');
    if (content.includes(searchString)) {
      successes.push(`✅ ${description}: Found in ${filePath}`);
      return true;
    } else {
      if (required) {
        issues.push(`❌ ${description}: Not found in ${filePath}`);
      } else {
        warnings.push(`⚠️  ${description}: Not found in ${filePath}`);
      }
      return false;
    }
  } catch (error) {
    if (required) {
      issues.push(`❌ ${description}: Error reading ${filePath}: ${error.message}`);
    } else {
      warnings.push(`⚠️  ${description}: Error reading ${filePath}: ${error.message}`);
    }
    return false;
  }
}

/**
 * Verify preload script exposes all required APIs
 */
function verifyPreloadAPIs() {
  console.log('\n📋 Verifying Preload Script APIs...');
  
  const requiredAPIs = [
    'voiceAPI',
    'ollamaAPI',
    'cartesiaAPI',
    'memoryAPI',
    'systemAPI',
    'windowAPI',
    'wakeWordAPI',
    'voiceBridgeAPI',
    'visionAPI',
    'systemControlAPI',
    'vadAPI',
    'configAPI',
    'blenderAPI',
    'dockerAPI',
    'googleHomeAPI',
    'mcpAPI',
    'settingsAPI',
    'envAPI'
  ];

  const preloadPath = 'src/preload.cjs';
  const content = readFileSync(join(projectRoot, preloadPath), 'utf-8');

  requiredAPIs.forEach(api => {
    const pattern = `contextBridge.exposeInMainWorld('${api}'`;
    if (content.includes(pattern)) {
      successes.push(`✅ Preload API: ${api} exposed`);
    } else {
      issues.push(`❌ Preload API: ${api} NOT exposed`);
    }
  });
}

/**
 * Verify main.js initialization order
 */
function verifyMainInitialization() {
  console.log('\n📋 Verifying Main Process Initialization...');
  
  const mainPath = 'src/main.js';
  const content = readFileSync(join(projectRoot, mainPath), 'utf-8');

  // Check Phase 1 registration happens before window creation
  const phase1Index = content.indexOf('registerAllHandlersPhase1');
  const windowCreateIndex = content.indexOf('createMainWindow()');
  
  if (phase1Index !== -1 && windowCreateIndex !== -1) {
    if (phase1Index < windowCreateIndex) {
      successes.push('✅ Phase 1 IPC registration happens before window creation');
    } else {
      issues.push('❌ Phase 1 IPC registration should happen BEFORE window creation');
    }
  }

  // Check Phase 2 injection happens after service initialization
  const phase2Index = content.indexOf('injectServicesPhase2');
  const serviceInitIndex = content.indexOf('initializeCoreServices');
  
  if (phase2Index !== -1 && serviceInitIndex !== -1) {
    // Phase 2 should be inside initializeCoreServices, after services are created
    const phase2AfterInit = content.indexOf('initializeCoreServices') < content.indexOf('injectServicesPhase2');
    if (phase2AfterInit) {
      successes.push('✅ Phase 2 service injection happens after service initialization');
    } else {
      issues.push('❌ Phase 2 service injection should happen AFTER service initialization');
    }
  }

  // Check preload path
  if (content.includes("preload: path.join(__dirname, 'preload.cjs')")) {
    successes.push('✅ Preload path is correct (relative to src/)');
  } else if (content.includes("preload: path.join(__dirname, '../preload.cjs')")) {
    warnings.push('⚠️  Preload path uses ../preload.cjs (root) instead of preload.cjs (src/)');
  } else {
    issues.push('❌ Preload path not found or incorrect');
  }
}

/**
 * Verify frontend uses correct APIs
 */
function verifyFrontendAPIs() {
  console.log('\n📋 Verifying Frontend API Usage...');
  
  const rendererPath = 'public/renderer.js';
  const content = readFileSync(join(projectRoot, rendererPath), 'utf-8');

  // Check critical APIs are used
  const criticalAPIs = [
    'window.voiceAPI',
    'window.windowAPI',
    'window.ollamaAPI'
  ];

  criticalAPIs.forEach(api => {
    if (content.includes(api)) {
      successes.push(`✅ Frontend uses: ${api}`);
    } else {
      warnings.push(`⚠️  Frontend may not use: ${api}`);
    }
  });
}

/**
 * Verify HTML loads scripts correctly
 */
function verifyHTMLScripts() {
  console.log('\n📋 Verifying HTML Script Loading...');
  
  const htmlPath = 'public/index.html';
  const content = readFileSync(join(projectRoot, htmlPath), 'utf-8');

  // Check renderer.js is loaded
  if (content.includes('renderer.js')) {
    successes.push('✅ HTML loads renderer.js');
  } else {
    issues.push('❌ HTML does not load renderer.js');
  }

  // Check renderer.js is loaded last (after debuggers)
  const rendererIndex = content.indexOf('renderer.js');
  const debuggerIndex = content.lastIndexOf('debuggers/');
  
  if (rendererIndex > debuggerIndex) {
    successes.push('✅ renderer.js loads after debuggers (correct order)');
  } else {
    warnings.push('⚠️  renderer.js should load after debuggers');
  }
}

/**
 * Verify IPC handlers are registered
 */
function verifyIPCHandlers() {
  console.log('\n📋 Verifying IPC Handler Registration...');
  
  const indexPath = 'ipc/index.js';
  const content = readFileSync(join(projectRoot, indexPath), 'utf-8');

  // Check two-phase registration functions exist
  if (content.includes('registerAllHandlersPhase1')) {
    successes.push('✅ Phase 1 registration function exists');
  } else {
    issues.push('❌ Phase 1 registration function missing');
  }

  if (content.includes('injectServicesPhase2')) {
    successes.push('✅ Phase 2 injection function exists');
  } else {
    issues.push('❌ Phase 2 injection function missing');
  }
}

/**
 * Verify critical files exist
 */
function verifyFileStructure() {
  console.log('\n📋 Verifying File Structure...');
  
  const criticalFiles = [
    { path: 'src/main.js', desc: 'Main process entry point' },
    { path: 'src/preload.cjs', desc: 'Preload script' },
    { path: 'public/renderer.js', desc: 'Frontend renderer' },
    { path: 'public/index.html', desc: 'HTML entry point' },
    { path: 'ipc/index.js', desc: 'IPC registry' },
    { path: 'package.json', desc: 'Package configuration' }
  ];

  criticalFiles.forEach(({ path, desc }) => {
    checkFile(path, desc);
  });
}

/**
 * Main verification function
 */
function main() {
  console.log('🔍 Starting Integration Verification...\n');
  console.log('='.repeat(60));

  verifyFileStructure();
  verifyPreloadAPIs();
  verifyMainInitialization();
  verifyFrontendAPIs();
  verifyHTMLScripts();
  verifyIPCHandlers();

  console.log('\n' + '='.repeat(60));
  console.log('\n📊 Verification Summary:\n');
  
  console.log(`✅ Successes: ${successes.length}`);
  console.log(`⚠️  Warnings: ${warnings.length}`);
  console.log(`❌ Issues: ${issues.length}\n`);

  if (successes.length > 0) {
    console.log('✅ Successes:');
    successes.forEach(msg => console.log(`   ${msg}`));
  }

  if (warnings.length > 0) {
    console.log('\n⚠️  Warnings:');
    warnings.forEach(msg => console.log(`   ${msg}`));
  }

  if (issues.length > 0) {
    console.log('\n❌ Issues:');
    issues.forEach(msg => console.log(`   ${msg}`));
    console.log('\n❌ Integration verification FAILED');
    process.exit(1);
  } else {
    console.log('\n✅ Integration verification PASSED');
    process.exit(0);
  }
}

main();
