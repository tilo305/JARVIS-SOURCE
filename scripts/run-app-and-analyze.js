/**
 * Run App and Execute Enhanced Comprehensive Analyzer
 * 
 * This script:
 * 1. Starts the Electron app
 * 2. Waits for it to load
 * 3. Executes the enhanced-comprehensive-analyzer.js
 * 4. Captures errors and results
 * 5. Reports findings
 */

import { spawn } from 'child_process';
import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

console.log('🚀 Starting Electron app and analyzer...\n');

// Start Electron app
const electronProcess = spawn('npm', ['start'], {
  cwd: projectRoot,
  shell: true,
  stdio: ['ignore', 'pipe', 'pipe']
});

let output = '';
let errorOutput = '';

electronProcess.stdout.on('data', (data) => {
  const text = data.toString();
  output += text;
  console.log(text);
});

electronProcess.stderr.on('data', (data) => {
  const text = data.toString();
  errorOutput += text;
  console.error(text);
});

electronProcess.on('close', (code) => {
  console.log(`\n📊 Electron process exited with code ${code}`);
  
  // Save output
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const outputFile = join(projectRoot, `debug/COMPREHENSIVE-ERROR-ANALYZER/app-output-${timestamp}.txt`);
  writeFileSync(outputFile, `STDOUT:\n${output}\n\nSTDERR:\n${errorOutput}`, 'utf-8');
  console.log(`\n💾 Output saved to: ${outputFile}`);
  
  process.exit(code);
});

// Handle Ctrl+C
process.on('SIGINT', () => {
  console.log('\n⚠️  Shutting down...');
  electronProcess.kill();
  process.exit(0);
});

console.log('⏳ Waiting for app to start...');
console.log('💡 The enhanced-comprehensive-analyzer.js will auto-run 7 seconds after app loads.');
console.log('💡 Or open DevTools (F12) and run: enhancedComprehensiveAnalyzer.run()\n');
