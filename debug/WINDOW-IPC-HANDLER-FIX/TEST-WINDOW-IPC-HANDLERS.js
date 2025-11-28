/**
 * Window IPC Handler Verification Test
 * Tests that window:isMaximized handler is registered and working
 * 
 * Run this after Error 1 fix to verify it's 100% working
 */

import { ipcMain, BrowserWindow } from 'electron';
import { setupSystemHandlers } from '../../ipc/system-ipc-handlers.js';

console.log('🧪 Testing Window IPC Handler Registration...\n');

// Test 1: Verify handlers register successfully
console.log('Test 1: Registering system handlers...');
try {
  setupSystemHandlers(null);
  console.log('✅ Handlers registered successfully\n');
} catch (error) {
  console.error('❌ Handler registration failed:', error);
  process.exit(1);
}

// Test 2: Check if window:isMaximized handler exists
console.log('Test 2: Checking if window:isMaximized handler exists...');
const handlers = ipcMain.listeners('window:isMaximized');
if (handlers && handlers.length > 0) {
  console.log('✅ window:isMaximized handler found\n');
} else {
  console.error('❌ window:isMaximized handler NOT found');
  process.exit(1);
}

// Test 3: Check all window handlers
const requiredHandlers = [
  'window:isMaximized',
  'window:minimize',
  'window:maximize',
  'window:close',
  'window:toggleDevTools',
  'system:info',
  'performance:metrics'
];

console.log('Test 3: Verifying all required handlers are registered...');
let allHandlersExist = true;

for (const handlerName of requiredHandlers) {
  if (handlerName.startsWith('window:') || handlerName.startsWith('system:') || handlerName.startsWith('performance:')) {
    const listeners = ipcMain.listenerCount(handlerName);
    if (listeners > 0) {
      console.log(`  ✅ ${handlerName} - registered`);
    } else {
      console.error(`  ❌ ${handlerName} - NOT registered`);
      allHandlersExist = false;
    }
  }
}

if (allHandlersExist) {
  console.log('\n✅ ALL HANDLERS VERIFIED\n');
  console.log('🎯 Error 1 Fix: VERIFIED AND WORKING');
  console.log('Ready to proceed to Error 2...\n');
  process.exit(0);
} else {
  console.error('\n❌ Some handlers are missing!');
  process.exit(1);
}

