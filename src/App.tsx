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

type View = 'landing' | 'signup' | 'login' | 'dashboard' | 'revenue-auditor' | 'results' | 'test' | 'test-gpt-vision' | 'permit-predictor' | 'permit-predictor-results' | 'pricing' | 'diagnostic' | 'button-test';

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
      return <PermitPredictor />;
    }
    if (appState.view === 'permit-predictor-results' && appState.predictionId) {
      return <PermitPredictorResults />;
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

  return (
    <div className="min-h-screen bg-vegas-gradient">
      <div className="fixed top-4 right-4 z-50 flex gap-3">
        <button
          onClick={() => setAppState({ view: 'test' })}
          className="px-4 py-2 bg-vegas-dark-deep text-gray-300 font-semibold rounded-lg border border-vegas-neon-cyan/30 shadow-neon-cyan hover:shadow-neon-green transition hover:border-vegas-neon-green/50 text-sm"
        >
          Test
        </button>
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

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import { SubscriptionStatus } from './components/SubscriptionStatus';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Products } from './pages/Products';
import { Success } from './pages/Success';
import { Truck, BarChart3, FileCheck, Calendar, Crown } from 'lucide-react';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function Dashboard() {
  const { user, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Truck className="w-8 h-8 text-blue-600 mr-3" />
              <h1 className="text-xl font-bold text-gray-900">ON1ON.live</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Welcome, {user?.email}</span>
              <button
                onClick={signOut}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Subscription Status */}
        <div className="mb-8">
          <SubscriptionStatus />
        </div>

        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Food Truck Empire Builder
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            AI-powered tools to maximize your food truck revenue, streamline permits, and dominate Vegas events
          </p>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <BarChart3 className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Revenue Leak Auditor</h3>
            <p className="text-gray-600 text-sm mb-4">
              AI-powered photo analysis that finds $5K-$15K in hidden revenue opportunities
            </p>
            <div className="text-2xl font-bold text-green-600">$197</div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <FileCheck className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Permit Predictor</h3>
            <p className="text-gray-600 text-sm mb-4">
              Calculate your permit approval odds before applying. Saves $300+ in rejection fees
            </p>
            <div className="text-2xl font-bold text-blue-600">$297</div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Event Blueprint</h3>
            <p className="text-gray-600 text-sm mb-4">
              Auto-generated applications for 40+ Vegas events. Get into premium festivals
            </p>
            <div className="text-2xl font-bold text-purple-600">$247</div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow border-2 border-yellow-400">
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mb-4">
              <Crown className="w-6 h-6 text-yellow-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Empire Starter Bundle</h3>
            <p className="text-gray-600 text-sm mb-4">
              All 3 products - Revenue Auditor + Permit Predictor + Event Blueprint. Save $144!
            </p>
            <div className="text-2xl font-bold text-yellow-600">$597</div>
            <div className="text-sm text-gray-500 line-through">$741</div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <a
            href="/products"
            className="inline-flex items-center px-8 py-4 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
          >
            View All Products
          </a>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/products" element={<Products />} />
          <Route path="/success" element={<Success />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/*"
            element={
              <AppContent />
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;