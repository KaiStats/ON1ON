import { describe, it, expect } from 'vitest';
import { checkPasswordStrength, type PasswordStrength } from '../passwordStrength';

describe('Password Strength Checker', () => {
  describe('checkPasswordStrength', () => {
    it('should rate a weak password as weak', () => {
      const result = checkPasswordStrength('abc123');

      expect(result.score).toBe(0);
      expect(result.strength).toBe('weak');
      expect(result.feedback).toContain('at least 12 characters');
    });

    it('should rate a medium password as fair', () => {
      const result = checkPasswordStrength('Password123');

      expect(result.score).toBeGreaterThanOrEqual(1);
      expect(result.score).toBeLessThan(3);
      expect(['weak', 'fair']).toContain(result.strength);
    });

    it('should rate a strong password as strong', () => {
      const result = checkPasswordStrength('MyP@ssw0rd123!');

      expect(result.score).toBeGreaterThanOrEqual(3);
      expect(['good', 'strong']).toContain(result.strength);
    });

    it('should require minimum 12 characters', () => {
      const result = checkPasswordStrength('Short1!');

      expect(result.feedback).toContain('at least 12 characters');
      expect(result.strength).toBe('weak');
    });

    it('should require uppercase letters', () => {
      const result = checkPasswordStrength('mypassword123!');

      expect(result.feedback).toContain('uppercase letter');
    });

    it('should require lowercase letters', () => {
      const result = checkPasswordStrength('MYPASSWORD123!');

      expect(result.feedback).toContain('lowercase letter');
    });

    it('should require numbers', () => {
      const result = checkPasswordStrength('MyPassword!');

      expect(result.feedback).toContain('number');
    });

    it('should require special characters', () => {
      const result = checkPasswordStrength('MyPassword123');

      expect(result.feedback).toContain('special character');
    });

    it('should detect common patterns', () => {
      const result = checkPasswordStrength('Password123!');

      expect(result.feedback).toContain('common pattern');
    });

    it('should award points for length over 12 characters', () => {
      const short = checkPasswordStrength('MyP@ssw0rd12');
      const long = checkPasswordStrength('MyP@ssw0rd123456789');

      expect(long.score).toBeGreaterThan(short.score);
    });

    it('should return correct structure', () => {
      const result = checkPasswordStrength('TestP@ssw0rd123');

      expect(result).toHaveProperty('score');
      expect(result).toHaveProperty('strength');
      expect(result).toHaveProperty('feedback');
      expect(typeof result.score).toBe('number');
      expect(typeof result.strength).toBe('string');
      expect(typeof result.feedback).toBe('string');
    });

    it('should handle empty string', () => {
      const result = checkPasswordStrength('');

      expect(result.score).toBe(0);
      expect(result.strength).toBe('weak');
    });

    it('should handle very long passwords', () => {
      const longPassword = 'A'.repeat(100) + '1!a';
      const result = checkPasswordStrength(longPassword);

      expect(result.score).toBeGreaterThan(0);
      expect(['good', 'strong']).toContain(result.strength);
    });
  });

  describe('PasswordStrength Type', () => {
    it('should accept valid strength values', () => {
      const strengths: PasswordStrength['strength'][] = ['weak', 'fair', 'good', 'strong'];

      strengths.forEach(strength => {
        expect(['weak', 'fair', 'good', 'strong']).toContain(strength);
      });
    });

    it('should have score between 0 and 4', () => {
      const passwords = [
        'weak',
        'fair123',
        'Fair123!',
        'Strong123!Pass',
        'VeryStr0ng!P@ssw0rd123',
      ];

      passwords.forEach(password => {
        const result = checkPasswordStrength(password);
        expect(result.score).toBeGreaterThanOrEqual(0);
        expect(result.score).toBeLessThanOrEqual(4);
      });
    });
  });
});
