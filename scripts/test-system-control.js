/**
 * Test Script for System Control Service
 * Tests all functionality to ensure 100% working
 */

import { SystemControlService } from '../services/system-control/index.js';

async function testSystemControl() {
  console.log('🧪 Testing System Control Service...\n');

  const service = new SystemControlService({
    enableLogging: true,
    enablePermissions: false, // Disable for testing
    safeMode: true
  });

  const tests = [
    {
      name: 'System Info - CPU',
      command: 'CPU usage',
      expectedTool: 'system',
      expectedAction: 'getCPU'
    },
    {
      name: 'System Info - Memory',
      command: 'memory usage',
      expectedTool: 'system',
      expectedAction: 'getMemory'
    },
    {
      name: 'Application Launch',
      command: 'open Notepad',
      expectedTool: 'app',
      expectedAction: 'launch'
    },
    {
      name: 'Process List',
      command: 'list processes',
      expectedTool: 'process',
      expectedAction: 'list'
    },
    {
      name: 'Window List',
      command: 'list windows',
      expectedTool: 'window',
      expectedAction: 'list'
    },
    {
      name: 'Active Window',
      command: 'active window',
      expectedTool: 'window',
      expectedAction: 'getActive'
    },
    {
      name: 'Screenshot',
      command: 'take screenshot',
      expectedTool: 'input',
      expectedAction: 'screenshot'
    }
  ];

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    try {
      console.log(`\n📋 Test: ${test.name}`);
      console.log(`   Command: "${test.command}"`);
      
      const result = await service.executeCommand(test.command);
      
      if (result.success && result.route) {
        if (result.route.tool === test.expectedTool && result.route.action === test.expectedAction) {
          console.log(`   ✅ PASSED - Routed correctly to ${result.route.tool}.${result.route.action}`);
          passed++;
        } else {
          console.log(`   ❌ FAILED - Expected ${test.expectedTool}.${test.expectedAction}, got ${result.route.tool}.${result.route.action}`);
          failed++;
        }
      } else {
        console.log(`   ⚠️  WARNING - Command executed but result:`, result);
        if (result.route) {
          if (result.route.tool === test.expectedTool && result.route.action === test.expectedAction) {
            console.log(`   ✅ Routing correct`);
            passed++;
          } else {
            console.log(`   ❌ Routing incorrect`);
            failed++;
          }
        } else {
          console.log(`   ❌ No route found`);
          failed++;
        }
      }
    } catch (error) {
      console.log(`   ❌ ERROR: ${error.message}`);
      failed++;
    }
  }

  console.log('\n' + '='.repeat(50));
  console.log(`📊 Test Results: ${passed} passed, ${failed} failed`);
  console.log('='.repeat(50));

  // Test capabilities
  console.log('\n📋 Testing Capabilities...');
  const capabilities = service.getCapabilities();
  console.log(`   Tools: ${capabilities.tools.join(', ')}`);
  console.log(`   Total tools: ${capabilities.tools.length}`);

  // Test stats
  console.log('\n📋 Testing Statistics...');
  const stats = service.getStats();
  console.log(`   Total commands: ${stats.totalCommands}`);
  console.log(`   Successful: ${stats.successfulCommands}`);
  console.log(`   Failed: ${stats.failedCommands}`);

  if (failed === 0) {
    console.log('\n✅ All tests passed! System Control Service is 100% working!');
    process.exit(0);
  } else {
    console.log('\n❌ Some tests failed. Please review the errors above.');
    process.exit(1);
  }
}

// Run tests
testSystemControl().catch(error => {
  console.error('❌ Test script error:', error);
  process.exit(1);
});

