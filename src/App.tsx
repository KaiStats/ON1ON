import { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import ErrorBoundary from './components/ErrorBoundary';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import { PremiumLoadingScreen } from './components/PremiumLoadingScreen';
import LiveChat from './components/LiveChat';
import { analytics } from './lib/analytics';
import { setupKeyboardNavigation, ensureFocusVisible } from './lib/accessibility';
import { performanceTracker } from './lib/performanceTracker';
import { ROUTES } from './lib/routes';

// Eager load critical pages
import LandingPage from './pages/LandingPage';
import SignUp from './pages/SignUp';
import Login from './pages/Login';
import ResetPassword from './pages/ResetPassword';
import NotFound from './pages/NotFound';

// Lazy load all feature pages
const HomePage = lazy(() => import('./pages/HomePage'));
const FreeScanPage = lazy(() => import('./pages/FreeScanPage'));
const Pricing = lazy(() => import('./pages/Pricing'));
const DefaultPredictorPage = lazy(() => import('./pages/DefaultPredictorPage'));
const PermitPredictionPage = lazy(() => import('./pages/PermitPredictionPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const BusinessAnalyticsPage = lazy(() => import('./pages/BusinessAnalyticsPage'));
const LocationAIPage = lazy(() => import('./pages/LocationAIPage'));
const MenuAnalyzerPage = lazy(() => import('./pages/MenuAnalyzerPage'));
const EventCalendarPage = lazy(() => import('./pages/EventCalendarPage'));
const PredictionDashboardPage = lazy(() => import('./pages/PredictionDashboardPage'));
const AdminAnalyticsPage = lazy(() => import('./pages/AdminAnalyticsPage'));
const PricingAIPage = lazy(() => import('./pages/PricingAIPage'));
const TrackResultsPage = lazy(() => import('./pages/TrackResultsPage'));
const ReportResultsPage = lazy(() => import('./pages/ReportResultsPage'));

// Legacy pages still needed
const EnhancedOnboardingFlow = lazy(() => import('./components/onboarding/EnhancedOnboardingFlow').then(m => ({ default: m.EnhancedOnboardingFlow })));
const Settings = lazy(() => import('./pages/Settings'));
const Preferences = lazy(() => import('./pages/Preferences'));
const Referrals = lazy(() => import('./pages/Referrals'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));
const Security = lazy(() => import('./pages/Security'));
const ResultsPage = lazy(() => import('./pages/ResultsPage').catch(() => ({ default: NotFound })));

const LoadingFallback = () => <PremiumLoadingScreen message="Loading" showProgress={true} />;

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingFallback />;
  if (!user) return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  return <>{children}</>;
}

function AuthRedirect({ children }: { children: React.ReactNode }) {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && !loading) {
      if (profile && !profile.onboarding_complete) {
        navigate(ROUTES.ONBOARDING, { replace: true });
      } else {
        navigate(ROUTES.DASHBOARD, { replace: true });
      }
    }
  }, [user, profile, loading, navigate]);

  if (loading) return <LoadingFallback />;
  if (user) return null;
  return <>{children}</>;
}

function AppContent() {
  useEffect(() => {
    analytics.init();
    setupKeyboardNavigation();
    ensureFocusVisible();
  }, []);

  return (
    <Routes>
      {/* ── Public Pages ── */}
      <Route path={ROUTES.LANDING} element={<LandingPage />} />
      <Route path={ROUTES.HOME} element={
        <Suspense fallback={<LoadingFallback />}><HomePage /></Suspense>
      } />
      <Route path={ROUTES.FREE_SCAN} element={
        <Suspense fallback={<LoadingFallback />}><FreeScanPage /></Suspense>
      } />
      <Route path={ROUTES.PRICING} element={
        <Suspense fallback={<LoadingFallback />}><Pricing /></Suspense>
      } />
      <Route path={ROUTES.DEFAULT_PREDICTOR} element={
        <Suspense fallback={<LoadingFallback />}><DefaultPredictorPage /></Suspense>
      } />
      <Route path={ROUTES.PERMIT_PREDICTION} element={
        <Suspense fallback={<LoadingFallback />}><PermitPredictionPage /></Suspense>
      } />
      <Route path={ROUTES.CHECKOUT} element={
        <Suspense fallback={<LoadingFallback />}><CheckoutPage /></Suspense>
      } />

      {/* ── Auth Pages ── */}
      <Route path={ROUTES.LOGIN} element={<AuthRedirect><Login /></AuthRedirect>} />
      <Route path={ROUTES.SIGNUP} element={<AuthRedirect><SignUp /></AuthRedirect>} />
      <Route path={ROUTES.RESET_PASSWORD} element={<AuthRedirect><ResetPassword /></AuthRedirect>} />

      {/* ── Protected Pages (Any Plan) ── */}
      <Route path={ROUTES.DASHBOARD} element={
        <ProtectedRoute><Suspense fallback={<LoadingFallback />}><DashboardPage /></Suspense></ProtectedRoute>
      } />
      <Route path={ROUTES.EVENT_CALENDAR} element={
        <ProtectedRoute><Suspense fallback={<LoadingFallback />}><EventCalendarPage /></Suspense></ProtectedRoute>
      } />
      <Route path={ROUTES.PREDICTION_DASHBOARD} element={
        <ProtectedRoute><Suspense fallback={<LoadingFallback />}><PredictionDashboardPage /></Suspense></ProtectedRoute>
      } />
      <Route path={ROUTES.TRACK_RESULTS} element={
        <ProtectedRoute><Suspense fallback={<LoadingFallback />}><TrackResultsPage /></Suspense></ProtectedRoute>
      } />
      <Route path={ROUTES.REPORT_RESULTS} element={
        <ProtectedRoute><Suspense fallback={<LoadingFallback />}><ReportResultsPage /></Suspense></ProtectedRoute>
      } />

      {/* ── Protected Pages (Starter+) ── */}
      <Route path={ROUTES.LOCATION_AI} element={
        <ProtectedRoute><Suspense fallback={<LoadingFallback />}><LocationAIPage /></Suspense></ProtectedRoute>
      } />
      <Route path={ROUTES.MENU_ANALYZER} element={
        <ProtectedRoute><Suspense fallback={<LoadingFallback />}><MenuAnalyzerPage /></Suspense></ProtectedRoute>
      } />
      <Route path={ROUTES.PRICING_AI} element={
        <ProtectedRoute><Suspense fallback={<LoadingFallback />}><PricingAIPage /></Suspense></ProtectedRoute>
      } />

      {/* ── Protected Pages (Pro+) ── */}
      <Route path={ROUTES.BUSINESS_ANALYTICS} element={
        <ProtectedRoute><Suspense fallback={<LoadingFallback />}><BusinessAnalyticsPage /></Suspense></ProtectedRoute>
      } />

      {/* ── Admin Only ── */}
      <Route path={ROUTES.ADMIN_ANALYTICS} element={
        <ProtectedRoute><Suspense fallback={<LoadingFallback />}><AdminAnalyticsPage /></Suspense></ProtectedRoute>
      } />

      {/* ── Legacy / Utility Routes ── */}
      <Route path={ROUTES.ONBOARDING} element={
        <ProtectedRoute><Suspense fallback={<LoadingFallback />}><EnhancedOnboardingFlow /></Suspense></ProtectedRoute>
      } />
      <Route path={ROUTES.SETTINGS} element={
        <ProtectedRoute><Suspense fallback={<LoadingFallback />}><Settings /></Suspense></ProtectedRoute>
      } />
      <Route path="/account-settings" element={<Navigate to={ROUTES.SETTINGS} replace />} />
      <Route path={ROUTES.PREFERENCES} element={
        <ProtectedRoute><Suspense fallback={<LoadingFallback />}><Preferences /></Suspense></ProtectedRoute>
      } />
      <Route path={ROUTES.REFERRALS} element={
        <ProtectedRoute><Suspense fallback={<LoadingFallback />}><Referrals /></Suspense></ProtectedRoute>
      } />
      <Route path={ROUTES.PRIVACY} element={<Suspense fallback={<LoadingFallback />}><Privacy /></Suspense>} />
      <Route path={ROUTES.TERMS} element={<Suspense fallback={<LoadingFallback />}><Terms /></Suspense>} />
      <Route path={ROUTES.SECURITY} element={<Suspense fallback={<LoadingFallback />}><Security /></Suspense>} />
      <Route path="/results/:id" element={<Suspense fallback={<LoadingFallback />}><ResultsPage /></Suspense>} />

      {/* ── Redirects for old routes ── */}
      <Route path="/free-scan" element={<Navigate to={ROUTES.FREE_SCAN} replace />} />
      <Route path="/pricing" element={<Navigate to={ROUTES.PRICING} replace />} />
      <Route path="/dashboard" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
      <Route path="/early-warning" element={<Navigate to={ROUTES.DEFAULT_PREDICTOR} replace />} />
      <Route path="/prediction-accuracy" element={<Navigate to={ROUTES.PREDICTION_DASHBOARD} replace />} />

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  useEffect(() => {
    if (typeof window !== 'undefined' && 'performance' in window) {
      const metric = performanceTracker;
      return () => {
        if (import.meta.env.DEV) {
          console.log('[Performance] Final Score:', metric.getScore());
          console.log('[Performance] All Metrics:', metric.getAllMetrics());
        }
      };
    }
  }, []);

  return (
    <AppErrorBoundary>
      <BrowserRouter>
        <ThemeProvider>
          <AuthProvider>
            <ErrorBoundary>
              <AppContent />
              <LiveChat />
            </ErrorBoundary>
          </AuthProvider>
        </ThemeProvider>
      </BrowserRouter>
    </AppErrorBoundary>
  );
}

export default App;
