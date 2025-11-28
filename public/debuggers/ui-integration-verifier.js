/**
 * UI Integration Verifier
 * Comprehensive verification of all frontend-backend connections
 * 
 * This script verifies:
 * 1. All preload APIs are properly exposed
 * 2. All IPC handlers are registered
 * 3. All event listeners are properly connected
 * 4. All service bridges are functional
 */

(function() {
  'use strict';

  const verifier = {
    name: 'UI Integration Verifier',
    version: '1.0.0',
    results: {
      apis: {},
      ipc: {},
      events: {},
      services: {},
      overall: 'pending'
    },

    /**
     * Verify all exposed APIs
     */
    async verifyAPIs() {
      console.log('%c🔍 Verifying Exposed APIs...', 'color: #00d9ff; font-weight: bold; font-size: 14px;');
      
      const requiredAPIs = {
        // Core APIs
        electronAPI: ['invoke', 'send', 'on', 'once', 'removeListener', 'removeAllListeners'],
        voiceAPI: ['initialize', 'startListening', 'endSpeech', 'sendAudio', 'sendTextMessage', 'interrupt', 'close', 'on'],
        ollamaAPI: ['chat', 'listModels', 'switchModel', 'getHistory', 'clearHistory', 'getMetrics', 'on'],
        cartesiaAPI: ['connect', 'disconnect', 'startListening', 'stopListening', 'sendAudio', 'speak', 'cancelSpeech', 'getStatus', 'getStats', 'on'],
        memoryAPI: ['initSession', 'endSession', 'getSession', 'setSession', 'listSessions', 'deleteSession', 'chat', 'getHistory', 'search', 'addMessage', 'setRAG', 'getContext', 'checkHealth', 'getMetrics', 'getStatus', 'on'],
        googleHomeAPI: ['initialize', 'getAuthUrl', 'handleAuthCallback', 'listDevices', 'executeCommand', 'on'],
        visionAPI: ['analyzeImage', 'analyzeBase64', 'captureScreen', 'captureActiveWindow', 'listModels', 'switchModel', 'on'],
        screenAPI: ['capture', 'captureWindow'],
        systemControlAPI: ['execute', 'isSystemCommand'],
        mcpAPI: ['initialize', 'listServers', 'connectServer', 'disconnectServer', 'callTool', 'listTools', 'listResources', 'getResource', 'getStatus', 'on'],
        configAPI: ['getSafe', 'checkService', 'listConfigured'],
        blenderAPI: ['checkAvailable', 'processHologram', 'getStatus', 'cancel'],
        dockerAPI: ['checkAvailable', 'listContainers', 'createMCPServer'],
        vadAPI: ['enable', 'disable', 'getStatus', 'setThreshold', 'setSilenceDuration', 'on'],
        wakeWordAPI: ['sendAudioToWakeWord', 'checkWakeWordStatus', 'on'],
        windowAPI: ['minimize', 'maximize', 'close', 'isMaximized', 'toggleDevTools', 'onStateChanged'],
        systemAPI: ['getInfo', 'getPerformanceMetrics'],
        envAPI: ['get', 'has', 'all', 'keys']
      };

      const apiResults = {};

      for (const [apiName, methods] of Object.entries(requiredAPIs)) {
        const api = window[apiName];
        const result = {
          exists: !!api,
          methods: {},
          status: 'pending'
        };

        if (!api) {
          result.status = 'missing';
          result.error = `${apiName} is not exposed on window`;
          apiResults[apiName] = result;
          continue;
        }

        let allMethodsExist = true;
        for (const method of methods) {
          const methodExists = typeof api[method] === 'function';
          result.methods[method] = methodExists;
          if (!methodExists) {
            allMethodsExist = false;
          }
        }

        result.status = allMethodsExist ? 'complete' : 'incomplete';
        if (!allMethodsExist) {
          const missing = methods.filter(m => !result.methods[m]);
          result.error = `Missing methods: ${missing.join(', ')}`;
        }

        apiResults[apiName] = result;
      }

      this.results.apis = apiResults;
      this.printAPIResults(apiResults);
      return apiResults;
    },

    /**
     * Print API verification results
     */
    printAPIResults(results) {
      const statusColors = {
        complete: 'color: #00ff88;',
        incomplete: 'color: #ffaa00;',
        missing: 'color: #ff4444;'
      };

      for (const [apiName, result] of Object.entries(results)) {
        const color = statusColors[result.status] || 'color: #888;';
        const icon = result.status === 'complete' ? '✅' : result.status === 'incomplete' ? '⚠️' : '❌';
        
        console.log(`%c${icon} ${apiName}: ${result.status}`, color);
        
        if (result.error) {
          console.log(`   ${result.error}`);
        }
        
        if (result.status === 'incomplete') {
          const missing = Object.entries(result.methods)
            .filter(([_, exists]) => !exists)
            .map(([method]) => method);
          console.log(`   Missing: ${missing.join(', ')}`);
        }
      }
    },

    /**
     * Verify IPC handlers are registered
     */
    async verifyIPCHandlers() {
      console.log('%c🔍 Verifying IPC Handlers...', 'color: #00d9ff; font-weight: bold; font-size: 14px;');
      
      if (!window.electronAPI || !window.electronAPI.invoke) {
        console.error('❌ electronAPI.invoke not available - cannot verify IPC handlers');
        return {};
      }

      const ipcChannels = [
        // System
        'system:info',
        'performance:metrics',
        'window:minimize',
        'window:maximize',
        'window:close',
        'window:isMaximized',
        'window:toggleDevTools',
        
        // Voice Bridge
        'voice-bridge:initialize',
        'voice-bridge:start-listening',
        'voice-bridge:stop-listening',
        'voice-bridge:process-text',
        'voice-bridge:interrupt',
        
        // Cartesia
        'cartesia:connect',
        'cartesia:disconnect',
        'cartesia:stt:start',
        'cartesia:stt:stop',
        'cartesia:send-audio',
        'cartesia:tts:speak',
        'cartesia:tts:cancel',
        'cartesia:get-status',
        'cartesia:get-stats',
        
        // Ollama
        'ollama:chat',
        'ollama:list-models',
        'ollama:switch-model',
        'ollama:get-history',
        'ollama:clear-history',
        'ollama:get-metrics',
        
        // Memory
        'memory:init-session',
        'memory:end-session',
        'memory:get-session',
        'memory:set-session',
        'memory:list-sessions',
        'memory:delete-session',
        'memory:chat',
        'memory:get-history',
        'memory:search',
        'memory:add-message',
        'memory:set-rag',
        'memory:get-context',
        'memory:check-health',
        'memory:get-metrics',
        'memory:get-status',
        
        // Google Home
        'google-home:initialize',
        'google-home:get-auth-url',
        'google-home:handle-auth-callback',
        'google-home:list-devices',
        'google-home:execute-command',
        
        // Vision
        'vision:analyze-image',
        'vision:analyze-base64',
        'vision:capture-screen',
        'vision:capture-active-window',
        'vision:list-models',
        'vision:switch-model',
        
        // System Control
        'system-control:execute',
        'system-control:isSystemCommand',
        
        // MCP
        'mcp:initialize',
        'mcp:list-servers',
        'mcp:connect-server',
        'mcp:disconnect-server',
        'mcp:call-tool',
        'mcp:list-tools',
        'mcp:list-resources',
        'mcp:get-resource',
        'mcp:get-status',
        
        // Config
        'config:get-safe',
        'config:check-service',
        'config:list-configured',
        
        // Blender
        'blender:check-available',
        'blender:process-hologram',
        'blender:get-status',
        'blender:cancel',
        
        // Docker
        'docker-desktop:check-available',
        'docker-desktop:list-containers',
        'docker-desktop:create-mcp-server',
        
        // VAD
        'vad:enable',
        'vad:disable',
        'vad:get-status',
        'vad:set-threshold',
        'vad:set-silence-duration',
        
        // Porcupine
        'porcupine:initialize',
        'porcupine:start',
        'porcupine:stop',
        'porcupine:process-audio',
        'porcupine:get-status'
      ];

      const ipcResults = {};
      const testPromises = [];

      for (const channel of ipcChannels) {
        testPromises.push(
          window.electronAPI.invoke(channel)
            .then(() => {
              ipcResults[channel] = { status: 'registered', error: null };
            })
            .catch(error => {
              // Check if it's a "No handler registered" error or service not ready
              const isNoHandler = error.message?.includes('No handler registered') || 
                                 error.message?.includes('handler');
              const isServiceNotReady = error.message?.includes('not initialized') ||
                                       error.message?.includes('not ready') ||
                                       error.message?.includes('Service not');
              
              ipcResults[channel] = {
                status: isNoHandler ? 'missing' : isServiceNotReady ? 'service-not-ready' : 'error',
                error: error.message
              };
            })
        );
      }

      await Promise.allSettled(testPromises);

      this.results.ipc = ipcResults;
      this.printIPCResults(ipcResults);
      return ipcResults;
    },

    /**
     * Print IPC verification results
     */
    printIPCResults(results) {
      const statusCounts = {
        registered: 0,
        serviceNotReady: 0,
        missing: 0,
        error: 0
      };

      for (const [channel, result] of Object.entries(results)) {
        statusCounts[result.status] = (statusCounts[result.status] || 0) + 1;
      }

      console.log(`%c📊 IPC Handler Status:`, 'color: #00d9ff; font-weight: bold;');
      console.log(`   ✅ Registered: ${statusCounts.registered}`);
      console.log(`   ⏳ Service Not Ready: ${statusCounts.serviceNotReady}`);
      console.log(`   ❌ Missing: ${statusCounts.missing}`);
      console.log(`   ⚠️ Error: ${statusCounts.error}`);

      // Show missing handlers
      const missing = Object.entries(results)
        .filter(([_, result]) => result.status === 'missing')
        .map(([channel]) => channel);
      
      if (missing.length > 0) {
        console.log(`%c❌ Missing IPC Handlers:`, 'color: #ff4444; font-weight: bold;');
        missing.forEach(channel => console.log(`   - ${channel}`));
      }
    },

    /**
     * Verify event listeners
     */
    async verifyEventListeners() {
      console.log('%c🔍 Verifying Event Listeners...', 'color: #00d9ff; font-weight: bold; font-size: 14px;');
      
      const eventResults = {};

      // Test voiceAPI events
      if (window.voiceAPI && window.voiceAPI.on) {
        const testEvents = [
          'voice:bridge:ready',
          'voice:stt:interim',
          'voice:stt:complete',
          'voice:ai:speaking',
          'voice:ai:done',
          'voice:tts:audio',
          'voice:error',
          'wake-word:detected',
          'wake-word:activated',
          'wake-word:initialized',
          'wake-word:error'
        ];

        for (const event of testEvents) {
          try {
            const unsubscribe = window.voiceAPI.on(event, () => {});
            if (typeof unsubscribe === 'function') {
              unsubscribe();
              eventResults[`voiceAPI.${event}`] = { status: 'connected', error: null };
            } else {
              eventResults[`voiceAPI.${event}`] = { status: 'connected', error: null };
            }
          } catch (error) {
            eventResults[`voiceAPI.${event}`] = { status: 'error', error: error.message };
          }
        }
      } else {
        eventResults['voiceAPI'] = { status: 'missing', error: 'voiceAPI.on not available' };
      }

      // Test ollamaAPI events
      if (window.ollamaAPI && window.ollamaAPI.on) {
        const testEvents = [
          'ollama:response',
          'ollama:stream-chunk',
          'ollama:token',
          'ollama:sentence',
          'ollama:complete'
        ];

        for (const event of testEvents) {
          try {
            const unsubscribe = window.ollamaAPI.on(event, () => {});
            if (typeof unsubscribe === 'function') {
              unsubscribe();
            }
            eventResults[`ollamaAPI.${event}`] = { status: 'connected', error: null };
          } catch (error) {
            eventResults[`ollamaAPI.${event}`] = { status: 'error', error: error.message };
          }
        }
      }

      // Test cartesiaAPI events
      if (window.cartesiaAPI && window.cartesiaAPI.on) {
        const testEvents = [
          'cartesia:status',
          'cartesia:transcript',
          'cartesia:audio-chunk',
          'cartesia:audio',
          'cartesia:tts-generating',
          'cartesia:tts-done'
        ];

        for (const event of testEvents) {
          try {
            const unsubscribe = window.cartesiaAPI.on(event, () => {});
            if (typeof unsubscribe === 'function') {
              unsubscribe();
            }
            eventResults[`cartesiaAPI.${event}`] = { status: 'connected', error: null };
          } catch (error) {
            eventResults[`cartesiaAPI.${event}`] = { status: 'error', error: error.message };
          }
        }
      }

      this.results.events = eventResults;
      this.printEventResults(eventResults);
      return eventResults;
    },

    /**
     * Print event listener results
     */
    printEventResults(results) {
      const statusCounts = {
        connected: 0,
        error: 0,
        missing: 0
      };

      for (const [event, result] of Object.entries(results)) {
        statusCounts[result.status] = (statusCounts[result.status] || 0) + 1;
      }

      console.log(`%c📊 Event Listener Status:`, 'color: #00d9ff; font-weight: bold;');
      console.log(`   ✅ Connected: ${statusCounts.connected}`);
      console.log(`   ❌ Missing: ${statusCounts.missing}`);
      console.log(`   ⚠️ Error: ${statusCounts.error}`);
    },

    /**
     * Verify service bridges
     */
    async verifyServiceBridges() {
      console.log('%c🔍 Verifying Service Bridges...', 'color: #00d9ff; font-weight: bold; font-size: 14px;');
      
      const serviceResults = {};

      // Test voiceAPI bridge
      if (window.voiceAPI) {
        try {
          const status = await window.voiceAPI.initialize().catch(() => ({ success: false }));
          serviceResults.voiceAPI = {
            status: status.success ? 'ready' : 'not-ready',
            error: status.error || null
          };
        } catch (error) {
          serviceResults.voiceAPI = {
            status: 'error',
            error: error.message
          };
        }
      } else {
        serviceResults.voiceAPI = { status: 'missing', error: 'voiceAPI not available' };
      }

      // Test systemAPI bridge
      if (window.systemAPI) {
        try {
          const info = await window.systemAPI.getInfo();
          serviceResults.systemAPI = {
            status: info ? 'ready' : 'not-ready',
            error: null
          };
        } catch (error) {
          serviceResults.systemAPI = {
            status: 'error',
            error: error.message
          };
        }
      }

      // Test configAPI bridge
      if (window.configAPI) {
        try {
          const config = await window.configAPI.getSafe();
          serviceResults.configAPI = {
            status: config ? 'ready' : 'not-ready',
            error: null
          };
        } catch (error) {
          serviceResults.configAPI = {
            status: 'error',
            error: error.message
          };
        }
      }

      this.results.services = serviceResults;
      this.printServiceResults(serviceResults);
      return serviceResults;
    },

    /**
     * Print service bridge results
     */
    printServiceResults(results) {
      for (const [service, result] of Object.entries(results)) {
        const icon = result.status === 'ready' ? '✅' : result.status === 'not-ready' ? '⏳' : '❌';
        const color = result.status === 'ready' ? 'color: #00ff88;' : result.status === 'not-ready' ? 'color: #ffaa00;' : 'color: #ff4444;';
        console.log(`%c${icon} ${service}: ${result.status}`, color);
        if (result.error) {
          console.log(`   ${result.error}`);
        }
      }
    },

    /**
     * Generate comprehensive report
     */
    generateReport() {
      const report = {
        timestamp: new Date().toISOString(),
        apis: this.results.apis,
        ipc: this.results.ipc,
        events: this.results.events,
        services: this.results.services,
        summary: this.generateSummary()
      };

      return report;
    },

    /**
     * Generate summary
     */
    generateSummary() {
      const summary = {
        apis: {
          total: Object.keys(this.results.apis).length,
          complete: 0,
          incomplete: 0,
          missing: 0
        },
        ipc: {
          total: Object.keys(this.results.ipc).length,
          registered: 0,
          serviceNotReady: 0,
          missing: 0,
          error: 0
        },
        events: {
          total: Object.keys(this.results.events).length,
          connected: 0,
          error: 0,
          missing: 0
        },
        services: {
          total: Object.keys(this.results.services).length,
          ready: 0,
          notReady: 0,
          error: 0,
          missing: 0
        }
      };

      // Count API statuses
      for (const result of Object.values(this.results.apis)) {
        summary.apis[result.status] = (summary.apis[result.status] || 0) + 1;
      }

      // Count IPC statuses
      for (const result of Object.values(this.results.ipc)) {
        summary.ipc[result.status] = (summary.ipc[result.status] || 0) + 1;
      }

      // Count event statuses
      for (const result of Object.values(this.results.events)) {
        summary.events[result.status] = (summary.events[result.status] || 0) + 1;
      }

      // Count service statuses
      for (const result of Object.values(this.results.services)) {
        summary.services[result.status] = (summary.services[result.status] || 0) + 1;
      }

      // Calculate overall status
      const apiScore = summary.apis.complete / summary.apis.total;
      const ipcScore = summary.ipc.registered / summary.ipc.total;
      const eventScore = summary.events.connected / summary.events.total;
      const serviceScore = summary.services.ready / summary.services.total;

      const overallScore = (apiScore + ipcScore + eventScore + serviceScore) / 4;
      
      if (overallScore >= 0.9) {
        summary.overall = 'excellent';
      } else if (overallScore >= 0.7) {
        summary.overall = 'good';
      } else if (overallScore >= 0.5) {
        summary.overall = 'fair';
      } else {
        summary.overall = 'needs-improvement';
      }

      summary.overallScore = overallScore;

      return summary;
    },

    /**
     * Print comprehensive report
     */
    printReport() {
      const summary = this.generateSummary();
      
      console.log('%c' + '='.repeat(60), 'color: #00d9ff; font-weight: bold;');
      console.log('%c📊 UI INTEGRATION VERIFICATION REPORT', 'color: #00d9ff; font-weight: bold; font-size: 16px;');
      console.log('%c' + '='.repeat(60), 'color: #00d9ff; font-weight: bold;');
      
      console.log(`%c📦 APIs: ${summary.apis.complete}/${summary.apis.total} complete`, 
        summary.apis.complete === summary.apis.total ? 'color: #00ff88;' : 'color: #ffaa00;');
      console.log(`%c🔌 IPC: ${summary.ipc.registered}/${summary.ipc.total} registered`, 
        summary.ipc.registered === summary.ipc.total ? 'color: #00ff88;' : 'color: #ffaa00;');
      console.log(`%c📡 Events: ${summary.events.connected}/${summary.events.total} connected`, 
        summary.events.connected === summary.events.total ? 'color: #00ff88;' : 'color: #ffaa00;');
      console.log(`%c⚙️ Services: ${summary.services.ready}/${summary.services.total} ready`, 
        summary.services.ready === summary.services.total ? 'color: #00ff88;' : 'color: #ffaa00;');
      
      console.log(`%c📈 Overall Score: ${(summary.overallScore * 100).toFixed(1)}%`, 
        summary.overallScore >= 0.9 ? 'color: #00ff88; font-weight: bold;' : 
        summary.overallScore >= 0.7 ? 'color: #ffaa00; font-weight: bold;' : 
        'color: #ff4444; font-weight: bold;');
      console.log(`%c🎯 Status: ${summary.overall.toUpperCase()}`, 
        summary.overall === 'excellent' ? 'color: #00ff88; font-weight: bold;' : 
        summary.overall === 'good' ? 'color: #ffaa00; font-weight: bold;' : 
        'color: #ff4444; font-weight: bold;');
      
      console.log('%c' + '='.repeat(60), 'color: #00d9ff; font-weight: bold;');
    },

    /**
     * Run full verification
     */
    async run() {
      console.log('%c🚀 Starting UI Integration Verification...', 'color: #00d9ff; font-weight: bold; font-size: 16px;');
      console.log('%c' + '='.repeat(60), 'color: #00d9ff; font-weight: bold;');
      
      try {
        await this.verifyAPIs();
        console.log('');
        await this.verifyIPCHandlers();
        console.log('');
        await this.verifyEventListeners();
        console.log('');
        await this.verifyServiceBridges();
        console.log('');
        this.printReport();
        
        this.results.overall = this.generateSummary().overall;
        
        return this.generateReport();
      } catch (error) {
        console.error('❌ Verification failed:', error);
        this.results.overall = 'error';
        throw error;
      }
    }
  };

  // Expose to window
  window.uiIntegrationVerifier = verifier;

  // Auto-run after a short delay to ensure all APIs are loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(() => {
        console.log('%c💡 UI Integration Verifier loaded. Run: uiIntegrationVerifier.run()', 'color: #00d9ff;');
      }, 1000);
    });
  } else {
    setTimeout(() => {
      console.log('%c💡 UI Integration Verifier loaded. Run: uiIntegrationVerifier.run()', 'color: #00d9ff;');
    }, 1000);
  }

  console.log('✅ UI Integration Verifier initialized');
})();

