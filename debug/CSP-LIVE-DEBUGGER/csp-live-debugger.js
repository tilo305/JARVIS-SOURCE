/**
 * JARVIS CSP Live Debugger
 * Real-time Content Security Policy monitoring and diagnostics
 * 
 * Based on: @cSp DoCs.md and Electron security best practices
 * 
 * Usage: node debug/CSP-LIVE-DEBUGGER/csp-live-debugger.js
 */

import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = join(__dirname, '../..');

class CSPLiveDebugger {
  constructor() {
    this.issues = [];
    this.projectRoot = PROJECT_ROOT;
  }

  /**
   * Run comprehensive CSP analysis
   */
  async run() {
    console.log('\n' + '='.repeat(70));
    console.log('🛡️  JARVIS CSP LIVE DEBUGGER');
    console.log('='.repeat(70));
    console.log('Analyzing Content Security Policy configuration...\n');

    await this.checkHTMLCSP();
    await this.checkMainProcessCSP();
    await this.checkPreloadCSP();
    await this.printReport();
  }

  /**
   * Check HTML CSP meta tag
   */
  async checkHTMLCSP() {
    const htmlPath = join(this.projectRoot, 'public/index.html');
    
    if (!existsSync(htmlPath)) {
      this.issues.push({
        type: 'MISSING_HTML',
        severity: 'HIGH',
        file: 'public/index.html',
        message: 'HTML file not found',
        fix: 'Create public/index.html with CSP meta tag'
      });
      return;
    }

    try {
      const content = readFileSync(htmlPath, 'utf-8');
      
      // Check for CSP meta tag
      const cspPattern = /<meta\s+http-equiv=["']Content-Security-Policy["'][^>]*>/i;
      const cspMatch = content.match(cspPattern);
      
      if (!cspMatch) {
        this.issues.push({
          type: 'NO_HTML_CSP',
          severity: 'HIGH',
          file: 'public/index.html',
          message: 'No CSP meta tag found in HTML',
          fix: 'Add CSP meta tag to HTML head section'
        });
      } else {
        // Check for unsafe-eval
        const cspContent = cspMatch[0];
        if (cspContent.includes("'unsafe-eval'")) {
          this.issues.push({
            type: 'UNSAFE_EVAL_IN_HTML',
            severity: 'MEDIUM',
            file: 'public/index.html',
            message: 'CSP contains unsafe-eval (acceptable for development)',
            fix: 'Remove unsafe-eval in production builds'
          });
        }
      }
    } catch (error) {
      this.issues.push({
        type: 'READ_ERROR',
        severity: 'HIGH',
        file: 'public/index.html',
        message: `Failed to read file: ${error.message}`,
        fix: 'Check file permissions'
      });
    }
  }

  /**
   * Check main process CSP configuration
   */
  async checkMainProcessCSP() {
    const mainFiles = [
      { path: 'src/main.js', isMain: true },
      { path: 'main.js', isMain: false }
    ];

    for (const fileInfo of mainFiles) {
      const filePath = join(this.projectRoot, fileInfo.path);
      
      if (!existsSync(filePath)) continue;

      try {
        const content = readFileSync(filePath, 'utf-8');
        
        // Check for session CSP setup
        const sessionPattern = /session\.(defaultSession|webContents\.session)/;
        const cspPattern = /Content-Security-Policy|webRequest\.onHeadersReceived/;
        
        if (!content.includes('session') && !content.includes('webRequest')) {
          this.issues.push({
            type: 'NO_MAIN_CSP',
            severity: 'HIGH',
            file: fileInfo.path,
            message: 'No CSP configuration in main process',
            fix: 'Add CSP via session.webRequest.onHeadersReceived'
          });
        } else if (content.includes('session') && !cspPattern.test(content)) {
          this.issues.push({
            type: 'INCOMPLETE_CSP',
            severity: 'MEDIUM',
            file: fileInfo.path,
            message: 'Session imported but CSP not configured',
            fix: 'Implement CSP via webRequest.onHeadersReceived'
          });
        }
      } catch (error) {
        // Skip
      }
    }
  }

  /**
   * Check preload script CSP context
   */
  async checkPreloadCSP() {
    const preloadFiles = [
      { path: 'src/preload.cjs', isMain: true },
      { path: 'preload.cjs', isMain: false }
    ];

    for (const fileInfo of preloadFiles) {
      const filePath = join(this.projectRoot, fileInfo.path);
      
      if (!existsSync(filePath)) continue;

      // Preload scripts don't set CSP, but we verify they exist
      // CSP is set in main process and HTML
    }
  }

  /**
   * Print comprehensive report
   */
  async printReport() {
    console.log('\n' + '='.repeat(70));
    console.log('📊 CSP ANALYSIS REPORT');
    console.log('='.repeat(70));

    const critical = this.issues.filter(i => i.severity === 'CRITICAL');
    const high = this.issues.filter(i => i.severity === 'HIGH');
    const medium = this.issues.filter(i => i.severity === 'MEDIUM');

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
        if (issue.fix) {
          console.log(`     Fix: ${issue.fix}`);
        }
      });
    }

    if (medium.length > 0) {
      console.log('\n🟡 MEDIUM PRIORITY (Expected in Development):\n');
      medium.forEach((issue, idx) => {
        console.log(`  ${idx + 1}. [${issue.type}] ${issue.message}`);
        console.log(`     File: ${issue.file || 'N/A'}`);
        if (issue.fix) {
          console.log(`     Fix: ${issue.fix}`);
        }
      });
    }

    if (critical.length === 0 && high.length === 0) {
      console.log('\n✅ No critical CSP issues found!');
      if (medium.length > 0) {
        console.log('⚠️  Note: unsafe-eval warnings are expected in development mode');
      }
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
    const highIssues = this.issues.filter(i => i.severity === 'HIGH');
    
    if (highIssues.length === 0) return;

    console.log('\n' + '='.repeat(70));
    console.log('🔧 RECOMMENDED FIXES:\n');

    const noMainCSP = highIssues.find(i => i.type === 'NO_MAIN_CSP');
    if (noMainCSP) {
      console.log('1. FIX: Add CSP configuration in main process');
      console.log('   Add to src/main.js:');
      console.log('   ```javascript');
      console.log('   import { session } from \'electron\';');
      console.log('   ');
      console.log('   function setupCSP() {');
      console.log('     const isDev = process.env.NODE_ENV === \'development\';');
      console.log('     session.defaultSession.webRequest.onHeadersReceived((details, callback) => {');
      console.log('       const csp = isDev ? "..." : "..."; // Dev vs Prod');
      console.log('       callback({');
      console.log('         responseHeaders: {');
      console.log('           ...details.responseHeaders,');
      console.log('           \'Content-Security-Policy\': [csp]');
      console.log('         }');
      console.log('       });');
      console.log('     });');
      console.log('   }');
      console.log('   ```\n');
    }

    const noHTMLCSP = highIssues.find(i => i.type === 'NO_HTML_CSP');
    if (noHTMLCSP) {
      console.log('2. FIX: Add CSP meta tag to HTML');
      console.log('   Add to public/index.html <head>:');
      console.log('   ```html');
      console.log('   <meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\' \'unsafe-eval\' \'unsafe-inline\' blob:; ...">');
      console.log('   ```\n');
    }
  }
}

// Run if executed directly
const isMainModule = import.meta.url.includes('csp-live-debugger.js');

if (isMainModule) {
  const cspDebugger = new CSPLiveDebugger();
  cspDebugger.run().catch(error => {
    console.error('❌ Debugger failed:', error);
    process.exit(1);
  });
}

export { CSPLiveDebugger };

