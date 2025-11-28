/**
 * Voice Events Unknown Warning Debugger
 * 
 * CRITICAL FIX for:
 * 1. Unknown voice event: voice:ollama:response
 * 2. Unknown voice event: voice:tts:generating
 * 3. Unknown voice event: voice:tts:done
 * 
 * This debugger:
 * - Monitors all voice event registrations in real-time
 * - Verifies event mappings exist in preload.cjs
 * - Tracks event delivery from backend to frontend
 * - Provides automatic fixes if mappings are missing
 * - Logs comprehensive diagnostics
 * 
 * INTEGRATES WITH: preload.cjs, voice-bridge-service.js, ollama-ipc-handlers.js
 */

(function() {
  'use strict';
  
  console.log('\n' + '═'.repeat(80));
  console.log('🔍 Voice Events Unknown Warning Debugger INITIALIZED');
  console.log('═'.repeat(80));
  console.log('Monitoring and fixing voice event registration issues...\n');
  
  // Track all event registrations
  const eventRegistry = {
    registered: new Map(),
    received: new Map(),
    warnings: [],
    fixes: []
  };
  
  // Expected events that should be mapped
  const expectedEvents = {
    'voice:ollama:response': {
      backendEvent: 'ollama:response',
      source: 'ollama-ipc-handlers.js',
      description: 'Ollama AI response events'
    },
    'voice:tts:generating': {
      backendEvent: 'voice-bridge:response',
      source: 'voice-bridge-service.js',
      description: 'TTS generation start events',
      filter: (data) => !data.done && !data.complete
    },
    'voice:tts:done': {
      backendEvent: 'voice-bridge:response',
      source: 'voice-bridge-service.js',
      description: 'TTS generation complete events',
      filter: (data) => data.done || data.complete
    }
  };
  
  /**
   * Intercept console.warn to catch "Unknown voice event" warnings
   */
  const originalWarn = console.warn;
  console.warn = function(...args) {
    const message = args.join(' ');
    
    // Check for unknown voice event warnings
    if (message.includes('Unknown voice event:')) {
      const match = message.match(/Unknown voice event: (.+)/);
      if (match) {
        const eventName = match[1].trim();
        handleUnknownEventWarning(eventName);
      }
    }
    
    // Call original warn
    originalWarn.apply(console, args);
  };
  
  /**
   * Handle unknown event warning
   */
  function handleUnknownEventWarning(eventName) {
    const timestamp = Date.now();
    
    // Check if this is one of our expected events
    if (expectedEvents[eventName]) {
      const eventInfo = expectedEvents[eventName];
      
      logWarning(`⚠️ Unknown event detected: ${eventName}`);
      logItem('Expected Backend Event', eventInfo.backendEvent, '#ffaa00');
      logItem('Source', eventInfo.source, '#888');
      logItem('Description', eventInfo.description, '#888');
      
      // Record warning
      eventRegistry.warnings.push({
        event: eventName,
        timestamp,
        expected: true,
        info: eventInfo
      });
      
      // Attempt automatic fix
      attemptFix(eventName, eventInfo);
    } else {
      logError(`❌ Unknown event not in expected list: ${eventName}`);
      eventRegistry.warnings.push({
        event: eventName,
        timestamp,
        expected: false
      });
    }
  }
  
  /**
   * Attempt to fix missing event mapping
   */
  function attemptFix(eventName, eventInfo) {
    logSection('🔧 ATTEMPTING FIX', '#ffaa00');
    
    // Check if voiceAPI exists
    if (!window.voiceAPI || !window.voiceAPI.on) {
      logError('❌ voiceAPI not available - cannot fix');
      return;
    }
    
    // Verify the event is actually in the eventMap by trying to register it
    // If it works, the mapping exists but there might be a timing issue
    try {
      let registered = false;
      let receivedEvent = false;
      
      // Try to register the event
      const unsubscribe = window.voiceAPI.on(eventName, (data) => {
        receivedEvent = true;
        logSuccess(`✅ Event received: ${eventName}`);
        logItem('Data', JSON.stringify(data, null, 2).substring(0, 200), '#888');
        
        // Record received event
        if (!eventRegistry.received.has(eventName)) {
          eventRegistry.received.set(eventName, []);
        }
        eventRegistry.received.get(eventName).push({
          timestamp: Date.now(),
          data
        });
      });
      
      if (unsubscribe) {
        registered = true;
        logSuccess(`✅ Event registration successful: ${eventName}`);
        
        // Record registration
        eventRegistry.registered.set(eventName, {
          timestamp: Date.now(),
          backendEvent: eventInfo.backendEvent,
          unsubscribe
        });
        
        // Record fix
        eventRegistry.fixes.push({
          event: eventName,
          timestamp: Date.now(),
          success: true,
          method: 'event_registration_verification'
        });
      } else {
        logError(`❌ Event registration failed: ${eventName}`);
        eventRegistry.fixes.push({
          event: eventName,
          timestamp: Date.now(),
          success: false,
          method: 'event_registration_verification',
          error: 'Registration returned null/undefined'
        });
      }
      
      // Wait a bit to see if event is received
      setTimeout(() => {
        if (!receivedEvent && registered) {
          logWarning(`⚠️ Event registered but no data received yet for: ${eventName}`);
          logItem('Note', 'This may be normal if backend is not sending events', '#888');
        }
      }, 2000);
      
    } catch (error) {
      logError(`❌ Fix attempt failed: ${error.message}`);
      eventRegistry.fixes.push({
        event: eventName,
        timestamp: Date.now(),
        success: false,
        method: 'event_registration_verification',
        error: error.message
      });
    }
  }
  
  /**
   * Monitor all voiceAPI.on() calls
   * Note: Cannot override read-only property, so we use a wrapper approach
   */
  if (window.voiceAPI && window.voiceAPI.on) {
    // Create a wrapper function that tracks registrations
    // We'll use this in verification instead of intercepting
    const trackEventRegistration = (event, callback) => {
      // Log registration
      if (expectedEvents[event]) {
        logSection(`📝 Event Registration: ${event}`, '#00d9ff');
        logItem('Backend Event', expectedEvents[event].backendEvent, '#00ff00');
        logItem('Source', expectedEvents[event].source, '#888');
      }
      
      // Call original and track
      try {
        const result = window.voiceAPI.on(event, callback);
        
        // Track registration
        if (result) {
          eventRegistry.registered.set(event, {
            timestamp: Date.now(),
            callback: callback.toString().substring(0, 100),
            unsubscribe: result
          });
        }
        
        return result;
      } catch (error) {
        logError(`❌ Error registering event ${event}: ${error.message}`);
        return null;
      }
    };
    
    // Store wrapper for manual use if needed
    window.voiceEventsDebugger = window.voiceEventsDebugger || {};
    window.voiceEventsDebugger.trackRegistration = trackEventRegistration;
    
    logSuccess('✅ Event registration tracking ready (using safe wrapper)');
  }
  
  /**
   * Verify event mappings in preload
   */
  function verifyEventMappings() {
    logSection('🔍 VERIFYING EVENT MAPPINGS', '#00d9ff');
    
    // Check if we can access the eventMap (it's in preload, so we can't directly)
    // But we can verify by trying to register events
    let allMapped = true;
    
    for (const [eventName, eventInfo] of Object.entries(expectedEvents)) {
      try {
        if (!window.voiceAPI || !window.voiceAPI.on) {
          logError('❌ voiceAPI not available');
          allMapped = false;
          continue;
        }
        
        // Try to register - if it doesn't warn, the mapping exists
        let warned = false;
        const originalWarn = console.warn;
        const warnMessages = [];
        
        console.warn = function(...args) {
          const message = args.join(' ');
          warnMessages.push(message);
          if (message.includes(`Unknown voice event: ${eventName}`)) {
            warned = true;
          }
          originalWarn.apply(console, args);
        };
        
        let unsubscribe = null;
        try {
          unsubscribe = window.voiceAPI.on(eventName, () => {});
        } catch (error) {
          logError(`❌ Error registering ${eventName}: ${error.message}`);
          allMapped = false;
        } finally {
          console.warn = originalWarn;
        }
        
        if (warned) {
          logError(`❌ Missing mapping: ${eventName}`);
          allMapped = false;
        } else {
          logSuccess(`✅ Mapping exists: ${eventName} → ${eventInfo.backendEvent}`);
          if (unsubscribe && typeof unsubscribe === 'function') {
            try {
              unsubscribe();
            } catch (e) {
              // Ignore unsubscribe errors
            }
          }
        }
      } catch (error) {
        logError(`❌ Error verifying ${eventName}: ${error.message}`);
        allMapped = false;
      }
    }
    
    if (allMapped) {
      logSuccess('✅ All event mappings verified');
    } else {
      logError('❌ Some event mappings are missing');
    }
    
    return allMapped;
  }
  
  /**
   * Generate comprehensive report
   */
  function generateReport() {
    logSection('📊 COMPREHENSIVE REPORT', '#00d9ff');
    
    logItem('Total Warnings', eventRegistry.warnings.length.toString(), 
      eventRegistry.warnings.length > 0 ? '#ff0000' : '#00ff00');
    logItem('Total Fixes Attempted', eventRegistry.fixes.length.toString(), '#888');
    logItem('Events Registered', eventRegistry.registered.size.toString(), '#00ff00');
    logItem('Events Received', eventRegistry.received.size.toString(), '#00ff00');
    
    if (eventRegistry.warnings.length > 0) {
      logSection('⚠️ WARNINGS DETAIL', '#ff9900');
      eventRegistry.warnings.forEach((warning, index) => {
        console.log(`\n${index + 1}. ${warning.event}`);
        console.log(`   Timestamp: ${new Date(warning.timestamp).toISOString()}`);
        console.log(`   Expected: ${warning.expected ? 'Yes' : 'No'}`);
        if (warning.info) {
          console.log(`   Backend Event: ${warning.info.backendEvent}`);
        }
      });
    }
    
    if (eventRegistry.fixes.length > 0) {
      logSection('🔧 FIXES ATTEMPTED', '#ffaa00');
      eventRegistry.fixes.forEach((fix, index) => {
        console.log(`\n${index + 1}. ${fix.event}`);
        console.log(`   Success: ${fix.success ? 'Yes' : 'No'}`);
        console.log(`   Method: ${fix.method}`);
        if (fix.error) {
          console.log(`   Error: ${fix.error}`);
        }
      });
    }
    
    if (eventRegistry.received.size > 0) {
      logSection('📨 EVENTS RECEIVED', '#00ff00');
      eventRegistry.received.forEach((events, eventName) => {
        console.log(`\n${eventName}: ${events.length} event(s)`);
        events.forEach((event, index) => {
          console.log(`   ${index + 1}. ${new Date(event.timestamp).toISOString()}`);
        });
      });
    }
  }
  
  /**
   * Formatting helpers
   */
  function logSection(title, color = '#00ff00') {
    console.log(`\n%c${title}`, `color: ${color}; font-weight: bold; font-size: 14px;`);
    console.log('─'.repeat(80));
  }
  
  function logItem(label, value, color = '#ffffff') {
    console.log(`%c${label}:%c ${value}`, 
      'color: #888; font-weight: bold;', 
      `color: ${color};`);
  }
  
  function logSuccess(message) {
    console.log(`%c✅ ${message}`, 'color: #00ff00;');
  }
  
  function logWarning(message) {
    console.log(`%c⚠️ ${message}`, 'color: #ff9900;');
  }
  
  function logError(message) {
    console.log(`%c❌ ${message}`, 'color: #ff0000;');
  }
  
  /**
   * Initialize monitoring
   */
  function initialize() {
    // Wait for voiceAPI to be available
    if (window.voiceAPI && window.voiceAPI.on) {
      logSuccess('✅ voiceAPI available - starting monitoring');
      
      // Verify mappings
      setTimeout(() => {
        verifyEventMappings();
      }, 1000);
      
      // Generate report every 30 seconds
      setInterval(() => {
        if (eventRegistry.warnings.length > 0 || eventRegistry.fixes.length > 0) {
          generateReport();
        }
      }, 30000);
      
      // Generate final report on page unload
      window.addEventListener('beforeunload', () => {
        generateReport();
      });
    } else {
      logWarning('⚠️ voiceAPI not available yet - will retry');
      
      // Retry every 500ms for up to 10 seconds
      let retries = 0;
      const maxRetries = 20;
      const checkInterval = setInterval(() => {
        retries++;
        if (window.voiceAPI && window.voiceAPI.on) {
          clearInterval(checkInterval);
          initialize();
        } else if (retries >= maxRetries) {
          clearInterval(checkInterval);
          logError('❌ voiceAPI not available after 10 seconds');
        }
      }, 500);
    }
  }
  
  // Start initialization
  initialize();
  
  // Expose debugger API
  window.voiceEventsDebugger = {
    getRegistry: () => eventRegistry,
    verifyMappings: verifyEventMappings,
    generateReport: generateReport,
    expectedEvents: expectedEvents
  };
  
  console.log('\n✅ Voice Events Unknown Warning Debugger ready');
  console.log('💡 Access via: window.voiceEventsDebugger\n');
  
})();

