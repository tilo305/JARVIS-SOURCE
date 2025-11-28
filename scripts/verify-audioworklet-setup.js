#!/usr/bin/env node
/**
 * AudioWorklet Setup Verification Script
 * 
 * This script verifies that all AudioWorklet dependencies and configurations
 * are correctly set up for the JARVIS application.
 */

import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname);

console.log('🔍 AudioWorklet Setup Verification\n');
console.log('='.repeat(60));

let allChecksPassed = true;

// 1. Check processor files exist
console.log('\n1. Checking AudioWorklet processor files...');
const processorFiles = [
  'public/audio-capture-processor.js',
  'public/audio-playback-processor.js'
];

processorFiles.forEach(file => {
  const filePath = join(projectRoot, file);
  if (existsSync(filePath)) {
    console.log(`   ✅ ${file} exists`);
    
    // Check for registerProcessor call
    const content = readFileSync(filePath, 'utf-8');
    if (content.includes('registerProcessor')) {
      console.log(`   ✅ ${file} contains registerProcessor call`);
    } else {
      console.log(`   ❌ ${file} missing registerProcessor call`);
      allChecksPassed = false;
    }
    
    // Check for AudioWorkletProcessor extension
    if (content.includes('extends AudioWorkletProcessor')) {
      console.log(`   ✅ ${file} extends AudioWorkletProcessor`);
    } else {
      console.log(`   ❌ ${file} does not extend AudioWorkletProcessor`);
      allChecksPassed = false;
    }
  } else {
    console.log(`   ❌ ${file} not found`);
    allChecksPassed = false;
  }
});

// 2. Check package.json for Electron version
console.log('\n2. Checking Electron version...');
try {
  const packageJson = JSON.parse(readFileSync(join(projectRoot, 'package.json'), 'utf-8'));
  const electronVersion = packageJson.devDependencies?.electron;
  
  if (electronVersion) {
    const majorVersion = parseInt(electronVersion.replace(/[^0-9]/g, '').substring(0, 2));
    console.log(`   ✅ Electron version: ${electronVersion}`);
    
    if (majorVersion >= 38) {
      console.log(`   ✅ Electron ${majorVersion}+ supports AudioWorklet`);
    } else {
      console.log(`   ⚠️  Electron ${majorVersion} may have limited AudioWorklet support`);
      console.log(`   💡 Consider upgrading to Electron 38+ for full AudioWorklet support`);
    }
  } else {
    console.log(`   ❌ Electron not found in devDependencies`);
    allChecksPassed = false;
  }
} catch (error) {
  console.log(`   ❌ Failed to read package.json: ${error.message}`);
  allChecksPassed = false;
}

// 3. Check CSP settings in main.js
console.log('\n3. Checking Content Security Policy (CSP)...');
try {
  const mainJs = readFileSync(join(projectRoot, 'src/main.js'), 'utf-8');
  
  // Check for CSP configuration
  if (mainJs.includes('Content-Security-Policy')) {
    console.log(`   ✅ CSP is configured in main.js`);
    
    // Check if script-src allows 'self' (needed for worklet files)
    if (mainJs.includes("script-src 'self'") || mainJs.includes("script-src 'self' 'unsafe-eval'")) {
      console.log(`   ✅ CSP allows scripts from 'self' (worklet files can load)`);
    } else {
      console.log(`   ⚠️  CSP script-src may not allow worklet files`);
    }
  } else {
    console.log(`   ⚠️  CSP not found in main.js (may be configured elsewhere)`);
  }
} catch (error) {
  console.log(`   ❌ Failed to read src/main.js: ${error.message}`);
  allChecksPassed = false;
}

// 4. Check renderer.js for AudioWorklet usage
console.log('\n4. Checking renderer.js for AudioWorklet integration...');
try {
  const rendererJs = readFileSync(join(projectRoot, 'public/renderer.js'), 'utf-8');
  
  if (rendererJs.includes('audioWorklet.addModule')) {
    console.log(`   ✅ renderer.js uses audioWorklet.addModule()`);
  } else {
    console.log(`   ⚠️  renderer.js may not be using AudioWorklet`);
  }
  
  if (rendererJs.includes('AudioWorkletNode')) {
    console.log(`   ✅ renderer.js creates AudioWorkletNode`);
  } else {
    console.log(`   ⚠️  renderer.js may not be creating AudioWorkletNode`);
  }
} catch (error) {
  console.log(`   ⚠️  Could not read public/renderer.js: ${error.message}`);
}

// 5. Check preload.js for API exposure
console.log('\n5. Checking preload.js for API exposure...');
try {
  const preloadJs = readFileSync(join(projectRoot, 'preload.cjs'), 'utf-8');
  
  if (preloadJs.includes('voiceAPI') || preloadJs.includes('wakeWordAPI')) {
    console.log(`   ✅ preload.cjs exposes voice/wake word APIs`);
  } else {
    console.log(`   ⚠️  preload.cjs may not expose required APIs`);
  }
} catch (error) {
  console.log(`   ⚠️  Could not read preload.cjs: ${error.message}`);
}

// 6. Summary
console.log('\n' + '='.repeat(60));
if (allChecksPassed) {
  console.log('✅ All critical checks passed!');
  console.log('\n📝 AudioWorklet Setup Summary:');
  console.log('   • Processor files exist and are properly registered');
  console.log('   • Electron version supports AudioWorklet');
  console.log('   • Files are in the correct location (public/)');
  console.log('\n💡 Next Steps:');
  console.log('   1. Run the application: npm start');
  console.log('   2. Check browser console for AudioWorklet loading messages');
  console.log('   3. Use audioWorkletDebugger.runDiagnostics() in console for detailed testing');
} else {
  console.log('❌ Some checks failed. Please review the errors above.');
  console.log('\n💡 Common Issues:');
  console.log('   • Missing processor files: Ensure files are in public/ directory');
  console.log('   • Missing registerProcessor: Add at end of processor file');
  console.log('   • CSP blocking: Ensure script-src allows \'self\'');
  process.exit(1);
}

console.log('\n');

