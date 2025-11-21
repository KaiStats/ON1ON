import DiagnosticCheck from '../components/DiagnosticCheck';

export default function TestPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-5xl font-bold text-center mb-2">
          <span className="text-[#00FF88]">ON1ON</span>
          <span className="text-white">.live</span>
        </h1>
        <h2 className="text-2xl font-semibold text-center text-gray-300 mb-8">
          Test & Diagnostic Page
        </h2>

        <div className="bg-[#00FF88]/10 border-2 border-[#00FF88] rounded-lg p-6 mb-6 shadow-[0_0_20px_rgba(0,255,136,0.2)]">
          <h3 className="text-xl font-bold text-[#00FF88] mb-2">
            ✅ Success - React is Working!
          </h3>
          <p className="text-gray-300">
            If you can see this page, your React application is rendering correctly.
          </p>
        </div>

        <DiagnosticCheck />

        <div className="mt-8 space-y-4">
          <div className="bg-[#00D9FF]/10 border border-[#00D9FF]/50 rounded-lg p-4">
            <h4 className="font-bold text-[#00D9FF] mb-2">Environment Info</h4>
            <ul className="text-sm text-gray-300 space-y-1">
              <li>• Node Environment: {import.meta.env.MODE}</li>
              <li>• Base URL: {import.meta.env.BASE_URL}</li>
              <li>• Supabase URL: {import.meta.env.VITE_SUPABASE_URL ? '✓ Set' : '✗ Missing'}</li>
              <li>• Anthropic Key: {import.meta.env.VITE_ANTHROPIC_API_KEY ? '✓ Set' : '✗ Missing'}</li>
              <li>• OpenAI Key: {import.meta.env.VITE_OPENAI_API_KEY ? '✓ Set' : '✗ Missing'}</li>
            </ul>
          </div>

          <div className="bg-[#FF6B35]/10 border border-[#FF6B35]/50 rounded-lg p-4">
            <h4 className="font-bold text-[#FF6B35] mb-2">Next Steps</h4>
            <ol className="text-sm text-gray-300 space-y-1 list-decimal list-inside">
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
            className="px-6 py-3 bg-gradient-to-r from-[#00D9FF] to-[#00FF88] text-black font-bold rounded-lg hover:shadow-[0_0_30px_rgba(0,217,255,0.6)] transition-all transform hover:scale-105"
          >
            Test GPT-4 Vision API
          </button>
          <button
            onClick={() => window.location.href = '/'}
            className="px-6 py-3 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold rounded-lg hover:shadow-[0_0_30px_rgba(0,255,136,0.6)] transition-all transform hover:scale-105"
          >
            Go to Main App
          </button>
        </div>
      </div>
    </div>
  );
}
