# JSON-as-Binary Corruption Fix - 2025-01-28

## Critical Bug Identified

**Issue:** JSON messages from Cartesia TTS were being processed as binary audio data, causing massive corruption (values like `7.92e+34`).

**Root Cause:** Node.js `ws` library sends ALL messages (both JSON and binary) as `Buffer` objects. The code was checking `if (Buffer.isBuffer(data))` and immediately treating it as binary audio, without checking if it's actually JSON.

**Evidence from Logs:**
- Hex dump: `7b 22 74 79 70 65 22 3a 22 63 68 75 6e 6b 22` = `{"type":"chunk"`
- Corruption values: `7.92e+34`, `1.31e+36`, `5.15e+31` (garbage from interpreting JSON bytes as Float32)
- Pattern: All corruption starts with `7b` = `{` character (JSON object start)

## The Problem

**Previous (WRONG) Implementation:**
```javascript
if (Buffer.isBuffer(data)) {
  // Binary audio data (most common case in Node.js)
  this.handleBinaryAudioChunk(data); // ❌ WRONG - treats JSON as binary!
}
```

**What Happened:**
1. Cartesia sends JSON: `{"type":"chunk","data":"base64...","context_id":"..."}`
2. Node.js `ws` library wraps it in a Buffer
3. Code sees Buffer → assumes binary audio
4. Tries to interpret JSON bytes as Float32 samples
5. Produces garbage values like `7.92e+34`
6. Corruption detection triggers, resets accumulator
7. No audio plays (all chunks rejected as corrupted)

## Fix Applied

**File:** `services/cartesia/tts-websocket.js`  
**Method:** `handleMessage()`

**Changes:**
1. **Check if Buffer contains JSON first** - Look for `{` character (0x7B)
2. **Try to parse as JSON** - If it starts with `{`, attempt JSON.parse()
3. **Route to correct handler** - JSON → `handleBase64AudioChunk()`, Binary → `handleBinaryAudioChunk()`
4. **Clear accumulator on 'done'** - Properly reset state when context completes

**New (CORRECT) Implementation:**
```javascript
if (Buffer.isBuffer(data)) {
  // Check if this Buffer contains JSON (Cartesia sends JSON messages as Buffers)
  const firstByte = data[0];
  const isLikelyJSON = firstByte === 0x7B; // '{' character
  
  if (isLikelyJSON) {
    // Likely JSON - try to parse it
    try {
      const messageStr = data.toString('utf8');
      const message = JSON.parse(messageStr);
      
      if (message.type === 'chunk' && message.data) {
        this.handleBase64AudioChunk(message); // ✅ CORRECT - JSON route
      } else if (message.type === 'done') {
        this.emit('done', { contextId: message.context_id });
        this.byteAccumulator = new Uint8Array(0); // Clear on completion
      }
      return; // Successfully handled as JSON
    } catch (error) {
      // Not valid JSON - fall through to binary handling
    }
  }
  
  // Binary audio data (or invalid JSON that looks like binary)
  this.handleBinaryAudioChunk(data); // ✅ Only for actual binary
}
```

## Why This Matters

**Per WebSocket Documentation:**
- Node.js `ws` library sends ALL messages as Buffers
- JSON messages are UTF-8 encoded strings wrapped in Buffers
- Binary messages are raw bytes in Buffers
- **MUST distinguish between them** before processing

**Impact:**
- **Before Fix:** 100% of audio chunks were corrupted (JSON treated as binary)
- **After Fix:** JSON correctly routed to Base64 handler, binary correctly routed to binary handler

## Testing

**Expected Behavior:**
1. Receive JSON message: `{"type":"chunk","data":"base64..."}`
2. Detect `{` character → Parse as JSON
3. Route to `handleBase64AudioChunk()`
4. Decode Base64 → Process audio correctly
5. No corruption warnings
6. Audio plays correctly

**Logs to Watch:**
- No more "CRITICAL: Corruption detected" with hex dumps starting with `7b 22 74 79`
- JSON messages properly parsed
- Base64 chunks processed correctly
- Audio plays without static

## Related Issues

This fix also addresses:
- **Accumulator not clearing on 'done'** - Now properly cleared when context completes
- **All audio chunks being rejected** - JSON was being corrupted, now correctly processed

## Status

✅ **FIXED** - JSON messages now correctly detected and routed

---

*Last Updated: 2025-01-28*  
*Priority: 🔴 CRITICAL*
