import log from './logger.js';

/**
 * Setup global error handlers
 */
export function setupErrorHandlers() {
  // Handle uncaught exceptions
  process.on('uncaughtException', (error) => {
    log.error('Uncaught Exception:', error);
    
    // Log to file
    log.error('Stack:', error.stack);
    
    // In production, might want to show user-friendly dialog
    // For now, just log and continue
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (reason, promise) => {
    log.error('Unhandled Rejection at:', promise, 'reason:', reason);
    
    // Log stack if available
    if (reason && reason.stack) {
      log.error('Stack:', reason.stack);
    }
  });

  // Handle Electron-specific errors
  if (typeof process !== 'undefined') {
    process.on('warning', (warning) => {
      log.warn('Process Warning:', warning.name, warning.message);
      if (warning.stack) {
        log.warn('Stack:', warning.stack);
      }
    });
  }
}

