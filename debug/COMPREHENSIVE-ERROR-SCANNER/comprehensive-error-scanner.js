/**
 * JARVIS Comprehensive Error Scanner
 * Scans entire codebase for all errors, warnings, and issues
 * 
 * Based on: @gHiDrA eNgInEeRiNg.md debugging patterns
 * 
 * Scans for:
 * - Missing IPC handlers
 * - CSP issues
 * - Service initialization problems
 * - Missing error handlers
 * - Import/export errors
 * - Configuration issues
 * - All common Electron errors
 * 
 * Usage: node debug/COMPREHENSIVE-ERROR-SCANNER/comprehensive-error-scanner.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.join(__dirname, '../..');

class ComprehensiveErrorScanner {
  constructor() {
    this.issues = [];
    this.projectRoot = PROJECT_ROOT;
    this.scannedFiles = 0;
    this.patterns = {
      MISSING_IPC_HANDLER: {
        pattern: /ipcRenderer\.invoke\(['"]([^'"]+)['"]/g,
        description: 'IPC handler invocation - verify handler exists',
        severity: 'HIGH'
      },
      MISSING_ERROR_HANDLER: {
        pattern: /try\s*\{[^}]*\}(?!\s*catch)/g,
        description: 'Try block without catch handler',
        severity: 'MEDIUM'
      },
      UNHANDLED_PROMISE: {
        pattern: /(?:await|\.then)\([^)]*\)(?!\s*\.catch)/g,
        description: 'Promise without catch handler',
        severity: 'MEDIUM'
      },
      CONSOLE_ERROR: {
        pattern: /console\.(error|warn)\(/g,
        description: 'Console.error/warn usage (should use logger)',
        severity: 'LOW'
      },
      MISSING_IMPORT: {
        pattern: /import\s+.*from\s+['"]([^'"]+)['"]/g,
        description: 'Import statement - verify file exists',
        severity: 'INFO'
      }
    };
  }

  /**
   * Scan file for errors
   */
  scanFile(filePath) {
    const relativePath = path.relative(this.projectRoot, filePath);
    
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      this.scannedFiles++;

      // Check each pattern
      Object.entries(this.patterns).forEach(([type, config]) => {
        const matches = [...content.matchAll(config.pattern)];
        
        if (matches.length > 0 && type !== 'MISSING_IMPORT') {
          const lineNumbers = matches.map(match => {
            return content.substring(0, match.index).split('\n').length;
          });
          
          this.issues.push({
            type,
            severity: config.severity,
            description: config.description,
            file: relativePath,
            lines: lineNumbers.slice(0, 5), // First 5 occurrences
            count: matches.length
          });
        }
      });

      // Specific checks for main.js
      if (relativePath.includes('main.js') || relativePath.includes('src/main.js')) {
        this.checkMainFileSpecific(filePath, content);
      }

      // Check for CSP setup
      if (relativePath.includes('main.js') || relativePath.includes('src/main.js')) {
        this.checkCSPSetup(filePath, content);
      }

      // Check for IPC handler registration
      if (relativePath.includes('main.js') || relativePath.includes('src/main.js')) {
        this.checkIPCHandlerRegistration(filePath, content);
      }

    } catch (error) {
      this.issues.push({
        type: 'SCAN_ERROR',
        severity: 'HIGH',
        description: `Error scanning file: ${error.message}`,
        file: relativePath,
        error: error.message
      });
    }
  }

  /**
   * Check main.js specific issues
   */
  checkMainFileSpecific(filePath, content) {
    const checks = {
      EMPTY_FILE: content.trim().length < 10,
      NO_WINDOW_CREATION: !content.includes('createWindow') && !content.includes('BrowserWindow'),
      BLOCKING_INIT: content.includes('initializeServices()') && 
                     !content.includes('ready-to-show') && 
                     !content.includes('setTimeout'),
      NO_ERROR_HANDLERS: !content.includes('setupErrorHandlers') && 
                        !content.includes('uncaughtException'),
      MISSING_PRELOAD: content.includes('BrowserWindow') && !content.includes('preload')
    };

    Object.entries(checks).forEach(([check, failed]) => {
      if (failed) {
        this.issues.push({
          type: `MAIN_${check}`,
          severity: 'HIGH',
          description: `Main file issue: ${check.replace(/_/g, ' ').toLowerCase()}`,
          file: path.relative(this.projectRoot, filePath),
          fix: this.getFixForIssue(check)
        });
      }
    });
  }

  /**
   * Check CSP setup
   */
  checkCSPSetup(filePath, content) {
    if (!content.includes('setupCSP') && !content.includes('Content-Security-Policy')) {
      this.issues.push({
        type: 'MISSING_CSP_SETUP',
        severity: 'HIGH',
        description: 'No CSP setup function found in main.js',
        file: path.relative(this.projectRoot, filePath),
        fix: 'Add setupCSP() function with session.webRequest.onHeadersReceived'
      });
    }
  }

  /**
   * Check IPC handler registration
   */
  checkIPCHandlerRegistration(filePath, content) {
    // Check for Porcupine handlers
    if (content.includes('porcupine') && !content.includes('setupPorcupineIPCHandlers')) {
      this.issues.push({
        type: 'MISSING_PORCUPINE_IPC',
        severity: 'CRITICAL',
        description: 'Porcupine IPC handlers not registered',
        file: path.relative(this.projectRoot, filePath),
        fix: 'Add porcupineModule.setupPorcupineIPCHandlers(null, null) in setupIPCHandlers()'
      });
    }
  }

  /**
   * Get fix suggestion for issue
   */
  getFixForIssue(issueType) {
    const fixes = {
      EMPTY_FILE: 'File is empty - restore from backup or recreate',
      NO_WINDOW_CREATION: 'Add createWindow() function',
      BLOCKING_INIT: 'Move initializeServices() to ready-to-show event (non-blocking)',
      NO_ERROR_HANDLERS: 'Add setupErrorHandlers() function',
      MISSING_PRELOAD: 'Add preload script path to BrowserWindow options'
    };
    return fixes[issueType] || 'Review and fix';
  }

  /**
   * Scan directory recursively
   */
  scanDirectory(dirPath) {
    try {
      const entries = fs.readdirSync(dirPath, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);
        const relativePath = path.relative(this.projectRoot, fullPath);
        
        // Skip excluded directories
        if (entry.isDirectory()) {
          const skipDirs = ['node_modules', '.git', 'dist', 'build', 'coverage', 'logs'];
          if (skipDirs.includes(entry.name)) continue;
          this.scanDirectory(fullPath);
        } else if (entry.isFile()) {
          const ext = path.extname(entry.name);
          if (['.js', '.mjs', '.cjs', '.ts'].includes(ext)) {
            this.scanFile(fullPath);
          }
        }
      }
    } catch (error) {
      // Skip directories we can't access
    }
  }

  /**
   * Generate report
   */
  generateReport() {
    const report = {
      timestamp: new Date().toISOString(),
      filesScanned: this.scannedFiles,
      totalIssues: this.issues.length,
      bySeverity: {},
      byType: {},
      issues: this.issues
    };

    // Group by severity
    this.issues.forEach(issue => {
      report.bySeverity[issue.severity] = (report.bySeverity[issue.severity] || 0) + 1;
      report.byType[issue.type] = (report.byType[issue.type] || 0) + 1;
    });

    return report;
  }

  /**
   * Print report
   */
  printReport() {
    console.log('\n' + '='.repeat(70));
    console.log('📊 COMPREHENSIVE ERROR SCAN REPORT');
    console.log('='.repeat(70));
    console.log(`\nFiles Scanned: ${this.scannedFiles}`);
    console.log(`Total Issues: ${this.issues.length}\n`);

    const critical = this.issues.filter(i => i.severity === 'CRITICAL');
    const high = this.issues.filter(i => i.severity === 'HIGH');
    const medium = this.issues.filter(i => i.severity === 'MEDIUM');

    if (critical.length > 0) {
      console.log('🚨 CRITICAL ISSUES:\n');
      critical.forEach((issue, idx) => {
        console.log(`  ${idx + 1}. [${issue.type}] ${issue.description}`);
        console.log(`     File: ${issue.file}`);
        if (issue.fix) {
          console.log(`     Fix: ${issue.fix}`);
        }
        console.log('');
      });
    }

    if (high.length > 0) {
      console.log('🟠 HIGH PRIORITY:\n');
      high.slice(0, 10).forEach((issue, idx) => {
        console.log(`  ${idx + 1}. [${issue.type}] ${issue.description}`);
        console.log(`     File: ${issue.file}`);
        if (issue.fix) {
          console.log(`     Fix: ${issue.fix}`);
        }
        console.log('');
      });
    }

    if (medium.length > 0) {
      console.log('🟡 MEDIUM PRIORITY:\n');
      console.log(`  Found ${medium.length} medium priority issues (see full report)\n`);
    }

    console.log('='.repeat(70));
    console.log(`\n✅ Scan complete!`);
    console.log('='.repeat(70) + '\n');

    return this.generateReport();
  }

  /**
   * Run full scan
   */
  async run() {
    console.log('\n' + '='.repeat(70));
    console.log('🔍 JARVIS COMPREHENSIVE ERROR SCANNER');
    console.log('='.repeat(70));
    console.log(`Scanning: ${this.projectRoot}\n`);

    this.scanDirectory(this.projectRoot);
    const report = this.printReport();

    // Save report
    const reportPath = path.join(this.projectRoot, 'debug', 'COMPREHENSIVE-ERROR-SCANNER', 'scan-report.json');
    fs.mkdirSync(path.dirname(reportPath), { recursive: true });
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`📄 Report saved to: ${reportPath}\n`);

    return report;
  }
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}` || import.meta.url.includes('comprehensive-error-scanner.js')) {
  const scanner = new ComprehensiveErrorScanner();
  scanner.run().catch(error => {
    console.error('❌ Scanner failed:', error);
    process.exit(1);
  });
}

export { ComprehensiveErrorScanner };

