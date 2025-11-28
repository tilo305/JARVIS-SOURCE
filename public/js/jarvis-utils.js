/**
 * JARVIS UI Utilities
 * Based on "bOoKs On Ui.md" reference implementation
 */

/**
 * Event Emitter Pattern for JARVIS Components
 */
class JarvisEventEmitter {
  constructor() {
    this.events = {};
  }
  
  on(event, callback) {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(callback);
  }
  
  off(event, callback) {
    if (this.events[event]) {
      this.events[event] = this.events[event].filter(cb => cb !== callback);
    }
  }
  
  emit(event, ...args) {
    if (this.events[event]) {
      this.events[event].forEach(callback => callback(...args));
    }
  }
  
  once(event, callback) {
    const wrapper = (...args) => {
      callback(...args);
      this.off(event, wrapper);
    };
    this.on(event, wrapper);
  }
}

/**
 * State Manager for JARVIS UI
 */
class JarvisStateManager {
  constructor(initialState = {}) {
    this.state = { ...initialState };
    this.listeners = new Set();
    this.middleware = [];
  }
  
  getState() {
    return { ...this.state };
  }
  
  setState(newState) {
    const prevState = this.state;
    this.state = { ...this.state, ...newState };
    
    // Run middleware
    this.middleware.forEach(middleware => {
      middleware(prevState, this.state);
    });
    
    // Notify listeners
    this.listeners.forEach(listener => {
      listener(this.state, prevState);
    });
  }
  
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  
  addMiddleware(middleware) {
    this.middleware.push(middleware);
  }
}

/**
 * SSR-Safe Utilities (for Electron compatibility)
 */
const SSRUtils = {
  isServer: typeof window === 'undefined',
  isClient: typeof window !== 'undefined',
  
  safeWindow: {
    get: (fn, fallback) => 
      typeof window !== 'undefined' ? fn() : fallback,
    
    setInterval: (callback, delay) =>
      typeof window !== 'undefined' ? window.setInterval(callback, delay) : null,
    
    clearInterval: (id) => {
      if (typeof window !== 'undefined' && id !== null) {
        window.clearInterval(id);
      }
    },
    
    setTimeout: (callback, delay) =>
      typeof window !== 'undefined' ? window.setTimeout(callback, delay) : null,
    
    clearTimeout: (id) => {
      if (typeof window !== 'undefined' && id !== null) {
        window.clearTimeout(id);
      }
    }
  },
  
  safeDOM: {
    createElement: (tagName) => {
      return typeof document !== 'undefined' 
        ? document.createElement(tagName) 
        : null;
    },
    
    querySelector: (selector) => {
      return typeof document !== 'undefined' 
        ? document.querySelector(selector) 
        : null;
    }
  }
};

/**
 * Performance Optimization Utilities
 */
const PerformanceUtils = {
  // Debouncing for user input
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = SSRUtils.safeWindow.setTimeout(later, wait);
    };
  },
  
  // Throttling for scroll events
  throttle(func, limit) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        SSRUtils.safeWindow.setTimeout(() => inThrottle = false, limit);
      }
    };
  },
  
  // Memoization for expensive calculations
  memoize(fn) {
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
};

/**
 * JARVIS Timing & Easing Constants
 */
const jarvisEasing = {
  arcPulse: [0.43, 0.13, 0.23, 0.96],      // Arc Reactor pulse
  panelSlide: [0.87, 0, 0.13, 1],          // HUD panel slide
  dataFlow: [0.42, 0, 0.58, 1],            // Data stream
  alert: [0.68, -0.55, 0.265, 1.55],       // Alert bounce
  hologram: [0.25, 0.46, 0.45, 0.94],      // Hologram materialize
};

const jarvisTiming = {
  instant: 100,      // Button press feedback
  quick: 200,        // Toggle switches
  fast: 300,         // Panel open/close
  normal: 500,       // Modal dialogs
  slow: 800,         // Page transitions
  materialize: 1200, // Hologram appearance
  pulse: 2000,       // Arc reactor breathing
  rotate: 20000,     // Continuous rotation
};

/**
 * Feature Detection Utilities
 */
const FeatureDetection = {
  hasAudioContext: () => typeof window !== 'undefined' && 'AudioContext' in window,
  hasWebAudio: () => typeof window !== 'undefined' && 'webkitAudioContext' in window,
  hasGetUserMedia: () => typeof navigator !== 'undefined' && 'mediaDevices' in navigator,
  hasWebRTC: () => typeof window !== 'undefined' && 'RTCPeerConnection' in window,
  hasLocalStorage: () => {
    try {
      return typeof window !== 'undefined' && 'localStorage' in window;
    } catch {
      return false;
    }
  },
  hasCanvas: () => typeof document !== 'undefined' && 'HTMLCanvasElement' in window,
  hasRequestAnimationFrame: () => typeof window !== 'undefined' && 'requestAnimationFrame' in window,
};

// Export for use in other modules
if (typeof window !== 'undefined') {
  window.JarvisUtils = {
    EventEmitter: JarvisEventEmitter,
    StateManager: JarvisStateManager,
    SSRUtils,
    PerformanceUtils,
    jarvisEasing,
    jarvisTiming,
    FeatureDetection
  };
}

