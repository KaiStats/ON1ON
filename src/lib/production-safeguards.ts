/**
 * Production Safeguards
 *
 * Runtime checks and protective measures for production environment
 * Prevents common issues and ensures safe operation
 */

/**
 * Rate limiter for client-side operations
 */
class RateLimiter {
  private requests: Map<string, number[]> = new Map();

  /**
   * Check if an action is rate limited
   * @param key - Unique identifier for the action
   * @param maxRequests - Maximum requests allowed
   * @param windowMs - Time window in milliseconds
   */
  public isRateLimited(key: string, maxRequests: number, windowMs: number): boolean {
    const now = Date.now();
    const timestamps = this.requests.get(key) || [];

    // Remove old timestamps
    const validTimestamps = timestamps.filter(ts => now - ts < windowMs);

    if (validTimestamps.length >= maxRequests) {
      return true;
    }

    // Add new timestamp
    validTimestamps.push(now);
    this.requests.set(key, validTimestamps);

    return false;
  }

  /**
   * Reset rate limit for a key
   */
  public reset(key: string): void {
    this.requests.delete(key);
  }
}

export const rateLimiter = new RateLimiter();

/**
 * Sanitize user input to prevent XSS
 */
export function sanitizeInput(input: string): string {
  const div = document.createElement('div');
  div.textContent = input;
  return div.innerHTML;
}

/**
 * Validate URL to prevent open redirects
 */
export function isSafeUrl(url: string): boolean {
  try {
    const parsed = new URL(url, window.location.origin);

    // Only allow same origin or whitelisted domains
    const allowedDomains = [
      window.location.hostname,
      'on1on.live',
      'stripe.com',
      'supabase.co',
    ];

    return allowedDomains.some(domain =>
      parsed.hostname === domain || parsed.hostname.endsWith(`.${domain}`)
    );
  } catch {
    return false;
  }
}

/**
 * Safely parse JSON with fallback
 */
export function safeJsonParse<T>(json: string, fallback: T): T {
  try {
    return JSON.parse(json);
  } catch (err) {
    console.error('Failed to parse JSON:', err);
    return fallback;
  }
}

/**
 * Debounce function to prevent excessive calls
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };

    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle function to limit call frequency
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;

  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Retry failed operations with exponential backoff
 */
export async function retryWithBackoff<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: Error;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;

      if (i < maxRetries - 1) {
        const delay = baseDelay * Math.pow(2, i);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError!;
}

/**
 * Feature flag system for gradual rollouts
 */
class FeatureFlags {
  private flags: Map<string, boolean> = new Map();

  /**
   * Set a feature flag
   */
  public setFlag(name: string, enabled: boolean): void {
    this.flags.set(name, enabled);
  }

  /**
   * Check if a feature is enabled
   */
  public isEnabled(name: string): boolean {
    return this.flags.get(name) || false;
  }

  /**
   * Enable feature for percentage of users
   */
  public isEnabledForUser(name: string, userId: string, percentage: number): boolean {
    // Hash user ID to get consistent random value
    const hash = this.hashCode(userId);
    const userPercentage = Math.abs(hash % 100);

    return userPercentage < percentage;
  }

  private hashCode(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash;
  }
}

export const featureFlags = new FeatureFlags();

/**
 * Circuit breaker pattern for failing services
 */
class CircuitBreaker {
  private failures = 0;
  private lastFailureTime = 0;
  private state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' = 'CLOSED';

  constructor(
    private threshold: number = 5,
    private timeout: number = 60000
  ) {}

  /**
   * Execute operation through circuit breaker
   */
  async execute<T>(operation: () => Promise<T>): Promise<T> {
    if (this.state === 'OPEN') {
      if (Date.now() - this.lastFailureTime > this.timeout) {
        this.state = 'HALF_OPEN';
      } else {
        throw new Error('Circuit breaker is OPEN');
      }
    }

    try {
      const result = await operation();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  private onSuccess(): void {
    this.failures = 0;
    this.state = 'CLOSED';
  }

  private onFailure(): void {
    this.failures++;
    this.lastFailureTime = Date.now();

    if (this.failures >= this.threshold) {
      this.state = 'OPEN';
    }
  }

  public getState(): string {
    return this.state;
  }

  public reset(): void {
    this.failures = 0;
    this.state = 'CLOSED';
  }
}

export const apiCircuitBreaker = new CircuitBreaker(5, 60000);

/**
 * Local storage with version control and migration
 */
export class VersionedStorage {
  private version: string;
  private migrations: Map<string, (data: any) => any> = new Map();

  constructor(version: string) {
    this.version = version;
  }

  /**
   * Add migration function
   */
  public addMigration(fromVersion: string, migrate: (data: any) => any): void {
    this.migrations.set(fromVersion, migrate);
  }

  /**
   * Get data with automatic migration
   */
  public get<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(key);
      if (!item) return null;

      const { version, data } = JSON.parse(item);

      // Migrate if needed
      if (version !== this.version) {
        const migrated = this.migrate(data, version);
        this.set(key, migrated);
        return migrated;
      }

      return data;
    } catch (err) {
      console.error('Failed to get from storage:', err);
      return null;
    }
  }

  /**
   * Set data with version
   */
  public set<T>(key: string, data: T): void {
    try {
      const item = {
        version: this.version,
        data,
      };
      localStorage.setItem(key, JSON.stringify(item));
    } catch (err) {
      console.error('Failed to set storage:', err);
    }
  }

  /**
   * Remove data
   */
  public remove(key: string): void {
    localStorage.removeItem(key);
  }

  private migrate(data: any, fromVersion: string): any {
    const migration = this.migrations.get(fromVersion);
    return migration ? migration(data) : data;
  }
}

/**
 * Console wrapper that disables logs in production
 */
export const logger = {
  log: (...args: any[]) => {
    if (import.meta.env.MODE !== 'production') {
      console.log(...args);
    }
  },
  warn: (...args: any[]) => {
    console.warn(...args);
  },
  error: (...args: any[]) => {
    console.error(...args);
  },
  debug: (...args: any[]) => {
    if (import.meta.env.MODE === 'development') {
      console.debug(...args);
    }
  },
};

/**
 * Graceful degradation helper
 */
export function withFallback<T>(
  primary: () => T,
  fallback: T,
  errorMessage?: string
): T {
  try {
    return primary();
  } catch (err) {
    if (errorMessage) {
      logger.warn(errorMessage, err);
    }
    return fallback;
  }
}

/**
 * Initialize production safeguards
 */
export function initProductionSafeguards() {
  // Disable React DevTools in production
  if (import.meta.env.MODE === 'production') {
    if (typeof window !== 'undefined') {
      // @ts-ignore
      window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
        isDisabled: true,
        supportsFiber: true,
        inject() {},
        onCommitFiberRoot() {},
        onCommitFiberUnmount() {},
      };
    }
  }

  // Prevent console logs in production
  if (import.meta.env.MODE === 'production') {
    console.log = () => {};
    console.debug = () => {};
  }

  logger.log('🛡️  Production safeguards initialized');
}
