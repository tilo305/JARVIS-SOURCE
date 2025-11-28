/**
 * Jest Test Setup File
 * Global setup and configuration for all tests
 */

import { jest, beforeAll, afterAll, beforeEach, afterEach } from '@jest/globals';

// Set test environment
process.env.NODE_ENV = 'test';

// Make jest available globally for compatibility
global.jest = jest;

// Add fetch polyfill for Node.js (needed for Supabase, Ollama, etc.)
// Node.js 18+ has native fetch, but we'll add a fallback for older versions
if (typeof globalThis.fetch === 'undefined') {
  try {
    // Try to use native fetch first (Node 18+)
    if (typeof fetch !== 'undefined') {
      globalThis.fetch = fetch;
    } else {
      // Fallback: create a simple fetch mock
      globalThis.fetch = async (url, options) => {
        const http = await import('http');
        const https = await import('https');
        const { URL } = await import('url');
        
        return new Promise((resolve, reject) => {
          const urlObj = new URL(url);
          const client = urlObj.protocol === 'https:' ? https : http;
          
          const req = client.request(url, options || {}, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
              resolve({
                ok: res.statusCode >= 200 && res.statusCode < 300,
                status: res.statusCode,
                statusText: res.statusMessage,
                json: async () => JSON.parse(data),
                text: async () => data,
                headers: res.headers
              });
            });
          });
          
          req.on('error', reject);
          if (options?.body) req.write(options.body);
          req.end();
        });
      };
    }
  } catch (error) {
    // If all else fails, create a minimal mock
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({}),
      text: async () => ''
    });
  }
}

// Mock console methods for cleaner test output (optional - uncomment to suppress)
// const originalConsole = console;
// global.console = {
//   ...originalConsole,
//   log: jest.fn(),
//   info: jest.fn(),
//   warn: jest.fn(),
//   error: jest.fn(),
// };

// Global test utilities
global.testUtils = {
  createMockRequest: () => ({
    method: 'GET',
    url: '/test',
    headers: {},
    body: {}
  }),
  
  createMockResponse: () => ({
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
    send: jest.fn().mockReturnThis(),
    end: jest.fn().mockReturnThis()
  }),
  
  createMockWebSocket: () => ({
    readyState: 1, // OPEN
    send: jest.fn(),
    ping: jest.fn(),
    close: jest.fn(),
    terminate: jest.fn(),
    on: jest.fn(),
    emit: jest.fn()
  })
};

// Global setup and teardown
beforeAll(() => {
  // Global setup before all tests
});

afterAll(() => {
  // Global cleanup after all tests
});

beforeEach(() => {
  // Setup before each test
});

afterEach(() => {
  // Cleanup after each test
  jest.clearAllMocks();
});

