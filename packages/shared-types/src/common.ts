/**
 * Common Shared Types
 * Basic types used across all packages
 */

export type JSONValue =
  | string
  | number
  | boolean
  | null
  | JSONObject
  | JSONArray;

export interface JSONObject {
  [key: string]: JSONValue;
}

export interface JSONArray extends Array<JSONValue> {}

// Deep partial
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

// Deep required
export type DeepRequired<T> = {
  [P in keyof T]-?: T[P] extends object ? DeepRequired<T[P]> : T[P];
};

// Pick by value type
export type PickByValue<T, V> = Pick<T, { [K in keyof T]: T[K] extends V ? K : never }[keyof T]>;
export type OmitByValue<T, V> = Omit<T, { [K in keyof T]: T[K] extends V ? K : never }[keyof T]>;

// Function types
export type AsyncFunction<TArgs extends unknown[], TReturn> = (...args: TArgs) => Promise<TReturn>;
export type SyncFunction<TArgs extends unknown[], TReturn> = (...args: TArgs) => TReturn;
export type AnyFunction<TArgs extends unknown[] = unknown[], TReturn = unknown> = (...args: TArgs) => TReturn;

// Event emitter
export interface EventEmitter<TEvents extends Record<string, unknown[]>> {
  on<K extends keyof TEvents>(event: K, listener: (...args: TEvents[K]) => void): this;
  off<K extends keyof TEvents>(event: K, listener: (...args: TEvents[K]) => void): this;
  emit<K extends keyof TEvents>(event: K, ...args: TEvents[K]): boolean;
  once<K extends keyof TEvents>(event: K, listener: (...args: TEvents[K]) => void): this;
  removeAllListeners<K extends keyof TEvents>(event?: K): this;
}

// Disposable pattern
export interface Disposable {
  dispose(): void | Promise<void>;
}

export interface AsyncDisposable {
  dispose(): Promise<void>;
}

export function using<T extends Disposable | AsyncDisposable, R>(
  resource: T,
  fn: (resource: T) => R | Promise<R>
): Promise<R> {
  try {
    const result = fn(resource);
    if (result instanceof Promise) {
      return result.finally(() => {
        if ('dispose' in resource) {
          const disposeResult = resource.dispose();
          if (disposeResult instanceof Promise) {
            return disposeResult;
          }
        }
      });
    }
    if ('dispose' in resource) {
      resource.dispose();
    }
    return Promise.resolve(result);
  } catch (e) {
    if ('dispose' in resource) {
      resource.dispose();
    }
    return Promise.reject(e);
  }
}

// Retry policy
export interface RetryPolicy {
  maxAttempts: number;
  baseDelayMs: number;
  maxDelayMs: number;
  backoffMultiplier: number;
  retryableErrors: string[]; // Error codes or messages
  shouldRetry?: (error: unknown, attempt: number) => boolean;
}

export const DEFAULT_RETRY_POLICY: RetryPolicy = {
  maxAttempts: 3,
  baseDelayMs: 1000,
  maxDelayMs: 30000,
  backoffMultiplier: 2,
  retryableErrors: ['ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', '503', '504', '429'],
};

export async function withRetry<T>(
  fn: () => Promise<T>,
  policy: Partial<RetryPolicy> = {}
): Promise<T> {
  const merged = { ...DEFAULT_RETRY_POLICY, ...policy };
  let lastError: unknown;

  for (let attempt = 1; attempt <= merged.maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (attempt === merged.maxAttempts) break;

      const shouldRetry = merged.shouldRetry?.(error, attempt) ??
        merged.retryableErrors.some(e =>
          error instanceof Error && error.message.includes(e)
        );

      if (!shouldRetry) throw error;

      const delay = Math.min(
        merged.baseDelayMs * Math.pow(merged.backoffMultiplier, attempt - 1),
        merged.maxDelayMs
      );
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}

// Circuit breaker
export enum CircuitState {
  CLOSED = 'closed',
  OPEN = 'open',
  HALF_OPEN = 'half_open',
}

export interface CircuitBreakerConfig {
  failureThreshold: number;
  successThreshold: number;
  timeoutMs: number;
  excludedErrors?: string[];
}

export class CircuitBreaker {
  private state = CircuitState.CLOSED;
  private failures = 0;
  private successes = 0;
  private lastFailureTime = 0;

  constructor(private config: CircuitBreakerConfig) {}

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === CircuitState.OPEN) {
      if (Date.now() - this.lastFailureTime >= this.config.timeoutMs) {
        this.state = CircuitState.HALF_OPEN;
      } else {
        throw new Error('Circuit breaker is OPEN');
      }
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure(error);
      throw error;
    }
  }

  private onSuccess(): void {
    this.failures = 0;
    if (this.state === CircuitState.HALF_OPEN) {
      this.successes++;
      if (this.successes >= this.config.successThreshold) {
        this.state = CircuitState.CLOSED;
        this.successes = 0;
      }
    }
  }

  private onFailure(error: unknown): void {
    this.successes = 0;
    this.failures++;
    this.lastFailureTime = Date.now();

    const excluded = this.config.excludedErrors?.some(e =>
      error instanceof Error && error.message.includes(e)
    );

    if (!excluded && this.failures >= this.config.failureThreshold) {
      this.state = CircuitState.OPEN;
    }
  }

  getState(): CircuitState {
    return this.state;
  }

  reset(): void {
    this.state = CircuitState.CLOSED;
    this.failures = 0;
    this.successes = 0;
  }
}

// Rate limiter
export interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
  keyPrefix?: string;
}

export interface RateLimitInfo {
  allowed: boolean;
  remaining: number;
  resetTime: number;
  total: number;
}

export class RateLimiter {
  private requests = new Map<string, number[]>();

  constructor(private config: RateLimitConfig) {}

  check(key: string): RateLimitInfo {
    const now = Date.now();
    const windowStart = now - this.config.windowMs;
    const prefixedKey = `${this.config.keyPrefix || 'rl'}:${key}`;

    let timestamps = this.requests.get(prefixedKey) || [];
    timestamps = timestamps.filter(ts => ts > windowStart);

    const allowed = timestamps.length < this.config.maxRequests;
    if (allowed) {
      timestamps.push(now);
    }

    this.requests.set(prefixedKey, timestamps);

    // Cleanup old entries periodically
    if (Math.random() < 0.01) {
      for (const [k, v] of this.requests.entries()) {
        const filtered = v.filter(ts => ts > windowStart);
        if (filtered.length === 0) {
          this.requests.delete(k);
        } else {
          this.requests.set(k, filtered);
        }
      }
    }

    return {
      allowed,
      remaining: Math.max(0, this.config.maxRequests - timestamps.length),
      resetTime: now + this.config.windowMs,
      total: this.config.maxRequests,
    };
  }

  reset(key: string): void {
    const prefixedKey = `${this.config.keyPrefix || 'rl'}:${key}`;
    this.requests.delete(prefixedKey);
  }
}

// Configuration schema
export interface ConfigSchema<T> {
  [K in keyof T]: {
    type: 'string' | 'number' | 'boolean' | 'object' | 'array';
    required?: boolean;
    default?: T[K];
    description?: string;
    validate?: (value: unknown) => boolean | string;
    enum?: T[K][];
  };
}

export function validateConfig<T extends Record<string, unknown>>(
  config: T,
  schema: ConfigSchema<T>
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  for (const [key, rule] of Object.entries(schema)) {
    const value = config[key];

    if (rule.required && (value === undefined || value === null)) {
      errors.push(`Missing required config: ${key}`);
      continue;
    }

    if (value === undefined || value === null) continue;

    // Type check
    const actualType = Array.isArray(value) ? 'array' : typeof value;
    if (actualType !== rule.type) {
      errors.push(`Config ${key}: expected ${rule.type}, got ${actualType}`);
      continue;
    }

    // Enum check
    if (rule.enum && !rule.enum.includes(value)) {
      errors.push(`Config ${key}: value "${value}" not in allowed values`);
      continue;
    }

    // Custom validation
    if (rule.validate) {
      const result = rule.validate(value);
      if (result !== true) {
        errors.push(`Config ${key}: ${typeof result === 'string' ? result : 'validation failed'}`);
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

// Environment variable parsing
export function parseEnv<T extends Record<string, unknown>>(
  schema: ConfigSchema<T>,
  envPrefix = ''
): T {
  const config = {} as T;

  for (const [key, rule] of Object.entries(schema)) {
    const envKey = `${envPrefix}${key.toUpperCase()}`;
    const envValue = process.env[envKey];

    if (envValue !== undefined) {
      let parsed: unknown;
      switch (rule.type) {
        case 'number':
          parsed = Number(envValue);
          break;
        case 'boolean':
          parsed = envValue === 'true' || envValue === '1';
          break;
        case 'object':
        case 'array':
          try {
            parsed = JSON.parse(envValue);
          } catch {
            parsed = rule.default;
          }
          break;
        default:
          parsed = envValue;
      }
      config[key] = parsed as T[typeof key];
    } else if (rule.default !== undefined) {
      config[key] = rule.default;
    } else if (rule.required) {
      throw new Error(`Missing required environment variable: ${envKey}`);
    }
  }

  return config;
}