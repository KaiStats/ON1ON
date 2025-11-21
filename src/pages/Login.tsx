import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Truck, Eye, EyeOff, Loader2, CheckCircle } from 'lucide-react';

interface LoginProps {
  onNavigateToSignUp: () => void;
}

export default function Login({ onNavigateToSignUp }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmed, setShowConfirmed] = useState(false);
  const { signIn } = useAuth();

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('confirmed') === 'true') {
      setShowConfirmed(true);
      window.history.replaceState({}, '', '/login');
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error: signInError } = await signIn(email, password);

    if (signInError) {
      setError('Invalid email or password');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl shadow-[0_0_40px_rgba(0,217,255,0.2)] border border-[#00D9FF]/30 p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#00FF88] to-[#00D9FF] rounded-full mb-4">
            <Truck className="text-black" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Welcome Back</h1>
          <p className="text-gray-300">Log in to access your dashboard</p>
        </div>

        {showConfirmed && (
          <div className="mb-6 p-4 bg-[#00FF88]/10 border border-[#00FF88] rounded-lg text-[#00FF88] text-sm flex items-center gap-2">
            <CheckCircle size={20} />
            <span>Email confirmed! You can now log in.</span>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-[#FF006E]/10 border border-[#FF006E] rounded-lg text-[#FF006E] text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-white mb-2">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-4 text-base bg-[#0a0a0a] border border-[#00D9FF]/30 rounded-lg focus:ring-2 focus:ring-[#00FF88] focus:border-[#00FF88] outline-none transition min-h-[44px] text-white placeholder-gray-500"
              placeholder="your@email.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-white mb-2">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-4 pr-12 text-base bg-[#0a0a0a] border border-[#00D9FF]/30 rounded-lg focus:ring-2 focus:ring-[#00FF88] focus:border-[#00FF88] outline-none transition min-h-[44px] text-white placeholder-gray-500"
                placeholder="Your password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#00D9FF] p-2"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-[#00FF88] to-[#00D9FF] hover:shadow-[0_0_30px_rgba(0,255,136,0.6)] text-black font-bold py-4 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(0,217,255,0.3)] flex items-center justify-center gap-2 text-lg min-h-[60px]"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                <span>Logging in...</span>
              </>
            ) : (
              <>
                <span>Log In</span>
                <span>→</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-6 space-y-3 text-center">
          <button
            type="button"
            className="text-sm text-[#00D9FF] hover:underline"
          >
            Forgot your password?
          </button>
          <p className="text-sm text-gray-400">
            Don't have an account?{' '}
            <button
              onClick={onNavigateToSignUp}
              className="text-[#00FF88] font-semibold hover:underline"
            >
              Sign up
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
