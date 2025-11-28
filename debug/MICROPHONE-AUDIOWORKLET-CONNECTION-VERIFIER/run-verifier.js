/**
 * Run Microphone AudioWorklet Connection Verifier
 * 
 * Executes the verifier in the Electron renderer process
 */

import { app, BrowserWindow } from 'electron';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

let mainWindow = null;

/**
 * Create a window to run the verifier
 */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    show: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false
    }
  });

  // Load a simple HTML page
  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <title>Microphone AudioWorklet Verifier</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      padding: 20px;
      background: #1a1a1a;
      color: #fff;
    }
    #output {
      background: #2a2a2a;
      padding: 15px;
      border-radius: 5px;
      margin-top: 20px;
      white-space: pre-wrap;
      font-family: monospace;
      max-height: 600px;
      overflow-y: auto;
    }
    button {
      background: #00ff88;
      color: #000;
      border: none;
      padding: 10px 20px;
      border-radius: 5px;
      cursor: pointer;
      font-size: 16px;
      font-weight: bold;
    }
    button:hover {
      background: #00cc6a;
    }
  </style>
</head>
<body>
  <h1>🎤 Microphone → AudioWorklet Connection Verifier</h1>
  <button onclick="runVerifier()">Run Verification</button>
  <div id="output"></div>
  
  <script src="debuggers/microphone-audioworklet-connection-verifier.js"></script>
  <script>
    function runVerifier() {
      const output = document.getElementById('output');
      output.textContent = 'Starting verification...\n';
      
      // Capture console output
      const originalLog = console.log;
      const originalError = console.error;
      const originalWarn = console.warn;
      
      const logs = [];
      
      console.log = function(...args) {
        logs.push('[LOG] ' + args.join(' '));
        originalLog.apply(console, args);
      };
      
      console.error = function(...args) {
        logs.push('[ERROR] ' + args.join(' '));
        originalError.apply(console, args);
      };
      
      console.warn = function(...args) {
        logs.push('[WARN] ' + args.join(' '));
        originalWarn.apply(console, args);
      };
      
      // Run verifier
      if (window.microphoneAudioworkletVerifier) {
        window.microphoneAudioworkletVerifier.start()
          .then(() => {
            output.textContent = logs.join('\\n');
            console.log = originalLog;
            console.error = originalError;
            console.warn = originalWarn;
          })
          .catch(error => {
            output.textContent = logs.join('\\n') + '\\n\\nERROR: ' + error.message;
            console.log = originalLog;
            console.error = originalError;
            console.warn = originalWarn;
          });
      } else {
        output.textContent = 'ERROR: Verifier not loaded. Check console for errors.';
      }
    }
    
    // Auto-run on load
    window.addEventListener('DOMContentLoaded', () => {
      setTimeout(() => {
        if (window.microphoneAudioworkletVerifier) {
          console.log('✅ Verifier loaded, ready to run');
          runVerifier();
        } else {
          console.error('❌ Verifier not found');
        }
      }, 1000);
    });
  </script>
</body>
</html>
  `;

  // Write HTML to temp file
  const htmlPath = join(__dirname, '../public/verifier-test.html');
  fs.writeFileSync(htmlPath, htmlContent);

  mainWindow.loadFile(htmlPath);

  // Open DevTools
  mainWindow.webContents.openDevTools();

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Run when Electron is ready
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

