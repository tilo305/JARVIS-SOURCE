/**
 * JARVIS Preload ES Module Debugger
 * Detects and fixes ES Module issues in Electron preload scripts
 * 
 * Based on: @gHiDrA eNgInEeRiNg.md and Electron best practices
 * 
 * Usage: node debug/PRELOAD-ESM-DEBUGGER/preload-esm-debugger.js
 */

import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = join(__dirname, '../..');

class PreloadESMDebugger {
  constructor() {
    this.issues = [];
    this.projectRoot = PROJECT_ROOT;
  }

  /**
   * Run comprehensive preload analysis
   */
  async run() {
    console.log('\n' + '='.repeat(70));
    console.log('🔍 JARVIS PRELOAD ES MODULE DEBUGGER');
    console.log('='.repeat(70));
    console.log('Analyzing preload script module issues...\n');

    await this.checkPreloadFiles();
    await this.checkMainProcessPreloadPath();
    await this.printReport();
  }

  /**
   * Check all preload files
   */
  async checkPreloadFiles() {
    const preloadFiles = [
      { path: 'preload.js', isRoot: true },
      { path: 'preload.cjs', isRoot: true },
      { path: 'src/preload.js', isRoot: false }
    ];

    for (const fileInfo of preloadFiles) {
      const filePath = join(this.projectRoot, fileInfo.path);
      
      if (!existsSync(filePath)) {
        continue;
      }

      try {
        const content = readFileSync(filePath, 'utf-8');
        
        // Check for ES Module syntax
        if (content.includes('import ') && !content.includes('require(')) {
          this.issues.push({
            type: 'ES_MODULE_PRELOAD',
            severity: 'CRITICAL',
            file: fileInfo.path,
            message: 'Preload script uses ES Module syntax (import) - Electron requires CommonJS (require)',
            fix: `Convert ${fileInfo.path} to CommonJS or use preload.cjs instead`
          });
        }

        // Check for CommonJS syntax
        if (content.includes('require(') && !content.includes('import ')) {
          // This is good - CommonJS
          if (!this.issues.find(i => i.type === 'VALID_PRELOAD' && i.file === fileInfo.path)) {
            this.issues.push({
              type: 'VALID_PRELOAD',
              severity: 'INFO',
              file: fileInfo.path,
              message: 'Valid CommonJS preload script',
              fix: null
            });
          }
        }

        // Check for mixed syntax
        if (content.includes('import ') && content.includes('require(')) {
          this.issues.push({
            type: 'MIXED_MODULE_SYNTAX',
            severity: 'CRITICAL',
            file: fileInfo.path,
            message: 'Preload script mixes ES Module and CommonJS syntax',
            fix: 'Convert to pure CommonJS (use require() only)'
          });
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
   * Check main process preload path
   */
  async checkMainProcessPreloadPath() {
    const mainFiles = [
      { path: 'src/main.js', isMain: true },
      { path: 'main.js', isMain: false }
    ];

    for (const fileInfo of mainFiles) {
      const filePath = join(this.projectRoot, fileInfo.path);
      
      if (!existsSync(filePath)) continue;

      try {
        const content = readFileSync(filePath, 'utf-8');
        
        // Find preload path
        const preloadPattern = /preload:\s*join\([^,]+,\s*['"]([^'"]+)['"]\)/g;
        const matches = [...content.matchAll(preloadPattern)];
        
        matches.forEach(match => {
          const preloadPath = match[1];
          const fullPath = join(this.projectRoot, fileInfo.path.includes('src/') ? 'src' : '.', '..', preloadPath);
          const normalizedPath = fullPath.replace(/\\/g, '/');
          
          // Check if path points to ES Module file
          const esmPath = join(this.projectRoot, preloadPath);
          if (existsSync(esmPath)) {
            try {
              const preloadContent = readFileSync(esmPath, 'utf-8');
              if (preloadContent.includes('import ') && !preloadContent.includes('require(')) {
                this.issues.push({
                  type: 'MAIN_POINTS_TO_ESM',
                  severity: 'CRITICAL',
                  file: fileInfo.path,
                  message: `Main process loads ES Module preload: ${preloadPath}`,
                  fix: `Change preload path to use CommonJS file (preload.cjs or src/preload.js)`
                });
              }
            } catch (error) {
              // Skip if can't read
            }
          }
        });

      } catch (error) {
        // Skip
      }
    }
  }

  /**
   * Print comprehensive report
   */
  async printReport() {
    console.log('\n' + '='.repeat(70));
    console.log('📊 PRELOAD ES MODULE ANALYSIS REPORT');
    console.log('='.repeat(70));

    // Issues
    const critical = this.issues.filter(i => i.severity === 'CRITICAL');
    const high = this.issues.filter(i => i.severity === 'HIGH');
    const valid = this.issues.filter(i => i.severity === 'INFO');

    if (critical.length > 0) {
      console.log('\n🚨 CRITICAL ISSUES:\n');
      critical.forEach((issue, idx) => {
        console.log(`  ${idx + 1}. [${issue.type}] ${issue.message}`);
        console.log(`     File: ${issue.file || 'N/A'}`);
        if (issue.fix) {
          console.log(`     Fix: ${issue.fix}`);
        }
      });
    }

    if (high.length > 0) {
      console.log('\n🟠 HIGH PRIORITY:\n');
      high.forEach((issue, idx) => {
        console.log(`  ${idx + 1}. [${issue.type}] ${issue.message}`);
        console.log(`     File: ${issue.file || 'N/A'}`);
      });
    }

    if (valid.length > 0) {
      console.log('\n✅ VALID PRELOAD FILES:\n');
      valid.forEach((issue, idx) => {
        console.log(`  ${idx + 1}. ${issue.file} - ${issue.message}`);
      });
    }

    if (critical.length === 0 && high.length === 0) {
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

    // Fix for ES Module preload
    const esmIssue = criticalIssues.find(i => i.type === 'ES_MODULE_PRELOAD' || i.type === 'MAIN_POINTS_TO_ESM');
    if (esmIssue) {
      console.log('1. FIX: Update main.js to use CommonJS preload file');
      console.log('   Change: preload: join(__dirname, \'../preload.js\')');
      console.log('   To:     preload: join(__dirname, \'../preload.cjs\')');
      console.log('   OR:     preload: join(__dirname, \'preload.js\') (if using src/preload.js)\n');
    }
  }
}

// Run if executed directly
const isMainModule = import.meta.url.includes('preload-esm-debugger.js');

if (isMainModule) {
  const esmDebugger = new PreloadESMDebugger();
  esmDebugger.run().catch(error => {
    console.error('❌ Debugger failed:', error);
    process.exit(1);
  });
}

export { PreloadESMDebugger };

