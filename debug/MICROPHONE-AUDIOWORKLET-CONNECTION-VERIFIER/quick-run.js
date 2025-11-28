/**
 * Quick Run Script for Microphone AudioWorklet Verifier
 * 
 * This script can be executed to run the verifier in the Electron app
 * Usage: node debug/MICROPHONE-AUDIOWORKLET-CONNECTION-VERIFIER/quick-run.js
 * 
 * OR run this in the Electron DevTools console:
 * 
 * // Load verifier
 * const script = document.createElement('script');
 * script.src = 'debuggers/microphone-audioworklet-connection-verifier.js';
 * script.onload = () => {
 *   window.microphoneAudioworkletVerifier.start();
 * };
 * document.head.appendChild(script);
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('\n' + '='.repeat(60));
console.log('🎤 MICROPHONE AUDIOWORKLET VERIFIER - QUICK RUN');
console.log('='.repeat(60) + '\n');

console.log('To run the verifier in your Electron app:\n');

console.log('OPTION 1: Run in DevTools Console');
console.log('─'.repeat(60));
console.log(`
1. Start your Electron app
2. Open DevTools (F12 or Ctrl+Shift+I)
3. Paste this code in the console:

const script = document.createElement('script');
script.src = 'debuggers/microphone-audioworklet-connection-verifier.js';
script.onload = () => {
  console.log('✅ Verifier loaded');
  window.microphoneAudioworkletVerifier.start();
};
script.onerror = (err) => {
  console.error('❌ Failed to load verifier:', err);
};
document.head.appendChild(script);
`);

console.log('\nOPTION 2: Add to index.html');
console.log('─'.repeat(60));
console.log(`
Add this line to your public/index.html before </body>:

<script src="debuggers/microphone-audioworklet-connection-verifier.js"></script>

Then in the console, run:
window.microphoneAudioworkletVerifier.start();
`);

console.log('\nOPTION 3: Load via renderer.js');
console.log('─'.repeat(60));
console.log(`
Add to your renderer.js initialization:

const verifierScript = document.createElement('script');
verifierScript.src = 'debuggers/microphone-audioworklet-connection-verifier.js';
verifierScript.onload = () => {
  console.log('✅ Microphone AudioWorklet Verifier loaded');
  // Auto-run after 2 seconds
  setTimeout(() => {
    if (window.microphoneAudioworkletVerifier) {
      window.microphoneAudioworkletVerifier.start();
    }
  }, 2000);
};
document.head.appendChild(verifierScript);
`);

// Check if verifier file exists
const verifierPath = join(__dirname, '../public/debuggers/microphone-audioworklet-connection-verifier.js');
if (fs.existsSync(verifierPath)) {
  console.log('\n✅ Verifier file found at:', verifierPath);
} else {
  console.log('\n❌ Verifier file NOT found at:', verifierPath);
  console.log('   Please ensure the verifier is copied to public/debuggers/');
}

console.log('\n' + '='.repeat(60) + '\n');

