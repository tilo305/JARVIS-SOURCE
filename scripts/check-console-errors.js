/**
 * Check Console Errors - Real-time Console Error Checker
 * Checks for console errors in the running app
 */

import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');
const logPath = join(projectRoot, 'logs', 'app.log');

console.log('🔍 CHECKING CONSOLE ERRORS');
console.log('='.repeat(70));

// Read recent log entries
function readRecentLogs(lines = 200) {
  if (!existsSync(logPath)) {
    console.log('⚠️ Log file not found');
    return [];
  }
  
  try {
    const content = readFileSync(logPath, 'utf8');
    const allLines = content.split('\n').filter(line => line.trim());
    // Get last N lines
    return allLines.slice(-lines);
  } catch (error) {
    console.log(`⚠️ Error reading log file: ${error.message}`);
    return [];
  }
}

// Analyze console errors
function analyzeConsoleErrors(logLines) {
  const errors = {
    rendererErrors: [],
    warnings: [],
    serviceErrors: [],
    voiceBridgeErrors: [],
    otherErrors: [],
    recentErrors: []
  };
  
  // Get current timestamp (last 5 minutes)
  const fiveMinutesAgo = Date.now() - (5 * 60 * 1000);
  
  logLines.forEach(line => {
    // Extract timestamp if present
    const timestampMatch = line.match(/\[(\d{4}-\d{2}-\d{2}T[\d:\.]+Z)\]/);
    let isRecent = false;
    
    if (timestampMatch) {
      try {
        const logTime = new Date(timestampMatch[1]).getTime();
        isRecent = logTime > fiveMinutesAgo;
      } catch (e) {
        // If timestamp parsing fails, assume recent if it's in the last lines
        isRecent = logLines.indexOf(line) >= logLines.length - 50;
      }
    } else {
      // If no timestamp, assume recent if in last 50 lines
      isRecent = logLines.indexOf(line) >= logLines.length - 50;
    }
    
    if (line.includes('[ERROR]') || line.includes('[Renderer ERROR]')) {
      if (line.includes('[Renderer ERROR]')) {
        errors.rendererErrors.push({ line, isRecent });
      } else if (line.includes('Failed to initialize')) {
        errors.serviceErrors.push({ line, isRecent });
      } else if (line.includes('[VoiceBridge]')) {
        errors.voiceBridgeErrors.push({ line, isRecent });
      } else {
        errors.otherErrors.push({ line, isRecent });
      }
      
      if (isRecent) {
        errors.recentErrors.push({ line, isRecent });
      }
    } else if (line.includes('[WARN]') || line.includes('[Renderer WARNING]')) {
      errors.warnings.push({ line, isRecent });
      if (isRecent) {
        errors.recentErrors.push({ line, isRecent });
      }
    }
  });
  
  return errors;
}

// Main execution
function main() {
  console.log('\n📊 Step 1: Reading recent logs...');
  const logLines = readRecentLogs(200);
  console.log(`   Found ${logLines.length} log entries`);
  
  console.log('\n📊 Step 2: Analyzing console errors...');
  const errors = analyzeConsoleErrors(logLines);
  
  // Count errors
  const totalErrors = errors.rendererErrors.length + 
                     errors.serviceErrors.length + 
                     errors.voiceBridgeErrors.length + 
                     errors.otherErrors.length;
  const totalWarnings = errors.warnings.length;
  const recentErrors = errors.recentErrors.length;
  
  console.log(`\n📊 ERROR SUMMARY:`);
  console.log(`   Total Errors: ${totalErrors}`);
  console.log(`   Total Warnings: ${totalWarnings}`);
  console.log(`   Recent Errors (last 5 min): ${recentErrors}`);
  
  // Detailed breakdown
  if (errors.rendererErrors.length > 0) {
    console.log(`\n   Renderer Errors: ${errors.rendererErrors.length}`);
    const recentRenderer = errors.rendererErrors.filter(e => e.isRecent);
    if (recentRenderer.length > 0) {
      console.log(`     ⚠️ Recent: ${recentRenderer.length}`);
      recentRenderer.slice(0, 5).forEach(({ line }) => {
        console.log(`       - ${line.substring(0, 100)}...`);
      });
    }
  }
  
  if (errors.serviceErrors.length > 0) {
    console.log(`\n   Service Errors: ${errors.serviceErrors.length}`);
    const recentService = errors.serviceErrors.filter(e => e.isRecent);
    if (recentService.length > 0) {
      console.log(`     ⚠️ Recent: ${recentService.length}`);
      recentService.slice(0, 5).forEach(({ line }) => {
        console.log(`       - ${line.substring(0, 100)}...`);
      });
    }
  }
  
  if (errors.voiceBridgeErrors.length > 0) {
    console.log(`\n   Voice Bridge Errors: ${errors.voiceBridgeErrors.length}`);
    const recentVB = errors.voiceBridgeErrors.filter(e => e.isRecent);
    if (recentVB.length > 0) {
      console.log(`     ⚠️ Recent: ${recentVB.length}`);
      recentVB.slice(0, 5).forEach(({ line }) => {
        console.log(`       - ${line.substring(0, 100)}...`);
      });
    }
  }
  
  if (errors.warnings.length > 0) {
    console.log(`\n   Warnings: ${errors.warnings.length}`);
    const recentWarnings = errors.warnings.filter(e => e.isRecent);
    if (recentWarnings.length > 0) {
      console.log(`     ⚠️ Recent: ${recentWarnings.length}`);
      recentWarnings.slice(0, 5).forEach(({ line }) => {
        console.log(`       - ${line.substring(0, 100)}...`);
      });
    }
  }
  
  // Final status
  console.log('\n' + '='.repeat(70));
  if (recentErrors === 0 && totalErrors === 0) {
    console.log('✅ NO CONSOLE ERRORS FOUND');
    console.log('   All services appear to be running correctly');
  } else if (recentErrors === 0) {
    console.log('✅ NO RECENT CONSOLE ERRORS');
    console.log(`   Found ${totalErrors} historical errors (from previous runs)`);
    console.log('   Current run appears to be error-free');
  } else {
    console.log(`⚠️ FOUND ${recentErrors} RECENT CONSOLE ERROR(S)`);
    console.log('   Check the details above');
    console.log('   Run: node scripts/verify-and-fix-all-errors.js to fix');
  }
  console.log('='.repeat(70));
  
  // Show last 10 log lines for context
  console.log('\n📋 Last 10 log entries:');
  logLines.slice(-10).forEach((line, idx) => {
    const isError = line.includes('[ERROR]') || line.includes('[WARN]');
    const prefix = isError ? '⚠️' : 'ℹ️';
    console.log(`   ${prefix} ${line.substring(0, 120)}`);
  });
}

main();

