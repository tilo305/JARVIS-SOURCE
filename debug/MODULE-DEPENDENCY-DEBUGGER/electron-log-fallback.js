/**
 * Electron-Log Fallback System
 * Provides a fallback logger when electron-log is not available
 * 
 * This module exports a logger that:
 * 1. Tries to use electron-log if available
 * 2. Falls back to console with file logging if not
 * 3. Maintains the same API as electron-log
 */

import { fileURLToPath } from 'url';
import path from 'path';
import { appendFileSync, existsSync, mkdirSync } from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.join(__dirname, '..', '..');
const LOG_DIR = path.join(PROJECT_ROOT, 'logs');
const LOG_FILE = path.join(LOG_DIR, 'app.log');

// Ensure log directory exists
if (!existsSync(LOG_DIR)) {
  mkdirSync(LOG_DIR, { recursive: true });
}

/**
 * File logger fallback
 */
class FileLogger {
  constructor() {
    this.levels = {
      error: 'ERROR',
      warn: 'WARN',
      info: 'INFO',
      verbose: 'VERBOSE',
      debug: 'DEBUG',
      silly: 'SILLY'
    };
  }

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
    
    return `[${timestamp}] [${this.levels[level] || level.toUpperCase()}] ${message}\n`;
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

/**
 * Create logger with electron-log or fallback
 */
let logger = null;
let loggerType = 'unknown';

async function createLogger() {
  // Try to import electron-log
  try {
    const electronLog = await import('electron-log');
    logger = electronLog.default || electronLog;
    loggerType = 'electron-log';
    
    // Configure electron-log
    if (logger.transports) {
      logger.transports.file.level = 'info';
      logger.transports.console.level = 'debug';
    }
    
    return logger;
  } catch (error) {
    // electron-log not available, use fallback
    if (error.code === 'ERR_MODULE_NOT_FOUND' || error.message.includes('Cannot find module')) {
      console.warn('[Logger] electron-log not found, using fallback logger');
      logger = new FileLogger();
      loggerType = 'fallback';
      return logger;
    }
    // Some other error, still use fallback
    console.warn('[Logger] Failed to load electron-log, using fallback:', error.message);
    logger = new FileLogger();
    loggerType = 'fallback';
    return logger;
  }
}

// Create logger immediately
const loggerPromise = createLogger();

/**
 * Get logger instance
 */
export async function getLogger() {
  if (!logger) {
    await loggerPromise;
  }
  return logger;
}

/**
 * Synchronous logger access (for immediate use)
 * Note: This may return fallback if electron-log isn't loaded yet
 */
export default new Proxy(new FileLogger(), {
  get(target, prop) {
    // If logger is already created, use it
    if (logger && loggerType === 'electron-log') {
      return logger[prop] || target[prop];
    }
    // Otherwise use fallback
    return target[prop];
  }
});

// Export logger type for debugging
export { loggerType };

// Auto-upgrade to electron-log when available
loggerPromise.then(createdLogger => {
  if (loggerType === 'electron-log') {
    // Replace default export with electron-log
    Object.setPrototypeOf(default, createdLogger);
  }
});

