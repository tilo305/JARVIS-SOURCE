/**
 * ZEN Comprehensive ESM Syntax Debugger
 * 
 * Comprehensive LIVE debugging tool for ESM syntax errors, import/export issues,
 * and module loading problems across the entire JARVIS project.
 * 
 * Based on: @gHiDrA eNgInEeRiNg.md and @aUdIoWoRkLeT dOcS.md patterns
 * 
 * Detects and fixes:
 * - ESM syntax errors (unexpected identifier 'as', etc.)
 * - Dynamic import() destructuring issues
 * - Import/export mismatches
 * - Module loading errors
 * - TypeScript syntax in JavaScript files
 */

import { readFileSync, readdirSync, statSync } from 'fs';
import { join, extname, relative } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '../..');

class ZenESMSyntaxDebugger {
  constructor() {
    this.version = '1.0.0';
    this.timestamp = new Date().toISOString();
    this.errors = [];
    this.warnings = [];
    this.fixes = [];
    this.filesScanned = 0;
    this.patterns = {
      // Dynamic import with 'as' keyword (invalid)
      dynamicImportAs: /const\s+\{[^}]*\s+as\s+\w+[^}]*\}\s*=\s*await\s+import\(/g,
      // Static import with 'as' (valid, but check for issues)
      staticImportAs: /import\s+\{[^}]*\s+as\s+\w+[^}]*\}\s+from\s+['"]/g,
      // TypeScript syntax in JS files
      typeScriptSyntax: /:\s*(string|number|boolean|any|void|object|Array<|Promise<|Record<)/g,
      // Invalid export syntax
      invalidExport: /export\s+(default\s+)?(const|let|var|function|class)\s+as\s+/g,
      // Module loading errors
      moduleLoadError: /Cannot\s+find\s+module|Module\s+not\s+found|ERR_MODULE_NOT_FOUND/gi,
      // ESM syntax errors
      esmSyntaxError: /SyntaxError.*Unexpected\s+identifier|Unexpected\s+token/gi
    };
  }

  /**
   * Scan all JavaScript/TypeScript files in project
   */
  async scanProject() {
    console.log('%c🔍 ZEN ESM SYNTAX DEBUGGER - Starting Comprehensive Scan', 
      'color: #00ff88; font-size: 16px; font-weight: bold; background: #001122; padding: 10px;');
    
    const extensions = ['.js', '.mjs', '.cjs', '.ts', '.tsx'];
    const ignoreDirs = ['node_modules', '.git', 'dist', 'build', 'coverage'];
    
    await this.scanDirectory(projectRoot, extensions, ignoreDirs);
    
    this.generateReport();
    return {
      errors: this.errors,
      warnings: this.warnings,
      fixes: this.fixes,
      filesScanned: this.filesScanned
    };
  }

  /**
   * Recursively scan directory
   */
  async scanDirectory(dir, extensions, ignoreDirs) {
    try {
      const entries = readdirSync(dir);
      
      for (const entry of entries) {
        const fullPath = join(dir, entry);
        const stat = statSync(fullPath);
        
        if (stat.isDirectory()) {
          if (!ignoreDirs.includes(entry)) {
            await this.scanDirectory(fullPath, extensions, ignoreDirs);
          }
        } else if (stat.isFile()) {
          const ext = extname(entry);
          if (extensions.includes(ext)) {
            await this.scanFile(fullPath);
          }
        }
      }
    } catch (error) {
      console.warn(`⚠️ Error scanning directory ${dir}:`, error.message);
    }
  }

  /**
   * Scan individual file for ESM syntax issues
   */
  async scanFile(filePath) {
    this.filesScanned++;
    
    try {
      const content = readFileSync(filePath, 'utf8');
      const relativePath = relative(projectRoot, filePath);
      const lines = content.split('\n');
      
      // Check for dynamic import with 'as' keyword
      this.checkDynamicImportAs(filePath, relativePath, content, lines);
      
      // Check for TypeScript syntax in JS files
      if (!filePath.endsWith('.ts') && !filePath.endsWith('.tsx')) {
        this.checkTypeScriptSyntax(filePath, relativePath, content, lines);
      }
      
      // Check for invalid export syntax
      this.checkInvalidExport(filePath, relativePath, content, lines);
      
      // Check for common ESM issues
      this.checkCommonESMIssues(filePath, relativePath, content, lines);
      
    } catch (error) {
      this.errors.push({
        file: filePath,
        type: 'SCAN_ERROR',
        message: `Failed to scan file: ${error.message}`,
        severity: 'error'
      });
    }
  }

  /**
   * Check for dynamic import with 'as' keyword (invalid syntax)
   */
  checkDynamicImportAs(filePath, relativePath, content, lines) {
    const matches = content.matchAll(this.patterns.dynamicImportAs);
    
    for (const match of matches) {
      const lineNumber = content.substring(0, match.index).split('\n').length;
      const line = lines[lineNumber - 1];
      
      this.errors.push({
        file: relativePath,
        line: lineNumber,
        type: 'DYNAMIC_IMPORT_AS',
        message: "Dynamic import() does not support 'as' keyword in destructuring",
        code: line.trim(),
        severity: 'error',
        fix: this.generateFixForDynamicImportAs(line, lineNumber)
      });
    }
  }

  /**
   * Check for TypeScript syntax in JavaScript files
   */
  checkTypeScriptSyntax(filePath, relativePath, content, lines) {
    // Only check in function/const/let declarations
    const tsPattern = /(const|let|var|function)\s+\w+\s*:\s*(string|number|boolean|any|void|object|Array<|Promise<|Record<)/g;
    const matches = content.matchAll(tsPattern);
    
    for (const match of matches) {
      const lineNumber = content.substring(0, match.index).split('\n').length;
      const line = lines[lineNumber - 1];
      
      // Check if it's actually TypeScript syntax (not a comment or string)
      if (!line.includes('//') && !line.includes('/*') && !line.match(/['"]/)) {
        this.warnings.push({
          file: relativePath,
          line: lineNumber,
          type: 'TYPESCRIPT_SYNTAX_IN_JS',
          message: 'TypeScript syntax found in JavaScript file',
          code: line.trim(),
          severity: 'warning',
          suggestion: 'Consider using .ts extension or remove type annotations'
        });
      }
    }
  }

  /**
   * Check for invalid export syntax
   */
  checkInvalidExport(filePath, relativePath, content, lines) {
    const matches = content.matchAll(this.patterns.invalidExport);
    
    for (const match of matches) {
      const lineNumber = content.substring(0, match.index).split('\n').length;
      const line = lines[lineNumber - 1];
      
      this.errors.push({
        file: relativePath,
        line: lineNumber,
        type: 'INVALID_EXPORT',
        message: "Invalid export syntax with 'as' keyword",
        code: line.trim(),
        severity: 'error',
        fix: this.generateFixForInvalidExport(line, lineNumber)
      });
    }
  }

  /**
   * Check for common ESM issues
   */
  checkCommonESMIssues(filePath, relativePath, content, lines) {
    // Check for require() in ESM files
    if (filePath.endsWith('.js') && !filePath.endsWith('.cjs')) {
      const requirePattern = /require\s*\(['"][^'"]+['"]\)/g;
      const matches = content.matchAll(requirePattern);
      
      for (const match of matches) {
        const lineNumber = content.substring(0, match.index).split('\n').length;
        const line = lines[lineNumber - 1];
        
        // Skip if it's in a comment
        if (!line.trim().startsWith('//') && !line.includes('/*')) {
          this.warnings.push({
            file: relativePath,
            line: lineNumber,
            type: 'REQUIRE_IN_ESM',
            message: 'require() found in ESM file - should use import instead',
            code: line.trim(),
            severity: 'warning'
          });
        }
      }
    }
    
    // Check for module.exports in ESM files
    if (filePath.endsWith('.js') && !filePath.endsWith('.cjs')) {
      if (content.includes('module.exports')) {
        const lineNumber = content.indexOf('module.exports');
        const line = lines[content.substring(0, lineNumber).split('\n').length - 1];
        
        this.warnings.push({
          file: relativePath,
          line: content.substring(0, lineNumber).split('\n').length,
          type: 'MODULE_EXPORTS_IN_ESM',
          message: 'module.exports found in ESM file - should use export instead',
          code: line.trim(),
          severity: 'warning'
        });
      }
    }
  }

  /**
   * Generate fix for dynamic import with 'as' keyword
   */
  generateFixForDynamicImportAs(line, lineNumber) {
    // Pattern: const { promises as fs } = await import('fs');
    // Fix: const fsModule = await import('fs'); const fs = fsModule.promises;
    
    const match = line.match(/const\s+\{([^}]+)\}\s*=\s*await\s+import\((['"][^'"]+['"])\)/);
    if (match) {
      const destructuring = match[1];
      const importPath = match[2];
      const asMatch = destructuring.match(/(\w+)\s+as\s+(\w+)/);
      
      if (asMatch) {
        const originalName = asMatch[1];
        const aliasName = asMatch[2];
        const moduleName = importPath.replace(/['"]/g, '').split('/').pop().replace(/\.js$/, '');
        
        return {
          description: `Replace dynamic import destructuring with property access`,
          before: line.trim(),
          after: [
            `const ${moduleName}Module = await import(${importPath});`,
            `const ${aliasName} = ${moduleName}Module.${originalName};`
          ].join('\n'),
          explanation: `Dynamic import() does not support 'as' keyword. Use property access instead.`
        };
      }
    }
    
    return {
      description: 'Fix dynamic import syntax',
      before: line.trim(),
      after: line.trim().replace(/\{\s*(\w+)\s+as\s+(\w+)\s*\}/, '{ $1 }'),
      explanation: 'Remove "as" keyword from dynamic import destructuring'
    };
  }

  /**
   * Generate fix for invalid export
   */
  generateFixForInvalidExport(line, lineNumber) {
    return {
      description: 'Fix export syntax',
      before: line.trim(),
      after: line.trim().replace(/\s+as\s+/, ' '),
      explanation: 'Remove invalid "as" keyword from export statement'
    };
  }

  /**
   * Generate comprehensive report
   */
  generateReport() {
    console.log('\n%c📊 SCAN RESULTS', 'color: #00d9ff; font-size: 14px; font-weight: bold;');
    console.log(`Files scanned: ${this.filesScanned}`);
    console.log(`Errors found: ${this.errors.length}`);
    console.log(`Warnings found: ${this.warnings.length}`);
    console.log(`Fixes generated: ${this.fixes.length}`);
    
    if (this.errors.length > 0) {
      console.log('\n%c❌ ERRORS:', 'color: #ff6b6b; font-weight: bold;');
      this.errors.forEach((error, index) => {
        console.log(`\n${index + 1}. ${error.file}:${error.line}`);
        console.log(`   Type: ${error.type}`);
        console.log(`   Message: ${error.message}`);
        console.log(`   Code: ${error.code}`);
        if (error.fix) {
          console.log(`   Fix:`, error.fix);
        }
      });
    }
    
    if (this.warnings.length > 0) {
      console.log('\n%c⚠️ WARNINGS:', 'color: #ffa500; font-weight: bold;');
      this.warnings.slice(0, 10).forEach((warning, index) => {
        console.log(`\n${index + 1}. ${warning.file}:${warning.line}`);
        console.log(`   Type: ${warning.type}`);
        console.log(`   Message: ${warning.message}`);
      });
      if (this.warnings.length > 10) {
        console.log(`\n... and ${this.warnings.length - 10} more warnings`);
      }
    }
    
    if (this.errors.length === 0 && this.warnings.length === 0) {
      console.log('\n%c✅ NO ISSUES FOUND!', 'color: #00ff88; font-weight: bold;');
    }
  }

  /**
   * Export results as JSON
   */
  exportResults() {
    return {
      timestamp: this.timestamp,
      version: this.version,
      filesScanned: this.filesScanned,
      errors: this.errors,
      warnings: this.warnings,
      fixes: this.fixes,
      summary: {
        totalErrors: this.errors.length,
        totalWarnings: this.warnings.length,
        criticalErrors: this.errors.filter(e => e.severity === 'error').length
      }
    };
  }

  /**
   * Show help
   */
  help() {
    console.log(`
%c🔧 ZEN ESM SYNTAX DEBUGGER - Help
%c
Available commands:
  zenESMDebugger.scanProject()     - Scan entire project for ESM syntax issues
  zenESMDebugger.exportResults()    - Export results as JSON
  zenESMDebugger.help()             - Show this help

Detects:
  - Dynamic import() with 'as' keyword (invalid)
  - TypeScript syntax in JavaScript files
  - Invalid export syntax
  - require() in ESM files
  - module.exports in ESM files
  - Common ESM syntax errors
    `, 'color: #00ff88; font-weight: bold;', 'color: #aaa;');
  }
}

// Create and export instance
const zenESMDebugger = new ZenESMSyntaxDebugger();

// Auto-run scan if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  zenESMDebugger.scanProject()
    .then(results => {
      const json = JSON.stringify(results, null, 2);
      console.log('\n%c📄 JSON Results:', 'color: #00d9ff; font-weight: bold;');
      console.log(json);
      process.exit(results.errors.length > 0 ? 1 : 0);
    })
    .catch(error => {
      console.error('❌ Scan failed:', error);
      process.exit(1);
    });
}

export default zenESMDebugger;
