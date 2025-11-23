import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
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
import EventBlueprint from './pages/EventBlueprint';
import MyReports from './pages/MyReports';
import AccountSettings from './pages/AccountSettings';
import Pricing from './pages/Pricing';
import DiagnosticTest from './pages/DiagnosticTest';
import ButtonTest from './pages/ButtonTest';

type View = 'landing' | 'signup' | 'login' | 'dashboard' | 'revenue-auditor' | 'results' | 'test' | 'test-gpt-vision' | 'permit-predictor' | 'permit-predictor-results' | 'event-blueprint' | 'my-reports' | 'account-settings' | 'pricing' | 'diagnostic' | 'button-test';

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
    if (path === '/permit-predictor') {
      return { view: 'permit-predictor' };
    }
    if (path.startsWith('/permit-predictor/results/')) {
      const predictionId = path.split('/').pop();
      return { view: 'permit-predictor-results', predictionId };
    }
    if (path === '/event-blueprint') {
      return { view: 'event-blueprint' };
    }
    if (path === '/my-reports') {
      return { view: 'my-reports' };
    }
    if (path === '/account-settings') {
      return { view: 'account-settings' };
    }
    return { view: 'landing' };
  });
  const { user, loading } = useAuth();

  useEffect(() => {
    if (user && (appState.view === 'login' || appState.view === 'signup')) {
      window.history.pushState({}, '', '/dashboard');
      setAppState({ view: 'dashboard' });
    }
  }, [user, appState.view]);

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
      <div className="min-h-screen bg-vegas-gradient flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-vegas-neon-green mx-auto mb-4 shadow-neon-green"></div>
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
      return <PermitPredictor
        onNavigateToDashboard={() => {
          window.history.pushState({}, '', '/dashboard');
          setAppState({ view: 'dashboard' });
        }}
        onNavigateToResults={(predictionId) => {
          window.history.pushState({}, '', `/permit-predictor/results/${predictionId}`);
          setAppState({ view: 'permit-predictor-results', predictionId });
        }}
      />;
    }
    if (appState.view === 'permit-predictor-results' && appState.predictionId) {
      return <PermitPredictorResults
        predictionId={appState.predictionId}
        onNavigateToDashboard={() => {
          window.history.pushState({}, '', '/dashboard');
          setAppState({ view: 'dashboard' });
        }}
        onNavigateToPermitPredictor={() => {
          window.history.pushState({}, '', '/permit-predictor');
          setAppState({ view: 'permit-predictor' });
        }}
      />;
    }
    if (appState.view === 'event-blueprint') {
      return <EventBlueprint
        onBack={() => {
          window.history.pushState({}, '', '/dashboard');
          setAppState({ view: 'dashboard' });
        }}
        onNavigateToPricing={() => {
          window.history.pushState({}, '', '/pricing');
          setAppState({ view: 'pricing' });
        }}
        onNavigateToLogin={() => {
          window.history.pushState({}, '', '/login');
          setAppState({ view: 'login' });
        }}
      />;
    }
    if (appState.view === 'my-reports') {
      return <MyReports
        onBack={() => {
          window.history.pushState({}, '', '/dashboard');
          setAppState({ view: 'dashboard' });
        }}
        onViewRevenueScan={(scanId) => {
          window.history.pushState({}, '', `/results/${scanId}`);
          setAppState({ view: 'results', analysisId: scanId });
        }}
        onViewPermitPrediction={(predictionId) => {
          window.history.pushState({}, '', `/permit-predictor/results/${predictionId}`);
          setAppState({ view: 'permit-predictor-results', predictionId });
        }}
      />;
    }
    if (appState.view === 'account-settings') {
      return <AccountSettings
        onBack={() => {
          window.history.pushState({}, '', '/dashboard');
          setAppState({ view: 'dashboard' });
        }}
      />;
    }
    return <Dashboard
      onNavigateToRevenueAuditor={() => setAppState({ view: 'revenue-auditor' })}
      onNavigateToPermitPredictor={() => {
        window.history.pushState({}, '', '/permit-predictor');
        setAppState({ view: 'permit-predictor' });
      }}
      onNavigateToEventBlueprint={() => {
        window.history.pushState({}, '', '/event-blueprint');
        setAppState({ view: 'event-blueprint' });
      }}
      onNavigateToMyReports={() => {
        window.history.pushState({}, '', '/my-reports');
        setAppState({ view: 'my-reports' });
      }}
      onNavigateToAccountSettings={() => {
        window.history.pushState({}, '', '/account-settings');
        setAppState({ view: 'account-settings' });
      }}
      onNavigateToPricing={() => {
        window.history.pushState({}, '', '/pricing');
        setAppState({ view: 'pricing' });
      }}
    />;
  }

  if (appState.view === 'signup') {
    return <SignUp
      onNavigateToLogin={() => {
        window.history.pushState({}, '', '/login');
        setAppState({ view: 'login' });
      }}
      onNavigateToDashboard={() => {
        window.history.pushState({}, '', '/dashboard');
        setAppState({ view: 'dashboard' });
      }}
    />;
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
    return <Pricing
      onNavigateToSignup={() => {
        window.history.pushState({}, '', '/signup');
        setAppState({ view: 'signup' });
      }}
      onNavigateToLogin={() => {
        window.history.pushState({}, '', '/login');
        setAppState({ view: 'login' });
      }}
    />;
  }

  if (appState.view === 'diagnostic') {
    return <DiagnosticTest />;
  }

  if (appState.view === 'button-test') {
    return <ButtonTest />;
  }

  return (
    <div className="min-h-screen bg-vegas-gradient">
      <div className="fixed top-4 right-4 z-50 flex gap-3">
        {import.meta.env.DEV && (
          <button
            onClick={() => setAppState({ view: 'test' })}
            className="px-4 py-2 bg-vegas-dark-deep text-gray-300 font-semibold rounded-lg border border-vegas-neon-cyan/30 shadow-neon-cyan hover:shadow-neon-green transition hover:border-vegas-neon-green/50 text-sm"
          >
            Test
          </button>
        )}
        <button
          onClick={() => {
            window.history.pushState({}, '', '/login');
            setAppState({ view: 'login' });
          }}
          className="px-6 py-2 bg-vegas-dark-deep text-vegas-neon-cyan font-bold rounded-lg shadow-neon-cyan hover:shadow-neon-green transition border-2 border-vegas-neon-cyan/50 hover:scale-105 transform"
        >
          Login
        </button>
        <button
          onClick={() => {
            window.history.pushState({}, '', '/signup');
            setAppState({ view: 'signup' });
          }}
          className="px-6 py-2 bg-gradient-to-r from-vegas-neon-green to-vegas-neon-cyan text-black font-bold rounded-lg shadow-neon-green hover:shadow-neon-cyan transition hover:scale-105 transform animate-glow"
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