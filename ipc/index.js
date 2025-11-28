/**
 * Central IPC Handler Registry
 * 
 * This module provides a centralized way to register and manage all IPC handlers.
 * It follows Electron IPC best practices and supports two-phase initialization.
 * 
 * @module IPCRegistry
 * @see {@link SOURCE CODE/ipc-docs.md} for IPC patterns and best practices
 */

import { ipcMain } from 'electron';
import log from 'electron-log';

/**
 * Handler registry configuration
 * Each entry defines how to import and register a handler module
 */
const handlerRegistry = {
  // Utility Services (MUST be first - core functionality)
  utility: {
    import: () => import('./utility-ipc-handlers.js'),
    setupFn: 'setupUtilityHandlers',
    requiresService: false,
    requiresWindow: false
  },
  
  // AI Services
  cartesia: {
    import: () => import('./cartesia-ipc-handlers.js'),
    setupFn: 'setupCartesiaIPC',
    requiresService: true,
    requiresWindow: true
  },
  ollama: {
    import: () => import('./ollama-ipc-handlers.js'),
    setupFn: 'setupOllamaIPC',
    requiresService: true,
    requiresWindow: true
  },
  voiceBridge: {
    import: () => import('./voice-bridge-ipc-handlers.js'),
    setupFn: 'setupVoiceBridgeIPC',
    requiresService: true,
    requiresWindow: true
  },
  
  // Hardware Services
  porcupine: {
    import: () => import('./porcupine-ipc-handlers.js'),
    setupFn: 'setupPorcupineHandlers',
    requiresService: true,
    requiresWindow: true
  },
  vad: {
    import: () => import('./vad-ipc-handlers.js'),
    setupFn: 'setupVADHandlers',
    requiresService: false,
    requiresWindow: true
  },
  vision: {
    import: () => import('./vision-ipc-handlers.js'),
    setupFn: 'setupVisionHandlers',
    requiresService: true,
    requiresWindow: true
  },
  
  // System Services
  system: {
    import: () => import('./system-ipc-handlers.js'),
    setupFn: 'setupSystemHandlers',
    requiresService: false,
    requiresWindow: true
  },
  systemControl: {
    import: () => import('./system-control-ipc-handlers.js'),
    setupFn: 'setupSystemControlIPC',
    requiresService: true,
    requiresWindow: true
  },
  
  // Integration Services
  blender: {
    import: () => import('./blender-ipc-handlers.js'),
    setupFn: 'setupBlenderHandlers',
    requiresService: true,
    requiresWindow: true
  },
  dockerDesktop: {
    import: () => import('./docker-desktop-ipc-handlers.js'),
    setupFn: 'setupDockerDesktopHandlers',
    requiresService: true,
    requiresWindow: true
  },
  googleHome: {
    import: () => import('./google-home-ipc-handlers.js'),
    setupFn: 'setupGoogleHomeHandlers',
    requiresService: true,
    requiresWindow: true
  },
  mcp: {
    import: () => import('./mcp-ipc-handlers.js'),
    setupFn: 'setupMCPHandlers',
    requiresService: false,
    requiresWindow: true
  },
  
  // Data Services
  supabase: {
    import: () => import('./supabase-ipc-handlers.js'),
    setupFn: 'registerSupabaseIPCHandlers',
    requiresService: false,
    requiresWindow: false
  },
  
  // Configuration
  config: {
    import: () => import('./config-ipc-handlers.js'),
    setupFn: 'setupConfigHandlers',
    requiresService: false,
    requiresWindow: false
  },
  settings: {
    import: () => import('./settings-ipc-handlers.js'),
    setupFn: 'setupSettingsHandlers',
    requiresService: false,
    requiresWindow: false
  }
};

/**
 * Registration state tracking
 */
const registrationState = {
  phase1: new Set(),
  phase2: new Map()
};

/**
 * Register all IPC handlers (Phase 1: Early Registration)
 * 
 * This should be called early in the application lifecycle, before services
 * are initialized, to prevent "No handler registered" errors when the renderer loads.
 * 
 * @param {Object} options - Registration options
 * @param {boolean} options.strict - If true, throw errors on registration failures (default: false)
 * @returns {Promise<Object>} Registration results with success/failure for each handler
 */
export async function registerAllHandlersPhase1(options = {}) {
  const { strict = false } = options;
  const results = {
    success: [],
    failed: [],
    skipped: []
  };

  log.info('🚀 Registering all IPC handlers (Phase 1: Early Registration)...');

  for (const [name, config] of Object.entries(handlerRegistry)) {
    try {
      // Skip if already registered
      if (registrationState.phase1.has(name)) {
        log.debug(`⏭️  ${name}: Already registered, skipping...`);
        results.skipped.push(name);
        continue;
      }

      // Import handler module
      const module = await config.import();
      const setupFn = module[config.setupFn];

      if (!setupFn) {
        throw new Error(`Setup function '${config.setupFn}' not found in ${name} handler`);
      }

      // Call setup function with null service/window for Phase 1
      // Handle different function signatures
      if (config.setupFn === 'setupSystemHandlers') {
        // Special case: system handlers use (window) signature
        setupFn(null);
      } else if (config.setupFn === 'setupVADHandlers') {
        // Special case: VAD handlers use (window) signature
        setupFn(null);
      } else if (config.setupFn === 'setupMCPHandlers') {
        // Special case: MCP handlers use (window) signature
        setupFn(null);
      } else if (config.setupFn === 'registerSupabaseIPCHandlers' || 
                 config.setupFn === 'setupConfigHandlers' || 
                 config.setupFn === 'setupSettingsHandlers') {
        // Handlers that don't need service/window
        setupFn();
      } else {
        // Standard pattern: (ipcMain, { service, window })
        setupFn(ipcMain, { service: null, window: null });
      }

      registrationState.phase1.add(name);
      results.success.push(name);
      log.info(`✅ ${name}: Handlers registered (Phase 1)`);
    } catch (error) {
      const errorMsg = `Failed to register ${name} handlers: ${error.message}`;
      log.error(`❌ ${errorMsg}`, error);
      results.failed.push({ name, error: error.message });

      if (strict) {
        throw new Error(errorMsg);
      }
    }
  }

  log.info(`✅ Phase 1 registration complete: ${results.success.length} succeeded, ${results.failed.length} failed, ${results.skipped.length} skipped`);
  return results;
}

/**
 * Inject services and windows into handlers (Phase 2: Service Injection)
 * 
 * This should be called after services are initialized to inject actual
 * service instances and window references.
 * 
 * @param {Object} services - Map of service names to service instances
 * @param {BrowserWindow} window - Main application window
 * @param {Object} options - Injection options
 * @param {boolean} options.strict - If true, throw errors on injection failures (default: false)
 * @returns {Promise<Object>} Injection results
 */
export async function injectServicesPhase2(services, window, options = {}) {
  const { strict = false } = options;
  const results = {
    success: [],
    failed: [],
    skipped: []
  };

  log.info('🚀 Injecting services into IPC handlers (Phase 2: Service Injection)...');

  for (const [name, config] of Object.entries(handlerRegistry)) {
    try {
      // Skip if Phase 1 wasn't completed
      if (!registrationState.phase1.has(name)) {
        log.warn(`⚠️  ${name}: Phase 1 not completed, skipping Phase 2...`);
        results.skipped.push(name);
        continue;
      }

      // Skip if doesn't need service/window
      if (!config.requiresService && !config.requiresWindow) {
        log.debug(`⏭️  ${name}: No service/window needed, skipping Phase 2...`);
        results.skipped.push(name);
        continue;
      }

      // Get service instance if needed
      const service = config.requiresService ? services[name] : null;
      const hasWindow = config.requiresWindow && window !== null;

      // Skip if service required but not provided
      if (config.requiresService && !service) {
        log.warn(`⚠️  ${name}: Service not provided, skipping Phase 2...`);
        results.skipped.push(name);
        continue;
      }

      // Import handler module
      const module = await config.import();
      const setupFn = module[config.setupFn];

      if (!setupFn) {
        throw new Error(`Setup function '${config.setupFn}' not found in ${name} handler`);
      }

      // Call setup function with actual service/window for Phase 2
      if (config.setupFn === 'setupSystemHandlers') {
        setupFn(window);
      } else if (config.setupFn === 'setupVADHandlers') {
        setupFn(window);
      } else if (config.setupFn === 'setupMCPHandlers') {
        setupFn(window);
      } else if (config.setupFn === 'registerSupabaseIPCHandlers' || 
                 config.setupFn === 'setupConfigHandlers' || 
                 config.setupFn === 'setupSettingsHandlers') {
        // These don't need Phase 2
        log.debug(`⏭️  ${name}: No Phase 2 needed`);
      } else {
        // Standard pattern: (ipcMain, { service, window })
        setupFn(ipcMain, { service, window });
      }

      registrationState.phase2.set(name, { service, window });
      results.success.push(name);
      log.info(`✅ ${name}: Service injected (Phase 2)`);
    } catch (error) {
      const errorMsg = `Failed to inject ${name} service: ${error.message}`;
      log.error(`❌ ${errorMsg}`, error);
      results.failed.push({ name, error: error.message });

      if (strict) {
        throw new Error(errorMsg);
      }
    }
  }

  log.info(`✅ Phase 2 injection complete: ${results.success.length} succeeded, ${results.failed.length} failed, ${results.skipped.length} skipped`);
  return results;
}

/**
 * Get registration status
 * 
 * @returns {Object} Current registration state
 */
export function getRegistrationStatus() {
  return {
    phase1: Array.from(registrationState.phase1),
    phase2: Array.from(registrationState.phase2.keys()),
    total: Object.keys(handlerRegistry).length,
    phase1Complete: registrationState.phase1.size === Object.keys(handlerRegistry).length,
    phase2Complete: registrationState.phase2.size === Object.keys(handlerRegistry).filter(
      (name) => handlerRegistry[name].requiresService || handlerRegistry[name].requiresWindow
    ).length
  };
}

/**
 * Validate that all handlers are registered
 * 
 * @param {boolean} strict - If true, throw error on validation failure
 * @returns {Object} Validation results
 */
export function validateRegistration(strict = false) {
  const status = getRegistrationStatus();
  const issues = [];

  // Check Phase 1
  if (!status.phase1Complete) {
    const missing = Object.keys(handlerRegistry).filter(
      name => !registrationState.phase1.has(name)
    );
    issues.push(`Phase 1 incomplete: ${missing.join(', ')}`);
  }

  // Check Phase 2 (for handlers that need it)
  const needsPhase2 = Object.entries(handlerRegistry).filter(
    ([name, config]) => (config.requiresService || config.requiresWindow) && 
                        !registrationState.phase2.has(name)
  );
  if (needsPhase2.length > 0) {
    issues.push(`Phase 2 incomplete: ${needsPhase2.map(([name]) => name).join(', ')}`);
  }

  const isValid = issues.length === 0;

  if (!isValid && strict) {
    throw new Error(`IPC handler validation failed:\n${issues.join('\n')}`);
  }

  return {
    valid: isValid,
    issues,
    status
  };
}

/**
 * Helper function to inject a single service
 * Useful when services are initialized individually
 * 
 * @param {string} handlerName - Name of the handler (e.g., 'cartesia', 'ollama')
 * @param {*} service - Service instance to inject
 * @param {BrowserWindow} window - Main window (optional, can be null)
 */
export async function injectService(handlerName, service, window = null) {
  if (!handlerRegistry[handlerName]) {
    throw new Error(`Handler '${handlerName}' not found in registry`);
  }

  const config = handlerRegistry[handlerName];
  
  // Import and call setup function
  const module = await config.import();
  const setupFn = module[config.setupFn];

  if (!setupFn) {
    throw new Error(`Setup function '${config.setupFn}' not found in ${handlerName} handler`);
  }

  // Call with service and window
  if (config.setupFn === 'setupSystemHandlers' || 
      config.setupFn === 'setupVADHandlers' || 
      config.setupFn === 'setupMCPHandlers') {
    setupFn(window);
  } else if (config.setupFn === 'registerSupabaseIPCHandlers' || 
             config.setupFn === 'setupConfigHandlers' || 
             config.setupFn === 'setupSettingsHandlers') {
    // These don't need injection
    log.debug(`⏭️  ${handlerName}: No service injection needed`);
  } else {
    setupFn(ipcMain, { service, window });
  }

  registrationState.phase2.set(handlerName, { service, window });
  log.info(`✅ ${handlerName}: Service injected`);
}

/**
 * Export handler registry for inspection
 */
export { handlerRegistry };
