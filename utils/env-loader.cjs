'use strict';

/**
 * Unified Environment Loader
 * ---------------------------
 * Ensures .env files are discovered and loaded consistently across
 * Electron (main & preload), renderer-safe contexts, and standalone
 * Node.js scripts (tests, CLIs, debuggers, etc.).
 */

const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

let cachedEnv = null;
const state = {
  path: null,
  loaded: false,
  error: null,
  timestamp: null,
  keys: [],
  exists: false
};

const DEFAULT_PREFIXES = [
  'ELECTRON_RENDERER_',
  'REACT_APP_',
  'NEXT_PUBLIC_',
  'PUBLIC_',
  'VITE_'
];

const DEFAULT_EXPLICIT_KEYS = ['NODE_ENV'];

function dedupePaths(paths = []) {
  const seen = new Set();
  return paths
    .filter(Boolean)
    .map(candidate => path.normalize(candidate))
    .filter(candidate => {
      if (seen.has(candidate)) {
        return false;
      }
      seen.add(candidate);
      return true;
    });
}

function resolveEnvPath(customPath) {
  const cwd = process.cwd();
  const projectRoot = path.resolve(__dirname, '..');
  const configuredEnv = process.env.ENV_FILE;
  const candidates = dedupePaths([
    customPath
      ? (path.isAbsolute(customPath) ? customPath : path.join(projectRoot, customPath))
      : null,
    configuredEnv
      ? (path.isAbsolute(configuredEnv) ? configuredEnv : path.join(projectRoot, configuredEnv))
      : null,
    path.join(projectRoot, '.env'),
    path.join(cwd, '.env'),
    process.resourcesPath ? path.join(process.resourcesPath, '.env') : null,
    process.env.PORTABLE_EXECUTABLE_DIR
      ? path.join(process.env.PORTABLE_EXECUTABLE_DIR, '.env')
      : null
  ]);

  for (const candidate of candidates) {
    if (candidate && fs.existsSync(candidate)) {
      return candidate;
    }
  }

  // Fallback to first candidate (project root) even if it doesn't exist.
  return candidates.find(Boolean) || path.join(projectRoot, '.env');
}

function loadEnv(options = {}) {
  if (cachedEnv && !options.forceReload) {
    return cachedEnv;
  }

  const envPath = resolveEnvPath(options.path);
  const override = options.override !== undefined ? options.override : true;
  const silent = options.silent ?? true;

  const result = dotenv.config({ path: envPath, override });

  state.path = envPath;
  state.timestamp = new Date().toISOString();
  state.loaded = !result.error;
  state.error = result.error || null;
  state.exists = fs.existsSync(envPath);
  state.keys = result.parsed ? Object.keys(result.parsed) : [];

  if (result.error && !silent) {
    console.warn(`[env-loader] Failed to load ${envPath}: ${result.error.message}`);
  } else if (!result.error && !silent) {
    console.log(`[env-loader] Loaded environment from ${envPath}`);
  }

  cachedEnv = process.env;
  return cachedEnv;
}

function getEnvMetadata() {
  return { ...state };
}

function getFrontendEnv(options = {}) {
  loadEnv({ silent: true });

  const prefixes = options.prefixes || DEFAULT_PREFIXES;
  const explicitKeys = new Set([
    ...DEFAULT_EXPLICIT_KEYS,
    ...(options.keys || [])
  ]);

  const exposed = {};

  explicitKeys.forEach(key => {
    if (Object.prototype.hasOwnProperty.call(process.env, key)) {
      exposed[key] = process.env[key];
    }
  });

  for (const [key, value] of Object.entries(process.env)) {
    if (prefixes.some(prefix => key.startsWith(prefix))) {
      exposed[key] = value;
    }
  }

  return exposed;
}

module.exports = {
  loadEnv,
  resolveEnvPath,
  getEnvMetadata,
  getFrontendEnv
};

