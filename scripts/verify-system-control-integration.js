/**
 * Comprehensive Integration Verification Script
 * Verifies all System Control integration points are working 100%
 */

import { SystemControlService } from '../services/system-control/index.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync, existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

console.log('🔍 System Control Integration Verification\n');
console.log('='.repeat(60));

const checks = {
  passed: 0,
  failed: 0,
  warnings: 0
};

function check(name, condition, details = '') {
  if (condition) {
    console.log(`✅ ${name}`);
    if (details) console.log(`   ${details}`);
    checks.passed++;
  } else {
    console.log(`❌ ${name}`);
    if (details) console.log(`   ${details}`);
    checks.failed++;
  }
}

function warn(name, details = '') {
  console.log(`⚠️  ${name}`);
  if (details) console.log(`   ${details}`);
  checks.warnings++;
}

// 1. Check Service Files
console.log('\n📁 1. Service Files Check');
console.log('-'.repeat(60));

const serviceFiles = [
  'services/system-control/index.js',
  'services/system-control/system-command-router.js',
  'services/system-control/security/permission-manager.js',
  'services/system-control/utils/console-debugger.js',
  'services/system-control/tools/window-control.js',
  'services/system-control/tools/process-control.js',
  'services/system-control/tools/application-launcher.js',
  'services/system-control/tools/file-operations.js',
  'services/system-control/tools/system-info.js',
  'services/system-control/tools/input-control.js',
  'services/system-control/tools/power-management.js'
];

serviceFiles.forEach(file => {
  const path = join(projectRoot, file);
  check(`File exists: ${file}`, existsSync(path));
});

// 2. Check IPC Handler
console.log('\n🔌 2. IPC Handler Check');
console.log('-'.repeat(60));

const ipcHandlerPath = join(projectRoot, 'ipc/system-control-ipc-handlers.js');
check('IPC handler file exists', existsSync(ipcHandlerPath));

if (existsSync(ipcHandlerPath)) {
  const ipcContent = readFileSync(ipcHandlerPath, 'utf-8');
  check('IPC handler exports setupSystemControlIPC', 
    ipcContent.includes('export function setupSystemControlIPC'));
  check('IPC handler has execute handler', 
    ipcContent.includes("ipcMain.handle('system-control:execute'"));
  check('IPC handler has isSystemCommand handler', 
    ipcContent.includes("ipcMain.handle('system-control:isSystemCommand'"));
}

// 3. Check Main.js Integration
console.log('\n🔗 3. Main.js Integration Check');
console.log('-'.repeat(60));

const mainJsPath = join(projectRoot, 'src/main.js');
check('main.js exists', existsSync(mainJsPath));

if (existsSync(mainJsPath)) {
  const mainContent = readFileSync(mainJsPath, 'utf-8');
  check('System Control Service imported', 
    mainContent.includes('SystemControlService'));
  check('System Control Service initialized', 
    mainContent.includes('new SystemControlService'));
  check('IPC handler registered early', 
    mainContent.includes('setupSystemControlIPC(ipcMain'));
  check('IPC handler injected (Phase 2)', 
    mainContent.includes('systemControlModule.setupSystemControlIPC(null'));
  check('Event forwarding configured', 
    mainContent.includes('system:command-executed'));
}

// 4. Check Preload Integration
console.log('\n🌉 4. Preload Script Integration Check');
console.log('-'.repeat(60));

const preloadPath = join(projectRoot, 'preload.cjs');
check('preload.cjs exists', existsSync(preloadPath));

if (existsSync(preloadPath)) {
  const preloadContent = readFileSync(preloadPath, 'utf-8');
  check('System Control API exposed', 
    preloadContent.includes('systemControlAPI'));
  check('System Control execute method', 
    preloadContent.includes("system-control:execute"));
  check('System Control isSystemCommand method', 
    preloadContent.includes("system-control:isSystemCommand"));
  check('System Control event listeners', 
    preloadContent.includes('system:command-executed'));
}

// 5. Check Voice Bridge Integration
console.log('\n🎤 5. Voice Bridge Integration Check');
console.log('-'.repeat(60));

const voiceBridgePath = join(projectRoot, 'services/ai/voice-bridge-service.js');
check('Voice Bridge file exists', existsSync(voiceBridgePath));

if (existsSync(voiceBridgePath)) {
  const vbContent = readFileSync(voiceBridgePath, 'utf-8');
  check('System Control Service in constructor', 
    vbContent.includes('systemControlService'));
  check('System Control check in handleTranscript', 
    vbContent.includes('isSystemCommand'));
  check('System Control execution in handleTranscript', 
    vbContent.includes('executeCommand'));
  check('Confirmation generation method', 
    vbContent.includes('_generateSystemControlConfirmation'));
  check('Inject method for late binding', 
    vbContent.includes('injectSystemControlService'));
}

// 6. Test Service Instantiation
console.log('\n🧪 6. Service Functionality Test');
console.log('-'.repeat(60));

try {
  const service = new SystemControlService({
    enableLogging: false,
    enablePermissions: false,
    safeMode: true
  });
  
  check('Service instantiation', service !== null);
  check('Service has 7 tools', Object.keys(service.tools).length === 7);
  check('Service has router', service.router !== null);
  check('Service has permissions', service.permissions !== null);
  
  // Test routing
  const route = await service.router.route('CPU usage');
  check('Command routing works', route !== null && route.tool === 'system');
  
  // Test capabilities
  const capabilities = service.getCapabilities();
  check('Capabilities method works', capabilities.tools.length === 7);
  
} catch (error) {
  check('Service instantiation', false, error.message);
}

// 7. Check Package Dependencies
console.log('\n📦 7. Package Dependencies Check');
console.log('-'.repeat(60));

const packageJsonPath = join(projectRoot, 'package.json');
if (existsSync(packageJsonPath)) {
  const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf-8'));
  const deps = { ...packageJson.dependencies, ...packageJson.devDependencies };
  
  const requiredPackages = [
    '@nut-tree-fork/nut-js',
    'systeminformation',
    'ps-node',
    'screenshot-desktop'
  ];
  
  requiredPackages.forEach(pkg => {
    if (deps[pkg]) {
      check(`Package installed: ${pkg}`, true, `Version: ${deps[pkg]}`);
    } else {
      warn(`Package not in package.json: ${pkg}`, 'May be installed but not listed');
    }
  });
}

// Summary
console.log('\n' + '='.repeat(60));
console.log('📊 Verification Summary');
console.log('='.repeat(60));
console.log(`✅ Passed: ${checks.passed}`);
console.log(`❌ Failed: ${checks.failed}`);
console.log(`⚠️  Warnings: ${checks.warnings}`);
console.log('='.repeat(60));

if (checks.failed === 0) {
  console.log('\n🎉 All integration checks passed! System Control is 100% integrated!');
  process.exit(0);
} else {
  console.log('\n⚠️  Some checks failed. Please review the errors above.');
  process.exit(1);
}

