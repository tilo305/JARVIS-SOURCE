import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Environment Variable Validator
 * Validates that all required environment variables are loaded correctly
 */

// Load .env file
const envPath = path.join(__dirname, '..', '.env');
const envResult = dotenv.config({ path: envPath, override: true });

/**
 * Required environment variables by service
 */
const REQUIRED_VARS = {
  core: ['NODE_ENV'],
  cartesia: ['CARTESIA_API_KEY', 'CARTESIA_VOICE_ID', 'CARTESIA_VERSION'],
  ollama: ['OLLAMA_BASE_URL', 'OLLAMA_MODEL'],
  supabase: ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY'],
  googleHome: ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'GOOGLE_SDM_PROJECT_ID']
};

/**
 * Optional environment variables (for service enablement)
 */
const OPTIONAL_VARS = {
  cartesia: ['CARTESIA_VOICE_SPEED', 'CARTESIA_VOICE_EMOTION', 'CARTESIA_VOICE_VOLUME', 'CARTESIA_MAX_SILENCE_SECS', 'CARTESIA_MODEL'],
  ollama: ['OLLAMA_EMBEDDING_MODEL', 'OLLAMA_EMBEDDING_DIMENSION', 'OLLAMA_TIMEOUT'],
  supabase: ['SUPABASE_KEY', 'ENABLE_RAG'],
  googleHome: ['GOOGLE_HOME_ENABLED', 'GOOGLE_REDIRECT_URI', 'GOOGLE_AGENT_USER_ID', 'GOOGLE_REFRESH_TOKEN'],
  yahooFantasy: ['YAHOO_CLIENT_ID', 'YAHOO_CLIENT_SECRET', 'YAHOO_REDIRECT_URI'],
  external: ['WEATHER_API_KEY', 'TAVILY_API_KEY', 'PERPLEXITY_API_KEY', 'N8N_API_KEY', 'RELEVANCE_AI_AUTH_TOKEN', 'HUGGINGFACE_TOKEN']
};

/**
 * Validate environment variables
 * @returns {Object} Validation result
 */
export function validateEnvironment() {
  const result = {
    success: true,
    errors: [],
    warnings: [],
    services: {},
    loaded: !!envResult.parsed,
    envPath: envPath,
    envFileExists: fs.existsSync(envPath)
  };

  // Check if .env file exists
  if (!result.envFileExists) {
    result.errors.push(`.env file not found at: ${envPath}`);
    result.success = false;
    return result;
  }

  // Check if .env file was loaded
  if (envResult.error) {
    result.errors.push(`Failed to load .env file: ${envResult.error.message}`);
    result.success = false;
    return result;
  }

  // Validate required variables
  for (const [service, vars] of Object.entries(REQUIRED_VARS)) {
    const serviceResult = {
      configured: true,
      missing: [],
      present: []
    };

    for (const varName of vars) {
      if (!process.env[varName] || process.env[varName] === '<client_id>' || process.env[varName] === '<client_secret>') {
        serviceResult.configured = false;
        serviceResult.missing.push(varName);
      } else {
        serviceResult.present.push(varName);
      }
    }

    result.services[service] = serviceResult;

    if (!serviceResult.configured) {
      result.warnings.push(`${service}: Missing required variables: ${serviceResult.missing.join(', ')}`);
    }
  }

  // Check optional variables for service enablement
  for (const [service, vars] of Object.entries(OPTIONAL_VARS)) {
    if (!result.services[service]) {
      result.services[service] = { configured: false, missing: [], present: [] };
    }

    const optionalPresent = vars.filter(v => process.env[v] && 
      process.env[v] !== '<client_id>' && 
      process.env[v] !== '<client_secret>' &&
      !process.env[v].endsWith('...'));

    if (optionalPresent.length > 0) {
      result.services[service].present.push(...optionalPresent);
    }
  }

  // Check for placeholder values
  const placeholders = [];
  for (const [key, value] of Object.entries(process.env)) {
    if (value === '<client_id>' || value === '<client_secret>' || 
        (typeof value === 'string' && value.endsWith('...'))) {
      placeholders.push(key);
    }
  }

  if (placeholders.length > 0) {
    result.warnings.push(`Placeholder values detected (needs replacement): ${placeholders.join(', ')}`);
  }

  // Overall success if no errors
  if (result.errors.length > 0) {
    result.success = false;
  }

  return result;
}

/**
 * Get environment variable status
 * @param {string} varName - Environment variable name
 * @returns {Object} Status information
 */
export function getEnvVarStatus(varName) {
  const value = process.env[varName];
  return {
    name: varName,
    exists: !!value,
    isPlaceholder: value === '<client_id>' || value === '<client_secret>' || 
                   (typeof value === 'string' && value.endsWith('...')),
    hasValue: !!value && value !== '<client_id>' && value !== '<client_secret>' && 
              !(typeof value === 'string' && value.endsWith('...')),
    length: value ? value.length : 0,
    preview: value ? (value.length > 20 ? value.substring(0, 20) + '...' : value) : null
  };
}

/**
 * Print validation report
 */
export function printValidationReport() {
  const validation = validateEnvironment();
  
  console.log('\n📋 Environment Variable Validation Report');
  console.log('==========================================\n');
  
  console.log(`📁 .env File: ${validation.envPath}`);
  console.log(`   Exists: ${validation.envFileExists ? '✅' : '❌'}`);
  console.log(`   Loaded: ${validation.loaded ? '✅' : '❌'}\n`);
  
  if (validation.errors.length > 0) {
    console.log('❌ Errors:');
    validation.errors.forEach(error => console.log(`   - ${error}`));
    console.log('');
  }
  
  if (validation.warnings.length > 0) {
    console.log('⚠️  Warnings:');
    validation.warnings.forEach(warning => console.log(`   - ${warning}`));
    console.log('');
  }
  
  console.log('🔧 Service Configuration:');
  for (const [service, status] of Object.entries(validation.services)) {
    const icon = status.configured ? '✅' : '⚠️';
    console.log(`   ${icon} ${service}:`);
    if (status.present.length > 0) {
      console.log(`      Configured: ${status.present.join(', ')}`);
    }
    if (status.missing.length > 0) {
      console.log(`      Missing: ${status.missing.join(', ')}`);
    }
  }
  
  console.log(`\n${validation.success ? '✅' : '❌'} Overall Status: ${validation.success ? 'PASS' : 'FAIL'}\n`);
  
  return validation;
}

// If run directly, print report
if (import.meta.url === `file://${process.argv[1]}`) {
  printValidationReport();
}

