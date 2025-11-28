# JARVIS AI Assistant

Advanced AI-powered desktop assistant built with Electron, featuring real-time voice interaction, local LLM processing, and comprehensive system control.

## Features

- **Real-time Voice AI**: Bidirectional voice interaction using Cartesia STT/TTS
- **Local LLM**: Ollama integration for private, on-device AI processing
  - Direct API access via `window.ollamaAPI`
  - Real-time streaming support
  - Model management and switching
- **Agentic AI Framework**: 21 advanced AI patterns (Tool Use, Routing, Planning, Reflection, etc.)
- **Conversational Memory**: Supabase + pgvector for persistent, semantic memory with RAG
  - Full API access via `window.memoryAPI`
  - Automatic conversation storage
  - Vector search and semantic retrieval
- **Smart Home Control**: Google Home integration for device control
- **Multi-Modal Vision**: Screen capture and image analysis using Ollama vision models
- **PC Control**: Comprehensive system control (windows, processes, files, input, power)
- **Wake Word Detection**: Porcupine integration for wake word detection

## Prerequisites

- Node.js 18+
- Ollama installed and running
- Electron 28+

## Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Copy `.env.example` to `.env` and configure:
```bash
cp .env.example .env
```

4. Configure your environment variables in `.env`

## Running

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

## Project Structure

```
├── src/                   # Source code
│   └── main.js            # Electron main process
├── preload.js             # Secure API bridge
├── services/              # Core services
│   ├── ai/               # AI services (Ollama, Agentic Framework)
│   ├── cartesia/          # Voice services (STT/TTS)
│   ├── memory/            # Memory services (Supabase, RAG)
│   ├── system-control/    # System control services
│   ├── google-home/       # Google Home integration
│   └── hardware/          # Hardware services (Porcupine, Screen Capture)
├── ipc/                   # IPC handlers
├── utils/                 # Utilities and helper scripts
│   └── audio/            # Audio processing utilities
├── scripts/               # Build and verification scripts
├── docs/                  # Documentation (organized by category)
│   ├── implementation/   # Implementation guides
│   ├── integrations/     # Integration documentation
│   ├── verification/     # Setup and verification docs
│   └── examples/         # Code examples and usage guides
├── tests/                 # Test files
│   └── assets/           # Test audio files and assets
├── debug/                 # Debugging tools and fixes
├── SOURCE CODE/           # ⚠️ PROTECTED: Source code documentation (DO NOT DELETE)
└── public/                # Renderer process files
```

### ⚠️ Important Rules

**SOURCE CODE Folder Protection**: The `SOURCE CODE/` folder contains critical documentation and system prompts. **NOTHING in this folder should be deleted.** See `SOURCE CODE/README.md` for details.

## Architecture

### Electron Process Model

- **Main Process**: Service initialization, IPC handlers, system integration
- **Renderer Process**: UI rendering, audio capture/playback, user interaction

### Service Initialization Flow

1. Main window creation
2. Service initialization (Ollama, Memory, Cartesia, etc.)
3. IPC handler registration (two-phase: early registration, later injection)
4. Event forwarding setup

## Configuration

See `.env.example` for all available configuration options.

## Documentation

All project documentation is organized in the `docs/` directory:

- **Implementation Guides**: `docs/implementation/` - Technical implementation details
- **Integration Docs**: `docs/integrations/` - Third-party service integrations
- **Verification**: `docs/verification/` - Setup and verification guides
- **Debug Tools**: `debug/` - Debugging utilities and fix documentation

See `docs/README.md` for a complete documentation index.

## Development

### Testing

```bash
# Unit tests
npm test

# Integration tests
npm run test:integration

# Pipeline tests
npm run test:pipeline
```

## License

MIT


