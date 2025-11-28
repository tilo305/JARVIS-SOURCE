/**
 * UI Loading LIVE Debugger
 * Comprehensive real-time monitoring and diagnostics for UI loading issues
 * 
 * Monitors:
 * - DOM element availability
 * - Script loading status
 * - Preload API availability
 * - Renderer initialization
 * - CSS loading
 * - Error detection
 * - Performance metrics
 */

(function() {
  'use strict';

  const DEBUGGER_NAME = 'UI Loading LIVE Debugger';
  const VERSION = '1.0.0';
  
  let isRunning = false;
  let checkInterval = null;
  let reportInterval = null;
  let diagnostics = {
    startTime: Date.now(),
    checks: [],
    errors: [],
    warnings: [],
    domElements: {},
    scripts: {},
    apis: {},
    performance: {}
  };

  const REQUIRED_DOM_ELEMENTS = [
    'status',
    'messages',
    'mic-button',
    'text-input',
    'send-button',
    'time-display'
  ];

  const REQUIRED_SCRIPTS = [
    'renderer.js',
    'styles.css'
  ];

  const REQUIRED_APIS = [
    'voiceAPI',
    'windowAPI',
    'electronAPI'
  ];

  /**
   * Check DOM element availability
   */
  function checkDOMElements() {
    const results = {};
    let allFound = true;

    REQUIRED_DOM_ELEMENTS.forEach(id => {
      const element = document.getElementById(id);
      const found = element !== null;
      results[id] = {
        found,
        exists: found,
        visible: found ? isElementVisible(element) : false,
        enabled: found && element.disabled !== true,
        hasContent: found ? element.textContent.trim().length > 0 || element.value !== undefined : false
      };

      if (!found) {
        allFound = false;
        diagnostics.warnings.push({
          type: 'missing-dom-element',
          element: id,
          timestamp: Date.now(),
          message: `Required DOM element #${id} not found`
        });
      }
    });

    diagnostics.domElements = results;
    return allFound;
  }

  /**
   * Check if element is visible
   */
  function isElementVisible(element) {
    if (!element) return false;
    const style = window.getComputedStyle(element);
    return style.display !== 'none' && 
           style.visibility !== 'hidden' && 
           style.opacity !== '0';
  }

  /**
   * Check script loading status
   */
  function checkScripts() {
    const results = {};
    let allLoaded = true;

    REQUIRED_SCRIPTS.forEach(script => {
      const scriptElement = Array.from(document.querySelectorAll('script')).find(
        s => s.src && s.src.includes(script)
      );
      const linkElement = Array.from(document.querySelectorAll('link')).find(
        l => l.href && l.href.includes(script)
      );

      const loaded = scriptElement !== undefined || linkElement !== undefined;
      results[script] = {
        loaded,
        element: scriptElement || linkElement,
        type: scriptElement ? 'script' : (linkElement ? 'stylesheet' : null)
      };

      if (!loaded) {
        allLoaded = false;
        diagnostics.errors.push({
          type: 'missing-script',
          script,
          timestamp: Date.now(),
          message: `Required script/stylesheet ${script} not loaded`
        });
      }
    });

    // Check if renderer.js functions are available
    if (results['renderer.js'] && results['renderer.js'].loaded) {
      const rendererFunctions = [
        'initializeDOMElements',
        'initialize',
        'addMessage',
        'setStatus',
        'startListening',
        'stopListening'
      ];

      const availableFunctions = {};
      rendererFunctions.forEach(func => {
        availableFunctions[func] = typeof window[func] === 'function';
      });

      results['renderer.js'].functions = availableFunctions;
      results['renderer.js'].functionsAvailable = Object.values(availableFunctions).every(v => v);

      if (!results['renderer.js'].functionsAvailable) {
        diagnostics.errors.push({
          type: 'renderer-functions-missing',
          timestamp: Date.now(),
          message: 'Renderer.js loaded but required functions not available',
          missingFunctions: rendererFunctions.filter(f => !availableFunctions[f])
        });
      }
    }

    diagnostics.scripts = results;
    return allLoaded;
  }

  /**
   * Check API availability
   */
  function checkAPIs() {
    const results = {};
    let allAvailable = true;

    REQUIRED_APIS.forEach(apiName => {
      const api = window[apiName];
      const available = api !== undefined && api !== null;
      
      let methods = {};
      if (available) {
        methods = Object.keys(api).reduce((acc, key) => {
          acc[key] = typeof api[key] === 'function';
          return acc;
        }, {});
      }

      results[apiName] = {
        available,
        methods,
        hasMethods: Object.keys(methods).length > 0
      };

      if (!available) {
        allAvailable = false;
        diagnostics.errors.push({
          type: 'missing-api',
          api: apiName,
          timestamp: Date.now(),
          message: `Required API window.${apiName} not available`
        });
      } else if (Object.keys(methods).length === 0) {
        diagnostics.warnings.push({
          type: 'api-no-methods',
          api: apiName,
          timestamp: Date.now(),
          message: `API window.${apiName} exists but has no methods`
        });
      }
    });

    diagnostics.apis = results;
    return allAvailable;
  }

  /**
   * Check CSS loading
   */
  function checkCSS() {
    const stylesheets = Array.from(document.styleSheets);
    const stylesLoaded = stylesheets.length > 0;
    
    let stylesheetErrors = [];
    stylesheets.forEach((sheet, index) => {
      try {
        const rules = sheet.cssRules || sheet.rules;
        // Just accessing cssRules can throw if stylesheet is from different origin
      } catch (e) {
        stylesheetErrors.push({
          index,
          href: sheet.href,
          error: e.message
        });
      }
    });

    diagnostics.stylesheets = {
      loaded: stylesLoaded,
      count: stylesheets.length,
      errors: stylesheetErrors
    };

    return stylesLoaded;
  }

  /**
   * Check renderer initialization
   */
  function checkRendererInitialization() {
    const domReady = document.readyState === 'complete' || document.readyState === 'interactive';
    const windowLoaded = window.performance && window.performance.timing && 
                        window.performance.timing.loadEventEnd > 0;

    const rendererInitialized = typeof window.initializeDOMElements === 'function' &&
                                typeof window.initialize === 'function';

    diagnostics.renderer = {
      domReady,
      windowLoaded,
      rendererInitialized,
      readyState: document.readyState
    };

    return domReady && rendererInitialized;
  }

  /**
   * Collect performance metrics
   */
  function collectPerformanceMetrics() {
    if (!window.performance) {
      diagnostics.performance = { available: false };
      return;
    }

    const timing = window.performance.timing;
    const navigation = window.performance.navigation;

    diagnostics.performance = {
      available: true,
      domContentLoaded: timing.domContentLoadedEventEnd - timing.navigationStart,
      loadComplete: timing.loadEventEnd - timing.navigationStart,
      domInteractive: timing.domInteractive - timing.navigationStart,
      firstPaint: window.performance.getEntriesByType('paint').find(e => e.name === 'first-paint')?.startTime || null,
      memory: window.performance.memory ? {
        used: window.performance.memory.usedJSHeapSize,
        total: window.performance.memory.totalJSHeapSize,
        limit: window.performance.memory.jsHeapSizeLimit
      } : null
    };
  }

  /**
   * Run comprehensive diagnostics
   */
  function runDiagnostics() {
    const checkTime = Date.now();
    const check = {
      timestamp: checkTime,
      domElements: checkDOMElements(),
      scripts: checkScripts(),
      apis: checkAPIs(),
      css: checkCSS(),
      renderer: checkRendererInitialization()
    };

    collectPerformanceMetrics();

    check.overall = check.domElements && check.scripts && check.apis && check.css && check.renderer;
    diagnostics.checks.push(check);

    // Keep only last 100 checks
    if (diagnostics.checks.length > 100) {
      diagnostics.checks.shift();
    }

    return check;
  }

  /**
   * Generate diagnostic report
   */
  function generateReport() {
    const now = Date.now();
    const uptime = now - diagnostics.startTime;
    const latestCheck = diagnostics.checks[diagnostics.checks.length - 1];

    const report = {
      debugger: DEBUGGER_NAME,
      version: VERSION,
      timestamp: now,
      uptime,
      status: latestCheck?.overall ? 'HEALTHY' : 'ISSUES DETECTED',
      summary: {
        totalChecks: diagnostics.checks.length,
        successfulChecks: diagnostics.checks.filter(c => c.overall).length,
        failedChecks: diagnostics.checks.filter(c => !c.overall).length,
        totalErrors: diagnostics.errors.length,
        totalWarnings: diagnostics.warnings.length
      },
      latestCheck: latestCheck || null,
      domElements: diagnostics.domElements,
      scripts: diagnostics.scripts,
      apis: diagnostics.apis,
      renderer: diagnostics.renderer,
      performance: diagnostics.performance,
      errors: diagnostics.errors.slice(-10), // Last 10 errors
      warnings: diagnostics.warnings.slice(-10) // Last 10 warnings
    };

    return report;
  }

  /**
   * Print report to console
   */
  function printReport() {
    const report = generateReport();
    
    console.log(`%c${'='.repeat(80)}`, 'color: #00d9ff; font-weight: bold;');
    console.log(`%c${DEBUGGER_NAME} v${VERSION}`, 'color: #00d9ff; font-size: 16px; font-weight: bold;');
    console.log(`%c${'='.repeat(80)}`, 'color: #00d9ff; font-weight: bold;');
    console.log('');
    
    console.log(`%cStatus: ${report.status}`, 
      report.status === 'HEALTHY' ? 'color: #00ff88; font-weight: bold;' : 'color: #ff4444; font-weight: bold;');
    console.log(`Uptime: ${(report.uptime / 1000).toFixed(2)}s`);
    console.log(`Total Checks: ${report.summary.totalChecks}`);
    console.log(`Successful: ${report.summary.successfulChecks} | Failed: ${report.summary.failedChecks}`);
    console.log(`Errors: ${report.summary.totalErrors} | Warnings: ${report.summary.totalWarnings}`);
    console.log('');

    if (report.latestCheck) {
      console.log('%cLatest Check Results:', 'color: #00d9ff; font-weight: bold;');
      console.log(`  DOM Elements: ${report.latestCheck.domElements ? '✅' : '❌'}`);
      console.log(`  Scripts: ${report.latestCheck.scripts ? '✅' : '❌'}`);
      console.log(`  APIs: ${report.latestCheck.apis ? '✅' : '❌'}`);
      console.log(`  CSS: ${report.latestCheck.css ? '✅' : '❌'}`);
      console.log(`  Renderer: ${report.latestCheck.renderer ? '✅' : '❌'}`);
      console.log('');
    }

    if (report.errors.length > 0) {
      console.log('%cRecent Errors:', 'color: #ff4444; font-weight: bold;');
      report.errors.forEach((error, i) => {
        console.log(`  ${i + 1}. [${new Date(error.timestamp).toLocaleTimeString()}] ${error.message}`);
      });
      console.log('');
    }

    if (report.warnings.length > 0) {
      console.log('%cRecent Warnings:', 'color: #ffaa00; font-weight: bold;');
      report.warnings.forEach((warning, i) => {
        console.log(`  ${i + 1}. [${new Date(warning.timestamp).toLocaleTimeString()}] ${warning.message}`);
      });
      console.log('');
    }

    if (report.performance.available) {
      console.log('%cPerformance Metrics:', 'color: #00d9ff; font-weight: bold;');
      console.log(`  DOM Content Loaded: ${report.performance.domContentLoaded}ms`);
      console.log(`  Load Complete: ${report.performance.loadComplete}ms`);
      console.log(`  DOM Interactive: ${report.performance.domInteractive}ms`);
      if (report.performance.firstPaint) {
        console.log(`  First Paint: ${report.performance.firstPaint.toFixed(2)}ms`);
      }
      if (report.performance.memory) {
        const usedMB = (report.performance.memory.used / 1024 / 1024).toFixed(2);
        const totalMB = (report.performance.memory.total / 1024 / 1024).toFixed(2);
        console.log(`  Memory: ${usedMB}MB / ${totalMB}MB`);
      }
      console.log('');
    }

    console.log(`%c${'='.repeat(80)}`, 'color: #00d9ff; font-weight: bold;');
    
    return report;
  }

  /**
   * Start live monitoring
   */
  function start() {
    if (isRunning) {
      console.warn(`${DEBUGGER_NAME} is already running`);
      return;
    }

    isRunning = true;
    console.log(`%c🚀 ${DEBUGGER_NAME} v${VERSION} - Starting...`, 'color: #00d9ff; font-weight: bold;');

    // Run initial check
    runDiagnostics();

    // Run checks every 2 seconds
    checkInterval = setInterval(() => {
      runDiagnostics();
    }, 2000);

    // Print report every 10 seconds
    reportInterval = setInterval(() => {
      printReport();
    }, 10000);

    // Print initial report after 3 seconds
    setTimeout(() => {
      printReport();
    }, 3000);

    console.log(`%c✅ ${DEBUGGER_NAME} started - Monitoring UI loading...`, 'color: #00ff88; font-weight: bold;');
    console.log(`%c💡 Use ${DEBUGGER_NAME}.printReport() to see current status`, 'color: #00d9ff;');
    console.log(`%c💡 Use ${DEBUGGER_NAME}.stop() to stop monitoring`, 'color: #00d9ff;');
  }

  /**
   * Stop live monitoring
   */
  function stop() {
    if (!isRunning) {
      console.warn(`${DEBUGGER_NAME} is not running`);
      return;
    }

    if (checkInterval) {
      clearInterval(checkInterval);
      checkInterval = null;
    }

    if (reportInterval) {
      clearInterval(reportInterval);
      reportInterval = null;
    }

    isRunning = false;
    console.log(`%c🛑 ${DEBUGGER_NAME} stopped`, 'color: #ffaa00; font-weight: bold;');
  }

  /**
   * Get current diagnostics
   */
  function getDiagnostics() {
    return generateReport();
  }

  /**
   * Export debugger API
   */
  window.uiLoadingLiveDebugger = {
    start,
    stop,
    printReport,
    getDiagnostics,
    runDiagnostics,
    VERSION,
    NAME: DEBUGGER_NAME
  };

  // Auto-start if DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(start, 1000);
    });
  } else {
    setTimeout(start, 1000);
  }

  console.log(`%c✅ ${DEBUGGER_NAME} v${VERSION} loaded`, 'color: #00ff88; font-weight: bold;');
  console.log(`%c💡 Auto-starting in 1 second...`, 'color: #00d9ff;');
  console.log(`%c💡 Or run: uiLoadingLiveDebugger.start()`, 'color: #00d9ff;');

})();

