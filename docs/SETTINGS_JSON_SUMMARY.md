# Settings.json Quick Reference

**Quick Summary**: What should be in `settings.json` vs `.env`

---

## TL;DR

### ✅ Store in settings.json:
- User preferences (voice speed, volume, emotion)
- UI state (theme, layout, window position)
- Feature toggles (services enabled/disabled)
- Personality settings (warmth, wit, verbosity)
- System control preferences (safe mode, permissions)
- Conversation settings (history, RAG)
- Timezone and format preferences

### ❌ Store in .env (NOT settings.json):
- API keys and secrets
- Service URLs with credentials
- Authentication tokens
- Database connection strings
- System-level security configuration

---

## Key Principle

**settings.json** = User preferences that can be safely changed via UI  
**.env** = System configuration and secrets that require technical knowledge

---

## Recommended settings.json Structure

See `docs/settings.json.example` for complete structure.

### Main Sections:
1. **voice** - Voice output preferences
2. **wakeWord** - Wake word detection settings
3. **personality** - AI personality customization
4. **ai** - AI model and agentic feature settings
5. **systemControl** - System control permissions
6. **services** - Service enable/disable toggles
7. **conversation** - Conversation history and RAG settings
8. **ui** - UI theme, layout, and window state
9. **timezone** - Timezone and date/time format
10. **notifications** - Notification preferences

---

## Priority Order for Settings

1. **settings.json** (user preferences) - Highest priority
2. **.env** (system defaults) - Medium priority  
3. **Hardcoded defaults** (fallback) - Lowest priority

---

## Implementation

### Access Settings
```javascript
// Get setting
const voiceSpeed = await window.settingsAPI.get('voice.speed');

// Set setting
await window.settingsAPI.set('voice.speed', 1.2);

// Get all settings
const allSettings = await window.settingsAPI.get();
```

### Location
- **Path**: `app.getPath('userData')/settings.json`
- **IPC Handlers**: `settings:get`, `settings:set` in `src/main.js`
- **Preload API**: `window.settingsAPI` in `src/preload.js`

---

## Full Documentation

See `docs/SETTINGS_JSON_ANALYSIS.md` for comprehensive analysis.

---

**Last Updated**: 2025-11-26

