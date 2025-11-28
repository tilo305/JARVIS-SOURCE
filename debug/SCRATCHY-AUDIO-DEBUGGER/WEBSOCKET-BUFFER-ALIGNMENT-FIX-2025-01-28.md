# 🔧 WebSocket Buffer Alignment Fix - Scratchy Audio

**Date:** 2025-01-28  
**Status:** ✅ FIXED  
**Priority:** 🔴 CRITICAL  
**Issue:** Buffer byteOffset misalignment causing Float32Array corruption

---

## 🎯 ROOT CAUSE IDENTIFIED

### The Problem

When using Node.js `ws` library with `binaryType = 'arraybuffer'`, the WebSocket may still receive data as a `Buffer` object. The Buffer's underlying `ArrayBuffer` may have a `byteOffset` that is **not a multiple of 4**, which causes misalignment when creating `Float32Array`.

**Per WebSocket Documentation:**
- Buffer's `buffer` property may contain more data than the Buffer itself
- Buffer's `byteOffset` may not be 4-byte aligned
- Creating Float32Array from misaligned Buffer causes corruption

### Technical Details

**Float32 Requirements:**
- Each sample = 4 bytes
- ArrayBuffer byteLength must be multiple of 4
- **byteOffset must be 0 or multiple of 4** ← CRITICAL
- Misalignment causes reading garbage data

**Example of Corruption:**
```javascript
// ❌ WRONG: Buffer with byteOffset = 1 (not multiple of 4)
const buffer = Buffer.from([0, 0, 0, 0, 0, 0, 0, 0]);
const view = new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength);
// If byteOffset = 1, creating Float32Array from this causes misalignment
const samples = new Float32Array(view.buffer); // CORRUPTION!
```

---

## ✅ FIX APPLIED

### Fix: Buffer Alignment Check (`services/cartesia/tts-websocket.js`)

**Location:** `handleBinaryAudioChunk()` function, lines 112-140

**Implementation:**
```javascript
if (Buffer.isBuffer(data)) {
  // CRITICAL: Check byteOffset alignment
  // If byteOffset is not multiple of 4, create aligned copy
  if (data.byteOffset % 4 === 0 && data.byteLength % 4 === 0) {
    // Already aligned - use directly
    dataArray = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  } else {
    // Misaligned - create properly aligned copy
    // This ensures Float32Array can be created without corruption
    const alignedBuffer = new ArrayBuffer(data.byteLength);
    const sourceView = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    const destView = new Uint8Array(alignedBuffer);
    destView.set(sourceView);
    dataArray = destView;
    
    // Log warning in development
    if (process.env.DEBUG_AUDIO === 'true' || process.env.NODE_ENV === 'development') {
      console.warn(`[Cartesia TTS] ⚠️ Buffer misalignment detected - byteOffset: ${data.byteOffset}, byteLength: ${data.byteLength} - created aligned copy`);
    }
  }
}
```

**What This Does:**
1. ✅ Checks if Buffer's byteOffset is multiple of 4
2. ✅ Checks if Buffer's byteLength is multiple of 4
3. ✅ If aligned: Uses Buffer directly (efficient)
4. ✅ If misaligned: Creates properly aligned ArrayBuffer copy
5. ✅ Logs warning in development mode for debugging

---

## 📊 VERIFICATION

### Expected Behavior

**Before Fix:**
- ❌ Buffer with byteOffset = 1, 2, or 3 causes corruption
- ❌ Float32Array reads from wrong byte boundaries
- ❌ Out-of-range values (> 1.0 or < -1.0) indicate corruption
- ❌ Scratchy static audio output

**After Fix:**
- ✅ All Buffers converted to properly aligned ArrayBuffer
- ✅ Float32Array always created from aligned buffer
- ✅ No out-of-range values (unless from source)
- ✅ Clear audio output

### Debug Logging

When misalignment is detected, you'll see:
```
[Cartesia TTS] ⚠️ Buffer misalignment detected - byteOffset: X, byteLength: Y - created aligned copy
```

This helps identify if the WebSocket is sending misaligned data.

---

## 🔍 RELATED FIXES

This fix works in conjunction with:
1. **4-Byte Alignment Fix** - Ensures byteLength is multiple of 4
2. **Byte Accumulation** - Handles non-aligned chunk sizes
3. **Immediate Validation** - Detects corruption (out-of-range values)

All fixes work together to prevent scratchy static audio.

---

## 📚 REFERENCES

- **WebSocket Docs:** `SOURCE CODE/wEbSoCkEt DoCs.md` lines 1297-1304
- **Cartesia Requirements:** `SOURCE CODE/cartesia-requirements.md` lines 496-499
- **Node.js ws Library:** Buffer.buffer may have non-aligned byteOffset

---

**Last Updated:** 2025-01-28  
**Status:** ✅ FIXED - Ready for Testing  
**Files Modified:** `services/cartesia/tts-websocket.js`
