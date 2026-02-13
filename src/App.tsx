import { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import ErrorBoundary from './components/ErrorBoundary';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import { PremiumLoadingScreen } from './components/PremiumLoadingScreen';
import LiveChat from './components/LiveChat';
import { CelebrationAnimation } from './components/CelebrationAnimation';
import { analytics } from './lib/analytics';
import { setupKeyboardNavigation, ensureFocusVisible } from './lib/accessibility';
import { useAchievements } from './hooks/useAchievements';
import { performanceTracker } from './lib/performanceTracker';
import { ROUTES } from './lib/routes';

// Eager load critical auth/landing pages
import LandingPage from './pages/LandingPage';
import SignUp from './pages/SignUp';
import Login from './pages/Login';
import ResetPassword from './pages/ResetPassword';
import ResultsPage from './pages/ResultsPage';
import NotFound from './pages/NotFound';

// Lazy load heavy dashboard and feature pages
const EnhancedOnboardingFlow = lazy(() => import('./components/onboarding/EnhancedOnboardingFlow').then(m => ({ default: m.EnhancedOnboardingFlow })));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const MyReports = lazy(() => import('./pages/MyReports'));
const Settings = lazy(() => import('./pages/Settings'));
const Preferences = lazy(() => import('./pages/Preferences'));
const Pricing = lazy(() => import('./pages/Pricing'));
const PricingDetailed = lazy(() => import('./pages/PricingDetailed'));
const Analytics = lazy(() => import('./pages/Analytics'));
const AIAdvisor = lazy(() => import('./pages/AIAdvisor'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));
const WhyOn1On = lazy(() => import('./pages/WhyOn1On'));
const Referrals = lazy(() => import('./pages/Referrals'));
const ViolationDatabase = lazy(() => import('./pages/ViolationDatabase'));
const RevenueScan = lazy(() => import('./pages/RevenueScan'));
const VegasIntelligence = lazy(() => import('./pages/VegasIntelligence'));
const ComplianceToolkit = lazy(() => import('./pages/ComplianceToolkit'));
const FreeVegasReport = lazy(() => import('./pages/FreeVegasReport'));
const FreeScan = lazy(() => import('./pages/FreeScan'));
const Security = lazy(() => import('./pages/Security'));
const EarlyWarning = lazy(() => import('./pages/EarlyWarning'));
const PredictionAccuracyDashboard = lazy(() => import('./pages/PredictionAccuracyDashboard'));
// Commented out until components are fully implemented
// const LenderPortal = lazy(() => import('./pages/LenderPortal'));
// const FinancialReports = lazy(() => import('./pages/FinancialReports'));
// const LocationInsights = lazy(() => import('./pages/LocationInsights'));
// const CashFlowPlanning = lazy(() => import('./pages/CashFlowPlanning'));
const EnvCheck = lazy(() => import('./pages/EnvCheck').then(m => ({ default: m.EnvCheck })));
const AIKeyDiagnostic = lazy(() => import('./pages/AIKeyDiagnostic'));
const BetaFeedbackWidget = lazy(() => import('./components/BetaFeedbackWidget'));

// Lazy load test pages (only in dev) - moved to __tests__/pages to exclude from production
const isDevelopment = import.meta.env.MODE === 'development';
const TestPage = isDevelopment ? lazy(() => import('./__tests__/pages/TestPage')) : null;
const TestGPTVision = isDevelopment ? lazy(() => import('./__tests__/pages/TestGPTVision')) : null;
const DiagnosticTest = isDevelopment ? lazy(() => import('./__tests__/pages/DiagnosticTest')) : null;
const ButtonTest = isDevelopment ? lazy(() => import('./__tests__/pages/ButtonTest')) : null;
const SecretsTest = isDevelopment ? lazy(() => import('./__tests__/pages/SecretsTest')) : null;
const SentryTest = isDevelopment ? lazy(() => import('./__tests__/pages/SentryTest')) : null;
const IntegrationTest = isDevelopment ? lazy(() => import('./__tests__/pages/IntegrationTest')) : null;
const PerformanceBenchmark = isDevelopment ? lazy(() => import('./pages/PerformanceBenchmark')) : null;
const MobileTest = isDevelopment ? lazy(() => import('./__tests__/pages/MobileTest')) : null;
const DataIntegrityTest = isDevelopment ? lazy(() => import('./__tests__/pages/DataIntegrityTest')) : null;
const MetricsTest = isDevelopment ? lazy(() => import('./__tests__/pages/MetricsTest')) : null;
const StressTest = isDevelopment ? lazy(() => import('./__tests__/pages/StressTest')) : null;
const EcosystemTest = isDevelopment ? lazy(() => import('./__tests__/pages/EcosystemTest')) : null;
const Formula1Benchmark = isDevelopment ? lazy(() => import('./pages/Formula1Benchmark')) : null;
const MobileFirstTest = isDevelopment ? lazy(() => import('./__tests__/pages/MobileFirstTest')) : null;
const DataIntegritySecurityTest = isDevelopment ? lazy(() => import('./__tests__/pages/DataIntegritySecurityTest')) : null;
const SuccessMetricsTest = isDevelopment ? lazy(() => import('./__tests__/pages/SuccessMetricsTest')) : null;
const PolishTest = isDevelopment ? lazy(() => import('./__tests__/pages/PolishTest')) : null;
const StressTestDashboard = isDevelopment ? lazy(() => import('./__tests__/pages/StressTestDashboard')) : null;
const ComprehensiveDiagnostic = isDevelopment ? lazy(() => import('./__tests__/pages/ComprehensiveDiagnostic')) : null;
const SignupDiagnostic = isDevelopment ? lazy(() => import('./__tests__/pages/SignupDiagnostic')) : null;
const NASAComprehensiveAudit = isDevelopment ? lazy(() => import('./__tests__/pages/NASAComprehensiveAudit')) : null;
const EdgeFunctionTest = isDevelopment ? lazy(() => import('./__tests__/pages/EdgeFunctionTest')) : null;
const FreeScanDiagnostic = isDevelopment ? lazy(() => import('./pages/FreeScanDiagnostic')) : null;

const LoadingFallback = () => <PremiumLoadingScreen message="Loading" showProgress={true} />;

/**
 * Protected Route wrapper - redirects to login if not authenticated
 */
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingFallback />;
  }

  if (!user) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  return <>{children}</>;
}

/**
 * Auth redirect - redirects authenticated users away from auth pages
 */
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

  if (loading) {
    return <LoadingFallback />;
  }

  if (user) {
    return null; // Will redirect via useEffect
  }

  return <>{children}</>;
}

/**
 * Onboarding redirect - ensures onboarding is complete
 */
function OnboardingCheck({ children }: { children: React.ReactNode }) {
  const { profile, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && profile && !profile.onboarding_complete) {
      navigate(ROUTES.ONBOARDING, { replace: true });
    }
  }, [profile, loading, navigate]);

  if (loading) {
    return <LoadingFallback />;
  }

  return <>{children}</>;
}

/**
 * Main App Content with React Router
 */
function AppContent() {
  const { currentCelebration, handleCelebrationComplete } = useAchievements();

  useEffect(() => {
    analytics.init();
    setupKeyboardNavigation();
    ensureFocusVisible();
  }, []);

  return (
    <>
      <Routes>
        {/* Public Routes */}
        <Route path={ROUTES.HOME} element={<LandingPage />} />

      {/* Auth Routes - redirect if already logged in */}
      <Route path={ROUTES.LOGIN} element={
        <AuthRedirect>
          <Login />
        </AuthRedirect>
      } />
      <Route path={ROUTES.SIGNUP} element={
        <AuthRedirect>
          <SignUp />
        </AuthRedirect>
      } />
      <Route path={ROUTES.RESET_PASSWORD} element={
        <AuthRedirect>
          <ResetPassword />
        </AuthRedirect>
      } />

      {/* Marketing Pages */}
      <Route path={ROUTES.PRICING} element={
        <Suspense fallback={<LoadingFallback />}>
          <Pricing />
        </Suspense>
      } />
      <Route path={ROUTES.PRICING_DETAILED} element={
        <Suspense fallback={<LoadingFallback />}>
          <PricingDetailed />
        </Suspense>
      } />
      <Route path={ROUTES.PRIVACY} element={
        <Suspense fallback={<LoadingFallback />}>
          <Privacy />
        </Suspense>
      } />
      <Route path={ROUTES.TERMS} element={
        <Suspense fallback={<LoadingFallback />}>
          <Terms />
        </Suspense>
      } />
      <Route path={ROUTES.SECURITY} element={
        <Suspense fallback={<LoadingFallback />}>
          <Security />
        </Suspense>
      } />
      <Route path={ROUTES.WHY_ON1ON} element={
        <Suspense fallback={<LoadingFallback />}>
          <WhyOn1On />
        </Suspense>
      } />

      {/* Protected Routes */}
      <Route path={ROUTES.ONBOARDING} element={
        <ProtectedRoute>
          <Suspense fallback={<LoadingFallback />}>
            <EnhancedOnboardingFlow />
          </Suspense>
        </ProtectedRoute>
      } />

      <Route path={ROUTES.DASHBOARD} element={
        <ProtectedRoute>
          <OnboardingCheck>
            <Suspense fallback={<LoadingFallback />}>
              <Dashboard />
            </Suspense>
          </OnboardingCheck>
        </ProtectedRoute>
      } />

      <Route path={ROUTES.MY_REPORTS} element={
        <ProtectedRoute>
          <OnboardingCheck>
            <Suspense fallback={<LoadingFallback />}>
              <MyReports />
            </Suspense>
          </OnboardingCheck>
        </ProtectedRoute>
      } />

      <Route path={ROUTES.SETTINGS} element={
        <ProtectedRoute>
          <Suspense fallback={<LoadingFallback />}>
            <Settings />
          </Suspense>
        </ProtectedRoute>
      } />
      <Route path="/account-settings" element={<Navigate to={ROUTES.SETTINGS} replace />} />

      <Route path={ROUTES.PREFERENCES} element={
        <ProtectedRoute>
          <Suspense fallback={<LoadingFallback />}>
            <Preferences />
          </Suspense>
        </ProtectedRoute>
      } />

      <Route path={ROUTES.ANALYTICS} element={
        <ProtectedRoute>
          <Suspense fallback={<LoadingFallback />}>
            <Analytics />
          </Suspense>
        </ProtectedRoute>
      } />

      <Route path={ROUTES.AI_ADVISOR} element={
        <ProtectedRoute>
          <Suspense fallback={<LoadingFallback />}>
            <AIAdvisor />
          </Suspense>
        </ProtectedRoute>
      } />

      <Route path={ROUTES.REFERRALS} element={
        <ProtectedRoute>
          <Suspense fallback={<LoadingFallback />}>
            <Referrals />
          </Suspense>
        </ProtectedRoute>
      } />

      {/* Feature Pages */}
      <Route path={ROUTES.VIOLATION_DATABASE} element={
        <ProtectedRoute>
          <Suspense fallback={<LoadingFallback />}>
            <ViolationDatabase />
          </Suspense>
        </ProtectedRoute>
      } />

      <Route path={ROUTES.REVENUE_SCAN} element={
        <Suspense fallback={<LoadingFallback />}>
          <RevenueScan />
        </Suspense>
      } />

      <Route path={ROUTES.FREE_SCAN} element={
        <Suspense fallback={<LoadingFallback />}>
          <FreeScan />
        </Suspense>
      } />

      <Route path="/ai-key-check" element={
        <Suspense fallback={<LoadingFallback />}>
          <AIKeyDiagnostic />
        </Suspense>
      } />

      <Route path={ROUTES.RESULTS} element={
        <Suspense fallback={<LoadingFallback />}>
          <ResultsPage />
        </Suspense>
      } />

      <Route path={ROUTES.VEGAS_INTELLIGENCE} element={
        <Suspense fallback={<LoadingFallback />}>
          <VegasIntelligence />
        </Suspense>
      } />

      <Route path={ROUTES.COMPLIANCE_TOOLKIT} element={
        <Suspense fallback={<LoadingFallback />}>
          <ComplianceToolkit />
        </Suspense>
      } />

      <Route path={ROUTES.EARLY_WARNING} element={
        <Suspense fallback={<LoadingFallback />}>
          <EarlyWarning />
        </Suspense>
      } />

      <Route path={ROUTES.PREDICTION_ACCURACY} element={
        <Suspense fallback={<LoadingFallback />}>
          <PredictionAccuracyDashboard />
        </Suspense>
      } />

      {/* Commented out until components are fully implemented
      <Route path="/lender/dashboard" element={
        <ProtectedRoute>
          <Suspense fallback={<LoadingFallback />}>
            <LenderPortal />
          </Suspense>
        </ProtectedRoute>
      } />

      <Route path="/financial-reports" element={
        <ProtectedRoute>
          <OnboardingCheck>
            <Suspense fallback={<LoadingFallback />}>
              <FinancialReports />
            </Suspense>
          </OnboardingCheck>
        </ProtectedRoute>
      } />

      <Route path="/location-insights" element={
        <ProtectedRoute>
          <OnboardingCheck>
            <Suspense fallback={<LoadingFallback />}>
              <LocationInsights />
            </Suspense>
          </OnboardingCheck>
        </ProtectedRoute>
      } />

      <Route path="/cash-flow" element={
        <ProtectedRoute>
          <OnboardingCheck>
            <Suspense fallback={<LoadingFallback />}>
              <CashFlowPlanning />
            </Suspense>
          </OnboardingCheck>
        </ProtectedRoute>
      } />
      */}

      {/* Utility Routes */}
      <Route path={ROUTES.ENV_CHECK} element={
        EnvCheck ? (
          <Suspense fallback={<LoadingFallback />}>
            <EnvCheck />
          </Suspense>
        ) : <NotFound />
      } />

      {/* Development Test Routes */}
      {isDevelopment && TestPage && <Route path="/test" element={
        <Suspense fallback={<LoadingFallback />}>
          <TestPage />
        </Suspense>
      } />}
      {isDevelopment && TestGPTVision && <Route path="/test-gpt-vision" element={
        <Suspense fallback={<LoadingFallback />}>
          <TestGPTVision />
        </Suspense>
      } />}
      {isDevelopment && DiagnosticTest && <Route path="/diagnostic" element={
        <Suspense fallback={<LoadingFallback />}>
          <DiagnosticTest />
        </Suspense>
      } />}
      {isDevelopment && ButtonTest && <Route path="/button-test" element={
        <Suspense fallback={<LoadingFallback />}>
          <ButtonTest />
        </Suspense>
      } />}
      {isDevelopment && SecretsTest && <Route path="/secrets-test" element={
        <Suspense fallback={<LoadingFallback />}>
          <SecretsTest />
        </Suspense>
      } />}
      {isDevelopment && SentryTest && <Route path="/sentry-test" element={
        <Suspense fallback={<LoadingFallback />}>
          <SentryTest />
        </Suspense>
      } />}
      {isDevelopment && IntegrationTest && <Route path="/integration-test" element={
        <Suspense fallback={<LoadingFallback />}>
          <IntegrationTest />
        </Suspense>
      } />}
      {isDevelopment && PerformanceBenchmark && <Route path="/performance" element={
        <Suspense fallback={<LoadingFallback />}>
          <PerformanceBenchmark />
        </Suspense>
      } />}
      {isDevelopment && MobileTest && <Route path="/mobile-test" element={
        <Suspense fallback={<LoadingFallback />}>
          <MobileTest />
        </Suspense>
      } />}
      {isDevelopment && DataIntegrityTest && <Route path="/data-integrity-test" element={
        <Suspense fallback={<LoadingFallback />}>
          <DataIntegrityTest />
        </Suspense>
      } />}
      {isDevelopment && DataIntegritySecurityTest && <Route path="/data-integrity-security-test" element={
        <Suspense fallback={<LoadingFallback />}>
          <DataIntegritySecurityTest />
        </Suspense>
      } />}
      {isDevelopment && SuccessMetricsTest && <Route path="/success-metrics-test" element={
        <Suspense fallback={<LoadingFallback />}>
          <SuccessMetricsTest />
        </Suspense>
      } />}
      {isDevelopment && PolishTest && <Route path="/polish-test" element={
        <Suspense fallback={<LoadingFallback />}>
          <PolishTest />
        </Suspense>
      } />}
      {isDevelopment && StressTestDashboard && <Route path="/stress-test-dashboard" element={
        <Suspense fallback={<LoadingFallback />}>
          <StressTestDashboard />
        </Suspense>
      } />}
      {isDevelopment && MetricsTest && <Route path="/metrics-test" element={
        <Suspense fallback={<LoadingFallback />}>
          <MetricsTest />
        </Suspense>
      } />}
      {isDevelopment && StressTest && <Route path="/stress-test" element={
        <Suspense fallback={<LoadingFallback />}>
          <StressTest />
        </Suspense>
      } />}
      {isDevelopment && EcosystemTest && <Route path="/ecosystem-test" element={
        <Suspense fallback={<LoadingFallback />}>
          <EcosystemTest />
        </Suspense>
      } />}
      {isDevelopment && Formula1Benchmark && <Route path="/formula1-benchmark" element={
        <Suspense fallback={<LoadingFallback />}>
          <Formula1Benchmark />
        </Suspense>
      } />}
      {isDevelopment && MobileFirstTest && <Route path="/mobile-first-test" element={
        <Suspense fallback={<LoadingFallback />}>
          <MobileFirstTest />
        </Suspense>
      } />}
      {isDevelopment && ComprehensiveDiagnostic && <Route path="/comprehensive-diagnostic" element={
        <Suspense fallback={<LoadingFallback />}>
          <ComprehensiveDiagnostic />
        </Suspense>
      } />}
      {isDevelopment && SignupDiagnostic && <Route path="/signup-diagnostic" element={
        <Suspense fallback={<LoadingFallback />}>
          <SignupDiagnostic />
        </Suspense>
      } />}
      {isDevelopment && NASAComprehensiveAudit && <Route path="/nasa-audit" element={
        <Suspense fallback={<LoadingFallback />}>
          <NASAComprehensiveAudit />
        </Suspense>
      } />}
      {isDevelopment && EdgeFunctionTest && <Route path="/edge-function-test" element={
        <Suspense fallback={<LoadingFallback />}>
          <EdgeFunctionTest />
        </Suspense>
      } />}
      {isDevelopment && FreeScanDiagnostic && <Route path="/free-scan-diagnostic" element={
        <Suspense fallback={<LoadingFallback />}>
          <FreeScanDiagnostic />
        </Suspense>
      } />}

        {/* 404 - Must be last */}
        <Route path="*" element={<NotFound />} />
      </Routes>

      {currentCelebration && (
        <CelebrationAnimation
          achievement={currentCelebration}
          onComplete={handleCelebrationComplete}
        />
      )}
    </>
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
              <Suspense fallback={null}>
                <BetaFeedbackWidget />
              </Suspense>
            </ErrorBoundary>
          </AuthProvider>
        </ThemeProvider>
      </BrowserRouter>
    </AppErrorBoundary>
  );
}

export default App;