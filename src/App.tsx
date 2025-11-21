import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import SignUp from './pages/SignUp';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import RevenueAuditor from './pages/RevenueAuditor';
import ResultsPage from './pages/ResultsPage';
import TestPage from './pages/TestPage';
import TestGPTVision from './pages/TestGPTVision';
import PermitPredictor from './pages/PermitPredictor';
import PermitPredictorResults from './pages/PermitPredictorResults';
import Pricing from './pages/Pricing';
import DiagnosticTest from './pages/DiagnosticTest';
import ButtonTest from './pages/ButtonTest';
import SIDashboard from './pages/SIDashboard';
import TestSendGrid from './pages/TestSendGrid';

type View = 'landing' | 'signup' | 'login' | 'dashboard' | 'si-dashboard' | 'revenue-auditor' | 'results' | 'test' | 'test-gpt-vision' | 'permit-predictor' | 'permit-predictor-results' | 'pricing' | 'diagnostic' | 'button-test' | 'test-sendgrid';

interface AppState {
  view: View;
  analysisId?: string;
  predictionId?: string;
}

function AppContent() {
  const [appState, setAppState] = useState<AppState>(() => {
    const path = window.location.pathname;
    const params = new URLSearchParams(window.location.search);

    if (path === '/login' || params.get('confirmed') === 'true') {
      return { view: 'login' };
    }
    if (path === '/signup') {
      return { view: 'signup' };
    }
    if (path === '/test') {
      return { view: 'test' };
    }
    if (path === '/test-gpt-vision') {
      return { view: 'test-gpt-vision' };
    }
    if (path === '/pricing') {
      return { view: 'pricing' };
    }
    if (path === '/diagnostic') {
      return { view: 'diagnostic' };
    }
    if (path === '/button-test') {
      return { view: 'button-test' };
    }
    if (path === '/test-sendgrid') {
      return { view: 'test-sendgrid' };
    }
    if (path === '/permit-predictor') {
      return { view: 'permit-predictor' };
    }
    if (path.startsWith('/permit-predictor/results/')) {
      const predictionId = path.split('/').pop();
      return { view: 'permit-predictor-results', predictionId };
    }
    if (path === '/si-dashboard') {
      return { view: 'si-dashboard' };
    }
    return { view: 'landing' };
  });
  const { user, loading } = useAuth();

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path === '/login') {
        setAppState({ view: 'login' });
      } else if (path === '/signup') {
        setAppState({ view: 'signup' });
      } else if (path === '/pricing') {
        setAppState({ view: 'pricing' });
      } else {
        setAppState({ view: 'landing' });
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00FF88] mx-auto mb-4"></div>
          <p className="text-gray-300">Loading...</p>
        </div>
      </div>
    );
  }

  if (user) {
    if (appState.view === 'revenue-auditor') {
      return (
        <RevenueAuditor
          onBack={() => setAppState({ view: 'dashboard' })}
          onNavigateToResults={(analysisId) => setAppState({ view: 'results', analysisId })}
        />
      );
    }
    if (appState.view === 'results' && appState.analysisId) {
      return (
        <ResultsPage
          analysisId={appState.analysisId}
          onBack={() => setAppState({ view: 'dashboard' })}
        />
      );
    }
    if (appState.view === 'permit-predictor') {
      return <PermitPredictor />;
    }
    if (appState.view === 'permit-predictor-results' && appState.predictionId) {
      return <PermitPredictorResults />;
    }
    if (appState.view === 'si-dashboard') {
      return <SIDashboard />;
    }
    return <Dashboard onNavigateToRevenueAuditor={() => setAppState({ view: 'revenue-auditor' })} />;
  }

  if (appState.view === 'signup') {
    return <SignUp onNavigateToLogin={() => {
      window.history.pushState({}, '', '/login');
      setAppState({ view: 'login' });
    }} />;
  }

  if (appState.view === 'login') {
    return <Login onNavigateToSignUp={() => {
      window.history.pushState({}, '', '/signup');
      setAppState({ view: 'signup' });
    }} />;
  }

  if (appState.view === 'test') {
    return <TestPage />;
  }

  if (appState.view === 'test-gpt-vision') {
    return <TestGPTVision onBack={() => setAppState({ view: 'test' })} />;
  }

  if (appState.view === 'pricing') {
    return <Pricing />;
  }

  if (appState.view === 'diagnostic') {
    return <DiagnosticTest />;
  }

  if (appState.view === 'button-test') {
    return <ButtonTest />;
  }

  if (appState.view === 'test-sendgrid') {
    return <TestSendGrid />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a]">
      <div className="fixed top-4 right-4 z-50 flex gap-3">
        <button
          onClick={() => setAppState({ view: 'test' })}
          className="px-4 py-2 bg-[#1a1a2e] text-gray-300 font-semibold rounded-lg border border-[#00D9FF]/30 shadow-[0_0_15px_rgba(0,217,255,0.2)] hover:shadow-[0_0_25px_rgba(0,217,255,0.4)] transition hover:border-[#00FF88]/50 text-sm"
        >
          Test
        </button>
        <button
          onClick={() => {
            window.history.pushState({}, '', '/login');
            setAppState({ view: 'login' });
          }}
          className="px-6 py-2 bg-[#1a1a2e] text-[#00D9FF] font-bold rounded-lg shadow-[0_0_15px_rgba(0,217,255,0.3)] hover:shadow-[0_0_25px_rgba(0,217,255,0.5)] transition border-2 border-[#00D9FF]/50 hover:scale-105 transform"
        >
          Login
        </button>
        <button
          onClick={() => {
            window.history.pushState({}, '', '/signup');
            setAppState({ view: 'signup' });
          }}
          className="px-6 py-2 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold rounded-lg shadow-[0_0_20px_rgba(0,255,136,0.4)] hover:shadow-[0_0_30px_rgba(0,255,136,0.6)] transition hover:scale-105 transform"
        >
          Sign Up
        </button>
      </div>
      <LandingPage
        onNavigateToRevenueAuditor={() => {
          window.history.pushState({}, '', '/signup');
          setAppState({ view: 'signup' });
        }}
        onNavigateToPermitPredictor={() => {
          window.history.pushState({}, '', '/signup');
          setAppState({ view: 'signup' });
        }}
        onNavigateToPricing={() => {
          window.history.pushState({}, '', '/pricing');
          setAppState({ view: 'pricing' });
        }}
        onNavigateToSignUp={() => {
          window.history.pushState({}, '', '/signup');
          setAppState({ view: 'signup' });
        }}
      />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
