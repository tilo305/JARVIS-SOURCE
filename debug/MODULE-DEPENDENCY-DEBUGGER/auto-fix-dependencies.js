/**
 * Automated Dependency Fixer
 * Automatically fixes missing dependencies by running npm install
 * 
 * Run: node debug/MODULE-DEPENDENCY-DEBUGGER/auto-fix-dependencies.js
 */

import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';
import { existsSync, readFileSync } from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.join(__dirname, '..', '..');

// Color codes
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  bright: '\x1b[1m'
};

function colorize(text, color) {
  return `${colors[color]}${text}${colors.reset}`;
}

/**
 * Check if package is installed
 */
function isPackageInstalled(packageName) {
  const packagePath = path.join(PROJECT_ROOT, 'node_modules', packageName);
  return existsSync(packagePath);
}

/**
 * Get missing packages
 */
function getMissingPackages() {
  const packageJsonPath = path.join(PROJECT_ROOT, 'package.json');
  if (!existsSync(packageJsonPath)) {
    throw new Error('package.json not found');
  }
  
  const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf-8'));
  const allDeps = { ...packageJson.dependencies, ...packageJson.devDependencies };
  
  const missing = [];
  for (const [pkg, version] of Object.entries(allDeps)) {
    if (!isPackageInstalled(pkg)) {
      missing.push({ name: pkg, version });
    }
  }
  
  return missing;
}

/**
 * Fix dependencies
 */
async function fixDependencies() {
  console.log('\n' + '='.repeat(80));
  console.log(colorize('🔧 AUTOMATED DEPENDENCY FIXER', 'bright'));
  console.log('='.repeat(80) + '\n');
  
  // Check if node_modules exists
  const nodeModulesPath = path.join(PROJECT_ROOT, 'node_modules');
  const nodeModulesExists = existsSync(nodeModulesPath);
  
  if (!nodeModulesExists) {
    console.log(colorize('📦 node_modules directory not found', 'yellow'));
    console.log('Installing all dependencies...\n');
    
    try {
      execSync('npm install', {
        cwd: PROJECT_ROOT,
        stdio: 'inherit',
        shell: true
      });
      console.log(`\n${colorize('✅ All dependencies installed successfully!', 'green')}\n`);
      return true;
    } catch (error) {
      console.error(`\n${colorize('❌ Installation failed:', 'red')} ${error.message}\n`);
      return false;
    }
  }
  
  // Check for missing packages
  console.log('Checking for missing packages...\n');
  const missing = getMissingPackages();
  
  if (missing.length === 0) {
    console.log(colorize('✅ All dependencies are installed!', 'green') + '\n');
    return true;
  }
  
  console.log(`Found ${colorize(missing.length.toString(), 'yellow')} missing package(s):\n`);
  missing.forEach(({ name, version }) => {
    console.log(`  - ${colorize(name, 'cyan')}: ${version}`);
  });
  
  console.log('\nInstalling missing packages...\n');
  
  try {
    // Install all missing packages at once
    const packagesToInstall = missing.map(p => `${p.name}@${p.version}`).join(' ');
    execSync(`npm install ${packagesToInstall}`, {
      cwd: PROJECT_ROOT,
      stdio: 'inherit',
      shell: true
    });
    
    console.log(`\n${colorize('✅ Missing packages installed successfully!', 'green')}\n`);
    
    // Verify installation
    console.log('Verifying installation...\n');
    const stillMissing = getMissingPackages();
    if (stillMissing.length === 0) {
      console.log(colorize('✅ All packages verified and installed!', 'green') + '\n');
      return true;
    } else {
      console.log(colorize(`⚠️  ${stillMissing.length} package(s) still missing:`, 'yellow'));
      stillMissing.forEach(({ name }) => {
        console.log(`  - ${name}`);
      });
      console.log();
      return false;
    }
  } catch (error) {
    console.error(`\n${colorize('❌ Installation failed:', 'red')} ${error.message}\n`);
    return false;
  }
}

/**
 * Fix specific package
 */
async function fixSpecificPackage(packageName) {
  console.log(`\n🔧 Fixing ${colorize(packageName, 'cyan')}...\n`);
  
  try {
    execSync(`npm install ${packageName}`, {
      cwd: PROJECT_ROOT,
      stdio: 'inherit',
      shell: true
    });
    
    // Verify
    if (isPackageInstalled(packageName)) {
      console.log(`\n${colorize('✅ Package installed successfully!', 'green')}\n`);
      return true;
    } else {
      console.log(`\n${colorize('⚠️  Package may not be installed correctly', 'yellow')}\n`);
      return false;
    }
  } catch (error) {
    console.error(`\n${colorize('❌ Installation failed:', 'red')} ${error.message}\n`);
    return false;
  }
}

// Main execution
const args = process.argv.slice(2);

if (args.length > 0 && args[0] !== '--all') {
  // Fix specific package
  fixSpecificPackage(args[0])
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error(`\n${colorize('❌ Error:', 'red')} ${error.message}\n`);
      process.exit(1);
    });
} else {
  // Fix all dependencies
  fixDependencies()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error(`\n${colorize('❌ Error:', 'red')} ${error.message}\n`);
      process.exit(1);
    });
}

