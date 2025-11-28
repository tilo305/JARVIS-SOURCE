/**
 * Voice Bridge Test Runner
 * Executes Voice Bridge tests and reports results
 * 
 * Usage: node debug/VOICE-BRIDGE-LIVE-DEBUGGER/test-runner.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Mock Electron IPC for testing
const mockElectron = {
  ipcRenderer: {
    invoke: async (channel, ...args) => {
      // Simulate IPC calls
      console.log(`[MOCK IPC] invoke: ${channel}`, args);
      
      // Mock responses based on channel
      if (channel === 'voice-bridge:initialize') {
        return { success: true };
      }
      if (channel === 'voice-bridge:start-listening') {
        return { success: true };
      }
      if (channel === 'voice-bridge:stop-listening') {
        return { success: true };
      }
      if (channel === 'voice-bridge:process-text') {
        return { success: true };
      }
      if (channel === 'voice-bridge:interrupt') {
        return { success: true };
      }
      
      return { success: false, error: 'Handler not found' };
    },
    on: (channel, callback) => {
      console.log(`[MOCK IPC] on: ${channel}`);
      // Mock event listener
      return () => {}; // Return unsubscribe function
    }
  },
  voiceBridge: {
    initialize: async () => ({ success: true }),
    startListening: async () => ({ success: true }),
    stopListening: async () => ({ success: true }),
    processText: async (text) => ({ success: true }),
    interrupt: async () => ({ success: true })
  },
  on: (event, callback) => {
    console.log(`[MOCK] on: ${event}`);
    return () => {}; // Return unsubscribe function
  }
};

// Mock window object
global.window = {
  electron: mockElectron,
  addEventListener: () => {},
  document: {
    readyState: 'complete'
  }
};

// Mock document
global.document = {
  readyState: 'complete',
  addEventListener: () => {}
};

// Load the debugger
const debuggerPath = path.join(__dirname, 'voice-bridge-live-debugger.js');
const debuggerCode = fs.readFileSync(debuggerPath, 'utf8');

// Execute the debugger code
eval(debuggerCode);

// Run tests
async function runTests() {
  console.log('\n' + '='.repeat(60));
  console.log('🧪 VOICE BRIDGE TEST RUNNER');
  console.log('='.repeat(60) + '\n');

  if (typeof window === 'undefined' || !window.voiceBridgeDebugger) {
    console.error('❌ Voice Bridge Debugger not loaded');
    process.exit(1);
  }

  const vbd = window.voiceBridgeDebugger;

  try {
    // Initialize
    vbd.init();

    // Run all tests
    await vbd.runAllTests();

    // Print final summary
    console.log('\n' + '='.repeat(60));
    console.log('📊 FINAL RESULTS');
    console.log('='.repeat(60));
    console.log(`✅ Passed: ${vbd.results.passed}`);
    console.log(`❌ Failed: ${vbd.results.failed}`);
    console.log(`⚠️  Warnings: ${vbd.results.warnings}`);
    console.log('='.repeat(60) + '\n');

    // Exit with appropriate code
    if (vbd.results.failed > 0) {
      console.error('❌ Some tests failed');
      process.exit(1);
    } else {
      console.log('✅ All tests passed!');
      process.exit(0);
    }
  } catch (error) {
    console.error('❌ Test execution failed:', error);
    process.exit(1);
  }
}

// Run tests
runTests().catch(error => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});

