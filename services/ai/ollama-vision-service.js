/**
 * Ollama Vision Service - Placeholder
 * TODO: Implement full vision capabilities
 */

export class OllamaVisionService {
  constructor() {
    this.currentModel = 'llava:13b';
    this.baseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
  }

  async analyzeImage(imagePath, prompt = 'Describe this image', options = {}) {
    // Placeholder
    return {
      success: true,
      description: 'Vision analysis placeholder'
    };
  }

  async analyzeBase64Image(base64Image, prompt = 'Describe this image') {
    // Placeholder
    return {
      success: true,
      description: 'Vision analysis placeholder'
    };
  }

  listAvailableModels() {
    return ['llava:13b', 'llama3.2-vision:11b'];
  }

  async switchModel(model) {
    this.currentModel = model;
    return true;
  }
}
