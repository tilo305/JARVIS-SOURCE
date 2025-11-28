# Settings.json Analysis - Comprehensive Research

**Date**: 2025-11-26  
**Purpose**: Determine what should be stored in `settings.json` based on system prompt and .env file analysis

---

## Executive Summary

The `settings.json` file should contain **user preferences and UI state** that are:
- ✅ Non-sensitive (no API keys or secrets)
- ✅ User-configurable (can be changed via UI)
- ✅ Persistent across sessions
- ✅ Application-specific (not environment-specific)

**Key Principle**: `.env` = Secrets & System Config | `settings.json` = User Preferences & UI State

---

## 1. System Prompt Analysis

### 1.1 Core Identity & Behavior
From `prompts/system-prompt.txt`:

- **Persona**: British accent, sophisticated, respectful ("sir")
- **Greeting Protocol**: Time-aware greetings (morning/afternoon/evening)
- **Response Length**: Context-aware (commands: brief, educational: detailed, conversational: adaptive)
- **Personality**: 70% warm/encouraging, 30% witty/sarcastic
- **Acknowledgment Variations**: Rotates through different phrases

**Settings.json Implications**:
- User preference for greeting style
- User preference for personality balance (warm vs witty)
- User preference for response verbosity
- Time zone for time-aware greetings

### 1.2 Voice & Conversation Settings
From system prompt (lines 198-220):

- **Voice Speed**: `CARTESIA_VOICE_SPEED` (0.5-2.0, default: 1.0)
- **Voice Volume**: `CARTESIA_VOICE_VOLUME` (0.5-2.0, default: 1.0)
- **Voice Emotion**: `CARTESIA_VOICE_EMOTION` (professional, happy, calm, excited, sad, angry)
- **Soft Timeout**: `SOFT_TIMEOUT_ENABLED` - "Hmmm...yeah give me a second..." after 15s
- **Auto-Speak**: `VOICE_AUTO_SPEAK` - Automatic TTS of responses
- **Interruption**: `VOICE_ENABLE_INTERRUPTION` - Can interrupt ongoing speech
- **History**: `VOICE_CONVERSATION_HISTORY` - Maintains context

**Settings.json Implications**:
- Voice speed preference (user-adjustable)
- Voice volume preference (user-adjustable)
- Voice emotion preference (user-adjustable)
- Soft timeout enabled/disabled (user preference)
- Auto-speak enabled/disabled (user preference)
- Interruption enabled/disabled (user preference)
- Conversation history enabled/disabled (user preference)

### 1.3 Model Management
From system prompt (lines 79-88):

- **Model Switching**: voice (fast), chat (balanced), reasoning (complex), creative (storytelling)
- **Parallel Execution**: Run queries on multiple models

**Settings.json Implications**:
- Default model preference (voice/chat/reasoning/creative)
- Preferred model for different query types
- Parallel execution enabled/disabled

### 1.4 System Control Preferences
From system prompt (lines 139-177):

- **Safe Mode**: `SYSTEM_CONTROL_SAFE_MODE`
- **Confirm Destructive Actions**: `CONFIRM_DESTRUCTIVE_ACTIONS`
- **Use Recycle Bin**: `USE_RECYCLE_BIN`
- **Permissions**: Various `ALLOW_*` flags

**Settings.json Implications**:
- Safe mode enabled/disabled (user preference)
- Confirm destructive actions (user preference)
- Use recycle bin (user preference)
- Permission preferences (user can override .env defaults)

### 1.5 Wake Word & Interaction
From system prompt (lines 3-77):

- **Wake Word**: "JARVIS" (configurable sensitivity)
- **Silence Timeout**: 10 seconds after response
- **Greeting Variations**: Rotates through approved greetings

**Settings.json Implications**:
- Wake word sensitivity (user-adjustable)
- Silence timeout duration (user-adjustable)
- Preferred greeting style
- Wake word enabled/disabled

---

## 2. Environment Variables (.env) Analysis

### 2.1 Core Configuration (Should NOT be in settings.json)
These are system-level and should stay in .env:

```env
# Core
NODE_ENV=development
LOG_LEVEL=info

# API Keys (SECRETS - Never in settings.json)
CARTESIA_API_KEY=sk_car_...
CARTESIA_VOICE_ID=95131c95-525c-463b-893d-803bafdf93c4
CARTESIA_VERSION=2025-04-16
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.1:8b-instruct-q8_0
SUPABASE_URL=https://...
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
PICOVOICE_ACCESS_KEY=...
WEATHER_API_KEY=...
TAVILY_API_KEY=...
PERPLEXITY_API_KEY=...
```

### 2.2 Service Enablement Flags (Could be in settings.json)
These control which services are active:

```env
# Service Toggles
CARTESIA_ENABLED=true
OLLAMA_ENABLED=true
MEMORY_ENABLED=true
GOOGLE_HOME_ENABLED=true
PORCUPINE_ENABLED=true
VISION_ENABLED=true
SYSTEM_CONTROL_ENABLED=true
```

**Settings.json Implications**:
- User can enable/disable services via UI
- These should be in settings.json as user preferences
- .env provides defaults, settings.json provides user overrides

### 2.3 System Control Permissions (Could be in settings.json)
From `services/system-control/security/permission-manager.js`:

```env
# System Control Permissions
ALLOW_PROCESS_KILL=false
ALLOW_FILE_DELETE=false
ALLOW_INPUT_SIMULATION=false
ALLOW_POWER_CONTROL=false
ALLOW_APP_LAUNCH=true
SYSTEM_CONTROL_SAFE_MODE=true
SYSTEM_CONTROL_DEBUG=false
CONFIRM_DESTRUCTIVE_ACTIONS=true
USE_RECYCLE_BIN=true
```

**Settings.json Implications**:
- User can adjust permissions via UI
- .env provides secure defaults, settings.json allows user customization
- These are user preferences, not secrets

### 2.4 Voice Configuration (Should be in settings.json)
From `ipc/config-ipc-handlers.js`:

```env
# Voice Settings (User Preferences)
CARTESIA_VOICE_SPEED=0.8
CARTESIA_VOICE_EMOTION=professional
CARTESIA_VOICE_VOLUME=1.0
CARTESIA_MAX_SILENCE_SECS=5.0
SOFT_TIMEOUT_ENABLED=true
VOICE_AUTO_SPEAK=true
VOICE_ENABLE_INTERRUPTION=true
VOICE_CONVERSATION_HISTORY=true
```

**Settings.json Implications**:
- All of these should be in settings.json
- User can adjust via UI
- .env provides defaults, settings.json stores user preferences

### 2.5 AI Model Configuration (Could be in settings.json)
From `services/ai/agentic-ollama-service.js`:

```env
# AI Model Settings
OLLAMA_MODEL=llama3.1:8b-instruct-q8_0
OLLAMA_MODEL_VOICE=llama3.1:8b-instruct-q8_0
OLLAMA_MODEL_CHAT=llama3.1:8b-instruct-q8_0
OLLAMA_MODEL_REASONING=llama3.1:70b-instruct-q8_0
OLLAMA_MODEL_CREATIVE=llama3.1:8b-instruct-q8_0
JARVIS_TEMPERATURE=0.5
JARVIS_MAX_TOKENS=150
JARVIS_CONTEXT_WINDOW=2048
AGENTIC_TOOL_USE=true
AGENTIC_PLANNING=true
```

**Settings.json Implications**:
- Model selection preferences (user can choose)
- Temperature, max tokens (advanced user preferences)
- Agentic features enabled/disabled (user preference)

---

## 3. Recommended settings.json Structure

Based on the analysis, here's what should be in `settings.json`:

```json
{
  "version": "1.0.0",
  "lastUpdated": "2025-11-26T00:00:00.000Z",
  
  "voice": {
    "speed": 1.0,
    "volume": 1.0,
    "emotion": "professional",
    "autoSpeak": true,
    "enableInterruption": true,
    "maxSilenceSecs": 5.0,
    "softTimeoutEnabled": true,
    "softTimeoutDuration": 15
  },
  
  "wakeWord": {
    "enabled": true,
    "sensitivity": 0.5,
    "silenceTimeout": 10,
    "greetingStyle": "time-aware"
  },
  
  "personality": {
    "warmthLevel": 0.7,
    "witLevel": 0.3,
    "responseVerbosity": "adaptive",
    "greetingVariations": true
  },
  
  "ai": {
    "defaultModel": "voice",
    "models": {
      "voice": "llama3.1:8b-instruct-q8_0",
      "chat": "llama3.1:8b-instruct-q8_0",
      "reasoning": "llama3.1:70b-instruct-q8_0",
      "creative": "llama3.1:8b-instruct-q8_0"
    },
    "temperature": 0.5,
    "maxTokens": 150,
    "contextWindow": 2048,
    "agenticFeatures": {
      "toolUse": true,
      "planning": true,
      "reflection": false,
      "routing": true,
      "guardrails": true
    },
    "parallelExecution": false
  },
  
  "systemControl": {
    "enabled": true,
    "safeMode": true,
    "confirmDestructiveActions": true,
    "useRecycleBin": true,
    "permissions": {
      "allowProcessKill": false,
      "allowFileDelete": false,
      "allowInputSimulation": false,
      "allowPowerControl": false,
      "allowAppLaunch": true
    }
  },
  
  "services": {
    "cartesia": true,
    "ollama": true,
    "memory": true,
    "googleHome": false,
    "porcupine": true,
    "vision": false,
    "systemControl": true
  },
  
  "conversation": {
    "historyEnabled": true,
    "maxHistoryLength": 100,
    "ragEnabled": true,
    "similarityThreshold": 0.7,
    "topSimilarMessages": 5
  },
  
  "ui": {
    "theme": "dark",
    "layout": "default",
    "animations": true,
    "soundEffects": true,
    "showDebugTools": false,
    "windowState": {
      "width": 1400,
      "height": 900,
      "x": null,
      "y": null,
      "maximized": false
    }
  },
  
  "timezone": {
    "timezone": "America/New_York",
    "timeFormat": "12h",
    "dateFormat": "MM/DD/YYYY"
  },
  
  "notifications": {
    "enabled": true,
    "sound": true,
    "wakeWordActivated": true,
    "errors": true,
    "warnings": false
  }
}
```

---

## 4. Detailed Field Explanations

### 4.1 Voice Settings
- **speed** (0.5-2.0): Speech rate multiplier
- **volume** (0.5-2.0): Audio output volume
- **emotion**: Voice emotion preset
- **autoSpeak**: Automatically speak AI responses
- **enableInterruption**: Allow user to interrupt AI speech
- **maxSilenceSecs**: Maximum silence before timeout
- **softTimeoutEnabled**: Show "thinking" message after delay
- **softTimeoutDuration**: Seconds before soft timeout message

### 4.2 Wake Word Settings
- **enabled**: Enable/disable wake word detection
- **sensitivity** (0.0-1.0): Wake word detection sensitivity
- **silenceTimeout**: Seconds of silence before returning to wake word mode
- **greetingStyle**: "time-aware" or "fixed"

### 4.3 Personality Settings
- **warmthLevel** (0.0-1.0): Balance of warm vs professional tone
- **witLevel** (0.0-1.0): Frequency of witty/sarcastic remarks
- **responseVerbosity**: "brief", "adaptive", or "detailed"
- **greetingVariations**: Rotate through different greetings

### 4.4 AI Settings
- **defaultModel**: Default model type for queries
- **models**: Model names for each type
- **temperature**: AI creativity/temperature
- **maxTokens**: Maximum response length
- **contextWindow**: Context window size
- **agenticFeatures**: Enable/disable agentic patterns
- **parallelExecution**: Run queries on multiple models

### 4.5 System Control Settings
- **enabled**: Enable system control service
- **safeMode**: Enable safe mode (path restrictions)
- **confirmDestructiveActions**: Require confirmation for destructive actions
- **useRecycleBin**: Send deleted files to recycle bin
- **permissions**: Fine-grained permission controls

### 4.6 Services Settings
- **cartesia**: Enable Cartesia voice service
- **ollama**: Enable Ollama LLM service
- **memory**: Enable memory/RAG service
- **googleHome**: Enable Google Home integration
- **porcupine**: Enable wake word detection
- **vision**: Enable vision/image analysis
- **systemControl**: Enable system control

### 4.7 Conversation Settings
- **historyEnabled**: Maintain conversation history
- **maxHistoryLength**: Maximum messages in history
- **ragEnabled**: Enable RAG (Retrieval Augmented Generation)
- **similarityThreshold**: Minimum similarity for context retrieval
- **topSimilarMessages**: Number of similar messages to retrieve

### 4.8 UI Settings
- **theme**: UI theme ("dark", "light", "auto")
- **layout**: UI layout preference
- **animations**: Enable UI animations
- **soundEffects**: Enable UI sound effects
- **showDebugTools**: Show debug tools in UI
- **windowState**: Window position and size

### 4.9 Timezone Settings
- **timezone**: User's timezone (for time-aware greetings)
- **timeFormat**: "12h" or "24h"
- **dateFormat**: Date format preference

### 4.10 Notifications Settings
- **enabled**: Enable notifications
- **sound**: Play notification sounds
- **wakeWordActivated**: Notify on wake word activation
- **errors**: Show error notifications
- **warnings**: Show warning notifications

---

## 5. Migration Strategy

### 5.1 Default Values
When `settings.json` doesn't exist or a field is missing:
1. Check `.env` for default values
2. Use hardcoded defaults if not in `.env`
3. Create `settings.json` with merged defaults

### 5.2 Priority Order
1. **settings.json** (user preferences) - Highest priority
2. **.env** (system defaults) - Medium priority
3. **Hardcoded defaults** (fallback) - Lowest priority

### 5.3 Example Migration Code

```javascript
// Load settings with fallbacks
async function loadSettings() {
  const settings = await settingsAPI.get();
  
  return {
    voice: {
      speed: settings.voice?.speed ?? 
            parseFloat(process.env.CARTESIA_VOICE_SPEED) ?? 1.0,
      volume: settings.voice?.volume ?? 
              parseFloat(process.env.CARTESIA_VOICE_VOLUME) ?? 1.0,
      emotion: settings.voice?.emotion ?? 
               process.env.CARTESIA_VOICE_EMOTION ?? 'professional',
      // ... etc
    },
    // ... other sections
  };
}
```

---

## 6. Security Considerations

### 6.1 Never Store in settings.json
- ❌ API keys or secrets
- ❌ Authentication tokens
- ❌ Service URLs with credentials
- ❌ Database connection strings
- ❌ Private keys or certificates

### 6.2 Safe to Store in settings.json
- ✅ User preferences
- ✅ UI state
- ✅ Non-sensitive configuration
- ✅ Feature toggles
- ✅ Display preferences

### 6.3 Validation
Always validate settings.json values:
- Check ranges (e.g., speed: 0.5-2.0)
- Check enum values (e.g., emotion: valid options)
- Check types (e.g., boolean, number, string)
- Sanitize user input before saving

---

## 7. Implementation Recommendations

### 7.1 Settings API
The existing `settingsAPI` in `preload.js` is sufficient:
```javascript
// Get setting
const voiceSpeed = await window.settingsAPI.get('voice.speed');

// Set setting
await window.settingsAPI.set('voice.speed', 1.2);

// Get all settings
const allSettings = await window.settingsAPI.get();
```

### 7.2 Settings UI
Create a settings panel that allows users to:
- Adjust voice settings (speed, volume, emotion)
- Configure wake word sensitivity
- Toggle services on/off
- Adjust system control permissions
- Change UI theme and layout
- Configure timezone and date formats

### 7.3 Settings Validation
Add validation when saving:
```javascript
const validations = {
  'voice.speed': (v) => v >= 0.5 && v <= 2.0,
  'voice.volume': (v) => v >= 0.5 && v <= 2.0,
  'voice.emotion': (v) => ['professional', 'happy', 'calm', 'excited', 'sad', 'angry'].includes(v),
  // ... etc
};
```

---

## 8. Summary

### What Should Be in settings.json:
✅ User preferences (voice speed, volume, emotion)  
✅ UI state (theme, layout, window position)  
✅ Feature toggles (services enabled/disabled)  
✅ Personality settings (warmth, wit, verbosity)  
✅ System control preferences (safe mode, permissions)  
✅ Conversation settings (history, RAG)  
✅ Timezone and format preferences  
✅ Notification preferences  

### What Should NOT Be in settings.json:
❌ API keys or secrets  
❌ Service URLs with credentials  
❌ Authentication tokens  
❌ Database connection strings  
❌ System-level configuration that affects security  

### Key Principle:
**settings.json** = User preferences that can be safely changed via UI  
**.env** = System configuration and secrets that require technical knowledge

---

## 9. Next Steps

1. **Create default settings.json** with all recommended fields
2. **Implement settings UI** for user configuration
3. **Add settings validation** when saving
4. **Create migration script** to populate settings.json from .env defaults
5. **Document settings** in user-facing documentation
6. **Add settings import/export** functionality
7. **Implement settings reset** to defaults

---

**End of Analysis**

