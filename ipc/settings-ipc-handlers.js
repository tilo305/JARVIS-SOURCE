import { ipcMain, app } from 'electron';
import { promises as fs } from 'fs';
import { join } from 'path';
import { wrapIPCHandler } from './ipc-utils.js';
import log from 'electron-log';
import { getDefaultSettings, mergeWithDefaults } from '../utils/settings-defaults.js';

let handlersRegistered = false;

/**
 * Setup Settings IPC handlers
 * Manages user preferences stored in settings.json
 * 
 * TWO-PHASE INITIALIZATION:
 * 1. Phase 1: Called early to register IPC handlers
 * 2. Phase 2: Can be called later if needed for initialization
 */
export function setupSettingsHandlers() {
  if (handlersRegistered) {
    log.warn('⚠️ Settings IPC: Handlers already registered, skipping...');
    return;
  }

  log.info('🚀 Settings IPC: Registering handlers...');
  handlersRegistered = true;

  const settingsPath = join(app.getPath('userData'), 'settings.json');

  /**
   * Get setting(s) from settings.json
   * @param {string|null} key - Optional key path (e.g., 'voice.speed') or null for all settings
   */
  ipcMain.handle('settings:get', wrapIPCHandler(async (event, key) => {
    try {
      let settings = {};
      
      // Try to read existing settings
      let userSettings = {};
      try {
        const data = await fs.readFile(settingsPath, 'utf8');
        userSettings = JSON.parse(data);
        // Merge user settings with defaults to ensure all settings are present
        settings = mergeWithDefaults(userSettings);
      } catch (error) {
        if (error.code === 'ENOENT') {
          // File doesn't exist - initialize with defaults
          log.info('📝 Settings file not found, initializing with defaults...');
          settings = getDefaultSettings();
          await fs.writeFile(settingsPath, JSON.stringify(settings, null, 2), 'utf8');
          log.info('✅ Default settings initialized');
        } else {
          throw error;
        }
      }

      // If key is provided, get nested value
      if (key) {
        const value = getNestedValue(settings, key);
        return {
          success: true,
          value: value
        };
      }

      // Return all settings
      return {
        success: true,
        value: settings
      };
    } catch (error) {
      log.error('Settings read error:', error);
      return {
        success: false,
        error: `Failed to read settings: ${error.message}`
      };
    }
  }));

  /**
   * Set a setting value
   * @param {string} key - Key path (e.g., 'voice.speed')
   * @param {any} value - Value to set
   */
  ipcMain.handle('settings:set', wrapIPCHandler(async (event, key, value) => {
    try {
      if (typeof key !== 'string' || !key) {
        throw new Error('Invalid key: key must be a non-empty string');
      }

      // Validate the value based on key
      const validationError = validateSetting(key, value);
      if (validationError) {
        return {
          success: false,
          error: validationError
        };
      }

      // Read existing settings or get defaults
      let settings = {};
      try {
        const data = await fs.readFile(settingsPath, 'utf8');
        settings = JSON.parse(data);
      } catch (error) {
        if (error.code === 'ENOENT') {
          // File doesn't exist - use defaults
          settings = getDefaultSettings();
        } else {
          throw error;
        }
      }

      // Set nested value
      setNestedValue(settings, key, value);

      // Update lastUpdated timestamp
      settings.lastUpdated = new Date().toISOString();

      // Write back to file
      await fs.writeFile(settingsPath, JSON.stringify(settings, null, 2), 'utf8');

      log.debug(`✅ Setting updated: ${key} = ${JSON.stringify(value)}`);

      return { success: true };
    } catch (error) {
      log.error('Settings write error:', error);
      return {
        success: false,
        error: `Failed to save settings: ${error.message}`
      };
    }
  }));

  /**
   * Delete a setting
   * @param {string} key - Key path to delete
   */
  ipcMain.handle('settings:delete', wrapIPCHandler(async (event, key) => {
    try {
      if (typeof key !== 'string' || !key) {
        throw new Error('Invalid key');
      }

      let settings = {};
      try {
        const data = await fs.readFile(settingsPath, 'utf8');
        settings = JSON.parse(data);
      } catch (error) {
        if (error.code === 'ENOENT') {
          return { success: true }; // Nothing to delete
        }
        throw error;
      }

      // Delete nested value
      deleteNestedValue(settings, key);

      // Update lastUpdated timestamp
      settings.lastUpdated = new Date().toISOString();

      await fs.writeFile(settingsPath, JSON.stringify(settings, null, 2), 'utf8');

      return { success: true };
    } catch (error) {
      log.error('Settings delete error:', error);
      return {
        success: false,
        error: `Failed to delete setting: ${error.message}`
      };
    }
  }));

  /**
   * Clear all settings (reset to defaults)
   */
  ipcMain.handle('settings:clear', wrapIPCHandler(async () => {
    try {
      const defaults = getDefaultSettings();
      await fs.writeFile(settingsPath, JSON.stringify(defaults, null, 2), 'utf8');
      log.info('✅ Settings reset to defaults');
      return { success: true };
    } catch (error) {
      log.error('Settings clear error:', error);
      return {
        success: false,
        error: `Failed to reset settings: ${error.message}`
      };
    }
  }));

  /**
   * Initialize settings file with defaults if it doesn't exist
   */
  ipcMain.handle('settings:initialize', wrapIPCHandler(async () => {
    try {
      let settings = {};
      let created = false;

      try {
        const data = await fs.readFile(settingsPath, 'utf8');
        settings = JSON.parse(data);
      } catch (error) {
        if (error.code === 'ENOENT') {
          // File doesn't exist - create with defaults
          settings = getDefaultSettings();
          await fs.writeFile(settingsPath, JSON.stringify(settings, null, 2), 'utf8');
          created = true;
          log.info('✅ Settings file initialized with defaults');
        } else {
          throw error;
        }
      }

      return {
        success: true,
        created: created,
        settings: settings
      };
    } catch (error) {
      log.error('Settings initialization error:', error);
      return {
        success: false,
        error: `Failed to initialize settings: ${error.message}`
      };
    }
  }));

  log.info('✅ Settings IPC handlers registered');
}

/**
 * Get nested value from object using dot notation
 * @param {object} obj - Object to get value from
 * @param {string} path - Dot-separated path (e.g., 'voice.speed')
 * @returns {any} - Value or undefined
 */
function getNestedValue(obj, path) {
  const keys = path.split('.');
  let current = obj;
  
  for (const key of keys) {
    if (current === null || current === undefined || typeof current !== 'object') {
      return undefined;
    }
    current = current[key];
  }
  
  return current;
}

/**
 * Set nested value in object using dot notation
 * @param {object} obj - Object to set value in
 * @param {string} path - Dot-separated path (e.g., 'voice.speed')
 * @param {any} value - Value to set
 */
function setNestedValue(obj, path, value) {
  const keys = path.split('.');
  const lastKey = keys.pop();
  let current = obj;
  
  for (const key of keys) {
    if (current[key] === null || current[key] === undefined || typeof current[key] !== 'object') {
      current[key] = {};
    }
    current = current[key];
  }
  
  current[lastKey] = value;
}

/**
 * Delete nested value from object using dot notation
 * @param {object} obj - Object to delete value from
 * @param {string} path - Dot-separated path (e.g., 'voice.speed')
 */
function deleteNestedValue(obj, path) {
  const keys = path.split('.');
  const lastKey = keys.pop();
  let current = obj;
  
  for (const key of keys) {
    if (current[key] === null || current[key] === undefined || typeof current[key] !== 'object') {
      return; // Path doesn't exist
    }
    current = current[key];
  }
  
  delete current[lastKey];
}

/**
 * Validate setting value based on key
 * @param {string} key - Setting key path
 * @param {any} value - Value to validate
 * @returns {string|null} - Error message or null if valid
 */
function validateSetting(key, value) {
  // Voice settings validation
  if (key.startsWith('voice.')) {
    if (key === 'voice.speed' || key === 'voice.volume') {
      if (typeof value !== 'number' || value < 0.5 || value > 2.0) {
        return `${key} must be a number between 0.5 and 2.0`;
      }
    }
    if (key === 'voice.emotion') {
      const validEmotions = ['professional', 'happy', 'calm', 'excited', 'sad', 'angry'];
      if (!validEmotions.includes(value)) {
        return `${key} must be one of: ${validEmotions.join(', ')}`;
      }
    }
    if (key === 'voice.maxSilenceSecs' || key === 'voice.softTimeoutDuration') {
      if (typeof value !== 'number' || value < 0) {
        return `${key} must be a non-negative number`;
      }
    }
  }

  // Wake word settings validation
  if (key.startsWith('wakeWord.')) {
    if (key === 'wakeWord.sensitivity') {
      if (typeof value !== 'number' || value < 0 || value > 1) {
        return `${key} must be a number between 0 and 1`;
      }
    }
    if (key === 'wakeWord.silenceTimeout') {
      if (typeof value !== 'number' || value < 0) {
        return `${key} must be a non-negative number`;
      }
    }
  }

  // Personality settings validation
  if (key.startsWith('personality.')) {
    if (key === 'personality.warmthLevel' || key === 'personality.witLevel') {
      if (typeof value !== 'number' || value < 0 || value > 1) {
        return `${key} must be a number between 0 and 1`;
      }
    }
    if (key === 'personality.responseVerbosity') {
      const validOptions = ['brief', 'adaptive', 'detailed'];
      if (!validOptions.includes(value)) {
        return `${key} must be one of: ${validOptions.join(', ')}`;
      }
    }
  }

  // AI settings validation
  if (key.startsWith('ai.')) {
    if (key === 'ai.temperature') {
      if (typeof value !== 'number' || value < 0 || value > 2) {
        return `${key} must be a number between 0 and 2`;
      }
    }
    if (key === 'ai.maxTokens' || key === 'ai.contextWindow') {
      if (typeof value !== 'number' || value < 1) {
        return `${key} must be a positive number`;
      }
    }
  }

  // Conversation settings validation
  if (key.startsWith('conversation.')) {
    if (key === 'conversation.similarityThreshold') {
      if (typeof value !== 'number' || value < 0 || value > 1) {
        return `${key} must be a number between 0 and 1`;
      }
    }
    if (key === 'conversation.maxHistoryLength' || key === 'conversation.topSimilarMessages') {
      if (typeof value !== 'number' || value < 1) {
        return `${key} must be a positive number`;
      }
    }
  }

  // Audio settings validation (CRITICAL - Prevents 233x AGC issue)
  if (key.startsWith('audio.')) {
    if (key === 'audio.capture.autoGainControl' || 
        key === 'audio.capture.echoCancellation' || 
        key === 'audio.capture.noiseSuppression' ||
        key === 'audio.processing.bufferCopyEnabled') {
      if (typeof value !== 'boolean') {
        return `${key} must be a boolean`;
      }
    }
    if (key === 'audio.capture.sampleRate' || 
        key === 'audio.playback.sampleRate' ||
        key === 'audio.capture.targetSampleRate') {
      const validRates = [8000, 16000, 22050, 44100, 48000];
      if (!validRates.includes(value)) {
        return `${key} must be one of: ${validRates.join(', ')}`;
      }
    }
    if (key === 'audio.capture.channelCount' || 
        key === 'audio.playback.channelCount') {
      if (![1, 2].includes(value)) {
        return `${key} must be 1 (mono) or 2 (stereo)`;
      }
    }
    if (key === 'audio.buffers.captureSize' || 
        key === 'audio.buffers.playbackSize' ||
        key === 'audio.buffers.workletDelay') {
      if (typeof value !== 'number' || value < 0) {
        return `${key} must be a non-negative number`;
      }
    }
    if (key === 'audio.processing.resampleRatio') {
      if (typeof value !== 'number' || value <= 0) {
        return `${key} must be a positive number`;
      }
    }
    if (key === 'audio.processing.frameLength') {
      const validLengths = [128, 256, 512, 1024, 2048, 4096];
      if (!validLengths.includes(value)) {
        return `${key} must be one of: ${validLengths.join(', ')}`;
      }
    }
  }

  // VAD settings validation
  if (key.startsWith('vad.')) {
    if (key === 'vad.rmsThreshold' || key === 'vad.smoothingTimeConstant') {
      if (typeof value !== 'number' || value < 0 || value > 1) {
        return `${key} must be a number between 0 and 1`;
      }
    }
    if (key === 'vad.silenceDuration' || key === 'vad.minSpeechDuration') {
      if (typeof value !== 'number' || value < 0) {
        return `${key} must be a non-negative number`;
      }
    }
    if (key === 'vad.fftSize') {
      const validSizes = [256, 512, 1024, 2048, 4096, 8192, 16384, 32768];
      if (!validSizes.includes(value)) {
        return `${key} must be a power of 2 between 256 and 32768`;
      }
    }
  }

  // Timeout settings validation
  if (key.startsWith('timeouts.')) {
    if (typeof value !== 'number' || value < 0) {
      return `${key} must be a non-negative number`;
    }
  }

  // AudioWorklet settings validation
  if (key.startsWith('audioWorklet.')) {
    if (key === 'audioWorklet.validateSamples' ||
        key === 'audioWorklet.clampSamples' ||
        key === 'audioWorklet.detectInvalidSamples' ||
        key === 'audioWorklet.outputSilence') {
      if (typeof value !== 'boolean') {
        return `${key} must be a boolean`;
      }
    }
    if (key === 'audioWorklet.bufferTransferMode') {
      if (!['copy', 'transfer'].includes(value)) {
        return `${key} must be 'copy' or 'transfer'`;
      }
    }
    if (key === 'audioWorklet.addModuleDelay') {
      if (typeof value !== 'number' || value < 0) {
        return `${key} must be a non-negative number`;
      }
    }
  }

  return null; // Valid
}

