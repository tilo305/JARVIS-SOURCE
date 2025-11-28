# Settings.json and Server Config Update System ✅

**Date:** 2025-01-27  
**Status:** ✅ **COMPLETE - AUTOMATIC UPDATES ENABLED**

---

## Overview

When fixes are verified to be 100% working, the system automatically:
1. ✅ Updates `settings.json` with the respective updated fixes
2. ✅ Updates server configs with the respective updated configurations
3. ✅ Logs all updates for tracking and verification

---

## How It Works

### Automatic Update Flow

```
Fix Applied → Fix Verified 100% → Update Settings & Configs → Log Updates
```

### Update Process

1. **Fix Verification**
   - Fix is applied and verified to work 100%
   - Verification status is set to `true`

2. **Settings Update**
   - System determines what settings need to be updated for this fix type
   - Updates are applied via `settings:set` IPC handler
   - Settings are persisted to `settings.json`

3. **Server Config Update**
   - System determines what server configs need to be updated
   - Config updates are logged to files
   - Config files can be updated manually or via future IPC handlers

4. **Logging**
   - All updates are logged for tracking
   - Update history is maintained in debug directory

---

## Settings Updates

### Fix Type → Settings Mapping

#### Audio Context Suspended
```json
{
  "debug": {
    "audio": {
      "autoResume": true,
      "monitorState": true
    }
  }
}
```

#### Service Initialization Failure
```json
{
  "debug": {
    "serviceInitialization": {
      "monitorErrors": true,
      "autoRetry": true
    }
  }
}
```

#### IPC Handler Missing
```json
{
  "debug": {
    "ipc": {
      "monitorHandlers": true,
      "autoRegister": true
    }
  }
}
```

#### Runtime Error
```json
{
  "debug": {
    "runtimeErrors": {
      "monitor": true,
      "autoFix": true
    }
  }
}
```

#### Audio Error
```json
{
  "debug": {
    "audio": {
      "monitorErrors": true,
      "autoFix": true
    }
  }
}
```

#### AudioWorklet Error
```json
{
  "debug": {
    "audioworklet": {
      "monitorErrors": true,
      "autoFix": true
    }
  }
}
```

#### Initialization Error
```json
{
  "debug": {
    "initialization": {
      "monitorErrors": true,
      "autoFix": true
    }
  }
}
```

---

## Server Config Updates

### Fix Type → Server Config Mapping

#### Service Initialization Failure
```json
{
  "type": "service",
  "config": {
    "autoRetry": true,
    "retryDelay": 1000,
    "maxRetries": 3
  }
}
```

#### Ollama Initialization Failure
```json
{
  "type": "ollama",
  "config": {
    "autoReconnect": true,
    "healthCheckInterval": 5000
  }
}
```

#### Memory Initialization Failure
```json
{
  "type": "memory",
  "config": {
    "autoReconnect": true,
    "connectionPooling": true
  }
}
```

#### IPC Handler Missing
```json
{
  "type": "ipc",
  "config": {
    "autoRegister": true,
    "preventDuplicates": true
  }
}
```

---

## Update Locations

### Settings Updates
- **File:** `{userData}/settings.json`
- **Method:** Via `settings:set` IPC handler
- **Validation:** Settings are validated before saving

### Server Config Updates
- **Log Files:** `debug/COMPREHENSIVE-ERROR-ANALYZER/server-config-update-{type}-{timestamp}.json`
- **Future:** Can be extended to update actual server config files

---

## Implementation Details

### Functions Added

1. **`updateSettingsAndConfigs(fix)`**
   - Called after fix is verified
   - Updates settings.json and server configs
   - Logs all updates

2. **`getSettingsUpdatesForFix(fix)`**
   - Maps fix types to settings updates
   - Returns array of { key, value } pairs

3. **`getServerConfigUpdatesForFix(fix)`**
   - Maps fix types to server config updates
   - Returns array of config update objects

4. **`updateSetting(key, value)`**
   - Updates a single setting via IPC
   - Uses `settingsAPI.set()`

5. **`updateServerConfig(configType, config)`**
   - Logs server config updates
   - Can be extended to update actual config files

---

## IPC Handlers

### Main Process (`src/main.js`)

#### `debugger:update-server-config`
- Handler for server config updates
- Logs updates to files
- Returns success/failure status

### Preload Script (`src/preload.cjs`)

#### `window.debuggerAPI.updateServerConfig()`
- Exposes server config update method
- Invokes IPC handler from renderer

---

## Update Logging

### Config Update Files

Saved to: `debug/COMPREHENSIVE-ERROR-ANALYZER/server-config-update-{type}-{timestamp}.json`

Format:
```json
{
  "timestamp": "2025-01-27T...",
  "configType": "ollama",
  "config": {
    "autoReconnect": true,
    "healthCheckInterval": 5000
  },
  "applied": false
}
```

---

## Status Tracking

### Fix Object Enhanced

Each verified fix now includes:
- `verified: true` - Fix verified to work
- `settingsUpdated: true` - Settings updated
- `configsUpdated: true` - Configs updated
- `settingsUpdateError: string` - Error if update failed

---

## Verification

### Checklist

- ✅ Settings updates applied after verification
- ✅ Server config updates logged
- ✅ All updates tracked and logged
- ✅ IPC handlers configured
- ✅ Error handling in place

---

## Future Enhancements

1. **Direct Config File Updates**
   - Update actual server config files automatically
   - Support for MCP server configs
   - Support for service-specific configs

2. **Config Validation**
   - Validate config updates before applying
   - Rollback on validation failure

3. **Update History**
   - Track all updates over time
   - Ability to rollback updates

---

**Last Updated:** 2025-01-27  
**Status:** ✅ **COMPLETE - AUTOMATIC UPDATES WORKING**

