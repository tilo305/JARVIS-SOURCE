/**
 * Module Dependency Debugger
 * Comprehensive LIVE debugging tool for module resolution errors
 * 
 * Detects, diagnoses, and fixes ERR_MODULE_NOT_FOUND errors
 * 
 * Run: node debug/MODULE-DEPENDENCY-DEBUGGER/module-dependency-debugger.js
 */

import { fileURLToPath } from 'url';
import path from 'path';
import { readFileSync, existsSync, statSync } from 'fs';
import { execSync } from 'child_process';
import readline from 'readline';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.join(__dirname, '..', '..');

// Color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

function colorize(text, color) {
  return `${colors[color]}${text}${colors.reset}`;
}

// Create readline interface
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: colorize('🔧 MODULE-DEBUG> ', 'cyan')
});

console.log('\n' + '='.repeat(80));
console.log(colorize('🔧 MODULE DEPENDENCY DEBUGGER', 'bright'));
console.log('='.repeat(80));
console.log('\nType "help" for available commands\n');

/**
 * Load package.json
 */
function loadPackageJson() {
  const packagePath = path.join(PROJECT_ROOT, 'package.json');
  if (!existsSync(packagePath)) {
    throw new Error('package.json not found');
  }
  return JSON.parse(readFileSync(packagePath, 'utf-8'));
}

/**
 * Check if node_modules exists
 */
function checkNodeModules() {
  const nodeModulesPath = path.join(PROJECT_ROOT, 'node_modules');
  return {
    exists: existsSync(nodeModulesPath),
    path: nodeModulesPath
  };
}

/**
 * Check if a specific package is installed
 */
function checkPackageInstalled(packageName) {
  const nodeModulesPath = path.join(PROJECT_ROOT, 'node_modules', packageName);
  const packageJsonPath = path.join(nodeModulesPath, 'package.json');
  
  return {
    installed: existsSync(nodeModulesPath) && existsSync(packageJsonPath),
    path: nodeModulesPath,
    packageJsonPath: packageJsonPath
  };
}

/**
 * Get package version from node_modules
 */
function getInstalledVersion(packageName) {
  try {
    const packageJsonPath = path.join(PROJECT_ROOT, 'node_modules', packageName, 'package.json');
    if (existsSync(packageJsonPath)) {
      const pkg = JSON.parse(readFileSync(packageJsonPath, 'utf-8'));
      return pkg.version;
    }
  } catch (error) {
    return null;
  }
  return null;
}

/**
 * Scan all JS files for imports
 */
function scanImports() {
  const imports = new Map();
  const filesToScan = [];
  
  function scanDirectory(dir) {
    try {
      const entries = readFileSync ? require('fs').readdirSync(dir, { withFileTypes: true }) : [];
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        
        if (entry.isDirectory()) {
          // Skip node_modules, .git, etc.
          if (!['node_modules', '.git', 'dist', 'build'].includes(entry.name)) {
            scanDirectory(fullPath);
          }
        } else if (entry.isFile() && (entry.name.endsWith('.js') || entry.name.endsWith('.mjs'))) {
          filesToScan.push(fullPath);
        }
      }
    } catch (error) {
      // Directory might not exist or be accessible
    }
  }
  
  // Scan common directories
  const dirsToScan = [
    path.join(PROJECT_ROOT),
    path.join(PROJECT_ROOT, 'services'),
    path.join(PROJECT_ROOT, 'ipc'),
    path.join(PROJECT_ROOT, 'utils'),
    path.join(PROJECT_ROOT, 'src')
  ];
  
  dirsToScan.forEach(dir => {
    if (existsSync(dir)) {
      scanDirectory(dir);
    }
  });
  
  // Scan files for imports
  filesToScan.forEach(filePath => {
    try {
      const content = readFileSync(filePath, 'utf-8');
      const importRegex = /import\s+(?:(?:\{[^}]*\}|\*\s+as\s+\w+|\w+)(?:\s*,\s*(?:\{[^}]*\}|\*\s+as\s+\w+|\w+))*\s+from\s+)?['"]([^'"]+)['"]/g;
      const requireRegex = /require\(['"]([^'"]+)['"]\)/g;
      
      let match;
      while ((match = importRegex.exec(content)) !== null) {
        const moduleName = match[1];
        if (!moduleName.startsWith('.') && !moduleName.startsWith('/')) {
          // It's a package import
          const baseName = moduleName.split('/')[0];
          if (!imports.has(baseName)) {
            imports.set(baseName, []);
          }
          imports.get(baseName).push({
            file: path.relative(PROJECT_ROOT, filePath),
            import: moduleName
          });
        }
      }
      
      while ((match = requireRegex.exec(content)) !== null) {
        const moduleName = match[1];
        if (!moduleName.startsWith('.') && !moduleName.startsWith('/')) {
          const baseName = moduleName.split('/')[0];
          if (!imports.has(baseName)) {
            imports.set(baseName, []);
          }
          imports.get(baseName).push({
            file: path.relative(PROJECT_ROOT, filePath),
            import: moduleName
          });
        }
      }
    } catch (error) {
      // File might not be readable
    }
  });
  
  return imports;
}

/**
 * Diagnose electron-log issue
 */
function diagnoseElectronLog() {
  console.log('\n' + colorize('🔍 DIAGNOSING electron-log ISSUE', 'bright'));
  console.log('─'.repeat(80));
  
  const packageJson = loadPackageJson();
  const nodeModules = checkNodeModules();
  const electronLogCheck = checkPackageInstalled('electron-log');
  
  console.log('\n📦 Package.json Analysis:');
  const deps = { ...packageJson.dependencies, ...packageJson.devDependencies };
  if (deps['electron-log']) {
    console.log(`  ✅ electron-log listed in package.json: ${colorize(deps['electron-log'], 'green')}`);
  } else {
    console.log(`  ${colorize('❌ electron-log NOT in package.json', 'red')}`);
  }
  
  console.log('\n📁 Node Modules Status:');
  if (nodeModules.exists) {
    console.log(`  ✅ node_modules directory exists: ${colorize(nodeModules.path, 'green')}`);
  } else {
    console.log(`  ${colorize('❌ node_modules directory MISSING', 'red')}`);
    console.log(`     Path: ${nodeModules.path}`);
  }
  
  console.log('\n📦 electron-log Installation Status:');
  if (electronLogCheck.installed) {
    const version = getInstalledVersion('electron-log');
    console.log(`  ✅ electron-log is installed: ${colorize(`v${version}`, 'green')}`);
    console.log(`     Path: ${electronLogCheck.path}`);
  } else {
    console.log(`  ${colorize('❌ electron-log is NOT installed', 'red')}`);
    console.log(`     Expected path: ${electronLogCheck.path}`);
  }
  
  // Check where it's imported
  console.log('\n📝 Import Analysis:');
  const imports = scanImports();
  if (imports.has('electron-log')) {
    console.log(`  Found ${imports.get('electron-log').length} import(s) of electron-log:`);
    imports.get('electron-log').forEach(({ file, import: importPath }) => {
      console.log(`    - ${colorize(file, 'yellow')}: ${importPath}`);
    });
  } else {
    console.log(`  ${colorize('⚠️  No imports found (scan may be incomplete)', 'yellow')}`);
  }
  
  // Diagnosis
  console.log('\n' + colorize('💡 DIAGNOSIS:', 'bright'));
  if (!nodeModules.exists) {
    console.log(`  ${colorize('❌ ROOT CAUSE: node_modules directory does not exist', 'red')}`);
    console.log(`     ${colorize('FIX: Run "npm install"', 'green')}`);
  } else if (!electronLogCheck.installed) {
    console.log(`  ${colorize('❌ ROOT CAUSE: electron-log package not installed', 'red')}`);
    console.log(`     ${colorize('FIX: Run "npm install electron-log"', 'green')}`);
  } else {
    console.log(`  ${colorize('✅ electron-log appears to be installed correctly', 'green')}`);
    console.log(`     ${colorize('⚠️  Issue may be with module resolution or Electron context', 'yellow')}`);
  }
  
  console.log();
}

/**
 * Check all dependencies
 */
function checkAllDependencies() {
  console.log('\n' + colorize('📦 CHECKING ALL DEPENDENCIES', 'bright'));
  console.log('─'.repeat(80));
  
  const packageJson = loadPackageJson();
  const nodeModules = checkNodeModules();
  const allDeps = { ...packageJson.dependencies, ...packageJson.devDependencies };
  
  if (!nodeModules.exists) {
    console.log(`\n${colorize('❌ node_modules directory does not exist!', 'red')}`);
    console.log(`   Run: ${colorize('npm install', 'green')}\n`);
    return;
  }
  
  const missing = [];
  const installed = [];
  
  for (const [pkg, version] of Object.entries(allDeps)) {
    const check = checkPackageInstalled(pkg);
    if (check.installed) {
      const installedVersion = getInstalledVersion(pkg);
      installed.push({ name: pkg, expected: version, installed: installedVersion });
    } else {
      missing.push({ name: pkg, version });
    }
  }
  
  console.log(`\n✅ Installed (${installed.length}):`);
  installed.forEach(({ name, expected, installed: inst }) => {
    const match = inst === expected.replace(/[\^~]/, '') || expected.startsWith('^') || expected.startsWith('~');
    console.log(`  ${match ? '✅' : '⚠️ '} ${colorize(name, 'green')}: ${expected} → ${inst || 'unknown'}`);
  });
  
  if (missing.length > 0) {
    console.log(`\n${colorize(`❌ Missing (${missing.length}):`, 'red')}`);
    missing.forEach(({ name, version }) => {
      console.log(`  ❌ ${colorize(name, 'red')}: ${version}`);
    });
    console.log(`\n${colorize('FIX: Run "npm install"', 'green')}`);
  } else {
    console.log(`\n${colorize('✅ All dependencies installed!', 'green')}`);
  }
  
  console.log();
}

/**
 * Auto-fix missing dependencies
 */
async function autoFix() {
  console.log('\n' + colorize('🔧 AUTO-FIXING DEPENDENCIES', 'bright'));
  console.log('─'.repeat(80));
  
  const packageJson = loadPackageJson();
  const nodeModules = checkNodeModules();
  
  if (!nodeModules.exists) {
    console.log('\n📦 Installing all dependencies...');
    try {
      execSync('npm install', { 
        cwd: PROJECT_ROOT, 
        stdio: 'inherit',
        shell: true
      });
      console.log(`\n${colorize('✅ Dependencies installed successfully!', 'green')}`);
    } catch (error) {
      console.log(`\n${colorize('❌ Installation failed:', 'red')} ${error.message}`);
    }
  } else {
    // Check if electron-log specifically is missing
    const electronLogCheck = checkPackageInstalled('electron-log');
    if (!electronLogCheck.installed) {
      console.log('\n📦 Installing electron-log...');
      try {
        execSync('npm install electron-log', { 
          cwd: PROJECT_ROOT, 
          stdio: 'inherit',
          shell: true
        });
        console.log(`\n${colorize('✅ electron-log installed successfully!', 'green')}`);
      } catch (error) {
        console.log(`\n${colorize('❌ Installation failed:', 'red')} ${error.message}`);
      }
    } else {
      console.log(`\n${colorize('✅ electron-log is already installed', 'green')}`);
    }
  }
  
  console.log();
}

/**
 * Test module resolution
 */
async function testModuleResolution() {
  console.log('\n' + colorize('🧪 TESTING MODULE RESOLUTION', 'bright'));
  console.log('─'.repeat(80));
  
  const testModules = ['electron-log', 'electron', 'ollama', '@supabase/supabase-js'];
  
  for (const moduleName of testModules) {
    console.log(`\nTesting: ${colorize(moduleName, 'cyan')}`);
    try {
      const module = await import(moduleName);
      console.log(`  ${colorize('✅ Module resolved successfully', 'green')}`);
      if (module.default) {
        console.log(`     Default export: ${typeof module.default}`);
      }
    } catch (error) {
      console.log(`  ${colorize('❌ Module resolution failed', 'red')}`);
      console.log(`     Error: ${error.message}`);
      if (error.code === 'ERR_MODULE_NOT_FOUND') {
        console.log(`     ${colorize('FIX: Run "npm install ' + moduleName + '"', 'yellow')}`);
      }
    }
  }
  
  console.log();
}

/**
 * Generate fix report
 */
function generateFixReport() {
  console.log('\n' + colorize('📋 GENERATING FIX REPORT', 'bright'));
  console.log('─'.repeat(80));
  
  const packageJson = loadPackageJson();
  const nodeModules = checkNodeModules();
  const electronLogCheck = checkPackageInstalled('electron-log');
  
  const report = {
    timestamp: new Date().toISOString(),
    nodeModulesExists: nodeModules.exists,
    electronLogInPackageJson: !!packageJson.dependencies?.['electron-log'],
    electronLogInstalled: electronLogCheck.installed,
    recommendations: []
  };
  
  if (!nodeModules.exists) {
    report.recommendations.push({
      priority: 'CRITICAL',
      action: 'npm install',
      description: 'Install all dependencies'
    });
  } else if (!electronLogCheck.installed) {
    report.recommendations.push({
      priority: 'HIGH',
      action: 'npm install electron-log',
      description: 'Install electron-log package'
    });
  }
  
  console.log('\n📄 Report:');
  console.log(JSON.stringify(report, null, 2));
  console.log();
  
  return report;
}

/**
 * Print help
 */
function printHelp() {
  console.log('\n📋 Available Commands:');
  console.log('─'.repeat(80));
  console.log('  diagnose              - Diagnose electron-log issue');
  console.log('  check-all            - Check all dependencies');
  console.log('  test                 - Test module resolution');
  console.log('  fix                  - Auto-fix missing dependencies');
  console.log('  report                - Generate fix report');
  console.log('  clear                 - Clear console');
  console.log('  exit / quit           - Exit debugger');
  console.log('─'.repeat(80) + '\n');
}

/**
 * Process command
 */
async function processCommand(input) {
  const parts = input.trim().split(' ');
  const command = parts[0].toLowerCase();
  const args = parts.slice(1);
  
  try {
    switch (command) {
      case 'help':
      case 'h':
        printHelp();
        break;
      case 'diagnose':
        diagnoseElectronLog();
        break;
      case 'check-all':
        checkAllDependencies();
        break;
      case 'test':
        await testModuleResolution();
        break;
      case 'fix':
        await autoFix();
        break;
      case 'report':
        generateFixReport();
        break;
      case 'clear':
        console.clear();
        break;
      case 'exit':
      case 'quit':
      case 'q':
        console.log('\n' + colorize('👋 Goodbye!', 'cyan') + '\n');
        rl.close();
        process.exit(0);
        break;
      case '':
        break;
      default:
        console.log(`\n${colorize('❌ Unknown command:', 'red')} ${command}`);
        console.log('Type "help" for available commands\n');
    }
  } catch (error) {
    console.error(`\n${colorize('❌ Error:', 'red')} ${error.message}`);
    if (error.stack) {
      console.error(error.stack);
    }
    console.log();
  }
}

// Start interactive mode
rl.prompt();

rl.on('line', async (input) => {
  await processCommand(input);
  rl.prompt();
});

rl.on('close', () => {
  console.log('\n' + colorize('👋 Goodbye!', 'cyan') + '\n');
  process.exit(0);
});

// Handle Ctrl+C
process.on('SIGINT', () => {
  console.log('\n\n' + colorize('👋 Goodbye!', 'cyan') + '\n');
  rl.close();
  process.exit(0);
});

// Auto-diagnose on start
setTimeout(() => {
  diagnoseElectronLog();
}, 500);

