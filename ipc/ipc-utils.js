/**
 * IPC communication utilities
 */

/**
 * Validate input
 */
export function validateInput(value, type, name) {
  if (value === null || value === undefined) {
    throw new Error(`Invalid ${name}: cannot be null or undefined`);
  }

  switch (type) {
    case 'string':
      if (typeof value !== 'string' || value.trim().length === 0) {
        throw new Error(`Invalid ${name}: must be a non-empty string`);
      }
      break;
    case 'number':
      if (typeof value !== 'number' || isNaN(value)) {
        throw new Error(`Invalid ${name}: must be a valid number`);
      }
      break;
    case 'object':
      if (typeof value !== 'object' || Array.isArray(value)) {
        throw new Error(`Invalid ${name}: must be an object`);
      }
      break;
    case 'array':
      if (!Array.isArray(value)) {
        throw new Error(`Invalid ${name}: must be an array`);
      }
      break;
    case 'boolean':
      if (typeof value !== 'boolean') {
        throw new Error(`Invalid ${name}: must be a boolean`);
      }
      break;
  }
}

/**
 * Validate multiple inputs
 */
export function validateInputs(inputs) {
  for (const input of inputs) {
    validateInput(input.value, input.type, input.name);
  }
}

/**
 * Create safe error response
 */
export function createSafeErrorResponse(error, userMessage = null) {
  const message = userMessage || error.message || 'An error occurred';
  
  return {
    success: false,
    error: message,
    code: error.code || 'UNKNOWN'
  };
}

/**
 * Wrap IPC handler with validation and error handling
 */
export function wrapIPCHandler(handler, validations = []) {
  return async (event, ...args) => {
    try {
      // Validate inputs
      if (validations.length > 0) {
        const inputs = validations.map((val, index) => ({
          value: args[index],
          type: val.type,
          name: val.name,
          optional: val.optional || false
        }));

        // Check required inputs
        for (let i = 0; i < inputs.length; i++) {
          const input = inputs[i];
          if (!input.optional && (input.value === null || input.value === undefined)) {
            throw new Error(`Missing required parameter: ${input.name}`);
          }
          if (input.value !== null && input.value !== undefined) {
            validateInput(input.value, input.type, input.name);
          }
        }
      }

      // Execute handler
      const result = await handler(event, ...args);
      
      return {
        success: true,
        ...result
      };
    } catch (error) {
      return createSafeErrorResponse(error);
    }
  };
}

/**
 * Throttle function calls
 */
export function throttle(func, delay) {
  let lastCall = 0;
  return function(...args) {
    const now = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      return func.apply(this, args);
    }
  };
}

/**
 * Debounce function calls
 */
export function debounce(func, delay) {
  let timeoutId;
  return function(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}

/**
 * Create batcher for batching operations
 */
export function createBatcher(processor, delay = 100, maxBatchSize = 10) {
  let batch = [];
  let timeoutId = null;

  const flush = () => {
    if (batch.length > 0) {
      processor([...batch]);
      batch = [];
    }
    timeoutId = null;
  };

  return {
    add: (item) => {
      batch.push(item);
      
      if (batch.length >= maxBatchSize) {
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
        flush();
      } else if (!timeoutId) {
        timeoutId = setTimeout(flush, delay);
      }
    },
    flush,
    destroy: () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      flush();
    }
  };
}

/**
 * Create rate limiter
 */
export function createRateLimiter(maxRequests, windowMs) {
  const requests = [];
  
  return () => {
    const now = Date.now();
    
    // Remove old requests
    while (requests.length > 0 && requests[0] < now - windowMs) {
      requests.shift();
    }
    
    if (requests.length >= maxRequests) {
      throw new Error('Rate limit exceeded');
    }
    
    requests.push(now);
    return true;
  };
}

/**
 * Sanitize file path
 */
export function sanitizeFilePath(filePath, baseDir) {
  const path = require('path');
  const resolved = path.resolve(baseDir, filePath);
  const base = path.resolve(baseDir);
  
  if (!resolved.startsWith(base)) {
    throw new Error('Path traversal detected');
  }
  
  return resolved;
}

/**
 * Check if value is serializable
 */
export function isSerializable(value) {
  try {
    JSON.stringify(value);
    return true;
  } catch {
    return false;
  }
}

/**
 * Extract serializable properties
 */
export function extractSerializable(obj, keys) {
  const result = {};
  for (const key of keys) {
    if (obj[key] !== undefined && isSerializable(obj[key])) {
      result[key] = obj[key];
    }
  }
  return result;
}

/**
 * Add timeout to async operation
 */
export function withTimeout(promise, timeoutMs, errorMessage = 'Operation timed out') {
  return Promise.race([
    promise,
    new Promise((_, reject) => 
      setTimeout(() => reject(new Error(errorMessage)), timeoutMs)
    )
  ]);
}

/**
 * Retry with exponential backoff
 */
export async function retryWithBackoff(operation, maxRetries = 3, initialDelay = 100) {
  let lastError;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      
      if (attempt < maxRetries) {
        const delay = initialDelay * Math.pow(2, attempt);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw lastError;
}

/**
 * Create a safe copy of an ArrayBuffer to prevent buffer corruption
 * CRITICAL: Prevents scratchy audio from ArrayBuffer transfer issues
 * See: sCraTcHy.md - Fix 2: Safe ArrayBuffer Transfer
 * 
 * @param {ArrayBuffer|TypedArray} buffer - Original buffer to copy
 * @returns {ArrayBuffer} - Independent copy of the buffer
 */
export function createSafeBufferCopy(buffer) {
  if (!buffer) {
    throw new Error('Buffer is required for safe copy');
  }

  // Handle ArrayBuffer directly
  if (buffer instanceof ArrayBuffer) {
    // Create independent copy to prevent neutering
    const copy = new ArrayBuffer(buffer.byteLength);
    new Uint8Array(copy).set(new Uint8Array(buffer));
    return copy;
  }

  // Handle TypedArrays (Int16Array, Float32Array, etc.)
  if (buffer instanceof Int16Array || buffer instanceof Float32Array || 
      buffer instanceof Uint8Array || buffer instanceof Int8Array) {
    // Create new typed array with independent buffer
    const TypedArrayConstructor = buffer.constructor;
    return new TypedArrayConstructor(buffer).buffer;
  }

  // Handle Node.js Buffer
  if (Buffer && Buffer.isBuffer(buffer)) {
    return Buffer.from(buffer);
  }

  throw new Error(`Unsupported buffer type: ${typeof buffer}`);
}

/**
 * Safely convert audio buffer to ArrayBuffer format for IPC transfer
 * Prevents scratchy audio from buffer corruption
 * 
 * @param {*} audioBuffer - Audio buffer in various formats
 * @param {Object} options - Conversion options
 * @returns {ArrayBuffer} - Safe ArrayBuffer for IPC transfer
 */
export function safeAudioBufferToArrayBuffer(audioBuffer, options = {}) {
  const { createCopy = true } = options;

  if (!audioBuffer) {
    throw new Error('Audio buffer is required');
  }

  // ArrayBuffer - create copy if requested
  if (audioBuffer instanceof ArrayBuffer) {
    return createCopy ? createSafeBufferCopy(audioBuffer) : audioBuffer;
  }

  // Int16Array - common for STT audio
  if (audioBuffer instanceof Int16Array) {
    const buffer = createCopy 
      ? new Int16Array(audioBuffer).buffer  // Independent copy
      : audioBuffer.buffer;  // Shared buffer (use with caution)
    return buffer;
  }

  // Float32Array - common for TTS audio
  if (audioBuffer instanceof Float32Array) {
    const buffer = createCopy
      ? new Float32Array(audioBuffer).buffer  // Independent copy
      : audioBuffer.buffer;  // Shared buffer (use with caution)
    return buffer;
  }

  // Array - convert to Int16Array (assumes int16 PCM data)
  if (Array.isArray(audioBuffer)) {
    const int16Array = new Int16Array(audioBuffer);
    return int16Array.buffer;
  }

  // Node.js Buffer
  if (Buffer && Buffer.isBuffer(audioBuffer)) {
    return createCopy ? Buffer.from(audioBuffer) : audioBuffer;
  }

  throw new Error(`Unsupported audio buffer type: ${typeof audioBuffer}`);
}

/**
 * Validate audio buffer integrity to detect corruption
 * Useful for debugging scratchy audio issues
 * 
 * @param {ArrayBuffer|TypedArray} buffer - Buffer to validate
 * @returns {Object} - Validation results
 */
export function validateAudioBuffer(buffer) {
  if (!buffer) {
    return { valid: false, error: 'Buffer is null or undefined' };
  }

  try {
    // Check if buffer is neutered (length is 0 but wasn't originally)
    if (buffer.byteLength === 0 && buffer.constructor !== ArrayBuffer) {
      return { valid: false, error: 'Buffer appears to be neutered' };
    }

    // For TypedArrays, check underlying buffer
    if (buffer.buffer && buffer.buffer.byteLength === 0) {
      return { valid: false, error: 'Underlying ArrayBuffer is neutered' };
    }

    return { 
      valid: true, 
      byteLength: buffer.byteLength || buffer.buffer?.byteLength,
      type: buffer.constructor.name 
    };
  } catch (error) {
    return { valid: false, error: error.message };
  }
}

/**
 * Calculate RMS (Root Mean Square) level for audio buffer
 * Useful for detecting over-amplification (cause of scratchy audio)
 * 
 * @param {Float32Array|Int16Array} samples - Audio samples
 * @returns {Object} - RMS analysis results
 */
export function calculateAudioRMS(samples) {
  if (!samples || samples.length === 0) {
    return { rms: 0, maxSample: 0, clippingCount: 0 };
  }

  let sumSquares = 0;
  let maxSample = 0;
  let clippingCount = 0;

  for (let i = 0; i < samples.length; i++) {
    const sample = Math.abs(samples[i]);
    sumSquares += sample * sample;
    
    if (sample > maxSample) {
      maxSample = sample;
    }

    // Detect clipping (samples near ±1.0 or ±32767)
    if (samples[i] instanceof Float32Array) {
      if (sample > 0.99) clippingCount++;
    } else if (samples[i] instanceof Int16Array) {
      if (sample > 32766) clippingCount++;
    }
  }

  const rms = Math.sqrt(sumSquares / samples.length);

  return {
    rms,
    maxSample,
    clippingCount,
    clippingPercentage: (clippingCount / samples.length) * 100,
    // Expected ranges (from sCraTcHy.md)
    isNormal: samples instanceof Float32Array 
      ? (rms >= 0.01 && rms <= 0.05 && maxSample < 0.99)
      : (rms >= 3000 && rms <= 10000 && maxSample < 32766)
  };
}

