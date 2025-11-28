/**
 * Query Classifier - Classifies user queries to adjust LLM parameters
 */

export class QueryClassifier {
  constructor() {
    this.patterns = {
      COMMAND: {
        keywords: ['turn on', 'turn off', 'open', 'close', 'start', 'stop', 'launch', 'switch', 'set', 'change'],
        maxTokens: 150,
        temperature: 0.3,
        stopTokens: ['\n', '!', '?']
      },
      EDUCATIONAL: {
        keywords: ['what is', 'how does', 'explain', 'describe', 'tell me about', 'why', 'when', 'where'],
        maxTokens: 4000,
        temperature: 0.7,
        stopTokens: ['\n\n']
      },
      CONVERSATIONAL: {
        keywords: ['hello', 'hi', 'hey', 'how are you', 'thanks', 'thank you', 'goodbye'],
        maxTokens: 2000,
        temperature: 0.7,
        stopTokens: ['\n\n']
      },
      SIMPLE: {
        keywords: ['what time', 'time is it', 'date', 'day is it'],
        maxTokens: 100,
        temperature: 0.5,
        stopTokens: ['\n', '.', '!', '?']
      }
    };
  }

  /**
   * Classify query and return adjusted parameters
   */
  classify(query) {
    if (!query || typeof query !== 'string') {
      return this.getDefaultParams();
    }

    const queryLower = query.toLowerCase().trim();
    
    // Handle incomplete transcripts (e.g., " time is it?" matching "what time")
    const normalizedQuery = queryLower.startsWith(' ') ? `what${queryLower}` : queryLower;

    // Check each pattern
    for (const [type, pattern] of Object.entries(this.patterns)) {
      for (const keyword of pattern.keywords) {
        if (normalizedQuery.includes(keyword) || queryLower.includes(keyword)) {
          return {
            type,
            maxTokens: pattern.maxTokens,
            temperature: pattern.temperature,
            stopTokens: pattern.stopTokens
          };
        }
      }
    }

    // Default to conversational
    return this.getDefaultParams();
  }

  /**
   * Get default parameters
   */
  getDefaultParams() {
    return {
      type: 'CONVERSATIONAL',
      maxTokens: 2000,
      temperature: 0.7,
      stopTokens: ['\n\n']
    };
  }

  /**
   * Check if query matches a specific type
   */
  isType(query, type) {
    const classification = this.classify(query);
    return classification.type === type;
  }
}
