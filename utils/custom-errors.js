/**
 * Custom error classes for better error handling
 */

export class AppError extends Error {
  constructor(message, statusCode = 500, context = {}) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.context = context;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      statusCode: this.statusCode,
      context: this.context
    };
  }

  toSafeJSON() {
    return {
      name: this.name,
      message: this.message,
      statusCode: this.statusCode
    };
  }
}

export class ValidationError extends AppError {
  constructor(message, context = {}) {
    super(message, 400, context);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found', context = {}) {
    super(message, 404, context);
  }
}

export class NetworkError extends AppError {
  constructor(message = 'Network error', context = {}) {
    super(message, 503, context);
  }
}

export class TimeoutError extends AppError {
  constructor(message = 'Operation timed out', context = {}) {
    super(message, 408, context);
  }
}

export class ServiceError extends AppError {
  constructor(message = 'Service error', context = {}) {
    super(message, 500, context);
  }
}

export class AudioError extends AppError {
  constructor(message = 'Audio processing error', context = {}) {
    super(message, 500, context);
  }
}

export class WebSocketError extends AppError {
  constructor(message = 'WebSocket error', context = {}) {
    super(message, 502, context);
  }
}

export class ConfigurationError extends AppError {
  constructor(message = 'Configuration error', context = {}) {
    super(message, 500, context);
  }
}

export class PermissionError extends AppError {
  constructor(message = 'Permission denied', context = {}) {
    super(message, 403, context);
  }
}

export class RateLimitError extends AppError {
  constructor(message = 'Rate limit exceeded', context = {}) {
    super(message, 429, context);
  }
}

/**
 * Error handler utility
 */
export class ErrorHandler {
  static handle(error, context = {}) {
    if (error instanceof AppError) {
      return error;
    }

    // Convert to appropriate error type
    if (error.code === 'ENOENT') {
      return new NotFoundError(error.message, { ...context, originalError: error.code });
    }
    if (error.code === 'ETIMEDOUT' || error.code === 'ECONNABORTED') {
      return new TimeoutError(error.message, { ...context, originalError: error.code });
    }
    if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
      return new NetworkError(error.message, { ...context, originalError: error.code });
    }

    // Default to ServiceError
    return new ServiceError(error.message, { ...context, originalError: error });
  }
}

/**
 * Global error handler
 */
export class GlobalErrorHandler {
  static setup() {
    process.on('unhandledRejection', (reason) => {
      const error = ErrorHandler.handle(reason);
      console.error('Unhandled Rejection:', error.toJSON());
    });

    process.on('uncaughtException', (error) => {
      const handled = ErrorHandler.handle(error);
      console.error('Uncaught Exception:', handled.toJSON());
      // In production, might want to exit or restart
    });
  }
}
