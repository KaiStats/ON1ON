import { describe, it, expect, beforeEach } from 'vitest';
import {
  formatCurrency,
  getPriorityColor,
  getDifficultyColor,
  getCategoryIcon,
  type RevenueLeak,
  type RevenueAnalysisResult,
} from '../revenueAnalysis';

describe('Revenue Analysis Utilities', () => {
  describe('formatCurrency', () => {
    it('should format positive amounts correctly', () => {
      expect(formatCurrency(1000)).toBe('$1,000');
      expect(formatCurrency(12345)).toBe('$12,345');
      expect(formatCurrency(999999)).toBe('$999,999');
    });

    it('should format zero correctly', () => {
      expect(formatCurrency(0)).toBe('$0');
    });

    it('should handle decimal amounts by rounding', () => {
      expect(formatCurrency(1234.56)).toBe('$1,235');
      expect(formatCurrency(1234.49)).toBe('$1,234');
    });

    it('should format negative amounts correctly', () => {
      expect(formatCurrency(-1000)).toBe('-$1,000');
    });
  });

  describe('getPriorityColor', () => {
    it('should return correct color class for high priority', () => {
      expect(getPriorityColor('high')).toBe('bg-red-100 text-red-700 border-red-200');
    });

    it('should return correct color class for medium priority', () => {
      expect(getPriorityColor('medium')).toBe('bg-yellow-100 text-yellow-700 border-yellow-200');
    });

    it('should return correct color class for low priority', () => {
      expect(getPriorityColor('low')).toBe('bg-green-100 text-green-700 border-green-200');
    });
  });

  describe('getDifficultyColor', () => {
    it('should return correct color class for easy difficulty', () => {
      expect(getDifficultyColor('easy')).toBe('bg-green-100 text-green-700 border-green-200');
    });

    it('should return correct color class for medium difficulty', () => {
      expect(getDifficultyColor('medium')).toBe('bg-yellow-100 text-yellow-700 border-yellow-200');
    });

    it('should return correct color class for hard difficulty', () => {
      expect(getDifficultyColor('hard')).toBe('bg-red-100 text-red-700 border-red-200');
    });
  });

  describe('getCategoryIcon', () => {
    it('should return correct icon for menu category', () => {
      expect(getCategoryIcon('menu')).toBe('📋');
    });

    it('should return correct icon for operations category', () => {
      expect(getCategoryIcon('operations')).toBe('⚙️');
    });

    it('should return correct icon for branding category', () => {
      expect(getCategoryIcon('branding')).toBe('🎨');
    });

    it('should return correct icon for layout category', () => {
      expect(getCategoryIcon('layout')).toBe('📐');
    });
  });

  describe('RevenueLeak Type Validation', () => {
    it('should accept a valid RevenueLeak object', () => {
      const leak: RevenueLeak = {
        category: 'menu',
        issue: 'Pricing too low',
        annualLoss: 2400,
        explanation: 'Your pricing is below market standards',
        fix: 'Increase taco prices to $4.50',
        costToFix: 'Free',
        timeToFix: '1 day',
        difficulty: 'easy',
        priority: 'high',
      };

      expect(leak.category).toBe('menu');
      expect(leak.annualLoss).toBeGreaterThan(0);
      expect(leak.priority).toMatch(/^(high|medium|low)$/);
    });

    it('should have correct timeToFix format', () => {
      const validTimeframes = ['1 day', '3 days', '1 week', '2 weeks'];
      const leak: RevenueLeak = {
        category: 'operations',
        issue: 'Slow service',
        annualLoss: 1800,
        explanation: 'Service time exceeds benchmark',
        fix: 'Optimize workflow',
        costToFix: '$500',
        timeToFix: '1 week',
        difficulty: 'medium',
        priority: 'medium',
      };

      expect(validTimeframes).toContain(leak.timeToFix);
    });
  });

  describe('RevenueAnalysisResult Type Validation', () => {
    it('should accept a valid analysis result', () => {
      const result: RevenueAnalysisResult = {
        totalAnnualLoss: 9500,
        efficiencyScore: 65,
        leaks: [
          {
            category: 'menu',
            issue: 'No visible pricing',
            annualLoss: 2400,
            explanation: 'Cannot analyze pricing from photos',
            fix: 'Share clearer menu photos',
            costToFix: 'Free',
            timeToFix: '1 day',
            difficulty: 'easy',
            priority: 'high',
          },
        ],
        dataSource: 'ON1ON proprietary data',
        seasonalContext: 'January is slow season',
      };

      expect(result.totalAnnualLoss).toBeGreaterThan(0);
      expect(result.efficiencyScore).toBeGreaterThanOrEqual(0);
      expect(result.efficiencyScore).toBeLessThanOrEqual(100);
      expect(Array.isArray(result.leaks)).toBe(true);
    });

    it('should have efficiency score between 0 and 100', () => {
      const result: RevenueAnalysisResult = {
        totalAnnualLoss: 10000,
        efficiencyScore: 75,
        leaks: [],
      };

      expect(result.efficiencyScore).toBeGreaterThanOrEqual(0);
      expect(result.efficiencyScore).toBeLessThanOrEqual(100);
    });
  });
});
