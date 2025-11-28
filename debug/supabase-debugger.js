/**
 * Supabase Interactive Debugger
 * Interactive command-line tool for debugging Supabase + Memory services
 * 
 * Run: node debug/supabase-debugger.js
 */

import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';
import readline from 'readline';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load environment variables
const envPath = path.join(__dirname, '..', '.env');
dotenv.config({ path: envPath, override: true });

// Import services
import { supabaseClient } from '../services/memory/supabase-client.js';
import { ollamaEmbeddingService } from '../services/ai/ollama-embedding-service.js';
import { conversationMemoryService } from '../services/memory/conversation-memory-service.js';
import { integratedMemoryService } from '../services/memory/integrated-memory-service.js';

// Create readline interface
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: '🔧 SUPABASE> '
});

console.log('\n' + '='.repeat(70));
console.log('🔧 SUPABASE INTERACTIVE DEBUGGER');
console.log('='.repeat(70));
console.log('\nType "help" for available commands\n');

/**
 * Print help menu
 */
function printHelp() {
  console.log('\n📋 Available Commands:');
  console.log('─'.repeat(70));
  console.log('  health              - Check health of all services');
  console.log('  metrics             - Show performance metrics');
  console.log('  status              - Show system status');
  console.log('  create-session      - Create a new chat session');
  console.log('  list-sessions       - List all sessions');
  console.log('  set-session <id>    - Set current session ID');
  console.log('  get-session         - Get current session ID');
  console.log('  chat <message>      - Send a chat message');
  console.log('  history [limit]     - Get conversation history');
  console.log('  search <query>      - Search conversation history');
  console.log('  test-embedding      - Test embedding generation');
  console.log('  test-rag            - Test RAG functionality');
  console.log('  enable-rag          - Enable RAG');
  console.log('  disable-rag         - Disable RAG');
  console.log('  clear               - Clear console');
  console.log('  exit / quit         - Exit debugger');
  console.log('─'.repeat(70) + '\n');
}

/**
 * Check health of all services
 */
async function checkHealth() {
  console.log('\n🏥 Checking service health...\n');
  
  try {
    const health = await integratedMemoryService.checkHealth();
    
    console.log('Service Health Status:');
    console.log(`  Ollama:     ${health.ollama ? '✅ HEALTHY' : '❌ UNHEALTHY'}`);
    console.log(`  Database:   ${health.database ? '✅ HEALTHY' : '❌ UNHEALTHY'}`);
    console.log(`  Embeddings: ${health.embeddings ? '✅ HEALTHY' : '❌ UNHEALTHY'}`);
    
    const allHealthy = health.ollama && health.database && health.embeddings;
    console.log(`\n${allHealthy ? '✅' : '❌'} Overall: ${allHealthy ? 'ALL SYSTEMS OPERATIONAL' : 'SOME SERVICES DOWN'}\n`);
  } catch (error) {
    console.error('❌ Health check failed:', error.message);
  }
}

/**
 * Show metrics
 */
async function showMetrics() {
  console.log('\n📊 Performance Metrics:\n');
  
  try {
    const metrics = integratedMemoryService.getMetrics();
    
    console.log('Memory Service:');
    console.log(`  Total Sessions: ${metrics.memory.totalSessions}`);
    console.log(`  Total Messages: ${metrics.memory.totalMessages}`);
    console.log(`  Total Embeddings: ${metrics.memory.totalEmbeddings}`);
    console.log(`  Vector Searches: ${metrics.memory.totalVectorSearches}`);
    console.log(`  Avg RAG Latency: ${metrics.memory.avgRAGLatency}ms`);
    
    console.log('\nCurrent State:');
    console.log(`  Session ID: ${metrics.currentSession || 'None'}`);
    console.log(`  RAG Enabled: ${metrics.ragEnabled ? '✅' : '❌'}`);
    
    if (metrics.memory.dbMetrics) {
      console.log('\nDatabase Metrics:');
      console.log(`  Total Queries: ${metrics.memory.dbMetrics.totalQueries}`);
      console.log(`  Success Rate: ${metrics.memory.dbMetrics.successRate}`);
      console.log(`  Avg Latency: ${metrics.memory.dbMetrics.avgLatency.toFixed(2)}ms`);
    }
    
    if (metrics.memory.embeddingMetrics) {
      console.log('\nEmbedding Metrics:');
      console.log(`  Total Embeddings: ${metrics.memory.embeddingMetrics.totalEmbeddings}`);
      console.log(`  Success Rate: ${metrics.memory.embeddingMetrics.successRate}`);
      console.log(`  Avg Latency: ${metrics.memory.embeddingMetrics.avgLatency.toFixed(2)}ms`);
    }
    
    console.log();
  } catch (error) {
    console.error('❌ Failed to get metrics:', error.message);
  }
}

/**
 * Show system status
 */
async function showStatus() {
  console.log('\n📡 System Status:\n');
  
  try {
    const health = await integratedMemoryService.checkHealth();
    const metrics = integratedMemoryService.getMetrics();
    const sessionId = integratedMemoryService.getCurrentSessionId();
    
    console.log('Health:');
    console.log(`  Ollama:     ${health.ollama ? '✅' : '❌'}`);
    console.log(`  Database:   ${health.database ? '✅' : '❌'}`);
    console.log(`  Embeddings: ${health.embeddings ? '✅'}`);
    
    console.log('\nConfiguration:');
    console.log(`  RAG Enabled: ${metrics.ragEnabled ? '✅' : '❌'}`);
    console.log(`  Current Session: ${sessionId || 'None'}`);
    
    console.log('\nEnvironment:');
    console.log(`  SUPABASE_URL: ${process.env.SUPABASE_URL ? '✅ Set' : '❌ Missing'}`);
    console.log(`  OLLAMA_BASE_URL: ${process.env.OLLAMA_BASE_URL || 'http://localhost:11434'}`);
    console.log(`  OLLAMA_MODEL: ${process.env.OLLAMA_MODEL || 'llama3.1:8b-instruct-q8_0'}`);
    console.log(`  ENABLE_RAG: ${process.env.ENABLE_RAG || 'false'}`);
    
    console.log();
  } catch (error) {
    console.error('❌ Failed to get status:', error.message);
  }
}

/**
 * Create a new session
 */
async function createSession() {
  console.log('\n📝 Creating new session...\n');
  
  try {
    const session = await integratedMemoryService.initializeSession('Debug Session', 'chat');
    console.log(`✅ Session created: ${session}`);
    console.log(`   Session ID: ${session}\n`);
  } catch (error) {
    console.error('❌ Failed to create session:', error.message);
  }
}

/**
 * List all sessions
 */
async function listSessions() {
  console.log('\n📋 Listing sessions...\n');
  
  try {
    const sessions = await conversationMemoryService.getSessions(null, 20);
    
    if (sessions.length === 0) {
      console.log('No sessions found.\n');
      return;
    }
    
    sessions.forEach((session, idx) => {
      console.log(`${idx + 1}. ${session.title || 'Untitled'}`);
      console.log(`   ID: ${session.id}`);
      console.log(`   Mode: ${session.mode}`);
      console.log(`   Created: ${new Date(session.created_at).toLocaleString()}`);
      console.log();
    });
  } catch (error) {
    console.error('❌ Failed to list sessions:', error.message);
  }
}

/**
 * Set current session
 */
async function setSession(sessionId) {
  if (!sessionId) {
    console.log('❌ Please provide a session ID: set-session <id>\n');
    return;
  }
  
  console.log(`\n🔧 Setting current session to: ${sessionId}\n`);
  
  try {
    integratedMemoryService.setCurrentSessionId(sessionId);
    console.log('✅ Session set successfully\n');
  } catch (error) {
    console.error('❌ Failed to set session:', error.message);
  }
}

/**
 * Get current session
 */
function getSession() {
  const sessionId = integratedMemoryService.getCurrentSessionId();
  console.log(`\n📌 Current Session ID: ${sessionId || 'None'}\n`);
}

/**
 * Send a chat message
 */
async function chat(message) {
  if (!message) {
    console.log('❌ Please provide a message: chat <message>\n');
    return;
  }
  
  console.log(`\n💬 Sending message: "${message}"\n`);
  
  try {
    const startTime = Date.now();
    const result = await integratedMemoryService.chat(message);
    const latency = Date.now() - startTime;
    
    console.log('✅ Response received:');
    console.log(`   "${result.response}"`);
    console.log(`   Latency: ${result.latency}ms`);
    console.log(`   Session: ${result.sessionId}`);
    console.log();
  } catch (error) {
    console.error('❌ Chat failed:', error.message);
  }
}

/**
 * Get conversation history
 */
async function getHistory(limit = 20) {
  console.log(`\n📜 Getting conversation history (limit: ${limit})...\n`);
  
  try {
    const history = await integratedMemoryService.getHistory(parseInt(limit));
    
    if (history.length === 0) {
      console.log('No messages found.\n');
      return;
    }
    
    history.forEach((msg, idx) => {
      console.log(`${idx + 1}. [${msg.role.toUpperCase()}]`);
      console.log(`   ${msg.content.substring(0, 100)}${msg.content.length > 100 ? '...' : ''}`);
      console.log(`   ${new Date(msg.created_at).toLocaleString()}`);
      console.log();
    });
  } catch (error) {
    console.error('❌ Failed to get history:', error.message);
  }
}

/**
 * Search conversation
 */
async function search(query) {
  if (!query) {
    console.log('❌ Please provide a search query: search <query>\n');
    return;
  }
  
  console.log(`\n🔍 Searching for: "${query}"\n`);
  
  try {
    const results = await integratedMemoryService.search(query, 10);
    
    if (results.length === 0) {
      console.log('No results found.\n');
      return;
    }
    
    results.forEach((result, idx) => {
      console.log(`${idx + 1}. [Similarity: ${(result.similarity * 100).toFixed(1)}%]`);
      console.log(`   ${result.content.substring(0, 100)}${result.content.length > 100 ? '...' : ''}`);
      console.log();
    });
  } catch (error) {
    console.error('❌ Search failed:', error.message);
  }
}

/**
 * Test embedding generation
 */
async function testEmbedding() {
  console.log('\n🧪 Testing embedding generation...\n');
  
  try {
    const testText = "This is a test message for embedding generation.";
    console.log(`Text: "${testText}"`);
    
    const startTime = Date.now();
    const embedding = await ollamaEmbeddingService.generateEmbedding(testText);
    const latency = Date.now() - startTime;
    
    console.log(`✅ Embedding generated:`);
    console.log(`   Dimension: ${embedding.length}`);
    console.log(`   Latency: ${latency}ms`);
    console.log(`   Sample: [${embedding.slice(0, 5).map(v => v.toFixed(4)).join(', ')}...]`);
    console.log();
  } catch (error) {
    console.error('❌ Embedding test failed:', error.message);
  }
}

/**
 * Test RAG functionality
 */
async function testRAG() {
  console.log('\n🧪 Testing RAG functionality...\n');
  
  try {
    // Ensure we have a session
    await integratedMemoryService.ensureSession();
    const sessionId = integratedMemoryService.getCurrentSessionId();
    
    console.log(`Session: ${sessionId}`);
    
    // Send first message
    console.log('\n1. Sending first message...');
    const result1 = await integratedMemoryService.chat('What is machine learning?');
    console.log(`   Response: "${result1.response.substring(0, 80)}..."`);
    
    // Wait a bit for embedding generation
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Send second message (should use RAG)
    console.log('\n2. Sending follow-up message (RAG should activate)...');
    const result2 = await integratedMemoryService.chat('Tell me more about that');
    console.log(`   Response: "${result2.response.substring(0, 80)}..."`);
    
    console.log('\n✅ RAG test completed\n');
  } catch (error) {
    console.error('❌ RAG test failed:', error.message);
  }
}

/**
 * Enable RAG
 */
function enableRAG() {
  integratedMemoryService.setRAG(true);
  console.log('\n✅ RAG enabled\n');
}

/**
 * Disable RAG
 */
function disableRAG() {
  integratedMemoryService.setRAG(false);
  console.log('\n✅ RAG disabled\n');
}

/**
 * Process command
 */
async function processCommand(input) {
  const parts = input.trim().split(' ');
  const command = parts[0].toLowerCase();
  const args = parts.slice(1).join(' ');
  
  switch (command) {
    case 'help':
    case 'h':
      printHelp();
      break;
    case 'health':
      await checkHealth();
      break;
    case 'metrics':
      await showMetrics();
      break;
    case 'status':
      await showStatus();
      break;
    case 'create-session':
      await createSession();
      break;
    case 'list-sessions':
      await listSessions();
      break;
    case 'set-session':
      await setSession(args);
      break;
    case 'get-session':
      getSession();
      break;
    case 'chat':
      await chat(args);
      break;
    case 'history':
      await getHistory(args || 20);
      break;
    case 'search':
      await search(args);
      break;
    case 'test-embedding':
      await testEmbedding();
      break;
    case 'test-rag':
      await testRAG();
      break;
    case 'enable-rag':
      enableRAG();
      break;
    case 'disable-rag':
      disableRAG();
      break;
    case 'clear':
      console.clear();
      break;
    case 'exit':
    case 'quit':
    case 'q':
      console.log('\n👋 Goodbye!\n');
      rl.close();
      process.exit(0);
      break;
    case '':
      // Empty command, do nothing
      break;
    default:
      console.log(`❌ Unknown command: ${command}`);
      console.log('Type "help" for available commands\n');
  }
}

// Start interactive mode
rl.prompt();

rl.on('line', async (input) => {
  await processCommand(input);
  rl.prompt();
});

rl.on('close', () => {
  console.log('\n👋 Goodbye!\n');
  process.exit(0);
});

// Handle Ctrl+C
process.on('SIGINT', () => {
  console.log('\n\n👋 Goodbye!\n');
  rl.close();
  process.exit(0);
});

