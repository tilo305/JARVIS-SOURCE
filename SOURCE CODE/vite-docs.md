# JARVIS ETERNITY - Vite Documentation

## 🚨 CRITICAL: MANDATORY RESEARCH PROTOCOL (MUST READ FIRST)

### BEFORE USING THIS DOCUMENTATION, YOU MUST:

#### 1. COMPREHENSIVE RESEARCH ON VITE.DEV (MANDATORY FIRST STEP)
- **ALWAYS** start by doing comprehensive research on: **https://vite.dev/**
- This is the **official Vite documentation** from the Vite team
- Covers Vite fundamentals, configuration, plugins, build process, and development server
- Essential for understanding Vite architecture before diving into this project-specific guide
- **THIS MUST BE DONE FIRST** before using any content from this document

#### 2. THEN RESEARCH THIS DOCUMENT
- After researching vite.dev, read this document thoroughly
- This document is **Vite project-specific** for the JARVIS desktop application
- Covers project-specific patterns, configurations, and Electron integration
- Both documents are complementary and should be used together

#### 3. RESEARCH HIERARCHY
```
1. https://vite.dev/ (FIRST - Official Vite documentation)
   ↓
2. This document (Project-specific Vite implementation)
   ↓
3. Related service docs (Electron, React, Three.js, etc.)
```

#### 4. WHY THIS ORDER MATTERS
- **vite.dev** teaches Vite fundamentals (dev server, HMR, build process, plugins)
- **This document** teaches project-specific implementation and Electron integration
- Understanding Vite fundamentals first makes project implementation much easier to grasp
- Prevents confusion between general Vite and project-specific patterns

### ⚠️ CRITICAL WARNINGS
- **DO NOT** skip researching vite.dev - it's essential foundational knowledge
- **DO NOT** confuse Vite dev server with Electron's file:// protocol
- **ALWAYS** verify which version of Vite you're working with (this project uses Vite 7.2.2+)
- **CHECK** the project structure to confirm Vite configuration and React plugin setup

---

## Overview

Vite is a modern build tool and development server designed to enhance the frontend development experience by leveraging native ES modules and modern browser capabilities. Created by Evan You, the author of Vue.js, Vite offers a fast and efficient environment for building web applications.

**In JARVIS ETERNITY**, Vite is used to:
- Build React Three Fiber components for the Iron Man hologram UI
- Provide fast HMR during development
- Bundle and optimize production builds for Electron renderer process
- Handle static assets and module resolution
- Support TypeScript, JSX, and modern JavaScript features

---

## What Is Vite?

Vite (French for "fast", pronounced `/vit/`) is a next-generation frontend build tool that significantly improves the development experience. Unlike traditional bundlers that bundle everything upfront, Vite takes advantage of native ES modules in the browser.

### Key Philosophy

**Development Mode:**
- Serves source files directly over native ES modules
- Only transforms files on-demand when requested
- Provides instant server start regardless of project size
- Lightning-fast HMR (Hot Module Replacement)

**Production Mode:**
- Uses Rollup for optimized production builds
- Tree-shaking, code splitting, and minification
- Optimized asset handling and chunking

### Vite vs Traditional Bundlers

| Feature | Traditional Bundlers | Vite |
|---------|-------------------|------|
| **Server Start** | Slow (bundles everything) | Instant (serves ES modules) |
| **HMR** | Slow (rebundles on changes) | Fast (updates only changed modules) |
| **Build** | Same bundler for dev/prod | Rollup for production |
| **Cold Start** | Slow for large projects | Fast regardless of size |

---

## JARVIS ETERNITY Vite Configuration

### Current Configuration File

**Location**: `vite.config.js` (root directory)

**Purpose**: Configure Vite for React Three Fiber + Electron renderer process

```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  plugins: [
    react({
      jsxRuntime: 'automatic',
      jsxImportSource: 'react'
    })
  ],
  
  root: resolve(__dirname, 'public'),
  base: './',
  
  build: {
    outDir: '../dist-renderer',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        ironman: resolve(__dirname, 'public/ironman-react.html')
      },
      output: {
        entryFileNames: 'assets/[name].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]'
      }
    },
    sourcemap: process.env.NODE_ENV === 'development',
    minify: process.env.NODE_ENV === 'production' ? 'esbuild' : false,
    target: 'esnext',
    assetsInlineLimit: 4096,
    chunkSizeWarningLimit: 1000
  },
  
  server: {
    port: 5173,
    strictPort: true,
    cors: true
  },
  
  resolve: {
    alias: {
      '@': resolve(__dirname, 'public')
    }
  },
  
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'development')
  },
  
  optimizeDeps: {
    include: ['react', 'react-dom', '@react-three/fiber', '@react-three/drei', 'three']
  }
});
```

### Configuration Breakdown

#### 1. Plugins
```javascript
plugins: [
  react({
    jsxRuntime: 'automatic',      // Use React 17+ automatic JSX runtime
    jsxImportSource: 'react'       // JSX transform source
  })
]
```

**Purpose**: Enable React support with automatic JSX runtime (no need to import React in every file)

#### 2. Root Directory
```javascript
root: resolve(__dirname, 'public')
```

**Purpose**: Set `public/` as the root directory for Vite dev server and build process

**Why**: All HTML files and entry points are in `public/` directory

#### 3. Base Path (CRITICAL for Electron)
```javascript
base: './'
```

**Purpose**: Use relative paths for assets (required for Electron `file://` protocol)

**Why**: Electron loads files via `file://` protocol, which requires relative paths. Absolute paths (`/`) won't work.

#### 4. Build Configuration

**Output Directory:**
```javascript
outDir: '../dist-renderer'
```

**Purpose**: Output built files to `dist-renderer/` directory (one level up from `public/`)

**Why**: Keeps build artifacts separate from source files

**Rollup Options:**
```javascript
rollupOptions: {
  input: {
    ironman: resolve(__dirname, 'public/ironman-react.html')
  },
  output: {
    entryFileNames: 'assets/[name].js',
    chunkFileNames: 'assets/[name]-[hash].js',
    assetFileNames: 'assets/[name]-[hash].[ext]'
  }
}
```

**Purpose**: 
- Define entry point (`ironman-react.html`)
- Configure output file naming with hashes for cache busting
- Organize assets in `assets/` subdirectory

**Source Maps:**
```javascript
sourcemap: process.env.NODE_ENV === 'development'
```

**Purpose**: Enable source maps only in development for debugging

**Minification:**
```javascript
minify: process.env.NODE_ENV === 'production' ? 'esbuild' : false
```

**Purpose**: Minify code in production using esbuild (fastest minifier)

**Target:**
```javascript
target: 'esnext'
```

**Purpose**: Target modern ES modules (Electron uses modern Chrome, supports ES modules)

**Assets Inline Limit:**
```javascript
assetsInlineLimit: 4096
```

**Purpose**: Inline assets smaller than 4KB as base64 (reduces HTTP requests for Electron)

#### 5. Dev Server Configuration
```javascript
server: {
  port: 5173,        // Default Vite port
  strictPort: true,  // Fail if port is in use
  cors: true        // Enable CORS for cross-origin requests
}
```

**Purpose**: Configure development server for preview/testing

**Note**: In Electron, files are loaded via `file://` protocol, not HTTP server. Dev server is mainly for browser-based testing.

#### 6. Path Resolution
```javascript
resolve: {
  alias: {
    '@': resolve(__dirname, 'public')
  }
}
```

**Purpose**: Create `@` alias pointing to `public/` directory

**Usage**: `import Component from '@/components/Component.jsx'`

#### 7. Global Constants
```javascript
define: {
  'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'development')
}
```

**Purpose**: Define global constants available in code

**Usage**: `if (process.env.NODE_ENV === 'development') { ... }`

#### 8. Dependency Optimization
```javascript
optimizeDeps: {
  include: ['react', 'react-dom', '@react-three/fiber', '@react-three/drei', 'three']
}
```

**Purpose**: Pre-bundle these dependencies for faster dev server startup

**Why**: These are large dependencies that benefit from pre-bundling

---

## Vite Core Concepts

### 1. Native ES Modules

Vite serves source files directly as ES modules during development:

```javascript
// Source file: public/app.js
import { Component } from './components/Component.jsx';
import { utils } from './utils.js';

// Browser receives:
// <script type="module" src="/app.js"></script>
// Browser handles imports natively
```

**Benefits:**
- No bundling during development
- Instant server start
- Fast HMR (only transform changed files)

### 2. Hot Module Replacement (HMR)

Vite provides lightning-fast HMR by only updating changed modules:

```javascript
// File: Component.jsx
export function Component() {
  return <div>Hello</div>;
}

// Change to:
export function Component() {
  return <div>Hello World</div>;
}

// Vite updates ONLY this module, not the entire app
```

**HMR API:**
```javascript
if (import.meta.hot) {
  import.meta.hot.accept('./Component.jsx', (newModule) => {
    // Handle module update
    updateComponent(newModule);
  });
}
```

### 3. Dependency Pre-Bundling

Vite pre-bundles dependencies using esbuild:

**Why:**
- CommonJS dependencies need conversion to ES modules
- Large dependencies benefit from pre-bundling
- Reduces number of HTTP requests

**How:**
- Vite scans `node_modules` for dependencies
- Pre-bundles them using esbuild
- Serves pre-bundled versions during development

**Configuration:**
```javascript
optimizeDeps: {
  include: ['react', 'react-dom'],  // Force pre-bundle
  exclude: ['some-package'],        // Skip pre-bundling
  esbuildOptions: {                 // esbuild options
    target: 'esnext'
  }
}
```

### 4. Static Asset Handling

Vite handles static assets automatically:

**Import Assets:**
```javascript
import logo from './logo.png';        // Returns resolved URL
import icon from './icon.svg?url';    // Explicit URL import
import raw from './data.txt?raw';     // Raw string import
```

**Asset Types:**
- Images: `.png`, `.jpg`, `.svg`, `.gif`, `.webp`
- Fonts: `.woff`, `.woff2`, `.ttf`, `.otf`
- Other: `.json`, `.txt`, `.csv`

**Asset Processing:**
- Images: Optimized and hashed in production
- SVG: Can be imported as component or URL
- Fonts: Automatically processed and optimized

### 5. CSS Processing

Vite supports various CSS features:

**CSS Modules:**
```css
/* Component.module.css */
.title {
  color: blue;
}
```

```javascript
import styles from './Component.module.css';
<div className={styles.title}>Hello</div>
```

**CSS Preprocessors:**
```bash
npm install -D sass less stylus
```

```css
/* style.scss */
$primary-color: blue;
.title { color: $primary-color; }
```

**PostCSS:**
```javascript
// vite.config.js
export default defineConfig({
  css: {
    postcss: {
      plugins: [
        require('autoprefixer'),
        require('tailwindcss')
      ]
    }
  }
});
```

### 6. TypeScript Support

Vite has built-in TypeScript support:

**No Configuration Needed:**
- Vite uses `esbuild` for TypeScript transpilation
- Fast compilation (no type checking)
- Type checking handled by IDE or `tsc --noEmit`

**TypeScript Config:**
```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ESNext",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true
  }
}
```

**Import Types:**
```typescript
import type { Component } from './Component';
import { type Component } from './Component';
```

### 7. Environment Variables

Vite handles environment variables with `import.meta.env`:

**Accessing Variables:**
```javascript
// .env
VITE_API_URL=https://api.example.com
VITE_APP_TITLE=JARVIS

// Code
console.log(import.meta.env.VITE_API_URL);
console.log(import.meta.env.VITE_APP_TITLE);
```

**Rules:**
- Must be prefixed with `VITE_` to be exposed to client
- Available as `import.meta.env.VITE_*`
- `import.meta.env.MODE`: Current mode (`development`, `production`)
- `import.meta.env.PROD`: Boolean, true in production
- `import.meta.env.DEV`: Boolean, true in development

**Mode-Specific Files:**
```
.env                # Loaded in all cases
.env.local          # Loaded in all cases, ignored by git
.env.[mode]         # Only loaded in specified mode
.env.[mode].local   # Only loaded in specified mode, ignored by git
```

---

## Vite Plugin System

### Plugin Architecture

Vite plugins extend Rollup's plugin interface with additional Vite-specific hooks:

**Plugin Structure:**
```javascript
export default function myPlugin() {
  return {
    name: 'my-plugin',
    // Vite-specific hooks
    config(config) {
      // Modify config
    },
    configureServer(server) {
      // Configure dev server
    },
    // Rollup hooks
    resolveId(id) {
      // Resolve module IDs
    },
    load(id) {
      // Load modules
    },
    transform(code, id) {
      // Transform code
    }
  };
}
```

### Official Plugins

**React Plugin:**
```bash
npm install -D @vitejs/plugin-react
```

```javascript
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react({
      jsxRuntime: 'automatic',
      jsxImportSource: 'react',
      babel: {
        plugins: []
      }
    })
  ]
});
```

**Vue Plugin:**
```bash
npm install -D @vitejs/plugin-vue
```

**Svelte Plugin:**
```bash
npm install -D @vitejs/plugin-svelte
```

### Community Plugins

**Common Plugins:**
- `vite-plugin-pwa`: Progressive Web App support
- `vite-plugin-windicss`: WindiCSS integration
- `vite-plugin-svgr`: SVG as React components
- `vite-plugin-eslint`: ESLint integration
- `vite-plugin-mock`: Mock API data

**Example: SVG as React Component**
```bash
npm install -D vite-plugin-svgr
```

```javascript
import svgr from 'vite-plugin-svgr';

export default defineConfig({
  plugins: [svgr()],
});

// Usage:
import Logo from './logo.svg?react';
<Logo />
```

---

## Vite Build Process

### Development vs Production

**Development:**
- Serves source files directly
- Transforms files on-demand
- Fast HMR
- No bundling

**Production:**
- Uses Rollup for bundling
- Tree-shaking and code splitting
- Minification and optimization
- Asset optimization

### Build Configuration

**Basic Build:**
```bash
vite build
```

**Build Options:**
```bash
vite build --mode production    # Build for production
vite build --watch              # Watch mode
vite build --minify false       # Disable minification
vite build --sourcemap          # Generate source maps
```

**Build Output:**
```
dist/
├── index.html
├── assets/
│   ├── index-[hash].js
│   ├── index-[hash].css
│   └── logo-[hash].png
└── ...
```

### Code Splitting

Vite automatically splits code:

**Dynamic Imports:**
```javascript
// Lazy load component
const Component = lazy(() => import('./Component.jsx'));

// Creates separate chunk
// assets/Component-[hash].js
```

**Manual Chunking:**
```javascript
// vite.config.js
build: {
  rollupOptions: {
    output: {
      manualChunks: {
        'react-vendor': ['react', 'react-dom'],
        'three-vendor': ['three', '@react-three/fiber']
      }
    }
  }
}
```

### Tree-Shaking

Vite automatically removes unused code:

```javascript
// utils.js
export function used() { }
export function unused() { }

// app.js
import { used } from './utils.js';

// Build output: only 'used' function included
```

**Requirements:**
- ES modules (`import`/`export`)
- No side effects in module
- Proper package.json `sideEffects` field

---

## Vite Dev Server

### Server Features

**Instant Start:**
- No bundling required
- Serves files immediately
- Fast regardless of project size

**HMR:**
- Updates only changed modules
- Preserves application state
- Fast refresh for React/Vue

**Proxy Support:**
```javascript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:3000',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, '')
    }
  }
}
```

**Middleware:**
```javascript
server: {
  middlewareMode: true,  // Use as middleware
  hmr: {
    port: 5173
  }
}
```

### Server Configuration

**Port and Host:**
```javascript
server: {
  port: 5173,
  host: '0.0.0.0',      // Listen on all interfaces
  strictPort: true,      // Fail if port in use
  open: true             // Open browser automatically
}
```

**HTTPS:**
```javascript
server: {
  https: true,            // Enable HTTPS
  // or
  https: {
    key: fs.readFileSync('key.pem'),
    cert: fs.readFileSync('cert.pem')
  }
}
```

**CORS:**
```javascript
server: {
  cors: true              // Enable CORS
}
```

---

## Electron Integration

### Critical Considerations

**1. File Protocol vs HTTP Server**

Electron uses `file://` protocol, not HTTP:

```javascript
// Electron main process
mainWindow.loadFile('public/index.html');

// NOT:
// mainWindow.loadURL('http://localhost:5173');
```

**2. Base Path Configuration**

**CRITICAL**: Must use relative paths (`base: './'`):

```javascript
// ✅ CORRECT
base: './'

// ❌ WRONG (won't work with file://)
base: '/'
```

**3. Asset Paths**

All asset paths must be relative:

```html
<!-- ✅ CORRECT -->
<img src="./assets/logo.png" />
<script src="./app.js"></script>

<!-- ❌ WRONG -->
<img src="/assets/logo.png" />
<script src="/app.js"></script>
```

### Build Process for Electron

**1. Build with Vite:**
```bash
npm run vite:build
# or
npm run ironman:build
```

**2. Output Location:**
```
dist-renderer/
├── ironman.html
├── assets/
│   ├── ironman.js
│   └── ...
```

**3. Load in Electron:**
```javascript
// src/main.js
const indexPath = path.join(__dirname, '../dist-renderer/ironman.html');
mainWindow.loadFile(indexPath);
```

### Development Workflow

**Option 1: Vite Dev Server (Browser Testing)**
```bash
npm run vite
# Opens http://localhost:5173
# Good for testing in browser
```

**Option 2: Build + Electron (Production-like)**
```bash
npm run ironman:build
npm run electron
# Loads built files in Electron
# Closer to production behavior
```

**Option 3: Watch Mode (Development)**
```bash
# Terminal 1: Watch and rebuild
npm run ironman:build -- --watch

# Terminal 2: Run Electron
npm run electron
```

---

## Vite API Reference

### Programmatic Usage

**Create Server:**
```javascript
import { createServer } from 'vite';

const server = await createServer({
  configFile: './vite.config.js'
});

await server.listen();
```

**Build:**
```javascript
import { build } from 'vite';

await build({
  configFile: './vite.config.js'
});
```

**Preview:**
```javascript
import { preview } from 'vite';

const previewServer = await preview({
  configFile: './vite.config.js',
  build: {
    outDir: 'dist'
  }
});
```

### Plugin API

**Config Hook:**
```javascript
config(config, { command, mode }) {
  // Modify config
  config.resolve.alias = {
    '@': path.resolve(__dirname, 'src')
  };
}
```

**Configure Server Hook:**
```javascript
configureServer(server) {
  server.middlewares.use((req, res, next) => {
    // Custom middleware
    next();
  });
}
```

**Transform Hook:**
```javascript
transform(code, id) {
  if (id.endsWith('.custom')) {
    // Transform code
    return {
      code: transformedCode,
      map: sourceMap
    };
  }
}
```

---

## Performance Optimization

### Build Optimizations

**1. Code Splitting:**
```javascript
build: {
  rollupOptions: {
    output: {
      manualChunks: {
        vendor: ['react', 'react-dom'],
        three: ['three', '@react-three/fiber']
      }
    }
  }
}
```

**2. Asset Optimization:**
```javascript
build: {
  assetsInlineLimit: 4096,  // Inline small assets
  chunkSizeWarningLimit: 1000  // Warn on large chunks
}
```

**3. Minification:**
```javascript
build: {
  minify: 'esbuild',  // Fastest
  // or 'terser' for better compression
  // or 'swc' for Rust-based minification
}
```

### Dev Server Optimizations

**1. Dependency Pre-bundling:**
```javascript
optimizeDeps: {
  include: ['react', 'react-dom'],
  exclude: ['some-package']
}
```

**2. HMR Optimization:**
```javascript
server: {
  hmr: {
    overlay: true  // Show error overlay
  }
}
```

---

## Troubleshooting

### Common Issues

**1. Module Not Found**
```
Error: Failed to resolve import "module"
```

**Solution:**
- Check import path (relative vs absolute)
- Verify file extension
- Check `resolve.alias` configuration

**2. CORS Errors**
```
Access to fetch blocked by CORS policy
```

**Solution:**
```javascript
server: {
  cors: true
}
```

**3. HMR Not Working**
```
HMR update failed
```

**Solution:**
- Check file watcher limits
- Verify file permissions
- Check for syntax errors

**4. Build Errors**
```
Build failed with errors
```

**Solution:**
- Check console for specific errors
- Verify all imports are correct
- Check for missing dependencies

### Debugging

**Enable Verbose Logging:**
```bash
vite --debug
```

**Check Dependencies:**
```bash
vite optimize --force
```

**Inspect Build:**
```bash
vite build --mode development
```

---

## Best Practices

### 1. Project Structure
```
project/
├── public/           # Static assets, HTML files
├── src/             # Source code (if using src/)
├── vite.config.js   # Vite configuration
└── package.json
```

### 2. Environment Variables
- Always prefix with `VITE_`
- Use `.env.local` for secrets
- Document required variables

### 3. Asset Management
- Use relative imports
- Organize assets in folders
- Use appropriate file formats

### 4. Performance
- Enable code splitting
- Optimize images
- Use lazy loading for routes

### 5. TypeScript
- Enable strict mode
- Use type imports
- Check types separately

---

## JARVIS ETERNITY Specific Patterns

### React Three Fiber Integration

**Entry Point:**
```html
<!-- public/ironman-react.html -->
<script type="module" src="./ironman-react-main.jsx"></script>
```

**React Component:**
```jsx
// ironman-react-main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { Canvas } from '@react-three/fiber';
import IronManHologram from './ironman-3d-ui.js';

ReactDOM.createRoot(document.getElementById('root')).render(
  <Canvas>
    <IronManHologram />
  </Canvas>
);
```

### Electron Integration Pattern

**Build Script:**
```json
{
  "scripts": {
    "ironman:build": "vite build --config vite.config.js",
    "electron:ironman": "npm run ironman:build && npm run electron"
  }
}
```

**Load in Electron:**
```javascript
// src/main.js
const indexPath = path.join(__dirname, '../dist-renderer/ironman.html');
mainWindow.loadFile(indexPath);
```

### Path Aliases

**Configuration:**
```javascript
resolve: {
  alias: {
    '@': resolve(__dirname, 'public')
  }
}
```

**Usage:**
```javascript
import Component from '@/components/Component.jsx';
import utils from '@/utils/helpers.js';
```

---

## Package.json Scripts Reference

### Available Scripts

```json
{
  "scripts": {
    "vite": "vite",
    "vite:dev": "vite --mode development",
    "vite:build": "vite build",
    "vite:preview": "vite preview",
    "ironman": "vite --config vite.config.js",
    "ironman:build": "vite build --config vite.config.js",
    "ironman:preview": "vite preview --config vite.config.js",
    "electron:ironman": "npm run ironman:build && npm run electron"
  }
}
```

### Script Usage

**Development:**
```bash
npm run vite              # Start dev server (default config)
npm run ironman           # Start dev server (ironman config)
```

**Build:**
```bash
npm run vite:build        # Build (default config)
npm run ironman:build     # Build (ironman config)
```

**Preview:**
```bash
npm run vite:preview      # Preview production build
npm run ironman:preview   # Preview ironman build
```

**Full Workflow:**
```bash
npm run electron:ironman  # Build + Run Electron
```

---

## Dependencies

### Current Versions

```json
{
  "devDependencies": {
    "vite": "^7.2.2",
    "@vitejs/plugin-react": "^5.1.1"
  }
}
```

### Installation

```bash
npm install -D vite @vitejs/plugin-react
```

### Updates

```bash
npm update vite @vitejs/plugin-react
```

---

## Resources

### Official Documentation
- **Vite Documentation**: https://vite.dev/
- **Vite Guide**: https://vite.dev/guide/
- **Vite Config Reference**: https://vite.dev/config/
- **Vite Plugin API**: https://vite.dev/guide/api-plugin.html

### Community Resources
- **Vite GitHub**: https://github.com/vitejs/vite
- **Awesome Vite**: https://github.com/vitejs/awesome-vite
- **Vite Plugins**: https://vite.dev/plugins/

### Related Documentation
- **Electron Docs**: `ELECTRON/eLeCtRoN dOcS.md`
- **React Three Fiber**: `React 3 Fiber.md`
- **Three.js Docs**: `tHrEe Js dOcS.md`

---

## Summary

Vite provides a modern, fast development experience for JARVIS ETERNITY's React Three Fiber UI components. Key points:

1. **Fast Development**: Instant server start, lightning-fast HMR
2. **Electron Integration**: Configured for `file://` protocol with relative paths
3. **React Support**: Automatic JSX runtime, no React import needed
4. **Optimized Builds**: Rollup-based production builds with code splitting
5. **Modern Features**: Native ES modules, TypeScript support, CSS processing

**Remember**: Always use `base: './'` for Electron compatibility, and build before loading in Electron for production-like behavior.

---

**Last Updated**: 2025-11-20  
**Vite Version**: 7.2.2  
**Project**: JARVIS ETERNITY




