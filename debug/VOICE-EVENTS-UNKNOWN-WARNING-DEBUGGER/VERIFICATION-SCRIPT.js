/**
 * Verification Script for Voice Events Unknown Warning Fix
 * 
 * This script verifies that all three critical voice events are properly mapped:
 * 1. voice:ollama:response
 * 2. voice:tts:generating
 * 3. voice:tts:done
 * 
 * Run this in the browser console after the app loads to verify fixes.
 */

(function() {
  'use strict';
  
  console.log('\n' + '═'.repeat(80));
  console.log('🔍 Voice Events Verification Script');
  console.log('═'.repeat(80));
  
  const eventsToVerify = [
    'voice:ollama:response',
    'voice:tts:generating',
    'voice:tts:done'
  ];
  
  const results = {
    passed: [],
    failed: [],
    warnings: []
  };
  
  function verifyEvent(eventName) {
    return new Promise((resolve) => {
      console.log(`\n🔍 Verifying: ${eventName}`);
      
      if (!window.voiceAPI || !window.voiceAPI.on) {
        results.failed.push({
          event: eventName,
          error: 'voiceAPI not available'
        });
        console.error(`❌ ${eventName}: voiceAPI not available`);
        resolve(false);
        return;
      }
      
      // Track if warning is emitted
      let warningEmitted = false;
      const originalWarn = console.warn;
      
      console.warn = function(...args) {
        const message = args.join(' ');
        if (message.includes(`Unknown voice event: ${eventName}`)) {
          warningEmitted = true;
        }
        originalWarn.apply(console, args);
      };
      
      // Try to register the event
      let registered = false;
      let receivedData = false;
      let unsubscribe = null;
      
      try {
        // Register the event
        unsubscribe = window.voiceAPI.on(eventName, (data) => {
          receivedData = true;
          console.log(`✅ ${eventName}: Event received with data:`, data);
        });
        
        // Small delay to check for warnings
        setTimeout(() => {
          // Restore original warn
          console.warn = originalWarn;
          
          // Check if warning was emitted (this indicates missing mapping)
          if (warningEmitted) {
            results.failed.push({
              event: eventName,
              error: 'Warning emitted - event mapping missing'
            });
            console.error(`❌ ${eventName}: Warning was emitted - mapping may be missing`);
            if (unsubscribe && typeof unsubscribe === 'function') {
              try {
                unsubscribe();
              } catch (e) {
                // Ignore unsubscribe errors
              }
            }
            resolve(false);
            return;
          }
          
          // If we got here and no warning, registration was successful
          // Note: unsubscribe might be undefined for some events, but that's OK if no warning
          registered = true;
          console.log(`✅ ${eventName}: Registration successful (no warnings)`);
          
          // Wait a bit longer to see if we get data (optional - events may not fire immediately)
          setTimeout(() => {
            results.passed.push({
              event: eventName,
              registered: true,
              receivedData: receivedData,
              hasUnsubscribe: typeof unsubscribe === 'function'
            });
            console.log(`✅ ${eventName}: Verification PASSED`);
            if (unsubscribe && typeof unsubscribe === 'function') {
              try {
                unsubscribe();
              } catch (e) {
                // Ignore unsubscribe errors
              }
            }
            resolve(true);
          }, 200);
        }, 50);
        
      } catch (error) {
        console.warn = originalWarn;
        results.failed.push({
          event: eventName,
          error: error.message
        });
        console.error(`❌ ${eventName}: Error - ${error.message}`);
        resolve(false);
      }
    });
  }
  
  async function runVerification() {
    console.log('\n🚀 Starting verification...\n');
    
    for (const eventName of eventsToVerify) {
      await verifyEvent(eventName);
    }
    
    // Generate report
    console.log('\n' + '═'.repeat(80));
    console.log('📊 VERIFICATION REPORT');
    console.log('═'.repeat(80));
    
    console.log(`\n✅ Passed: ${results.passed.length}/${eventsToVerify.length}`);
    results.passed.forEach(result => {
      console.log(`   - ${result.event}`);
    });
    
    if (results.failed.length > 0) {
      console.log(`\n❌ Failed: ${results.failed.length}/${eventsToVerify.length}`);
      results.failed.forEach(result => {
        console.log(`   - ${result.event}: ${result.error}`);
      });
    }
    
    if (results.warnings.length > 0) {
      console.log(`\n⚠️ Warnings: ${results.warnings.length}`);
      results.warnings.forEach(warning => {
        console.log(`   - ${warning}`);
      });
    }
    
    const allPassed = results.failed.length === 0;
    
    if (allPassed) {
      console.log('\n✅ ALL VERIFICATIONS PASSED - Fixes are working correctly!');
    } else {
      console.log('\n❌ SOME VERIFICATIONS FAILED - Review errors above');
    }
    
    console.log('═'.repeat(80) + '\n');
    
    return {
      allPassed,
      results
    };
  }
  
  // Auto-run if voiceAPI is available, otherwise wait
  if (window.voiceAPI && window.voiceAPI.on) {
    runVerification().then(result => {
      window.voiceEventsVerification = result;
    });
  } else {
    console.log('⏳ Waiting for voiceAPI...');
    let retries = 0;
    const maxRetries = 20;
    const checkInterval = setInterval(() => {
      retries++;
      if (window.voiceAPI && window.voiceAPI.on) {
        clearInterval(checkInterval);
        runVerification().then(result => {
          window.voiceEventsVerification = result;
        });
      } else if (retries >= maxRetries) {
        clearInterval(checkInterval);
        console.error('❌ voiceAPI not available after 10 seconds');
      }
    }, 500);
  }
  
  // Expose manual run function
  window.verifyVoiceEvents = runVerification;
  
  console.log('💡 Run manually: window.verifyVoiceEvents()\n');
  
})();

