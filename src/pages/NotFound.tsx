import { useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();

  const handleGoHome = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4 sm:p-8">
      <div className="max-w-2xl w-full text-center">
        <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8 sm:p-12 shadow-2xl">
          <div className="w-24 h-24 bg-[#00D9FF]/20 rounded-full flex items-center justify-center mb-6 mx-auto">
            <svg
              className="w-12 h-12 text-[#00D9FF]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M12 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>

          <h1 className="text-6xl sm:text-8xl font-bold text-white mb-4">404</h1>

          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">
            Page Not Found
          </h2>

          <p className="text-gray-300 mb-8">
            The page you're looking for doesn't exist or has been moved.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={handleGoHome}
              className="px-8 py-3 bg-[#00D9FF] text-black font-semibold rounded-lg hover:bg-[#00D9FF]/90 transition-all shadow-lg hover:shadow-[#00D9FF]/50"
            >
              Go Home
            </button>
            <button
              onClick={() => window.history.back()}
              className="px-8 py-3 bg-white/10 text-white font-semibold rounded-lg hover:bg-white/20 transition-all border border-white/20"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
