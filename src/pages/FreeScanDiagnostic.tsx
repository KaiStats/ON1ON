import React, { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function FreeScanDiagnostic() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const testFreeScan = async () => {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      // Use sample photos
      const photos = [
        {
          type: 'menu',
          url: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg'
        },
        {
          type: 'interior',
          url: 'https://images.pexels.com/photos/4253312/pexels-photo-4253312.jpeg'
        },
        {
          type: 'exterior',
          url: 'https://images.pexels.com/photos/5920742/pexels-photo-5920742.jpeg'
        }
      ];

      console.log('🧪 Testing free scan with sample photos...');

      const { data, error: funcError } = await supabase.functions.invoke('ai-free-scan', {
        body: {
          email: 'test@example.com',
          photos
        }
      });

      console.log('📡 Response:', data);

      if (funcError) {
        throw new Error(funcError.message);
      }

      setResult(data);
    } catch (err: any) {
      console.error('❌ Test failed:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Free Scan Diagnostic</h1>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Test AI Analysis</h2>
          <p className="text-gray-600 mb-4">
            This will test the free scan with sample food truck photos to see if the AI is analyzing them correctly.
          </p>

          <button
            onClick={testFreeScan}
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Testing...' : 'Run Test'}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
            <h3 className="text-red-800 font-semibold mb-2">Error</h3>
            <pre className="text-red-700 text-sm whitespace-pre-wrap">{error}</pre>
          </div>
        )}

        {result && (
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-xl font-semibold mb-4">Results</h3>

            {result.report?.model && (
              <div className="mb-4 p-4 bg-blue-50 rounded">
                <p className="font-semibold">AI Model Used: <span className="text-blue-600">{result.report.model}</span></p>
                {result.report.model === 'fallback-analysis' && (
                  <p className="text-red-600 mt-2">
                    ⚠️ Using fallback report! The AI API is not working. All scans will be identical.
                  </p>
                )}
                {result.report.model.includes('claude') && (
                  <p className="text-green-600 mt-2">
                    ✓ Using real AI vision analysis! Each scan should be unique.
                  </p>
                )}
              </div>
            )}

            <div className="mb-4">
              <h4 className="font-semibold mb-2">Total Annual Loss</h4>
              <p className="text-2xl font-bold text-red-600">
                ${result.report?.totalAnnualLoss?.toLocaleString()}
              </p>
            </div>

            <div className="mb-4">
              <h4 className="font-semibold mb-2">Efficiency Score</h4>
              <p className="text-2xl font-bold">{result.report?.efficiency_score}/100</p>
            </div>

            <div className="mb-4">
              <h4 className="font-semibold mb-2">Menu Items Detected</h4>
              <ul className="list-disc list-inside">
                {result.report?.sections?.menuItems?.map((item: string, i: number) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="mb-4">
              <h4 className="font-semibold mb-2">Revenue Leaks Found</h4>
              <p className="text-lg">{result.report?.leaks?.length || 0} issues identified</p>
              <div className="space-y-3 mt-3">
                {result.report?.leaks?.map((leak: any, i: number) => (
                  <div key={i} className="border-l-4 border-orange-500 pl-4 py-2">
                    <p className="font-semibold">{leak.issue}</p>
                    <p className="text-sm text-gray-600">{leak.explanation}</p>
                    <p className="text-sm font-semibold text-red-600">
                      Annual Loss: ${leak.annualLoss?.toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <details className="mt-6">
              <summary className="cursor-pointer font-semibold text-gray-700">View Full JSON Response</summary>
              <pre className="mt-4 p-4 bg-gray-100 rounded text-xs overflow-auto">
                {JSON.stringify(result, null, 2)}
              </pre>
            </details>
          </div>
        )}
      </div>
    </div>
  );
}
