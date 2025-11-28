/**
 * Auto-Execute Microphone AudioWorklet Verifier
 * 
 * This script modifies main.js to automatically execute the verifier
 * when the Electron window is ready.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const mainJsPath = join(__dirname, '../../src/main.js');

console.log('🔧 Setting up auto-execution of Microphone AudioWorklet Verifier...\n');

try {
  // Read main.js
  let mainJs = fs.readFileSync(mainJsPath, 'utf8');
  
  // Check if already modified
  if (mainJs.includes('microphoneAudioworkletVerifier')) {
    console.log('✅ Auto-execution already configured in main.js');
    console.log('   The verifier will run automatically when the app starts.\n');
    return;
  }
  
  // Find the 'ready-to-show' event handler
  const readyToShowPattern = /mainWindow\.once\('ready-to-show',\s*\(\)\s*=>\s*\{/;
  
  if (!readyToShowPattern.test(mainJs)) {
    console.error('❌ Could not find ready-to-show handler in main.js');
    return;
  }
  
  // Add verifier execution code after window.show()
  const insertPoint = mainJs.indexOf("mainWindow.show();");
  
  if (insertPoint === -1) {
    console.error('❌ Could not find window.show() in main.js');
    return;
  }
  
  // Find the end of the ready-to-show handler
  let braceCount = 0;
  let inHandler = false;
  let handlerEnd = insertPoint;
  
  for (let i = insertPoint; i < mainJs.length; i++) {
    if (mainJs[i] === '{') {
      braceCount++;
      inHandler = true;
    } else if (mainJs[i] === '}') {
      braceCount--;
      if (inHandler && braceCount === 0) {
        handlerEnd = i;
        break;
      }
    }
  }
  
  // Insert verifier execution code
  const verifierCode = `
    
    // Auto-execute Microphone AudioWorklet Verifier
    setTimeout(() => {
      mainWindow.webContents.executeJavaScript(\`
        (async function() {
          try {
            // Wait for verifier to load
            let attempts = 0;
            while (!window.microphoneAudioworkletVerifier && attempts < 20) {
              await new Promise(resolve => setTimeout(resolve, 100));
              attempts++;
            }
            
            if (window.microphoneAudioworkletVerifier) {
              console.log('%c🎤 Auto-executing Microphone AudioWorklet Verifier...', 'color: #00ff88; font-weight: bold;');
              await window.microphoneAudioworkletVerifier.start();
            } else {
              console.warn('⚠️ Microphone AudioWorklet Verifier not found after 2 seconds');
            }
          } catch (error) {
            console.error('❌ Failed to auto-execute verifier:', error);
          }
        })()
      \`).catch(err => {
        console.error('❌ Failed to execute verifier:', err);
      });
    }, 3000); // Wait 3 seconds for everything to load
`;
  
  // Insert before the closing brace of ready-to-show handler
  const newMainJs = mainJs.slice(0, handlerEnd) + verifierCode + '\n  ' + mainJs.slice(handlerEnd);
  
  // Write back
  fs.writeFileSync(mainJsPath, newMainJs, 'utf8');
  
  console.log('✅ Auto-execution configured successfully!');
  console.log('   The verifier will automatically run 3 seconds after the window is ready.');
  console.log('   Check the DevTools console for verification results.\n');
  
} catch (error) {
  console.error('❌ Failed to configure auto-execution:', error);
  console.error('\nYou can still run it manually in DevTools:');
  console.error('   microphoneAudioworkletVerifier.start()\n');
}

