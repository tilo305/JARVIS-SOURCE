/**
 * Input Control Tool
 * Keyboard and mouse control using nut.js library
 */

import os from 'os';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export class InputControl {
  constructor() {
    this.nutjsAvailable = false;
    this.platform = os.platform();
    this.mouse = null;
    this.keyboard = null;
    this.screen = null;
    this.Button = null;
    this.Key = null;
    this._nutjsModule = null;
    this.screenshotDesktop = null;
    
    // Try to load nut.js (async initialization)
    this._initNutjs();
    // Try to load screenshot-desktop (fallback for screenshots)
    this._initScreenshotDesktop();
  }

  async _initNutjs() {
    if (this._nutjsModule) return;
    
    try {
      const { createRequire } = await import('module');
      const require = createRequire(import.meta.url);
      this._nutjsModule = require('@nut-tree-fork/nut-js');
      
      this.mouse = this._nutjsModule.mouse;
      this.keyboard = this._nutjsModule.keyboard;
      this.screen = this._nutjsModule.screen;
      this.Button = this._nutjsModule.Button;
      this.Key = this._nutjsModule.Key;
      this.nutjsAvailable = true;
      console.log('[InputControl] ✅ nut.js loaded successfully');
    } catch (error) {
      console.log('[InputControl] ⚠️ nut.js not available:', error.message);
      this.nutjsAvailable = false;
    }
  }

  async _initScreenshotDesktop() {
    try {
      const { createRequire } = await import('module');
      const require = createRequire(import.meta.url);
      this.screenshotDesktop = require('screenshot-desktop');
      console.log('[InputControl] ✅ screenshot-desktop loaded');
    } catch (error) {
      console.log('[InputControl] ⚠️ screenshot-desktop not available:', error.message);
    }
  }

  async _ensureNutjs() {
    if (!this.nutjsAvailable) {
      await this._initNutjs();
    }
  }

  async typeText({ text }) {
    await this._ensureNutjs();
    
    if (!this.nutjsAvailable) {
      return { success: false, error: 'nut.js is required for typing text' };
    }

    try {
      await this.keyboard.type(text);
      return {
        success: true,
        message: `Typed text: ${text}`
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async moveMouse({ x, y }) {
    await this._ensureNutjs();
    
    if (!this.nutjsAvailable) {
      return { success: false, error: 'nut.js is required for mouse control' };
    }

    try {
      await this.mouse.setPosition({ x, y });
      return {
        success: true,
        message: `Moved mouse to (${x}, ${y})`
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async click({ button = 'left' }) {
    await this._ensureNutjs();
    
    if (!this.nutjsAvailable) {
      return { success: false, error: 'nut.js is required for mouse clicks' };
    }

    try {
      const buttonMap = {
        left: this.Button.LEFT,
        right: this.Button.RIGHT,
        middle: this.Button.MIDDLE
      };

      await this.mouse.click(buttonMap[button] || this.Button.LEFT);
      return {
        success: true,
        message: `Clicked ${button} mouse button`
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async doubleClick() {
    await this._ensureNutjs();
    
    if (!this.nutjsAvailable) {
      return { success: false, error: 'nut.js is required for double click' };
    }

    try {
      await this.mouse.doubleClick(this.Button.LEFT);
      return {
        success: true,
        message: 'Double clicked'
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async pressKey({ key }) {
    await this._ensureNutjs();
    
    if (!this.nutjsAvailable) {
      return { success: false, error: 'nut.js is required for key presses' };
    }

    try {
      const keyUpper = key.toUpperCase();
      const keyEnum = this.Key[keyUpper] || key;
      await this.keyboard.type(keyEnum);
      return {
        success: true,
        message: `Pressed key: ${key}`
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async keyCombo({ keys }) {
    await this._ensureNutjs();
    
    if (!this.nutjsAvailable) {
      return { success: false, error: 'nut.js is required for key combinations' };
    }

    try {
      const keyEnums = keys.map(k => {
        const keyUpper = k.toUpperCase();
        return this.Key[keyUpper] || k;
      });

      await this.keyboard.type(keyEnums);
      return {
        success: true,
        message: `Pressed key combination: ${keys.join('+')}`
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async screenshot({ path: screenshotPath = null }) {
    const defaultPath = `screenshot-${Date.now()}.png`;
    const fullPath = screenshotPath || path.join(os.tmpdir(), defaultPath);
    
    await this._ensureNutjs();
    
    // Try nut.js first (best quality)
    if (this.nutjsAvailable) {
      try {
        await this.screen.capture(fullPath);
        return {
          success: true,
          message: `Screenshot saved to: ${fullPath}`,
          path: fullPath,
          method: 'nut.js'
        };
      } catch (error) {
        console.log('[InputControl] nut.js screenshot failed, trying fallback:', error.message);
      }
    }

    // Try screenshot-desktop (cross-platform library)
    if (this.screenshotDesktop) {
      try {
        await this.screenshotDesktop({ filename: fullPath });
        return {
          success: true,
          message: `Screenshot saved to: ${fullPath}`,
          path: fullPath,
          method: 'screenshot-desktop'
        };
      } catch (error) {
        console.log('[InputControl] screenshot-desktop failed, using platform fallback:', error.message);
      }
    }

    // Fallback to platform-specific methods
    try {
      if (this.platform === 'win32') {
        // Windows: use PowerShell
        await execAsync(`powershell -Command "Add-Type -AssemblyName System.Windows.Forms,System.Drawing; $bounds = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds; $bmp = New-Object System.Drawing.Bitmap $bounds.Width, $bounds.Height; $graphics = [System.Drawing.Graphics]::FromImage($bmp); $graphics.CopyFromScreen($bounds.Location, [System.Drawing.Point]::Empty, $bounds.Size); $bmp.Save('${fullPath}'); $graphics.Dispose(); $bmp.Dispose()"`);
      } else if (this.platform === 'darwin') {
        await execAsync(`screencapture "${fullPath}"`);
      } else {
        await execAsync(`gnome-screenshot -f "${fullPath}" || scrot "${fullPath}"`);
      }

      return {
        success: true,
        message: `Screenshot saved to: ${fullPath}`,
        path: fullPath,
        method: 'platform-native'
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async scroll({ direction = 'down', amount = 10 }) {
    await this._ensureNutjs();
    
    if (!this.nutjsAvailable) {
      return { success: false, error: 'nut.js is required for scrolling' };
    }

    try {
      const scrollAmount = direction === 'up' ? -amount : amount;
      await this.mouse.scrollUp(scrollAmount);
      return {
        success: true,
        message: `Scrolled ${direction} by ${amount}`
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getMousePos() {
    await this._ensureNutjs();
    
    if (!this.nutjsAvailable) {
      return { success: false, error: 'nut.js is required for mouse position' };
    }

    try {
      const position = await this.mouse.getPosition();
      return {
        success: true,
        x: position.x,
        y: position.y
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

