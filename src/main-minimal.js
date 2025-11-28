import { app, BrowserWindow } from 'electron';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import log from 'electron-log';
import envLoader from '../utils/env-loader.cjs';

const { loadEnv, getEnvMetadata } = envLoader;
loadEnv({ silent: true });

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

let mainWindow = null;

const envMeta = getEnvMetadata();
if (envMeta.loaded) {
  log.info(`✅ Environment loaded from ${envMeta.path}`);
} else if (!envMeta.exists) {
  log.warn(`⚠️ .env not found at ${envMeta.path} (using existing process.env values)`);
} else if (envMeta.error) {
  log.warn(`⚠️ Environment load issue: ${envMeta.error.message}`);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    show: false,
    webPreferences: {
      preload: join(__dirname, '../preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false
    }
  });

  mainWindow.loadFile(join(__dirname, '../public/index.html'));

  if (process.env.NODE_ENV === 'development' || !app.isPackaged) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    log.info('✅ Window shown');
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  log.info('🚀 App ready');
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

