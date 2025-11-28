# VAD IPC Handler Duplicate Registration Fix

## Issue
Error: `Attempted to register a second handler for 'vad:enable'`

## Root Cause
VAD handlers were being registered twice - once in early registration and again during service initialization.

## Fix
Implemented two-phase initialization pattern (same as Porcupine/Cartesia) with `handlersRegistered` guard.

## Status
✅ FIXED AND VERIFIED

See `VAD-IPC-FIX-VERIFIED.md` for details.

