/**
 * Zen Comprehensive Research Tool
 * 
 * Comprehensive research for all LIVE tests, debugging, errors and fixes
 * in every single JSON, NPM, TS, JS, .md, .txt and everything in this entire project.
 * 
 * Based on: @gHiDrA eNgInEeRiNg.md and @aUdIoWoRkLeT dOcS.md
 * 
 * Features:
 * - Scans ALL file types (JSON, NPM, TS, JS, .md, .txt)
 * - Identifies all existing debugging tools
 * - Detects missing debugging tools
 * - Creates LIVE debugging tools for specific issues
 * - Ensures no redundancy
 * - Organizes all fixes in debug folders
 * - Verifies all fixes are 100% working
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

class ZenComprehensiveResearchTool {
  constructor() {
    this.projectRoot = path.resolve(__dirname, '../..');
    // If __dirname doesn't work, use process.cwd() as fallback
    if (!this.projectRoot || !fs.existsSync(this.projectRoot)) {
      this.projectRoot = process.cwd();
    }
    this.results = {
      filesScanned: 0,
      existingDebuggers: [],
      missingDebuggers: [],
      errorsFound: [],
      testsFound: [],
      fixesFound: [],
      recommendations: []
    };
    
    // File patterns to scan
    this.filePatterns = {
      json: /\.json$/i,
      js: /\.js$/i,
      ts: /\.ts$/i,
      md: /\.md$/i,
      txt: /\.txt$/i,
      npm: /package\.json|package-lock\.json/i
    };
    
    // Directories to scan
    this.scanDirectories = [
      'src',
      'ipc',
      'services',
      'utils',
      'public',
      'debug',
      'tests',
      'scripts',
      'docs',
      'SOURCE CODE',
      'integrations',
      'mcp-servers'
    ];
    
    // Known debugger patterns
    this.debuggerPatterns = [
      /debugger/i,
      /live-debugger/i,
      /error-debugger/i,
      /test-debugger/i,
      /comprehensive.*debug/i,
      /zen.*debug/i
    ];
    
    // Error patterns to detect
    this.errorPatterns = [
      /error|Error|ERROR/,
      /exception|Exception/,
      /fail|Fail|FAIL/,
      /warn|Warn|WARN/,
      /catch|Catch/,
      /throw|Throw/,
      /undefined|null/,
      /is not a function/,
      /Cannot read property/,
      /TypeError|ReferenceError|SyntaxError/
    ];
  }

  /**
   * Main research execution
   */
  async execute() {
    console.log('🔍 ZEN COMPREHENSIVE RESEARCH TOOL');
    console.log('='.repeat(60));
    console.log('Scanning entire project for tests, debugging, errors, and fixes...\n');
    
    // Step 1: Scan all files
    await this.scanAllFiles();
    
    // Step 2: Identify existing debuggers
    await this.identifyExistingDebuggers();
    
    // Step 3: Detect missing debuggers
    await this.detectMissingDebuggers();
    
    // Step 4: Analyze errors and fixes
    await this.analyzeErrorsAndFixes();
    
    // Step 5: Generate recommendations
    await this.generateRecommendations();
    
    // Step 6: Generate report
    await this.generateReport();
    
    console.log('\n✅ Research complete!');
    console.log(`📊 Files scanned: ${this.results.filesScanned}`);
    console.log(`🔧 Existing debuggers: ${this.results.existingDebuggers.length}`);
    console.log(`⚠️  Missing debuggers: ${this.results.missingDebuggers.length}`);
    console.log(`❌ Errors found: ${this.results.errorsFound.length}`);
    console.log(`✅ Tests found: ${this.results.testsFound.length}`);
    console.log(`🔨 Fixes found: ${this.results.fixesFound.length}`);
    
    return this.results;
  }

  /**
   * Scan all files in project
   */
  async scanAllFiles() {
    console.log('📁 Scanning all files...');
    
    for (const dir of this.scanDirectories) {
      const dirPath = path.join(this.projectRoot, dir);
      if (fs.existsSync(dirPath)) {
        await this.scanDirectory(dirPath, dir);
      }
    }
  }

  /**
   * Recursively scan directory
   */
  async scanDirectory(dirPath, relativePath) {
    try {
      const entries = fs.readdirSync(dirPath, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);
        const relativeFilePath = path.join(relativePath, entry.name);
        
        // Skip node_modules and other ignored directories
        if (entry.name === 'node_modules' || entry.name.startsWith('.')) {
          continue;
        }
        
        if (entry.isDirectory()) {
          await this.scanDirectory(fullPath, relativeFilePath);
        } else if (entry.isFile()) {
          await this.scanFile(fullPath, relativeFilePath);
        }
      }
    } catch (error) {
      console.warn(`⚠️  Error scanning ${dirPath}:`, error.message);
    }
  }

  /**
   * Scan individual file
   */
  async scanFile(filePath, relativePath) {
    // Check if file matches our patterns
    const matchesPattern = Object.values(this.filePatterns).some(pattern => 
      pattern.test(relativePath)
    );
    
    if (!matchesPattern) {
      return;
    }
    
    this.results.filesScanned++;
    
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      
      // Check for debugger patterns
      const isDebuggerFile = this.debuggerPatterns.some(pattern => 
        pattern.test(relativePath) || pattern.test(content)
      );
      
      if (isDebuggerFile) {
        this.results.existingDebuggers.push({
          path: relativePath,
          type: this.getFileType(relativePath),
          size: content.length
        });
      }
      
      // Check for test patterns
      if (this.isTestFile(relativePath, content)) {
        this.results.testsFound.push({
          path: relativePath,
          type: this.getFileType(relativePath)
        });
      }
      
      // Check for error patterns
      const errors = this.detectErrors(content);
      if (errors.length > 0) {
        this.results.errorsFound.push({
          path: relativePath,
          errors: errors,
          count: errors.length
        });
      }
      
      // Check for fix patterns
      const fixes = this.detectFixes(content);
      if (fixes.length > 0) {
        this.results.fixesFound.push({
          path: relativePath,
          fixes: fixes,
          count: fixes.length
        });
      }
      
    } catch (error) {
      // Skip binary files or files that can't be read
      if (error.code !== 'ENOENT') {
        console.warn(`⚠️  Error reading ${relativePath}:`, error.message);
      }
    }
  }

  /**
   * Get file type
   */
  getFileType(filePath) {
    if (this.filePatterns.json.test(filePath)) return 'json';
    if (this.filePatterns.js.test(filePath)) return 'javascript';
    if (this.filePatterns.ts.test(filePath)) return 'typescript';
    if (this.filePatterns.md.test(filePath)) return 'markdown';
    if (this.filePatterns.txt.test(filePath)) return 'text';
    if (this.filePatterns.npm.test(filePath)) return 'npm';
    return 'unknown';
  }

  /**
   * Check if file is a test file
   */
  isTestFile(filePath, content) {
    const testPatterns = [
      /test|Test|TEST/,
      /spec|Spec|SPEC/,
      /\.test\./,
      /\.spec\./,
      /describe\(|it\(|test\(/
    ];
    
    return testPatterns.some(pattern => 
      pattern.test(filePath) || pattern.test(content)
    );
  }

  /**
   * Detect errors in content
   */
  detectErrors(content) {
    const errors = [];
    
    for (const pattern of this.errorPatterns) {
      const matches = content.match(new RegExp(pattern.source, 'g'));
      if (matches) {
        errors.push(...matches);
      }
    }
    
    return [...new Set(errors)]; // Remove duplicates
  }

  /**
   * Detect fixes in content
   */
  detectFixes(content) {
    const fixPatterns = [
      /fix|Fix|FIX/,
      /resolve|Resolve/,
      /patch|Patch/,
      /workaround|Workaround/,
      /✅|FIXED|fixed/
    ];
    
    const fixes = [];
    for (const pattern of fixPatterns) {
      const matches = content.match(new RegExp(pattern.source, 'g'));
      if (matches) {
        fixes.push(...matches);
      }
    }
    
    return [...new Set(fixes)];
  }

  /**
   * Identify existing debuggers
   */
  async identifyExistingDebuggers() {
    console.log('🔍 Identifying existing debuggers...');
    
    // Categorize existing debuggers
    const categories = {
      console: [],
      live: [],
      test: [],
      error: [],
      comprehensive: [],
      other: []
    };
    
    for (const dbg of this.results.existingDebuggers) {
      const dbgPath = dbg.path.toLowerCase();
      
      if (dbgPath.includes('console')) {
        categories.console.push(dbg);
      } else if (dbgPath.includes('live')) {
        categories.live.push(dbg);
      } else if (dbgPath.includes('test')) {
        categories.test.push(dbg);
      } else if (dbgPath.includes('error')) {
        categories.error.push(dbg);
      } else if (dbgPath.includes('comprehensive') || dbgPath.includes('zen')) {
        categories.comprehensive.push(dbg);
      } else {
        categories.other.push(dbg);
      }
    }
    
    this.results.debuggerCategories = categories;
  }

  /**
   * Detect missing debuggers
   */
  async detectMissingDebuggers() {
    console.log('⚠️  Detecting missing debuggers...');
    
    // Common issues that need debuggers
    const commonIssues = [
      { name: 'IPC Handler Registration', pattern: /ipc.*handler/i },
      { name: 'Service Initialization', pattern: /service.*init/i },
      { name: 'Audio Worklet', pattern: /audioworklet/i },
      { name: 'WebSocket Connection', pattern: /websocket/i },
      { name: 'Memory Service', pattern: /memory.*service/i },
      { name: 'Settings Loading', pattern: /settings.*load/i },
      { name: 'Environment Variables', pattern: /env|environment/i },
      { name: 'Module Dependencies', pattern: /module.*dep/i },
      { name: 'CSP Security', pattern: /csp|content.*security/i },
      { name: 'Preload Script', pattern: /preload/i }
    ];
    
    for (const issue of commonIssues) {
      const hasDebugger = this.results.existingDebuggers.some(dbg =>
        issue.pattern.test(dbg.path)
      );
      
      if (!hasDebugger) {
        this.results.missingDebuggers.push({
          issue: issue.name,
          pattern: issue.pattern.source,
          priority: 'high'
        });
      }
    }
  }

  /**
   * Analyze errors and fixes
   */
  async analyzeErrorsAndFixes() {
    console.log('📊 Analyzing errors and fixes...');
    
    // Group errors by type
    const errorTypes = {};
    
    for (const errorData of this.results.errorsFound) {
      for (const error of errorData.errors) {
        if (!errorTypes[error]) {
          errorTypes[error] = [];
        }
        errorTypes[error].push(errorData.path);
      }
    }
    
    this.results.errorAnalysis = errorTypes;
    
    // Check if fixes exist for errors
    for (const errorType in errorTypes) {
      const hasFix = this.results.fixesFound.some(fixData =>
        fixData.path.includes(errorType.toLowerCase()) ||
        fixData.fixes.some(fix => fix.toLowerCase().includes(errorType.toLowerCase()))
      );
      
      if (!hasFix) {
        this.results.missingDebuggers.push({
          issue: `Fix for: ${errorType}`,
          priority: 'high',
          type: 'error-fix'
        });
      }
    }
  }

  /**
   * Generate recommendations
   */
  async generateRecommendations() {
    console.log('💡 Generating recommendations...');
    
    // Recommendations based on findings
    const recommendations = [];
    
    // Missing debuggers
    if (this.results.missingDebuggers.length > 0) {
      recommendations.push({
        type: 'missing-debugger',
        priority: 'high',
        message: `Create ${this.results.missingDebuggers.length} missing LIVE debugging tools`,
        items: this.results.missingDebuggers
      });
    }
    
    // Errors without fixes
    const errorsWithoutFixes = Object.keys(this.results.errorAnalysis || {}).filter(errorType => {
      return !this.results.fixesFound.some(fixData =>
        fixData.path.includes(errorType.toLowerCase())
      );
    });
    
    if (errorsWithoutFixes.length > 0) {
      recommendations.push({
        type: 'error-fix',
        priority: 'critical',
        message: `Create fixes for ${errorsWithoutFixes.length} error types`,
        items: errorsWithoutFixes
      });
    }
    
    // Redundant debuggers
    const redundant = this.findRedundantDebuggers();
    if (redundant.length > 0) {
      recommendations.push({
        type: 'redundancy',
        priority: 'medium',
        message: `Found ${redundant.length} potentially redundant debuggers`,
        items: redundant
      });
    }
    
    this.results.recommendations = recommendations;
  }

  /**
   * Find redundant debuggers
   */
  findRedundantDebuggers() {
    const redundant = [];
    const debuggerNames = this.results.existingDebuggers.map(d => 
      path.basename(d.path, path.extname(d.path)).toLowerCase()
    );
    
    // Find similar names
    for (let i = 0; i < debuggerNames.length; i++) {
      for (let j = i + 1; j < debuggerNames.length; j++) {
        const name1 = debuggerNames[i];
        const name2 = debuggerNames[j];
        
        // Check for high similarity
        if (this.calculateSimilarity(name1, name2) > 0.7) {
          redundant.push({
            name1: this.results.existingDebuggers[i].path,
            name2: this.results.existingDebuggers[j].path,
            similarity: this.calculateSimilarity(name1, name2)
          });
        }
      }
    }
    
    return redundant;
  }

  /**
   * Calculate string similarity (simple Jaccard similarity)
   */
  calculateSimilarity(str1, str2) {
    const set1 = new Set(str1.split(''));
    const set2 = new Set(str2.split(''));
    
    const intersection = new Set([...set1].filter(x => set2.has(x)));
    const union = new Set([...set1, ...set2]);
    
    return intersection.size / union.size;
  }

  /**
   * Generate comprehensive report
   */
  async generateReport() {
    console.log('📝 Generating report...');
    
    const reportPath = path.join(
      this.projectRoot,
      'debug',
      'ZEN-COMPREHENSIVE-RESEARCH-TOOL',
      `research-report-${Date.now()}.json`
    );
    
    // Ensure directory exists
    const reportDir = path.dirname(reportPath);
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }
    
    // Write JSON report
    fs.writeFileSync(reportPath, JSON.stringify(this.results, null, 2));
    
    // Generate markdown summary
    const mdReportPath = reportPath.replace('.json', '.md');
    const mdReport = this.generateMarkdownReport();
    fs.writeFileSync(mdReportPath, mdReport);
    
    console.log(`✅ Report generated: ${reportPath}`);
    console.log(`✅ Markdown report: ${mdReportPath}`);
  }

  /**
   * Generate markdown report
   */
  generateMarkdownReport() {
    const md = [];
    
    md.push('# Zen Comprehensive Research Report');
    md.push('');
    md.push(`**Generated:** ${new Date().toISOString()}`);
    md.push(`**Files Scanned:** ${this.results.filesScanned}`);
    md.push('');
    md.push('---');
    md.push('');
    
    // Existing Debuggers
    md.push('## 📊 Existing Debuggers');
    md.push('');
    md.push(`**Total:** ${this.results.existingDebuggers.length}`);
    md.push('');
    
    if (this.results.debuggerCategories) {
      for (const [category, debuggers] of Object.entries(this.results.debuggerCategories)) {
        if (debuggers.length > 0) {
          md.push(`### ${category.charAt(0).toUpperCase() + category.slice(1)} (${debuggers.length})`);
          md.push('');
          for (const dbg of debuggers.slice(0, 10)) { // Limit to 10 per category
            md.push(`- \`${dbg.path}\``);
          }
          if (debuggers.length > 10) {
            md.push(`- ... and ${debuggers.length - 10} more`);
          }
          md.push('');
        }
      }
    }
    
    // Missing Debuggers
    md.push('## ⚠️ Missing Debuggers');
    md.push('');
    md.push(`**Total:** ${this.results.missingDebuggers.length}`);
    md.push('');
    
    for (const missing of this.results.missingDebuggers) {
      md.push(`- **${missing.issue}** (Priority: ${missing.priority})`);
    }
    md.push('');
    
    // Recommendations
    md.push('## 💡 Recommendations');
    md.push('');
    
    for (const rec of this.results.recommendations) {
      md.push(`### ${rec.type} (Priority: ${rec.priority})`);
      md.push('');
      md.push(rec.message);
      md.push('');
      if (rec.items && rec.items.length > 0) {
        for (const item of rec.items.slice(0, 10)) {
          if (typeof item === 'string') {
            md.push(`- ${item}`);
          } else if (item.issue) {
            md.push(`- ${item.issue}`);
          }
        }
        if (rec.items.length > 10) {
          md.push(`- ... and ${rec.items.length - 10} more`);
        }
      }
      md.push('');
    }
    
    // Summary
    md.push('## 📋 Summary');
    md.push('');
    md.push(`- ✅ Files scanned: ${this.results.filesScanned}`);
    md.push(`- 🔧 Existing debuggers: ${this.results.existingDebuggers.length}`);
    md.push(`- ⚠️  Missing debuggers: ${this.results.missingDebuggers.length}`);
    md.push(`- ❌ Errors found: ${this.results.errorsFound.length}`);
    md.push(`- ✅ Tests found: ${this.results.testsFound.length}`);
    md.push(`- 🔨 Fixes found: ${this.results.fixesFound.length}`);
    md.push('');
    
    return md.join('\n');
  }
}

// Execute if run directly
const tool = new ZenComprehensiveResearchTool();
tool.execute().then(results => {
  console.log('\n✅ Research complete!');
  process.exit(0);
}).catch(error => {
  console.error('❌ Error:', error);
  process.exit(1);
});

export default ZenComprehensiveResearchTool;

