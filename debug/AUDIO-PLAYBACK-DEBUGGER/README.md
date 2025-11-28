# Audio Playback Debugger

Comprehensive debugging tool for audio playback issues in end-to-end tests.

## Purpose

This debugger verifies that processed audio files can be played correctly and helps diagnose playback issues.

## Features

- ✅ File existence verification
- ✅ WAV format validation (using ffprobe)
- ✅ Audio content check (detects silence)
- ✅ Multiple playback methods (ffplay, Windows native)
- ✅ Comprehensive diagnostics
- ✅ Detailed error reporting

## Usage

```bash
# Test the processed playback file
node debug/AUDIO-PLAYBACK-DEBUGGER/audio-playback-debugger.js

# Or specify a custom file
node debug/AUDIO-PLAYBACK-DEBUGGER/audio-playback-debugger.js path/to/audio.wav
```

## Tests Performed

1. **File Existence** - Verifies the audio file exists and is readable
2. **WAV Format** - Validates codec, sample rate, channels, bit depth
3. **Audio Content** - Checks that audio is not silent
4. **Playback Methods** - Tests multiple playback methods

## Output

- Console diagnostics with color-coded messages
- JSON report saved to `audio-playback-debug-report-{timestamp}.json`

## Requirements

- FFmpeg (for ffprobe and ffplay)
- Windows (for native player test)

## Integration

This debugger is automatically used by the end-to-end audio test to verify playback functionality.

