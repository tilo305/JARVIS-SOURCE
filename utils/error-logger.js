/**
 * Error Logger Utility
 * 
 * Provides error logging functionality that respects settings.json configuration.
 * Ensures errors are properly serialized to prevent empty error objects.
 * 
 * Works in both main process (backend) and renderer process (frontend).
 */

import { promises as fs } from 'fs';
import { join } from 'path';
import { app } from 'electron';
import { getDefaultSettings, mergeWithDefaults } from './settings-defaults.js';
import log from './logger.js';

let errorLoggingSettings = null;
let settingsCache = null;

/**
 * Load settings from settings.json (backend/main process)
 */
async function loadSettingsBackend() {
  if (settingsCache) return settingsCache;

  try {
    const settingsPath = join(app.getPath('userData'), 'settings.json');
    const data = await fs.readFile(settingsPath, 'utf8');
    const userSettings = JSON.parse(data);
    settingsCache = mergeWithDefaults(userSettings);
  } catch (error) {
    if (error.code === 'ENOENT') {
      // File doesn't exist - use defaults
      settingsCache = getDefaultSettings();
    } else {
      // Error reading file - use defaults
      console.warn('Failed to load settings, using defaults:', error.message);
      settingsCache = getDefaultSettings();
    }
  }

  return settingsCache;
}

/**
 * Load error logging settings from settings.json
 */
async function loadErrorLoggingSettings() {
  if (errorLoggingSettings) return errorLoggingSettings;

  try {
    // Try backend loading first (main process)
    let settings;
    if (typeof app !== 'undefined' && app.getPath) {
      settings = await loadSettingsBackend();
    } else {
      // Frontend - try to get from window or use defaults
      if (window?.settingsLoader) {
        settings = await window.settingsLoader.load();
      } else {
        settings = getDefaultSettings();
      }
    }

    errorLoggingSettings = {
      enabled: settings?.debug?.errorLogging?.enabled ?? true,
      serializeErrors: settings?.debug?.errorLogging?.serializeErrors ?? true,
      includeStack: settings?.debug?.errorLogging?.includeStack ?? true,
      includeContext: settings?.debug?.errorLogging?.includeContext ?? true,
      includeOriginalError: settings?.debug?.errorLogging?.includeOriginalError ?? true,
      format: settings?.debug?.errorLogging?.format ?? 'detailed',
      logLevel: settings?.debug?.errorLogging?.logLevel ?? 'error'
    };
  } catch (error) {
    // Fallback to defaults if settings can't be loaded
    errorLoggingSettings = {
      enabled: true,
      serializeErrors: true,
      includeStack: true,
      includeContext: true,
      includeOriginalError: true,
      format: 'detailed',
      logLevel: 'error'
    };
  }

  return errorLoggingSettings;
}

/**
 * Serialize an error object based on settings
 */
function serializeError(error, context = {}) {
  if (!errorLoggingSettings) {
    // Return basic serialization if settings not loaded
    return {
      message: error?.message || error?.toString() || 'Unknown error',
      stack: error?.stack,
      ...context
    };
  }

  const serialized = {
    message: error?.message || error?.toString() || 'Unknown error',
  };

  if (errorLoggingSettings.includeStack && error?.stack) {
    serialized.stack = error.stack;
  }

  if (errorLoggingSettings.includeContext && Object.keys(context).length > 0) {
    serialized.context = context;
  }

  if (errorLoggingSettings.includeOriginalError) {
    serialized.originalError = error;
  }

  return errorLoggingSettings.format === 'detailed' ? serialized : serialized.message;
}

/**
 * Log an error with proper serialization
 */
export async function logError(message, error, context = {}) {
  await loadErrorLoggingSettings();

  if (!errorLoggingSettings.enabled) {
    return;
  }

  const serialized = serializeError(error, context);
  const logMessage = `${message}: ${JSON.stringify(serialized, null, 2)}`;

  switch (errorLoggingSettings.logLevel) {
    case 'debug':
      log.debug(logMessage);
      break;
    case 'info':
      log.info(logMessage);
      break;
    case 'warn':
      log.warn(logMessage);
      break;
    case 'error':
    default:
      log.error(logMessage);
      break;
  }
}

/**
 * Log an error with object format (for structured logging)
 */
export async function logErrorObject(prefix, error, context = {}) {
  await loadErrorLoggingSettings();

  if (!errorLoggingSettings.enabled) {
    return;
  }

  const serialized = serializeError(error, context);
  const logData = {
    ...serialized,
    timestamp: new Date().toISOString()
  };

  log.error(`[${prefix}]`, logData);
}

/**
 * Reload error logging settings
 */
export async function reloadSettings() {
  errorLoggingSettings = null;
  await loadErrorLoggingSettings();
}

/**
 * Get current error logging settings
 */
export function getErrorLoggingSettings() {
  return errorLoggingSettings || {};
}

