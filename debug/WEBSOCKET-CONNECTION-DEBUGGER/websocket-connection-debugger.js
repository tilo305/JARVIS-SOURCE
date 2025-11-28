#!/usr/bin/env node

/**
 * WebSocket Connection Debugger
 * Comprehensive testing and debugging tool for all WebSocket connections
 * 
 * Tests:
 * - STT WebSocket connection
 * - TTS WebSocket connection
 * - Bidirectional Client connection management
 * - Reconnection logic
 * - Message handling
 * - Error recovery
 * 
 * @module WebSocketConnectionDebugger
 * @version 1.0.0
 */

import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';
import { setTimeout } from 'timers/promises';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load environment variables
const envPath = path.join(__dirname, '..', '..', '.env');
dotenv.config({ path: envPath, override: true });

// Test tracking
let testsPassed = 0;
let testsFailed = 0;
let testResults = [];
const startTime = Date.now();

/**
 * Test result tracking
 */
function recordTest(name, passed, details = {}) {
  if (passed) {
    testsPassed++;
    console.log(`✅ ${name} - PASSED`);
  } else {
    testsFailed++;
    console.log(`❌ ${name} - FAILED`);
  }
  
  testResults.push({
    name,
    passed,
    timestamp: new Date().toISOString(),
    ...details
  });
}

/**
 * Test 1: Environment Configuration
 */
async function test1_EnvironmentConfig() {
  console.log('\n📋 Test 1: Environment Configuration');
  console.log('─────────────────────────────────');
  
  const requiredVars = {
    'CARTESIA_API_KEY': 'Cartesia API key',
    'CARTESIA_VOICE_ID': 'Cartesia voice ID',
  };
  
  let allPresent = true;
  
  for (const [varName, description] of Object.entries(requiredVars)) {
    const value = process.env[varName];
    const status = value ? '✅' : '❌';
    const masked = value ? (value.length > 20 ? value.substring(0, 10) + '...' : value) : 'MISSING';
    console.log(`  ${status} ${varName}: ${masked}`);
    if (!value) allPresent = false;
  }
  
  console.log();
  recordTest('Environment Configuration', allPresent);
  return allPresent;
}

/**
 * Test 2: STT WebSocket Connection
 */
async function test2_STTWebSocket() {
  console.log('\n📋 Test 2: STT WebSocket Connection');
  console.log('─────────────────────────────────');
  
  try {
    const { CartesiaSTTWebSocket } = await import('../../services/cartesia/stt-websocket.js');
    const sttClient = new CartesiaSTTWebSocket({
      apiKey: process.env.CARTESIA_API_KEY,
      model: 'ink-whisper',
      language: 'en'
    });
    
    // Test connection
    console.log('  Testing connection...');
    const connectStart = Date.now();
    
    let connected = false;
    let connectionError = null;
    
    sttClient.once('connected', () => {
      connected = true;
    });
    
    sttClient.once('error', (error) => {
      connectionError = error;
    });
    
    await sttClient.connect();
    
    // Wait for connection (max 10 seconds)
    let waitTime = 0;
    while (!connected && !connectionError && waitTime < 10000) {
      await setTimeout(100);
      waitTime += 100;
    }
    
    const connectTime = Date.now() - connectStart;
    
    if (connected) {
      console.log(`  ✅ Connected (${connectTime}ms)`);
      
      // Test status
      const status = sttClient.getStatus();
      console.log(`  ✅ Status: ${JSON.stringify(status)}`);
      
      // Test disconnect
      await sttClient.disconnect();
      console.log(`  ✅ Disconnected successfully`);
      
      console.log();
      recordTest('STT WebSocket Connection', true, { connectTime });
      return true;
    } else {
      throw connectionError || new Error('Connection timeout');
    }
    
  } catch (error) {
    console.log(`  ❌ Error: ${error.message}`);
    console.log();
    recordTest('STT WebSocket Connection', false, { error: error.message });
    return false;
  }
}

/**
 * Test 3: TTS WebSocket Connection
 */
async function test3_TTSWebSocket() {
  console.log('\n📋 Test 3: TTS WebSocket Connection');
  console.log('─────────────────────────────────');
  
  try {
    const { CartesiaTTSWebSocket } = await import('../../services/cartesia/tts-websocket.js');
    const ttsClient = new CartesiaTTSWebSocket({
      apiKey: process.env.CARTESIA_API_KEY,
      voiceId: process.env.CARTESIA_VOICE_ID,
      model: 'sonic-2'
    });
    
    // Test connection
    console.log('  Testing connection...');
    const connectStart = Date.now();
    
    let connected = false;
    let connectionError = null;
    
    ttsClient.once('connected', () => {
      connected = true;
    });
    
    ttsClient.once('error', (error) => {
      connectionError = error;
    });
    
    await ttsClient.connect();
    
    // Wait for connection (max 10 seconds)
    let waitTime = 0;
    while (!connected && !connectionError && waitTime < 10000) {
      await setTimeout(100);
      waitTime += 100;
    }
    
    const connectTime = Date.now() - connectStart;
    
    if (connected) {
      console.log(`  ✅ Connected (${connectTime}ms)`);
      
      // Test status
      const status = ttsClient.getStatus();
      console.log(`  ✅ Status: ${JSON.stringify(status)}`);
      
      // Test disconnect
      await ttsClient.disconnect();
      console.log(`  ✅ Disconnected successfully`);
      
      console.log();
      recordTest('TTS WebSocket Connection', true, { connectTime });
      return true;
    } else {
      throw connectionError || new Error('Connection timeout');
    }
    
  } catch (error) {
    console.log(`  ❌ Error: ${error.message}`);
    console.log();
    recordTest('TTS WebSocket Connection', false, { error: error.message });
    return false;
  }
}

/**
 * Test 4: Bidirectional Client Connection
 */
async function test4_BidirectionalClient() {
  console.log('\n📋 Test 4: Bidirectional Client Connection');
  console.log('─────────────────────────────────');
  
  try {
    const { CartesiaBidirectionalClient } = await import('../../services/cartesia/bidirectional-client.js');
    const client = new CartesiaBidirectionalClient({
      apiKey: process.env.CARTESIA_API_KEY,
      voiceId: process.env.CARTESIA_VOICE_ID
    });
    
    // Test initialization
    console.log('  Testing initialization...');
    const initStart = Date.now();
    
    let sttConnected = false;
    let ttsConnected = false;
    let ready = false;
    
    client.once('stt-connected', () => {
      sttConnected = true;
      console.log('  ✅ STT connected');
    });
    
    client.once('tts-connected', () => {
      ttsConnected = true;
      console.log('  ✅ TTS connected');
    });
    
    client.once('ready', () => {
      ready = true;
      console.log('  ✅ Client ready');
    });
    
    await client.initialize();
    
    // Wait for both connections (max 15 seconds)
    let waitTime = 0;
    while ((!sttConnected || !ttsConnected) && waitTime < 15000) {
      await setTimeout(100);
      waitTime += 100;
    }
    
    const initTime = Date.now() - initStart;
    
    if (sttConnected && ttsConnected) {
      console.log(`  ✅ Both connections established (${initTime}ms)`);
      
      // Test status
      const status = client.getStatus();
      console.log(`  ✅ Status: ${JSON.stringify(status, null, 2)}`);
      
      // Test disconnect
      await client.destroy();
      console.log(`  ✅ Disconnected successfully`);
      
      console.log();
      recordTest('Bidirectional Client Connection', true, { initTime, sttConnected, ttsConnected });
      return true;
    } else {
      throw new Error(`STT: ${sttConnected}, TTS: ${ttsConnected}`);
    }
    
  } catch (error) {
    console.log(`  ❌ Error: ${error.message}`);
    console.log();
    recordTest('Bidirectional Client Connection', false, { error: error.message });
    return false;
  }
}

/**
 * Test 5: STT Reconnection Logic
 */
async function test5_STTReconnection() {
  console.log('\n📋 Test 5: STT Reconnection Logic');
  console.log('─────────────────────────────────');
  
  try {
    const { CartesiaSTTWebSocket } = await import('../../services/cartesia/stt-websocket.js');
    const sttClient = new CartesiaSTTWebSocket({
      apiKey: process.env.CARTESIA_API_KEY,
      model: 'ink-whisper'
    });
    
    console.log('  Testing reconnection...');
    
    // Connect first time
    let connected1 = false;
    sttClient.once('connected', () => {
      connected1 = true;
    });
    
    await sttClient.connect();
    await setTimeout(2000);
    
    if (!connected1) {
      throw new Error('Initial connection failed');
    }
    
    console.log('  ✅ Initial connection successful');
    
    // Force disconnect
    await sttClient.disconnect();
    await setTimeout(1000);
    
    console.log('  ✅ Disconnected');
    
    // Reconnect
    let connected2 = false;
    sttClient.once('connected', () => {
      connected2 = true;
    });
    
    await sttClient.connect();
    await setTimeout(2000);
    
    if (connected2) {
      console.log('  ✅ Reconnection successful');
      await sttClient.disconnect();
      
      console.log();
      recordTest('STT Reconnection Logic', true);
      return true;
    } else {
      throw new Error('Reconnection failed');
    }
    
  } catch (error) {
    console.log(`  ❌ Error: ${error.message}`);
    console.log();
    recordTest('STT Reconnection Logic', false, { error: error.message });
    return false;
  }
}

/**
 * Test 6: TTS Message Handling
 */
async function test6_TTSMessageHandling() {
  console.log('\n📋 Test 6: TTS Message Handling');
  console.log('─────────────────────────────────');
  
  try {
    const { CartesiaTTSWebSocket } = await import('../../services/cartesia/tts-websocket.js');
    const ttsClient = new CartesiaTTSWebSocket({
      apiKey: process.env.CARTESIA_API_KEY,
      voiceId: process.env.CARTESIA_VOICE_ID,
      model: 'sonic-2'
    });
    
    console.log('  Testing message handling...');
    
    let connected = false;
    let audioReceived = false;
    let doneReceived = false;
    
    ttsClient.once('connected', () => {
      connected = true;
    });
    
    ttsClient.on('audio-chunk', () => {
      audioReceived = true;
    });
    
    ttsClient.once('done', () => {
      doneReceived = true;
    });
    
    await ttsClient.connect();
    await setTimeout(2000);
    
    if (!connected) {
      throw new Error('Connection failed');
    }
    
    console.log('  ✅ Connected');
    
    // Generate speech
    const contextId = await ttsClient.generate('Hello, this is a test.');
    console.log(`  ✅ Generation request sent (context: ${contextId})`);
    
    // Wait for audio (max 10 seconds)
    let waitTime = 0;
    while (!doneReceived && waitTime < 10000) {
      await setTimeout(100);
      waitTime += 100;
    }
    
    if (audioReceived || doneReceived) {
      console.log(`  ✅ Message handling working (audio: ${audioReceived}, done: ${doneReceived})`);
      await ttsClient.disconnect();
      
      console.log();
      recordTest('TTS Message Handling', true, { audioReceived, doneReceived });
      return true;
    } else {
      throw new Error('No audio or done message received');
    }
    
  } catch (error) {
    console.log(`  ❌ Error: ${error.message}`);
    console.log();
    recordTest('TTS Message Handling', false, { error: error.message });
    return false;
  }
}

/**
 * Test 7: Connection State Management
 */
async function test7_ConnectionStateManagement() {
  console.log('\n📋 Test 7: Connection State Management');
  console.log('─────────────────────────────────');
  
  try {
    const { CartesiaBidirectionalClient } = await import('../../services/cartesia/bidirectional-client.js');
    const client = new CartesiaBidirectionalClient({
      apiKey: process.env.CARTESIA_API_KEY,
      voiceId: process.env.CARTESIA_VOICE_ID
    });
    
    console.log('  Testing state management...');
    
    // Check initial state
    let status1 = client.getStatus();
    if (status1.stt.connected || status1.tts.connected) {
      throw new Error('Should not be connected initially');
    }
    console.log('  ✅ Initial state correct');
    
    // Connect
    await client.initialize();
    await setTimeout(3000);
    
    // Check connected state
    let status2 = client.getStatus();
    if (!status2.stt.connected || !status2.tts.connected) {
      throw new Error('Should be connected after initialize');
    }
    console.log('  ✅ Connected state correct');
    
    // Disconnect
    await client.destroy();
    await setTimeout(1000);
    
    // Check disconnected state
    let status3 = client.getStatus();
    if (status3.stt.connected || status3.tts.connected) {
      throw new Error('Should not be connected after destroy');
    }
    console.log('  ✅ Disconnected state correct');
    
    console.log();
    recordTest('Connection State Management', true);
    return true;
    
  } catch (error) {
    console.log(`  ❌ Error: ${error.message}`);
    console.log();
    recordTest('Connection State Management', false, { error: error.message });
    return false;
  }
}

/**
 * Test 8: Error Handling
 */
async function test8_ErrorHandling() {
  console.log('\n📋 Test 8: Error Handling');
  console.log('─────────────────────────────────');
  
  try {
    const { CartesiaTTSWebSocket } = await import('../../services/cartesia/tts-websocket.js');
    const ttsClient = new CartesiaTTSWebSocket({
      apiKey: 'invalid-key',
      voiceId: process.env.CARTESIA_VOICE_ID
    });
    
    console.log('  Testing error handling...');
    
    let errorReceived = false;
    
    ttsClient.once('error', (error) => {
      errorReceived = true;
      console.log(`  ✅ Error event received: ${error.message}`);
    });
    
    try {
      await ttsClient.connect();
      await setTimeout(3000);
    } catch (error) {
      // Expected to fail
    }
    
    if (errorReceived) {
      console.log('  ✅ Error handling working');
      await ttsClient.disconnect().catch(() => {});
      
      console.log();
      recordTest('Error Handling', true);
      return true;
    } else {
      throw new Error('Error event not received');
    }
    
  } catch (error) {
    console.log(`  ❌ Error: ${error.message}`);
    console.log();
    recordTest('Error Handling', false, { error: error.message });
    return false;
  }
}

/**
 * Generate Test Report
 */
function generateReport() {
  const totalTime = Date.now() - startTime;
  const successRate = testsPassed / (testsPassed + testsFailed) * 100;
  
  console.log('\n' + '='.repeat(60));
  console.log('📊 WEBSOCKET CONNECTION TEST REPORT');
  console.log('='.repeat(60));
  console.log(`\n⏱️  Total Time: ${(totalTime / 1000).toFixed(2)}s`);
  console.log(`✅ Tests Passed: ${testsPassed}`);
  console.log(`❌ Tests Failed: ${testsFailed}`);
  console.log(`📈 Success Rate: ${successRate.toFixed(1)}%`);
  
  console.log('\n📋 Test Results:');
  console.log('─'.repeat(60));
  testResults.forEach((result, index) => {
    const status = result.passed ? '✅' : '❌';
    console.log(`${index + 1}. ${status} ${result.name}`);
    if (result.error) {
      console.log(`   Error: ${result.error}`);
    }
  });
  
  console.log('\n' + '='.repeat(60));
  
  if (testsFailed === 0) {
    console.log('🎉 ALL WEBSOCKET CONNECTIONS WORKING!');
  } else {
    console.log('⚠️  SOME WEBSOCKET TESTS FAILED. Please review the errors above.');
  }
  console.log('='.repeat(60) + '\n');
  
  return {
    totalTime,
    testsPassed,
    testsFailed,
    successRate,
    results: testResults
  };
}

/**
 * Run All Tests
 */
async function runAllTests() {
  console.log('🚀 ========================================');
  console.log('🚀 WEBSOCKET CONNECTION DEBUGGER');
  console.log('🚀 ========================================\n');
  
  try {
    const envOk = await test1_EnvironmentConfig();
    if (!envOk) {
      console.log('⚠️  Environment configuration missing. Stopping tests.\n');
      process.exit(1);
    }
    
    await test2_STTWebSocket();
    await test3_TTSWebSocket();
    await test4_BidirectionalClient();
    await test5_STTReconnection();
    await test6_TTSMessageHandling();
    await test7_ConnectionStateManagement();
    await test8_ErrorHandling();
    
    // Generate report
    const report = generateReport();
    
    // Exit with appropriate code
    process.exit(testsFailed === 0 ? 0 : 1);
  } catch (error) {
    console.error('\n❌ FATAL ERROR:', error);
    console.error(error.stack);
    process.exit(1);
  }
}

// Run tests
runAllTests();

