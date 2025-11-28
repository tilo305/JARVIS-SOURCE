/**
 * System Command Router
 * Routes natural language commands to appropriate system control tools
 */

export class SystemCommandRouter {
  constructor({ tools, permissions }) {
    this.tools = tools;
    this.permissions = permissions;
    
    // Command patterns - order matters (more specific first)
    this.patterns = this._buildPatterns();
  }

  _buildPatterns() {
    return [
      // Input control patterns (most specific - keyboard/mouse)
      {
        tool: 'input',
        action: 'typeText',
        patterns: [/type\s+(.+)/i, /type\s+text\s+(.+)/i, /enter\s+(.+)/i, /write\s+(.+)/i],
        extractParams: (match, command) => ({ text: match[1] || command })
      },
      {
        tool: 'input',
        action: 'moveMouse',
        patterns: [/move\s+mouse\s+to\s+(\d+)\s*,\s*(\d+)/i, /move\s+cursor\s+to\s+(\d+)\s*,\s*(\d+)/i],
        extractParams: (match) => ({ x: parseInt(match[1]), y: parseInt(match[2]) })
      },
      {
        tool: 'input',
        action: 'click',
        patterns: [/click\s+(left|right|middle)/i, /click\s+mouse/i],
        extractParams: (match) => ({ button: (match[1] || 'left').toLowerCase() })
      },
      {
        tool: 'input',
        action: 'pressKey',
        patterns: [/press\s+key\s+(\w+)/i, /press\s+(\w+)\s+key/i],
        extractParams: (match) => ({ key: match[1].toLowerCase() })
      },
      {
        tool: 'input',
        action: 'keyCombo',
        patterns: [/press\s+(\w+)\s*\+\s*(\w+)/i, /key\s+combo\s+(\w+)\s*\+\s*(\w+)/i],
        extractParams: (match) => ({ keys: [match[1].toLowerCase(), match[2].toLowerCase()] })
      },
      {
        tool: 'input',
        action: 'screenshot',
        patterns: [/take\s+screenshot/i, /capture\s+screen/i, /screenshot/i],
        extractParams: () => ({})
      },
      {
        tool: 'input',
        action: 'scroll',
        patterns: [/scroll\s+(up|down|left|right)(?:\s+by\s+(\d+))?/i],
        extractParams: (match) => ({ direction: match[1].toLowerCase(), amount: parseInt(match[2] || '10') })
      },

      // Window control patterns
      {
        tool: 'window',
        action: 'list',
        patterns: [/list\s+windows/i, /show\s+windows/i, /all\s+windows/i],
        extractParams: () => ({})
      },
      {
        tool: 'window',
        action: 'getActive',
        patterns: [/active\s+window/i, /current\s+window/i, /focused\s+window/i],
        extractParams: () => ({})
      },
      {
        tool: 'window',
        action: 'focus',
        patterns: [/focus\s+(.+)/i, /switch\s+to\s+(.+)/i, /bring\s+(.+)\s+to\s+front/i],
        extractParams: (match) => ({ name: match[1].trim() })
      },
      {
        tool: 'window',
        action: 'close',
        patterns: [/close\s+window\s+(.+)/i, /close\s+(.+)/i],
        extractParams: (match) => ({ name: match[1].trim() })
      },
      {
        tool: 'window',
        action: 'minimize',
        patterns: [/minimize\s+window\s+(.+)/i, /minimize\s+(.+)/i],
        extractParams: (match) => ({ name: match[1].trim() })
      },
      {
        tool: 'window',
        action: 'maximize',
        patterns: [/maximize\s+window\s+(.+)/i, /maximize\s+(.+)/i],
        extractParams: (match) => ({ name: match[1].trim() })
      },

      // Process control patterns
      {
        tool: 'process',
        action: 'list',
        patterns: [/list\s+processes/i, /show\s+processes/i, /all\s+processes/i, /running\s+processes/i],
        extractParams: () => ({})
      },
      {
        tool: 'process',
        action: 'getByName',
        patterns: [/process\s+(.+)/i, /find\s+process\s+(.+)/i],
        extractParams: (match) => ({ name: match[1].trim() })
      },
      {
        tool: 'process',
        action: 'kill',
        patterns: [/kill\s+process\s+(.+)/i, /stop\s+process\s+(.+)/i, /terminate\s+(.+)/i],
        extractParams: (match) => ({ name: match[1].trim() })
      },
      {
        tool: 'process',
        action: 'getStats',
        patterns: [/stats?\s+for\s+(.+)/i, /(?:cpu|memory)\s+usage\s+for\s+(.+)/i],
        extractParams: (match) => ({ name: match[1].trim() })
      },

      // Application launcher patterns
      {
        tool: 'app',
        action: 'launch',
        patterns: [/open\s+(.+)/i, /launch\s+(.+)/i, /start\s+(.+)/i, /run\s+(.+)/i],
        extractParams: (match) => ({ name: match[1].trim() })
      },

      // System info patterns
      {
        tool: 'system',
        action: 'getCPU',
        patterns: [/cpu\s+usage/i, /cpu\s+info/i, /processor\s+usage/i],
        extractParams: () => ({})
      },
      {
        tool: 'system',
        action: 'getMemory',
        patterns: [/memory\s+usage/i, /ram\s+usage/i, /memory\s+info/i],
        extractParams: () => ({})
      },
      {
        tool: 'system',
        action: 'getDisk',
        patterns: [/disk\s+usage/i, /disk\s+space/i, /storage/i],
        extractParams: () => ({})
      },
      {
        tool: 'system',
        action: 'getNetwork',
        patterns: [/network\s+info/i, /network\s+status/i, /internet\s+connection/i],
        extractParams: () => ({})
      },
      {
        tool: 'system',
        action: 'getInfo',
        patterns: [/system\s+info/i, /system\s+information/i, /computer\s+info/i],
        extractParams: () => ({})
      },
      {
        tool: 'system',
        action: 'getBattery',
        patterns: [/battery/i, /battery\s+status/i, /power\s+level/i],
        extractParams: () => ({})
      },
      {
        tool: 'system',
        action: 'getUptime',
        patterns: [/uptime/i, /system\s+uptime/i, /how\s+long\s+running/i],
        extractParams: () => ({})
      },

      // Power management patterns
      {
        tool: 'power',
        action: 'shutdown',
        patterns: [/shutdown/i, /turn\s+off/i, /power\s+off/i],
        extractParams: () => ({})
      },
      {
        tool: 'power',
        action: 'restart',
        patterns: [/restart/i, /reboot/i, /reload/i],
        extractParams: () => ({})
      },
      {
        tool: 'power',
        action: 'sleep',
        patterns: [/sleep/i, /suspend/i],
        extractParams: () => ({})
      },
      {
        tool: 'power',
        action: 'lock',
        patterns: [/lock\s+screen/i, /lock\s+computer/i, /lock/i],
        extractParams: () => ({})
      },

      // File operations (less specific, comes after input to avoid conflicts)
      {
        tool: 'file',
        action: 'list',
        patterns: [/list\s+files?\s+in\s+(.+)/i, /show\s+files?\s+in\s+(.+)/i],
        extractParams: (match) => ({ path: match[1].trim() })
      },
      {
        tool: 'file',
        action: 'read',
        patterns: [/read\s+file\s+(.+)/i, /open\s+file\s+(.+)/i],
        extractParams: (match) => ({ path: match[1].trim() })
      },
      {
        tool: 'file',
        action: 'createFolder',
        patterns: [/create\s+folder\s+(.+)/i, /make\s+directory\s+(.+)/i],
        extractParams: (match) => ({ path: match[1].trim() })
      },
      {
        tool: 'file',
        action: 'delete',
        patterns: [/delete\s+file\s+(.+)/i, /remove\s+file\s+(.+)/i],
        extractParams: (match) => ({ path: match[1].trim() })
      },
      {
        tool: 'file',
        action: 'copy',
        patterns: [/copy\s+(.+)\s+to\s+(.+)/i],
        extractParams: (match) => ({ source: match[1].trim(), destination: match[2].trim() })
      },
      {
        tool: 'file',
        action: 'move',
        patterns: [/move\s+(.+)\s+to\s+(.+)/i],
        extractParams: (match) => ({ source: match[1].trim(), destination: match[2].trim() })
      }
    ];
  }

  async route(command) {
    if (!command || typeof command !== 'string') {
      return null;
    }

    const normalizedCommand = command.trim().toLowerCase();
    let bestMatch = null;
    let bestConfidence = 0;

    // Try each pattern
    for (const pattern of this.patterns) {
      for (const regex of pattern.patterns) {
        const match = command.match(regex);
        if (match) {
          // Calculate confidence based on match quality
          const confidence = this._calculateConfidence(command, pattern, match);
          
          if (confidence > bestConfidence) {
            bestConfidence = confidence;
            bestMatch = {
              tool: pattern.tool,
              action: pattern.action,
              parameters: pattern.extractParams(match, command),
              confidence
            };
          }
        }
      }
    }

    // Return best match if confidence is high enough
    if (bestMatch && bestConfidence >= 0.3) {
      return bestMatch;
    }

    return null;
  }

  _calculateConfidence(command, pattern, match) {
    let confidence = 0.5; // Base confidence

    // Boost confidence if exact keyword match
    const commandLower = command.toLowerCase();
    const actionKeywords = {
      'typeText': ['type', 'enter', 'write'],
      'screenshot': ['screenshot', 'capture'],
      'list': ['list', 'show', 'all'],
      'launch': ['open', 'launch', 'start', 'run'],
      'getCPU': ['cpu'],
      'getMemory': ['memory', 'ram'],
      'shutdown': ['shutdown', 'turn off']
    };

    if (actionKeywords[pattern.action]) {
      for (const keyword of actionKeywords[pattern.action]) {
        if (commandLower.includes(keyword)) {
          confidence += 0.2;
          break;
        }
      }
    }

    // Boost if full match captured
    if (match[0] === command.trim()) {
      confidence += 0.2;
    }

    return Math.min(confidence, 1.0);
  }

  getExamples(tool) {
    const examples = {
      window: ['list windows', 'focus Chrome', 'close window Notepad'],
      process: ['list processes', 'kill process chrome', 'process stats for node'],
      app: ['open Chrome', 'launch Notepad', 'start Calculator'],
      file: ['list files in C:\\Users', 'read file test.txt', 'create folder Documents'],
      system: ['CPU usage', 'memory usage', 'system info', 'battery status'],
      input: ['type Hello World', 'take screenshot', 'click left', 'press key enter'],
      power: ['shutdown', 'restart', 'lock screen', 'sleep']
    };

    return examples[tool] || [];
  }
}

