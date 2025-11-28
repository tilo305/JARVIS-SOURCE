/**
 * electron-log Mock for Jest Tests
 */

import { jest } from '@jest/globals';

const mockLogger = {
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
  log: jest.fn(),
  verbose: jest.fn(),
  silly: jest.fn(),
  transports: {
    file: {},
    console: {}
  }
};

// ES Module export (primary)
export default mockLogger;

// Also export as named export for compatibility
export const info = mockLogger.info;
export const warn = mockLogger.warn;
export const error = mockLogger.error;
export const debug = mockLogger.debug;
export const log = mockLogger.log;
export const verbose = mockLogger.verbose;
export const silly = mockLogger.silly;

