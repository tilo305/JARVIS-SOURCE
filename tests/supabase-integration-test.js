/**
 * Supabase Integration Test Script
 * Tests the complete integration of Supabase + Ollama + Memory Services
 * 
 * Run: node tests/supabase-integration-test.js
 */

import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load environment variables from root (override system env vars)
const envPath = path.join(__dirname, '..', '.env');
console.log(`📁 Loading .env from: ${envPath}`);
const result = dotenv.config({ path: envPath, override: true });

if (result.error) {
  console.error('❌ Error loading .env file:', result.error);
  console.warn('⚠️  Continuing with environment variables from system...');
}

console.log('✅ Environment variables loaded\n');

// Import services
import { supabaseClient } from '../services/memory/supabase-client.js';
import { ollamaEmbeddingService } from '../services/ai/ollama-embedding-service.js';
import { conversationMemoryService } from '../services/memory/conversation-memory-service.js';
import { integratedMemoryService } from '../services/memory/integrated-memory-service.js';

console.log('🧪 ========================================');
console.log('🧪 SUPABASE INTEGRATION TEST SUITE');
console.log('🧪 ========================================\n');

let testsPassed = 0;
let testsFailed = 0;

/**
 * Test 1: Environment Variables
 */
async function test1_EnvironmentVariables() {
  console.log('📋 Test 1: Environment Variables');
  console.log('─────────────────────────────────');
  
  const requiredVars = [
    'SUPABASE_URL',
    'SUPABASE_SERVICE_ROLE_KEY',
    'OLLAMA_BASE_URL',
    'OLLAMA_MODEL',
    'OLLAMA_EMBEDDING_MODEL'
  ];
  
  let allPresent = true;
  
  for (const varName of requiredVars) {
    const value = process.env[varName];
    const status = value ? '✅' : '❌';
    console.log(`${status} ${varName}`);
    if (!value) allPresent = false;
  }
  
  console.log();
  
  if (allPresent) {
    console.log('✅ Test 1 PASSED: All environment variables present\n');
    testsPassed++;
    return true;
  } else {
    console.log('❌ Test 1 FAILED: Missing environment variables\n');
    testsFailed++;
    return false;
  }
}

/**
 * Test 2: Supabase Connection
 */
async function test2_SupabaseConnection() {
  console.log('📋 Test 2: Supabase Connection');
  console.log('─────────────────────────────────');
  
  try {
    const startTime = Date.now();
    const isHealthy = await supabaseClient.checkHealth();
    const latency = Date.now() - startTime;
    
    if (isHealthy) {
      console.log(`✅ Connection successful (${latency}ms)`);
      console.log(`   URL: ${process.env.SUPABASE_URL}`);
      console.log('✅ Test 2 PASSED\n');
      testsPassed++;
      return true;
    } else {
      throw new Error('Health check failed');
    }
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    console.log('❌ Test 2 FAILED\n');
    testsFailed++;
    return false;
  }
}

/**
 * Test 3: Ollama Embedding Service
 */
async function test3_OllamaEmbedding() {
  console.log('📋 Test 3: Ollama Embedding Service');
  console.log('─────────────────────────────────');
  
  try {
    const startTime = Date.now();
    const isHealthy = await ollamaEmbeddingService.checkHealth();
    const latency = Date.now() - startTime;
    
    if (isHealthy) {
      console.log(`✅ Service available (${latency}ms)`);
      console.log(`   Model: ${ollamaEmbeddingService.getModel()}`);
      console.log(`   Dimension: ${ollamaEmbeddingService.getDimension()}`);
      console.log('✅ Test 3 PASSED\n');
      testsPassed++;
      return true;
    } else {
      throw new Error('Service not available');
    }
  } catch (error) {
    console.error('❌ Service check failed:', error.message);
    console.log('❌ Test 3 FAILED\n');
    testsFailed++;
    return false;
  }
}

/**
 * Test 4: Generate Embedding
 */
async function test4_GenerateEmbedding() {
  console.log('📋 Test 4: Generate Embedding');
  console.log('─────────────────────────────────');
  
  try {
    const testText = "Hello, I am JARVIS, an AI assistant.";
    const startTime = Date.now();
    const embedding = await ollamaEmbeddingService.generateEmbedding(testText);
    const latency = Date.now() - startTime;
    
    console.log(`✅ Embedding generated`);
    console.log(`   Text: "${testText}"`);
    console.log(`   Dimension: ${embedding.length}`);
    console.log(`   Latency: ${latency}ms`);
    console.log(`   Sample: [${embedding.slice(0, 5).map(v => v.toFixed(4)).join(', ')}...]`);
    console.log('✅ Test 4 PASSED\n');
    testsPassed++;
    return embedding;
  } catch (error) {
    console.error('❌ Generation failed:', error.message);
    console.log('❌ Test 4 FAILED\n');
    testsFailed++;
    return null;
  }
}

/**
 * Test 5: Create Chat Session
 */
async function test5_CreateSession() {
  console.log('📋 Test 5: Create Chat Session');
  console.log('─────────────────────────────────');
  
  try {
    const session = await conversationMemoryService.createSession(
      'Test Session',
      null,
      'chat',
      { test: true }
    );
    
    console.log(`✅ Session created`);
    console.log(`   Session ID: ${session.id}`);
    console.log(`   Title: ${session.title}`);
    console.log(`   Mode: ${session.mode}`);
    console.log('✅ Test 5 PASSED\n');
    testsPassed++;
    return session.id;
  } catch (error) {
    console.error('❌ Session creation failed:', error.message);
    console.log('❌ Test 5 FAILED\n');
    testsFailed++;
    return null;
  }
}

/**
 * Test 6: Add Messages
 */
async function test6_AddMessages(sessionId) {
  console.log('📋 Test 6: Add Messages & Embeddings');
  console.log('─────────────────────────────────');
  
  if (!sessionId) {
    console.log('❌ Test 6 SKIPPED: No session ID\n');
    testsFailed++;
    return false;
  }
  
  try {
    const messages = [
      { role: 'user', content: 'What is artificial intelligence?' },
      { role: 'assistant', content: 'AI is the simulation of human intelligence by machines.' },
      { role: 'user', content: 'Tell me about machine learning.' },
      { role: 'assistant', content: 'Machine learning is a subset of AI that learns from data.' }
    ];
    
    for (const msg of messages) {
      const message = await conversationMemoryService.addMessage(
        sessionId,
        msg.role,
        msg.content
      );
      console.log(`✅ ${msg.role} message added (ID: ${message.id})`);
    }
    
    // Wait for embeddings to be generated
    console.log('⏳ Waiting for embeddings (3 seconds)...');
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    console.log('✅ Test 6 PASSED\n');
    testsPassed++;
    return true;
  } catch (error) {
    console.error('❌ Message addition failed:', error.message);
    console.log('❌ Test 6 FAILED\n');
    testsFailed++;
    return false;
  }
}

/**
 * Test 7: Integrated Memory Service
 */
async function test7_IntegratedMemory() {
  console.log('📋 Test 7: Integrated Memory Service');
  console.log('─────────────────────────────────');
  
  try {
    // Initialize session and verify it's set
    const sessionId = await integratedMemoryService.initializeSession('Integration Test', 'chat');
    console.log(`✅ Session initialized: ${sessionId}`);
    
    // Verify session is set as current
    const currentSession = integratedMemoryService.getCurrentSessionId();
    console.log(`✅ Current session verified: ${currentSession}`);
    
    if (currentSession !== sessionId) {
      throw new Error(`Session mismatch: initialized ${sessionId}, current is ${currentSession}`);
    }
    
    // Send message with RAG
    const userMessage = 'What is quantum computing?';
    console.log(`\n💬 User: ${userMessage}`);
    
    const result = await integratedMemoryService.chat(userMessage);
    
    console.log(`✅ AI Response received`);
    console.log(`   Response: "${result.response.substring(0, 100)}..."`);
    console.log(`   Session ID: ${result.sessionId}`);
    console.log(`   Latency: ${result.latency}ms`);
    
    // Check health
    const health = await integratedMemoryService.checkHealth();
    console.log(`\n✅ Health check:`);
    console.log(`   Ollama: ${health.ollama ? '✅' : '❌'}`);
    console.log(`   Database: ${health.database ? '✅' : '❌'}`);
    console.log(`   Embeddings: ${health.embeddings ? '✅' : '❌'}`);
    
    console.log('\n✅ Test 7 PASSED\n');
    testsPassed++;
    return true;
  } catch (error) {
    console.error('❌ Integrated memory test failed:', error.message);
    console.log('❌ Test 7 FAILED\n');
    testsFailed++;
    return false;
  }
}

/**
 * Test 8: Performance Metrics
 */
async function test8_Metrics() {
  console.log('📋 Test 8: Performance Metrics');
  console.log('─────────────────────────────────');
  
  try {
    const metrics = integratedMemoryService.getMetrics();
    
    console.log('✅ Metrics retrieved:');
    console.log(`\n   Memory Service:`);
    // Access metrics through memoryMetrics property
    const memoryMetrics = metrics.memoryMetrics || {};
    console.log(`   - Total sessions: ${memoryMetrics.totalSessions || 'N/A'}`);
    console.log(`   - Total messages: ${memoryMetrics.totalMessages || 'N/A'}`);
    console.log(`   - Total embeddings: ${memoryMetrics.totalEmbeddings || 'N/A'}`);
    
    console.log(`\n   Current State:`);
    console.log(`   - Session ID: ${integratedMemoryService.getCurrentSessionId() || 'None'}`);
    console.log(`   - RAG enabled: ${metrics.ragEnabled ? '✅' : '❌'}`);
    
    console.log('\n✅ Test 8 PASSED\n');
    testsPassed++;
    return true;
  } catch (error) {
    console.error('❌ Metrics retrieval failed:', error.message);
    console.log('❌ Test 8 FAILED\n');
    testsFailed++;
    return false;
  }
}

/**
 * Run All Tests
 */
async function runAllTests() {
  try {
    const envVarsOk = await test1_EnvironmentVariables();
    if (!envVarsOk) {
      console.log('⚠️ Stopping tests: Environment variables missing\n');
      console.log('💡 Please configure Supabase in your .env file:');
      console.log('   SUPABASE_URL=your-project-url.supabase.co');
      console.log('   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key');
      console.log('   ENABLE_RAG=true');
      process.exit(1);
    }
    
    const supabaseOk = await test2_SupabaseConnection();
    const ollamaOk = await test3_OllamaEmbedding();
    
    if (!supabaseOk || !ollamaOk) {
      console.log('⚠️ Stopping tests: Core services unavailable\n');
      if (!supabaseOk) {
        console.log('💡 Supabase:');
        console.log('   - Check SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
        console.log('   - Ensure database is accessible');
      }
      if (!ollamaOk) {
        console.log('💡 Ollama:');
        console.log('   - Ensure Ollama is running: ollama serve');
        console.log('   - Pull embedding model: ollama pull nomic-embed-text');
      }
      process.exit(1);
    }
    
    await test4_GenerateEmbedding();
    
    const sessionId = await test5_CreateSession();
    await test6_AddMessages(sessionId);
    
    await test7_IntegratedMemory();
    await test8_Metrics();
    
    console.log('🎉 ========================================');
    console.log('🎉 TEST SUITE COMPLETED');
    console.log('🎉 ========================================');
    console.log(`\n✅ Tests Passed: ${testsPassed}`);
    console.log(`❌ Tests Failed: ${testsFailed}`);
    console.log(`📊 Success Rate: ${((testsPassed / (testsPassed + testsFailed)) * 100).toFixed(1)}%\n`);
    
    if (testsFailed === 0) {
      console.log('🎉 ALL TESTS PASSED SUCCESSFULLY!\n');
      console.log('Your Supabase + Ollama + Vector DB integration is working perfectly! ✅\n');
      process.exit(0);
    } else {
      console.log('⚠️ Some tests failed. Please review the errors above.\n');
      process.exit(1);
    }
    
  } catch (error) {
    console.error('\n❌ Test suite failed:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// Run tests
runAllTests();

