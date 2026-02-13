import { useState } from 'react';
import { AlertCircle, CheckCircle, Loader2, Copy } from 'lucide-react';

export default function EdgeFunctionTest() {
  const [testResults, setTestResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const runTests = async () => {
    setLoading(true);
    setTestResults(null);
    const results: any = {
      timestamp: new Date().toISOString(),
      tests: {},
    };

    // Test 1: Environment variables
    results.tests.environment = {
      name: 'Environment Variables',
      url: import.meta.env.VITE_SUPABASE_URL ? 'SET' : 'MISSING',
      key: import.meta.env.VITE_SUPABASE_ANON_KEY ? 'SET' : 'MISSING',
      passed: !!(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY),
    };

    // Test 2: OPTIONS request (preflight)
    try {
      const optionsResponse = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-free-scan`,
        {
          method: 'OPTIONS',
          headers: {
            'Access-Control-Request-Method': 'POST',
            'Access-Control-Request-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
          },
        }
      );
      results.tests.preflight = {
        name: 'Preflight (OPTIONS) Request',
        status: optionsResponse.status,
        corsHeaders: {
          'Access-Control-Allow-Origin': optionsResponse.headers.get('Access-Control-Allow-Origin'),
          'Access-Control-Allow-Methods': optionsResponse.headers.get('Access-Control-Allow-Methods'),
          'Access-Control-Allow-Headers': optionsResponse.headers.get('Access-Control-Allow-Headers'),
        },
        passed: optionsResponse.status === 200,
      };
    } catch (err: any) {
      results.tests.preflight = {
        name: 'Preflight (OPTIONS) Request',
        error: err.message,
        passed: false,
      };
    }

    // Test 3: POST request with minimal valid data
    try {
      const postResponse = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-free-scan`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            'X-Client-Info': 'supabase-js/2.57.4',
            'Apikey': import.meta.env.VITE_SUPABASE_ANON_KEY || '',
          },
          body: JSON.stringify({
            email: 'test@example.com',
            photos: [
              { url: 'https://via.placeholder.com/150', type: 'menu' },
              { url: 'https://via.placeholder.com/150', type: 'interior' },
              { url: 'https://via.placeholder.com/150', type: 'exterior' },
            ],
          }),
        }
      );

      const responseText = await postResponse.text();
      let responseData;
      try {
        responseData = JSON.parse(responseText);
      } catch {
        responseData = { raw: responseText };
      }

      results.tests.post = {
        name: 'POST Request to ai-free-scan',
        status: postResponse.status,
        statusText: postResponse.statusText,
        response: responseData,
        passed: postResponse.ok || postResponse.status < 500, // Accept client errors (400s)
      };
    } catch (err: any) {
      results.tests.post = {
        name: 'POST Request to ai-free-scan',
        error: err.message,
        type: err.name,
        passed: false,
      };
    }

    // Test 4: Network connectivity
    try {
      const pingResponse = await fetch('https://api.github.com', { method: 'HEAD' });
      results.tests.network = {
        name: 'Network Connectivity',
        status: pingResponse.status,
        passed: true,
      };
    } catch (err: any) {
      results.tests.network = {
        name: 'Network Connectivity',
        error: err.message,
        passed: false,
      };
    }

    setTestResults(results);
    setLoading(false);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(JSON.stringify(testResults, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Edge Function Diagnostics</h1>

          <button
            onClick={runTests}
            disabled={loading}
            className="mb-8 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Running Tests...
              </>
            ) : (
              'Run Diagnostics'
            )}
          </button>

          {testResults && (
            <div className="space-y-6">
              <div className="flex gap-2 mb-6">
                <button
                  onClick={copyToClipboard}
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg flex items-center gap-2 text-sm"
                >
                  <Copy className="w-4 h-4" />
                  {copied ? 'Copied!' : 'Copy Results'}
                </button>
              </div>

              {Object.entries(testResults.tests).map(([key, test]: [string, any]) => (
                <div
                  key={key}
                  className={`p-6 rounded-lg border-2 ${
                    test.passed
                      ? 'bg-green-50 border-green-200'
                      : 'bg-red-50 border-red-200'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-3">
                    {test.passed ? (
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    ) : (
                      <AlertCircle className="w-6 h-6 text-red-600" />
                    )}
                    <h3 className="text-lg font-semibold text-gray-900">{test.name}</h3>
                  </div>

                  <pre className="bg-gray-900 text-green-400 p-4 rounded text-xs overflow-auto max-h-48">
                    {JSON.stringify(test, null, 2)}
                  </pre>

                  {test.error && (
                    <div className="mt-3 p-3 bg-red-100 border border-red-300 rounded text-red-800 text-sm">
                      <strong>Error:</strong> {test.error}
                    </div>
                  )}

                  {test.type && (
                    <div className="mt-2 text-sm text-gray-600">
                      <strong>Error Type:</strong> {test.type}
                    </div>
                  )}
                </div>
              ))}

              <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-semibold text-blue-900 mb-3">What These Tests Mean:</h4>
                <ul className="space-y-2 text-sm text-blue-800">
                  <li>
                    <strong>Environment Variables:</strong> Checks if Supabase URL and API key are
                    configured
                  </li>
                  <li>
                    <strong>Preflight Request:</strong> Verifies CORS headers are properly returned
                  </li>
                  <li>
                    <strong>POST Request:</strong> Tests actual function invocation
                  </li>
                  <li>
                    <strong>Network Connectivity:</strong> Checks if your network can reach external
                    APIs
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
