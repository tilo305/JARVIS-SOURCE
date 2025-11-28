/**
 * MCP Live Debugger
 * Real-time diagnostics for Model Context Protocol integrations
 *
 * Based on investigative methodology outlined in `@gHiDrA eNgInEeRiNg.md`
 * - Instrument IPC boundaries early to prevent handler duplication
 * - Verify event bridges and renderer exposure before attempting tool calls
 * - Capture telemetry for every step so regressions can be replayed
 */

(function () {
  'use strict';

  const TITLE = '%c🛰️ MCP LIVE DEBUGGER';
  const TITLE_STYLE = 'color: #00e5ff; font-size: 16px; font-weight: 700; background: #00121e; padding: 6px 10px;';
  const SECTION_STYLE = 'color: #00ff9d; font-weight: 600;';

  if (window.mcpLiveDebugger) {
    console.warn('MCP Live Debugger already initialized');
    return;
  }

  console.log(TITLE, TITLE_STYLE);
  console.log('%cReverse-engineering grade telemetry for MCP IPC surfaces', 'color: #9fb4ff; font-size: 12px;');

  const eventBuffer = [];
  const MAX_EVENT_BUFFER = 200;

  const REQUIRED_METHODS = [
    'initialize',
    'listServers',
    'connectServer',
    'disconnectServer',
    'callTool',
    'listTools',
    'listResources',
    'getResource',
    'getStatus',
    'on',
    'removeListener',
    'removeAllListeners'
  ];

  const VALID_EVENTS = [
    'mcp:server-connected',
    'mcp:server-disconnected',
    'mcp:error',
    'mcp:initialized'
  ];

  const diagnosticsTemplate = () => ({
    apiExposure: false,
    ipcResponsive: false,
    statusHealthy: false,
    initialization: false,
    serverDiscovery: false,
    eventBridge: false,
    issues: []
  });

  const mcpLiveDebugger = {
    diagnostics: diagnosticsTemplate(),
    eventSubscriptions: [],
    report: [],

    help() {
      console.group('%cMCP LIVE DEBUGGER COMMANDS', SECTION_STYLE);
      console.log('mcpLiveDebugger.runDiagnostics()   → Full pipeline audit');
      console.log('mcpLiveDebugger.watchEvents()      → Stream MCP lifecycle events');
      console.log('mcpLiveDebugger.stopWatching()     → Stop streaming events');
      console.log('mcpLiveDebugger.listServers()      → Fetch discovered servers');
      console.log('mcpLiveDebugger.exportReport()     → Dump last diagnostic report');
      console.log('mcpLiveDebugger.reset()            → Clear diagnostics');
      console.groupEnd();
    },

    reset() {
      this.diagnostics = diagnosticsTemplate();
      this.report = [];
      console.log('%cMCP diagnostics reset', 'color:#00ff9d;');
    },

    async runDiagnostics() {
      console.log('\n%c=== MCP DIAGNOSTICS START ===', SECTION_STYLE);
      this.reset();

      await this.checkAPIExposure();
      await this.checkIPCResponsiveness();
      await this.verifyStatus();
      await this.testInitialization();
      await this.verifyServerDiscovery();
      await this.checkEventBridge();

      this.generateReport();
      console.log('%c=== MCP DIAGNOSTICS COMPLETE ===\n', SECTION_STYLE);
      return this.diagnostics;
    },

    async checkAPIExposure() {
      console.group('%c1) API Exposure', SECTION_STYLE);

      if (!window.mcpAPI) {
        this.flagIssue('critical', 'window.mcpAPI is not exposed via preload');
        console.groupEnd();
        return;
      }

      const missing = REQUIRED_METHODS.filter((method) => typeof window.mcpAPI[method] !== 'function');
      if (missing.length) {
        this.flagIssue('critical', `Missing MCP API methods: ${missing.join(', ')}`);
        console.groupEnd();
        return;
      }

      this.diagnostics.apiExposure = true;
      console.log('✅ All MCP API methods exposed');
      console.groupEnd();
    },

    async checkIPCResponsiveness() {
      console.group('%c2) IPC Responsiveness', SECTION_STYLE);

      if (!this.diagnostics.apiExposure) {
        this.flagIssue('critical', 'Cannot test IPC responsiveness without MCP API');
        console.groupEnd();
        return;
      }

      try {
        const status = await window.mcpAPI.getStatus();
        if (status?.success || status?.error === 'MCP service not initialized') {
          this.diagnostics.ipcResponsive = true;
          console.log('✅ IPC handlers responding (mcp:get-status)');
        } else {
          this.flagIssue('high', `Unexpected status response: ${JSON.stringify(status)}`);
        }
      } catch (error) {
        this.flagIssue('critical', `IPC handler rejected: ${error.message}`);
      }

      console.groupEnd();
    },

    async verifyStatus() {
      console.group('%c3) Service Status', SECTION_STYLE);

      if (!this.diagnostics.ipcResponsive) {
        this.flagIssue('critical', 'Cannot verify status if IPC handlers fail');
        console.groupEnd();
        return;
      }

      try {
        const status = await window.mcpAPI.getStatus();
        if (status?.success && status.status) {
          this.diagnostics.statusHealthy = true;
          console.log('✅ MCP status payload received', status.status);
        } else {
          this.flagIssue('medium', 'MCP status payload missing, service may be offline');
        }
      } catch (error) {
        this.flagIssue('high', `Status call failed: ${error.message}`);
      }

      console.groupEnd();
    },

    async testInitialization() {
      console.group('%c4) Initialization Flow', SECTION_STYLE);

      try {
        const result = await window.mcpAPI.initialize();
        if (result?.success) {
          this.diagnostics.initialization = true;
          console.log('✅ MCP initialize returned success');
        } else {
          this.flagIssue('medium', `MCP initialize responded with error: ${result?.error}`);
        }
      } catch (error) {
        this.flagIssue('high', `MCP initialize threw: ${error.message}`);
      }

      console.groupEnd();
    },

    async verifyServerDiscovery() {
      console.group('%c5) Server Discovery', SECTION_STYLE);

      try {
        const result = await window.mcpAPI.listServers();
        if (result?.success) {
          this.diagnostics.serverDiscovery = true;
          console.log(`✅ ${result.servers?.length || 0} server(s) discovered`, result.servers || []);
        } else {
          this.flagIssue('low', `listServers returned error: ${result?.error}`);
        }
      } catch (error) {
        this.flagIssue('medium', `listServers rejected: ${error.message}`);
      }

      console.groupEnd();
    },

    async checkEventBridge() {
      console.group('%c6) Event Bridge', SECTION_STYLE);

      if (!window.mcpAPI?.on) {
        this.flagIssue('high', 'mcpAPI.on not available; cannot monitor lifecycle events');
        console.groupEnd();
        return;
      }

      const eventPromises = VALID_EVENTS.map((evt) => this.waitForEvent(evt, 250));
      const results = await Promise.all(eventPromises);
      const atLeastOne = results.some(Boolean);

      if (atLeastOne) {
        this.diagnostics.eventBridge = true;
        console.log('✅ MCP events captured during probe window');
      } else {
        this.flagIssue('low', 'No MCP lifecycle events observed within 250ms window');
      }

      console.groupEnd();
    },

    async waitForEvent(eventName, timeout = 250) {
      return new Promise((resolve) => {
        let resolved = false;
        const timer = setTimeout(() => {
          resolved = true;
          resolve(false);
        }, timeout);

        const handler = (payload) => {
          if (resolved) return;
          resolved = true;
          clearTimeout(timer);
          this.captureEvent(eventName, payload);
          resolve(true);
          window.mcpAPI.removeListener(eventName, handler);
        };

        window.mcpAPI.on(eventName, handler);
      });
    },

    watchEvents() {
      if (!window.mcpAPI?.on) {
        console.error('mcpAPI.on is not available; ensure preload exposes the event bridge');
        return;
      }

      this.stopWatching();
      VALID_EVENTS.forEach((evt) => {
        const handler = (payload) => this.captureEvent(evt, payload);
        const unsubscribe = window.mcpAPI.on(evt, handler);
        this.eventSubscriptions.push({ evt, handler, unsubscribe });
      });

      console.log('%cMCP lifecycle event streaming enabled', SECTION_STYLE);
    },

    stopWatching() {
      this.eventSubscriptions.forEach(({ evt, handler, unsubscribe }) => {
        if (typeof unsubscribe === 'function') {
          unsubscribe();
        } else if (window.mcpAPI?.removeListener) {
          window.mcpAPI.removeListener(evt, handler);
        }
      });
      this.eventSubscriptions = [];
    },

    captureEvent(eventName, payload) {
      const entry = {
        event: eventName,
        payload,
        timestamp: new Date().toISOString()
      };
      eventBuffer.push(entry);
      if (eventBuffer.length > MAX_EVENT_BUFFER) {
        eventBuffer.shift();
      }
      console.log(`%c[MCP EVENT] ${eventName}`, 'color:#7af1ff;', payload);
    },

    listServers() {
      return window.mcpAPI?.listServers?.();
    },

    exportReport() {
      const report = {
        diagnostics: this.diagnostics,
        events: [...eventBuffer]
      };
      console.log('%cMCP REPORT', SECTION_STYLE, report);
      return report;
    },

    flagIssue(severity, message) {
      this.diagnostics.issues.push({ severity, message });
      console.error(`❌ [${severity.toUpperCase()}] ${message}`);
    },

    generateReport() {
      const summary = {
        timestamp: new Date().toISOString(),
        diagnostics: this.diagnostics,
        eventsCaptured: eventBuffer.length
      };
      this.report.push(summary);
      console.log('%cDiagnostic summary:', SECTION_STYLE, summary);
    }
  };

  window.mcpLiveDebugger = mcpLiveDebugger;
  console.log('%cRun mcpLiveDebugger.help() for available commands', 'color:#9fb4ff;');
})();

