/**
 * Execute Microphone AudioWorklet Verifier
 * 
 * Simple script to execute the verifier in the running Electron app
 * This can be run from the main process to inject the verifier into the renderer
 */

import { app, BrowserWindow } from 'electron';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Execute verifier in the main window
 */
export async function executeVerifier() {
  try {
    // Get all windows
    const windows = BrowserWindow.getAllWindows();
    
    if (windows.length === 0) {
      console.error('❌ No Electron windows found. Please start the app first.');
      return { success: false, error: 'No windows found' };
    }

    const mainWindow = windows[0];
    
    // Read verifier code
    const verifierPath = join(__dirname, '../public/debuggers/microphone-audioworklet-connection-verifier.js');
    
    if (!fs.existsSync(verifierPath)) {
      console.error('❌ Verifier file not found:', verifierPath);
      return { success: false, error: 'Verifier file not found' };
    }

    const verifierCode = fs.readFileSync(verifierPath, 'utf8');

    // Inject and execute verifier
    const result = await mainWindow.webContents.executeJavaScript(`
      (async function() {
        try {
          // Inject verifier code if not already loaded
          if (!window.microphoneAudioworkletVerifier) {
            ${verifierCode}
          }
          
          // Execute verifier
          if (window.microphoneAudioworkletVerifier) {
            await window.microphoneAudioworkletVerifier.start();
            return { success: true, message: 'Verifier executed successfully' };
          } else {
            return { success: false, error: 'Verifier not available' };
          }
        } catch (error) {
          return { success: false, error: error.message, stack: error.stack };
        }
      })()
    `);

    return result;
    
  } catch (error) {
    console.error('❌ Failed to execute verifier:', error);
    return { success: false, error: error.message };
  }
}

// If run directly, try to execute
if (import.meta.url === `file://${process.argv[1]}`) {
  app.whenReady().then(async () => {
    // Wait a bit for window to be ready
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const result = await executeVerifier();
    
    if (result.success) {
      console.log('✅ Verifier executed successfully');
      console.log('Check the Electron DevTools console for detailed output');
    } else {
      console.error('❌ Verifier execution failed:', result.error);
    }
    
    // Don't quit immediately - let user see results
    setTimeout(() => {
      app.quit();
    }, 5000);
  });
}

export default executeVerifier;

