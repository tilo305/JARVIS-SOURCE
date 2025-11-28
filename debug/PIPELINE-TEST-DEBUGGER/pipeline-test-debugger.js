#!/usr/bin/env node

/**
 * PIPELINE TEST COMPREHENSIVE DEBUGGER
 * 
 * Comprehensive debugging tool for pipeline test failures
 * Detects and fixes all issues found in pipeline tests
 * 
 * Run: node debug/PIPELINE-TEST-DEBUGGER/pipeline-test-debugger.js
 */

import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load environment
const envPath = path.join(__dirname, '..', '..', '.env');
dotenv.config({ path: envPath, override: true });

console.log('\n' + '='.repeat(70));
console.log('🔴 PIPELINE TEST COMPREHENSIVE DEBUGGER');
console.log('='.repeat(70) + '\n');

const issues = [];
const fixes = [];

/**
 * Test 1: Run Pipeline Test and Capture Errors
 */
async function test1_RunPipelineTest() {
  console.log('🧪 TEST 1: Running Pipeline Test');
  console.log('─'.repeat(70));
  
  try {
    const testPath = path.join(__dirname, '..', '..', 'tests', 'pipeline-test.js');
    const { stdout, stderr } = await execAsync(`node "${testPath}"`, {
      cwd: path.join(__dirname, '..', '..'),
      maxBuffer: 10 * 1024 * 1024 // 10MB
    });
    
    const output = stdout + stderr;
    
    // Parse errors
    const errorPatterns = [
      { pattern: /response\.body\.on is not a function/, name: 'Ollama Streaming Error', severity: 'HIGH' },
      { pattern: /Supabase health check failed/, name: 'Supabase Connection Error', severity: 'MEDIUM' },
      { pattern: /WebSocket not connected/, name: 'Cartesia WebSocket Error', severity: 'LOW' },
      { pattern: /stream\.next is not a function/, name: 'Stream Iterator Error', severity: 'HIGH' },
      { pattern: /client\.disconnectSTT is not a function/, name: 'Cartesia Disconnect Error', severity: 'LOW' },
    ];
    
    errorPatterns.forEach(({ pattern, name, severity }) => {
      if (pattern.test(output)) {
        issues.push({ name, severity, detected: true });
        console.log(`❌ ${name} (${severity})`);
      }
    });
    
    // Check test results
    const successMatch = output.match(/Success Rate: ([\d.]+)%/);
    if (successMatch) {
      const successRate = parseFloat(successMatch[1]);
      console.log(`\n📊 Success Rate: ${successRate}%`);
      
      if (successRate < 100) {
        const failedMatch = output.match(/Tests Failed: (\d+)/);
        if (failedMatch) {
          console.log(`❌ Tests Failed: ${failedMatch[1]}`);
        }
      } else {
        console.log('✅ All tests passed!');
      }
    }
    
    return output;
  } catch (error) {
    console.log('❌ Error running pipeline test:', error.message);
    return null;
  }
}

/**
 * Test 2: Check Ollama Streaming Fix
 */
async function test2_CheckOllamaFix() {
  console.log('\n🧪 TEST 2: Checking Ollama Streaming Fix');
  console.log('─'.repeat(70));
  
  try {
    const servicePath = path.join(__dirname, '..', '..', 'services', 'ai', 'agentic-ollama-service.js');
    const fs = await import('fs/promises');
    const content = await fs.readFile(servicePath, 'utf-8');
    
    // Check for fix
    const hasReadableImport = content.includes("import { Readable } from 'stream'");
    const hasStreamConversion = content.includes('response.body.getReader') || content.includes('typeof response.body.on');
    
    if (hasReadableImport && hasStreamConversion) {
      console.log('✅ Ollama streaming fix applied');
      fixes.push({ name: 'Ollama Streaming', status: 'APPLIED' });
      return true;
    } else {
      console.log('❌ Ollama streaming fix NOT applied');
      console.log('   Missing: Readable import or stream conversion');
      fixes.push({ name: 'Ollama Streaming', status: 'PENDING', action: 'Apply fix from debug/OLLAMA-STREAMING-FIX/' });
      return false;
    }
  } catch (error) {
    console.log('❌ Error checking fix:', error.message);
    return false;
  }
}

/**
 * Test 3: Check Supabase Configuration
 */
async function test3_CheckSupabase() {
  console.log('\n🧪 TEST 3: Checking Supabase Configuration');
  console.log('─'.repeat(70));
  
  const hasUrl = !!process.env.SUPABASE_URL;
  const hasKey = !!process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  console.log(`Supabase URL: ${hasUrl ? '✅' : '❌'}`);
  console.log(`Supabase Key: ${hasKey ? '✅' : '❌'}`);
  
  if (!hasUrl || !hasKey) {
    issues.push({ name: 'Supabase Configuration', severity: 'MEDIUM', detected: true });
    fixes.push({ name: 'Supabase Config', status: 'PENDING', action: 'Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env' });
    return false;
  }
  
  // Test connection
  try {
    const { supabaseClient } = await import('../../services/memory/supabase-client.js');
    const isHealthy = await supabaseClient.checkHealth();
    
    if (isHealthy) {
      console.log('✅ Supabase connection healthy');
      return true;
    } else {
      console.log('❌ Supabase health check failed');
      issues.push({ name: 'Supabase Connection', severity: 'MEDIUM', detected: true });
      fixes.push({ name: 'Supabase Connection', status: 'PENDING', action: 'Check Supabase URL and API key validity' });
      return false;
    }
  } catch (error) {
    console.log('❌ Supabase error:', error.message);
    issues.push({ name: 'Supabase Error', severity: 'MEDIUM', detected: true });
    return false;
  }
}

/**
 * Test 4: Check Environment Variables
 */
async function test4_CheckEnvironment() {
  console.log('\n🧪 TEST 4: Checking Environment Variables');
  console.log('─'.repeat(70));
  
  const required = [
    'OLLAMA_BASE_URL',
    'OLLAMA_MODEL',
    'CARTESIA_API_KEY',
    'CARTESIA_VOICE_ID'
  ];
  
  const missing = [];
  required.forEach(varName => {
    const has = !!process.env[varName];
    console.log(`${varName}: ${has ? '✅' : '❌'}`);
    if (!has) missing.push(varName);
  });
  
  if (missing.length > 0) {
    issues.push({ name: 'Missing Environment Variables', severity: 'HIGH', detected: true, vars: missing });
    fixes.push({ name: 'Environment Variables', status: 'PENDING', action: `Set missing vars: ${missing.join(', ')}` });
    return false;
  }
  
  console.log('✅ All required environment variables present');
  return true;
}

/**
 * Generate Fix Report
 */
function generateFixReport() {
  console.log('\n' + '='.repeat(70));
  console.log('📋 FIX REPORT');
  console.log('='.repeat(70));
  
  if (issues.length === 0) {
    console.log('✅ No issues detected!');
    return;
  }
  
  console.log(`\n🔴 Issues Detected: ${issues.length}`);
  issues.forEach((issue, index) => {
    console.log(`\n${index + 1}. ${issue.name} (${issue.severity})`);
    if (issue.vars) {
      console.log(`   Missing: ${issue.vars.join(', ')}`);
    }
  });
  
  console.log(`\n🔧 Fixes Available: ${fixes.length}`);
  fixes.forEach((fix, index) => {
    console.log(`\n${index + 1}. ${fix.name}: ${fix.status}`);
    if (fix.action) {
      console.log(`   Action: ${fix.action}`);
    }
  });
  
  // Generate fix script
  console.log('\n📝 Recommended Actions:');
  fixes.forEach((fix, index) => {
    if (fix.status === 'PENDING') {
      console.log(`\n${index + 1}. ${fix.name}:`);
      console.log(`   ${fix.action}`);
    }
  });
}

/**
 * Run all tests
 */
async function runAllTests() {
  const output = await test1_RunPipelineTest();
  await test2_CheckOllamaFix();
  await test3_CheckSupabase();
  await test4_CheckEnvironment();
  
  generateFixReport();
  
  console.log('\n' + '='.repeat(70));
  console.log('✅ Debugging complete');
  console.log('='.repeat(70) + '\n');
}

// Run
runAllTests().catch(console.error);

