#!/usr/bin/env node

/**
 * FILE LOCATION VALIDATOR
 * 
 * Validates that all files are saved in their correct locations according to
 * the project structure guide in docs/PROJECT-STRUCTURE-FILE-LOCATION-GUIDE.md
 * and .cursorrules
 * 
 * This script:
 * 1. Scans all files in the project
 * 2. Validates file locations against project structure rules
 * 3. Checks naming conventions
 * 4. Reports violations with suggestions
 * 5. Can optionally fix/move files to correct locations
 * 
 * Usage:
 *   node scripts/validate-file-locations.js              # Validate only
 *   node scripts/validate-file-locations.js --fix        # Validate and fix (with confirmation)
 *   node scripts/validate-file-locations.js --check-changed  # Check only changed files (git)
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';
import readline from 'readline';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

// ANSI color codes
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m'
};

// Project structure rules
const FILE_LOCATION_RULES = {
  // Root level files
  root: {
    config: ['.cursorrules', '.env', '.env.example', '.gitignore', '.gitattributes', '.npmrc', 'package.json', 'package-lock.json', 'eslint.config.js', 'jest.config.js'],
    docs: ['README.md', 'FIXES.md', 'CHANGELOG.md', 'LICENSE'],
    entry: ['preload.cjs', 'preload.js']
  },
  
  // Directory structure with patterns
  directories: {
    'src/': {
      files: ['main.js', 'main-minimal.js', 'preload.cjs', 'preload.js', 'preload.d.ts'],
      subdirs: ['services'],
      description: 'Main application source'
    },
    'ipc/': {
      pattern: /-ipc-handlers\.js$/,
      required: ['index.js', 'ipc-utils.js'],
      allowInSubdirs: true, // Allow any files in subdirectories
      description: 'IPC handlers'
    },
    'services/': {
      subdirs: ['ai', 'cartesia', 'memory', 'system-control', 'google-home', 'hardware', 'mcp'],
      description: 'Service implementations'
    },
    'public/': {
      files: ['index.html', 'renderer.js', 'styles.css', 'Ironman_web_optimized.mp4', 'audio-capture-processor.js', 'audio-playback-processor.js'],
      subdirs: ['debuggers', 'js', 'utils'],
      description: 'Renderer process files (UI)'
    },
    'public/debuggers/': {
      pattern: /-debugger\.js$/,
      description: 'Debugger tools'
    },
    'docs/': {
      subdirs: ['implementation', 'integrations', 'verification', 'examples', 'screenshots'],
      files: ['README.md', 'CONTRIBUTING.md', 'settings.json.example'],
      description: 'Project documentation'
    },
    'debug/': {
      subdirs: [], // Dynamic - issue folders
      pattern: /FIXES-APPLIED\.md$|.*-FIX-100-PERCENT\.md$/,
      required: ['QUICK-REFERENCE-FIXES.md'],
      description: 'Debug tools and fix documentation'
    },
    'SOURCE CODE/': {
      pattern: /-source-code\.md$|\.md$/, // All markdown files, kebab-case
      required: ['README.md'],
      description: 'Protected source code documentation'
    },
    'tests/': {
      subdirs: ['assets'],
      pattern: /\.test\.js$/,
      description: 'Test files'
    },
    'utils/': {
      subdirs: ['audio'],
      files: ['settings-defaults.js', 'error-logger.js'],
      description: 'Utility functions'
    },
    'scripts/': {
      description: 'Build and verification scripts'
    },
    'integrations/': {
      pattern: /-service\.js$/,
      description: 'Integration services'
    },
    'mcp-servers/': {
      subdirs: ['docker-desktop', 'gmail', 'yahoo-fantasy'],
      required: ['README.md'],
      description: 'MCP server implementations'
    },
    'backups/': {
      pattern: /^\d{8}_\d{6}$/, // YYYYMMDD_HHMMSS format
      description: 'Backup directories'
    },
    'logs/': {
      files: ['app.log'],
      description: 'Application logs'
    }
  },
  
  // Naming conventions
  naming: {
    'ipc/*': /-ipc-handlers\.js$/,
    'public/debuggers/*': /-debugger\.js$/,
    'integrations/*': /-service\.js$/,
    'tests/*': /\.test\.js$/,
    'SOURCE CODE/*': /^[a-z0-9]+(-[a-z0-9]+)*\.md$/ // kebab-case .md files
  },
  
  // Protected files/folders that should never be deleted
  protected: [
    'SOURCE CODE/',
    'SOURCE CODE/README.md'
  ],
  
  // Files that should be in root but might be elsewhere
  mustBeInRoot: [
    '.cursorrules',
    'FIXES.md',
    'README.md',
    'package.json'
  ]
};

// Ignore patterns
const IGNORE_PATTERNS = [
  /^node_modules\//,
  /^\.git\//,
  /^\.vscode\//,
  /^\.idea\//,
  /^dist\//,
  /^build\//,
  /\.log$/,
  /^backups\/\d{8}_\d{6}\// // Backup directories
];

// Results storage
const results = {
  valid: [],
  violations: [],
  suggestions: [],
  fixed: [],
  errors: []
};

/**
 * Log with color
 */
function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

/**
 * Get all files recursively
 */
async function getAllFiles(dir, baseDir = projectRoot) {
  const files = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    const relativePath = path.relative(baseDir, fullPath).replace(/\\/g, '/');
    
    // Check ignore patterns
    if (IGNORE_PATTERNS.some(pattern => pattern.test(relativePath))) {
      continue;
    }
    
    if (entry.isDirectory()) {
      files.push(...await getAllFiles(fullPath, baseDir));
    } else {
      files.push({
        path: fullPath,
        relative: relativePath,
        name: entry.name,
        dir: path.dirname(relativePath)
      });
    }
  }
  
  return files;
}

/**
 * Get changed files from git
 */
function getChangedFiles() {
  try {
    const output = execSync('git diff --name-only --cached', { encoding: 'utf-8' });
    const staged = output.trim().split('\n').filter(f => f);
    
    const output2 = execSync('git diff --name-only', { encoding: 'utf-8' });
    const unstaged = output2.trim().split('\n').filter(f => f);
    
    return [...new Set([...staged, ...unstaged])].filter(f => f);
  } catch (error) {
    return [];
  }
}

/**
 * Check if file is in root
 */
function isRootFile(file) {
  return !file.dir || file.dir === '.' || file.dir === '';
}

/**
 * Validate root file location
 */
function validateRootFile(file) {
  const fileName = file.name;
  
  // Check config files
  if (FILE_LOCATION_RULES.root.config.includes(fileName)) {
    // Allow .gitignore and README.md in subdirectories (common practice)
    if ((fileName === '.gitignore' || fileName === 'README.md') && !isRootFile(file)) {
      return true; // These can exist in subdirectories
    }
    if (!isRootFile(file)) {
      results.violations.push({
        file: file.relative,
        issue: 'Root config file in wrong location',
        expected: `/${fileName}`,
        actual: file.relative
      });
      return false;
    }
    return true;
  }
  
  // Check doc files
  if (FILE_LOCATION_RULES.root.docs.includes(fileName)) {
    // README.md can exist in subdirectories - that's valid
    if (fileName === 'README.md') {
      return true; // README.md is allowed anywhere
    }
    // Other root docs must be in root
    if (!isRootFile(file)) {
      results.violations.push({
        file: file.relative,
        issue: 'Root doc file in wrong location',
        expected: `/${fileName}`,
        actual: file.relative
      });
      return false;
    }
    return true;
  }
  
  // Check entry points
  if (FILE_LOCATION_RULES.root.entry.includes(fileName)) {
    if (!isRootFile(file)) {
      results.violations.push({
        file: file.relative,
        issue: 'Entry point file in wrong location',
        expected: `/${fileName}`,
        actual: file.relative
      });
      return false;
    }
    return true;
  }
  
  return null; // Not a root file
}

/**
 * Validate directory structure
 */
function validateDirectoryStructure(file) {
  const dir = file.dir + '/';
  
  // Check each directory rule
  for (const [dirPattern, rules] of Object.entries(FILE_LOCATION_RULES.directories)) {
    if (!file.relative.startsWith(dirPattern)) continue;
    
    const relativePath = file.relative.substring(dirPattern.length);
    const fileName = file.name;
    
    // Check pattern matches - only if file is directly in the directory (not in subdir)
    const isInSubdir = relativePath.includes('/');
    if (rules.pattern && !isInSubdir && !rules.pattern.test(fileName)) {
      // File is directly in the directory and doesn't match pattern
      // Check if it's a required file or in allowed subdir
      const isRequired = rules.required?.includes(fileName);
      const subDirMatch = rules.subdirs?.some(subdir => relativePath.startsWith(subdir));
      if (!isRequired && !subDirMatch) {
        results.violations.push({
          file: file.relative,
          issue: `File doesn't match naming pattern in ${dirPattern}`,
          expected: `Pattern: ${rules.pattern} or be in a subdirectory`,
          actual: fileName
        });
        return false;
      }
    }
    
    // Check if file is allowed in this directory (only for files directly in dir, not subdirs)
    const isInSubdir = relativePath.includes('/');
    if (rules.files && !isInSubdir && !rules.files.includes(fileName)) {
      // File is directly in directory and not in allowed list
      // Check if it matches pattern or is required
      const isRequired = rules.required?.includes(fileName);
      const matchesPattern = rules.pattern?.test(fileName);
      if (!isRequired && !matchesPattern) {
        results.violations.push({
          file: file.relative,
          issue: `File not allowed in ${dirPattern} root`,
          expected: `Allowed: ${rules.files?.join(', ') || 'pattern match'} or in subdirectory`,
          actual: fileName
        });
        return false;
      }
    }
    
    // Validate naming conventions
    if (rules.pattern && !rules.pattern.test(fileName) && !rules.subdirs?.some(sd => relativePath.startsWith(sd))) {
      results.violations.push({
        file: file.relative,
        issue: `Naming convention violation in ${dirPattern}`,
        expected: `Match pattern: ${rules.pattern}`,
        actual: fileName
      });
      return false;
    }
    
    return true;
  }
  
  // Check naming conventions for specific directories
  for (const [pattern, regex] of Object.entries(FILE_LOCATION_RULES.naming)) {
    if (file.relative.match(pattern.replace('*', '.*'))) {
      if (!regex.test(fileName)) {
        results.violations.push({
          file: file.relative,
          issue: `Naming convention violation`,
          expected: `Match pattern: ${regex}`,
          actual: fileName
        });
        return false;
      }
    }
  }
  
  return null; // Not specifically validated
}

/**
 * Validate IPC handler files
 */
function validateIPCHandler(file) {
  if (file.relative.startsWith('ipc/') && file.name.endsWith('.js')) {
    // Allow index.js, ipc-utils.js, and files in subdirectories
    const isInSubdir = file.relative.substring(5).includes('/');
    if (!isInSubdir && !file.name.match(/-ipc-handlers\.js$/) && file.name !== 'index.js' && file.name !== 'ipc-utils.js') {
      results.violations.push({
        file: file.relative,
        issue: 'IPC handler file naming violation',
        expected: 'Format: *-ipc-handlers.js (e.g., my-feature-ipc-handlers.js)',
        actual: file.name
      });
      return false;
    }
  }
  return null;
}

/**
 * Validate debugger files
 */
function validateDebugger(file) {
  if (file.relative.startsWith('public/debuggers/') && file.name.endsWith('.js')) {
    if (!file.name.match(/-debugger\.js$/)) {
      results.violations.push({
        file: file.relative,
        issue: 'Debugger file naming violation',
        expected: 'Format: *-debugger.js (e.g., console-error-debugger.js)',
        actual: file.name
      });
      return false;
    }
  }
  return null;
}

/**
 * Validate SOURCE CODE files
 */
function validateSourceCodeFiles(file) {
  if (file.relative.startsWith('SOURCE CODE/')) {
    // Check kebab-case naming for .md files
    if (file.name.endsWith('.md') && file.name !== 'README.md') {
      if (!/^[a-z0-9]+(-[a-z0-9]+)*\.md$/.test(file.name)) {
        results.violations.push({
          file: file.relative,
          issue: 'SOURCE CODE file naming violation (must be kebab-case)',
          expected: 'Format: kebab-case.md (e.g., audio-source-code.md)',
          actual: file.name
        });
        return false;
      }
    }
  }
  return null;
}

/**
 * Suggest correct location
 */
function suggestLocation(file) {
  const fileName = file.name;
  
  // Check if it's an IPC handler
  if (fileName.includes('ipc') || fileName.includes('handler')) {
    return 'ipc/';
  }
  
  // Check if it's a debugger
  if (fileName.includes('debugger') || fileName.includes('debug')) {
    return 'public/debuggers/';
  }
  
  // Check if it's a service
  if (fileName.includes('service') && !file.relative.startsWith('services/')) {
    return 'services/';
  }
  
  // Check if it's documentation
  if (fileName.endsWith('.md') && !file.relative.startsWith('docs/') && !file.relative.startsWith('SOURCE CODE/')) {
    return 'docs/';
  }
  
  // Check if it's a test
  if (fileName.includes('test') || fileName.endsWith('.test.js')) {
    return 'tests/';
  }
  
  return null;
}

/**
 * Validate a single file
 */
function validateFile(file) {
  // Skip ignored files
  if (IGNORE_PATTERNS.some(pattern => pattern.test(file.relative))) {
    return;
  }
  
  // Check root files
  const rootCheck = validateRootFile(file);
  if (rootCheck !== null) {
    if (rootCheck) {
      results.valid.push(file.relative);
    }
    return;
  }
  
  // Check IPC handlers
  const ipcCheck = validateIPCHandler(file);
  if (ipcCheck !== null) {
    if (ipcCheck) {
      results.valid.push(file.relative);
    }
    return;
  }
  
  // Check debuggers
  const debuggerCheck = validateDebugger(file);
  if (debuggerCheck !== null) {
    if (debuggerCheck) {
      results.valid.push(file.relative);
    }
    return;
  }
  
  // Check SOURCE CODE files
  const sourceCodeCheck = validateSourceCodeFiles(file);
  if (sourceCodeCheck !== null) {
    if (sourceCodeCheck) {
      results.valid.push(file.relative);
    }
    return;
  }
  
  // Check directory structure
  const dirCheck = validateDirectoryStructure(file);
  if (dirCheck !== null) {
    if (dirCheck) {
      results.valid.push(file.relative);
    }
    return;
  }
  
  // If we get here, file might be in wrong location
  const suggestion = suggestLocation(file);
  if (suggestion && !file.relative.startsWith(suggestion)) {
    results.suggestions.push({
      file: file.relative,
      suggestion: `${suggestion}${file.name}`,
      reason: 'File might be better organized in suggested location'
    });
  } else {
    // File is probably fine
    results.valid.push(file.relative);
  }
}

/**
 * Ask for confirmation
 */
function askQuestion(query) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  return new Promise(resolve => {
    rl.question(query, answer => {
      rl.close();
      resolve(answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes');
    });
  });
}

/**
 * Fix file location
 */
async function fixFileLocation(violation) {
  try {
    const sourcePath = path.join(projectRoot, violation.file);
    const expectedPath = path.join(projectRoot, violation.expected);
    const expectedDir = path.dirname(expectedPath);
    
    // Create directory if it doesn't exist
    await fs.mkdir(expectedDir, { recursive: true });
    
    // Check if target already exists
    try {
      await fs.access(expectedPath);
      log(`⚠️  Target already exists: ${violation.expected}`, 'yellow');
      return false;
    } catch {
      // Target doesn't exist, good
    }
    
    // Move file
    await fs.rename(sourcePath, expectedPath);
    results.fixed.push({
      from: violation.file,
      to: violation.expected
    });
    
    log(`✅ Fixed: ${violation.file} → ${violation.expected}`, 'green');
    return true;
  } catch (error) {
    results.errors.push({
      file: violation.file,
      error: error.message
    });
    log(`❌ Error fixing ${violation.file}: ${error.message}`, 'red');
    return false;
  }
}

/**
 * Main validation function
 */
async function validateFiles(filesToCheck = null) {
  log('\n🔍 FILE LOCATION VALIDATOR\n', 'cyan');
  log('Validating file locations against project structure...\n', 'blue');
  
  let files;
  
  if (filesToCheck && filesToCheck.length > 0) {
    // Check only specific files
    log(`📋 Checking ${filesToCheck.length} specified file(s)...\n`, 'cyan');
    const filePromises = filesToCheck.map(async (relative) => {
      const filePath = path.join(projectRoot, relative);
      try {
        await fs.access(filePath);
        return {
          path: filePath,
          relative: relative,
          name: path.basename(relative),
          dir: path.dirname(relative)
        };
      } catch {
        return null;
      }
    });
    files = (await Promise.all(filePromises)).filter(f => f !== null);
  } else {
    // Get all files
    log('📂 Scanning project files...\n', 'cyan');
    files = await getAllFiles(projectRoot);
    log(`Found ${files.length} files to validate\n`, 'blue');
  }
  
  // Validate each file
  for (const file of files) {
    validateFile(file);
  }
  
  // Print results
  log('\n' + '='.repeat(80) + '\n', 'cyan');
  log('VALIDATION RESULTS\n', 'cyan');
  log('='.repeat(80) + '\n', 'cyan');
  
  if (results.valid.length > 0) {
    log(`✅ Valid files: ${results.valid.length}`, 'green');
  }
  
  if (results.violations.length > 0) {
    log(`\n❌ Violations found: ${results.violations.length}\n`, 'red');
    results.violations.forEach((v, i) => {
      log(`${i + 1}. ${v.file}`, 'red');
      log(`   Issue: ${v.issue}`, 'yellow');
      log(`   Expected: ${v.expected}`, 'yellow');
      if (v.actual) {
        log(`   Actual: ${v.actual}`, 'yellow');
      }
      log('');
    });
  }
  
  if (results.suggestions.length > 0) {
    log(`\n💡 Suggestions: ${results.suggestions.length}\n`, 'magenta');
    results.suggestions.forEach((s, i) => {
      log(`${i + 1}. ${s.file}`, 'magenta');
      log(`   Consider moving to: ${s.suggestion}`, 'blue');
      log(`   Reason: ${s.reason}`, 'blue');
      log('');
    });
  }
  
  // Summary
  log('\n' + '='.repeat(80) + '\n', 'cyan');
  const totalIssues = results.violations.length + results.suggestions.length;
  
  if (totalIssues === 0) {
    log('✨ All files are in their correct locations!', 'green');
    return 0;
  } else {
    log(`⚠️  Found ${totalIssues} issue(s) to address`, 'yellow');
    return totalIssues;
  }
}

/**
 * Main execution
 */
async function main() {
  const args = process.argv.slice(2);
  const fixMode = args.includes('--fix');
  const checkChanged = args.includes('--check-changed');
  
  try {
    let filesToCheck = null;
    
    if (checkChanged) {
      log('🔍 Checking only changed files (git)...\n', 'cyan');
      filesToCheck = getChangedFiles();
      if (filesToCheck.length === 0) {
        log('No changed files found.', 'yellow');
        return 0;
      }
      log(`Found ${filesToCheck.length} changed file(s)\n`, 'blue');
    }
    
    const exitCode = await validateFiles(filesToCheck);
    
    if (fixMode && results.violations.length > 0) {
      log('\n' + '='.repeat(80) + '\n', 'cyan');
      log('FIX MODE\n', 'cyan');
      log('='.repeat(80) + '\n', 'cyan');
      
      const confirmed = await askQuestion(
        `\n${colors.yellow}Would you like to fix ${results.violations.length} violation(s)? (y/n): ${colors.reset}`
      );
      
      if (confirmed) {
        for (const violation of results.violations) {
          if (violation.expected.startsWith('/')) {
            // Root file fix
            await fixFileLocation(violation);
          }
        }
        
        if (results.fixed.length > 0) {
          log(`\n✨ Fixed ${results.fixed.length} file(s)`, 'green');
        }
      }
    }
    
    return exitCode;
  } catch (error) {
    log(`\n❌ Error: ${error.message}`, 'red');
    console.error(error);
    return 1;
  }
}

// Run if executed directly
// Check if this file is being run directly (not imported)
const isDirectExecution = process.argv[1] && (
  path.resolve(process.argv[1]) === path.resolve(__filename) ||
  process.argv[1].endsWith('validate-file-locations.js') ||
  import.meta.url.includes('validate-file-locations.js')
);

if (isDirectExecution) {
  main().then(code => process.exit(code || 0)).catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}

export { validateFiles, FILE_LOCATION_RULES };

