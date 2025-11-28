# Byte Accumulation Preservation Fix - 2025-01-28

## Critical Bug Identified

**Issue:** We were **truncating Buffer.byteLength BEFORE accumulation**, which caused **data loss** and prevented proper byte accumulation.

**Root Cause:** Per `SOURCE CODE/BYTE-ACCUMULATION-LOGIC-COMPREHENSIVE.md`, the byte accumulation algorithm requires:
1. **Preserve ALL bytes** from incoming chunks (even if not 4-byte aligned)
2. **Combine with accumulator** to form complete samples
3. **THEN extract** complete 4-byte samples only
4. **Save remainder** bytes to accumulator

**Previous (WRONG) Implementation:**
```javascript
// ❌ WRONG: Truncating byteLength BEFORE accumulation
const alignedByteLength = Math.floor(data.byteLength / 4) * 4; // Drops bytes!
const alignedBuffer = new ArrayBuffer(alignedByteLength);
// ... only copies alignedByteLength bytes, losing remainder
```

**Problem:** If a Buffer comes in with 1027 bytes:
- Old code: Truncates to 1024 bytes, **drops 3 bytes**
- Correct code: Keep all 1027 bytes, combine with accumulator, extract 1024 bytes (256 samples), **save 3 bytes to accumulator**

## Fix Applied

**File:** `services/cartesia/tts-websocket.js`  
**Method:** `handleBinaryAudioChunk()`

**Changes:**
1. **Removed byteLength truncation** before accumulation
2. **Preserve ALL bytes** from incoming Buffer/ArrayBuffer
3. **Let byte accumulation logic** handle 4-byte alignment AFTER combining with accumulator

**New (CORRECT) Implementation:**
```javascript
// ✅ CORRECT: Preserve ALL bytes, let accumulation handle alignment
if (data instanceof ArrayBuffer) {
  // Preserve ALL bytes (byte accumulation will handle alignment)
  dataArray = new Uint8Array(data);
} else if (Buffer.isBuffer(data)) {
  // Preserve ALL bytes regardless of alignment
  // The accumulation logic will extract complete 4-byte samples AFTER combining
  if (data.byteLength > 0) {
    dataArray = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  } else {
    dataArray = new Uint8Array(0);
  }
}
```

## Why This Matters

**Per BYTE-ACCUMULATION-LOGIC-COMPREHENSIVE.md:**

> **The Core Issue:** Float32 audio format requires 4 bytes per sample, but TTS services may send chunks of **arbitrary sizes** that are not multiples of 4 bytes.

> **Example Problem:**
> - Cartesia TTS sends a chunk of **1027 bytes**
> - 1027 ÷ 4 = **256.75 samples**
> - This means: **256 complete samples** (1024 bytes) + **3 leftover bytes**
> - Converting misaligned bytes to Float32Array produces **corrupted audio** (NaN, Infinity, out-of-range values)

**Solution:** Accumulate leftover bytes from each chunk and combine them with the next chunk to ensure we only process complete 4-byte samples.

## Impact

**Before Fix:**
- ❌ Bytes were dropped before accumulation
- ❌ Data loss occurred
- ❌ Accumulator never received partial bytes
- ❌ Audio corruption from missing data

**After Fix:**
- ✅ ALL bytes preserved
- ✅ No data loss
- ✅ Proper byte accumulation
- ✅ Complete samples extracted correctly
- ✅ Remainder bytes saved for next chunk

## Testing

**Expected Behavior:**
1. Receive chunk with non-4-byte-aligned size (e.g., 1027 bytes)
2. Preserve all 1027 bytes
3. Combine with accumulator (if any)
4. Extract complete 4-byte samples (e.g., 1024 bytes = 256 samples)
5. Save remainder (e.g., 3 bytes) to accumulator
6. Next chunk combines with accumulator to form complete samples

**Logs to Watch:**
- `[Cartesia TTS] 📦 Received chunk: X bytes (Y remainder) - will accumulate`
- No more "dropped X bytes" warnings
- Accumulator should grow/shrink correctly with remainder bytes

## Related Documentation

- `SOURCE CODE/BYTE-ACCUMULATION-LOGIC-COMPREHENSIVE.md` - Complete byte accumulation guide
- `SOURCE CODE/cartesia-docs.md` - Cartesia TTS requirements
- `FIXES.md` - Master fixes log

## Status

✅ **FIXED** - All bytes now preserved before accumulation

---

*Last Updated: 2025-01-28*  
*Priority: 🔴 CRITICAL*
