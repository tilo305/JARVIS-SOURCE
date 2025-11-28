/**
 * Performance Optimizations
 * Collection of performance optimization patterns
 */

/**
 * Debounce - Delays function execution until after wait time
 */
export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle - Limits function execution rate
 */
export function throttle(func, limit) {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * Memoize - Caches function results
 */
export function memoize(fn) {
  const cache = new Map();
  return function(...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      return cache.get(key);
    }
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}

/**
 * Object Pool - Reuses objects to reduce GC pressure
 */
export class ObjectPool {
  constructor(createFn, resetFn = null, initialSize = 10) {
    this.createFn = createFn;
    this.resetFn = resetFn;
    this.pool = [];
    this.active = new Set();

    // Pre-populate pool
    for (let i = 0; i < initialSize; i++) {
      this.pool.push(createFn());
    }
  }

  acquire() {
    let obj;
    if (this.pool.length > 0) {
      obj = this.pool.pop();
    } else {
      obj = this.createFn();
    }
    this.active.add(obj);
    return obj;
  }

  release(obj) {
    if (this.active.has(obj)) {
      this.active.delete(obj);
      if (this.resetFn) {
        this.resetFn(obj);
      }
      this.pool.push(obj);
    }
  }

  clear() {
    this.pool = [];
    this.active.clear();
  }
}

/**
 * Lazy Loader - Loads resources on demand
 */
export class LazyLoader {
  constructor() {
    this.cache = new Map();
    this.loading = new Map();
  }

  async load(key, loaderFn) {
    if (this.cache.has(key)) {
      return this.cache.get(key);
    }

    if (this.loading.has(key)) {
      return this.loading.get(key);
    }

    const promise = loaderFn().then(value => {
      this.cache.set(key, value);
      this.loading.delete(key);
      return value;
    });

    this.loading.set(key, promise);
    return promise;
  }

  clear(key = null) {
    if (key) {
      this.cache.delete(key);
      this.loading.delete(key);
    } else {
      this.cache.clear();
      this.loading.clear();
    }
  }
}

/**
 * Performance Monitor - Tracks execution times
 */
export class PerformanceMonitor {
  constructor() {
    this.metrics = new Map();
  }

  start(label) {
    const start = performance.now();
    return {
      end: () => {
        const duration = performance.now() - start;
        this.record(label, duration);
        return duration;
      }
    };
  }

  record(label, duration) {
    if (!this.metrics.has(label)) {
      this.metrics.set(label, {
        count: 0,
        total: 0,
        min: Infinity,
        max: 0,
        avg: 0
      });
    }

    const metric = this.metrics.get(label);
    metric.count++;
    metric.total += duration;
    metric.min = Math.min(metric.min, duration);
    metric.max = Math.max(metric.max, duration);
    metric.avg = metric.total / metric.count;
  }

  getMetrics(label = null) {
    if (label) {
      return this.metrics.get(label);
    }
    return Object.fromEntries(this.metrics);
  }

  reset(label = null) {
    if (label) {
      this.metrics.delete(label);
    } else {
      this.metrics.clear();
    }
  }
}

/**
 * Memory Manager - Monitors heap usage and triggers GC
 */
export class MemoryManager {
  constructor(thresholdMB = 500, checkInterval = 30000) {
    this.thresholdMB = thresholdMB;
    this.checkInterval = checkInterval;
    this.intervalId = null;
    this.onThresholdExceeded = null;
  }

  start() {
    if (this.intervalId) {
      return;
    }

    this.intervalId = setInterval(() => {
      this.checkMemory();
    }, this.checkInterval);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  checkMemory() {
    if (typeof process === 'undefined' || !process.memoryUsage) {
      return;
    }

    const usage = process.memoryUsage();
    const heapUsedMB = usage.heapUsed / 1024 / 1024;

    if (heapUsedMB > this.thresholdMB) {
      if (this.onThresholdExceeded) {
        this.onThresholdExceeded(heapUsedMB, usage);
      }

      // Trigger GC if available
      if (global.gc) {
        global.gc();
      }
    }
  }

  getMemoryUsage() {
    if (typeof process === 'undefined' || !process.memoryUsage) {
      return null;
    }
    return process.memoryUsage();
  }
}

/**
 * Rate Limiter - Limits operation rate
 */
export class RateLimiter {
  constructor(maxRequests, windowMs) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
    this.requests = [];
  }

  canProceed() {
    const now = Date.now();
    
    // Remove old requests outside window
    this.requests = this.requests.filter(time => now - time < this.windowMs);
    
    if (this.requests.length >= this.maxRequests) {
      return false;
    }
    
    this.requests.push(now);
    return true;
  }

  reset() {
    this.requests = [];
  }
}

/**
 * Batch Processor - Batches operations for efficiency
 */
export class BatchProcessor {
  constructor(processorFn, batchSize = 10, delayMs = 100) {
    this.processorFn = processorFn;
    this.batchSize = batchSize;
    this.delayMs = delayMs;
    this.batch = [];
    this.timeoutId = null;
  }

  add(item) {
    this.batch.push(item);

    if (this.batch.length >= this.batchSize) {
      this.flush();
    } else {
      this.scheduleFlush();
    }
  }

  scheduleFlush() {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }

    this.timeoutId = setTimeout(() => {
      this.flush();
    }, this.delayMs);
  }

  flush() {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }

    if (this.batch.length > 0) {
      const batch = [...this.batch];
      this.batch = [];
      this.processorFn(batch);
    }
  }

  destroy() {
    this.flush();
  }
}

export default {
  debounce,
  throttle,
  memoize,
  ObjectPool,
  LazyLoader,
  PerformanceMonitor,
  MemoryManager,
  RateLimiter,
  BatchProcessor
};

