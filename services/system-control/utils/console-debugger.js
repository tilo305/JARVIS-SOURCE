/**
 * Console Debugger for System Control Service
 * Provides structured logging for debugging
 */

export function getSystemControlDebugger() {
  return {
    logCommand(command) {
      if (process.env.SYSTEM_CONTROL_DEBUG === 'true') {
        console.log('[SystemControl] Command received:', command);
      }
    },

    logRouting(command, route) {
      if (process.env.SYSTEM_CONTROL_DEBUG === 'true') {
        if (route) {
          console.log('[SystemControl] Routed to:', route.tool, route.action, 'confidence:', route.confidence);
        } else {
          console.log('[SystemControl] No route found for:', command);
        }
      }
    },

    logPermission(tool, action, hasPermission, parameters) {
      if (process.env.SYSTEM_CONTROL_DEBUG === 'true') {
        console.log(`[SystemControl] Permission check: ${tool}.${action} = ${hasPermission ? 'ALLOWED' : 'DENIED'}`);
      }
    },

    logExecutionStart(tool, action) {
      if (process.env.SYSTEM_CONTROL_DEBUG === 'true') {
        console.log(`[SystemControl] Executing: ${tool}.${action}`);
      }
    },

    logExecutionResult(success, result, latency) {
      if (process.env.SYSTEM_CONTROL_DEBUG === 'true') {
        console.log(`[SystemControl] Result: ${success ? 'SUCCESS' : 'FAILED'} (${latency}ms)`, result);
      }
    },

    logError(error, context) {
      console.error('[SystemControl] Error:', context, error);
    }
  };
}

