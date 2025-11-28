# IPC Handler Registry Usage Guide

## Overview

The IPC Handler Registry (`ipc/index.js`) provides a centralized way to register and manage all IPC handlers in the JARVIS application. It follows Electron IPC best practices and supports two-phase initialization to prevent "No handler registered" errors.

## Architecture

### Two-Phase Initialization

**Phase 1: Early Registration**
- Registers all IPC handlers before services are initialized
- Handlers are registered with `null` services/windows
- Prevents renderer from getting "No handler registered" errors
- Called early in application lifecycle (before window loads)

**Phase 2: Service Injection**
- Injects actual service instances and window references
- Called after services are initialized
- Can be called all at once or individually as services become ready

## Basic Usage

### Phase 1: Register All Handlers Early

```javascript
// In main.js (early in app lifecycle)
import { registerAllHandlersPhase1 } from './ipc/index.js';

async function setupBasicIPCHandlers() {
  const results = await registerAllHandlersPhase1({ strict: false });
  
  console.log(`Registered: ${results.success.length} handlers`);
  console.log(`Failed: ${results.failed.length} handlers`);
}
```

### Phase 2: Inject Services

#### Option 1: Inject All Services at Once

```javascript
// After all services are initialized
import { injectServicesPhase2 } from './ipc/index.js';

const services = {
  cartesia: cartesiaClient,
  ollama: ollamaService,
  voiceBridge: voiceBridgeService,
  porcupine: porcupineService,
  vision: visionService,
  systemControl: systemControlService,
  blender: blenderService,
  dockerDesktop: dockerDesktopService,
  googleHome: googleHomeService
};

await injectServicesPhase2(services, mainWindow, { strict: false });
```

#### Option 2: Inject Services Individually

```javascript
// As each service becomes ready
import { injectService } from './ipc/index.js';

// When Cartesia is ready
await injectService('cartesia', cartesiaClient, mainWindow);

// When Ollama is ready
await injectService('ollama', ollamaService, mainWindow);

// When Voice Bridge is ready
await injectService('voiceBridge', voiceBridgeService, mainWindow);
```

## Handler Registry Configuration

Each handler in the registry has the following structure:

```javascript
{
  import: () => import('./handler-file.js'),
  setupFn: 'setupFunctionName',
  requiresService: true,  // Does it need a service instance?
  requiresWindow: true    // Does it need a window reference?
}
```

### Current Handlers

| Handler | Service Required | Window Required | Notes |
|---------|-----------------|-----------------|-------|
| `cartesia` | ✅ | ✅ | Cartesia TTS/STT service |
| `ollama` | ✅ | ✅ | Ollama LLM service |
| `voiceBridge` | ✅ | ✅ | Voice bridge service |
| `porcupine` | ✅ | ✅ | Wake word detection |
| `vad` | ❌ | ✅ | Voice activity detection |
| `vision` | ✅ | ✅ | Computer vision |
| `system` | ❌ | ✅ | System operations |
| `systemControl` | ✅ | ✅ | System control commands |
| `blender` | ✅ | ✅ | Blender integration |
| `dockerDesktop` | ✅ | ✅ | Docker Desktop |
| `googleHome` | ✅ | ✅ | Google Home |
| `mcp` | ❌ | ✅ | Model Context Protocol |
| `supabase` | ❌ | ❌ | Supabase/Memory (auto-initialized) |
| `config` | ❌ | ❌ | Configuration (no injection needed) |
| `settings` | ❌ | ❌ | Settings (no injection needed) |

## Validation

### Check Registration Status

```javascript
import { getRegistrationStatus, validateRegistration } from './ipc/index.js';

// Get current status
const status = getRegistrationStatus();
console.log('Phase 1 complete:', status.phase1Complete);
console.log('Phase 2 complete:', status.phase2Complete);

// Validate registration
const validation = validateRegistration(false);
if (!validation.valid) {
  console.warn('Validation issues:', validation.issues);
}
```

### Strict Mode

Enable strict mode to throw errors on registration failures:

```javascript
// Phase 1 with strict mode
await registerAllHandlersPhase1({ strict: true }); // Throws on failure

// Phase 2 with strict mode
await injectServicesPhase2(services, window, { strict: true }); // Throws on failure

// Validation with strict mode
validateRegistration(true); // Throws on validation failure
```

## Integration with Existing Code

### Updating main.js

**Before (Manual Registration):**
```javascript
// Manual imports and registration
const { setupCartesiaIPC } = await import('../ipc/cartesia-ipc-handlers.js');
setupCartesiaIPC(ipcMain, { service: null, window: null });

const { setupOllamaIPC } = await import('../ipc/ollama-ipc-handlers.js');
setupOllamaIPC(ipcMain, { service: null, window: null });
// ... repeat for each handler
```

**After (Central Registry):**
```javascript
// Single call registers all handlers
import { registerAllHandlersPhase1 } from '../ipc/index.js';
await registerAllHandlersPhase1();
```

### Service Initialization

When services are initialized, inject them:

```javascript
// After initializing services
import { injectServicesPhase2 } from '../ipc/index.js';

const services = {
  cartesia: cartesiaClient,
  ollama: ollamaService,
  // ... other services
};

await injectServicesPhase2(services, mainWindow);
```

## Adding New Handlers

### Step 1: Create Handler File

Create `ipc/my-service-ipc-handlers.js`:

```javascript
import { ipcMain } from 'electron';
import { wrapIPCHandler } from './ipc-utils.js';

let myService = null;
let mainWindow = null;
let handlersRegistered = false;

export function setupMyServiceIPC(ipcMain, { service, window }) {
  // Phase 2: Inject service and window
  if (service !== null && window !== null) {
    myService = service;
    mainWindow = window;
    return;
  }

  // Phase 1: Register handlers early
  if (handlersRegistered) {
    return;
  }

  handlersRegistered = true;

  ipcMain.handle('my-service:action', wrapIPCHandler(async (event, data) => {
    if (!myService) {
      return { error: 'Service not initialized' };
    }
    return await myService.doAction(data);
  }));
}
```

### Step 2: Add to Registry

Add entry to `ipc/index.js`:

```javascript
const handlerRegistry = {
  // ... existing handlers
  myService: {
    import: () => import('./my-service-ipc-handlers.js'),
    setupFn: 'setupMyServiceIPC',
    requiresService: true,
    requiresWindow: true
  }
};
```

That's it! The handler will be automatically registered in Phase 1.

## Error Handling

The registry provides detailed error information:

```javascript
const results = await registerAllHandlersPhase1();

// Check for failures
if (results.failed.length > 0) {
  results.failed.forEach(({ name, error }) => {
    console.error(`${name}: ${error}`);
  });
}

// Check for skipped (already registered)
if (results.skipped.length > 0) {
  console.log('Skipped (already registered):', results.skipped);
}
```

## Best Practices

1. **Always call Phase 1 early**: Before window loads, before services initialize
2. **Call Phase 2 after services are ready**: Either all at once or individually
3. **Use validation**: Check registration status during development
4. **Handle errors gracefully**: Don't use strict mode in production unless critical
5. **Follow naming conventions**: Use `setupXIPC` for handler functions
6. **Use standard signature**: `(ipcMain, { service, window })` for consistency

## Troubleshooting

### "Handler not found in registry"

- Check that handler name matches registry key exactly
- Verify handler file exists and exports setup function
- Check that setup function name matches `setupFn` in registry

### "Phase 1 not completed"

- Ensure `registerAllHandlersPhase1()` is called before Phase 2
- Check for errors in Phase 1 registration
- Verify handler file can be imported

### "Service not initialized"

- Ensure service is created before Phase 2 injection
- Check service name matches registry key
- Verify service is not null/undefined

## Migration Checklist

- [x] Create central registry (`ipc/index.js`)
- [x] Update `main.js` to use registry for Phase 1
- [x] Update service initialization to use registry for Phase 2
- [x] Remove manual handler imports
- [x] Remove duplicate handler files
- [x] Test all handlers work correctly
- [x] Validate registration status
- [x] Update documentation

## Related Documentation

- [IPC Documentation](../SOURCE%20CODE/ipc-docs.md) - Electron IPC patterns and best practices
- [IPC Handlers Analysis](./IPC_HANDLERS_ANALYSIS.md) - Analysis of current implementation
- [Electron IPC Tutorial](https://www.electronjs.org/docs/latest/tutorial/ipc) - Official Electron docs

