/**
 * Global Environment Registrar
 * ----------------------------
 * Loaded via NODE_OPTIONS="--import=./scripts/register-env.mjs"
 * to guarantee that every Node.js entry point (tests, scripts,
 * electron CLI, etc.) has access to the same environment setup.
 */

import envLoader from '../utils/env-loader.cjs';

const envModule = envLoader?.default ? envLoader.default : envLoader;
const { loadEnv, getEnvMetadata } = envModule;

try {
  loadEnv({ silent: process.env.DEBUG_ENV_LOADER !== 'true' });

  if (process.env.DEBUG_ENV_LOADER === 'true') {
    const meta = getEnvMetadata();
    console.info(`[env-register] Loaded ${meta.loaded ? 'successfully' : 'with warnings'} from ${meta.path}`);
    if (!meta.loaded && meta.error) {
      console.warn(`[env-register] ${meta.error.message}`);
    }
  }
} catch (error) {
  if (process.env.ENV_LOADER_STRICT === 'true') {
    throw error;
  }
  console.warn(`[env-register] Warning: ${error.message}`);
}

