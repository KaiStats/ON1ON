import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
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
    { name: 'Referral System Tables', status: 'pending' },
    { name: 'Storage Buckets', status: 'pending' },
    { name: 'Stripe Configuration', status: 'pending' },
    { name: 'Edge Functions', status: 'pending' },
    { name: 'Edge Function API Keys', status: 'pending' },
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
      STRIPE_KEY: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY,
      // AI keys now server-side only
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
        updateTest('Database Tables', 'passed', `All ${tables.length} core tables accessible`);
      } else {
        updateTest('Database Tables', 'failed',
          `Cannot access: ${failedTables.join(', ')}`,
          'Check database migrations and RLS policies');
      }
    } catch (error: any) {
      updateTest('Database Tables', 'failed', error.message);
    }

    // Test 5: Referral System Tables
    updateTest('Referral System Tables', 'running');
    try {
      const referralTables = ['referral_codes', 'referrals', 'referral_payouts'];
      const results = await Promise.all(
        referralTables.map(table =>
          supabase.from(table).select('count').limit(1)
        )
      );

      const failedTables = results
        .map((result, index) => result.error ? referralTables[index] : null)
        .filter(Boolean);

      if (failedTables.length === 0) {
        updateTest('Referral System Tables', 'passed', `All ${referralTables.length} referral tables accessible`);
      } else {
        updateTest('Referral System Tables', 'failed',
          `Cannot access: ${failedTables.join(', ')}`,
          'Check referral program migration is deployed');
      }
    } catch (error: any) {
      updateTest('Referral System Tables', 'failed', error.message);
    }

    // Test 6: Storage Buckets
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

    // Test 7: Stripe Configuration
    updateTest('Stripe Configuration', 'running');
    await new Promise(resolve => setTimeout(resolve, 300));
    const stripeKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
    if (stripeKey && stripeKey.startsWith('pk_')) {
      updateTest('Stripe Configuration', 'passed', 'Stripe publishable key configured');
    } else {
      updateTest('Stripe Configuration', 'failed', 'Invalid or missing Stripe key',
        'Add VITE_STRIPE_PUBLISHABLE_KEY to environment variables');
    }

    // Test 8: Edge Functions
    updateTest('Edge Functions', 'running');
    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

      const response = await fetch(`${supabaseUrl}/functions/v1/ai-revenue-analysis`, {
        method: 'OPTIONS',
        headers: {
          'Authorization': `Bearer ${anonKey}`,
        },
      });

      if (response.ok || response.status === 204) {
        updateTest('Edge Functions', 'passed', 'Edge Functions are accessible',
          'AI Revenue Analysis function is deployed and responding');
      } else {
        updateTest('Edge Functions', 'failed', `HTTP ${response.status}: ${response.statusText}`,
          'Edge Function may not be deployed or configured correctly');
      }
    } catch (error: any) {
      updateTest('Edge Functions', 'failed', error.message,
        'Check if Edge Functions are deployed in Supabase dashboard');
    }

    // Test 9: Edge Function API Keys
    updateTest('Edge Function API Keys', 'running');
    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

      // Try to call the function with minimal data to see if API keys are configured
      const response = await fetch(`${supabaseUrl}/functions/v1/ai-revenue-analysis`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${anonKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          photos: [],
          userData: {
            businessType: 'test',
            location: 'test'
          }
        }),
      });

      const data = await response.json();

      if (data.error && data.error.includes('Missing required API keys')) {
        updateTest('Edge Function API Keys', 'failed', 'API keys not configured in Edge Functions',
          'Go to Supabase Dashboard > Edge Functions > Manage secrets and add: CLAUDE_API_KEY, OPENAI_API_KEY, BRAVE_API_KEY, TAVILY_API_KEY');
      } else if (data.error) {
        updateTest('Edge Function API Keys', 'passed', 'API keys are configured (test returned different error)',
          `Edge Function responded: ${data.error}`);
      } else {
        updateTest('Edge Function API Keys', 'passed', 'API keys are properly configured',
          'All AI services are accessible via Edge Functions');
      }
    } catch (error: any) {
      updateTest('Edge Function API Keys', 'failed', error.message,
        'Unable to test API keys - ensure Edge Function is deployed first');
    }

    setIsRunning(false);
  };

  useEffect(() => {
    runDiagnostics();
  }, []);

  const getStatusIcon = (status: TestResult['status']) => {
    switch (status) {
      case 'running':
        return <Loader2 className="w-5 h-5 text-[#00D9FF] animate-spin" />;
      case 'passed':
        return <CheckCircle2 className="w-5 h-5 text-[#00FF88]" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-[#FF006E]" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-500" />;
    }
  };

  const passedCount = tests.filter(t => t.status === 'passed').length;
  const failedCount = tests.filter(t => t.status === 'failed').length;
  const totalTests = tests.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-lg shadow-[0_0_40px_rgba(0,217,255,0.2)] border border-[#00D9FF]/30 p-8">
          <h1 className="text-3xl font-bold text-white mb-2">System Diagnostics</h1>
          <p className="text-gray-300 mb-8">
            Comprehensive test of all system components and integrations
          </p>

          <div className="mb-8 grid grid-cols-3 gap-4">
            <div className="bg-[#00FF88]/10 border border-[#00FF88]/50 rounded-lg p-4">
              <div className="text-2xl font-bold text-[#00FF88]">{passedCount}</div>
              <div className="text-sm text-gray-400">Passed</div>
            </div>
            <div className="bg-[#FF006E]/10 border border-[#FF006E]/50 rounded-lg p-4">
              <div className="text-2xl font-bold text-[#FF006E]">{failedCount}</div>
              <div className="text-sm text-gray-400">Failed</div>
            </div>
            <div className="bg-[#00D9FF]/10 border border-[#00D9FF]/50 rounded-lg p-4">
              <div className="text-2xl font-bold text-[#00D9FF]">{totalTests}</div>
              <div className="text-sm text-gray-400">Total Tests</div>
            </div>
          </div>

          <div className="space-y-4">
            {tests.map((test) => (
              <div
                key={test.name}
                className="bg-[#0a0a0a] border border-[#00D9FF]/30 rounded-lg p-4 hover:border-[#00FF88]/50 hover:shadow-[0_0_20px_rgba(0,217,255,0.2)] transition-all"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">{getStatusIcon(test.status)}</div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-semibold text-white">{test.name}</h3>
                      <span className={`text-xs px-2 py-1 rounded ${
                        test.status === 'passed' ? 'bg-[#00FF88]/20 text-[#00FF88] border border-[#00FF88]/50' :
                        test.status === 'failed' ? 'bg-[#FF006E]/20 text-[#FF006E] border border-[#FF006E]/50' :
                        test.status === 'running' ? 'bg-[#00D9FF]/20 text-[#00D9FF] border border-[#00D9FF]/50' :
                        'bg-gray-800 text-gray-400 border border-gray-700'
                      }`}>
                        {test.status}
                      </span>
                    </div>
                    {test.message && (
                      <p className="text-sm text-gray-400 mb-2">{test.message}</p>
                    )}
                    {test.details && (
                      <p className="text-xs text-gray-500 bg-[#00D9FF]/10 p-2 rounded border border-[#00D9FF]/30">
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
              className="px-6 py-3 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold rounded-lg hover:shadow-[0_0_30px_rgba(0,255,136,0.6)] disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105"
            >
              {isRunning ? 'Running Tests...' : 'Run Tests Again'}
            </button>
            <a
              href="/"
              className="px-6 py-3 bg-[#1a1a2e] text-gray-300 border border-[#00D9FF]/30 font-semibold rounded-lg hover:bg-[#0a0a0a] hover:border-[#00FF88]/50 transition-all"
            >
              Back to Home
            </a>
          </div>

          {failedCount === 0 && passedCount === totalTests && (
            <div className="mt-6 bg-[#00FF88]/10 border border-[#00FF88] rounded-lg p-4">
              <div className="flex items-center gap-2 text-[#00FF88]">
                <CheckCircle2 className="w-5 h-5" />
                <span className="font-semibold">All Systems Operational!</span>
              </div>
              <p className="text-sm text-gray-300 mt-1">
                Your application is fully configured and ready for testing.
              </p>
            </div>
          )}
        </div>

        <div className="mt-8 bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-lg shadow-[0_0_40px_rgba(0,217,255,0.2)] border border-[#00D9FF]/30 p-8">
          <h2 className="text-2xl font-bold text-white mb-4">Manual Testing Checklist</h2>

          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-[#00FF88] mb-2">Revenue Leak Auditor</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>✓ Navigate to Revenue Leak Auditor</li>
                <li>✓ Upload 3 photos (menu, interior, exterior)</li>
                <li>✓ Click "Start Analysis" button</li>
                <li>✓ Watch loading screen with progress</li>
                <li>✓ Verify results page shows leaks and recommendations</li>
                <li>✓ Test "Get Full Report" payment flow</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-[#00D9FF] mb-2">AI Permit Predictor</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>✓ Navigate to AI Permit Predictor</li>
                <li>✓ Fill out venue information form</li>
                <li>✓ Upload venue photos</li>
                <li>✓ Click "Analyze My Venue" button</li>
                <li>✓ Verify prediction results appear</li>
                <li>✓ Check recommendations are displayed</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-[#FF6B35] mb-2">Event Compliance Blueprint</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>✓ Navigate to pricing page</li>
                <li>✓ Find Event Compliance Blueprint card</li>
                <li>✓ Click "Get Started" button</li>
                <li>✓ Test payment flow (use Stripe test card: 4242 4242 4242 4242)</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-[#00FF88] mb-2">Authentication</h3>
              <ul className="space-y-2 text-sm text-gray-400">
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
              <h3 className="text-lg font-semibold text-[#00D9FF] mb-2">Navigation & UI</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>✓ Test all header navigation links</li>
                <li>✓ Test all footer links</li>
                <li>✓ Test pricing page buttons</li>
                <li>✓ Test responsive design (mobile, tablet, desktop)</li>
                <li>✓ Verify all images load correctly</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-[#FF6B35] mb-2">Referral Program (NEW)</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>✓ Sign up for a new account</li>
                <li>✓ Check dashboard for "Earn $500/referral" button</li>
                <li>✓ Navigate to /referrals page</li>
                <li>✓ Verify your unique referral code is displayed</li>
                <li>✓ Copy referral link and test in new browser</li>
                <li>✓ Check referral stats update correctly</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-[#00FF88] mb-2">Why ON1ON Page (NEW)</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>✓ Navigate to /why-on1on</li>
                <li>✓ Verify feature comparison table displays</li>
                <li>✓ Test interactive comparison toggles</li>
                <li>✓ Check all CTA buttons work</li>
                <li>✓ Verify mobile responsiveness</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
