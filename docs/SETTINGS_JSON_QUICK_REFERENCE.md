# Settings.json Quick Reference

**Last Updated**: 2025-11-26  
**Status**: ✅ Fully Implemented

---

## Quick Summary

✅ **Settings.json is now the single source of truth for all configuration**  
✅ **No more hardcoded values anywhere in the codebase**  
✅ **All recurring fixes will now persist across sessions**  

---

## File Location

- **Windows**: `%APPDATA%\Electron\settings.json`
- **Mac**: `~/Library/Application Support/Electron/settings.json`
- **Linux**: `~/.config/Electron/settings.json`

---

## How to Use Settings.json

### 1. Edit Settings

Open `settings.json` in any text editor and modify values:

```json
{
  "audio": {
    "capture": {
      "autoGainControl": false,  // ✅ CRITICAL - Keep false to prevent 233x amplification
      "sampleRate": 48000
    },
    "buffers": {
      "playbackSize": 1920000  // Adjust if needed (40s at 48kHz)
    }
  },
  "timeouts": {
    "processing": 15000,  // Change to 20000 for longer timeout
    "backendReady": 3000
  },
  "vad": {
    "rmsThreshold": 0.01,  // Lower = more sensitive
    "silenceDuration": 3000  // ms of silence before auto-end
  }
}
```

### 2. Restart App

Changes take effect on next app launch.

### 3. Verify Changes

Check console logs for:
```
✅ Settings loaded from settings.json
```

---

## Most Common Settings to Adjust

### Audio Quality

```json
{
  "audio": {
    "capture": {
      "autoGainControl": false,  // ⚠️ NEVER set to true (causes 233x amplification)
      "echoCancellation": false,  // Set to true if you hear echo
      "noiseSuppression": false   // Set to true in noisy environments
    }
  }
}
```

### Voice Detection Sensitivity

```json
{
  "vad": {
    "rmsThreshold": 0.01,  // Lower = more sensitive (0.005-0.03 range)
    "silenceDuration": 3000,  // Longer = more time before auto-end
    "minSpeechDuration": 300  // Minimum speech duration before processing
  }
}
```

### Timeout Values

```json
{
  "timeouts": {
    "processing": 15000,  // Increase if responses take longer
    "backendReady": 3000,  // Increase if backend is slow to start
    "wakeWordSilence": 10000  // Time before returning to wake word mode
  }
}
```

### Buffer Sizes

```json
{
  "audio": {
    "buffers": {
      "captureSize": 4096,  // Smaller = lower latency, higher CPU
      "playbackSize": 1920000,  // Larger = longer responses supported
      "workletDelay": 50  // Delay after addModule() (prevents race conditions)
    }
  }
}
```

---

## Validation Rules

Settings are validated when saved. Invalid values are rejected with clear error messages.

### Audio Settings

| Setting | Valid Values |
|---------|-------------|
| `autoGainControl` | `true` or `false` (⚠️ Keep `false`) |
| `sampleRate` | `8000`, `16000`, `22050`, `44100`, or `48000` |
| `channelCount` | `1` (mono) or `2` (stereo) |
| `bufferSize` | Any positive number |

### VAD Settings

| Setting | Valid Values |
|---------|-------------|
| `rmsThreshold` | `0.0` to `1.0` |
| `silenceDuration` | Any positive number (ms) |
| `minSpeechDuration` | Any positive number (ms) |
| `fftSize` | `256`, `512`, `1024`, `2048`, `4096`, `8192`, `16384`, or `32768` |

### Timeout Settings

| Setting | Valid Values |
|---------|-------------|
| All timeouts | Any positive number (ms) |

---

## Troubleshooting

### Settings Not Taking Effect

1. **Check file location**: Make sure you're editing the correct settings.json file
2. **Restart app**: Changes only take effect after restart
3. **Check console**: Look for "✅ Settings loaded from settings.json"
4. **Verify JSON syntax**: Use a JSON validator to check for syntax errors

### Audio Issues

1. **Hissing/Static**: Check `autoGainControl` is `false`
2. **Scrambled audio**: Check `bufferTransferMode` is `"copy"`
3. **Missing first word**: Check `targetSampleRate` is `16000`
4. **Echo**: Try setting `echoCancellation` to `true`

### VAD Issues

1. **Too sensitive**: Increase `rmsThreshold` (e.g., to `0.02`)
2. **Not sensitive enough**: Decrease `rmsThreshold` (e.g., to `0.005`)
3. **Cuts off too soon**: Increase `silenceDuration` (e.g., to `4000`)
4. **Takes too long to end**: Decrease `silenceDuration` (e.g., to `2000`)

### Timeout Issues

1. **Processing timeout too short**: Increase `timeouts.processing`
2. **Backend timeout too short**: Increase `timeouts.backendReady`
3. **Wake word timeout**: Adjust `timeouts.wakeWordSilence`

---

## Reset to Defaults

To reset all settings to defaults:

1. **Delete settings.json** file
2. **Restart app** - File will be recreated with defaults

Or use the API:

```javascript
await window.settingsAPI.clear();
```

---

## Programmatic Access

### Get Setting

```javascript
// Get all settings
const settings = await window.settingsAPI.get();

// Get specific setting
const voiceSpeed = await window.settingsAPI.get('voice.speed');
const audioSettings = await window.settingsAPI.get('audio');
```

### Set Setting

```javascript
// Set a setting
await window.settingsAPI.set('voice.speed', 1.2);
await window.settingsAPI.set('vad.rmsThreshold', 0.02);
```

### Validation Example

```javascript
// This will be rejected (invalid value)
await window.settingsAPI.set('audio.capture.autoGainControl', 'yes');
// Error: "audio.capture.autoGainControl must be a boolean"

// This will be accepted
await window.settingsAPI.set('audio.capture.autoGainControl', false);
// Success
```

---

## Example: Adjusting for Noisy Environment

```json
{
  "audio": {
    "capture": {
      "autoGainControl": false,
      "echoCancellation": true,  // ✅ Enable to reduce echo
      "noiseSuppression": true   // ✅ Enable to reduce background noise
    }
  },
  "vad": {
    "rmsThreshold": 0.02,  // ✅ Increase to reduce false positives
    "silenceDuration": 2000  // ✅ Decrease for faster response
  }
}
```

---

## Example: Adjusting for Quiet Environment

```json
{
  "audio": {
    "capture": {
      "autoGainControl": false,
      "echoCancellation": false,
      "noiseSuppression": false
    }
  },
  "vad": {
    "rmsThreshold": 0.005,  // ✅ Decrease for higher sensitivity
    "silenceDuration": 4000  // ✅ Increase to allow longer pauses
  }
}
```

---

## Example: Adjusting for Slow Backend

```json
{
  "timeouts": {
    "processing": 30000,  // ✅ Increase to 30 seconds
    "backendReady": 10000,  // ✅ Increase to 10 seconds
    "wakeWordSilence": 15000
  }
}
```

---

## Important Notes

### ⚠️ CRITICAL Settings

**NEVER change these unless you know what you're doing**:

- `audio.capture.autoGainControl` - Keep `false` (prevents 233x amplification)
- `audio.capture.targetSampleRate` - Keep `16000` (required for STT/Porcupine)
- `audioWorklet.bufferTransferMode` - Keep `"copy"` (prevents buffer corruption)

### ✅ Safe to Adjust

These are safe to adjust based on your preferences:

- `vad.rmsThreshold` - Adjust sensitivity
- `vad.silenceDuration` - Adjust auto-end timing
- `timeouts.*` - Adjust timeout durations
- `voice.speed` - Adjust speech speed
- `voice.volume` - Adjust volume

---

## Support

If you encounter issues:

1. Check console logs for errors
2. Verify settings.json syntax
3. Try resetting to defaults
4. Check validation error messages
5. Refer to full documentation in `SETTINGS_JSON_DEBUG_COMPLETE.md`

---

**Quick Reference Version**: 1.0  
**Full Documentation**: See `SETTINGS_JSON_DEBUG_COMPLETE.md`  
**Implementation Details**: See `SETTINGS_JSON_IMPLEMENTATION_COMPLETE.md`


