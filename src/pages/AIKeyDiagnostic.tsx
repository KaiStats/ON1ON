import { useState } from 'react';
import { CheckCircle, XCircle, AlertCircle, Key, Loader2 } from 'lucide-react';

export default function AIKeyDiagnostic() {
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<any>(null);

  const checkAPIKey = async () => {
    setChecking(true);
    setResult(null);

    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

      // Test the edge function - will error due to invalid URLs but we can see the model info in error response
      const response = await fetch(`${supabaseUrl}/functions/v1/ai-free-scan`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${anonKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'test@example.com',
          photos: [
            { url: 'https://via.placeholder.com/400x300?text=menu', type: 'menu' },
            { url: 'https://via.placeholder.com/400x300?text=interior', type: 'interior' },
            { url: 'https://via.placeholder.com/400x300?text=exterior', type: 'exterior' },
          ],
        }),
      });

      const data = await response.json();

      // Check for model in error response or successful response
      let model = data.model || data.report?.model || 'unknown';
      const apiKeyStatus = data.apiKeyStatus;
      const isFallback = model === 'fallback-analysis';

      setResult({
        status: response.status,
        hasKey: !isFallback && (apiKeyStatus === 'SET' || model === 'gpt-4o'),
        model: model,
        apiKeyStatus: apiKeyStatus,
        message: data.message || 'OK',
        fullResponse: data,
      });
    } catch (error: any) {
      setResult({
        status: 'error',
        hasKey: false,
        error: error.message,
      });
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="bg-gradient-to-r from-[#00D9FF] to-[#0099FF] p-3 rounded-xl">
              <Key size={32} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-gray-900">API Key Diagnostic</h1>
              <p className="text-gray-600 mt-1">Check if GPT-4 Vision is configured</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h2 className="font-bold text-blue-900 mb-2">How to Configure OPENAI_API_KEY:</h2>
              <ol className="text-sm text-blue-800 space-y-2 ml-4 list-decimal">
                <li>Go to <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer" className="underline font-semibold">Supabase Dashboard</a></li>
                <li>Select your project</li>
                <li>Go to <strong>Project Settings → Edge Functions → Secrets</strong></li>
                <li>Add a new secret:
                  <ul className="ml-4 mt-1">
                    <li><strong>Name:</strong> OPENAI_API_KEY</li>
                    <li><strong>Value:</strong> Your OpenAI API key (starts with sk-...)</li>
                  </ul>
                </li>
                <li>Click "Add Secret"</li>
                <li>Redeploy the edge function (it may auto-redeploy)</li>
              </ol>
            </div>

            <button
              onClick={checkAPIKey}
              disabled={checking}
              className="w-full bg-gradient-to-r from-[#00D9FF] to-[#0099FF] text-white py-4 px-6 rounded-xl font-bold text-lg hover:shadow-lg transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {checking ? (
                <>
                  <Loader2 size={24} className="animate-spin" />
                  Checking...
                </>
              ) : (
                <>
                  <Key size={24} />
                  Test API Key Configuration
                </>
              )}
            </button>

            {result && (
              <div className={`rounded-xl p-6 border-2 ${
                result.hasKey
                  ? 'bg-green-50 border-green-300'
                  : 'bg-red-50 border-red-300'
              }`}>
                <div className="flex items-start gap-4">
                  {result.hasKey ? (
                    <CheckCircle size={32} className="text-green-600 flex-shrink-0" />
                  ) : (
                    <XCircle size={32} className="text-red-600 flex-shrink-0" />
                  )}
                  <div className="flex-1">
                    <h3 className={`text-xl font-bold mb-2 ${
                      result.hasKey ? 'text-green-900' : 'text-red-900'
                    }`}>
                      {result.hasKey ? 'API Key Configured!' : 'API Key Missing'}
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">API Key Status:</span>
                        <code className={`px-2 py-1 rounded font-semibold ${
                          result.apiKeyStatus === 'SET'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {result.apiKeyStatus || 'UNKNOWN'}
                        </code>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">Model:</span>
                        <code className={`px-2 py-1 rounded ${
                          result.model === 'gpt-4o'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {result.model || 'unknown'}
                        </code>
                      </div>
                      {result.fullResponse && (
                        <div className="mt-2 text-xs">
                          <div className="font-mono bg-gray-100 p-2 rounded overflow-auto max-h-32">
                            {JSON.stringify({
                              status: result.status,
                              hasReport: !!result.fullResponse.report,
                              modelUsed: result.model,
                              errorCode: result.fullResponse.code,
                            }, null, 2)}
                          </div>
                        </div>
                      )}
                      {result.hasKey ? (
                        <p className="text-green-800 mt-3">
                          GPT-4 Vision is working! Free scans will now analyze real photos
                          and provide unique, personalized results for each user.
                        </p>
                      ) : (
                        <div className="mt-3 space-y-2">
                          <p className="text-red-800 font-semibold">
                            The edge function is using fallback analysis. This means:
                          </p>
                          <ul className="list-disc ml-6 text-red-700 space-y-1">
                            <li>All free scans show the same generic results</li>
                            <li>Photos are not actually analyzed by AI</li>
                            <li>No real vision analysis is happening</li>
                          </ul>
                          <p className="text-red-800 font-semibold mt-3">
                            Follow the steps above to configure OPENAI_API_KEY in Supabase secrets.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {result && !result.hasKey && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle size={24} className="text-yellow-600 flex-shrink-0" />
                  <div className="text-sm text-yellow-800">
                    <p className="font-semibold mb-2">Need an OpenAI API Key?</p>
                    <ol className="list-decimal ml-4 space-y-1">
                      <li>Go to <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="underline">platform.openai.com/api-keys</a></li>
                      <li>Sign up or log in</li>
                      <li>Create a new API key</li>
                      <li>Copy the key (starts with sk-...)</li>
                      <li>Add it to Supabase secrets (see instructions above)</li>
                    </ol>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
