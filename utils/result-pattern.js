/**
 * Result Pattern
 * Functional error handling with Result/Either monad pattern
 */

/**
 * Result class - Success or Error value
 */
export class Result {
  constructor(success, value, error) {
    this.success = success;
    this.value = value;
    this.error = error;
  }

  static success(value) {
    return new Result(true, value, null);
  }

  static error(error) {
    return new Result(false, null, error);
  }

  isSuccess() {
    return this.success;
  }

  isError() {
    return !this.success;
  }

  getValue() {
    if (this.isError()) {
      throw new Error('Cannot get value from error result');
    }
    return this.value;
  }

  getError() {
    if (this.isSuccess()) {
      throw new Error('Cannot get error from success result');
    }
    return this.error;
  }

  map(fn) {
    if (this.isSuccess()) {
      try {
        return Result.success(fn(this.value));
      } catch (error) {
        return Result.error(error);
      }
    }
    return this;
  }

  flatMap(fn) {
    if (this.isSuccess()) {
      try {
        return fn(this.value);
      } catch (error) {
        return Result.error(error);
      }
    }
    return this;
  }

  mapError(fn) {
    if (this.isError()) {
      try {
        return Result.error(fn(this.error));
      } catch (error) {
        return Result.error(error);
      }
    }
    return this;
  }

  fold(onError, onSuccess) {
    if (this.isSuccess()) {
      return onSuccess(this.value);
    }
    return onError(this.error);
  }

  getOrElse(defaultValue) {
    if (this.isSuccess()) {
      return this.value;
    }
    return defaultValue;
  }

  getOrThrow() {
    if (this.isError()) {
      throw this.error;
    }
    return this.value;
  }
}

/**
 * Either class - Left (error) or Right (success)
 */
export class Either {
  constructor(isRight, value) {
    this.isRight = isRight;
    this.isLeft = !isRight;
    this.value = value;
  }

  static left(value) {
    return new Either(false, value);
  }

  static right(value) {
    return new Either(true, value);
  }

  map(fn) {
    if (this.isRight) {
      try {
        return Either.right(fn(this.value));
      } catch (error) {
        return Either.left(error);
      }
    }
    return this;
  }

  flatMap(fn) {
    if (this.isRight) {
      try {
        return fn(this.value);
      } catch (error) {
        return Either.left(error);
      }
    }
    return this;
  }

  fold(onLeft, onRight) {
    if (this.isRight) {
      return onRight(this.value);
    }
    return onLeft(this.value);
  }
}

/**
 * Option class - Some value or None
 */
export class Option {
  constructor(hasValue, value) {
    this.hasValue = hasValue;
    this.value = value;
  }

  static some(value) {
    return new Option(true, value);
  }

  static none() {
    return new Option(false, null);
  }

  static from(value) {
    if (value === null || value === undefined) {
      return Option.none();
    }
    return Option.some(value);
  }

  map(fn) {
    if (this.hasValue) {
      try {
        return Option.some(fn(this.value));
      } catch (error) {
        return Option.none();
      }
    }
    return this;
  }

  flatMap(fn) {
    if (this.hasValue) {
      try {
        return fn(this.value);
      } catch (error) {
        return Option.none();
      }
    }
    return this;
  }

  getOrElse(defaultValue) {
    if (this.hasValue) {
      return this.value;
    }
    return defaultValue;
  }

  getOrThrow() {
    if (!this.hasValue) {
      throw new Error('Cannot get value from None');
    }
    return this.value;
  }

  fold(onNone, onSome) {
    if (this.hasValue) {
      return onSome(this.value);
    }
    return onNone();
  }
}

/**
 * AsyncResult - Async Result operations
 */
export class AsyncResult {
  static async fromPromise(promise) {
    try {
      const value = await promise;
      return Result.success(value);
    } catch (error) {
      return Result.error(error);
    }
  }

  static async map(result, fn) {
    if (result.isSuccess()) {
      try {
        const value = await fn(result.getValue());
        return Result.success(value);
      } catch (error) {
        return Result.error(error);
      }
    }
    return result;
  }

  static async flatMap(result, fn) {
    if (result.isSuccess()) {
      try {
        return await fn(result.getValue());
      } catch (error) {
        return Result.error(error);
      }
    }
    return result;
  }
}

/**
 * Result Helpers
 */
export class ResultHelpers {
  static all(results) {
    const errors = [];
    const values = [];

    for (const result of results) {
      if (result.isSuccess()) {
        values.push(result.getValue());
      } else {
        errors.push(result.getError());
      }
    }

    if (errors.length > 0) {
      return Result.error(errors);
    }

    return Result.success(values);
  }

  static any(results) {
    for (const result of results) {
      if (result.isSuccess()) {
        return result;
      }
    }
    return Result.error('All results failed');
  }

  static sequence(results) {
    return ResultHelpers.all(results);
  }

  static traverse(array, fn) {
    const results = array.map(fn);
    return ResultHelpers.all(results);
  }
}

export default {
  Result,
  Either,
  Option,
  AsyncResult,
  ResultHelpers
};

