# 📁 Project Structure & File Location Guide

**Based on:** `SOURCE CODE/CURSOR RULES.md` + Project Structure  
**Last Updated:** 2025-11-27

This guide shows **WHERE** every file should be saved according to CURSOR RULES.md and the project's organization standards.

---

## 🎯 Root Level Files (Project Root)

These files go directly in the project root directory:

### Configuration Files
```
/
├── .cursorrules          # ✅ Project-specific rules (create per CURSOR RULES.md Solution 4)
├── .env                  # Environment variables (API keys, secrets)
├── .env.example          # Template for .env file
├── .gitignore           # Git ignore rules
├── .gitattributes       # Git attributes
├── .npmrc               # NPM configuration
├── package.json         # Node.js dependencies and scripts
├── package-lock.json    # Locked dependency versions
├── eslint.config.js     # ESLint configuration
└── jest.config.js       # Jest test configuration
```

### Documentation Files
```
/
├── README.md            # Main project documentation
├── FIXES.md             # ✅ Fixed issues log (per CURSOR RULES.md Solution 7)
├── CHANGELOG.md         # Version history (optional)
└── LICENSE              # License file
```

### Electron Entry Points
```
/
├── preload.cjs          # Preload script (CJS format)
└── preload.js           # Preload script (ESM format - for minimal version)
```

---

## 📂 Source Code Folders

### `src/` - Main Application Source
```
src/
├── main.js              # ⚠️ Electron main process (CRITICAL - rarely edit directly)
├── main-minimal.js      # Minimal test version
├── preload.cjs          # Preload script (duplicate/backup)
├── preload.js           # Preload script (ESM)
├── preload.d.ts         # TypeScript definitions
└── services/            # Service initialization (if needed)
```

**Rules:**
- ⚠️ **DO NOT edit `src/main.js` directly** unless absolutely necessary
- Use IPC handler modules in `ipc/` instead
- See `docs/CONTRIBUTING.md` for details

---

## 🔌 IPC Handlers

### `ipc/` - Inter-Process Communication Handlers
```
ipc/
├── index.js                    # Main IPC registry (registers all handlers)
├── ipc-utils.js                # IPC utility functions
├── settings-ipc-handlers.js    # Settings management
├── ollama-ipc-handlers.js      # Ollama AI service
├── cartesia-ipc-handlers.js    # Voice services (STT/TTS)
├── vad-ipc-handlers.js         # Voice Activity Detection
├── system-control-ipc-handlers.js  # System control
├── vision-ipc-handlers.js      # Vision/image processing
├── voice-bridge-ipc-handlers.js    # Voice bridge
├── porcupine-ipc-handlers.js   # Wake word detection
├── supabase-ipc-handlers.js    # Database/memory
├── google-home-ipc-handlers.js # Google Home integration
├── mcp-ipc-handlers.js         # MCP servers
├── docker-desktop-ipc-handlers.js  # Docker Desktop
├── blender-ipc-handlers.js     # Blender integration
└── config-ipc-handlers.js      # Configuration
```

**Naming Convention:** `*-ipc-handlers.js`

---

## 🛠️ Services

### `services/` - Core Service Implementations
```
services/
├── ai/                  # AI services
│   ├── ollama-service.js
│   ├── agentic-framework.js
│   └── ...
├── cartesia/            # Voice services (STT/TTS)
├── memory/              # Memory services (Supabase, RAG)
├── system-control/      # System control services
├── google-home/         # Google Home integration
├── hardware/            # Hardware services (Porcupine, Screen Capture)
└── mcp/                 # MCP server management
```

---

## 🎨 Frontend/Renderer

### `public/` - Renderer Process Files (UI)
```
public/
├── index.html           # Main HTML file
├── renderer.js          # Renderer process JavaScript
├── styles.css           # Stylesheet
├── Ironman_web_optimized.mp4  # Video asset
├── debuggers/           # Debugger tools
│   ├── console-error-debugger.js
│   ├── enhanced-analyzer.js
│   ├── error-fixer.js
│   └── ...
├── js/                  # Additional JavaScript files
│   └── ...
├── utils/               # Frontend utilities
│   └── ...
├── audio-capture-processor.js   # Audio capture
└── audio-playback-processor.js  # Audio playback
```

---

## 📚 Documentation

### `docs/` - All Project Documentation
```
docs/
├── README.md                    # Documentation index
├── CONTRIBUTING.md              # How to contribute
├── settings.json.example        # Settings template
├── implementation/              # Implementation guides
│   └── ...
├── integrations/                # Integration documentation
│   └── ...
├── verification/                # Setup and verification docs
│   └── ...
├── examples/                    # Code examples
│   └── ...
└── screenshots/                 # Documentation screenshots
    └── ...
```

**Rules:**
- ✅ Verification docs go in `docs/verification/`
- ✅ Screenshots go in `docs/screenshots/`
- ✅ Implementation guides go in `docs/implementation/`

---

## 🐛 Debug & Fixes

### `debug/` - Debugging Tools and Fix Documentation
```
debug/
├── [ISSUE-NAME]/                # Issue-specific folders
│   ├── FIXES-APPLIED.md         # Fix documentation
│   ├── *-FIX-100-PERCENT.md     # Complete fix documentation
│   └── ...
├── QUICK-REFERENCE-FIXES.md     # Quick access to all fixes
└── ...
```

**Naming Convention:**
- Fix docs: `FIXES-APPLIED.md` or `*-FIX-100-PERCENT.md`
- Issue folders: `[ISSUE-NAME]/` (e.g., `AUDIO-FIX/`, `IPC-FIX/`)

---

## 🔒 Protected Content

### `SOURCE CODE/` - ⚠️ PROTECTED - Source Code Documentation
```
SOURCE CODE/
├── README.md                    # Protection rules
├── audio-source-code.md
├── backend-source-code.md
├── cartesia-source-code.md
├── electron-source-code.md
├── frontend-source-code.md
├── mcp-source-code.md
├── nodejs-source-code.md
├── ollama-source-code.md
├── supabase-source-code.md
├── system-prompts.md
├── ui-source-code.md
├── vad-source-code.md
├── wake-word-source-code.md
└── ...
```

**⚠️ CRITICAL RULES:**
- ❌ **NEVER DELETE** files from this folder
- ✅ Files can be **updated** and **modified**
- ✅ New files can be **added**
- This folder contains critical documentation and system prompts

**File Naming:** All files use **kebab-case** (e.g., `pc-control-stack.md`)

---

## 🧪 Testing

### `tests/` - Test Files
```
tests/
├── assets/              # Test audio files and assets
└── *.test.js           # Test files
```

---

## 🛠️ Utilities & Scripts

### `utils/` - Utility Functions
```
utils/
├── settings-defaults.js     # Settings defaults and validation
├── error-logger.js          # Error logging utility
├── audio/                   # Audio processing utilities
└── ...                      # Other utilities
```

### `scripts/` - Build and Verification Scripts
```
scripts/
├── verify-all-fixes.js              # Verify all fixes
├── validate-main.js                 # Validate main.js
├── restore-main.js                  # Restore main.js from backup
├── verify-all-ipcs.js               # Verify IPC handlers
├── organize-source-code-files.js    # Organize SOURCE CODE files
└── ...                              # Other scripts
```

---

## 🔗 Integrations

### `integrations/` - Integration Services
```
integrations/
├── blender-service.js
└── docker-desktop-service.js
```

### `mcp-servers/` - MCP Server Implementations
```
mcp-servers/
├── README.md
├── docker-desktop/
├── gmail/
└── yahoo-fantasy/
```

---

## 💾 Backup & Storage

### Backup Directory (from CURSOR RULES.md Solution 10)
```
backups/                   # ✅ Create this for automatic backups
└── YYYYMMDD_HHMMSS/      # Timestamped backup folders
    └── src/              # Backed up source files
```

**How to Use:**
- Create backup script: `scripts/backup.sh` or `scripts/backup.js`
- Run automatically via cron job or scheduled task
- Format: `backups/YYYYMMDD_HHMMSS/`

---

## 📝 Logs

### `logs/` - Application Logs
```
logs/
└── app.log                # Application log file
```

---

## 📋 Quick Reference: Where to Save What

| File Type | Location | Notes |
|-----------|----------|-------|
| **Project Rules** | `/.cursorrules` | Root level |
| **Fixed Issues Log** | `/FIXES.md` | Root level |
| **IPC Handlers** | `ipc/*-ipc-handlers.js` | Must follow naming convention |
| **Services** | `services/[category]/` | Organized by category |
| **Frontend UI** | `public/` | Renderer process files |
| **Documentation** | `docs/` | Organized by category |
| **Debug/Fix Docs** | `debug/[ISSUE-NAME]/` | One folder per issue |
| **Source Docs** | `SOURCE CODE/` | ⚠️ PROTECTED - never delete |
| **Tests** | `tests/` | Test files and assets |
| **Scripts** | `scripts/` | Build/verification scripts |
| **Utilities** | `utils/` | Helper functions |
| **Backups** | `backups/YYYYMMDD_HHMMSS/` | Timestamped folders |
| **Logs** | `logs/` | Application logs |
| **Config** | `/` (root) | `.env`, `.cursorrules`, etc. |

---

## ✅ Saving Checklist (from CURSOR RULES.md)

### After Every Change:

1. ✅ **Save the file** (Ctrl+S / Cmd+S)
2. ✅ **Verify location** - Is it in the correct folder?
3. ✅ **Check Git status** - `git status`
4. ✅ **Commit immediately** - `git commit -m "Fix: [description]"`
5. ✅ **Document in FIXES.md** (if it's a fix)

### File-Specific Rules:

- **`.cursorrules`** → Save in root (`/`)
- **`FIXES.md`** → Save in root (`/`)
- **IPC handlers** → Save in `ipc/` with `*-ipc-handlers.js` naming
- **Debug docs** → Save in `debug/[ISSUE-NAME]/`
- **Documentation** → Save in `docs/[category]/`
- **SOURCE CODE docs** → Save in `SOURCE CODE/` (never delete)

---

## 🚫 What NOT to Do

1. ❌ **Don't delete** files from `SOURCE CODE/` folder
2. ❌ **Don't edit** `src/main.js` directly (use IPC handlers instead)
3. ❌ **Don't save** files to wrong locations (check this guide)
4. ❌ **Don't commit** without saving first
5. ❌ **Don't mix** file naming conventions (use kebab-case)

---

## 📖 Related Documentation

- **CURSOR RULES.md** → `SOURCE CODE/CURSOR RULES.md` (how to save)
- **CONTRIBUTING.md** → `docs/CONTRIBUTING.md` (contribution guidelines)
- **ORGANIZATION_SUMMARY.md** → `docs/ORGANIZATION_SUMMARY.md` (project organization)
- **README.md** → `/README.md` (project overview)

---

**Remember:** The goal is to keep everything organized and easily findable. When in doubt, check this guide or the related documentation files!

