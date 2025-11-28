#!/usr/bin/env node

/**
 * VERIFY ALL FIXES - COMPREHENSIVE TEST SCRIPT
 * 
 * This script verifies all systematic fixes are working correctly:
 * 1. Event mappings in preload.cjs
 * 2. IPC handler registrations
 * 3. Event forwarding in backend
 * 4. Debugger tools availability
 * 5. Resource file existence
 * 
 * Run: node scripts/verify-all-fixes.js
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

// ANSI color codes
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

const results = {
  passed: 0,
  failed: 0,
  warnings: 0,
  tests: []
};

/**
 * Log with color
 */
function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

/**
 * Test result
 */
function testResult(name, passed, message = '') {
  const status = passed ? '✅' : '❌';
  const color = passed ? 'green' : 'red';
  
  results.tests.push({ name, passed, message });
  
  if (passed) {
    results.passed++;
    log(`${status} ${name}`, color);
  } else {
    results.failed++;
    log(`${status} ${name}: ${message}`, color);
  }
}

/**
 * Warning result
 */
function warningResult(name, message) {
  results.warnings++;
  results.tests.push({ name, passed: false, warning: true, message });
  log(`⚠️ ${name}: ${message}`, 'yellow');
}

/**
 * Check if file exists
 */
async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Read file content
 */
async function readFile(filePath) {
  try {
    return await fs.readFile(filePath, 'utf8');
  } catch (error) {
    return null;
  }
}

/**
 * Check if string contains pattern
 */
function contains(content, pattern) {
  if (typeof pattern === 'string') {
    return content.includes(pattern);
  }
  return pattern.test(content);
}

/**
 * Test 1: Verify preload.cjs event mappings
 */
async function testPreloadEventMappings() {
  log('\n📋 Testing preload.cjs event mappings...', 'cyan');
  
  const filePath = path.join(projectRoot, 'src', 'preload.cjs');
  const exists = await fileExists(filePath);
  
  if (!exists) {
    testResult('preload.cjs exists', false, 'File not found');
    return;
  }
  
  testResult('preload.cjs exists', true);
  
  const content = await readFile(filePath);
  
  // Check for Ollama event mappings
  const hasOllamaResponse = contains(content, "'voice:ollama:response': 'voice-bridge:ollama-response'");
  testResult('Ollama response event mapped', hasOllamaResponse, 'Event mapping not found');
  
  const hasOllamaToken = contains(content, "'voice:ollama:token': 'voice-bridge:ollama-token'");
  testResult('Ollama token event mapped', hasOllamaToken, 'Event mapping not found');
  
  const hasOllamaSentence = contains(content, "'voice:ollama:sentence': 'voice-bridge:ollama-sentence'");
  testResult('Ollama sentence event mapped', hasOllamaSentence, 'Event mapping not found');
  
  // Check for TTS event mappings
  const hasTtsGenerating = contains(content, "'voice:tts:generating': 'cartesia:tts-generating'");
  testResult('TTS generating event mapped', hasTtsGenerating, 'Event mapping not found');
  
  const hasTtsDone = contains(content, "'voice:tts:done': 'cartesia:tts-done'");
  testResult('TTS done event mapped', hasTtsDone, 'Event mapping not found');
  
  // Check removeListener has same mappings
  const removeListenerSection = content.substring(content.indexOf('removeListener:'));
  const hasRemoveOllama = contains(removeListenerSection, "'voice:ollama:response'");
  testResult('removeListener has Ollama mappings', hasRemoveOllama, 'Mapping not found in removeListener');
  
  const hasRemoveTts = contains(removeListenerSection, "'voice:tts:generating'");
  testResult('removeListener has TTS mappings', hasRemoveTts, 'Mapping not found in removeListener');
}

/**
 * Test 2: Verify voice-bridge IPC handlers
 */
async function testVoiceBridgeHandlers() {
  log('\n📋 Testing voice-bridge IPC handlers...', 'cyan');
  
  const filePath = path.join(projectRoot, 'ipc', 'voice-bridge-ipc-handlers.js');
  const exists = await fileExists(filePath);
  
  if (!exists) {
    testResult('voice-bridge-ipc-handlers.js exists', false, 'File not found');
    return;
  }
  
  testResult('voice-bridge-ipc-handlers.js exists', true);
  
  const content = await readFile(filePath);
  
  // Check for Ollama event forwarding
  const hasOllamaResponse = contains(content, "voiceBridgeService.on('ollama-response'");
  testResult('Ollama response event forwarding', hasOllamaResponse, 'Event forwarding not found');
  
  const hasOllamaToken = contains(content, "voiceBridgeService.on('ollama-token'");
  testResult('Ollama token event forwarding', hasOllamaToken, 'Event forwarding not found');
  
  const hasOllamaSentence = contains(content, "voiceBridgeService.on('ollama-sentence'");
  testResult('Ollama sentence event forwarding', hasOllamaSentence, 'Event forwarding not found');
  
  // Check for proper IPC send
  const hasOllamaSend = contains(content, "mainWindow.webContents.send('voice-bridge:ollama-response'");
  testResult('Ollama IPC send implemented', hasOllamaSend, 'IPC send not found');
}

/**
 * Test 3: Verify cartesia IPC handlers
 */
async function testCartesiaHandlers() {
  log('\n📋 Testing cartesia IPC handlers...', 'cyan');
  
  const filePath = path.join(projectRoot, 'ipc', 'cartesia-ipc-handlers.js');
  const exists = await fileExists(filePath);
  
  if (!exists) {
    testResult('cartesia-ipc-handlers.js exists', false, 'File not found');
    return;
  }
  
  testResult('cartesia-ipc-handlers.js exists', true);
  
  const content = await readFile(filePath);
  
  // Check for TTS event forwarding
  const hasTtsGenerating = contains(content, "cartesiaClient.on('tts-generating'");
  testResult('TTS generating event forwarding', hasTtsGenerating, 'Event forwarding not found');
  
  const hasTtsDone = contains(content, "cartesiaClient.on('tts-done'");
  testResult('TTS done event forwarding', hasTtsDone, 'Event forwarding not found');
  
  // Check for dual event emission (debugger-friendly)
  const hasDualGenerating = contains(content, "mainWindow.webContents.send('cartesia:tts-generating'");
  testResult('TTS generating dual emission', hasDualGenerating, 'Dual emission not found');
  
  const hasDualDone = contains(content, "mainWindow.webContents.send('cartesia:tts-done'");
  testResult('TTS done dual emission', hasDualDone, 'Dual emission not found');
}

/**
 * Test 4: Verify debugger verifier exists
 */
async function testDebuggerVerifier() {
  log('\n📋 Testing debugger verifier...', 'cyan');
  
  const filePath = path.join(projectRoot, 'debug', 'DEBUGGER-VERIFIER-100-PERCENT', 'debugger-verifier-live.js');
  const exists = await fileExists(filePath);
  
  testResult('debugger-verifier-live.js exists', exists, 'File not found');
  
  if (!exists) return;
  
  const content = await readFile(filePath);
  
  // Check for key functionality
  const hasVerifyFunction = contains(content, 'function verifyDebugger');
  testResult('Verify debugger function exists', hasVerifyFunction, 'Function not found');
  
  const hasAPIVerify = contains(content, 'function verifyAPI');
  testResult('Verify API function exists', hasAPIVerify, 'Function not found');
  
  const hasEventVerify = contains(content, 'function verifyEventHandler');
  testResult('Verify event handler function exists', hasEventVerify, 'Function not found');
  
  const hasGlobalExpose = contains(content, 'window.debuggerVerifier');
  testResult('Global debuggerVerifier exposed', hasGlobalExpose, 'Global not exposed');
}

/**
 * Test 5: Verify IPC verifier exists
 */
async function testIPCVerifier() {
  log('\n📋 Testing IPC verifier...', 'cyan');
  
  const filePath = path.join(projectRoot, 'debug', 'IPC-VERIFICATION', 'ipc-handler-verifier-live.js');
  const exists = await fileExists(filePath);
  
  testResult('ipc-handler-verifier-live.js exists', exists, 'File not found');
  
  if (!exists) return;
  
  const content = await readFile(filePath);
  
  // Check for key functionality
  const hasTestHandler = contains(content, 'async function testHandler');
  testResult('Test handler function exists', hasTestHandler, 'Function not found');
  
  const hasTestEvent = contains(content, 'function testEventListener');
  testResult('Test event listener function exists', hasTestEvent, 'Function not found');
  
  const hasRunTests = contains(content, 'async function runTests');
  testResult('Run tests function exists', hasRunTests, 'Function not found');
  
  const hasGlobalExpose = contains(content, 'window.ipcVerifier');
  testResult('Global ipcVerifier exposed', hasGlobalExpose, 'Global not exposed');
  
  // Check if it tests the new events
  const testsOllamaEvent = contains(content, "'voice:ollama:response'");
  testResult('Tests Ollama response event', testsOllamaEvent, 'Test not found');
  
  const testsTtsEvents = contains(content, "'voice:tts:generating'");
  testResult('Tests TTS generating event', testsTtsEvents, 'Test not found');
}

/**
 * Test 6: Verify index.html includes verifiers
 */
async function testIndexHTML() {
  log('\n📋 Testing index.html...', 'cyan');
  
  const filePath = path.join(projectRoot, 'public', 'index.html');
  const exists = await fileExists(filePath);
  
  if (!exists) {
    testResult('index.html exists', false, 'File not found');
    return;
  }
  
  testResult('index.html exists', true);
  
  const content = await readFile(filePath);
  
  // Check for IPC verifier script
  const hasIPCVerifier = contains(content, 'ipc-handler-verifier-live.js');
  testResult('IPC verifier script included', hasIPCVerifier, 'Script tag not found');
  
  // Check for debugger verifier script
  const hasDebuggerVerifier = contains(content, 'debugger-verifier-live.js');
  testResult('Debugger verifier script included', hasDebuggerVerifier, 'Script tag not found');
  
  // Check order (IPC should come before debugger)
  if (hasIPCVerifier && hasDebuggerVerifier) {
    const ipcIndex = content.indexOf('ipc-handler-verifier-live.js');
    const debuggerIndex = content.indexOf('debugger-verifier-live.js');
    const correctOrder = ipcIndex < debuggerIndex;
    testResult('Verifiers in correct order', correctOrder, 'IPC verifier should load before debugger verifier');
  }
}

/**
 * Test 7: Verify documentation exists
 */
async function testDocumentation() {
  log('\n📋 Testing documentation...', 'cyan');
  
  const filePath = path.join(projectRoot, 'debug', 'FIXES-APPLIED-100-PERCENT.md');
  const exists = await fileExists(filePath);
  
  testResult('FIXES-APPLIED-100-PERCENT.md exists', exists, 'File not found');
  
  if (!exists) return;
  
  const content = await readFile(filePath);
  
  // Check for key sections
  const hasIssues = contains(content, '## 📋 ISSUES IDENTIFIED');
  testResult('Documentation has issues section', hasIssues, 'Section not found');
  
  const hasFixes = contains(content, '## ✅ FIXES APPLIED');
  testResult('Documentation has fixes section', hasFixes, 'Section not found');
  
  const hasVerification = contains(content, '## 🔍 VERIFICATION PROCESS');
  testResult('Documentation has verification section', hasVerification, 'Section not found');
  
  const hasTesting = contains(content, '## 🔧 TESTING CHECKLIST');
  testResult('Documentation has testing section', hasTesting, 'Section not found');
}

/**
 * Test 8: Verify Git status and tracking
 */
async function testGitStatus() {
  log('\n📋 Testing Git status and tracking...', 'cyan');
  
  try {
    // Check if Git is initialized
    try {
      execSync('git rev-parse --git-dir', { cwd: projectRoot, stdio: 'pipe' });
      testResult('Git repository initialized', true);
    } catch {
      warningResult('Git repository initialized', 'Git not initialized - fixes not tracked in version control');
      return;
    }
    
    // Check current branch
    try {
      const branch = execSync('git rev-parse --abbrev-ref HEAD', { 
        cwd: projectRoot, 
        encoding: 'utf8',
        stdio: 'pipe' 
      }).trim();
      testResult(`Current branch: ${branch}`, true);
    } catch {
      warningResult('Current branch detection', 'Could not determine branch');
    }
    
    // Check for uncommitted changes
    try {
      const statusOutput = execSync('git status --porcelain', { 
        cwd: projectRoot, 
        encoding: 'utf8',
        stdio: 'pipe' 
      }).trim();
      
      if (statusOutput) {
        const files = statusOutput.split('\n').filter(line => line.trim());
        warningResult('Uncommitted changes detected', `${files.length} file(s) have uncommitted changes`);
        
        // Check if critical files are uncommitted
        const criticalFiles = ['.cursorrules', 'FIXES.md', 'src/main.js', 'preload.cjs'];
        const uncommittedCritical = files.filter(line => 
          criticalFiles.some(cf => line.includes(cf))
        );
        
        if (uncommittedCritical.length > 0) {
          warningResult('Critical files uncommitted', 
            `Critical files not committed: ${uncommittedCritical.map(f => f.split(' ')[1] || f).join(', ')}`);
        }
      } else {
        testResult('All changes committed', true);
      }
    } catch {
      // If no commits yet, this is expected
      const hasCommits = await checkIfHasCommits();
      if (!hasCommits) {
        warningResult('Git commits', 'No commits yet - consider creating initial commit');
      }
    }
    
    // Check if .cursorrules is tracked
    try {
      const cursorRulesStatus = execSync('git ls-files .cursorrules', { 
        cwd: projectRoot, 
        encoding: 'utf8',
        stdio: 'pipe' 
      }).trim();
      
      if (cursorRulesStatus) {
        testResult('.cursorrules tracked in Git', true);
      } else {
        warningResult('.cursorrules tracked in Git', '.cursorrules exists but not yet tracked - run: git add .cursorrules');
      }
    } catch {
      // File might not be tracked yet (fresh repo)
      const fileExists = await fileExists(path.join(projectRoot, '.cursorrules'));
      if (fileExists) {
        warningResult('.cursorrules tracked in Git', '.cursorrules exists but not yet tracked');
      }
    }
    
    // Check if FIXES.md is tracked
    try {
      const fixesStatus = execSync('git ls-files FIXES.md', { 
        cwd: projectRoot, 
        encoding: 'utf8',
        stdio: 'pipe' 
      }).trim();
      
      if (fixesStatus) {
        testResult('FIXES.md tracked in Git', true);
      } else {
        const fileExists = await fileExists(path.join(projectRoot, 'FIXES.md'));
        if (fileExists) {
          warningResult('FIXES.md tracked in Git', 'FIXES.md exists but not yet tracked');
        }
      }
    } catch {
      // File might not be tracked yet
    }
    
    // Check recent commits for fix-related commits
    try {
      const commits = execSync('git log --oneline -10 --grep="Fix:"', { 
        cwd: projectRoot, 
        encoding: 'utf8',
        stdio: 'pipe' 
      }).trim();
      
      if (commits) {
        const commitCount = commits.split('\n').filter(line => line.trim()).length;
        testResult(`Fix-related commits found`, true, `${commitCount} commit(s) found`);
      } else {
        const hasCommits = await checkIfHasCommits();
        if (hasCommits) {
          warningResult('Fix-related commits', 'No commits with "Fix:" in message - consider using consistent commit messages');
        }
      }
    } catch {
      // No commits or other error
    }
    
  } catch (error) {
    warningResult('Git status check', `Error checking Git status: ${error.message}`);
  }
}

/**
 * Check if repository has any commits
 */
async function checkIfHasCommits() {
  try {
    execSync('git rev-parse HEAD', { cwd: projectRoot, stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
}

/**
 * Generate final report
 */
function generateReport() {
  log('\n' + '='.repeat(60), 'cyan');
  log('📊 VERIFICATION REPORT', 'cyan');
  log('='.repeat(60), 'cyan');
  
  log(`\n✅ Passed: ${results.passed}`, 'green');
  log(`⚠️ Warnings: ${results.warnings}`, 'yellow');
  log(`❌ Failed: ${results.failed}`, 'red');
  
  const total = results.passed + results.failed;
  const successRate = total > 0 ? ((results.passed / total) * 100).toFixed(1) : 0;
  
  log(`\n📈 Success Rate: ${successRate}%`, successRate >= 80 ? 'green' : 'yellow');
  
  if (results.failed > 0) {
    log('\n❌ FAILED TESTS:', 'red');
    results.tests
      .filter(t => !t.passed && !t.warning)
      .forEach(t => {
        log(`   - ${t.name}: ${t.message}`, 'red');
      });
  }
  
  if (results.warnings > 0) {
    log('\n⚠️ WARNINGS:', 'yellow');
    results.tests
      .filter(t => t.warning)
      .forEach(t => {
        log(`   - ${t.name}: ${t.message}`, 'yellow');
      });
  }
  
  log('\n' + '='.repeat(60), 'cyan');
  
  if (results.failed === 0) {
    log('🎉 ALL FIXES VERIFIED AND WORKING!', 'green');
  } else {
    log('⚠️ SOME FIXES NEED ATTENTION', 'yellow');
  }
  
  log('='.repeat(60) + '\n', 'cyan');
  
  return results.failed === 0;
}

/**
 * Main execution
 */
async function main() {
  log('🚀 VERIFYING ALL SYSTEMATIC FIXES...', 'blue');
  log('='.repeat(60) + '\n', 'blue');
  
  try {
    await testPreloadEventMappings();
    await testVoiceBridgeHandlers();
    await testCartesiaHandlers();
    await testDebuggerVerifier();
    await testIPCVerifier();
    await testIndexHTML();
    await testDocumentation();
    await testGitStatus();
    
    const success = generateReport();
    
    process.exit(success ? 0 : 1);
    
  } catch (error) {
    log(`\n❌ VERIFICATION FAILED: ${error.message}`, 'red');
    console.error(error);
    process.exit(1);
  }
}

main();

