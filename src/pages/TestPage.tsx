import DiagnosticCheck from '../components/DiagnosticCheck';

export default function TestPage() {
  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-5xl font-bold text-center mb-2">
          <span className="text-[#FF6B35]">ON1ON</span>
          <span className="text-gray-900">.live</span>
        </h1>
        <h2 className="text-2xl font-semibold text-center text-gray-700 mb-8">
          Test & Diagnostic Page
        </h2>

        <div className="bg-green-50 border-2 border-green-400 rounded-lg p-6 mb-6">
          <h3 className="text-xl font-bold text-green-900 mb-2">
            ✅ Success - React is Working!
          </h3>
          <p className="text-green-800">
            If you can see this page, your React application is rendering correctly.
          </p>
        </div>

        <DiagnosticCheck />

        <div className="mt-8 space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-bold text-blue-900 mb-2">Environment Info</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Node Environment: {import.meta.env.MODE}</li>
              <li>• Base URL: {import.meta.env.BASE_URL}</li>
              <li>• Supabase URL: {import.meta.env.VITE_SUPABASE_URL ? '✓ Set' : '✗ Missing'}</li>
              <li>• Anthropic Key: {import.meta.env.VITE_ANTHROPIC_API_KEY ? '✓ Set' : '✗ Missing'}</li>
              <li>• OpenAI Key: {import.meta.env.VITE_OPENAI_API_KEY ? '✓ Set' : '✗ Missing'}</li>
            </ul>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h4 className="font-bold text-yellow-900 mb-2">Next Steps</h4>
            <ol className="text-sm text-yellow-800 space-y-1 list-decimal list-inside">
              <li>Click the diagnostic buttons above</li>
              <li>Open browser console (F12) to see detailed output</li>
              <li>Check for any red errors in the console</li>
              <li>Verify all API keys are loading correctly</li>
            </ol>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 items-center">
          <button
            onClick={() => window.location.href = '/test-gpt-vision'}
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
          >
            Test GPT-4 Vision API
          </button>
          <button
            onClick={() => window.location.href = '/'}
            className="px-6 py-3 bg-[#FF6B35] text-white font-semibold rounded-lg hover:bg-[#ff5722] transition"
          >
            Go to Main App
          </button>
        </div>
      </div>
    </div>
  );
}
