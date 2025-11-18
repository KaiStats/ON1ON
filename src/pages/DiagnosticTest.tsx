import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { CheckCircle2, XCircle, Loader2, AlertCircle } from 'lucide-react';

interface TestResult {
  name: string;
  status: 'pending' | 'running' | 'passed' | 'failed';
  message?: string;
  details?: string;
}

export default function DiagnosticTest() {
  const { user } = useAuth();
  const [tests, setTests] = useState<TestResult[]>([
    { name: 'Environment Variables', status: 'pending' },
    { name: 'Supabase Connection', status: 'pending' },
    { name: 'Authentication System', status: 'pending' },
    { name: 'Database Tables', status: 'pending' },
    { name: 'Storage Buckets', status: 'pending' },
    { name: 'Stripe Configuration', status: 'pending' },
    { name: 'API Keys', status: 'pending' },
  ]);
  const [isRunning, setIsRunning] = useState(false);

  const updateTest = (name: string, status: TestResult['status'], message?: string, details?: string) => {
    setTests(prev => prev.map(test =>
      test.name === name ? { ...test, status, message, details } : test
    ));
  };

  const runDiagnostics = async () => {
    setIsRunning(true);

    // Test 1: Environment Variables
    updateTest('Environment Variables', 'running');
    await new Promise(resolve => setTimeout(resolve, 500));
    const envVars = {
      SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL,
      SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY,
      ANTHROPIC_API_KEY: import.meta.env.VITE_ANTHROPIC_API_KEY,
      OPENAI_API_KEY: import.meta.env.VITE_OPENAI_API_KEY,
      STRIPE_KEY: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY,
    };
    const missingEnvVars = Object.entries(envVars).filter(([_, value]) => !value).map(([key]) => key);

    if (missingEnvVars.length === 0) {
      updateTest('Environment Variables', 'passed', 'All required environment variables are set');
    } else {
      updateTest('Environment Variables', 'failed', `Missing: ${missingEnvVars.join(', ')}`,
        'Add missing variables in Netlify Site Settings > Environment Variables');
    }

    // Test 2: Supabase Connection
    updateTest('Supabase Connection', 'running');
    try {
      const { data, error } = await supabase.from('users').select('count').limit(1);
      if (error) throw error;
      updateTest('Supabase Connection', 'passed', 'Successfully connected to Supabase');
    } catch (error: any) {
      updateTest('Supabase Connection', 'failed', error.message,
        'Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY');
    }

    // Test 3: Authentication System
    updateTest('Authentication System', 'running');
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error) throw error;

      if (session) {
        updateTest('Authentication System', 'passed', `Logged in as: ${session.user.email}`);
      } else {
        updateTest('Authentication System', 'passed', 'Auth system working (not logged in)',
          'Test signup/login flows manually');
      }
    } catch (error: any) {
      updateTest('Authentication System', 'failed', error.message);
    }

    // Test 4: Database Tables
    updateTest('Database Tables', 'running');
    try {
      const tables = ['users', 'purchases', 'revenue_scans', 'permit_predictions'];
      const results = await Promise.all(
        tables.map(table =>
          supabase.from(table).select('count').limit(1)
        )
      );

      const failedTables = results
        .map((result, index) => result.error ? tables[index] : null)
        .filter(Boolean);

      if (failedTables.length === 0) {
        updateTest('Database Tables', 'passed', `All ${tables.length} tables accessible`);
      } else {
        updateTest('Database Tables', 'failed',
          `Cannot access: ${failedTables.join(', ')}`,
          'Check database migrations and RLS policies');
      }
    } catch (error: any) {
      updateTest('Database Tables', 'failed', error.message);
    }

    // Test 5: Storage Buckets
    updateTest('Storage Buckets', 'running');
    try {
      const { data, error } = await supabase.storage.listBuckets();
      if (error) throw error;

      const hasImagesBucket = data.some(bucket => bucket.name === 'images');
      if (hasImagesBucket) {
        updateTest('Storage Buckets', 'passed', 'Images bucket configured');
      } else {
        updateTest('Storage Buckets', 'failed', 'Images bucket not found',
          'Run storage migration to create bucket');
      }
    } catch (error: any) {
      updateTest('Storage Buckets', 'failed', error.message);
    }

    // Test 6: Stripe Configuration
    updateTest('Stripe Configuration', 'running');
    await new Promise(resolve => setTimeout(resolve, 300));
    const stripeKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
    if (stripeKey && stripeKey.startsWith('pk_')) {
      updateTest('Stripe Configuration', 'passed', 'Stripe publishable key configured');
    } else {
      updateTest('Stripe Configuration', 'failed', 'Invalid or missing Stripe key',
        'Add VITE_STRIPE_PUBLISHABLE_KEY to environment variables');
    }

    // Test 7: API Keys
    updateTest('API Keys', 'running');
    await new Promise(resolve => setTimeout(resolve, 300));
    const apiKeys = {
      anthropic: !!import.meta.env.VITE_ANTHROPIC_API_KEY,
      openai: !!import.meta.env.VITE_OPENAI_API_KEY,
    };
    const hasAllKeys = apiKeys.anthropic && apiKeys.openai;

    if (hasAllKeys) {
      updateTest('API Keys', 'passed', 'All AI API keys configured');
    } else {
      const missing = Object.entries(apiKeys)
        .filter(([_, present]) => !present)
        .map(([key]) => key);
      updateTest('API Keys', 'failed', `Missing: ${missing.join(', ')}`,
        'AI features will not work without API keys');
    }

    setIsRunning(false);
  };

  useEffect(() => {
    runDiagnostics();
  }, []);

  const getStatusIcon = (status: TestResult['status']) => {
    switch (status) {
      case 'running':
        return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />;
      case 'passed':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-400" />;
    }
  };

  const passedCount = tests.filter(t => t.status === 'passed').length;
  const failedCount = tests.filter(t => t.status === 'failed').length;
  const totalTests = tests.length;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">System Diagnostics</h1>
          <p className="text-gray-600 mb-8">
            Comprehensive test of all system components and integrations
          </p>

          <div className="mb-8 grid grid-cols-3 gap-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="text-2xl font-bold text-green-700">{passedCount}</div>
              <div className="text-sm text-green-600">Passed</div>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="text-2xl font-bold text-red-700">{failedCount}</div>
              <div className="text-sm text-red-600">Failed</div>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="text-2xl font-bold text-blue-700">{totalTests}</div>
              <div className="text-sm text-blue-600">Total Tests</div>
            </div>
          </div>

          <div className="space-y-4">
            {tests.map((test) => (
              <div
                key={test.name}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">{getStatusIcon(test.status)}</div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-semibold text-gray-900">{test.name}</h3>
                      <span className={`text-xs px-2 py-1 rounded ${
                        test.status === 'passed' ? 'bg-green-100 text-green-700' :
                        test.status === 'failed' ? 'bg-red-100 text-red-700' :
                        test.status === 'running' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {test.status}
                      </span>
                    </div>
                    {test.message && (
                      <p className="text-sm text-gray-600 mb-2">{test.message}</p>
                    )}
                    {test.details && (
                      <p className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
                        💡 {test.details}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex gap-4">
            <button
              onClick={runDiagnostics}
              disabled={isRunning}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isRunning ? 'Running Tests...' : 'Run Tests Again'}
            </button>
            <a
              href="/"
              className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Back to Home
            </a>
          </div>

          {failedCount === 0 && passedCount === totalTests && (
            <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center gap-2 text-green-800">
                <CheckCircle2 className="w-5 h-5" />
                <span className="font-semibold">All Systems Operational!</span>
              </div>
              <p className="text-sm text-green-700 mt-1">
                Your application is fully configured and ready for testing.
              </p>
            </div>
          )}
        </div>

        <div className="mt-8 bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Manual Testing Checklist</h2>

          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Revenue Leak Auditor</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>✓ Navigate to Revenue Leak Auditor</li>
                <li>✓ Upload 3 photos (menu, interior, exterior)</li>
                <li>✓ Click "Start Analysis" button</li>
                <li>✓ Watch loading screen with progress</li>
                <li>✓ Verify results page shows leaks and recommendations</li>
                <li>✓ Test "Get Full Report" payment flow</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">AI Permit Predictor</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>✓ Navigate to AI Permit Predictor</li>
                <li>✓ Fill out venue information form</li>
                <li>✓ Upload venue photos</li>
                <li>✓ Click "Analyze My Venue" button</li>
                <li>✓ Verify prediction results appear</li>
                <li>✓ Check recommendations are displayed</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Event Compliance Blueprint</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>✓ Navigate to pricing page</li>
                <li>✓ Find Event Compliance Blueprint card</li>
                <li>✓ Click "Get Started" button</li>
                <li>✓ Test payment flow (use Stripe test card: 4242 4242 4242 4242)</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Authentication</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>✓ Click "Sign Up" button</li>
                <li>✓ Create new account with email/password</li>
                <li>✓ Verify redirect to dashboard</li>
                <li>✓ Click "Log Out" button</li>
                <li>✓ Click "Log In" button</li>
                <li>✓ Log in with credentials</li>
                <li>✓ Verify protected routes work</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Navigation & UI</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>✓ Test all header navigation links</li>
                <li>✓ Test all footer links</li>
                <li>✓ Test pricing page buttons</li>
                <li>✓ Test responsive design (mobile, tablet, desktop)</li>
                <li>✓ Verify all images load correctly</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
