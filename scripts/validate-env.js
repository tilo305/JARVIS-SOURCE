#!/usr/bin/env node

/**
 * Environment Variable Validation Script
 * Run this script to validate that all environment variables are loaded correctly
 * 
 * Usage: node scripts/validate-env.js
 */

import { printValidationReport } from '../utils/env-validator.js';

// Print validation report
const result = printValidationReport();

// Exit with appropriate code
process.exit(result.success ? 0 : 1);

