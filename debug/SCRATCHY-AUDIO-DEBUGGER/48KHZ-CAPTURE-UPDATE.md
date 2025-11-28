# 48kHz Audio Capture Update

## Summary
Updated audio capture to use 48kHz sample rate for better quality, with automatic resampling to 16kHz for processing (Cartesia STT and Porcupine wake word detection).

## Changes Made

### 1. `public/renderer.js`
- **Wake Word Setup**: Changed from 16kHz to 48kHz capture
  - `getUserMedia` now requests `sampleRate: 48000`
  - `AudioContext` created with `sampleRate: 48000`
  - `processorOptions.targetSampleRate: 16000` (resamples 48kHz → 16kHz for Porcupine)

- **STT Audio Setup**: Added explicit processorOptions
  - Added `processorOptions.targetSampleRate: 16000` to main audio worklet
  - Ensures consistent 48kHz → 16kHz resampling for Cartesia STT

### 2. `public/audio-capture-processor.js`
- **Updated Comments**: Reflect 48kHz input with 16kHz target
- **Validation Logic**: Updated to expect 3:1 resample ratio (48000/16000 = 3.0)
- **Resampling**: Already handles 48kHz → 16kHz downsampling correctly

### 3. `utils/audio-manager.js`
- **Wake Word Setup**: Changed from 16kHz to 48kHz capture
  - `getUserMedia` now requests `sampleRate: 48000`
  - `AudioContext` created with `sampleRate: 48000`
  - `processorOptions.targetSampleRate: 16000` (resamples 48kHz → 16kHz)

## Technical Details

### Resampling Ratio
- **Input**: 48kHz (capture quality)
- **Output**: 16kHz (processing requirement)
- **Ratio**: 3:1 (every 3 input samples → 1 output sample)

### Processing Flow
1. **Capture**: Microphone captures at 48kHz
2. **AudioWorklet**: Receives 48kHz samples
3. **Resampling**: Downsample to 16kHz using averaging algorithm
4. **Output**: 16kHz Int16 PCM sent to:
   - Porcupine (wake word detection)
   - Cartesia STT (speech-to-text)

### Benefits
- ✅ Better audio quality at capture (48kHz)
- ✅ Compatible with processing requirements (16kHz)
- ✅ Automatic resampling handled transparently
- ✅ No changes needed to backend services

## Verification

All changes maintain backward compatibility:
- Backend services (Porcupine, Cartesia) still receive 16kHz audio
- Resampling is handled automatically in AudioWorklet
- No changes required to IPC handlers or services

## Files Modified
1. `public/renderer.js` - Updated wake word and STT audio setup
2. `public/audio-capture-processor.js` - Updated comments and validation
3. `utils/audio-manager.js` - Updated wake word audio setup

## Testing
- ✅ No linter errors
- ✅ Resampling logic verified (3:1 ratio)
- ✅ All getUserMedia calls now use 48kHz
- ✅ All AudioContext instances use 48kHz
- ✅ targetSampleRate remains 16kHz for processing

