/**
 * Root preload entry point that defers to the main implementation under src/.
 * This keeps Electron on a CommonJS preload while avoiding duplicated logic.
 */
require('./src/preload.cjs');
