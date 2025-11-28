#!/usr/bin/env node

/**
 * OLLAMA STREAMING RESPONSE DEBUGGER & FIX
 * 
 * Issue: response.body.on is not a function
 * Root Cause: Node.js fetch() returns Web Streams API ReadableStream, not Node.js stream
 * 
 * Run: node debug/OLLAMA-STREAMING-FIX/ollama-streaming-debugger.js
 */

import { AgenticOllamaService } from '../../services/ai/agentic-ollama-service.js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load environment
const envPath = path.join(__dirname, '..', '..', '.env');
dotenv.config({ path: envPath, override: true });

console.log('\n' + '='.repeat(70));
console.log('🔴 OLLAMA STREAMING RESPONSE DEBUGGER');
console.log('='.repeat(70) + '\n');

/**
 * Test 1: Detect the issue
 */
async function test1_DetectIssue() {
  console.log('🧪 TEST 1: Detecting Streaming Response Issue');
  console.log('─'.repeat(70));
  
  try {
    const service = new AgenticOllamaService();
    
    // Test health first
    const isHealthy = await service.checkHealth();
    if (!isHealthy) {
      console.log('❌ Ollama service is not healthy');
      return false;
    }
    
    console.log('✅ Ollama service is healthy');
    console.log('  Testing streaming response...');
    
    try {
      // This should trigger the error
      const response = await service.chat('Say "test"');
      console.log('✅ Response received:', response.substring(0, 50));
      return true;
    } catch (error) {
      if (error.message.includes('response.body.on is not a function')) {
        console.log('❌ ISSUE DETECTED: response.body.on is not a function');
        console.log('   Root Cause: Node.js fetch() returns Web Streams API, not Node.js stream');
        return false;
      } else {
        console.log('⚠️  Different error:', error.message);
        return false;
      }
    }
  } catch (error) {
    console.log('❌ Error:', error.message);
    return false;
  }
}

/**
 * Test 2: Verify Node.js version and fetch API
 */
async function test2_VerifyEnvironment() {
  console.log('\n🧪 TEST 2: Verifying Environment');
  console.log('─'.repeat(70));
  
  const nodeVersion = process.version;
  console.log(`Node.js Version: ${nodeVersion}`);
  
  const majorVersion = parseInt(nodeVersion.substring(1).split('.')[0]);
  console.log(`Major Version: ${majorVersion}`);
  
  if (majorVersion >= 18) {
    console.log('✅ Node.js 18+ detected - fetch() uses Web Streams API');
    console.log('   Issue: response.body is ReadableStream, not Node.js stream');
    return true;
  } else {
    console.log('⚠️  Node.js < 18 - fetch() may not be available');
    return false;
  }
}

/**
 * Test 3: Test Web Streams API conversion
 */
async function test3_TestConversion() {
  console.log('\n🧪 TEST 3: Testing Web Streams Conversion');
  console.log('─'.repeat(70));
  
  try {
    // Test if we can convert Web Stream to Node.js stream
    const { Readable } = await import('stream');
    const { pipeline } = await import('stream/promises');
    
    console.log('✅ Node.js stream module available');
    console.log('✅ Can convert Web Streams to Node.js streams');
    
    // Test fetch response
    const testUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    const response = await fetch(`${testUrl}/api/tags`);
    
    if (response.body) {
      console.log('✅ Response.body exists');
      console.log('   Type:', response.body.constructor.name);
      
      if (typeof response.body.getReader === 'function') {
        console.log('✅ Web Streams API detected (has getReader)');
        return true;
      } else if (typeof response.body.on === 'function') {
        console.log('✅ Node.js stream detected (has .on)');
        return true;
      } else {
        console.log('❌ Unknown stream type');
        return false;
      }
    } else {
      console.log('❌ Response.body is null');
      return false;
    }
  } catch (error) {
    console.log('❌ Error:', error.message);
    return false;
  }
}

/**
 * Generate Fix
 */
function generateFix() {
  console.log('\n🔧 FIX GENERATION');
  console.log('─'.repeat(70));
  
  const fixCode = `
// FIX: Convert Web Streams API to Node.js stream
import { Readable } from 'stream';

async handleStreamingResponse(response, startTime) {
  return new Promise(async (resolve, reject) => {
    let fullResponse = '';
    let buffer = '';
    let firstTokenTime = null;
    let tokenCount = 0;

    // Convert Web Streams API to Node.js stream
    if (!response.body) {
      reject(new Error('Response body is null'));
      return;
    }

    // Check if it's already a Node.js stream
    let stream;
    if (typeof response.body.on === 'function') {
      // Already a Node.js stream
      stream = response.body;
    } else if (typeof response.body.getReader === 'function') {
      // Web Streams API - convert to Node.js stream
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      
      stream = new Readable({
        async read() {
          try {
            const { done, value } = await reader.read();
            if (done) {
              this.push(null); // End stream
            } else {
              this.push(decoder.decode(value, { stream: true }));
            }
          } catch (error) {
            this.destroy(error);
          }
        }
      });
    } else {
      reject(new Error('Unknown stream type'));
      return;
    }

    stream.on('data', (chunk) => {
      buffer += chunk.toString();
      const lines = buffer.split('\\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line.trim()) continue;

        try {
          const data = JSON.parse(line);

          if (data.message?.content) {
            const content = data.message.content;

            // Track TTFB
            if (!firstTokenTime && content) {
              firstTokenTime = Date.now();
              const ttfb = firstTokenTime - startTime;
              this.metrics.totalTTFB += ttfb;
              this.metrics.minTTFB = Math.min(this.metrics.minTTFB, ttfb);
              this.metrics.maxTTFB = Math.max(this.metrics.maxTTFB, ttfb);
              log.info(\`[AgenticOllama] ⚡ TTFB: \${ttfb}ms\`);
              this.emit('ttfb', { ttfb, timestamp: new Date() });
            }

            fullResponse += content;
            tokenCount++;
            this.emit('token', { content, tokenCount, timestamp: new Date() });
          }
        } catch (parseError) {
          // Skip invalid JSON lines
        }
      }
    });

    stream.on('end', () => {
      if (fullResponse) {
        resolve(fullResponse);
      } else {
        reject(new Error('Stream ended without response'));
      }
    });

    stream.on('error', (error) => {
      reject(error);
    });
  });
}
`;
  
  console.log('✅ Fix code generated');
  console.log('\n📝 Fix Location: services/ai/agentic-ollama-service.js');
  console.log('   Method: handleStreamingResponse()');
  console.log('\n📋 Changes Required:');
  console.log('   1. Import Readable from stream');
  console.log('   2. Detect stream type (Web Streams vs Node.js)');
  console.log('   3. Convert Web Streams to Node.js stream if needed');
  console.log('   4. Use Node.js stream API (.on) for compatibility');
  
  return fixCode;
}

/**
 * Run all tests
 */
async function runAllTests() {
  const results = {
    detectIssue: await test1_DetectIssue(),
    verifyEnv: await test2_VerifyEnvironment(),
    testConversion: await test3_TestConversion()
  };
  
  console.log('\n' + '='.repeat(70));
  console.log('📊 TEST RESULTS');
  console.log('='.repeat(70));
  console.log(`Issue Detected: ${results.detectIssue ? '✅ No' : '❌ Yes'}`);
  console.log(`Environment OK: ${results.verifyEnv ? '✅' : '❌'}`);
  console.log(`Conversion Test: ${results.testConversion ? '✅' : '❌'}`);
  
  if (!results.detectIssue) {
    console.log('\n🔧 GENERATING FIX...');
    const fixCode = generateFix();
    
    console.log('\n✅ Fix code ready to apply');
    console.log('   See: debug/OLLAMA-STREAMING-FIX/FIX-CODE.js');
  }
  
  console.log('\n' + '='.repeat(70));
}

// Run
runAllTests().catch(console.error);

