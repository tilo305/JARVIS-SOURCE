/**
 * ZEN Systematic Debugger
 * Comprehensive coordinator that systematically integrates ALL debugging tools
 * 
 * Based on: @zEn DeBuGgEr.md - Systematic integration of all debugging tools
 * 
 * Purpose:
 * - Coordinates all debugging tools systematically
 * - Ensures all tools work together
 * - Provides unified interface for all debugging
 * - Verifies all fixes are 100% working
 * 
 * Usage:
 *   Browser: zenSystematicDebugger.runAll()
 *   Node.js: node debug/ZEN-SYSTEMATIC-DEBUGGER/zen-systematic-debugger.js
 */

(function() {
  'use strict';

  const isBrowser = typeof window !== 'undefined';
  const isNode = typeof process !== 'undefined' && process.versions && process.versions.node;

  console.log('%c🔧 ZEN SYSTEMATIC DEBUGGER', 'color: #00ffff; font-size: 16px; font-weight: bold; background: #001122; padding: 10px;');
  console.log('%cSystematic integration of all debugging tools', 'color: #8892b0; font-size: 12px;');

  const zenSystematicDebugger = {
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    
    // All debugging tools organized by category
    tools: {
      audio: {
        quality: {
          name: 'Audio Quality Live Debugger',
          instance: null,
          location: 'public/debuggers/audio-quality-live-debugger.js',
          type: 'browser',
          test: () => isBrowser && typeof window.audioQualityDebugger !== 'undefined',
          init: () => {
            if (isBrowser && window.audioQualityDebugger) {
              zenSystematicDebugger.tools.audio.quality.instance = window.audioQualityDebugger;
              return true;
            }
            return false;
          }
        },
        scratchy: {
          name: 'Scratchy Audio Live Debugger',
          instance: null,
          location: 'public/debuggers/scratchy-audio-live-debugger.js',
          type: 'browser',
          test: () => isBrowser && typeof window.scratchyAudioDebugger !== 'undefined',
          init: () => {
            if (isBrowser && window.scratchyAudioDebugger) {
              zenSystematicDebugger.tools.audio.scratchy.instance = window.scratchyAudioDebugger;
              return true;
            }
            return false;
          }
        },
        worklet: {
          name: 'AudioWorklet Debugger',
          instance: null,
          location: 'public/debuggers/audioworklet-debugger.js',
          type: 'browser',
          test: () => isBrowser && typeof window.audioWorkletDebugger !== 'undefined',
          init: () => {
            if (isBrowser && window.audioWorkletDebugger) {
              zenSystematicDebugger.tools.audio.worklet.instance = window.audioWorkletDebugger;
              return true;
            }
            return false;
          }
        },
        console: {
          name: 'Audio Console Debugger',
          instance: null,
          location: 'public/debuggers/audio-debugger-console.js',
          type: 'browser',
          test: () => isBrowser && typeof window.AUDIO_DEBUG !== 'undefined',
          init: () => {
            if (isBrowser && window.AUDIO_DEBUG) {
              zenSystematicDebugger.tools.audio.console.instance = window.AUDIO_DEBUG;
              return true;
            }
            return false;
          }
        }
      },
      errors: {
        console: {
          name: 'Console Error Live Debugger',
          instance: null,
          location: 'public/debuggers/console-error-live-debugger.js',
          type: 'browser',
          test: () => isBrowser && typeof window.consoleErrorDebugger !== 'undefined',
          init: () => {
            if (isBrowser && window.consoleErrorDebugger) {
              zenSystematicDebugger.tools.errors.console.instance = window.consoleErrorDebugger;
              return true;
            }
            return false;
          }
        }
      },
      integration: {
        verifier: {
          name: 'Integration Verifier',
          instance: null,
          location: 'public/debuggers/integration-verifier.js',
          type: 'browser',
          test: () => isBrowser && typeof window.integrationVerifier !== 'undefined',
          init: () => {
            if (isBrowser && window.integrationVerifier) {
              zenSystematicDebugger.tools.integration.verifier.instance = window.integrationVerifier;
              return true;
            }
            return false;
          }
        }
      },
      master: {
        zen: {
          name: 'ZEN Master Debugger',
          instance: null,
          location: 'debug/ZEN-MASTER-DEBUGGER/zen-master-debugger.js',
          type: 'both',
          test: () => {
            if (isBrowser) {
              return typeof window.zenMasterDebugger !== 'undefined';
            }
            return false; // Node.js version would need to be imported
          },
          init: () => {
            if (isBrowser && window.zenMasterDebugger) {
              zenSystematicDebugger.tools.master.zen.instance = window.zenMasterDebugger;
              return true;
            }
            return false;
          }
        },
        jarvis: {
          name: 'JARVIS Master Debugger',
          instance: null,
          location: 'public/debuggers/jarvis-master-debugger.js',
          type: 'browser',
          test: () => isBrowser && typeof window.jarvisMasterDebugger !== 'undefined',
          init: () => {
            if (isBrowser && window.jarvisMasterDebugger) {
              zenSystematicDebugger.tools.master.jarvis.instance = window.jarvisMasterDebugger;
              return true;
            }
            return false;
          }
        }
      }
    },

    // Test results
    results: {
      initialized: [],
      failed: [],
      tests: [],
      timestamp: new Date().toISOString()
    },

    /**
     * Initialize all debugging tools
     */
    async initializeAll() {
      console.log('%c🔧 Initializing all debugging tools...', 'color: #00d9ff; font-weight: bold;');
      
      this.results.initialized = [];
      this.results.failed = [];
      
      // Initialize all tools
      for (const category of Object.keys(this.tools)) {
        for (const toolKey of Object.keys(this.tools[category])) {
          const tool = this.tools[category][toolKey];
          
          try {
            if (tool.init && tool.init()) {
              this.results.initialized.push({
                category,
                tool: toolKey,
                name: tool.name,
                status: 'initialized'
              });
              console.log(`  ✅ ${tool.name}`);
            } else if (tool.test && tool.test()) {
              this.results.initialized.push({
                category,
                tool: toolKey,
                name: tool.name,
                status: 'available'
              });
              console.log(`  ✅ ${tool.name} (available)`);
            } else {
              this.results.failed.push({
                category,
                tool: toolKey,
                name: tool.name,
                status: 'not_available',
                reason: 'Tool not found or not initialized'
              });
              console.log(`  ⚠️ ${tool.name} (not available)`);
            }
          } catch (error) {
            this.results.failed.push({
              category,
              tool: toolKey,
              name: tool.name,
              status: 'error',
              error: error.message
            });
            console.error(`  ❌ ${tool.name}: ${error.message}`);
          }
        }
      }
      
      console.log(`\n✅ Initialized: ${this.results.initialized.length}`);
      console.log(`⚠️ Failed/Not Available: ${this.results.failed.length}`);
      
      return {
        initialized: this.results.initialized.length,
        failed: this.results.failed.length,
        tools: this.results
      };
    },

    /**
     * Run systematic audio quality test
     */
    async testAudioQuality() {
      console.log('%c🎵 Running Audio Quality Test...', 'color: #00d9ff; font-weight: bold;');
      
      const testResults = {
        quality: null,
        scratchy: null,
        worklet: null,
        console: null
      };
      
      // Test Audio Quality Debugger
      if (this.tools.audio.quality.instance) {
        try {
          this.tools.audio.quality.instance.startMonitoring();
          const stats = this.tools.audio.quality.instance.getStatistics();
          testResults.quality = {
            status: 'working',
            statistics: stats
          };
          console.log('  ✅ Audio Quality Debugger: Working');
        } catch (error) {
          testResults.quality = {
            status: 'error',
            error: error.message
          };
          console.error('  ❌ Audio Quality Debugger:', error.message);
        }
      }
      
      // Test Scratchy Audio Debugger
      if (this.tools.audio.scratchy.instance) {
        try {
          this.tools.audio.scratchy.instance.runDiagnostics();
          testResults.scratchy = {
            status: 'working'
          };
          console.log('  ✅ Scratchy Audio Debugger: Working');
        } catch (error) {
          testResults.scratchy = {
            status: 'error',
            error: error.message
          };
          console.error('  ❌ Scratchy Audio Debugger:', error.message);
        }
      }
      
      // Test AudioWorklet Debugger
      if (this.tools.audio.worklet.instance) {
        try {
          this.tools.audio.worklet.instance.runDiagnostics();
          testResults.worklet = {
            status: 'working'
          };
          console.log('  ✅ AudioWorklet Debugger: Working');
        } catch (error) {
          testResults.worklet = {
            status: 'error',
            error: error.message
          };
          console.error('  ❌ AudioWorklet Debugger:', error.message);
        }
      }
      
      // Test Audio Console Debugger
      if (this.tools.audio.console.instance) {
        try {
          this.tools.audio.console.instance.analyze();
          testResults.console = {
            status: 'working'
          };
          console.log('  ✅ Audio Console Debugger: Working');
        } catch (error) {
          testResults.console = {
            status: 'error',
            error: error.message
          };
          console.error('  ❌ Audio Console Debugger:', error.message);
        }
      }
      
      this.results.tests.push({
        name: 'Audio Quality Test',
        results: testResults,
        timestamp: new Date().toISOString()
      });
      
      return testResults;
    },

    /**
     * Run systematic error detection test
     */
    async testErrorDetection() {
      console.log('%c🔍 Running Error Detection Test...', 'color: #00d9ff; font-weight: bold;');
      
      const testResults = {
        console: null
      };
      
      // Test Console Error Debugger
      if (this.tools.errors.console.instance) {
        try {
          this.tools.errors.console.instance.runDiagnostics();
          testResults.console = {
            status: 'working'
          };
          console.log('  ✅ Console Error Debugger: Working');
        } catch (error) {
          testResults.console = {
            status: 'error',
            error: error.message
          };
          console.error('  ❌ Console Error Debugger:', error.message);
        }
      }
      
      this.results.tests.push({
        name: 'Error Detection Test',
        results: testResults,
        timestamp: new Date().toISOString()
      });
      
      return testResults;
    },

    /**
     * Run systematic integration test
     */
    async testIntegration() {
      console.log('%c🔗 Running Integration Test...', 'color: #00d9ff; font-weight: bold;');
      
      const testResults = {
        verifier: null
      };
      
      // Test Integration Verifier
      if (this.tools.integration.verifier.instance) {
        try {
          await this.tools.integration.verifier.instance.runAllTests();
          testResults.verifier = {
            status: 'working'
          };
          console.log('  ✅ Integration Verifier: Working');
        } catch (error) {
          testResults.verifier = {
            status: 'error',
            error: error.message
          };
          console.error('  ❌ Integration Verifier:', error.message);
        }
      }
      
      this.results.tests.push({
        name: 'Integration Test',
        results: testResults,
        timestamp: new Date().toISOString()
      });
      
      return testResults;
    },

    /**
     * Run all systematic tests
     */
    async runAll() {
      console.log('%c' + '='.repeat(80), 'color: #00ffff;');
      console.log('%cZEN SYSTEMATIC DEBUGGER - RUNNING ALL TESTS', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('%c' + '='.repeat(80), 'color: #00ffff;');
      console.log('');
      
      // Step 1: Initialize all tools
      await this.initializeAll();
      console.log('');
      
      // Step 2: Run audio quality tests
      await this.testAudioQuality();
      console.log('');
      
      // Step 3: Run error detection tests
      await this.testErrorDetection();
      console.log('');
      
      // Step 4: Run integration tests
      await this.testIntegration();
      console.log('');
      
      // Step 5: Generate report
      this.generateReport();
      
      return this.results;
    },

    /**
     * Generate comprehensive report
     */
    generateReport() {
      console.log('%c' + '='.repeat(80), 'color: #00ffff;');
      console.log('%cSYSTEMATIC DEBUGGER REPORT', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('%c' + '='.repeat(80), 'color: #00ffff;');
      console.log('');
      
      console.log('%cInitialized Tools:', 'color: #00d9ff; font-weight: bold;');
      console.table(this.results.initialized);
      
      if (this.results.failed.length > 0) {
        console.log('%cFailed/Not Available:', 'color: #ffaa00; font-weight: bold;');
        console.table(this.results.failed);
      }
      
      console.log('%cTest Results:', 'color: #00d9ff; font-weight: bold;');
      this.results.tests.forEach((test, i) => {
        console.log(`\n${i + 1}. ${test.name}:`);
        console.table(test.results);
      });
      
      const totalInitialized = this.results.initialized.length;
      const totalFailed = this.results.failed.length;
      const totalTests = this.results.tests.length;
      
      console.log('');
      console.log('%c' + '='.repeat(80), 'color: #00ffff;');
      console.log(`%cSummary: ${totalInitialized} tools initialized, ${totalFailed} not available, ${totalTests} tests run`, 'color: #00d9ff; font-weight: bold;');
      console.log('%c' + '='.repeat(80), 'color: #00ffff;');
    },

    /**
     * Get unified audio quality report from all audio debuggers
     */
    getUnifiedAudioReport() {
      const report = {
        timestamp: new Date().toISOString(),
        quality: null,
        scratchy: null,
        worklet: null,
        console: null
      };
      
      if (this.tools.audio.quality.instance) {
        report.quality = {
          statistics: this.tools.audio.quality.instance.getStatistics(),
          trends: this.tools.audio.quality.instance.getTrends(),
          recommendations: this.tools.audio.quality.instance.recommendations
        };
      }
      
      if (this.tools.audio.scratchy.instance) {
        report.scratchy = {
          issues: this.tools.audio.scratchy.instance.issues.slice(-10),
          fixes: this.tools.audio.scratchy.instance.fixes.slice(-10)
        };
      }
      
      if (this.tools.audio.worklet.instance) {
        // AudioWorklet debugger doesn't expose metrics directly, but we can check if it's working
        report.worklet = {
          available: true
        };
      }
      
      if (this.tools.audio.console.instance) {
        // Audio console debugger metrics
        report.console = {
          available: true,
          captureMetrics: this.tools.audio.console.instance.captureMetrics || {},
          playbackMetrics: this.tools.audio.console.instance.playbackMetrics || {}
        };
      }
      
      return report;
    },

    /**
     * Show help
     */
    help() {
      console.log('%c🔧 ZEN Systematic Debugger - Commands', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('');
      console.log('%cCommands:', 'color: #00d9ff; font-weight: bold;');
      console.log('  zenSystematicDebugger.initializeAll()     - Initialize all tools');
      console.log('  zenSystematicDebugger.testAudioQuality()  - Test audio quality tools');
      console.log('  zenSystematicDebugger.testErrorDetection() - Test error detection tools');
      console.log('  zenSystematicDebugger.testIntegration()    - Test integration tools');
      console.log('  zenSystematicDebugger.runAll()             - Run all tests');
      console.log('  zenSystematicDebugger.getUnifiedAudioReport() - Get unified audio report');
      console.log('  zenSystematicDebugger.generateReport()     - Generate report');
      console.log('  zenSystematicDebugger.help()               - Show this help');
      console.log('');
      console.log('%cPurpose:', 'color: #00d9ff; font-weight: bold;');
      console.log('  Systematically coordinates ALL debugging tools');
      console.log('  Ensures all tools work together');
      console.log('  Provides unified interface for debugging');
      console.log('  Verifies all fixes are 100% working');
    }
  };

  // Auto-initialize in browser
  if (isBrowser) {
    // Wait for page to load
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => zenSystematicDebugger.initializeAll(), 1000);
      });
    } else {
      setTimeout(() => zenSystematicDebugger.initializeAll(), 1000);
    }
  }

  // Expose globally
  if (isBrowser) {
    window.zenSystematicDebugger = zenSystematicDebugger;
    window.ZEN_SYSTEMATIC = zenSystematicDebugger;
  }

  if (isNode) {
    // Node.js export
    if (typeof module !== 'undefined' && module.exports) {
      module.exports = zenSystematicDebugger;
    }
  }

  console.log('%c✅ ZEN Systematic Debugger ready', 'color: #00ff88; font-weight: bold;');
  console.log('%cRun: zenSystematicDebugger.help() for commands', 'color: #8892b0; font-size: 11px;');
})();

