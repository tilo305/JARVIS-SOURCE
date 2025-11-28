/**
 * Logger Utility with Fallback
 * Provides electron-log with automatic fallback to console + file logging
 * 
 * Usage:
 *   import log from './utils/logger.js';
 *   log.info('Message');
 */

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { appendFileSync, existsSync, mkdirSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = join(__dirname, '..');
const LOG_DIR = join(PROJECT_ROOT, 'logs');
const LOG_FILE = join(LOG_DIR, 'app.log');

// Ensure log directory exists
if (!existsSync(LOG_DIR)) {
  mkdirSync(LOG_DIR, { recursive: true });
}

/**
 * Fallback logger class
 */
class FallbackLogger {
  formatMessage(level, ...args) {
    const timestamp = new Date().toISOString();
    const message = args.map(arg => {
      if (typeof arg === 'object') {
        try {
          return JSON.stringify(arg, null, 2);
        } catch {
          return String(arg);
        }
      }
      return String(arg);
    }).join(' ');
    
    return `[${timestamp}] [${level.toUpperCase()}] ${message}\n`;
  }

  writeToFile(level, ...args) {
    try {
      const formatted = this.formatMessage(level, ...args);
      appendFileSync(LOG_FILE, formatted, 'utf-8');
    } catch (error) {
      // If file writing fails, just use console
      console.error('Failed to write to log file:', error.message);
    }
  }

  error(...args) {
    console.error('[ERROR]', ...args);
    this.writeToFile('error', ...args);
  }

  warn(...args) {
    console.warn('[WARN]', ...args);
    this.writeToFile('warn', ...args);
  }

  info(...args) {
    console.log('[INFO]', ...args);
    this.writeToFile('info', ...args);
  }

  verbose(...args) {
    console.log('[VERBOSE]', ...args);
    this.writeToFile('verbose', ...args);
  }

  debug(...args) {
    console.debug('[DEBUG]', ...args);
    this.writeToFile('debug', ...args);
  }

  silly(...args) {
    console.log('[SILLY]', ...args);
    this.writeToFile('silly', ...args);
  }

  log(...args) {
    this.info(...args);
  }
}

let logger = null;
let loggerType = 'unknown';

/**
 * Create logger with electron-log or fallback
 */
async function createLogger() {
  if (logger && loggerType === 'electron-log') {
    return logger;
  }

  // Try to import electron-log
  try {
    const electronLog = await import('electron-log');
    const electronLogger = electronLog.default || electronLog;
    
    // Configure electron-log if available
    if (electronLogger.transports) {
      electronLogger.transports.file.level = 'info';
      electronLogger.transports.console.level = 'debug';
    }
    
    logger = electronLogger;
    loggerType = 'electron-log';
    
    return logger;
  } catch (error) {
    // electron-log not available, use fallback
    if (error.code === 'ERR_MODULE_NOT_FOUND' || 
        error.message.includes('Cannot find module') ||
        error.message.includes('Cannot find package')) {
      if (loggerType !== 'fallback') {
        console.warn('[Logger] electron-log not found, using fallback logger');
      }
      logger = new FallbackLogger();
      loggerType = 'fallback';
      return logger;
    }
    // Some other error, still use fallback
    console.warn('[Logger] Failed to load electron-log, using fallback:', error.message);
    logger = new FallbackLogger();
    loggerType = 'fallback';
    return logger;
  }
}

// Create fallback logger immediately (synchronous)
logger = new FallbackLogger();
loggerType = 'fallback';

// Try to upgrade to electron-log in background
createLogger().catch(() => {
  // Already using fallback, ignore errors
});

export default logger;
export { loggerType, createLogger };

