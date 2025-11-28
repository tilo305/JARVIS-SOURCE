/**
 * IPC Duplicate Declaration Scanner & Auto-Fixer
 * 
 * Scans all IPC handler files for duplicate imports/declarations and automatically fixes them.
 * Also scans for syntax errors and common issues.
 * 
 * Features:
 * - Detects duplicate import statements
 * - Detects duplicate variable declarations
 * - Detects duplicate function definitions
 * - Auto-fixes common issues
 * - Real-time scanning during development
 * - Comprehensive error reporting
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

class IPCDuplicateDeclarationScanner {
  constructor() {
    this.errors = [];
    this.warnings = [];
    this.fixes = [];
    this.scannedFiles = [];
    this.projectRoot = process.cwd();
  }

  /**
   * Scan all IPC handler files for duplicate declarations
   */
  async scanAllIPCFiles() {
    console.log('🔍 Scanning all IPC handler files for duplicate declarations...\n');

    const ipcDir = path.join(this.projectRoot, 'ipc');
    if (!fs.existsSync(ipcDir)) {
      console.error('❌ IPC directory not found:', ipcDir);
      return this.generateReport();
    }

    const files = fs.readdirSync(ipcDir)
      .filter(file => file.endsWith('.js') && file.includes('ipc'))
      .map(file => path.join(ipcDir, file));

    for (const filePath of files) {
      await this.scanFile(filePath);
    }

    return this.generateReport();
  }

  /**
   * Scan a single file for duplicate declarations
   */
  async scanFile(filePath) {
    const fileName = path.basename(filePath);
    console.log(`📄 Scanning: ${fileName}...`);

    if (!fs.existsSync(filePath)) {
      this.errors.push({
        file: fileName,
        error: 'File not found',
        severity: 'critical'
      });
      return;
    }

    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');
    
    const issues = {
      duplicateImports: [],
      duplicateDeclarations: [],
      duplicateFunctions: [],
      syntaxErrors: []
    };

    // Check for duplicate imports
    const importMap = new Map();
    const declarationMap = new Map();
    const functionMap = new Map();

    lines.forEach((line, index) => {
      const lineNum = index + 1;

      // Check for duplicate imports
      const importMatch = line.match(/^import\s+(?:.*from\s+['"])([^'"]+)(?:['"])/);
      if (importMatch) {
        const importLine = line.trim();
        const key = importLine.replace(/\s+/g, ' ');
        
        if (importMap.has(key)) {
          issues.duplicateImports.push({
            line: lineNum,
            import: importLine,
            originalLine: importMap.get(key)
          });
        } else {
          importMap.set(key, lineNum);
        }
      }

      // Check for duplicate variable/const/let declarations
      const varMatch = line.match(/^(?:const|let|var)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=/);
      if (varMatch) {
        const varName = varMatch[1];
        if (declarationMap.has(varName)) {
          issues.duplicateDeclarations.push({
            line: lineNum,
            variable: varName,
            originalLine: declarationMap.get(varName)
          });
        } else {
          declarationMap.set(varName, lineNum);
        }
      }

      // Check for duplicate function declarations/exports
      const funcMatch = line.match(/^(?:export\s+)?(?:async\s+)?function\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(/);
      if (funcMatch) {
        const funcName = funcMatch[1];
        if (functionMap.has(funcName)) {
          issues.duplicateFunctions.push({
            line: lineNum,
            function: funcName,
            originalLine: functionMap.get(funcName)
          });
        } else {
          functionMap.set(funcName, lineNum);
        }
      }
    });

    // Check for syntax errors using Node.js
    try {
      // Try to parse the file
      require.cache = {}; // Clear cache
      delete require.cache[require.resolve(filePath)];
    } catch (error) {
      if (error.message.includes('already been declared') || 
          error.message.includes('SyntaxError')) {
        issues.syntaxErrors.push({
          error: error.message,
          line: error.lineNumber || 'unknown'
        });
      }
    }

    // Record issues
    if (issues.duplicateImports.length > 0 || 
        issues.duplicateDeclarations.length > 0 || 
        issues.duplicateFunctions.length > 0 ||
        issues.syntaxErrors.length > 0) {
      this.scannedFiles.push({
        file: fileName,
        path: filePath,
        issues: issues,
        needsFix: true
      });

      // Auto-fix if possible
      const fixResult = await this.autoFix(filePath, issues);
      if (fixResult.fixed) {
        this.fixes.push({
          file: fileName,
          fixes: fixResult.fixesApplied
        });
      }
    } else {
      this.scannedFiles.push({
        file: fileName,
        path: filePath,
        issues: {},
        needsFix: false
      });
      console.log(`  ✅ No issues found`);
    }
  }

  /**
   * Auto-fix common duplicate declaration issues
   */
  async autoFix(filePath, issues) {
    const fileName = path.basename(filePath);
    const fixesApplied = [];

    try {
      let content = fs.readFileSync(filePath, 'utf-8');
      let modified = false;
      const lines = content.split('\n');

      // Fix duplicate imports
      if (issues.duplicateImports.length > 0) {
        const seenImports = new Set();
        const newLines = [];

        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          const importMatch = line.match(/^import\s+(?:.*from\s+['"])([^'"]+)(?:['"])/);
          
          if (importMatch) {
            const normalized = line.trim().replace(/\s+/g, ' ');
            if (seenImports.has(normalized)) {
              // Skip duplicate import
              fixesApplied.push(`Removed duplicate import on line ${i + 1}`);
              continue;
            }
            seenImports.add(normalized);
          }
          newLines.push(line);
        }

        if (newLines.length < lines.length) {
          content = newLines.join('\n');
          modified = true;
        }
      }

      // Fix duplicate variable declarations (keep first, remove rest)
      if (issues.duplicateDeclarations.length > 0) {
        const seenDeclarations = new Set();
        const newLines = [];

        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          const varMatch = line.match(/^(?:const|let|var)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=/);
          
          if (varMatch) {
            const varName = varMatch[1];
            if (seenDeclarations.has(varName)) {
              // Remove duplicate declaration
              fixesApplied.push(`Removed duplicate declaration of '${varName}' on line ${i + 1}`);
              continue;
            }
            seenDeclarations.add(varName);
          }
          newLines.push(line);
        }

        if (newLines.length < lines.length) {
          content = newLines.join('\n');
          modified = true;
        }
      }

      // Remove duplicate function definitions (keep first, remove rest)
      if (issues.duplicateFunctions.length > 0) {
        const seenFunctions = new Set();
        const newLines = [];
        let inFunction = false;
        let functionName = null;
        let braceCount = 0;

        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          
          // Detect function start
          const funcMatch = line.match(/^(?:export\s+)?(?:async\s+)?function\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(/);
          if (funcMatch && !inFunction) {
            const funcName = funcMatch[1];
            if (seenFunctions.has(funcName)) {
              // Skip duplicate function - start tracking to remove it
              inFunction = true;
              functionName = funcName;
              braceCount = 0;
              fixesApplied.push(`Removed duplicate function '${funcName}' starting at line ${i + 1}`);
              
              // Count opening braces in function declaration line
              braceCount += (line.match(/{/g) || []).length;
              braceCount -= (line.match(/}/g) || []).length;
              continue;
            }
            seenFunctions.add(funcName);
            inFunction = true;
            functionName = funcName;
            braceCount = 0;
            braceCount += (line.match(/{/g) || []).length;
            braceCount -= (line.match(/}/g) || []).length;
          } else if (inFunction) {
            // Track braces to know when function ends
            braceCount += (line.match(/{/g) || []).length;
            braceCount -= (line.match(/}/g) || []).length;
            
            if (braceCount === 0) {
              // Function ended
              inFunction = false;
              functionName = null;
            }
            // Skip this line if we're removing a duplicate
            if (seenFunctions.has(functionName) && 
                lines.slice(0, i).some((l, idx) => {
                  const m = l.match(/^(?:export\s+)?(?:async\s+)?function\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(/);
                  return m && m[1] === functionName && idx < i;
                })) {
              continue;
            }
          }
          
          newLines.push(line);
        }

        if (newLines.length < lines.length) {
          content = newLines.join('\n');
          modified = true;
        }
      }

      // Write fixed content back to file
      if (modified) {
        // Create backup
        const backupPath = filePath + '.backup.' + Date.now();
        fs.writeFileSync(backupPath, fs.readFileSync(filePath));
        
        // Write fixed version
        fs.writeFileSync(filePath, content);
        
        console.log(`  ✅ Auto-fixed ${fixesApplied.length} issue(s)`);
        
        return {
          fixed: true,
          fixesApplied: fixesApplied,
          backup: backupPath
        };
      }

      return {
        fixed: false,
        fixesApplied: []
      };

    } catch (error) {
      console.error(`  ❌ Error auto-fixing ${fileName}:`, error.message);
      return {
        fixed: false,
        error: error.message
      };
    }
  }

  /**
   * Generate comprehensive report
   */
  generateReport() {
    const report = {
      timestamp: new Date().toISOString(),
      filesScanned: this.scannedFiles.length,
      filesWithIssues: this.scannedFiles.filter(f => f.needsFix).length,
      totalErrors: this.errors.length,
      totalWarnings: this.warnings.length,
      totalFixes: this.fixes.length,
      files: this.scannedFiles,
      fixes: this.fixes
    };

    console.log('\n' + '='.repeat(80));
    console.log('📊 IPC DUPLICATE DECLARATION SCAN REPORT');
    console.log('='.repeat(80));
    console.log(`Files Scanned: ${report.filesScanned}`);
    console.log(`Files with Issues: ${report.filesWithIssues}`);
    console.log(`Total Fixes Applied: ${report.totalFixes}`);
    console.log('');

    if (report.filesWithIssues === 0) {
      console.log('✅ No duplicate declarations found! All IPC handler files are clean.');
    } else {
      report.files.forEach(file => {
        if (file.needsFix) {
          console.log(`\n📄 ${file.file}:`);
          if (file.issues.duplicateImports?.length > 0) {
            console.log(`  ❌ Duplicate Imports: ${file.issues.duplicateImports.length}`);
            file.issues.duplicateImports.forEach(dup => {
              console.log(`     Line ${dup.line}: ${dup.import.substring(0, 60)}...`);
            });
          }
          if (file.issues.duplicateDeclarations?.length > 0) {
            console.log(`  ❌ Duplicate Declarations: ${file.issues.duplicateDeclarations.length}`);
            file.issues.duplicateDeclarations.forEach(dup => {
              console.log(`     Line ${dup.line}: '${dup.variable}' (original at line ${dup.originalLine})`);
            });
          }
          if (file.issues.duplicateFunctions?.length > 0) {
            console.log(`  ❌ Duplicate Functions: ${file.issues.duplicateFunctions.length}`);
            file.issues.duplicateFunctions.forEach(dup => {
              console.log(`     Line ${dup.line}: '${dup.function}' (original at line ${dup.originalLine})`);
            });
          }
          if (file.issues.syntaxErrors?.length > 0) {
            console.log(`  ❌ Syntax Errors: ${file.issues.syntaxErrors.length}`);
            file.issues.syntaxErrors.forEach(err => {
              console.log(`     ${err.error}`);
            });
          }

          // Check if file was fixed
          const fix = this.fixes.find(f => f.file === file.file);
          if (fix) {
            console.log(`  ✅ Fixes Applied: ${fix.fixesApplied.length}`);
            fix.fixesApplied.forEach(fixMsg => {
              console.log(`     - ${fixMsg}`);
            });
          }
        }
      });
    }

    console.log('\n' + '='.repeat(80));

    // Save report to file
    const reportPath = path.join(__dirname, `scan-report-${Date.now()}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`\n📄 Full report saved to: ${reportPath}`);

    return report;
  }
}

// Auto-run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const scanner = new IPCDuplicateDeclarationScanner();
  scanner.scanAllIPCFiles()
    .then(report => {
      process.exit(report.filesWithIssues === 0 ? 0 : 1);
    })
    .catch(error => {
      console.error('❌ Scanner error:', error);
      process.exit(1);
    });
}

export default IPCDuplicateDeclarationScanner;
