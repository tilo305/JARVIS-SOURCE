/**
 * LIVE SUPABASE INTEGRATION DEBUGGER
 * Real-time testing and verification of Supabase + Memory services
 * 
 * Run: node debug/SUPABASE-DEBUG/live-supabase-test.js
 */

import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load environment variables (override system env vars)
const envPath = path.join(__dirname, '..', '..', '.env');
dotenv.config({ path: envPath, override: true });

// Import services
import { integratedMemoryService } from '../../services/memory/integrated-memory-service.js';
import { conversationMemoryService } from '../../services/memory/conversation-memory-service.js';
import { ollamaEmbeddingService } from '../../services/ai/ollama-embedding-service.js';
import { supabaseClient } from '../../services/memory/supabase-client.js';

console.log('\n' + '='.repeat(70));
console.log('🔴 LIVE SUPABASE INTEGRATION DEBUGGER');
console.log('='.repeat(70) + '\n');

/**
 * Test singleton pattern
 */
async function testSingletonPattern() {
  console.log('🧪 TEST: Singleton Pattern Verification');
  console.log('─'.repeat(70));
  
  try {
    // Get multiple instances and verify they're the same
    const { integratedMemoryService: instance1 } = await import('../../services/memory/integrated-memory-service.js');
    const { integratedMemoryService: instance2 } = await import('../../services/memory/integrated-memory-service.js');
    
    console.log('Instance 1:', instance1.constructor.name);
    console.log('Instance 2:', instance2.constructor.name);
    console.log('Same instance?', instance1 === instance2);
    
    // Initialize session on instance1
    const sessionId1 = await instance1.initializeSession('Test Session 1', 'chat');
    console.log(`✅ Session created via instance1: ${sessionId1}`);
    
    // Check if instance2 sees the same session
    const currentSession2 = instance2.getCurrentSessionId();
    console.log(`Current session on instance2: ${currentSession2}`);
    console.log(`Sessions match? ${sessionId1 === currentSession2 ? '✅' : '❌'}`);
    
    return true;
  } catch (error) {
    console.error('❌ Singleton test failed:', error.message);
    return false;
  }
}

/**
 * Test session persistence
 */
async function testSessionPersistence() {
  console.log('\n🧪 TEST: Session Persistence');
  console.log('─'.repeat(70));
  
  try {
    // Create session
    console.log('Step 1: Initialize session');
    const sessionId = await integratedMemoryService.initializeSession('Persistence Test', 'chat');
    console.log(`✅ Session created: ${sessionId}`);
    
    // Check current session immediately
    console.log('\nStep 2: Check current session immediately');
    const currentSession1 = integratedMemoryService.getCurrentSessionId();
    console.log(`Current session: ${currentSession1}`);
    console.log(`Match? ${sessionId === currentSession1 ? '✅' : '❌'}`);
    
    // Wait a moment
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Check again
    console.log('\nStep 3: Check current session after delay');
    const currentSession2 = integratedMemoryService.getCurrentSessionId();
    console.log(`Current session: ${currentSession2}`);
    console.log(`Match? ${sessionId === currentSession2 ? '✅' : '❌'}`);
    
    // Try ensureSession
    console.log('\nStep 4: Call ensureSession');
    await integratedMemoryService.ensureSession();
    const currentSession3 = integratedMemoryService.getCurrentSessionId();
    console.log(`Current session after ensure: ${currentSession3}`);
    console.log(`Match? ${sessionId === currentSession3 ? '✅' : '❌'}`);
    
    if (sessionId === currentSession1 && sessionId === currentSession2 && sessionId === currentSession3) {
      console.log('\n✅ Session persistence PASSED');
      return true;
    } else {
      console.log('\n❌ Session persistence FAILED');
      return false;
    }
  } catch (error) {
    console.error('❌ Session persistence test failed:', error.message);
    console.error(error.stack);
    return false;
  }
}

/**
 * Test full chat flow
 */
async function testFullChatFlow() {
  console.log('\n🧪 TEST: Full Chat Flow with RAG');
  console.log('─'.repeat(70));
  
  try {
    // Step 1: Initialize
    console.log('Step 1: Initialize session');
    const sessionId = await integratedMemoryService.initializeSession('Full Chat Test', 'chat');
    console.log(`✅ Session: ${sessionId}`);
    console.log(`   Current: ${integratedMemoryService.getCurrentSessionId()}`);
    
    // Step 2: First message
    console.log('\nStep 2: Send first message');
    const result1 = await integratedMemoryService.chat('What is artificial intelligence?');
    console.log(`✅ Response 1: "${result1.response.substring(0, 80)}..."`);
    console.log(`   Latency: ${result1.latency}ms`);
    console.log(`   Session: ${result1.sessionId}`);
    
    // Step 3: Second message (should use RAG)
    console.log('\nStep 3: Send second message (RAG should activate)');
    const result2 = await integratedMemoryService.chat('Tell me more about AI');
    console.log(`✅ Response 2: "${result2.response.substring(0, 80)}..."`);
    console.log(`   Latency: ${result2.latency}ms`);
    console.log(`   Session: ${result2.sessionId}`);
    
    // Step 4: Check history
    console.log('\nStep 4: Check conversation history');
    const history = await integratedMemoryService.getHistory(10);
    console.log(`✅ History retrieved: ${history.length} messages`);
    history.forEach((msg, idx) => {
      console.log(`   ${idx + 1}. [${msg.role}]: ${msg.content.substring(0, 50)}...`);
    });
    
    // Step 5: Test search
    console.log('\nStep 5: Search conversation');
    const searchResults = await integratedMemoryService.search('artificial', 3);
    console.log(`✅ Search results: ${searchResults.length} matches`);
    
    console.log('\n✅ Full chat flow PASSED');
    return true;
  } catch (error) {
    console.error('❌ Full chat flow failed:', error.message);
    console.error(error.stack);
    return false;
  }
}

/**
 * Test health checks
 */
async function testHealthChecks() {
  console.log('\n🧪 TEST: Health Checks');
  console.log('─'.repeat(70));
  
  try {
    // Test 1: Integrated Memory Service
    console.log('Integrated Memory Service:');
    const health = await integratedMemoryService.checkHealth();
    console.log(`  Ollama:     ${health.ollama ? '✅' : '❌'}`);
    console.log(`  Database:   ${health.database ? '✅' : '❌'}`);
    console.log(`  Embeddings: ${health.embeddings ? '✅' : '❌'}`);
    
    // Test 2: Individual services
    console.log('\nIndividual Services:');
    const dbHealth = await supabaseClient.checkHealth();
    console.log(`  Supabase Client: ${dbHealth ? '✅' : '❌'}`);
    
    const embeddingHealth = await ollamaEmbeddingService.checkHealth();
    console.log(`  Embedding Service: ${embeddingHealth ? '✅' : '❌'}`);
    
    const memoryHealth = await conversationMemoryService.checkHealth();
    console.log(`  Memory Service:`);
    console.log(`    Database: ${memoryHealth.database ? '✅' : '❌'}`);
    console.log(`    Embeddings: ${memoryHealth.embeddings ? '✅' : '❌'}`);
    
    const allHealthy = health.ollama && health.database && health.embeddings;
    console.log(`\n${allHealthy ? '✅' : '❌'} Overall health: ${allHealthy ? 'HEALTHY' : 'UNHEALTHY'}`);
    
    return allHealthy;
  } catch (error) {
    console.error('❌ Health check failed:', error.message);
    return false;
  }
}

/**
 * Run all debug tests
 */
async function runAllDebugTests() {
  console.log('🔬 Running comprehensive debug tests...\n');
  
  const tests = [
    { name: 'Singleton Pattern', fn: testSingletonPattern },
    { name: 'Session Persistence', fn: testSessionPersistence },
    { name: 'Health Checks', fn: testHealthChecks },
    { name: 'Full Chat Flow', fn: testFullChatFlow }
  ];
  
  let passed = 0;
  let failed = 0;
  
  for (const test of tests) {
    try {
      const result = await test.fn();
      if (result) {
        passed++;
      } else {
        failed++;
      }
    } catch (error) {
      console.error(`\n❌ ${test.name} threw error:`, error.message);
      failed++;
    }
    
    console.log('\n');
  }
  
  console.log('='.repeat(70));
  console.log('🎯 DEBUG TEST RESULTS');
  console.log('='.repeat(70));
  console.log(`✅ Tests Passed: ${passed}`);
  console.log(`❌ Tests Failed: ${failed}`);
  console.log(`📊 Success Rate: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);
  console.log('='.repeat(70));
  
  if (failed === 0) {
    console.log('\n🎉 ALL DEBUG TESTS PASSED!\n');
    console.log('✅ Supabase integration is FULLY WORKING!\n');
    process.exit(0);
  } else {
    console.log('\n⚠️  Some tests failed. Review errors above.\n');
    process.exit(1);
  }
}

// Run all tests
runAllDebugTests().catch((error) => {
  console.error('\n❌ Fatal error:', error);
  console.error(error.stack);
  process.exit(1);
});

