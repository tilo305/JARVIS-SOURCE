# Front-End / Back-End Integration Verifier

Comprehensive tool to verify all IPC channels and API bridges are working between the front-end and back-end.

## Purpose

This verifier ensures that:
- All preload APIs are properly exposed to the renderer process
- All IPC handlers are registered in the main process
- All services are properly injected after initialization
- End-to-end communication works correctly

## Usage

### Automatic Execution

The verifier runs automatically when the app loads. Results are stored in `window.integrationTestResults`.

### Manual Execution

```javascript
// In browser console
const verifier = new IntegrationVerifier();
const results = await verifier.runAllTests();
console.log(results);
```

## Tests Performed

### Test 1: Preload APIs
Verifies all required APIs are exposed:
- systemAPI
- windowAPI
- wakeWordAPI
- voiceAPI
- vadAPI
- memoryAPI
- googleHomeAPI
- visionAPI
- screenAPI
- systemControlAPI
- mcpAPI
- configAPI
- blenderAPI
- dockerAPI
- ollamaAPI
- cartesiaAPI

### Test 2: IPC Handlers
Tests that all IPC channels have registered handlers:
- System handlers (system:info, performance:metrics)
- Window handlers (window:isMaximized)
- Voice Bridge handlers (voice-bridge:*)
- Cartesia handlers (cartesia:*)
- Ollama handlers (ollama:*)
- Memory handlers (memory:*)
- Google Home handlers (google-home:*)
- Vision handlers (vision:*)
- System Control handlers (system-control:*)
- MCP handlers (mcp:*)
- Config handlers (config:*)
- Blender handlers (blender:*)
- Docker handlers (docker-desktop:*)
- Porcupine handlers (porcupine:*)
- VAD handlers (vad:*)

### Test 3: Service Injection
Verifies that services are properly injected after initialization.

### Test 4: End-to-End Communication
Tests actual IPC communication to ensure the full bridge works.

## Results

The verifier generates a comprehensive report with:
- Total test count
- Passed tests
- Failed tests
- Warnings
- Success rate percentage

## Integration

Add to `public/index.html`:

```html
<script src="debug/FRONTEND-BACKEND-INTEGRATION-VERIFIER/integration-verifier.js"></script>
```

## Notes

- Some tests may show warnings if services aren't initialized yet (this is normal)
- Failed tests indicate missing handlers or broken bridges
- All tests should pass for full integration

