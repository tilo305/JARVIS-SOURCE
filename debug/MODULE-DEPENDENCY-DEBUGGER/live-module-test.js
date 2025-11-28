/**
 * Live Module Resolution Test Suite
 * Tests module resolution for all critical dependencies
 * 
 * Run: node debug/MODULE-DEPENDENCY-DEBUGGER/live-module-test.js
 */

import { fileURLToPath } from 'url';
import path from 'path';
import { readFileSync, existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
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
 * Test result structure
 */
class TestResult {
  constructor(name) {
    this.name = name;
    this.passed = false;
    this.error = null;
    this.details = {};
  }
}

/**
 * Test suite
 */
class ModuleTestSuite {
  constructor() {
    this.results = [];
    this.packageJson = null;
  }

  loadPackageJson() {
    const packagePath = path.join(PROJECT_ROOT, 'package.json');
    if (!existsSync(packagePath)) {
      throw new Error('package.json not found');
    }
    this.packageJson = JSON.parse(readFileSync(packagePath, 'utf-8'));
  }

  async testModule(moduleName) {
    const result = new TestResult(moduleName);
    
    try {
      // Check if in package.json
      const allDeps = { 
        ...this.packageJson.dependencies, 
        ...this.packageJson.devDependencies 
      };
      result.details.inPackageJson = !!allDeps[moduleName];
      result.details.expectedVersion = allDeps[moduleName] || 'N/A';
      
      // Try to import
      const startTime = Date.now();
      const module = await import(moduleName);
      const loadTime = Date.now() - startTime;
      
      result.passed = true;
      result.details.loadTime = `${loadTime}ms`;
      result.details.hasDefault = !!module.default;
      result.details.exports = Object.keys(module).slice(0, 10); // First 10 exports
      
    } catch (error) {
      result.passed = false;
      result.error = {
        code: error.code,
        message: error.message,
        stack: error.stack?.split('\n').slice(0, 3).join('\n')
      };
      
      if (error.code === 'ERR_MODULE_NOT_FOUND') {
        result.details.suggestion = `Run: npm install ${moduleName}`;
      }
    }
    
    this.results.push(result);
    return result;
  }

  async runAllTests() {
    console.log('\n' + '='.repeat(80));
    console.log(colorize('🧪 LIVE MODULE RESOLUTION TEST SUITE', 'bright'));
    console.log('='.repeat(80) + '\n');
    
    this.loadPackageJson();
    
    // Get all dependencies
    const allDeps = { 
      ...this.packageJson.dependencies, 
      ...this.packageJson.devDependencies 
    };
    
    // Test critical modules first
    const criticalModules = [
      'electron-log',
      'electron',
      'ollama',
      '@supabase/supabase-js',
      '@picovoice/porcupine-node',
      '@nut-tree-fork/nut-js',
      'ws'
    ];
    
    // Add all other dependencies
    const otherModules = Object.keys(allDeps).filter(
      m => !criticalModules.includes(m)
    );
    
    const modulesToTest = [...criticalModules, ...otherModules];
    
    console.log(`Testing ${modulesToTest.length} modules...\n`);
    
    // Test each module
    for (const moduleName of modulesToTest) {
      process.stdout.write(`Testing ${colorize(moduleName, 'cyan')}... `);
      const result = await this.testModule(moduleName);
      
      if (result.passed) {
        console.log(colorize('✅ PASSED', 'green'));
      } else {
        console.log(colorize('❌ FAILED', 'red'));
        console.log(`   Error: ${result.error.message}`);
        if (result.details.suggestion) {
          console.log(`   ${colorize(result.details.suggestion, 'yellow')}`);
        }
      }
    }
    
    // Print summary
    this.printSummary();
  }

  printSummary() {
    console.log('\n' + '='.repeat(80));
    console.log(colorize('📊 TEST SUMMARY', 'bright'));
    console.log('='.repeat(80));
    
    const passed = this.results.filter(r => r.passed).length;
    const failed = this.results.filter(r => !r.passed).length;
    const total = this.results.length;
    
    console.log(`\nTotal Tests: ${total}`);
    console.log(`${colorize(`✅ Passed: ${passed}`, 'green')}`);
    console.log(`${colorize(`❌ Failed: ${failed}`, failed > 0 ? 'red' : 'green')}`);
    
    if (failed > 0) {
      console.log(`\n${colorize('❌ FAILED MODULES:', 'red')}`);
      this.results
        .filter(r => !r.passed)
        .forEach(r => {
          console.log(`  - ${r.name}`);
          console.log(`    Error: ${r.error.message}`);
          if (r.details.suggestion) {
            console.log(`    ${colorize(r.details.suggestion, 'yellow')}`);
          }
        });
    }
    
    // Detailed results
    console.log(`\n${colorize('📋 DETAILED RESULTS:', 'bright')}`);
    this.results.forEach(r => {
      const status = r.passed ? colorize('✅', 'green') : colorize('❌', 'red');
      console.log(`\n${status} ${r.name}`);
      if (r.passed) {
        console.log(`   Load Time: ${r.details.loadTime}`);
        console.log(`   Version: ${r.details.expectedVersion}`);
        if (r.details.exports.length > 0) {
          console.log(`   Exports: ${r.details.exports.slice(0, 5).join(', ')}...`);
        }
      } else {
        console.log(`   Error Code: ${r.error.code}`);
        console.log(`   Error: ${r.error.message}`);
      }
    });
    
    console.log('\n' + '='.repeat(80) + '\n');
  }

  generateReport() {
    const report = {
      timestamp: new Date().toISOString(),
      total: this.results.length,
      passed: this.results.filter(r => r.passed).length,
      failed: this.results.filter(r => !r.passed).length,
      results: this.results.map(r => ({
        name: r.name,
        passed: r.passed,
        error: r.error ? {
          code: r.error.code,
          message: r.error.message
        } : null,
        details: r.details
      }))
    };
    
    return report;
  }
}

// Run tests
(async () => {
  try {
    const suite = new ModuleTestSuite();
    await suite.runAllTests();
    
    const report = suite.generateReport();
    const reportPath = path.join(__dirname, 'module-test-report.json');
    const fs = await import('fs');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`\n📄 Report saved to: ${reportPath}\n`);
    
    process.exit(report.failed > 0 ? 1 : 0);
  } catch (error) {
    console.error(`\n${colorize('❌ Test suite failed:', 'red')} ${error.message}`);
    if (error.stack) {
      console.error(error.stack);
    }
    process.exit(1);
  }
})();

