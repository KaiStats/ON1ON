import { describe, it, expect, vi, beforeEach } from 'vitest';
import { trackEvent, trackPageView, trackError, identifyUser } from '../analytics';

describe('Analytics Tracking', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('trackEvent', () => {
    it('should track event with properties', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      trackEvent('button_click', { button: 'signup', location: 'header' });

      expect(consoleSpy).toHaveBeenCalledWith(
        '[Analytics] Event:',
        'button_click',
        { button: 'signup', location: 'header' }
      );

      consoleSpy.mockRestore();
    });

    it('should track event without properties', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      trackEvent('page_load');

      expect(consoleSpy).toHaveBeenCalledWith(
        '[Analytics] Event:',
        'page_load',
        undefined
      );

      consoleSpy.mockRestore();
    });

    it('should handle special characters in event names', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      trackEvent('user:signup', { method: 'email' });

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('trackPageView', () => {
    it('should track page view with path', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      trackPageView('/dashboard');

      expect(consoleSpy).toHaveBeenCalledWith(
        '[Analytics] Page View:',
        '/dashboard',
        undefined
      );

      consoleSpy.mockRestore();
    });

    it('should track page view with additional properties', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      trackPageView('/pricing', { source: 'landing', campaign: 'summer' });

      expect(consoleSpy).toHaveBeenCalledWith(
        '[Analytics] Page View:',
        '/pricing',
        { source: 'landing', campaign: 'summer' }
      );

      consoleSpy.mockRestore();
    });
  });

  describe('trackError', () => {
    it('should track error with message', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      trackError('Network error', 'API call failed');

      expect(consoleSpy).toHaveBeenCalledWith(
        '[Analytics] Error:',
        'Network error',
        { message: 'API call failed' }
      );

      consoleSpy.mockRestore();
    });

    it('should track error with context', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      trackError('Validation error', 'Invalid email', { email: 'test@example', field: 'email' });

      expect(consoleSpy).toHaveBeenCalledWith(
        '[Analytics] Error:',
        'Validation error',
        { message: 'Invalid email', email: 'test@example', field: 'email' }
      );

      consoleSpy.mockRestore();
    });

    it('should handle Error objects', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const error = new Error('Something went wrong');

      trackError('Exception', error.message, { stack: error.stack });

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('identifyUser', () => {
    it('should identify user with ID and traits', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      identifyUser('user123', { email: 'test@example.com', plan: 'pro' });

      expect(consoleSpy).toHaveBeenCalledWith(
        '[Analytics] Identify:',
        'user123',
        { email: 'test@example.com', plan: 'pro' }
      );

      consoleSpy.mockRestore();
    });

    it('should identify user without traits', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      identifyUser('user456');

      expect(consoleSpy).toHaveBeenCalledWith(
        '[Analytics] Identify:',
        'user456',
        undefined
      );

      consoleSpy.mockRestore();
    });

    it('should handle numeric user IDs', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      identifyUser('12345', { name: 'John Doe' });

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });
});
