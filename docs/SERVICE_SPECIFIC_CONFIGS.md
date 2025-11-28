# Service-Specific Configurations

This document explains which configurations are **service-specific** (internal implementation details) vs **user-configurable** (should be in `settings.json`).

## 🎯 Principle

**Service-specific configs** are:
- Internal implementation details
- Not user-facing preferences
- Technical parameters for API calls, retries, and server management
- Should remain in code (`.env` or hardcoded defaults)

**User-configurable settings** are:
- User preferences that affect behavior
- Settings users might want to adjust
- Should be in `settings.json`

---

## 📋 Service-Specific Configs (Keep in Code)

### 1. **Ollama API Timeouts** (`services/ai/agentic-ollama-service.js`)

```javascript
// Service-specific: API request timeout
this.timeout = config.timeout || parseInt(process.env.OLLAMA_TIMEOUT) || 30000;
```

**Why service-specific:**
- Internal API call timeout
- Technical parameter for network requests
- Not a user preference
- Already configurable via `.env` (`OLLAMA_TIMEOUT`)

**Location:** `services/ai/agentic-ollama-service.js:37`

---

### 2. **Ollama Server Management** (`services/ai/ollama-server-manager.js`)

```javascript
// Service-specific: Server health check and startup
this.config = {
  checkInterval: options.checkInterval || 5000,      // Health check interval
  startTimeout: options.startTimeout || 30000,      // Server startup timeout
  autoStart: options.autoStart !== false
};
```

**Why service-specific:**
- Internal server management
- Technical parameters for process monitoring
- Not user-facing
- Already configurable via constructor options

**Location:** `services/ai/ollama-server-manager.js:24-30`

---

### 3. **Voice Bridge Inactivity Timeout** (`services/ai/voice-bridge-service.js`)

```javascript
// Service-specific: Internal inactivity detection
this.inactivityTimeout = 30000; // 30 seconds
this.turnEagernessDelay = 500;   // ms delay before responding
```

**Why service-specific:**
- Internal service behavior
- Technical parameter for resource management
- Not a user preference (different from user-facing timeouts)
- Could be moved to settings if users want to control it

**Location:** `services/ai/voice-bridge-service.js:46-48`

**Note:** This is borderline - if users want to control inactivity timeout, it could go in `settings.json`. Currently it's service-specific.

---

### 4. **Agentic Framework Retry Logic** (`services/ai/agentic-framework.js`)

```javascript
// Service-specific: Retry delays for failed operations
retryDelay: config.retryDelay || 1000,
maxRetries: config.maxRetries || 3
```

**Why service-specific:**
- Internal error handling
- Technical retry mechanism
- Not user-facing
- Already configurable via constructor config

**Location:** `services/ai/agentic-framework.js:71`

---

### 5. **System Control Minimum Delay** (`services/system-control/index.js`)

```javascript
// Service-specific: Rate limiting for system commands
this.minDelay = config.minDelay || 100; // Minimum 100ms between commands
```

**Why service-specific:**
- Internal rate limiting
- Prevents command flooding
- Safety mechanism
- Not a user preference

**Location:** `services/system-control/index.js:60`

---

### 6. **Cartesia WebSocket Buffer** (`services/cartesia/tts-websocket.js`)

```javascript
// Service-specific: WebSocket buffer configuration
max_buffer_delay_ms: 200
```

**Why service-specific:**
- Internal WebSocket parameter
- Technical streaming configuration
- Not user-facing
- Optimized for Cartesia API requirements

**Location:** `services/cartesia/tts-websocket.js:276`

---

### 7. **Abort Controller Timeouts** (Various Services)

```javascript
// Service-specific: Short timeout for abort controllers
const timeoutId = setTimeout(() => controller.abort(), 5000);
```

**Why service-specific:**
- Internal request cancellation
- Technical safety mechanism
- Not user-facing
- Hardcoded for specific use cases

**Location:** Multiple files (e.g., `agentic-ollama-service.js:231`)

---

## ✅ User-Configurable Settings (Already in `settings.json`)

These are the settings that **should** be in `settings.json` because they're user preferences:

### Audio Configuration
- `audio.capture.autoGainControl` - User preference for audio quality
- `audio.capture.sampleRate` - User preference for audio quality
- `audio.buffers.playbackSize` - User preference for buffer size
- `audioWorklet.addModuleDelay` - User preference for timing

### Timeouts (User-Facing)
- `timeouts.processing` - User preference for how long to wait
- `timeouts.backendReady` - User preference for initialization wait
- `timeouts.softTimeout` - User preference for response delays

### VAD Settings
- `vad.silenceDuration` - User preference for silence detection
- `vad.rmsThreshold` - User preference for sensitivity

### Wake Word Settings
- `wakeWord.sensitivity` - User preference for wake word detection

---

## 🔄 Migration Decision Guide

### When to Move to `settings.json`:
1. ✅ User might want to adjust it
2. ✅ Affects user experience directly
3. ✅ Different users have different preferences
4. ✅ Frequently adjusted during troubleshooting

### When to Keep Service-Specific:
1. ✅ Internal implementation detail
2. ✅ Technical parameter for API calls
3. ✅ Safety/security mechanism
4. ✅ Optimized for specific service requirements
5. ✅ Already configurable via `.env` or constructor options

---

## 📊 Summary Table

| Configuration | Location | Type | Reason |
|--------------|----------|------|--------|
| `OLLAMA_TIMEOUT` | `agentic-ollama-service.js` | Service-specific | API call timeout |
| `checkInterval` | `ollama-server-manager.js` | Service-specific | Server health check |
| `startTimeout` | `ollama-server-manager.js` | Service-specific | Server startup |
| `inactivityTimeout` | `voice-bridge-service.js` | **Borderline** | Could be user preference |
| `turnEagernessDelay` | `voice-bridge-service.js` | Service-specific | Internal timing |
| `retryDelay` | `agentic-framework.js` | Service-specific | Error handling |
| `minDelay` | `system-control/index.js` | Service-specific | Rate limiting |
| `max_buffer_delay_ms` | `tts-websocket.js` | Service-specific | WebSocket config |
| `processingTimeout` | `settings.json` | User-configurable | User preference |
| `audio.capture.*` | `settings.json` | User-configurable | User preference |
| `vad.*` | `settings.json` | User-configurable | User preference |

---

## 🎯 Recommendation

**Keep service-specific configs as-is:**
- They're already properly configured via `.env` or constructor options
- Moving them to `settings.json` would add complexity without user benefit
- They're technical parameters, not user preferences

**Exception:** If users frequently request control over `inactivityTimeout` or `turnEagernessDelay`, consider moving those to `settings.json`.

---

## 📝 Notes

- Service-specific configs can still be overridden via:
  - Constructor options when creating service instances
  - Environment variables (`.env`)
  - Hardcoded defaults (last resort)

- User-configurable settings should always be accessible via:
  - `settings.json` (primary)
  - `.env` (fallback for initial setup)
  - Hardcoded defaults (final fallback)

