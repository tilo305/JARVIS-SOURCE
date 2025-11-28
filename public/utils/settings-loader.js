/**
 * Settings Loader for Renderer Process
 * Loads settings from settings.json via IPC and provides cached access
 */

class SettingsLoader {
  constructor() {
    this.settings = null;
    this.loading = false;
    this.loadPromise = null;
  }

  /**
   * Load settings from settings.json
   * @returns {Promise<object>} Settings object
   */
  async load() {
    if (this.settings) {
      return this.settings;
    }

    if (this.loading) {
      return this.loadPromise;
    }

    this.loading = true;
    this.loadPromise = this._loadSettings();

    try {
      this.settings = await this.loadPromise;
      return this.settings;
    } finally {
      this.loading = false;
    }
  }

  async _loadSettings() {
    try {
      if (window.settingsAPI) {
        const result = await window.settingsAPI.get();
        if (result.success) {
          return result.value || {};
        }
      }
      return {};
    } catch (error) {
      console.warn('Failed to load settings:', error);
      return {};
    }
  }

  /**
   * Get a setting value by key path (e.g., 'audio.capture.autoGainControl')
   * @param {string} keyPath - Dot-separated key path
   * @param {any} defaultValue - Default value if not found
   * @returns {Promise<any>} Setting value
   */
  async get(keyPath, defaultValue = undefined) {
    const settings = await this.load();
    const keys = keyPath.split('.');
    let value = settings;

    for (const key of keys) {
      if (value === null || value === undefined || typeof value !== 'object') {
        return defaultValue;
      }
      value = value[key];
    }

    return value !== undefined ? value : defaultValue;
  }

  /**
   * Set a setting value
   * @param {string} keyPath - Dot-separated key path
   * @param {any} value - Value to set
   * @returns {Promise<boolean>} Success status
   */
  async set(keyPath, value) {
    try {
      if (window.settingsAPI) {
        const result = await window.settingsAPI.set(keyPath, value);
        if (result.success) {
          // Invalidate cache to reload on next access
          this.settings = null;
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('Failed to set setting:', error);
      return false;
    }
  }

  /**
   * Reload settings from disk
   */
  async reload() {
    this.settings = null;
    return this.load();
  }
}

// Create singleton instance
const settingsLoader = new SettingsLoader();

// Export for use in modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = settingsLoader;
} else {
  window.settingsLoader = settingsLoader;
}

