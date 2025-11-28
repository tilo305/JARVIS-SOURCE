import { desktopCapturer } from 'electron';
import { writeFile } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';

/**
 * Screen Capture Service
 */

export class ScreenCaptureService {
  constructor() {
    this.cache = new Map();
  }

  async captureScreen() {
    const sources = await desktopCapturer.getSources({
      types: ['screen'],
      thumbnailSize: { width: 1920, height: 1080 }
    });

    if (sources.length === 0) {
      throw new Error('No screen sources available');
    }

    const source = sources[0];
    const imagePath = join(tmpdir(), `screen_${Date.now()}.png`);
    
    await writeFile(imagePath, source.thumbnail.toPNG());
    return imagePath;
  }

  async captureActiveWindow() {
    const sources = await desktopCapturer.getSources({
      types: ['window'],
      thumbnailSize: { width: 1920, height: 1080 }
    });

    if (sources.length === 0) {
      throw new Error('No window sources available');
    }

    // Get the active/focused window (first one is usually active)
    const source = sources[0];
    const imagePath = join(tmpdir(), `window_${Date.now()}.png`);
    
    await writeFile(imagePath, source.thumbnail.toPNG());
    return imagePath;
  }

  async captureWindowByTitle(title) {
    const sources = await desktopCapturer.getSources({
      types: ['window'],
      thumbnailSize: { width: 1920, height: 1080 }
    });

    const source = sources.find(s => s.name.includes(title));
    if (!source) {
      throw new Error(`Window with title "${title}" not found`);
    }

    const imagePath = join(tmpdir(), `window_${Date.now()}.png`);
    await writeFile(imagePath, source.thumbnail.toPNG());
    return imagePath;
  }
}

