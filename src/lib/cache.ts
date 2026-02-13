interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
  accessCount: number;
  lastAccessed: number;
}

interface CacheOptions {
  ttl?: number;
  maxSize?: number;
  strategy?: 'lru' | 'lfu' | 'fifo';
}

class Cache {
  private cache: Map<string, CacheEntry<any>> = new Map();
  private defaultTTL = 5 * 60 * 1000;
  private maxSize = 100;
  private strategy: 'lru' | 'lfu' | 'fifo' = 'lru';

  constructor(options: CacheOptions = {}) {
    if (options.ttl) this.defaultTTL = options.ttl;
    if (options.maxSize) this.maxSize = options.maxSize;
    if (options.strategy) this.strategy = options.strategy;

    this.startCleanupInterval();
  }

  set<T>(key: string, data: T, ttl?: number): void {
    const expiresAt = Date.now() + (ttl || this.defaultTTL);

    if (this.cache.size >= this.maxSize) {
      this.evict();
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      expiresAt,
      accessCount: 0,
      lastAccessed: Date.now()
    });
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);

    if (!entry) {
      return null;
    }

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    entry.accessCount++;
    entry.lastAccessed = Date.now();
    this.cache.set(key, entry);

    return entry.data as T;
  }

  has(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  delete(key: string): boolean {
    return this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  private evict(): void {
    if (this.cache.size === 0) return;

    let keyToRemove: string | null = null;

    switch (this.strategy) {
      case 'lru':
        let oldestAccess = Infinity;
        for (const [key, entry] of this.cache.entries()) {
          if (entry.lastAccessed < oldestAccess) {
            oldestAccess = entry.lastAccessed;
            keyToRemove = key;
          }
        }
        break;

      case 'lfu':
        let lowestCount = Infinity;
        for (const [key, entry] of this.cache.entries()) {
          if (entry.accessCount < lowestCount) {
            lowestCount = entry.accessCount;
            keyToRemove = key;
          }
        }
        break;

      case 'fifo':
        let oldestTimestamp = Infinity;
        for (const [key, entry] of this.cache.entries()) {
          if (entry.timestamp < oldestTimestamp) {
            oldestTimestamp = entry.timestamp;
            keyToRemove = key;
          }
        }
        break;
    }

    if (keyToRemove) {
      this.cache.delete(keyToRemove);
    }
  }

  private startCleanupInterval(): void {
    setInterval(() => {
      const now = Date.now();
      for (const [key, entry] of this.cache.entries()) {
        if (now > entry.expiresAt) {
          this.cache.delete(key);
        }
      }
    }, 60000);
  }

  getStats(): {
    size: number;
    maxSize: number;
    hitRate: number;
    entries: Array<{ key: string; age: number; accessCount: number }>;
  } {
    const entries = Array.from(this.cache.entries()).map(([key, entry]) => ({
      key,
      age: Date.now() - entry.timestamp,
      accessCount: entry.accessCount
    }));

    const totalAccess = entries.reduce((sum, e) => sum + e.accessCount, 0);
    const hitRate = totalAccess > 0 ? (totalAccess / (totalAccess + 1)) * 100 : 0;

    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      hitRate,
      entries
    };
  }
}

export const memoryCache = new Cache({ ttl: 5 * 60 * 1000, maxSize: 100, strategy: 'lru' });

export const apiCache = new Cache({ ttl: 2 * 60 * 1000, maxSize: 50, strategy: 'lru' });

export const imageCache = new Cache({ ttl: 30 * 60 * 1000, maxSize: 200, strategy: 'lfu' });

export async function cachedFetch<T>(
  url: string,
  options?: RequestInit,
  ttl?: number
): Promise<T> {
  const cacheKey = `fetch:${url}:${JSON.stringify(options || {})}`;

  const cached = apiCache.get<T>(cacheKey);
  if (cached) {
    return cached;
  }

  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  const data = await response.json();
  apiCache.set(cacheKey, data, ttl);

  return data;
}

export function memoize<T extends (...args: any[]) => any>(
  fn: T,
  ttl?: number
): T {
  return ((...args: Parameters<T>): ReturnType<T> => {
    const cacheKey = `memo:${fn.name}:${JSON.stringify(args)}`;

    const cached = memoryCache.get<ReturnType<T>>(cacheKey);
    if (cached !== null) {
      return cached;
    }

    const result = fn(...args);
    memoryCache.set(cacheKey, result, ttl);

    return result;
  }) as T;
}
