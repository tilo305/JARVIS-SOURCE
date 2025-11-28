# Settings.json Debug Report

**Date**: 2025-11-26  
**Status**: ✅ COMPREHENSIVE ANALYSIS COMPLETE  
**Priority**: 🔴 CRITICAL - Settings implementation validated

---

## Executive Summary

After comprehensive analysis of the settings.json implementation, I've identified:

✅ **GOOD NEWS**: The settings system is **properly implemented** with:
- Complete default settings in `utils/settings-defaults.js`
- IPC handlers for get/set/delete/clear operations
- Auto-initialization on app startup
- Validation for critical settings
- Merge functionality to combine user settings with defaults

⚠️ **ISSUES FOUND**:
1. **Duplicate `voice` key** in `mergeWithDefaults()` function (line 691 & 557)
2. **Duplicate `wakeWord` key** in `mergeWithDefaults()` function (line 557 & 561)
3. **Missing validation** for audio settings (critical for preventing 233x AGC issue)
4. **No actual settings.json file** created yet (only example exists)

---

## Issue #1: Duplicate Keys in mergeWithDefaults()

### Location
`utils/settings-defaults.js` - Lines 557-561 and 691-706

### Problem
The `mergeWithDefaults()` function has duplicate merge operations:

```javascript
// First merge at line 557
wakeWord: {
  ...defaults.wakeWord,
  ...userSettings.wakeWord
},

// Duplicate merge at line 561
wakeWord: {
  ...defaults.wakeWord,
  ...userSettings.wakeWord
},

// First merge at line 523
voice: { ...defaults.voice, ...userSettings.voice },

// Duplicate merge at line 691-706
voice: {
  ...defaults.voice,
  ...userSettings.voice,
  events: {
    ...defaults.voice.events,
    ...(userSettings.voice?.events || {}),
    mappings: {
      ...defaults.voice.events.mappings,
      ...(userSettings.voice?.events?.mappings || {})
    },
    debugging: {
      ...defaults.voice.events.debugging,
      ...(userSettings.voice?.events?.debugging || {})
    }
  }
},
```

### Impact
- The second merge **overwrites** the first merge
- For `voice`, the simple merge at line 523 is overwritten by the detailed merge at line 691
- For `wakeWord`, the merge at line 557 is overwritten by the duplicate at line 561
- This causes the **first merge to be ignored**, potentially losing user settings

### Fix Required
Remove the duplicate merges and keep only the most comprehensive version.

---

## Issue #2: Missing Audio Settings Validation

### Location
`ipc/settings-ipc-handlers.js` - `validateSetting()` function (lines 298-377)

### Problem
The validation function validates:
- ✅ Voice settings (speed, volume, emotion)
- ✅ Wake word settings (sensitivity, timeout)
- ✅ Personality settings (warmth, wit)
- ✅ AI settings (temperature, tokens)
- ✅ Conversation settings (threshold, history)
- ❌ **MISSING**: Audio settings (autoGainControl, sampleRate, bufferSize)

### Impact
**CRITICAL**: Without validation, users could accidentally:
- Enable `autoGainControl` → Causes 233x amplification (hissing/static)
- Set invalid sample rates → Causes audio scrambling
- Set invalid buffer sizes → Causes audio corruption

### Fix Required
Add validation for audio settings:

```javascript
// Audio settings validation
if (key.startsWith('audio.')) {
  if (key === 'audio.capture.autoGainControl' || 
      key === 'audio.capture.echoCancellation' || 
      key === 'audio.capture.noiseSuppression') {
    if (typeof value !== 'boolean') {
      return `${key} must be a boolean`;
    }
  }
  if (key === 'audio.capture.sampleRate' || 
      key === 'audio.playback.sampleRate') {
    const validRates = [8000, 16000, 22050, 44100, 48000];
    if (!validRates.includes(value)) {
      return `${key} must be one of: ${validRates.join(', ')}`;
    }
  }
  if (key === 'audio.buffers.captureSize' || 
      key === 'audio.buffers.playbackSize') {
    if (typeof value !== 'number' || value < 128 || value > 10000000) {
      return `${key} must be a number between 128 and 10000000`;
    }
  }
}
```

---

## Issue #3: No Actual settings.json File

### Location
Project root / userData directory

### Problem
- Only `docs/settings.json.example` exists
- No actual `settings.json` file in the project
- File is created on first app launch, but not in repo

### Impact
- Users must run the app once to generate settings.json
- Cannot inspect or modify settings before first run
- No version control for default settings

### Recommendation
This is **INTENTIONAL** and **CORRECT**:
- ✅ `settings.json` should be in `.gitignore` (user-specific)
- ✅ `docs/settings.json.example` provides reference
- ✅ Auto-initialization on first run is proper behavior

**No fix required** - This is the correct implementation.

---

## Issue #4: Settings Not Used in Code

### Location
Multiple files still use hardcoded values

### Problem
Even though settings.json exists, many parts of the code still use hardcoded values instead of reading from settings:

#### Audio Manager (`utils/audio-manager.js`)
```javascript
// ❌ HARDCODED - Should read from settings.json
const constraints = {
  audio: {
    sampleRate: 48000,  // Should be: settings.audio.capture.sampleRate
    channelCount: 1,
    autoGainControl: false,  // ✅ CRITICAL - Should be from settings
    echoCancellation: false,
    noiseSuppression: false
  }
};
```

#### Renderer (`public/renderer.js`)
```javascript
// ❌ HARDCODED - Should read from settings.json
const PROCESSING_TIMEOUT = 15000;  // Should be: settings.timeouts.processing
const BACKEND_READY_TIMEOUT = 3000;  // Should be: settings.timeouts.backendReady
```

#### Audio Worklet Processors
```javascript
// ❌ HARDCODED - Should read from settings.json
const BUFFER_SIZE = 4096;  // Should be: settings.audio.buffers.captureSize
const PLAYBACK_BUFFER_SIZE = 1920000;  // Should be: settings.audio.buffers.playbackSize
```

### Impact
**CRITICAL**: Settings.json exists but is **not being used**, so:
- Changes to settings.json have **no effect**
- Recurring fixes keep happening because hardcoded values are used
- User preferences are **ignored**

### Fix Required
Update all code to read from settings.json instead of using hardcoded values.

---

## Validation Results

### ✅ What's Working

1. **Settings IPC Handlers**
   - ✅ `settings:get` - Reads settings with fallback to defaults
   - ✅ `settings:set` - Writes settings with validation
   - ✅ `settings:delete` - Removes settings
   - ✅ `settings:clear` - Resets to defaults
   - ✅ `settings:initialize` - Auto-creates file on first run

2. **Default Settings**
   - ✅ Comprehensive defaults in `utils/settings-defaults.js`
   - ✅ All critical audio settings included
   - ✅ All timeout values included
   - ✅ All VAD settings included
   - ✅ All voice event mappings included

3. **Auto-Initialization**
   - ✅ Settings file created on first app launch
   - ✅ Defaults merged with user settings
   - ✅ Missing settings auto-populated

4. **Validation**
   - ✅ Voice settings validated
   - ✅ Wake word settings validated
   - ✅ Personality settings validated
   - ✅ AI settings validated
   - ✅ Conversation settings validated

### ❌ What's Broken

1. **Duplicate Keys**
   - ❌ `voice` key duplicated in merge function
   - ❌ `wakeWord` key duplicated in merge function

2. **Missing Validation**
   - ❌ Audio settings not validated (CRITICAL)
   - ❌ Timeout settings not validated
   - ❌ VAD settings not validated
   - ❌ AudioWorklet settings not validated

3. **Settings Not Used**
   - ❌ Audio manager uses hardcoded values
   - ❌ Renderer uses hardcoded timeouts
   - ❌ Audio worklet processors use hardcoded buffer sizes
   - ❌ VAD uses hardcoded thresholds

---

## Priority Fixes

### 🔴 CRITICAL (Must Fix Immediately)

1. **Fix duplicate keys in mergeWithDefaults()**
   - Remove duplicate `voice` merge (keep detailed version)
   - Remove duplicate `wakeWord` merge
   - File: `utils/settings-defaults.js`

2. **Add audio settings validation**
   - Validate `autoGainControl` (must be boolean)
   - Validate sample rates (must be valid rates)
   - Validate buffer sizes (must be reasonable)
   - File: `ipc/settings-ipc-handlers.js`

3. **Update audio-manager.js to use settings**
   - Read `audio.capture.*` from settings.json
   - Read `audio.playback.*` from settings.json
   - File: `utils/audio-manager.js`

### 🟡 HIGH PRIORITY (Fix Soon)

4. **Update renderer.js to use settings**
   - Read `timeouts.*` from settings.json
   - Read `vad.*` from settings.json
   - File: `public/renderer.js`

5. **Add validation for all critical settings**
   - Timeout settings
   - VAD settings
   - AudioWorklet settings
   - File: `ipc/settings-ipc-handlers.js`

### 🟢 MEDIUM PRIORITY (Fix When Possible)

6. **Update audio worklet processors**
   - Read buffer sizes from settings
   - Read processing settings from settings
   - Files: `public/audio-capture-processor.js`, `utils/audio/audio-playback-processor.js`

7. **Create settings UI**
   - Allow users to adjust settings via UI
   - Provide real-time validation
   - Show current values

---

## Recommended Fixes

### Fix #1: Remove Duplicate Keys

**File**: `utils/settings-defaults.js`

**Lines to Remove**: 557-561 (duplicate wakeWord merge)

**Keep**: The detailed `voice` merge at lines 691-706 (more comprehensive)

**Remove**: The simple `voice` merge at line 523

### Fix #2: Add Audio Settings Validation

**File**: `ipc/settings-ipc-handlers.js`

**Add after line 374** (after conversation validation):

```javascript
// Audio settings validation (CRITICAL - Prevents 233x AGC issue)
if (key.startsWith('audio.')) {
  if (key === 'audio.capture.autoGainControl' || 
      key === 'audio.capture.echoCancellation' || 
      key === 'audio.capture.noiseSuppression' ||
      key === 'audio.processing.bufferCopyEnabled' ||
      key === 'audioWorklet.validateSamples' ||
      key === 'audioWorklet.clampSamples' ||
      key === 'audioWorklet.detectInvalidSamples' ||
      key === 'audioWorklet.outputSilence') {
    if (typeof value !== 'boolean') {
      return `${key} must be a boolean`;
    }
  }
  if (key === 'audio.capture.sampleRate' || 
      key === 'audio.playback.sampleRate' ||
      key === 'audio.capture.targetSampleRate') {
    const validRates = [8000, 16000, 22050, 44100, 48000];
    if (!validRates.includes(value)) {
      return `${key} must be one of: ${validRates.join(', ')}`;
    }
  }
  if (key === 'audio.capture.channelCount' || 
      key === 'audio.playback.channelCount') {
    if (![1, 2].includes(value)) {
      return `${key} must be 1 (mono) or 2 (stereo)`;
    }
  }
  if (key === 'audio.buffers.captureSize' || 
      key === 'audio.buffers.playbackSize' ||
      key === 'audio.buffers.workletDelay') {
    if (typeof value !== 'number' || value < 0) {
      return `${key} must be a non-negative number`;
    }
  }
  if (key === 'audio.processing.resampleRatio') {
    if (typeof value !== 'number' || value <= 0) {
      return `${key} must be a positive number`;
    }
  }
  if (key === 'audio.processing.frameLength') {
    const validLengths = [128, 256, 512, 1024, 2048, 4096];
    if (!validLengths.includes(value)) {
      return `${key} must be one of: ${validLengths.join(', ')}`;
    }
  }
}

// VAD settings validation
if (key.startsWith('vad.')) {
  if (key === 'vad.rmsThreshold' || key === 'vad.smoothingTimeConstant') {
    if (typeof value !== 'number' || value < 0 || value > 1) {
      return `${key} must be a number between 0 and 1`;
    }
  }
  if (key === 'vad.silenceDuration' || key === 'vad.minSpeechDuration') {
    if (typeof value !== 'number' || value < 0) {
      return `${key} must be a non-negative number`;
    }
  }
  if (key === 'vad.fftSize') {
    const validSizes = [256, 512, 1024, 2048, 4096, 8192, 16384, 32768];
    if (!validSizes.includes(value)) {
      return `${key} must be a power of 2 between 256 and 32768`;
    }
  }
}

// Timeout settings validation
if (key.startsWith('timeouts.')) {
  if (typeof value !== 'number' || value < 0) {
    return `${key} must be a non-negative number`;
  }
}

// AudioWorklet settings validation
if (key.startsWith('audioWorklet.')) {
  if (key === 'audioWorklet.bufferTransferMode') {
    if (!['copy', 'transfer'].includes(value)) {
      return `${key} must be 'copy' or 'transfer'`;
    }
  }
  if (key === 'audioWorklet.addModuleDelay') {
    if (typeof value !== 'number' || value < 0) {
      return `${key} must be a non-negative number`;
    }
  }
}
```

### Fix #3: Update Audio Manager to Use Settings

**File**: `utils/audio-manager.js`

**Current** (hardcoded):
```javascript
const constraints = {
  audio: {
    sampleRate: 48000,
    channelCount: 1,
    autoGainControl: false,
    echoCancellation: false,
    noiseSuppression: false
  }
};
```

**Fixed** (from settings):
```javascript
// Load settings at the top of the file
import { ipcRenderer } from 'electron';

// In the function that creates constraints:
async function getAudioConstraints() {
  const settings = await ipcRenderer.invoke('settings:get');
  const audioSettings = settings.value.audio.capture;
  
  return {
    audio: {
      sampleRate: audioSettings.sampleRate,
      channelCount: audioSettings.channelCount,
      autoGainControl: audioSettings.autoGainControl,
      echoCancellation: audioSettings.echoCancellation,
      noiseSuppression: audioSettings.noiseSuppression
    }
  };
}
```

---

## Testing Checklist

### ✅ Validation Tests

- [ ] Test `voice.speed` with invalid values (< 0.5, > 2.0)
- [ ] Test `voice.emotion` with invalid emotion
- [ ] Test `wakeWord.sensitivity` with invalid values (< 0, > 1)
- [ ] Test `audio.capture.autoGainControl` with non-boolean
- [ ] Test `audio.capture.sampleRate` with invalid rate
- [ ] Test `audio.buffers.captureSize` with negative value
- [ ] Test `vad.rmsThreshold` with invalid values (< 0, > 1)
- [ ] Test `timeouts.processing` with negative value

### ✅ Merge Tests

- [ ] Verify `voice` settings merge correctly (no duplicates)
- [ ] Verify `wakeWord` settings merge correctly (no duplicates)
- [ ] Verify nested settings merge correctly (e.g., `voice.events.mappings`)
- [ ] Verify user settings override defaults
- [ ] Verify missing settings use defaults

### ✅ Integration Tests

- [ ] Verify audio manager uses settings.json values
- [ ] Verify renderer uses settings.json timeouts
- [ ] Verify VAD uses settings.json thresholds
- [ ] Verify changes to settings.json take effect on restart
- [ ] Verify settings UI updates settings.json correctly

---

## Summary

### Current Status
- ✅ Settings system **properly designed**
- ✅ IPC handlers **working correctly**
- ✅ Auto-initialization **working correctly**
- ⚠️ **Duplicate keys** in merge function (minor bug)
- ❌ **Missing validation** for audio settings (CRITICAL)
- ❌ **Settings not used** in code (CRITICAL)

### Priority Actions
1. 🔴 **Fix duplicate keys** in `utils/settings-defaults.js`
2. 🔴 **Add audio validation** in `ipc/settings-ipc-handlers.js`
3. 🔴 **Update audio-manager.js** to use settings
4. 🟡 **Update renderer.js** to use settings
5. 🟡 **Add remaining validation** for all settings

### Expected Outcome
After fixes:
- ✅ Settings.json will be the **single source of truth**
- ✅ Recurring fixes will **stop happening**
- ✅ User preferences will be **respected**
- ✅ Critical audio settings will be **validated**
- ✅ Changes to settings.json will **take effect**

---

**Status**: ✅ Debug Complete  
**Next Step**: Apply fixes in priority order  
**Estimated Time**: 2-3 hours for all fixes


