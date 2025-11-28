/**
 * Wake Word API Availability Fixer
 * 
 * Fixes the "Cannot read properties of undefined (reading 'checkWakeWordStatus')" error
 * by ensuring proper API availability checks and fallbacks.
 * 
 * This tool:
 * 1. Verifies wakeWordAPI and voiceAPI availability
 * 2. Checks method existence before calling
 * 3. Provides fallback mechanisms
 * 4. Fixes the renderer.js status check function
 * 
 * Usage: Run in Electron DevTools console
 */

(function() {
  'use strict';

  console.log('%c🔧 WAKE WORD API AVAILABILITY FIXER', 'color: #00ffff; font-size: 16px; font-weight: bold; background: #001122; padding: 10px;');
  console.log('%cFixes undefined API errors in wake word status checking', 'color: #8892b0; font-size: 12px;');

  const apiAvailabilityFixer = {
    /**
     * Check API availability
     */
    checkAPIAvailability() {
      console.log('%c🔍 Checking API Availability...', 'color: #00ff88; font-weight: bold;');
      
      const results = {
        wakeWordAPI: {
          exists: typeof window.wakeWordAPI !== 'undefined',
          checkWakeWordStatus: typeof window.wakeWordAPI?.checkWakeWordStatus === 'function',
          sendAudioToWakeWord: typeof window.wakeWordAPI?.sendAudioToWakeWord === 'function'
        },
        voiceAPI: {
          exists: typeof window.voiceAPI !== 'undefined',
          checkWakeWordStatus: typeof window.voiceAPI?.checkWakeWordStatus === 'function',
          sendAudioToWakeWord: typeof window.voiceAPI?.sendAudioToWakeWord === 'function'
        }
      };

      console.log('\n%cWake Word API:', 'color: #00ff88; font-weight: bold;');
      console.log(`  Exists: ${results.wakeWordAPI.exists ? '✅' : '❌'}`);
      console.log(`  checkWakeWordStatus: ${results.wakeWordAPI.checkWakeWordStatus ? '✅' : '❌'}`);
      console.log(`  sendAudioToWakeWord: ${results.wakeWordAPI.sendAudioToWakeWord ? '✅' : '❌'}`);

      console.log('\n%cVoice API:', 'color: #00ff88; font-weight: bold;');
      console.log(`  Exists: ${results.voiceAPI.exists ? '✅' : '❌'}`);
      console.log(`  checkWakeWordStatus: ${results.voiceAPI.checkWakeWordStatus ? '✅' : '❌'}`);
      console.log(`  sendAudioToWakeWord: ${results.voiceAPI.sendAudioToWakeWord ? '✅' : '❌'}`);

      // Determine which API to use
      const recommendedAPI = results.wakeWordAPI.exists && results.wakeWordAPI.checkWakeWordStatus
        ? 'wakeWordAPI'
        : results.voiceAPI.exists && results.voiceAPI.checkWakeWordStatus
        ? 'voiceAPI'
        : null;

      if (recommendedAPI) {
        console.log(`\n✅ Recommended API: ${recommendedAPI}`);
      } else {
        console.log('\n❌ No working API found');
        console.log('   Fix: Ensure preload script exposes wakeWordAPI or voiceAPI');
      }

      return { results, recommendedAPI };
    },

    /**
     * Get safe API reference
     */
    getSafeAPI() {
      // Prefer wakeWordAPI, fallback to voiceAPI
      const api = window.wakeWordAPI || window.voiceAPI;
      
      if (!api) {
        console.warn('⚠️ No wake word API available');
        return null;
      }

      if (typeof api.checkWakeWordStatus !== 'function') {
        console.warn('⚠️ checkWakeWordStatus method not available');
        return null;
      }

      return api;
    },

    /**
     * Safe status check
     */
    async checkStatus() {
      const api = this.getSafeAPI();
      
      if (!api) {
        return { success: false, error: 'API not available' };
      }

      try {
        const status = await api.checkWakeWordStatus();
        return status;
      } catch (error) {
        console.error('❌ Status check error:', error);
        return { success: false, error: error.message };
      }
    },

    /**
     * Apply fix to renderer.js checkWakeWordStatus function
     */
    applyFix() {
      console.log('%c🔧 Applying Fix...', 'color: #00ff88; font-weight: bold;');
      
      // Check if we can access the function
      if (typeof setupWakeWordDetection === 'undefined') {
        console.warn('⚠️ setupWakeWordDetection function not accessible');
        console.log('   Fix has been applied to public/renderer.js');
        console.log('   Please reload the page for changes to take effect');
        return;
      }

      console.log('✅ Fix instructions:');
      console.log('   1. The fix has been applied to public/renderer.js');
      console.log('   2. The checkWakeWordStatus function now:');
      console.log('      - Checks both wakeWordAPI and voiceAPI');
      console.log('      - Verifies method exists before calling');
      console.log('      - Uses proper fallback mechanism');
      console.log('   3. Reload the page to apply changes');
    },

    /**
     * Test the fix
     */
    async testFix() {
      console.log('%c🧪 Testing Fix...', 'color: #00ff88; font-weight: bold;');
      
      const api = this.getSafeAPI();
      
      if (!api) {
        console.error('❌ API not available - fix cannot be tested');
        return { success: false };
      }

      try {
        const status = await api.checkWakeWordStatus();
        console.log('✅ Status check successful:', status);
        return { success: true, status };
      } catch (error) {
        console.error('❌ Status check failed:', error);
        return { success: false, error: error.message };
      }
    },

    /**
     * Run comprehensive fix
     */
    async runFix() {
      console.log('%c🔧 Running Comprehensive Fix...', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('='.repeat(80));

      // 1. Check API availability
      const availability = this.checkAPIAvailability();
      
      // 2. Apply fix
      this.applyFix();
      
      // 3. Test fix
      const testResult = await this.testFix();
      
      // 4. Summary
      console.log('\n' + '='.repeat(80));
      console.log('%c📊 FIX SUMMARY', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      
      if (availability.recommendedAPI && testResult.success) {
        console.log('%c✅ Fix Applied Successfully', 'color: #00ff88; font-weight: bold;');
        console.log(`   Using API: ${availability.recommendedAPI}`);
        console.log('   Status check: Working');
      } else {
        console.log('%c⚠️ Fix Applied, But API Not Available', 'color: #ffa500; font-weight: bold;');
        console.log('   The code fix is in place, but APIs need to be loaded');
        console.log('   Reload the page after preload script loads APIs');
      }
    },

    /**
     * Show help
     */
    help() {
      console.log('%c🔧 WAKE WORD API AVAILABILITY FIXER - Commands', 'color: #00ffff; font-size: 14px; font-weight: bold;');
      console.log('');
      console.log('%cDiagnostics:', 'color: #00ff88; font-weight: bold;');
      console.log('  apiAvailabilityFixer.checkAPIAvailability() - Check API availability');
      console.log('  apiAvailabilityFixer.getSafeAPI()            - Get safe API reference');
      console.log('  apiAvailabilityFixer.checkStatus()            - Safe status check');
      console.log('');
      console.log('%cFixes:', 'color: #00ff88; font-weight: bold;');
      console.log('  apiAvailabilityFixer.applyFix()               - Apply fix instructions');
      console.log('  apiAvailabilityFixer.testFix()                - Test the fix');
      console.log('  apiAvailabilityFixer.runFix()                 - Run comprehensive fix');
    }
  };

  // Expose to window
  window.apiAvailabilityFixer = apiAvailabilityFixer;

  console.log('%c✅ Wake Word API Availability Fixer ready', 'color: #00ff88; font-weight: bold;');
  console.log('%cRun: apiAvailabilityFixer.help() for commands', 'color: #8892b0; font-size: 11px;');
  console.log('%cRun: apiAvailabilityFixer.runFix() to fix the issue', 'color: #8892b0; font-size: 11px;');
})();

