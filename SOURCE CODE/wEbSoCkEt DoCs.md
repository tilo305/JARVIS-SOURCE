# JARVIS Desktop Voice AI - WebSocket Documentation
## Comprehensive WebSocket Guide for Desktop Applications

## 🚨 CRITICAL: MANDATORY RESEARCH PROTOCOL (MUST READ FIRST)

### BEFORE USING THIS DOCUMENTATION, YOU MUST:

#### 1. COMPREHENSIVE RESEARCH ON MDN WEBSOCKET API (MANDATORY FIRST STEP)
- **ALWAYS** start by doing comprehensive research on: **https://developer.mozilla.org/en-US/docs/Web/API/WebSocket**
- This is the **official WebSocket API documentation** from MDN (Mozilla Developer Network)
- Covers WebSocket browser API, events, protocols, and browser implementation
- Essential for understanding WebSocket fundamentals before diving into this project-specific guide
- **THIS MUST BE DONE FIRST** before using any content from this document

#### 2. COMPREHENSIVE RESEARCH ON WS LIBRARY (MANDATORY SECOND STEP)
- **ALWAYS** research Node.js ws library documentation
- Covers **ws npm package** for Node.js WebSocket server implementation
- Essential for understanding server-side WebSocket implementation
- **THIS MUST BE DONE SECOND** for Node.js/backend WebSocket usage

#### 3. THEN RESEARCH THIS DOCUMENT
- After researching WebSocket API and ws library, read this document thoroughly
- This document is **WebSocket project-specific** for the JARVIS desktop application
- Covers project-specific patterns, configurations, and implementations
- All documents are complementary and should be used together

#### 4. RESEARCH HIERARCHY
```
1. https://developer.mozilla.org/en-US/docs/Web/API/WebSocket (FIRST - Browser WebSocket API)
   ↓
2. ws npm library documentation (Second - Node.js WebSocket server)
   ↓
3. This document (Project-specific WebSocket implementation)
   ↓
4. Related service docs (Electron, real-time communication, etc.)
```

#### 5. WHY THIS ORDER MATTERS
- **MDN WebSocket API** teaches WebSocket browser fundamentals (client-side implementation)
- **ws library docs** teaches Node.js WebSocket server fundamentals (server-side implementation)
- **This document** teaches project-specific implementation and best practices
- Understanding both browser and server WebSocket fundamentals first makes project implementation much easier to grasp
- Prevents confusion between general WebSocket concepts and project-specific patterns

### ⚠️ CRITICAL WARNINGS
- **DO NOT** skip researching MDN WebSocket API - it's essential foundational knowledge
- **DO NOT** confuse browser WebSocket API with Node.js ws library
- **DO NOT** mix WebSocket (protocol) with Socket.IO or other real-time libraries
- **ALWAYS** verify which WebSocket implementation you're working with (browser API vs ws library)
- **CHECK** the project structure to confirm WebSocket usage context (client vs server)

---

**Last Updated:** November 20, 2025  
**Project:** JARVIS Desktop Voice AI  
**Technologies:** Electron, Node.js, Express, ws library, Browser WebSocket API, Desktop Integration
**Type:** Desktop Application (NO web components)

---

## Table of Contents

1. [Desktop WebSocket Overview](#desktop-websocket-overview)
2. [JARVIS Desktop Architecture](#jarvis-desktop-architecture)
3. [Desktop Implementation Details](#desktop-implementation-details)
4. [Desktop Connection Management](#desktop-connection-management)
5. [Desktop Message Protocol](#desktop-message-protocol)
6. [Desktop WebSocket Integration](#desktop-websocket-integration)
7. [Desktop Extensions & Middleware](#desktop-extensions-middleware)
8. [Desktop Troubleshooting Guide](#desktop-troubleshooting-guide)
9. [Desktop Testing & Debugging](#desktop-testing-debugging)
10. [Desktop Performance Optimization](#desktop-performance-optimization)
11. [Desktop Security Best Practices](#desktop-security-best-practices)
12. [Desktop Common Issues & Solutions](#desktop-common-issues-solutions)
13. [Desktop Code Examples](#desktop-code-examples)
14. [Desktop Advanced Topics](#desktop-advanced-topics)

---

## 1. Desktop WebSocket Overview

### What is WebSocket for JARVIS Desktop?

WebSocket is a communication protocol providing full-duplex communication channels over a single TCP connection. For JARVIS Desktop Voice AI, WebSocket enables real-time bidirectional data flow between the desktop application and backend services.

**Desktop Key Features:**
- **Full-Duplex:** Both desktop client and server can send/receive simultaneously
- **Persistent Connection:** Single long-lived connection vs. multiple HTTP requests
- **Low Latency:** ~2ms round-trip time vs. ~50ms for HTTP
- **Low Overhead:** Minimal framing overhead after handshake
- **Real-Time:** Perfect for live audio streaming, desktop communication, voice processing
- **Desktop Integration:** Native Electron WebSocket support
- **Backend Communication:** Real-time communication with JARVIS backend services

### Desktop WebSocket States

```javascript
WebSocket.CONNECTING = 0  // Desktop connection not yet open
WebSocket.OPEN       = 1  // Desktop connection open and ready
WebSocket.CLOSING    = 2  // Desktop connection in closing handshake
WebSocket.CLOSED     = 3  // Desktop connection closed or couldn't open
```

### WebSocket Events

- **onopen:** Connection established
- **onmessage:** Data received
- **onerror:** Error occurred
- **onclose:** Connection closed

---

## 2. JARVIS-MEGA Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     JARVIS-MEGA WebSocket Architecture           │
└─────────────────────────────────────────────────────────────────┘

Frontend (Next.js/React)
  │
  ├─ useWebSocket Hook (src/hooks/useWebSocket.ts)
  │   ├─ Auto-reconnection
  │   ├─ Message handling
  │   └─ State management
  │
  ├─ AudioWorklet Bridge (src/lib/audio-worklet/AudioWorkletBridge.ts)
  │   ├─ Real-time audio streaming
  │   └─ Service discovery
  │
  ├─ Cartesia Clients
  │   ├─ STT Client (wss://api.cartesia.ai/stt/websocket)
  │   └─ TTS Client (wss://api.cartesia.ai/tts/websocket)
  │
  └─ Service Discovery (src/hooks/useServiceDiscovery.ts)
      └─ Multi-service connection management

                         ↓ WebSocket (ws://localhost:3002/ws)

Backend (Node.js/Express)
  │
  ├─ Main Server (backend/server.js)
  │   ├─ WebSocketServer (ws library)
  │   ├─ Client tracking & rooms
  │   ├─ Heartbeat monitoring
  │   └─ Message routing
  │
  ├─ AudioWorklet Handler (backend/audio-worklet-handler.js)
  │   ├─ Audio data processing
  │   ├─ STT integration
  │   └─ Buffer management
  │
  ├─ Service Discovery (backend/services/ComprehensiveServiceDiscovery.js)
  │   ├─ Ollama integration
  │   ├─ Supabase integration
  │   └─ Status broadcasting
  │
  └─ WebSocket Server Class (src/websocket/WebSocketServer.js)
      ├─ Client authentication
      ├─ Room management
      └─ System monitoring

                         ↓ Integrations

External Services
  ├─ Ollama (http://localhost:11434) - LLM Processing
  ├─ Cartesia (wss://api.cartesia.ai) - STT/TTS
  └─ Supabase (wss://...) - Real-time database sync
```

### Connection Flow

```
1. Client Connects → ws://localhost:3002/ws
2. Server Accepts → Assigns clientId
3. Authentication (Optional) → Token validation
4. Welcome Message → Connection confirmation
5. Service Registration → Subscribe to updates
6. Heartbeat Start → Ping/pong every 30s
7. Message Exchange → Bidirectional communication
8. Graceful Disconnect → Cleanup & unsubscribe
```

---

## 3. Implementation Details

### Backend WebSocket Server

**Location:** `backend/server.js`

```javascript
import { WebSocketServer } from 'ws';
import { createServer } from 'http';

const server = createServer(app);
const wss = new WebSocketServer({ 
  server, 
  path: '/ws',
  clientTracking: true 
});

// Connection handling
wss.on('connection', (ws, req) => {
  console.log('[WS] Client connected:', wss.clients.size);
  
  // Subscribe to service registry updates
  serviceRegistry.subscribe(ws);
  
  // Send welcome message
  ws.send(JSON.stringify({
    type: 'System',
    message: 'Connected to JARVIS data stream',
    timestamp: Date.now()
  }));
  
  // Message handler
  ws.on('message', async (message) => {
    const data = JSON.parse(message.toString());
    await handleMessage(ws, data);
  });
  
  // Error handler
  ws.on('error', (error) => {
    console.error('[WS] Error:', error);
  });
  
  // Close handler
  ws.on('close', () => {
    serviceRegistry.unsubscribe(ws);
    console.log('[WS] Client disconnected:', wss.clients.size);
  });
});
```

### Frontend WebSocket Hook

**Location:** `src/hooks/useWebSocket.ts`

```typescript
export function useWebSocket(options: UseWebSocketOptions = {}) {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    const ws = new WebSocket(WS_URL + '/ws');

    ws.onopen = () => {
      setIsConnected(true);
      onConnect?.();
    };

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      setLastMessage(message);
      onMessage?.(message);
    };

    ws.onclose = () => {
      setIsConnected(false);
      onDisconnect?.();
      
      // Auto-reconnect
      if (shouldReconnectRef.current) {
        reconnectTimeoutRef.current = setTimeout(connect, reconnectInterval);
      }
    };

    wsRef.current = ws;
  }, []);

  const sendMessage = useCallback((type: string, data: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type, data, timestamp: new Date().toISOString() }));
      return true;
    }
    return false;
  }, []);

  return { isConnected, lastMessage, connect, disconnect, sendMessage };
}
```

---

## 4. Connection Management

### Heartbeat / Keep-Alive

**Purpose:** Detect dead connections and prevent timeouts

**Backend Implementation:**

```javascript
// Start heartbeat monitoring
function startHeartbeat() {
  const interval = setInterval(() => {
    wss.clients.forEach((ws) => {
      if (ws.isAlive === false) {
        console.log('Terminating dead connection');
        return ws.terminate();
      }
      
      ws.isAlive = false;
      ws.ping();
    });
  }, 30000); // 30 seconds
  
  wss.on('close', () => clearInterval(interval));
}

// Client pong handler
ws.on('pong', () => {
  ws.isAlive = true;
  const client = clients.get(clientId);
  if (client) {
    client.lastPing = Date.now();
  }
});
```

**Frontend Implementation:**

```typescript
useEffect(() => {
  const pingInterval = setInterval(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'ping' }));
    }
  }, 25000); // 25 seconds (before server timeout)
  
  return () => clearInterval(pingInterval);
}, []);
```

### Auto-Reconnection Strategy

```typescript
const MAX_RECONNECT_ATTEMPTS = 10;
const BASE_RECONNECT_DELAY = 1000;

const reconnect = (attemptNumber: number) => {
  if (attemptNumber > MAX_RECONNECT_ATTEMPTS) {
    console.error('[WS] Max reconnection attempts reached');
    return;
  }
  
  // Exponential backoff: 1s, 2s, 4s, 8s, 16s, 32s (capped at 32s)
  const delay = Math.min(BASE_RECONNECT_DELAY * Math.pow(2, attemptNumber), 32000);
  
  console.log(`[WS] Reconnecting in ${delay}ms (attempt ${attemptNumber})`);
  
  setTimeout(() => {
    connect();
  }, delay);
};
```

### Connection State Management

```typescript
enum ConnectionState {
  DISCONNECTED = 'disconnected',
  CONNECTING = 'connecting',
  CONNECTED = 'connected',
  RECONNECTING = 'reconnecting',
  ERROR = 'error'
}

const [connectionState, setConnectionState] = useState<ConnectionState>(
  ConnectionState.DISCONNECTED
);

// Usage
useEffect(() => {
  switch (connectionState) {
    case ConnectionState.CONNECTED:
      console.log('✅ WebSocket connected');
      break;
    case ConnectionState.RECONNECTING:
      console.log('🔄 Reconnecting...');
      break;
    case ConnectionState.ERROR:
      console.error('❌ Connection error');
      break;
  }
}, [connectionState]);
```

---

## 5. Message Protocol

### Standard Message Format

```typescript
interface WebSocketMessage {
  type: string;           // Message type identifier
  data?: any;            // Payload data
  timestamp?: string;    // ISO timestamp
  id?: string;           // Unique message ID
  status?: 'success' | 'error' | 'warning' | 'info';
}
```

### Message Types in JARVIS-MEGA

#### System Messages

```javascript
// Connection established
{
  type: 'connection',
  payload: {
    clientId: 'client_123',
    message: 'Connected to JARVIS WebSocket server',
    timestamp: '2025-10-19T12:00:00.000Z'
  }
}

// System metrics
{
  type: 'System',
  message: 'CPU: 45.2% | Memory: 67.8% | Uptime: 3600s',
  status: 'info',
  metrics: {
    cpu: 45.2,
    memory: 67.8,
    uptime: 3600,
    platform: 'win32',
    arch: 'x64',
    connections: 5
  }
}
```

#### Audio Messages

```javascript
// Audio chunk (raw PCM binary data)
{
  type: 'audio_chunk',
  audioData: audioBuffer, // Raw PCM Float32Array or Buffer
  sampleRate: 48000,
  timestamp: 1697712000000
}

// Start/Stop capture
{
  type: 'start_capture', // or 'stop_capture'
  timestamp: 1697712000000
}

// Transcription result
{
  type: 'transcription',
  text: 'Hello JARVIS',
  isFinal: true,
  confidence: 0.95,
  timestamp: 1697712000000
}
```

#### Service Messages

```javascript
// Service status update
{
  type: 'service_status',
  service: 'ollama',
  status: 'connected',
  url: 'http://localhost:11434',
  details: {
    models: ['llama3.1:8b'],
    version: '0.1.0'
  }
}
```

#### Supabase Messages

```javascript
// Save message to database
{
  type: 'save_message',
  sessionId: 'session_uuid',
  role: 'user',
  content: 'Hello',
  metadata: {}
}

// Get messages
{
  type: 'get_messages',
  sessionId: 'session_uuid',
  limit: 50
}
```

### Broadcasting Patterns

```javascript
// Broadcast to all clients
function broadcastToAll(data) {
  const message = JSON.stringify(data);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

// Broadcast to room
function broadcastToRoom(roomId, data, excludeClient = null) {
  const room = rooms.get(roomId);
  if (room) {
    room.forEach(clientId => {
      if (clientId !== excludeClient) {
        sendToClient(clientId, data);
      }
    });
  }
}

// Send to specific client
function sendToClient(clientId, data) {
  const client = clients.get(clientId);
  if (client && client.ws.readyState === WebSocket.OPEN) {
    client.ws.send(JSON.stringify(data));
  }
}
```

---

## 6. Python WebSocket Integration

### Python WebSocket Library Overview

The official Python `websockets` library provides three implementation paradigms:

#### 1. Asyncio Implementation (Recommended)
Built upon Python's built-in `asyncio`, offering coroutine-based API ideal for high-concurrency servers.

```python
import asyncio
from websockets.asyncio.server import serve

async def echo(websocket):
    async for message in websocket:
        await websocket.send(message)

async def main():
    async with serve(echo, "localhost", 8765) as server:
        await server.serve_forever()

if __name__ == "__main__":
    asyncio.run(main())
```

#### 2. Threading Implementation
Alternative for clients or servers with few connections, especially for those unfamiliar with asyncio.

```python
from websockets.sync.server import serve

def echo(websocket):
    for message in websocket:
        websocket.send(message)

def main():
    with serve(echo, "localhost", 8765) as server:
        server.serve_forever()

if __name__ == "__main__":
    main()
```

#### 3. Sans-I/O Implementation
Designed for integration into third-party libraries and application servers.

### Python Client Examples

**Asyncio Client:**
```python
import asyncio
from websockets.asyncio.client import connect

async def hello():
    async with connect("ws://localhost:8765") as websocket:
        await websocket.send("Hello world!")
        message = await websocket.recv()
        print(message)

if __name__ == "__main__":
    asyncio.run(hello())
```

**Threading Client:**
```python
from websockets.sync.client import connect

def hello():
    with connect("ws://localhost:8765") as websocket:
        websocket.send("Hello world!")
        message = websocket.recv()
        print(message)

if __name__ == "__main__":
    hello()
```

### Installation

```bash
pip install websockets
```

**Requirements:**
- Python 3.9 or newer
- Wheels available for all platforms

### Integration with JARVIS-MEGA

For Python-based microservices or AI processing components:

```python
import asyncio
import json
from websockets.asyncio.client import connect

class JARVISPythonClient:
    def __init__(self, ws_url="ws://localhost:3002/ws"):
        self.ws_url = ws_url
        self.websocket = None
        
    async def connect(self):
        self.websocket = await connect(self.ws_url)
        
    async def send_ai_result(self, result):
        message = {
            "type": "ai_processing_result",
            "data": result,
            "timestamp": asyncio.get_event_loop().time()
        }
        await self.websocket.send(json.dumps(message))
        
    async def listen_for_requests(self):
        async for message in self.websocket:
            data = json.loads(message)
            if data.get("type") == "ai_processing_request":
                result = await self.process_ai_request(data["data"])
                await self.send_ai_result(result)
```

---

## 7. Extensions & Middleware

### WebSocket Extensions

The official Python websockets library supports various extensions:

#### 1. Per-Message Deflate Compression
```python
import websockets

# Server with compression
async with serve(
    handler, 
    "localhost", 8765,
    extensions=[
        websockets.extensions.permessage_deflate.ServerPerMessageDeflateFactory()
    ]
) as server:
    await server.serve_forever()

# Client with compression
async with connect(
    "ws://localhost:8765",
    extensions=[
        websockets.extensions.permessage_deflate.ClientPerMessageDeflateFactory()
    ]
) as websocket:
    await websocket.send("Compressed message")
```

#### 2. Custom Extensions
```python
from websockets.extensions import Extension

class CustomExtension(Extension):
    def __init__(self):
        self.name = "custom-extension"
        
    def decode(self, frame, *, max_size=None):
        # Custom decoding logic
        return frame
        
    def encode(self, frame):
        # Custom encoding logic
        return frame

# Usage
async with serve(
    handler, 
    "localhost", 8765,
    extensions=[CustomExtension()]
) as server:
    await server.serve_forever()
```

### Middleware Patterns

#### 1. Authentication Middleware
```python
async def auth_middleware(websocket, path):
    # Extract token from query parameters
    token = websocket.request_headers.get('Authorization')
    if not validate_token(token):
        await websocket.close(code=1008, reason="Authentication failed")
        return False
    return True

# Apply middleware
async with serve(
    handler, 
    "localhost", 8765,
    process_request=auth_middleware
) as server:
    await server.serve_forever()
```

#### 2. Rate Limiting Middleware
```python
from collections import defaultdict
import time

class RateLimiter:
    def __init__(self, max_requests=100, window=60):
        self.max_requests = max_requests
        self.window = window
        self.requests = defaultdict(list)
        
    async def check_limit(self, client_id):
        now = time.time()
        # Clean old requests
        self.requests[client_id] = [
            req_time for req_time in self.requests[client_id]
            if now - req_time < self.window
        ]
        
        if len(self.requests[client_id]) >= self.max_requests:
            return False
            
        self.requests[client_id].append(now)
        return True

rate_limiter = RateLimiter()

async def rate_limit_middleware(websocket, path):
    client_id = websocket.remote_address[0]
    if not await rate_limiter.check_limit(client_id):
        await websocket.close(code=1008, reason="Rate limit exceeded")
        return False
    return True
```

#### 3. Logging Middleware
```python
import logging

logger = logging.getLogger(__name__)

async def logging_middleware(websocket, path):
    logger.info(f"Client connected from {websocket.remote_address}")
    
    async def handle_message(message):
        logger.debug(f"Received: {message}")
        return message
        
    websocket.message_handler = handle_message
    return True
```

### JARVIS-MEGA Middleware Integration

```python
# backend/middleware/websocket_middleware.py
class JARVISWebSocketMiddleware:
    def __init__(self):
        self.rate_limiter = RateLimiter(max_requests=1000, window=60)
        self.auth_service = AuthService()
        
    async def authenticate(self, websocket, path):
        # Extract JWT token from headers
        auth_header = websocket.request_headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            await websocket.close(code=1008, reason="Missing authentication")
            return False
            
        token = auth_header[7:]  # Remove 'Bearer ' prefix
        user = await self.auth_service.validate_token(token)
        
        if not user:
            await websocket.close(code=1008, reason="Invalid token")
            return False
            
        websocket.user = user
        return True
        
    async def rate_limit(self, websocket, path):
        client_id = websocket.remote_address[0]
        if not await self.rate_limiter.check_limit(client_id):
            await websocket.close(code=1008, reason="Rate limit exceeded")
            return False
        return True
        
    async def apply_middleware(self, websocket, path):
        # Apply all middleware in sequence
        if not await self.authenticate(websocket, path):
            return False
        if not await self.rate_limit(websocket, path):
            return False
        return True
```

---

## 8. Troubleshooting Guide

### Common Connection Issues

#### Issue 1: "WebSocket connection failed"

**Symptoms:**
```
Failed to construct 'WebSocket': The URL 'ws://localhost:3002/ws' is invalid.
```

**Causes:**
- Backend server not running
- Incorrect WebSocket URL
- Port mismatch
- Firewall blocking

**Solutions:**

1. **Check if backend is running:**
```bash
# Check server logs
npm run server

# Test health endpoint
curl http://localhost:3002/api/health
```

2. **Verify environment variables:**
```bash
# .env.local
NEXT_PUBLIC_WS_URL=ws://localhost:3002
PORT=3002
```

3. **Check firewall settings:**
```powershell
# Windows: Allow port
netsh advfirewall firewall add rule name="WebSocket 3002" dir=in action=allow protocol=TCP localport=3002
```

#### Issue 2: "Connection closes immediately"

**Symptoms:**
- Connection established but closes within seconds
- `onclose` event fires immediately

**Causes:**
- Authentication failure
- Server error in connection handler
- Resource limits exceeded

**Solutions:**

1. **Check server logs:**
```javascript
ws.on('error', (error) => {
  console.error('[WS] Error:', error);
});

ws.on('close', (code, reason) => {
  console.log('[WS] Close:', code, reason.toString());
});
```

2. **Verify authentication:**
```typescript
// Add authentication token
const ws = new WebSocket(`${WS_URL}/ws?token=${authToken}`);
```

3. **Check resource limits:**
```javascript
// Increase limits
const wss = new WebSocketServer({ 
  server, 
  maxPayload: 10 * 1024 * 1024, // 10MB
  perMessageDeflate: false 
});
```

#### Issue 3: "Cannot read property 'send' of null"

**Symptoms:**
```
TypeError: Cannot read property 'send' of null
```

**Causes:**
- Trying to send before connection established
- Connection lost but reference not cleared

**Solutions:**

```typescript
// Always check connection state
const sendMessage = (data) => {
  if (!wsRef.current) {
    console.warn('[WS] WebSocket not initialized');
    return false;
  }
  
  if (wsRef.current.readyState !== WebSocket.OPEN) {
    console.warn('[WS] WebSocket not open:', wsRef.current.readyState);
    return false;
  }
  
  try {
    wsRef.current.send(JSON.stringify(data));
    return true;
  } catch (error) {
    console.error('[WS] Send error:', error);
    return false;
  }
};
```

#### Issue 4: "ECONNREFUSED" Error

**Symptoms:**
```
Error: connect ECONNREFUSED 127.0.0.1:3002
```

**Causes:**
- Backend server not started
- Wrong port
- Server crashed

**Solutions:**

1. **Start backend server:**
```bash
npm run server
# or
node backend/server.js
```

2. **Check server status:**
```javascript
// Add startup verification
server.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`✅ WebSocket: ws://localhost:${PORT}/ws`);
});
```

3. **Implement fallback:**
```typescript
const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3002';

const connectWithFallback = async () => {
  const urls = [
    'ws://localhost:3002',
    'ws://127.0.0.1:3002',
    'ws://0.0.0.0:3002'
  ];
  
  for (const url of urls) {
    try {
      await connectToWebSocket(url);
      return;
    } catch (error) {
      console.warn(`Failed to connect to ${url}:`, error);
    }
  }
  
  throw new Error('All WebSocket connection attempts failed');
};
```

### Network Debugging

#### Enable Verbose Logging

**Backend:**
```javascript
// Log all WebSocket events
wss.on('connection', (ws, req) => {
  console.log('[WS] Connection:', {
    ip: req.socket.remoteAddress,
    headers: req.headers,
    timestamp: new Date().toISOString()
  });
  
  ws.on('message', (data) => {
    console.log('[WS] →', data.toString().substring(0, 100));
  });
  
  ws.on('send', (data) => {
    console.log('[WS] ←', data.substring(0, 100));
  });
});
```

**Frontend:**
```typescript
const useWebSocket = (options) => {
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.group('[WS] Debug Info');
      console.log('URL:', WS_URL);
      console.log('ReadyState:', wsRef.current?.readyState);
      console.log('BufferedAmount:', wsRef.current?.bufferedAmount);
      console.log('Protocol:', wsRef.current?.protocol);
      console.log('Extensions:', wsRef.current?.extensions);
      console.groupEnd();
    }
  }, []);
};
```

#### Chrome DevTools

1. **Open Network Tab**
2. **Filter by "WS"**
3. **Click WebSocket connection**
4. **View Messages tab** → See all sent/received messages
5. **Monitor timing** → Connection duration, latency

#### Network Inspector Integration

**Location:** `src/lib/utils/network-inspector.ts`

```typescript
import { networkInspector } from '@/lib/utils/network-inspector';

// Track WebSocket connection
const connectionId = networkInspector.trackConnection('ws://localhost:3002/ws');

// Update status
networkInspector.updateConnectionStatus(connectionId, 'connected');

// Log data transfer
networkInspector.logDataTransfer(connectionId, {
  type: 'sent',
  size: data.length,
  timestamp: Date.now()
});
```

---

## 7. Testing & Debugging

### Unit Testing WebSocket

**Test File:** `tests/websocket.test.js`

```javascript
import { WebSocketServer } from 'ws';
import WebSocket from 'ws';

describe('WebSocket Server', () => {
  let wss;
  let server;
  
  beforeAll((done) => {
    const express = require('express');
    const app = express();
    server = app.listen(0, () => {
      const port = server.address().port;
      wss = new WebSocketServer({ server, path: '/ws' });
      done();
    });
  });
  
  afterAll(() => {
    wss.close();
    server.close();
  });
  
  test('should accept connections', (done) => {
    const port = server.address().port;
    const ws = new WebSocket(`ws://localhost:${port}/ws`);
    
    ws.on('open', () => {
      expect(ws.readyState).toBe(WebSocket.OPEN);
      ws.close();
      done();
    });
  });
  
  test('should receive welcome message', (done) => {
    const port = server.address().port;
    const ws = new WebSocket(`ws://localhost:${port}/ws`);
    
    ws.on('message', (data) => {
      const message = JSON.parse(data);
      expect(message.type).toBe('connection');
      ws.close();
      done();
    });
  });
  
  test('should echo messages', (done) => {
    const port = server.address().port;
    const ws = new WebSocket(`ws://localhost:${port}/ws`);
    
    ws.on('open', () => {
      ws.send(JSON.stringify({ type: 'test', data: 'hello' }));
    });
    
    ws.on('message', (data) => {
      const message = JSON.parse(data);
      if (message.type === 'test') {
        expect(message.echo).toBe(true);
        ws.close();
        done();
      }
    });
  });
});
```

### Integration Testing

```typescript
// Test frontend-backend integration
describe('WebSocket Integration', () => {
  test('should connect and receive system metrics', async () => {
    const { result } = renderHook(() => useWebSocket({
      autoConnect: true
    }));
    
    // Wait for connection
    await waitFor(() => expect(result.current.isConnected).toBe(true));
    
    // Wait for system metrics message
    await waitFor(() => {
      const message = result.current.lastMessage;
      return message?.type === 'System' && message?.metrics;
    });
    
    expect(result.current.lastMessage.metrics).toHaveProperty('cpu');
    expect(result.current.lastMessage.metrics).toHaveProperty('memory');
  });
});
```

### Load Testing

```javascript
// Load test script
import WebSocket from 'ws';

async function loadTest(connections = 100, duration = 60000) {
  const clients = [];
  const startTime = Date.now();
  
  console.log(`Starting load test: ${connections} connections for ${duration}ms`);
  
  // Create connections
  for (let i = 0; i < connections; i++) {
    const ws = new WebSocket('ws://localhost:3002/ws');
    
    ws.on('open', () => {
      console.log(`Client ${i} connected`);
      
      // Send ping every 5 seconds
      const interval = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'ping', clientId: i }));
        }
      }, 5000);
      
      ws.interval = interval;
    });
    
    ws.on('message', (data) => {
      // Handle response
    });
    
    ws.on('error', (error) => {
      console.error(`Client ${i} error:`, error);
    });
    
    clients.push(ws);
    
    // Stagger connections
    await new Promise(resolve => setTimeout(resolve, 10));
  }
  
  // Run for duration
  await new Promise(resolve => setTimeout(resolve, duration));
  
  // Cleanup
  clients.forEach(ws => {
    if (ws.interval) clearInterval(ws.interval);
    ws.close();
  });
  
  console.log('Load test completed');
}

// Run test
loadTest(100, 60000).catch(console.error);
```

---

## 8. Performance Optimization

### Message Batching

```typescript
class WebSocketBatcher {
  private queue: any[] = [];
  private batchSize = 10;
  private batchTimeout = 100; // ms
  private timer: NodeJS.Timeout | null = null;
  
  constructor(private ws: WebSocket) {}
  
  send(message: any) {
    this.queue.push(message);
    
    if (this.queue.length >= this.batchSize) {
      this.flush();
    } else if (!this.timer) {
      this.timer = setTimeout(() => this.flush(), this.batchTimeout);
    }
  }
  
  flush() {
    if (this.queue.length === 0) return;
    
    if (this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'batch',
        messages: this.queue,
        timestamp: Date.now()
      }));
    }
    
    this.queue = [];
    
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }
}
```

### Binary Data Transfer

```typescript
// Efficient audio streaming
function sendAudioBinary(ws: WebSocket, audioBuffer: Float32Array) {
  // Convert Float32Array to binary
  const buffer = new ArrayBuffer(audioBuffer.length * 4);
  const view = new Float32Array(buffer);
  view.set(audioBuffer);
  
  // Send as binary (raw PCM data, no base64 encoding needed)
  ws.send(buffer);
}

// Receive binary data
ws.binaryType = 'arraybuffer';
ws.onmessage = (event) => {
  if (event.data instanceof ArrayBuffer) {
    const audioData = new Float32Array(event.data);
    processAudio(audioData);
  }
};
```

### Compression

```javascript
// Enable per-message deflate compression
const wss = new WebSocketServer({
  server,
  perMessageDeflate: {
    zlibDeflateOptions: {
      chunkSize: 1024,
      memLevel: 7,
      level: 3
    },
    zlibInflateOptions: {
      chunkSize: 10 * 1024
    },
    threshold: 1024 // Only compress messages > 1KB
  }
});
```

### Connection Pooling

```typescript
class WebSocketPool {
  private connections: WebSocket[] = [];
  private currentIndex = 0;
  
  constructor(private url: string, private poolSize: number = 5) {
    this.initialize();
  }
  
  private async initialize() {
    for (let i = 0; i < this.poolSize; i++) {
      const ws = new WebSocket(this.url);
      await new Promise((resolve) => ws.addEventListener('open', resolve));
      this.connections.push(ws);
    }
  }
  
  getConnection(): WebSocket {
    const ws = this.connections[this.currentIndex];
    this.currentIndex = (this.currentIndex + 1) % this.poolSize;
    return ws;
  }
  
  send(data: any) {
    const ws = this.getConnection();
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(data));
    }
  }
}
```

---

## 9. Security Best Practices

### Authentication

```typescript
// Token-based authentication
const connectSecure = (authToken: string) => {
  const ws = new WebSocket(`${WS_URL}/ws?token=${authToken}`);
  
  ws.onopen = () => {
    // Send additional auth if needed
    ws.send(JSON.stringify({
      type: 'auth',
      token: authToken
    }));
  };
};
```

**Backend validation:**

```javascript
import { verifyToken } from './middleware/auth.js';

wss.on('connection', (ws, req) => {
  // Extract token from query string
  const token = new URL(req.url, `http://${req.headers.host}`)
    .searchParams.get('token');
  
  if (token) {
    try {
      const decoded = verifyToken(token);
      ws.userId = decoded.userId;
    } catch (error) {
      ws.close(1008, 'Authentication failed');
      return;
    }
  }
});
```

### Rate Limiting

```javascript
const rateLimiter = new Map();

function checkRateLimit(clientId, maxMessages = 100, windowMs = 60000) {
  const now = Date.now();
  const clientData = rateLimiter.get(clientId) || { count: 0, resetTime: now + windowMs };
  
  if (now > clientData.resetTime) {
    // Reset window
    clientData.count = 0;
    clientData.resetTime = now + windowMs;
  }
  
  clientData.count++;
  rateLimiter.set(clientId, clientData);
  
  if (clientData.count > maxMessages) {
    return false; // Rate limit exceeded
  }
  
  return true;
}

// Usage in message handler
ws.on('message', (data) => {
  if (!checkRateLimit(clientId)) {
    ws.send(JSON.stringify({
      type: 'error',
      message: 'Rate limit exceeded. Please slow down.'
    }));
    return;
  }
  
  handleMessage(data);
});
```

### Input Validation

```typescript
import { z } from 'zod';

const messageSchema = z.object({
  type: z.string().max(50),
  data: z.any(),
  timestamp: z.number().optional()
});

function validateMessage(data: string): boolean {
  try {
    const parsed = JSON.parse(data);
    messageSchema.parse(parsed);
    return true;
  } catch (error) {
    console.error('[WS] Invalid message:', error);
    return false;
  }
}

ws.on('message', (data) => {
  if (!validateMessage(data.toString())) {
    ws.send(JSON.stringify({
      type: 'error',
      message: 'Invalid message format'
    }));
    return;
  }
  
  handleMessage(JSON.parse(data.toString()));
});
```

### XSS Prevention

```typescript
// Sanitize messages before rendering
import DOMPurify from 'dompurify';

const SafeMessage = ({ message }: { message: string }) => {
  const clean = DOMPurify.sanitize(message);
  return <div dangerouslySetInnerHTML={{ __html: clean }} />;
};
```

---

## 10. Common Issues & Solutions

### Issue: Memory Leaks

**Problem:** Memory usage increases over time

**Solution:**

```typescript
// Properly cleanup event listeners
useEffect(() => {
  const ws = new WebSocket(url);
  
  const handleOpen = () => console.log('Connected');
  const handleMessage = (event) => handleMsg(event);
  const handleError = (error) => console.error(error);
  const handleClose = () => console.log('Disconnected');
  
  ws.addEventListener('open', handleOpen);
  ws.addEventListener('message', handleMessage);
  ws.addEventListener('error', handleError);
  ws.addEventListener('close', handleClose);
  
  return () => {
    // CRITICAL: Remove all listeners before closing
    ws.removeEventListener('open', handleOpen);
    ws.removeEventListener('message', handleMessage);
    ws.removeEventListener('error', handleError);
    ws.removeEventListener('close', handleClose);
    ws.close();
  };
}, []);
```

### Issue: Stale Closures

**Problem:** Event handlers reference old state/props

**Solution:**

```typescript
// Use refs for latest values
const useWebSocket = () => {
  const [data, setData] = useState([]);
  const dataRef = useRef(data);
  
  // Keep ref in sync
  useEffect(() => {
    dataRef.current = data;
  }, [data]);
  
  useEffect(() => {
    const ws = new WebSocket(url);
    
    ws.onmessage = (event) => {
      // Use ref to get latest value
      const currentData = dataRef.current;
      setData([...currentData, event.data]);
    };
    
    return () => ws.close();
  }, []);
};
```

### Issue: Reconnection Storms

**Problem:** Multiple reconnection attempts causing server overload

**Solution:**

```typescript
class ReconnectionManager {
  private attempt = 0;
  private maxAttempts = 10;
  private baseDelay = 1000;
  private maxDelay = 30000;
  private reconnectTimer: NodeJS.Timeout | null = null;
  
  scheduleReconnect(connectFn: () => void) {
    if (this.attempt >= this.maxAttempts) {
      console.error('[WS] Max reconnection attempts reached');
      return;
    }
    
    // Exponential backoff with jitter
    const delay = Math.min(
      this.baseDelay * Math.pow(2, this.attempt) + Math.random() * 1000,
      this.maxDelay
    );
    
    console.log(`[WS] Reconnecting in ${delay}ms (attempt ${this.attempt + 1})`);
    
    this.reconnectTimer = setTimeout(() => {
      this.attempt++;
      connectFn();
    }, delay);
  }
  
  reset() {
    this.attempt = 0;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }
}
```

---

## 11. Code Examples

### Complete React Hook Example

```typescript
import { useEffect, useRef, useState, useCallback } from 'react';

interface UseWebSocketOptions {
  url: string;
  autoConnect?: boolean;
  reconnect?: boolean;
  reconnectInterval?: number;
  onOpen?: () => void;
  onMessage?: (data: any) => void;
  onError?: (error: Event) => void;
  onClose?: () => void;
}

export function useWebSocket(options: UseWebSocketOptions) {
  const {
    url,
    autoConnect = true,
    reconnect = true,
    reconnectInterval = 5000,
    onOpen,
    onMessage,
    onError,
    onClose
  } = options;

  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<any>(null);
  const [error, setError] = useState<Error | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const shouldReconnect = useRef(reconnect);
  const messageQueue = useRef<any[]>([]);

  // Connect function
  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      console.log('[WS] Already connected');
      return;
    }

    try {
      console.log('[WS] Connecting to:', url);
      const ws = new WebSocket(url);

      ws.onopen = () => {
        console.log('[WS] Connected');
        setIsConnected(true);
        setError(null);
        onOpen?.();

        // Send queued messages
        while (messageQueue.current.length > 0) {
          const msg = messageQueue.current.shift();
          ws.send(JSON.stringify(msg));
        }

        // Clear reconnect timeout
        if (reconnectTimeoutRef.current) {
          clearTimeout(reconnectTimeoutRef.current);
          reconnectTimeoutRef.current = null;
        }
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          setLastMessage(data);
          onMessage?.(data);
        } catch (err) {
          console.error('[WS] Failed to parse message:', err);
        }
      };

      ws.onerror = (event) => {
        console.error('[WS] Error:', event);
        const error = new Error('WebSocket error');
        setError(error);
        onError?.(event);
      };

      ws.onclose = (event) => {
        console.log('[WS] Disconnected:', event.code, event.reason);
        setIsConnected(false);
        wsRef.current = null;
        onClose?.();

        // Attempt reconnection
        if (shouldReconnect.current && event.code !== 1000) {
          console.log(`[WS] Reconnecting in ${reconnectInterval}ms...`);
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, reconnectInterval);
        }
      };

      wsRef.current = ws;
    } catch (err) {
      console.error('[WS] Connection failed:', err);
      setError(err as Error);
    }
  }, [url, reconnectInterval, onOpen, onMessage, onError, onClose]);

  // Disconnect function
  const disconnect = useCallback(() => {
    shouldReconnect.current = false;
    
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    if (wsRef.current) {
      wsRef.current.close(1000, 'Client disconnect');
      wsRef.current = null;
    }
    
    setIsConnected(false);
    setError(null);
  }, []);

  // Send message function
  const sendMessage = useCallback((data: any) => {
    const message = typeof data === 'string' ? data : JSON.stringify(data);
    
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(message);
      return true;
    } else {
      console.warn('[WS] Not connected, queueing message');
      messageQueue.current.push(data);
      return false;
    }
  }, []);

  // Send typed message
  const send = useCallback((type: string, payload: any) => {
    return sendMessage({
      type,
      data: payload,
      timestamp: new Date().toISOString()
    });
  }, [sendMessage]);

  // Auto-connect on mount
  useEffect(() => {
    if (autoConnect) {
      connect();
    }

    return () => {
      shouldReconnect.current = false;
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [autoConnect, connect]);

  return {
    isConnected,
    lastMessage,
    error,
    connect,
    disconnect,
    send,
    sendMessage
  };
}
```

### Usage Example

```tsx
function MyComponent() {
  const { isConnected, lastMessage, send } = useWebSocket({
    url: 'ws://localhost:3002/ws',
    autoConnect: true,
    reconnect: true,
    onMessage: (data) => {
      console.log('Received:', data);
    }
  });

  const handleSendMessage = () => {
    send('chat', { message: 'Hello JARVIS!' });
  };

  return (
    <div>
      <div>Status: {isConnected ? '✅ Connected' : '⚠️ Disconnected'}</div>
      <div>Last Message: {JSON.stringify(lastMessage)}</div>
      <button onClick={handleSendMessage}>Send Message</button>
    </div>
  );
}
```

---

## 12. Advanced Topics

### Room-Based Communication

```javascript
// Backend: Room management
class RoomManager {
  constructor() {
    this.rooms = new Map(); // roomId -> Set of clientIds
    this.clients = new Map(); // clientId -> { ws, rooms: Set }
  }
  
  joinRoom(clientId, roomId) {
    // Add room to rooms map
    if (!this.rooms.has(roomId)) {
      this.rooms.set(roomId, new Set());
    }
    this.rooms.get(roomId).add(clientId);
    
    // Add room to client
    const client = this.clients.get(clientId);
    if (client) {
      if (!client.rooms) client.rooms = new Set();
      client.rooms.add(roomId);
    }
    
    // Notify room
    this.broadcastToRoom(roomId, {
      type: 'user_joined',
      clientId,
      roomId
    });
  }
  
  leaveRoom(clientId, roomId) {
    const room = this.rooms.get(roomId);
    if (room) {
      room.delete(clientId);
      if (room.size === 0) {
        this.rooms.delete(roomId);
      }
    }
    
    const client = this.clients.get(clientId);
    if (client?.rooms) {
      client.rooms.delete(roomId);
    }
    
    this.broadcastToRoom(roomId, {
      type: 'user_left',
      clientId,
      roomId
    });
  }
  
  broadcastToRoom(roomId, message, excludeClient = null) {
    const room = this.rooms.get(roomId);
    if (!room) return;
    
    const data = JSON.stringify(message);
    
    room.forEach(clientId => {
      if (clientId !== excludeClient) {
        const client = this.clients.get(clientId);
        if (client?.ws.readyState === WebSocket.OPEN) {
          client.ws.send(data);
        }
      }
    });
  }
}
```

### Presence System

```typescript
interface PresenceData {
  clientId: string;
  userId?: string;
  status: 'online' | 'away' | 'offline';
  lastSeen: number;
  metadata?: any;
}

class PresenceManager {
  private presence = new Map<string, PresenceData>();
  private heartbeatInterval = 30000; // 30s
  
  updatePresence(clientId: string, data: Partial<PresenceData>) {
    const current = this.presence.get(clientId) || {
      clientId,
      status: 'online',
      lastSeen: Date.now()
    };
    
    this.presence.set(clientId, {
      ...current,
      ...data,
      lastSeen: Date.now()
    });
    
    // Broadcast presence update
    this.broadcastPresence(clientId);
  }
  
  checkStalePresence() {
    const now = Date.now();
    const staleThreshold = this.heartbeatInterval * 2;
    
    this.presence.forEach((data, clientId) => {
      if (now - data.lastSeen > staleThreshold) {
        this.updatePresence(clientId, { status: 'offline' });
      }
    });
  }
  
  broadcastPresence(clientId: string) {
    const data = this.presence.get(clientId);
    if (data) {
      // Broadcast to all clients
      broadcast({
        type: 'presence_update',
        presence: data
      });
    }
  }
}
```

### Stream Multiplexing

```typescript
// Send multiple data streams over single WebSocket
interface MultiplexMessage {
  streamId: string;
  type: string;
  data: any;
  sequence: number;
}

class WebSocketMultiplexer {
  private streams = new Map<string, any>();
  private sequence = 0;
  
  constructor(private ws: WebSocket) {
    ws.onmessage = (event) => {
      const msg: MultiplexMessage = JSON.parse(event.data);
      const stream = this.streams.get(msg.streamId);
      
      if (stream) {
        stream.emit('data', msg.data);
      }
    };
  }
  
  createStream(streamId: string) {
    const stream = new EventEmitter();
    
    stream.send = (type: string, data: any) => {
      this.send(streamId, type, data);
    };
    
    this.streams.set(streamId, stream);
    return stream;
  }
  
  send(streamId: string, type: string, data: any) {
    if (this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        streamId,
        type,
        data,
        sequence: this.sequence++
      }));
    }
  }
}

// Usage
const multiplexer = new WebSocketMultiplexer(ws);

const audioStream = multiplexer.createStream('audio');
audioStream.on('data', (data) => console.log('Audio:', data));
audioStream.send('audio_chunk', audioBuffer);

const chatStream = multiplexer.createStream('chat');
chatStream.on('data', (data) => console.log('Chat:', data));
chatStream.send('message', { text: 'Hello' });
```

---

## 13. Environment Configuration

### Environment Variables

```bash
# .env.local (Frontend)
NEXT_PUBLIC_WS_URL=ws://localhost:3002
NEXT_PUBLIC_APP_URL=http://localhost:3002

# .env (Backend)
PORT=3002
NODE_ENV=development
WS_HEARTBEAT_INTERVAL=30000
WS_MAX_PAYLOAD=10485760
WS_PER_MESSAGE_DEFLATE=true
```

### Configuration Files

**WebSocket Config:**

```typescript
// config/websocket.config.ts
export const websocketConfig = {
  // Connection
  url: process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3002',
  path: '/ws',
  
  // Reconnection
  autoReconnect: true,
  reconnectInterval: 5000,
  maxReconnectAttempts: 10,
  reconnectBackoff: 'exponential', // 'linear' | 'exponential'
  
  // Heartbeat
  pingInterval: 25000,
  pongTimeout: 5000,
  
  // Performance
  binaryType: 'arraybuffer',
  enableCompression: true,
  maxPayload: 10 * 1024 * 1024, // 10MB
  
  // Features
  enableMessageQueue: true,
  queueMaxSize: 100,
  enableDebugLogging: process.env.NODE_ENV === 'development'
};
```

---

## 14. Monitoring & Analytics

### Metrics Collection

```typescript
class WebSocketMetrics {
  private metrics = {
    connections: {
      total: 0,
      active: 0,
      failed: 0
    },
    messages: {
      sent: 0,
      received: 0,
      errors: 0
    },
    latency: {
      min: Infinity,
      max: 0,
      avg: 0,
      samples: [] as number[]
    }
  };
  
  recordConnection(success: boolean) {
    this.metrics.connections.total++;
    if (success) {
      this.metrics.connections.active++;
    } else {
      this.metrics.connections.failed++;
    }
  }
  
  recordMessage(type: 'sent' | 'received', success: boolean = true) {
    this.metrics.messages[type]++;
    if (!success) {
      this.metrics.messages.errors++;
    }
  }
  
  recordLatency(latency: number) {
    this.metrics.latency.samples.push(latency);
    this.metrics.latency.min = Math.min(this.metrics.latency.min, latency);
    this.metrics.latency.max = Math.max(this.metrics.latency.max, latency);
    
    // Calculate average
    const sum = this.metrics.latency.samples.reduce((a, b) => a + b, 0);
    this.metrics.latency.avg = sum / this.metrics.latency.samples.length;
    
    // Keep only last 100 samples
    if (this.metrics.latency.samples.length > 100) {
      this.metrics.latency.samples.shift();
    }
  }
  
  getMetrics() {
    return this.metrics;
  }
  
  reset() {
    this.metrics = {
      connections: { total: 0, active: 0, failed: 0 },
      messages: { sent: 0, received: 0, errors: 0 },
      latency: { min: Infinity, max: 0, avg: 0, samples: [] }
    };
  }
}
```

---

## 15. Production Checklist

### Pre-Deployment

- [ ] Enable SSL/TLS (wss://)
- [ ] Implement authentication
- [ ] Add rate limiting
- [ ] Configure CORS properly
- [ ] Set up monitoring
- [ ] Enable error tracking (Sentry)
- [ ] Test reconnection logic
- [ ] Verify resource limits
- [ ] Configure reverse proxy (nginx)
- [ ] Set up load balancing
- [ ] Test with production data volume
- [ ] Document API endpoints
- [ ] Create runbooks for incidents
- [ ] Set up alerts

### Security Hardening

```javascript
// Production server configuration
const wss = new WebSocketServer({
  server,
  path: '/ws',
  
  // Security
  maxPayload: 1024 * 1024, // 1MB limit
  clientTracking: true,
  
  // Verify origin
  verifyClient: ({ origin, req }) => {
    const allowedOrigins = process.env.ALLOWED_ORIGINS.split(',');
    return allowedOrigins.includes(origin);
  },
  
  // Compression
  perMessageDeflate: {
    zlibDeflateOptions: {
      chunkSize: 1024,
      memLevel: 7,
      level: 3
    },
    threshold: 1024
  }
});

// Rate limiting
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/ws', limiter);
```

---

## 16. Resources & References

### Official Documentation

- [MDN WebSocket API](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)
- [RFC 6455 - WebSocket Protocol](https://tools.ietf.org/html/rfc6455)
- [ws Library Documentation](https://github.com/websockets/ws)

### JARVIS-MEGA Files

**Backend:**
- `backend/server.js` - Main WebSocket server
- `backend/audio-worklet-handler.js` - Audio streaming handler
- `src/websocket/WebSocketServer.js` - Advanced WebSocket server class

**Frontend:**
- `src/hooks/useWebSocket.ts` - React WebSocket hook
- `src/lib/audio-worklet/AudioWorkletBridge.ts` - Audio bridge
- `src/cartesia-agent/CartesiaSTTClient.ts` - Cartesia STT WebSocket
- `src/cartesia-agent/CartesiaTTSClient.ts` - Cartesia TTS WebSocket

**Utilities:**
- `src/lib/utils/network-inspector.ts` - Network debugging
- `src/lib/utils/remote-debug-protocol.ts` - Debug protocol over WebSocket

### Useful Tools

- **Chrome DevTools** - Network tab for WebSocket inspection
- **Postman** - WebSocket request testing
- **wscat** - Command-line WebSocket client
- **Artillery** - Load testing WebSocket connections
- **Socket.IO** - Alternative with fallbacks

---

## 17. FAQ

**Q: Should I use WebSocket or HTTP polling?**
A: Use WebSocket when you need:
- Real-time bidirectional communication
- Low latency (< 100ms)
- High frequency updates
- Audio/video streaming
Use HTTP polling when compatibility is more important than latency.

**Q: How many WebSocket connections can a server handle?**
A: Depends on server resources. Typically:
- 10K-50K connections per server (Node.js)
- 100K-1M with clustering and optimization
- Monitor memory (each connection ~10-50KB overhead)

**Q: What's the difference between ws:// and wss://?**
A: 
- `ws://` - Unencrypted WebSocket (like HTTP)
- `wss://` - Encrypted WebSocket over TLS (like HTTPS)
- Always use wss:// in production!

**Q: Why do connections keep closing?**
A: Common causes:
- Network instability
- Firewall/proxy timeout
- No heartbeat/ping-pong
- Server resource limits
- Authentication failure
Implement heartbeat and auto-reconnection.

**Q: How to handle large messages?**
A: Options:
1. Enable compression (`perMessageDeflate`)
2. Split into chunks and reassemble
3. Use binary format instead of JSON
4. Send URL and download separately
5. Increase `maxPayload` limit

**Q: Can I use WebSocket with Next.js API routes?**
A: No, Next.js API routes don't support WebSocket.
Use a separate Node.js server (like backend/server.js in JARVIS-MEGA).

---

## 18. Change Log

**v1.0.0** - October 19, 2025
- Initial comprehensive documentation
- Covered all JARVIS-MEGA WebSocket implementations
- Added troubleshooting guide
- Added testing examples
- Added security best practices
- Added performance optimization techniques
- Added advanced topics (rooms, presence, multiplexing)

---

## 19. Contributors

- JARVIS-MEGA Development Team
- Documentation by AI Assistant

---

## 15. Python WebSocket Examples

### Complete Python WebSocket Server for JARVIS-MEGA

```python
#!/usr/bin/env python3
"""
JARVIS-MEGA Python WebSocket Server
Compatible with the main Node.js WebSocket server
"""

import asyncio
import json
import logging
from datetime import datetime
from websockets.asyncio.server import serve
from websockets.exceptions import ConnectionClosed, WebSocketException

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class JARVISPythonWebSocketServer:
    def __init__(self, host="localhost", port=8765):
        self.host = host
        self.port = port
        self.clients = {}
        self.rooms = {}
        
    async def handle_client(self, websocket, path):
        """Handle individual client connections"""
        client_id = f"python_client_{len(self.clients)}"
        self.clients[client_id] = {
            'websocket': websocket,
            'connected_at': datetime.now(),
            'last_ping': datetime.now()
        }
        
        logger.info(f"Client {client_id} connected from {websocket.remote_address}")
        
        # Send welcome message
        welcome_message = {
            "type": "connection",
            "payload": {
                "clientId": client_id,
                "message": "Connected to JARVIS Python WebSocket server",
                "timestamp": datetime.now().isoformat(),
                "server": "python"
            }
        }
        await websocket.send(json.dumps(welcome_message))
        
        try:
            async for message in websocket:
                await self.handle_message(client_id, message)
                
        except ConnectionClosed:
            logger.info(f"Client {client_id} disconnected")
        except WebSocketException as e:
            logger.error(f"WebSocket error for client {client_id}: {e}")
        finally:
            # Cleanup
            if client_id in self.clients:
                del self.clients[client_id]
                
    async def handle_message(self, client_id, message):
        """Handle incoming messages from clients"""
        try:
            data = json.loads(message)
            message_type = data.get('type', 'unknown')
            
            logger.info(f"Received {message_type} from {client_id}")
            
            # Route message based on type
            if message_type == 'ping':
                await self.handle_ping(client_id, data)
            elif message_type == 'ai_request':
                await self.handle_ai_request(client_id, data)
            elif message_type == 'join_room':
                await self.handle_join_room(client_id, data)
            elif message_type == 'broadcast':
                await self.handle_broadcast(client_id, data)
            else:
                # Echo back unknown messages
                await self.send_to_client(client_id, {
                    "type": "echo",
                    "original": data,
                    "timestamp": datetime.now().isoformat()
                })
                
        except json.JSONDecodeError:
            logger.error(f"Invalid JSON from client {client_id}")
            await self.send_error(client_id, "Invalid JSON format")
            
    async def handle_ping(self, client_id, data):
        """Handle ping messages"""
        pong_message = {
            "type": "pong",
            "timestamp": datetime.now().isoformat(),
            "server": "python"
        }
        await self.send_to_client(client_id, pong_message)
        
    async def handle_ai_request(self, client_id, data):
        """Handle AI processing requests"""
        request_data = data.get('data', {})
        
        # Simulate AI processing
        await asyncio.sleep(0.1)  # Simulate processing time
        
        result = {
            "type": "ai_response",
            "data": {
                "request_id": request_data.get('request_id'),
                "result": f"Python AI processed: {request_data.get('input', '')}",
                "confidence": 0.95,
                "processing_time_ms": 100
            },
            "timestamp": datetime.now().isoformat()
        }
        
        await self.send_to_client(client_id, result)
        
    async def handle_join_room(self, client_id, data):
        """Handle room joining"""
        room_id = data.get('data', {}).get('room_id')
        if room_id:
            if room_id not in self.rooms:
                self.rooms[room_id] = set()
            
            self.rooms[room_id].add(client_id)
            
            # Notify room members
            await self.broadcast_to_room(room_id, {
                "type": "user_joined",
                "client_id": client_id,
                "room_id": room_id,
                "timestamp": datetime.now().isoformat()
            }, exclude_client=client_id)
            
            await self.send_to_client(client_id, {
                "type": "joined_room",
                "room_id": room_id,
                "timestamp": datetime.now().isoformat()
            })
            
    async def handle_broadcast(self, client_id, data):
        """Handle broadcast messages"""
        message_data = data.get('data', {})
        room_id = message_data.get('room_id')
        
        if room_id and room_id in self.rooms:
            await self.broadcast_to_room(room_id, {
                "type": "broadcast_message",
                "from": client_id,
                "message": message_data.get('message'),
                "timestamp": datetime.now().isoformat()
            })
            
    async def send_to_client(self, client_id, message):
        """Send message to specific client"""
        if client_id in self.clients:
            websocket = self.clients[client_id]['websocket']
            try:
                await websocket.send(json.dumps(message))
            except ConnectionClosed:
                logger.warning(f"Client {client_id} disconnected while sending")
                
    async def broadcast_to_room(self, room_id, message, exclude_client=None):
        """Broadcast message to all clients in a room"""
        if room_id in self.rooms:
            for client_id in self.rooms[room_id]:
                if client_id != exclude_client:
                    await self.send_to_client(client_id, message)
                    
    async def broadcast_to_all(self, message):
        """Broadcast message to all connected clients"""
        for client_id in self.clients:
            await self.send_to_client(client_id, message)
            
    async def send_error(self, client_id, error_message):
        """Send error message to client"""
        error_response = {
            "type": "error",
            "message": error_message,
            "timestamp": datetime.now().isoformat()
        }
        await self.send_to_client(client_id, error_response)
        
    async def start_server(self):
        """Start the WebSocket server"""
        logger.info(f"Starting JARVIS Python WebSocket server on {self.host}:{self.port}")
        
        async with serve(self.handle_client, self.host, self.port) as server:
            logger.info("Server started successfully")
            
            # Send periodic system status
            async def send_system_status():
                while True:
                    await asyncio.sleep(30)  # Every 30 seconds
                    
                    status_message = {
                        "type": "System",
                        "message": f"Python Server Status - Clients: {len(self.clients)}",
                        "status": "info",
                        "metrics": {
                            "connected_clients": len(self.clients),
                            "active_rooms": len(self.rooms),
                            "server": "python",
                            "uptime": "30s"
                        },
                        "timestamp": datetime.now().isoformat()
                    }
                    
                    await self.broadcast_to_all(status_message)
            
            # Start status broadcasting task
            status_task = asyncio.create_task(send_system_status())
            
            try:
                await server.serve_forever()
            finally:
                status_task.cancel()

async def main():
    server = JARVISPythonWebSocketServer()
    await server.start_server()

if __name__ == "__main__":
    asyncio.run(main())
```

### Python WebSocket Client for Testing

```python
#!/usr/bin/env python3
"""
JARVIS-MEGA Python WebSocket Client
For testing and integration
"""

import asyncio
import json
from websockets.asyncio.client import connect

class JARVISPythonClient:
    def __init__(self, url="ws://localhost:8765"):
        self.url = url
        self.websocket = None
        
    async def connect(self):
        """Connect to WebSocket server"""
        self.websocket = await connect(self.url)
        print(f"Connected to {self.url}")
        
    async def send_message(self, message_type, data=None):
        """Send message to server"""
        message = {
            "type": message_type,
            "data": data,
            "timestamp": asyncio.get_event_loop().time()
        }
        await self.websocket.send(json.dumps(message))
        print(f"Sent: {message_type}")
        
    async def listen(self):
        """Listen for messages from server"""
        async for message in self.websocket:
            data = json.loads(message)
            print(f"Received: {data.get('type', 'unknown')} - {data}")
            
    async def run_test(self):
        """Run a test sequence"""
        await self.connect()
        
        # Send ping
        await self.send_message("ping")
        
        # Send AI request
        await self.send_message("ai_request", {
            "request_id": "test_123",
            "input": "Hello from Python client"
        })
        
        # Join room
        await self.send_message("join_room", {
            "room_id": "test_room"
        })
        
        # Start listening
        await self.listen()

async def main():
    client = JARVISPythonClient()
    await client.run_test()

if __name__ == "__main__":
    asyncio.run(main())
```

### Integration with JARVIS-MEGA Node.js Server

```python
#!/usr/bin/env python3
"""
Bridge between Python WebSocket server and JARVIS-MEGA Node.js server
"""

import asyncio
import json
from websockets.asyncio.client import connect
from websockets.asyncio.server import serve

class JARVISBridge:
    def __init__(self, nodejs_url="ws://localhost:3002/ws", python_port=8765):
        self.nodejs_url = nodejs_url
        self.python_port = python_port
        self.nodejs_connection = None
        self.python_clients = {}
        
    async def connect_to_nodejs(self):
        """Connect to Node.js WebSocket server"""
        self.nodejs_connection = await connect(self.nodejs_url)
        print(f"Connected to Node.js server at {self.nodejs_url}")
        
        # Listen for messages from Node.js
        asyncio.create_task(self.listen_to_nodejs())
        
    async def listen_to_nodejs(self):
        """Listen for messages from Node.js server"""
        async for message in self.nodejs_connection:
            data = json.loads(message)
            
            # Forward to Python clients
            await self.broadcast_to_python_clients(data)
            
    async def handle_python_client(self, websocket, path):
        """Handle Python client connections"""
        client_id = f"bridge_client_{len(self.python_clients)}"
        self.python_clients[client_id] = websocket
        
        print(f"Python client {client_id} connected")
        
        try:
            async for message in websocket:
                data = json.loads(message)
                
                # Forward to Node.js server
                if self.nodejs_connection:
                    await self.nodejs_connection.send(json.dumps({
                        **data,
                        "source": "python_bridge",
                        "client_id": client_id
                    }))
                    
        except Exception as e:
            print(f"Error handling Python client {client_id}: {e}")
        finally:
            if client_id in self.python_clients:
                del self.python_clients[client_id]
                
    async def broadcast_to_python_clients(self, message):
        """Broadcast message to all Python clients"""
        for client_id, websocket in self.python_clients.items():
            try:
                await websocket.send(json.dumps(message))
            except Exception as e:
                print(f"Error sending to Python client {client_id}: {e}")
                
    async def start_bridge(self):
        """Start the bridge server"""
        # Connect to Node.js
        await self.connect_to_nodejs()
        
        # Start Python WebSocket server
        async with serve(self.handle_python_client, "localhost", self.python_port) as server:
            print(f"Bridge server started on port {self.python_port}")
            await server.serve_forever()

async def main():
    bridge = JARVISBridge()
    await bridge.start_bridge()

if __name__ == "__main__":
    asyncio.run(main())
```

### Usage Examples

```bash
# Start Python WebSocket server
python python_websocket_server.py

# Start Python client for testing
python python_websocket_client.py

# Start bridge to Node.js server
python python_bridge.py
```

---

**END OF DOCUMENTATION**

For questions or issues, please refer to:
- Project README: `README.md`
- GitHub Issues
- Project Discord/Slack
- Official WebSocket Documentation: https://websockets.readthedocs.io/en/stable/

**Last Verified:** November 20, 2025  
**Next Review:** March 2025

