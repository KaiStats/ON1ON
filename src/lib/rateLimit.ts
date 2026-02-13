/**
 * Rate Limiting Service
 *
 * Protects the application from abuse by limiting request rates per user/IP
 * Implements token bucket algorithm for smooth rate limiting
 */

interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
  identifier?: string;
}

interface RateLimitEntry {
  count: number;
  resetTime: number;
  tokens: number;
  lastRefill: number;
}

class RateLimitService {
  private limits: Map<string, RateLimitEntry> = new Map();
  private readonly DEFAULT_MAX_REQUESTS = 100;
  private readonly DEFAULT_WINDOW_MS = 60000; // 1 minute
  private readonly CLEANUP_INTERVAL = 300000; // 5 minutes

  constructor() {
    // Periodically clean up expired entries
    setInterval(() => this.cleanup(), this.CLEANUP_INTERVAL);
  }

  /**
   * Check if a request should be allowed
   */
  checkLimit(config: RateLimitConfig): { allowed: boolean; remaining: number; resetTime: number } {
    const key = this.getKey(config);
    const now = Date.now();
    const maxRequests = config.maxRequests || this.DEFAULT_MAX_REQUESTS;
    const windowMs = config.windowMs || this.DEFAULT_WINDOW_MS;

    let entry = this.limits.get(key);

    // Initialize or reset if window has passed
    if (!entry || now >= entry.resetTime) {
      entry = {
        count: 0,
        resetTime: now + windowMs,
        tokens: maxRequests,
        lastRefill: now,
      };
      this.limits.set(key, entry);
    }

    // Refill tokens using token bucket algorithm
    const timeSinceRefill = now - entry.lastRefill;
    const tokensToAdd = (timeSinceRefill / windowMs) * maxRequests;
    entry.tokens = Math.min(maxRequests, entry.tokens + tokensToAdd);
    entry.lastRefill = now;

    // Check if request is allowed
    if (entry.tokens >= 1) {
      entry.tokens -= 1;
      entry.count += 1;
      this.limits.set(key, entry);

      return {
        allowed: true,
        remaining: Math.floor(entry.tokens),
        resetTime: entry.resetTime,
      };
    }

    return {
      allowed: false,
      remaining: 0,
      resetTime: entry.resetTime,
    };
  }

  /**
   * Get rate limit key
   */
  private getKey(config: RateLimitConfig): string {
    if (config.identifier) {
      return config.identifier;
    }

    // Use user ID from localStorage if available
    const userId = localStorage.getItem('userId');
    if (userId) {
      return `user:${userId}`;
    }

    // Fall back to session-based identifier
    let sessionId = sessionStorage.getItem('sessionId');
    if (!sessionId) {
      sessionId = this.generateSessionId();
      sessionStorage.setItem('sessionId', sessionId);
    }
    return `session:${sessionId}`;
  }

  /**
   * Generate a unique session ID
   */
  private generateSessionId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
  }

  /**
   * Clean up expired entries
   */
  private cleanup() {
    const now = Date.now();
    const keysToDelete: string[] = [];

    this.limits.forEach((entry, key) => {
      if (now >= entry.resetTime + this.DEFAULT_WINDOW_MS) {
        keysToDelete.push(key);
      }
    });

    keysToDelete.forEach(key => this.limits.delete(key));

    if (keysToDelete.length > 0 && !import.meta.env.PROD) {
      console.log(`[Rate Limit] Cleaned up ${keysToDelete.length} expired entries`);
    }
  }

  /**
   * Get current status for a key
   */
  getStatus(identifier?: string): { count: number; remaining: number; resetTime: number } | null {
    const key = this.getKey({ maxRequests: 0, windowMs: 0, identifier });
    const entry = this.limits.get(key);

    if (!entry) {
      return null;
    }

    return {
      count: entry.count,
      remaining: Math.floor(entry.tokens),
      resetTime: entry.resetTime,
    };
  }

  /**
   * Reset rate limit for a specific key
   */
  reset(identifier?: string) {
    const key = this.getKey({ maxRequests: 0, windowMs: 0, identifier });
    this.limits.delete(key);
  }

  /**
   * Get overall statistics for all rate limits
   */
  getStats() {
    return {
      total: this.limits.size,
      active: Array.from(this.limits.values()).filter(entry => entry.count > 0).length,
      configurations: Object.keys(RateLimitService.configs),
    };
  }

  /**
   * Preset configurations for different endpoint types
   */
  static configs = {
    // Strict limits for sensitive operations
    auth: {
      maxRequests: 5,
      windowMs: 60000, // 5 per minute
    },
    // Moderate limits for AI operations
    ai: {
      maxRequests: 10,
      windowMs: 60000, // 10 per minute
    },
    // Standard limits for API calls
    api: {
      maxRequests: 60,
      windowMs: 60000, // 60 per minute
    },
    // Generous limits for UI interactions
    ui: {
      maxRequests: 200,
      windowMs: 60000, // 200 per minute
    },
  };
}

// Export singleton instance
export const rateLimitService = new RateLimitService();

// Export convenience functions
export const checkRateLimit = (config: RateLimitConfig) => {
  return rateLimitService.checkLimit(config);
};

export const getRateLimitStatus = (identifier?: string) => {
  return rateLimitService.getStatus(identifier);
};

export const resetRateLimit = (identifier?: string) => {
  rateLimitService.reset(identifier);
};

// Export preset configs
export const RateLimitConfigs = RateLimitService.configs;
