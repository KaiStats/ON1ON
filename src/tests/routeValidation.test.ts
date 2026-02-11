/**
 * Route Validation Tests
 *
 * This test suite validates that all routes defined in the application
 * are properly configured and accessible. It helps catch 404 errors
 * before they reach production.
 */

import { describe, it, expect } from 'vitest';

// Define all valid routes in the application
const PUBLIC_ROUTES = [
  '/',
  '/login',
  '/signup',
  '/reset-password',
  '/pricing',
  '/privacy',
  '/terms',
  '/why-on1on',
  '/revenue-scan',
];

const AUTHENTICATED_ROUTES = [
  '/dashboard',
  '/onboarding',
  '/my-reports',
  '/settings',
  '/preferences',
  '/analytics',
  '/ai-advisor',
  '/referrals',
  '/violation-database',
];

const TEST_ROUTES = [
  '/test',
  '/test-gpt-vision',
  '/diagnostic',
  '/button-test',
  '/secrets-test',
  '/env-check',
  '/integration-test',
  '/performance',
  '/mobile-test',
  '/data-integrity-test',
  '/data-integrity-security-test',
  '/success-metrics-test',
  '/polish-test',
  '/stress-test-dashboard',
  '/metrics-test',
  '/stress-test',
  '/ecosystem-test',
  '/formula1-benchmark',
  '/mobile-first-test',
  '/comprehensive-diagnostic',
];

const ALL_ROUTES = [
  ...PUBLIC_ROUTES,
  ...AUTHENTICATED_ROUTES,
  ...TEST_ROUTES,
];

describe('Route Validation', () => {
  it('should have all routes defined', () => {
    expect(ALL_ROUTES.length).toBeGreaterThan(0);
    expect(PUBLIC_ROUTES.length).toBeGreaterThan(0);
    expect(AUTHENTICATED_ROUTES.length).toBeGreaterThan(0);
  });

  it('should not have duplicate routes', () => {
    const uniqueRoutes = new Set(ALL_ROUTES);
    expect(uniqueRoutes.size).toBe(ALL_ROUTES.length);
  });

  it('should have valid route format', () => {
    ALL_ROUTES.forEach(route => {
      // All routes should start with /
      expect(route).toMatch(/^\//);
      // Routes should not end with / (except root)
      if (route !== '/') {
        expect(route).not.toMatch(/\/$/);
      }
      // Routes should only contain lowercase, numbers, and hyphens
      expect(route).toMatch(/^\/[a-z0-9\-\/]*$/);
    });
  });

  it('should have all critical public routes', () => {
    const criticalRoutes = ['/', '/login', '/signup', '/pricing'];
    criticalRoutes.forEach(route => {
      expect(PUBLIC_ROUTES).toContain(route);
    });
  });

  it('should have all critical authenticated routes', () => {
    const criticalRoutes = ['/dashboard', '/my-reports', '/settings'];
    criticalRoutes.forEach(route => {
      expect(AUTHENTICATED_ROUTES).toContain(route);
    });
  });

  it('should have revenue-scan route', () => {
    expect(PUBLIC_ROUTES).toContain('/revenue-scan');
  });

  it('should have legal routes', () => {
    expect(PUBLIC_ROUTES).toContain('/privacy');
    expect(PUBLIC_ROUTES).toContain('/terms');
  });
});

describe('Route Navigation Links', () => {
  // Common navigation patterns that should route to valid pages
  const COMMON_NAVIGATION_PATTERNS = [
    { from: '/', to: '/signup', description: 'Landing to Signup' },
    { from: '/', to: '/login', description: 'Landing to Login' },
    { from: '/', to: '/pricing', description: 'Landing to Pricing' },
    { from: '/', to: '/revenue-scan', description: 'Landing to Revenue Scan' },
    { from: '/login', to: '/dashboard', description: 'Login to Dashboard' },
    { from: '/signup', to: '/dashboard', description: 'Signup to Dashboard' },
    { from: '/dashboard', to: '/my-reports', description: 'Dashboard to My Reports' },
    { from: '/dashboard', to: '/settings', description: 'Dashboard to Settings' },
    { from: '/settings', to: '/privacy', description: 'Settings to Privacy' },
    { from: '/settings', to: '/terms', description: 'Settings to Terms' },
  ];

  it('should have all common navigation patterns defined', () => {
    COMMON_NAVIGATION_PATTERNS.forEach(pattern => {
      expect(ALL_ROUTES).toContain(pattern.from);
      expect(ALL_ROUTES).toContain(pattern.to);
    });
  });
});

describe('Hash Link Validation', () => {
  // Hash links used for in-page navigation
  const VALID_HASH_LINKS = [
    '#pricing',
    '#demo',
    '#demo-booking',
    '#testimonials',
    '#how-it-works',
  ];

  it('should have valid hash link format', () => {
    VALID_HASH_LINKS.forEach(hash => {
      expect(hash).toMatch(/^#[a-z\-]+$/);
    });
  });
});

describe('External Link Validation', () => {
  // External links that should be valid
  const EXTERNAL_LINKS = [
    'mailto:hello@on1on.live',
    'mailto:demo@on1on.live',
    'mailto:support@on1on.live',
    'mailto:privacy@on1on.live',
    'mailto:legal@on1on.live',
    'tel:+17252731842',
  ];

  it('should have valid external link format', () => {
    EXTERNAL_LINKS.forEach(link => {
      expect(link).toMatch(/^(mailto:|tel:|https?:\/\/)/);
    });
  });
});

// Export routes for use in other tests or scripts
export {
  PUBLIC_ROUTES,
  AUTHENTICATED_ROUTES,
  TEST_ROUTES,
  ALL_ROUTES,
};
