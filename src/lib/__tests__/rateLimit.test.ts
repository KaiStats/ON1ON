import { describe, it, expect, beforeEach, vi } from 'vitest';
import { RateLimiter } from '../rateLimit';

describe('Rate Limiter', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Basic Rate Limiting', () => {
    it('should allow requests within limit', () => {
      const limiter = new RateLimiter(5, 60000);

      expect(limiter.tryAcquire('user1')).toBe(true);
      expect(limiter.tryAcquire('user1')).toBe(true);
      expect(limiter.tryAcquire('user1')).toBe(true);
    });

    it('should block requests exceeding limit', () => {
      const limiter = new RateLimiter(3, 60000);

      expect(limiter.tryAcquire('user1')).toBe(true);
      expect(limiter.tryAcquire('user1')).toBe(true);
      expect(limiter.tryAcquire('user1')).toBe(true);
      expect(limiter.tryAcquire('user1')).toBe(false);
    });

    it('should reset after window expires', () => {
      const limiter = new RateLimiter(2, 1000);

      expect(limiter.tryAcquire('user1')).toBe(true);
      expect(limiter.tryAcquire('user1')).toBe(true);
      expect(limiter.tryAcquire('user1')).toBe(false);

      vi.advanceTimersByTime(1001);

      expect(limiter.tryAcquire('user1')).toBe(true);
    });

    it('should track users independently', () => {
      const limiter = new RateLimiter(2, 60000);

      expect(limiter.tryAcquire('user1')).toBe(true);
      expect(limiter.tryAcquire('user1')).toBe(true);
      expect(limiter.tryAcquire('user1')).toBe(false);

      expect(limiter.tryAcquire('user2')).toBe(true);
      expect(limiter.tryAcquire('user2')).toBe(true);
      expect(limiter.tryAcquire('user2')).toBe(false);
    });
  });

  describe('getRemainingRequests', () => {
    it('should return remaining requests', () => {
      const limiter = new RateLimiter(5, 60000);

      expect(limiter.getRemainingRequests('user1')).toBe(5);

      limiter.tryAcquire('user1');
      expect(limiter.getRemainingRequests('user1')).toBe(4);

      limiter.tryAcquire('user1');
      expect(limiter.getRemainingRequests('user1')).toBe(3);
    });

    it('should return 0 when limit exceeded', () => {
      const limiter = new RateLimiter(2, 60000);

      limiter.tryAcquire('user1');
      limiter.tryAcquire('user1');

      expect(limiter.getRemainingRequests('user1')).toBe(0);
    });

    it('should reset remaining requests after window', () => {
      const limiter = new RateLimiter(3, 1000);

      limiter.tryAcquire('user1');
      expect(limiter.getRemainingRequests('user1')).toBe(2);

      vi.advanceTimersByTime(1001);

      expect(limiter.getRemainingRequests('user1')).toBe(3);
    });
  });

  describe('getResetTime', () => {
    it('should return reset time after first request', () => {
      const limiter = new RateLimiter(5, 60000);
      const now = Date.now();

      limiter.tryAcquire('user1');
      const resetTime = limiter.getResetTime('user1');

      expect(resetTime).toBeGreaterThan(now);
      expect(resetTime).toBeLessThanOrEqual(now + 60000);
    });

    it('should return null for users with no requests', () => {
      const limiter = new RateLimiter(5, 60000);

      expect(limiter.getResetTime('newuser')).toBeNull();
    });

    it('should update reset time on subsequent requests', () => {
      const limiter = new RateLimiter(5, 60000);

      limiter.tryAcquire('user1');
      const firstReset = limiter.getResetTime('user1');

      vi.advanceTimersByTime(5000);

      limiter.tryAcquire('user1');
      const secondReset = limiter.getResetTime('user1');

      expect(secondReset).toBe(firstReset);
    });
  });

  describe('Edge Cases', () => {
    it('should handle zero limit', () => {
      const limiter = new RateLimiter(0, 60000);

      expect(limiter.tryAcquire('user1')).toBe(false);
    });

    it('should handle very short windows', () => {
      const limiter = new RateLimiter(2, 100);

      expect(limiter.tryAcquire('user1')).toBe(true);
      expect(limiter.tryAcquire('user1')).toBe(true);
      expect(limiter.tryAcquire('user1')).toBe(false);

      vi.advanceTimersByTime(101);

      expect(limiter.tryAcquire('user1')).toBe(true);
    });

    it('should handle rapid sequential requests', () => {
      const limiter = new RateLimiter(10, 60000);

      for (let i = 0; i < 10; i++) {
        expect(limiter.tryAcquire('user1')).toBe(true);
      }

      expect(limiter.tryAcquire('user1')).toBe(false);
    });

    it('should handle empty user IDs', () => {
      const limiter = new RateLimiter(5, 60000);

      expect(limiter.tryAcquire('')).toBe(true);
      expect(limiter.getRemainingRequests('')).toBeGreaterThan(0);
    });
  });

  describe('Performance', () => {
    it('should handle many users efficiently', () => {
      const limiter = new RateLimiter(5, 60000);

      for (let i = 0; i < 1000; i++) {
        limiter.tryAcquire(`user${i}`);
      }

      expect(limiter.getRemainingRequests('user0')).toBe(4);
      expect(limiter.getRemainingRequests('user999')).toBe(4);
    });

    it('should clean up expired entries', () => {
      const limiter = new RateLimiter(2, 1000);

      for (let i = 0; i < 100; i++) {
        limiter.tryAcquire(`user${i}`);
      }

      vi.advanceTimersByTime(1001);

      limiter.tryAcquire('cleanup');

      expect(limiter.getRemainingRequests('user0')).toBe(2);
    });
  });
});
