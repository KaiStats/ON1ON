import { RefreshCw, Mail } from 'lucide-react';

export default function DatabaseDownPage() {
  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8 shadow-2xl">
          <div className="w-20 h-20 bg-[#FF006E]/20 rounded-full flex items-center justify-center mb-6 mx-auto">
            <svg
              className="w-10 h-10 text-[#FF006E]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>

          <h1 className="text-3xl font-black text-white mb-3">
            Service Temporarily Unavailable
          </h1>

          <p className="text-gray-300 mb-6">
            We're experiencing technical difficulties. Our team has been automatically
            notified and is working to restore service as quickly as possible.
          </p>

          <div className="bg-white/5 border border-white/10 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-400 mb-2">
              This usually resolves within a few minutes.
            </p>
            <p className="text-xs text-gray-500">
              Status updates: twitter.com/on1onlive
            </p>
          </div>

          <button
            onClick={handleRetry}
            className="w-full px-6 py-3 bg-[#FF006E] text-white font-bold rounded-lg hover:bg-[#FF006E]/90 transition-all flex items-center justify-center gap-2 mb-3"
          >
            <RefreshCw className="w-5 h-5" />
            Try Again
          </button>

          <button
            onClick={() => window.location.href = '/'}
            className="w-full px-6 py-3 bg-white/10 text-white font-semibold rounded-lg hover:bg-white/20 transition-all border border-white/20"
          >
            Go to Homepage
          </button>

          <div className="mt-6 pt-6 border-t border-white/10">
            <p className="text-sm text-gray-400 mb-2">Need immediate assistance?</p>
            <a
              href="mailto:support@on1on.live"
              className="text-[#00D9FF] hover:underline inline-flex items-center gap-2 font-semibold"
            >
              <Mail className="w-4 h-4" />
              support@on1on.live
            </a>
          </div>
        </div>

        <p className="text-xs text-gray-500 mt-6">
          If this persists, our team is actively working on it.
          <br />
          Expected resolution time: 5-10 minutes
        </p>
      </div>
    </div>
  );
}
