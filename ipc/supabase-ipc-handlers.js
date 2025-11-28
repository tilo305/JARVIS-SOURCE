/**
 * Supabase/Memory IPC Handlers
 * Electron IPC handlers for Supabase + RAG memory services
 * 
 * @module SupabaseIPCHandlers
 * @version 1.0.0
 */

import { ipcMain } from 'electron';
import { integratedMemoryService, conversationMemoryService } from '../services/memory/index.js';

/**
 * Register all Supabase/Memory IPC handlers
 */
export function registerSupabaseIPCHandlers() {
  console.log('[IPC] Registering Supabase/Memory handlers...');

  // ============================================================
  // SESSION MANAGEMENT
  // ============================================================

  /**
   * Initialize a new conversation session
   * Channel: memory:init-session
   */
  ipcMain.handle('memory:init-session', async (event, { title, mode }) => {
    try {
      const sessionId = await integratedMemoryService.initializeSession(title || 'New Session', mode || 'voice');
      return { 
        success: true, 
        sessionId,
        message: 'Session initialized successfully'
      };
    } catch (error) {
      console.error('[IPC] memory:init-session failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * End current session
   * Channel: memory:end-session
   */
  ipcMain.handle('memory:end-session', async (event) => {
    try {
      await integratedMemoryService.endSession();
      return { 
        success: true,
        message: 'Session ended successfully'
      };
    } catch (error) {
      console.error('[IPC] memory:end-session failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Get current session ID
   * Channel: memory:get-session
   */
  ipcMain.handle('memory:get-session', async (event) => {
    try {
      const sessionId = integratedMemoryService.getCurrentSessionId();
      return { 
        success: true, 
        sessionId 
      };
    } catch (error) {
      console.error('[IPC] memory:get-session failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Set current session ID
   * Channel: memory:set-session
   */
  ipcMain.handle('memory:set-session', async (event, { sessionId }) => {
    try {
      integratedMemoryService.setCurrentSessionId(sessionId);
      return { 
        success: true,
        sessionId,
        message: 'Session set successfully'
      };
    } catch (error) {
      console.error('[IPC] memory:set-session failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Get list of sessions
   * Channel: memory:list-sessions
   */
  ipcMain.handle('memory:list-sessions', async (event, { userId, limit }) => {
    try {
      const sessions = await conversationMemoryService.getSessions(userId || null, limit || 20);
      return { 
        success: true, 
        sessions,
        count: sessions.length
      };
    } catch (error) {
      console.error('[IPC] memory:list-sessions failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Delete a session
   * Channel: memory:delete-session
   */
  ipcMain.handle('memory:delete-session', async (event, { sessionId }) => {
    try {
      await conversationMemoryService.deleteSession(sessionId);
      return { 
        success: true,
        message: 'Session deleted successfully'
      };
    } catch (error) {
      console.error('[IPC] memory:delete-session failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  // ============================================================
  // CHAT OPERATIONS
  // ============================================================

  /**
   * Send a chat message with RAG
   * Channel: memory:chat
   */
  ipcMain.handle('memory:chat', async (event, { message, options }) => {
    try {
      const result = await integratedMemoryService.chat(message, options || {});
      return { 
        success: true, 
        ...result 
      };
    } catch (error) {
      console.error('[IPC] memory:chat failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Get conversation history
   * Channel: memory:get-history
   */
  ipcMain.handle('memory:get-history', async (event, { limit }) => {
    try {
      const history = await integratedMemoryService.getHistory(limit || 20);
      return { 
        success: true, 
        history,
        count: history.length
      };
    } catch (error) {
      console.error('[IPC] memory:get-history failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Search conversation history
   * Channel: memory:search
   */
  ipcMain.handle('memory:search', async (event, { query, limit }) => {
    try {
      const results = await integratedMemoryService.search(query, limit || 10);
      return { 
        success: true, 
        results,
        count: results.length
      };
    } catch (error) {
      console.error('[IPC] memory:search failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Add a message to current session
   * Channel: memory:add-message
   */
  ipcMain.handle('memory:add-message', async (event, { role, content, metadata }) => {
    try {
      const sessionId = integratedMemoryService.getCurrentSessionId();
      if (!sessionId) {
        throw new Error('No active session');
      }
      
      const message = await conversationMemoryService.addMessage(
        sessionId,
        role,
        content,
        metadata || {}
      );
      
      return { 
        success: true, 
        message,
        messageId: message.id
      };
    } catch (error) {
      console.error('[IPC] memory:add-message failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  // ============================================================
  // RAG CONFIGURATION
  // ============================================================

  /**
   * Enable/disable RAG
   * Channel: memory:set-rag
   */
  ipcMain.handle('memory:set-rag', async (event, { enabled }) => {
    try {
      integratedMemoryService.setRAG(enabled);
      return { 
        success: true, 
        enabled,
        message: `RAG ${enabled ? 'enabled' : 'disabled'}`
      };
    } catch (error) {
      console.error('[IPC] memory:set-rag failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Get RAG context for a query
   * Channel: memory:get-context
   */
  ipcMain.handle('memory:get-context', async (event, { query, recentLimit, similarLimit, threshold }) => {
    try {
      const sessionId = integratedMemoryService.getCurrentSessionId();
      if (!sessionId) {
        throw new Error('No active session');
      }
      
      const context = await conversationMemoryService.getConversationContext(
        sessionId,
        query,
        recentLimit || 10,
        similarLimit || 5,
        threshold || 0.7
      );
      
      return { 
        success: true, 
        context 
      };
    } catch (error) {
      console.error('[IPC] memory:get-context failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  // ============================================================
  // SYSTEM STATUS
  // ============================================================

  /**
   * Check health of all services
   * Channel: memory:check-health
   */
  ipcMain.handle('memory:check-health', async (event) => {
    try {
      console.log('[IPC] memory:check-health called - executing health check...');
      const health = await integratedMemoryService.checkHealth();
      console.log('[IPC] Health check results:', JSON.stringify(health, null, 2));
      return { 
        success: true, 
        health,
        allHealthy: health.ollama && health.database && health.embeddings
      };
    } catch (error) {
      console.error('[IPC] memory:check-health failed:', error);
      console.error('[IPC] Error stack:', error.stack);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Get performance metrics
   * Channel: memory:get-metrics
   */
  ipcMain.handle('memory:get-metrics', async (event) => {
    try {
      const metrics = integratedMemoryService.getMetrics();
      return { 
        success: true, 
        metrics 
      };
    } catch (error) {
      console.error('[IPC] memory:get-metrics failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  /**
   * Get service status
   * Channel: memory:get-status
   */
  ipcMain.handle('memory:get-status', async (event) => {
    try {
      const health = await integratedMemoryService.checkHealth();
      const metrics = integratedMemoryService.getMetrics();
      const sessionId = integratedMemoryService.getCurrentSessionId();
      
      return { 
        success: true, 
        status: {
          health,
          metrics,
          sessionId,
          ragEnabled: metrics.ragEnabled,
          allHealthy: health.ollama && health.database && health.embeddings
        }
      };
    } catch (error) {
      console.error('[IPC] memory:get-status failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  });

  console.log('[IPC] ✅ Supabase/Memory handlers registered successfully');
}
export default registerSupabaseIPCHandlers;

