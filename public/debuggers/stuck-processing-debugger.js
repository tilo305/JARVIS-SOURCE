/**
 * Stuck Processing Live Debugger
 * 
 * Comprehensive debugging tool for detecting and fixing stuck processing states
 * Specifically fixes: "Processing timeout - resetting" warnings
 * 
 * Based on: @gHiDrA eNgInEeRiNg.md and @zEn DeBuGgEr.md patterns
 */

(function() {
  'use strict';

  console.log('%c🔧 STUCK PROCESSING DEBUGGER INITIALIZED', 'color: #00ff88; font-size: 16px; font-weight: bold; background: #001122; padding: 10px;');

  const StuckProcessingDebugger = {
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    monitoring: false,
    monitoringInterval: null,
    diagnostics: {
      processingState: null,
      timeoutStatus: null,
      eventFlow: null,
      stuckDetections: [],
      fixes: []
    },
    stateHistory: [],

    /**
     * Run comprehensive diagnostics
     */
    async runDiagnostics() {
      console.log('%c🔍 Running Stuck Processing Diagnostics...', 'color: #00d9ff; font-weight: bold;');
      console.log('='.repeat(70));
      
      const results = {
        timestamp: new Date().toISOString(),
        processingState: await this.checkProcessingState(),
        timeoutStatus: await this.checkTimeoutStatus(),
        eventFlow: await this.checkEventFlow(),
        stuckDetections: await this.detectStuckStates(),
        fixes: await this.suggestFixes()
      };

      this.diagnostics = results;
      this.printDiagnostics(results);
      return results;
    },

    /**
     * Check current processing state
     */
    async checkProcessingState() {
      console.log('%c📋 Checking Processing State...', 'color: #00d9ff; font-weight: bold;');
      
      const state = {
        isProcessing: false,
        status: 'unknown',
        timestamp: Date.now()
      };

      // Check status element
      const statusEl = document.getElementById('status');
      if (statusEl) {
        state.status = statusEl.textContent || 'unknown';
        state.isProcessing = state.status === 'Processing...';
      }

      // Check for stuck processing indicators
      if (state.isProcessing) {
        // Check how long it's been processing
        const processingStartTime = this.getProcessingStartTime();
        if (processingStartTime) {
          const processingDuration = Date.now() - processingStartTime;
          state.processingDuration = processingDuration;
          state.isStuck = processingDuration > 15000; // 15 seconds
        }
      }

      return state;
    },

    /**
     * Check timeout status
     */
    async checkTimeoutStatus() {
      console.log('%c📋 Checking Timeout Status...', 'color: #00d9ff; font-weight: bold;');
      
      const status = {
        timeoutActive: false,
        timeoutDuration: null,
        timeoutThreshold: 15000, // 15 seconds
        issues: []
      };

      // Check if status is stuck in "Processing..."
      const statusEl = document.getElementById('status');
      if (statusEl && statusEl.textContent === 'Processing...') {
        // Check how long it's been processing
        const processingStart = this.getProcessingStartTime();
        if (processingStart) {
          const duration = Date.now() - processingStart;
          if (duration > status.timeoutThreshold) {
            status.timeoutActive = true;
            status.timeoutDuration = duration;
            status.issues.push({
              type: 'STUCK_PROCESSING',
              duration: duration,
              description: `Status stuck in "Processing..." for ${Math.round(duration / 1000)}s`
            });
          }
        }
      }

      return status;
    },

    /**
     * Check event flow
     */
    async checkEventFlow() {
      console.log('%c📋 Checking Event Flow...', 'color: #00d9ff; font-weight: bold;');
      
      const flow = {
        voiceAPIAvailable: typeof window.voiceAPI !== 'undefined',
        voiceBridgeAPIAvailable: typeof window.voiceBridgeAPI !== 'undefined',
        eventListenersRegistered: false,
        recentEvents: []
      };

      if (flow.voiceAPIAvailable || flow.voiceBridgeAPIAvailable) {
        flow.eventListenersRegistered = true;
      }

      return flow;
    },

    /**
     * Detect stuck states
     */
    async detectStuckStates() {
      console.log('%c📋 Detecting Stuck States...', 'color: #00d9ff; font-weight: bold;');
      
      const detections = [];

      // Check 1: Status stuck in Processing...
      const statusEl = document.getElementById('status');
      if (statusEl && statusEl.textContent === 'Processing...') {
        const processingStart = this.getProcessingStartTime();
        if (processingStart) {
          const duration = Date.now() - processingStart;
          if (duration > 15000) {
            detections.push({
              type: 'STUCK_PROCESSING_STATUS',
              severity: 'HIGH',
              duration: duration,
              description: `Status stuck in "Processing..." for ${Math.round(duration / 1000)}s`,
              fix: 'Clear processing timeout and reset status'
            });
          }
        }
      }

      return detections;
    },

    /**
     * Suggest fixes
     */
    async suggestFixes() {
      console.log('%c📋 Generating Fix Suggestions...', 'color: #00d9ff; font-weight: bold;');
      
      const fixes = [];
      const stuckDetections = await this.detectStuckStates();

      // Fix 1: Clear stuck processing status
      const stuckStatus = stuckDetections.find(d => d.type === 'STUCK_PROCESSING_STATUS');
      if (stuckStatus) {
        fixes.push({
          id: 'fix-1',
          title: 'Clear Stuck Processing Status',
          description: 'Status is stuck in "Processing..." state',
          steps: [
            '1. Clear processing timeout',
            '2. Reset status to "Ready"',
            '3. Add message to user about timeout',
            '4. Ensure timeout is cleared in all event handlers'
          ],
          priority: 'CRITICAL',
          autoFix: () => this.clearStuckProcessing()
        });
      }

      this.diagnostics.fixes = fixes;
      return fixes;
    },

    /**
     * Clear stuck processing state
     */
    clearStuckProcessing() {
      console.log('%c🔧 Clearing Stuck Processing State...', 'color: #00ff88; font-weight: bold;');
      
      // Reset status
      const statusEl = document.getElementById('status');
      if (statusEl && statusEl.textContent === 'Processing...') {
        statusEl.textContent = 'Ready';
        statusEl.className = 'status-indicator ready';
        
        // Try to add system message
        const messagesEl = document.getElementById('messages');
        if (messagesEl) {
          const messageEl = document.createElement('div');
          messageEl.className = 'message system';
          messageEl.textContent = 'Processing timeout - reset to ready state';
          messagesEl.appendChild(messageEl);
        }
        
        console.log('✅ Stuck processing state cleared');
        return true;
      }
      
      return false;
    },

    /**
     * Get processing start time from state history
     */
    getProcessingStartTime() {
      // Look for when status changed to Processing...
      const processingStart = this.stateHistory
        .filter(s => s.status === 'Processing...')
        .sort((a, b) => b.timestamp - a.timestamp)[0];
      
      return processingStart ? processingStart.timestamp : null;
    },

    /**
     * Start monitoring
     */
    startMonitoring() {
      if (this.monitoring) {
        console.warn('⚠️ Monitoring already active');
        return;
      }

      console.log('%c🔍 Starting Stuck Processing Monitoring...', 'color: #00d9ff; font-weight: bold;');
      this.monitoring = true;

      // Monitor status changes
      this.monitoringInterval = setInterval(() => {
        const statusEl = document.getElementById('status');
        if (statusEl) {
          const status = statusEl.textContent;
          const timestamp = Date.now();
          
          // Record state change
          this.stateHistory.push({
            status,
            timestamp,
            event: null
          });
          
          // Keep only last 50 states
          if (this.stateHistory.length > 50) {
            this.stateHistory.shift();
          }

          // Check for stuck processing
          if (status === 'Processing...') {
            const processingStart = this.getProcessingStartTime();
            if (processingStart) {
              const duration = Date.now() - processingStart;
              if (duration > 15000 && duration % 5000 < 1000) {
                // Log every 5 seconds when stuck
                console.warn(`⚠️ Processing stuck for ${Math.round(duration / 1000)}s`);
              }
            }
          }
        }
      }, 1000); // Check every second
    },

    /**
     * Stop monitoring
     */
    stopMonitoring() {
      if (!this.monitoring) {
        return;
      }

      console.log('%c🛑 Stopping Monitoring...', 'color: #ff6b6b; font-weight: bold;');
      this.monitoring = false;

      if (this.monitoringInterval) {
        clearInterval(this.monitoringInterval);
        this.monitoringInterval = null;
      }
    },

    /**
     * Print diagnostics results
     */
    printDiagnostics(results) {
      console.log('\n');
      console.log('%c📊 DIAGNOSTICS RESULTS', 'color: #00ff88; font-size: 14px; font-weight: bold;');
      console.log('='.repeat(70));

      // Processing State
      console.log('\n%c📋 Processing State:', 'color: #00d9ff; font-weight: bold;');
      if (results.processingState) {
        console.log(`  Status: ${results.processingState.status}`);
        console.log(`  Is Processing: ${results.processingState.isProcessing ? '✅' : '❌'}`);
        if (results.processingState.processingDuration) {
          console.log(`  Duration: ${Math.round(results.processingState.processingDuration / 1000)}s`);
          console.log(`  Is Stuck: ${results.processingState.isStuck ? '⚠️ YES' : '✅ NO'}`);
        }
      }

      // Stuck Detections
      console.log('\n%c📋 Stuck Detections:', 'color: #00d9ff; font-weight: bold;');
      if (results.stuckDetections && results.stuckDetections.length > 0) {
        results.stuckDetections.forEach((detection, idx) => {
          const severityColor = detection.severity === 'HIGH' ? '#ff6b6b' : '#ffa500';
          console.log(`  ${idx + 1}. %c${detection.type} (${detection.severity})`, `color: ${severityColor}; font-weight: bold;`);
          console.log(`     ${detection.description}`);
          console.log(`     Fix: ${detection.fix}`);
        });
      } else {
        console.log('  ✅ No stuck states detected');
      }

      // Fixes
      console.log('\n%c📋 Suggested Fixes:', 'color: #00d9ff; font-weight: bold;');
      if (results.fixes && results.fixes.length > 0) {
        results.fixes.forEach((fix, idx) => {
          const priorityColor = fix.priority === 'CRITICAL' ? '#ff6b6b' : 
                               fix.priority === 'HIGH' ? '#ffa500' : '#00d9ff';
          console.log(`\n  ${idx + 1}. %c${fix.title} (${fix.priority})`, `color: ${priorityColor}; font-weight: bold;`);
          console.log(`     ${fix.description}`);
          if (fix.steps) {
            fix.steps.forEach(step => console.log(`     ${step}`));
          }
          if (fix.autoFix) {
            console.log(`     %c[Auto-fix available - run: clearStuckProcessing()]`, 'color: #00ff88; font-style: italic;');
          }
        });
      } else {
        console.log('  ✅ No fixes needed');
      }

      console.log('\n' + '='.repeat(70));
    },

    /**
     * Export report
     */
    exportReport() {
      return {
        timestamp: new Date().toISOString(),
        version: this.version,
        diagnostics: this.diagnostics,
        stateHistory: this.stateHistory
      };
    }
  };

  // Expose to window
  window.stuckProcessingDebugger = StuckProcessingDebugger;

  // Auto-start monitoring
  setTimeout(() => {
    StuckProcessingDebugger.startMonitoring();
  }, 2000);

  // Auto-run diagnostics if requested
  if (window.autoRunStuckProcessingDebugger !== false) {
    setTimeout(() => {
      StuckProcessingDebugger.runDiagnostics().catch(err => {
        console.error('❌ Stuck Processing Debugger failed:', err);
      });
    }, 3000);
  }

  console.log('✅ Stuck Processing Debugger ready');
  console.log('   Run: stuckProcessingDebugger.runDiagnostics()');
  console.log('   Monitor: stuckProcessingDebugger.startMonitoring()');
  console.log('   Clear stuck: stuckProcessingDebugger.clearStuckProcessing()');
})();

