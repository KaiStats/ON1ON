/**
 * Centralized route configuration for ON1ON.Live
 * Routes use PascalCase as per platform spec
 */

export const ROUTES = {
  // Public pages
  LANDING: '/',
  HOME: '/Home',
  FREE_SCAN: '/FreeScan',
  PRICING: '/Pricing',
  DEFAULT_PREDICTOR: '/DefaultPredictor',
  PERMIT_PREDICTION: '/PermitPrediction',
  CHECKOUT: '/Checkout',

  // Auth pages
  LOGIN: '/login',
  SIGNUP: '/signup',
  RESET_PASSWORD: '/reset-password',

  // Protected pages (any plan)
  DASHBOARD: '/Dashboard',
  EVENT_CALENDAR: '/EventCalendar',
  PREDICTION_DASHBOARD: '/PredictionDashboard',
  TRACK_RESULTS: '/TrackResults',
  REPORT_RESULTS: '/ReportResults',

  // Protected pages (Starter+)
  LOCATION_AI: '/LocationAI',
  MENU_ANALYZER: '/MenuAnalyzer',
  PRICING_AI: '/PricingAI',

  // Protected pages (Pro+)
  BUSINESS_ANALYTICS: '/BusinessAnalytics',

  // Admin only
  ADMIN_ANALYTICS: '/AdminAnalytics',

  // Legacy/utility routes
  ONBOARDING: '/onboarding',
  SETTINGS: '/settings',
  PREFERENCES: '/preferences',
  REFERRALS: '/referrals',
  RESULTS: '/results/:id',
  PRIVACY: '/privacy',
  TERMS: '/terms',
  SECURITY: '/security',
  NOT_FOUND: '/404',
} as const;

export type RouteKey = keyof typeof ROUTES;
export type RoutePath = typeof ROUTES[RouteKey];

export const navigate = {
  to: (path: RoutePath) => { window.location.href = path; },
  replace: (path: RoutePath) => { window.location.replace(path); },
  home: () => navigate.to(ROUTES.LANDING),
  login: () => navigate.to(ROUTES.LOGIN),
  signup: () => navigate.to(ROUTES.SIGNUP),
  dashboard: () => navigate.to(ROUTES.DASHBOARD),
};
