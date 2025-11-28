/**
 * JARVIS Electron Hang Debugger
 * Comprehensive LIVE debugging tool for Electron startup hangs
 * 
 * Based on: @gHiDrA eNgInEeRiNg.md and Electron best practices
 * 
 * Usage: node debug/ELECTRON-HANG-DEBUGGER/electron-hang-debugger.js
 */

import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = join(__dirname, '../..');

class ElectronHangDebugger {
  constructor() {
    this.issues = [];
    this.projectRoot = PROJECT_ROOT;
  }

  /**
   * Run comprehensive hang analysis
   */
  async run() {
    console.log('\n' + '='.repeat(70));
    console.log('🔍 JARVIS ELECTRON HANG DEBUGGER');
    console.log('='.repeat(70));
    console.log('Analyzing Electron startup hang issues...\n');

    await this.checkMainFile();
    await this.checkServiceInitialization();
    await this.checkBlockingOperations();
    await this.checkAsyncIssues();
    await this.checkFilePaths();
    await this.printReport();
  }

  /**
   * Check main.js file
   */
  async checkMainFile() {
    const mainFiles = [
      { path: 'src/main.js', isMain: true },
      { path: 'main.js', isMain: false }
    ];

    for (const fileInfo of mainFiles) {
      const filePath = join(this.projectRoot, fileInfo.path);
      
      if (!existsSync(filePath)) {
        if (fileInfo.isMain) {
          this.issues.push({
            type: 'MISSING_MAIN_FILE',
            severity: 'CRITICAL',
            file: fileInfo.path,
            message: 'Main entry file is missing',
            fix: `Create ${fileInfo.path} or update package.json main field`
          });
        }
        continue;
      }

      try {
        const content = readFileSync(filePath, 'utf-8');
        
        if (content.trim().length === 0) {
          this.issues.push({
            type: 'EMPTY_MAIN_FILE',
            severity: 'CRITICAL',
            file: fileInfo.path,
            message: 'Main file is empty',
            fix: fileInfo.isMain 
              ? 'Copy content from main.js to src/main.js or update package.json'
              : 'Add Electron app initialization code'
          });
          continue;
        }

        // Check for blocking operations
        if (content.includes('initializeServices()') && !content.includes('await initializeServices()')) {
          this.issues.push({
            type: 'BLOCKING_SERVICE_INIT',
            severity: 'CRITICAL',
            file: fileInfo.path,
            message: 'Service initialization is blocking (not awaited)',
            fix: 'Make initializeServices() non-blocking or add await with timeout'
          });
        }

        // Check for synchronous imports
        if (content.match(/import.*from.*['"]\.\/services/g)) {
          const syncImports = content.match(/import.*from.*['"]\.\/services[^'"]*['"]/g);
          if (syncImports && syncImports.length > 0) {
            this.issues.push({
              type: 'SYNC_SERVICE_IMPORTS',
              severity: 'HIGH',
              file: fileInfo.path,
              message: 'Synchronous service imports may cause hangs',
              fix: 'Use dynamic imports (await import()) instead of static imports'
            });
          }
        }

        // Check for missing error handling
        if (content.includes('initializeServices()') && !content.includes('catch')) {
          this.issues.push({
            type: 'MISSING_ERROR_HANDLING',
            severity: 'HIGH',
            file: fileInfo.path,
            message: 'Service initialization lacks error handling',
            fix: 'Wrap initializeServices() in try-catch or add .catch() handler'
          });
        }

        // Check for app.whenReady blocking
        if (content.includes('app.whenReady()') && content.includes('initializeServices()')) {
          const whenReadyMatch = content.match(/app\.whenReady\(\)\.then\([^}]*initializeServices\(\)[^}]*\}\)/s);
          if (whenReadyMatch && !whenReadyMatch[0].includes('await')) {
            this.issues.push({
              type: 'BLOCKING_WHEN_READY',
              severity: 'CRITICAL',
              file: fileInfo.path,
              message: 'Service initialization in whenReady() may block window creation',
              fix: 'Move initializeServices() to run after window is shown, or make it non-blocking'
            });
          }
        }

      } catch (error) {
        this.issues.push({
          type: 'READ_ERROR',
          severity: 'HIGH',
          file: fileInfo.path,
          message: `Failed to read file: ${error.message}`,
          fix: 'Check file permissions and path'
        });
      }
    }
  }

  /**
   * Check service initialization patterns
   */
  async checkServiceInitialization() {
    const mainPath = join(this.projectRoot, 'main.js');
    
    if (!existsSync(mainPath)) return;

    try {
      const content = readFileSync(mainPath, 'utf-8');
      
      // Check for sequential awaits that might block
      const awaitPattern = /await\s+\w+\.initialize\(\)/g;
      const awaits = content.match(awaitPattern);
      
      if (awaits && awaits.length > 3) {
        this.issues.push({
          type: 'SEQUENTIAL_SERVICE_INIT',
          severity: 'MEDIUM',
          file: 'main.js',
          message: 'Multiple sequential service initializations may cause delays',
          fix: 'Consider parallel initialization with Promise.all() or make non-blocking'
        });
      }

      // Check for missing timeouts
      if (content.includes('await') && !content.includes('timeout') && !content.includes('Promise.race')) {
        this.issues.push({
          type: 'NO_TIMEOUTS',
          severity: 'MEDIUM',
          file: 'main.js',
          message: 'Service initialization has no timeouts',
          fix: 'Add timeouts to prevent indefinite hangs'
        });
      }

    } catch (error) {
      // Skip if can't read
    }
  }

  /**
   * Check for blocking operations
   */
  async checkBlockingOperations() {
    const mainPath = join(this.projectRoot, 'main.js');
    
    if (!existsSync(mainPath)) return;

    try {
      const content = readFileSync(mainPath, 'utf-8');
      
      // Check for synchronous file operations
      if (content.includes('readFileSync') || content.includes('writeFileSync')) {
        this.issues.push({
          type: 'SYNC_FILE_OPS',
          severity: 'LOW',
          file: 'main.js',
          message: 'Synchronous file operations may block',
          fix: 'Use async file operations (readFile, writeFile)'
        });
      }

      // Check for blocking network calls
      if (content.includes('fetch') && !content.includes('await')) {
        this.issues.push({
          type: 'UNHANDLED_FETCH',
          severity: 'MEDIUM',
          file: 'main.js',
          message: 'Network calls without await may cause issues',
          fix: 'Ensure fetch calls are properly awaited'
        });
      }

    } catch (error) {
      // Skip
    }
  }

  /**
   * Check async/await issues
   */
  async checkAsyncIssues() {
    const mainPath = join(this.projectRoot, 'main.js');
    
    if (!existsSync(mainPath)) return;

    try {
      const content = readFileSync(mainPath, 'utf-8');
      
      // Check for unhandled promises
      if (content.includes('initializeServices()') && !content.includes('await') && !content.includes('.catch')) {
        this.issues.push({
          type: 'UNHANDLED_PROMISE',
          severity: 'CRITICAL',
          file: 'main.js',
          message: 'Service initialization promise is not handled',
          fix: 'Add .catch() handler or await with try-catch'
        });
      }

    } catch (error) {
      // Skip
    }
  }

  /**
   * Check file paths
   */
  async checkFilePaths() {
    const mainPath = join(this.projectRoot, 'main.js');
    
    if (!existsSync(mainPath)) return;

    try {
      const content = readFileSync(mainPath, 'utf-8');
      
      // Check for hardcoded paths
      const pathPattern = /loadFile\(['"]([^'"]+)['"]\)/g;
      const matches = [...content.matchAll(pathPattern)];
      
      matches.forEach(match => {
        const filePath = match[1];
        const fullPath = join(this.projectRoot, filePath);
        
        if (!existsSync(fullPath)) {
          this.issues.push({
            type: 'MISSING_FILE',
            severity: 'CRITICAL',
            file: 'main.js',
            message: `File not found: ${filePath}`,
            fix: `Create ${filePath} or fix the path`
          });
        }
      });

      // Check preload path
      const preloadPattern = /preload:\s*join\([^,]+,\s*['"]([^'"]+)['"]\)/g;
      const preloadMatches = [...content.matchAll(preloadPattern)];
      
      preloadMatches.forEach(match => {
        const preloadPath = match[1];
        // Check relative to src/ and root
        const srcPreload = join(this.projectRoot, 'src', preloadPath);
        const rootPreload = join(this.projectRoot, preloadPath);
        
        if (!existsSync(srcPreload) && !existsSync(rootPreload)) {
          this.issues.push({
            type: 'MISSING_PRELOAD',
            severity: 'CRITICAL',
            file: 'main.js',
            message: `Preload file not found: ${preloadPath}`,
            fix: `Create preload file or fix the path`
          });
        }
      });

    } catch (error) {
      // Skip
    }
  }

  /**
   * Print comprehensive report
   */
  async printReport() {
    console.log('\n' + '='.repeat(70));
    console.log('📊 ELECTRON HANG ANALYSIS REPORT');
    console.log('='.repeat(70));

    // Issues
    if (this.issues.length > 0) {
      console.log('\n🚨 ISSUES FOUND:\n');
      
      const critical = this.issues.filter(i => i.severity === 'CRITICAL');
      const high = this.issues.filter(i => i.severity === 'HIGH');
      const medium = this.issues.filter(i => i.severity === 'MEDIUM');
      const low = this.issues.filter(i => i.severity === 'LOW');

      if (critical.length > 0) {
        console.log('  🔴 CRITICAL ISSUES:');
        critical.forEach((issue, idx) => {
          console.log(`    ${idx + 1}. [${issue.type}] ${issue.message}`);
          console.log(`       File: ${issue.file || 'N/A'}`);
          if (issue.fix) {
            console.log(`       Fix: ${issue.fix}`);
          }
        });
      }

      if (high.length > 0) {
        console.log('\n  🟠 HIGH PRIORITY:');
        high.forEach((issue, idx) => {
          console.log(`    ${idx + 1}. [${issue.type}] ${issue.message}`);
          console.log(`       File: ${issue.file || 'N/A'}`);
        });
      }

      if (medium.length > 0) {
        console.log('\n  🟡 MEDIUM PRIORITY:');
        medium.forEach((issue, idx) => {
          console.log(`    ${idx + 1}. [${issue.type}] ${issue.message}`);
        });
      }

      if (low.length > 0) {
        console.log('\n  ⚪ LOW PRIORITY:');
        low.forEach((issue, idx) => {
          console.log(`    ${idx + 1}. [${issue.type}] ${issue.message}`);
        });
      }
    } else {
      console.log('\n✅ No critical issues found!');
    }

    // Generate fixes
    await this.generateFixes();

    console.log('\n' + '='.repeat(70));
    console.log('✅ Analysis complete!');
    console.log('='.repeat(70) + '\n');
  }

  /**
   * Generate fixes
   */
  async generateFixes() {
    const criticalIssues = this.issues.filter(i => i.severity === 'CRITICAL');
    
    if (criticalIssues.length === 0) return;

    console.log('\n' + '='.repeat(70));
    console.log('🔧 RECOMMENDED FIXES:\n');

    // Fix for empty src/main.js
    const emptyMain = criticalIssues.find(i => i.type === 'EMPTY_MAIN_FILE' && i.file === 'src/main.js');
    if (emptyMain) {
      console.log('1. FIX: Copy main.js to src/main.js');
      console.log('   Command: cp main.js src/main.js');
      console.log('   OR update package.json: "main": "main.js"\n');
    }

    // Fix for blocking service init
    const blockingInit = criticalIssues.find(i => i.type === 'BLOCKING_SERVICE_INIT' || i.type === 'BLOCKING_WHEN_READY');
    if (blockingInit) {
      console.log('2. FIX: Make service initialization non-blocking');
      console.log('   Move initializeServices() to run after window is shown');
      console.log('   Add timeout to prevent indefinite hangs\n');
    }

    // Fix for missing error handling
    const missingErrorHandling = criticalIssues.find(i => i.type === 'MISSING_ERROR_HANDLING');
    if (missingErrorHandling) {
      console.log('3. FIX: Add error handling to service initialization');
      console.log('   Wrap in try-catch or add .catch() handler\n');
    }
  }
}

// Run if executed directly
const isMainModule = import.meta.url.includes('electron-hang-debugger.js');

if (isMainModule) {
  const hangDebugger = new ElectronHangDebugger();
  hangDebugger.run().catch(error => {
    console.error('❌ Debugger failed:', error);
    process.exit(1);
  });
}

export { ElectronHangDebugger };

