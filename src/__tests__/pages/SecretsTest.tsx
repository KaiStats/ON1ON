import { useState } from 'react';
import { CheckCircle, XCircle, Loader2, AlertCircle } from 'lucide-react';

interface TestResult {
  name: string;
  status: 'pending' | 'success' | 'error' | 'warning';
  message: string;
  details?: string;
}

export default function SecretsTest() {
  const [results, setResults] = useState<TestResult[]>([]);
  const [testing, setTesting] = useState(false);

  const updateResult = (name: string, status: TestResult['status'], message: string, details?: string) => {
    setResults(prev => {
      const filtered = prev.filter(r => r.name !== name);
      return [...filtered, { name, status, message, details }];
    });
  };

  const testStripeCheckout = async () => {
    updateResult('Stripe Checkout', 'pending', 'Testing...');
    try {
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/stripe-checkout`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priceId: import.meta.env.VITE_STRIPE_PRICE_STARTER_MONTHLY,
          successUrl: 'https://on1on.live/success',
          cancelUrl: 'https://on1on.live/pricing',
        }),
      });

      if (response.ok) {
        updateResult('Stripe Checkout', 'success', 'STRIPE_SECRET_KEY is configured');
      } else {
        const error = await response.text();
        updateResult('Stripe Checkout', 'error', 'STRIPE_SECRET_KEY may be missing', error);
      }
    } catch (error: any) {
      updateResult('Stripe Checkout', 'error', 'Failed to connect', error.message);
    }
  };

  const testResendEmail = async () => {
    updateResult('Resend Email', 'pending', 'Testing...');
    try {
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/demo-inquiry`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: 'Test User',
          email: 'test@example.com',
          question: 'API test - please ignore',
        }),
      });

      if (response.ok) {
        updateResult('Resend Email', 'success', 'RESEND_API_KEY is configured');
      } else {
        const error = await response.text();
        if (error.includes('RESEND_API_KEY')) {
          updateResult('Resend Email', 'error', 'RESEND_API_KEY is missing', error);
        } else {
          updateResult('Resend Email', 'warning', 'May need configuration', error);
        }
      }
    } catch (error: any) {
      updateResult('Resend Email', 'error', 'Failed to connect', error.message);
    }
  };

  const testFrontendEnv = () => {
    updateResult('Frontend Env', 'pending', 'Checking...');

    const checks = {
      stripePublishable: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY,
      supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
      supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY,
      calendlyUrl: import.meta.env.VITE_CALENDLY_URL,
      appUrl: import.meta.env.VITE_APP_URL,
    };

    const missing = Object.entries(checks)
      .filter(([_, value]) => !value)
      .map(([key]) => key);

    if (missing.length === 0) {
      updateResult('Frontend Env', 'success', 'All frontend vars configured',
        Object.entries(checks).map(([k, v]) => `${k}: ${String(v).slice(0, 30)}...`).join('\n'));
    } else {
      updateResult('Frontend Env', 'error', 'Missing frontend vars', missing.join(', '));
    }
  };

  const runAllTests = async () => {
    setTesting(true);
    setResults([]);

    testFrontendEnv();

    await testStripeCheckout();
    await testResendEmail();

    setTesting(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Secrets Configuration Test</h1>
          <p className="text-gray-400">
            Test your Supabase secrets and environment variables
          </p>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <button
            onClick={runAllTests}
            disabled={testing}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 px-6 py-3 rounded-lg font-semibold transition flex items-center gap-2"
          >
            {testing ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Testing...
              </>
            ) : (
              'Run All Tests'
            )}
          </button>
        </div>

        {results.length > 0 && (
          <div className="space-y-4">
            {results.map((result) => (
              <div
                key={result.name}
                className={`bg-gray-800 rounded-lg p-6 border-l-4 ${
                  result.status === 'success'
                    ? 'border-green-500'
                    : result.status === 'error'
                    ? 'border-red-500'
                    : result.status === 'warning'
                    ? 'border-yellow-500'
                    : 'border-gray-500'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="mt-1">
                    {result.status === 'success' && (
                      <CheckCircle className="text-green-500" size={24} />
                    )}
                    {result.status === 'error' && (
                      <XCircle className="text-red-500" size={24} />
                    )}
                    {result.status === 'warning' && (
                      <AlertCircle className="text-yellow-500" size={24} />
                    )}
                    {result.status === 'pending' && (
                      <Loader2 className="text-gray-400 animate-spin" size={24} />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold mb-1">{result.name}</h3>
                    <p className="text-gray-300 mb-2">{result.message}</p>
                    {result.details && (
                      <pre className="text-xs bg-gray-900 p-3 rounded overflow-x-auto text-gray-400 whitespace-pre-wrap">
                        {result.details}
                      </pre>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 bg-blue-900/20 border border-blue-700 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-3 flex items-center gap-2">
            <AlertCircle size={20} />
            What This Tests
          </h2>
          <ul className="space-y-2 text-gray-300">
            <li><strong>Frontend Env:</strong> Checks all VITE_ variables in .env</li>
            <li><strong>Stripe Checkout:</strong> Tests STRIPE_SECRET_KEY in Supabase</li>
            <li><strong>Resend Email:</strong> Tests RESEND_API_KEY in Supabase</li>
          </ul>
          <p className="mt-4 text-sm text-gray-400">
            Note: AI secrets (CLAUDE_API_KEY, OPENAI_API_KEY, etc.) can only be tested
            by running a full revenue analysis with photos.
          </p>
        </div>

        <div className="mt-6 bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-3">Configure Secrets</h2>
          <p className="text-gray-400 mb-4">
            Add missing secrets in your Supabase dashboard:
          </p>
          <a
            href="https://supabase.com/dashboard/project/qtvidboiibsercysvdhq/settings/functions"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-green-600 hover:bg-green-700 px-6 py-3 rounded-lg font-semibold transition"
          >
            Open Supabase Secrets →
          </a>
        </div>
      </div>
    </div>
  );
}
