/** @type {import('jest').Config} */
export default {
  // Test environment
  testEnvironment: 'jsdom',
  
  // File extensions to consider
  moduleFileExtensions: ['js', 'json'],
  
  // Test patterns
  testMatch: [
    '<rootDir>/tests/**/*.test.js',
    '<rootDir>/tests/**/*.spec.js'
  ],
  
  // Coverage configuration
  collectCoverage: false, // Enable with --coverage flag
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html', 'json'],
  collectCoverageFrom: [
    'public/**/*.js',
    'src/**/*.js',
    'services/**/*.js',
    'utils/**/*.js',
    'ipc/**/*.js',
    '!**/node_modules/**',
    '!**/tests/**',
    '!**/*.test.js',
    '!**/*.spec.js'
  ],
  
  // Coverage thresholds (lowered for initial setup, can be increased over time)
  coverageThreshold: {
    global: {
      branches: 50,
      functions: 50,
      lines: 50,
      statements: 50
    }
  },
  
  // Setup files
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
  
  // Test timeout (30 seconds for async operations)
  testTimeout: 30000,
  
  // Verbose output
  verbose: true,
  
  // Clear mocks between tests
  clearMocks: true,
  restoreMocks: true,
  
  // Module directories
  moduleDirectories: ['node_modules', 'src'],
  
  // Module name mapping for ES modules
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
    '^electron$': '<rootDir>/tests/__mocks__/electron.js',
    '^electron-log$': '<rootDir>/tests/__mocks__/electron-log.js',
  },
  
  // Transform configuration (none needed for pure JS with ES modules)
  transform: {},
  
  // Transform ignore patterns
  transformIgnorePatterns: [
    'node_modules/(?!(.*\\.mjs$))'
  ],
  
  // Watch path ignore patterns
  watchPathIgnorePatterns: [
    '<rootDir>/node_modules',
    '<rootDir>/\\.cursor',
    '<rootDir>/\\.vscode',
    '<rootDir>/coverage'
  ],
  
  // Module path ignore patterns
  modulePathIgnorePatterns: [
    '<rootDir>/node_modules',
    '<rootDir>/\\.cursor',
    '<rootDir>/\\.vscode',
    '<rootDir>/coverage'
  ],
  
  // Worker configuration
  maxWorkers: '50%',
  
  // Root directory
  rootDir: process.cwd(),
  roots: ['<rootDir>']
};

