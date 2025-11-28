import { performance } from 'perf_hooks';
import log from './logger.js';

let memoryCheckInterval = null;
const MEMORY_CHECK_INTERVAL = 60000; // 1 minute
const MEMORY_THRESHOLD = 500 * 1024 * 1024; // 500MB

/**
 * Setup performance monitoring
 */
export function setupPerformanceMonitoring() {
  // Monitor memory usage
  memoryCheckInterval = setInterval(() => {
    const memUsage = process.memoryUsage();
    const heapUsedMB = memUsage.heapUsed / 1024 / 1024;
    const heapTotalMB = memUsage.heapTotal / 1024 / 1024;
    
    log.debug(`Memory: ${heapUsedMB.toFixed(2)}MB / ${heapTotalMB.toFixed(2)}MB`);
    
    // Trigger GC if memory usage is high
    if (memUsage.heapUsed > MEMORY_THRESHOLD && global.gc) {
      log.info('High memory usage detected, triggering GC...');
      global.gc();
    }
  }, MEMORY_CHECK_INTERVAL);

  log.info('Performance monitoring initialized');
}

/**
 * Cleanup performance monitoring
 */
export function cleanupPerformanceMonitoring() {
  if (memoryCheckInterval) {
    clearInterval(memoryCheckInterval);
    memoryCheckInterval = null;
  }
}

