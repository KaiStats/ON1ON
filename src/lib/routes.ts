/**
 * Centralized route configuration for ON1ON.Live
 * All routes are defined here to prevent hardcoded paths throughout the app
 */

export const ROUTES = {
  // Public routes
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  RESET_PASSWORD: '/reset-password',

  // Marketing pages
  PRICING: '/pricing',
  PRICING_DETAILED: '/pricing-detailed',
  PRIVACY: '/privacy',
  TERMS: '/terms',
  SECURITY: '/security',
  WHY_ON1ON: '/why-on1on',

  // Authenticated routes
  DASHBOARD: '/dashboard',
  ONBOARDING: '/onboarding',
  MY_REPORTS: '/my-reports',
  SETTINGS: '/settings',
  PREFERENCES: '/preferences',
  ANALYTICS: '/analytics',
  AI_ADVISOR: '/ai-advisor',
  REFERRALS: '/referrals',

  // Feature routes
  VIOLATION_DATABASE: '/violation-database',
  REVENUE_SCAN: '/revenue-scan',
  FREE_SCAN: '/free-scan',
  TEST_SCAN: '/test-scan',  RESULTS: '/results/:id',
  VEGAS_INTELLIGENCE: '/vegas-intelligence',
  COMPLIANCE_TOOLKIT: '/compliance-toolkit',
  FREE_VEGAS_REPORT: '/free-vegas-report',
  EARLY_WARNING: '/early-warning',
  PREDICTION_ACCURACY: '/prediction-accuracy',

  // Utility routes
  ENV_CHECK: '/env-check',
  NOT_FOUND: '/404',
} as const;

// Type-safe route helper
export type RouteKey = keyof typeof ROUTES;
export type RoutePath = typeof ROUTES[RouteKey];

// Navigation helper for external use
export const navigate = {
  to: (path: RoutePath) => {
    window.location.href = path;
  },
  replace: (path: RoutePath) => {
    window.location.replace(path);
  },
  home: () => navigate.to(ROUTES.HOME),
  login: () => navigate.to(ROUTES.LOGIN),
  signup: () => navigate.to(ROUTES.SIGNUP),
  dashboard: () => navigate.to(ROUTES.DASHBOARD),
};
  FREE_SCAN_V3: '/scan-v3',
