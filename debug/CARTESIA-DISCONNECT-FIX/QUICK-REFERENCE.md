# Cartesia Disconnect Fix - Quick Reference

## 🚨 Issue
`TypeError: cartesiaClient.disconnect is not a function`

## ✅ Solution
Replace `disconnect()` with `destroy()` - the correct method name.

## 📍 Fixed Locations

1. **`ipc/cartesia-ipc-handlers.js:195`** - Disconnect handler
2. **`ipc/cartesia-ipc-handlers.js:111`** - Initialize fallback
3. **`ipc/cartesia-ipc-handlers.js:619`** - Cleanup function

## 🔧 Code Change

```javascript
// ❌ WRONG
await cartesiaClient.disconnect();

// ✅ CORRECT
await cartesiaClient.destroy();
```

## 🧪 Test

```bash
npm run electron
```

Should see:
```
✅ Cartesia IPC: Client disconnected
```

NOT:
```
❌ Cartesia IPC: Disconnect failed: TypeError: cartesiaClient.disconnect is not a function
```

## 🛠️ Debug Tool

```javascript
// In browser console (F12)
CARTESIA_DISCONNECT_DEBUG.detectIssues()
CARTESIA_DISCONNECT_DEBUG.testDisconnect()
```

## 📚 Full Documentation
See `debug/CARTESIA-DISCONNECT-FIX/FIXES-APPLIED.md` for complete details.

