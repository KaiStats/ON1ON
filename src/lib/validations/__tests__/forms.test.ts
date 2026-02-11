import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { onboardingSchema } from '../auth';

describe('Forms Validation', () => {
  describe('onboardingSchema', () => {
    it('should accept valid onboarding data', () => {
      const validData = {
        truckPhotoUrl: 'https://example.com/truck.jpg',
        menuPhotoUrl: 'https://example.com/menu.jpg',
        interiorPhotoUrl: 'https://example.com/interior.jpg',
        monthlyRevenue: 15000,
        painPoint: 'Need help with permits',
      };

      const result = onboardingSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should accept optional fields as undefined', () => {
      const minimalData = {};

      const result = onboardingSchema.safeParse(minimalData);
      expect(result.success).toBe(true);
    });

    it('should reject invalid URL for truckPhotoUrl', () => {
      const invalidData = {
        truckPhotoUrl: 'not-a-url',
      };

      const result = onboardingSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('Please upload a truck photo');
      }
    });

    it('should reject negative revenue', () => {
      const invalidData = {
        monthlyRevenue: -1000,
      };

      const result = onboardingSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('Revenue must be a positive number');
      }
    });

    it('should accept zero revenue', () => {
      const validData = {
        monthlyRevenue: 0,
      };

      const result = onboardingSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });
});
