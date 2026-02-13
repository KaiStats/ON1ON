import { describe, it, expect } from 'vitest';
import {
  loginSchema,
  signupSchema,
  resetPasswordSchema,
  updatePasswordSchema,
  onboardingSchema,
} from '../auth';

describe('Auth Validation Schemas', () => {
  describe('loginSchema', () => {
    it('validates correct login data', () => {
      const validData = {
        email: 'test@example.com',
        password: 'password123',
      };

      const result = loginSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('rejects invalid email', () => {
      const invalidData = {
        email: 'invalid-email',
        password: 'password123',
      };

      const result = loginSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('valid email');
      }
    });

    it('rejects short password', () => {
      const invalidData = {
        email: 'test@example.com',
        password: 'short',
      };

      const result = loginSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('8 characters');
      }
    });

    it('rejects missing email', () => {
      const invalidData = {
        password: 'password123',
      };

      const result = loginSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('rejects missing password', () => {
      const invalidData = {
        email: 'test@example.com',
      };

      const result = loginSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('signupSchema', () => {
    it('validates correct signup data', () => {
      const validData = {
        email: 'test@example.com',
        password: 'password123',
        truckName: 'My Food Truck',
        phoneNumber: '+1234567890',
      };

      const result = signupSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('validates without optional phone number', () => {
      const validData = {
        email: 'test@example.com',
        password: 'password123',
        truckName: 'My Food Truck',
      };

      const result = signupSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('rejects missing truck name', () => {
      const invalidData = {
        email: 'test@example.com',
        password: 'password123',
        truckName: '',
      };

      const result = signupSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('accepts various email formats', () => {
      const emails = [
        'test@example.com',
        'user.name@example.com',
        'user+tag@example.co.uk',
        'test.email.with+symbol@example4u.net',
      ];

      emails.forEach(email => {
        const result = signupSchema.safeParse({
          email,
          password: 'password123',
          truckName: 'Truck',
        });
        expect(result.success).toBe(true);
      });
    });
  });

  describe('resetPasswordSchema', () => {
    it('validates correct email', () => {
      const validData = {
        email: 'test@example.com',
      };

      const result = resetPasswordSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('rejects invalid email', () => {
      const invalidData = {
        email: 'not-an-email',
      };

      const result = resetPasswordSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('rejects empty email', () => {
      const invalidData = {
        email: '',
      };

      const result = resetPasswordSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('updatePasswordSchema', () => {
    it('validates matching passwords', () => {
      const validData = {
        password: 'newpassword123',
        confirmPassword: 'newpassword123',
      };

      const result = updatePasswordSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('rejects non-matching passwords', () => {
      const invalidData = {
        password: 'password123',
        confirmPassword: 'different123',
      };

      const result = updatePasswordSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain("don't match");
      }
    });

    it('rejects short passwords', () => {
      const invalidData = {
        password: 'short',
        confirmPassword: 'short',
      };

      const result = updatePasswordSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('requires both password fields', () => {
      const invalidData = {
        password: 'password123',
      };

      const result = updatePasswordSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('onboardingSchema', () => {
    it('validates with all fields', () => {
      const validData = {
        truckPhotoUrl: 'https://example.com/truck.jpg',
        menuPhotoUrl: 'https://example.com/menu.jpg',
        interiorPhotoUrl: 'https://example.com/interior.jpg',
        monthlyRevenue: 15000,
        painPoint: 'Need more customers',
      };

      const result = onboardingSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('validates with no optional fields', () => {
      const validData = {};

      const result = onboardingSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('rejects invalid URL', () => {
      const invalidData = {
        truckPhotoUrl: 'not-a-url',
      };

      const result = onboardingSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('rejects negative revenue', () => {
      const invalidData = {
        monthlyRevenue: -1000,
      };

      const result = onboardingSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('accepts zero revenue', () => {
      const validData = {
        monthlyRevenue: 0,
      };

      const result = onboardingSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });

  describe('Edge Cases', () => {
    it('handles extremely long passwords', () => {
      const longPassword = 'a'.repeat(1000);
      const result = loginSchema.safeParse({
        email: 'test@example.com',
        password: longPassword,
      });
      expect(result.success).toBe(true);
    });

    it('handles special characters in email', () => {
      const result = loginSchema.safeParse({
        email: 'test+filter@example.com',
        password: 'password123',
      });
      expect(result.success).toBe(true);
    });

    it('rejects email without domain', () => {
      const result = loginSchema.safeParse({
        email: 'test@',
        password: 'password123',
      });
      expect(result.success).toBe(false);
    });

    it('handles unicode characters in truck name', () => {
      const result = signupSchema.safeParse({
        email: 'test@example.com',
        password: 'password123',
        truckName: 'Taco Truck 🌮',
      });
      expect(result.success).toBe(true);
    });
  });
});
