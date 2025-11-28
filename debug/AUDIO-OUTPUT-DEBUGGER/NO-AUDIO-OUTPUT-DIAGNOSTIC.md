# No Voice Audio Output - Diagnostic Report

## Issue
No voice audio output when AI responds.

## Audio Flow Path

1. **Cartesia TTS** generates audio → emits `audio-chunk` event
2. **Voice Bridge Service** listens → emits `voice:tts:audio` event
3. **IPC Handler** forwards → sends `cartesia:audio` to renderer
4. **Preload Script** maps → transforms `cartesia:audio` to `voice:tts:audio`
5. **Renderer** receives → calls `playTTSAudio()`
6. **AudioWorklet** processes → plays to speakers

## Potential Issues

### 1. Audio Output Not Initialized
- `setupAudioOutput()` is called lazily in `playTTSAudio()`
- If AudioContext fails to initialize, audio won't play
- Browser autoplay policy might suspend AudioContext

### 2. Event Not Received
- Event forwarding might not be set up
- Preload mapping might be incorrect
- Event listener might not be registered

### 3. Audio Data Format Issue
- Audio data might be in wrong format
- ArrayBuffer transfer might fail
- Float32Array conversion might fail

## Diagnostic Steps

1. Check if `audioOutputContext` is initialized
2. Check if `audioPlaybackNode` is created
3. Check if `voice:tts:audio` events are received
4. Check AudioContext state (suspended/running)
5. Check for console errors

## Quick Fix

Ensure audio output is initialized during app initialization, not lazily.

