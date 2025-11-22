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
    <div className="min-h-screen bg-vegas-gradient flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-card-gradient rounded-2xl shadow-neon-cyan border border-vegas-neon-cyan/30 p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-vegas-neon-green to-vegas-neon-cyan rounded-full mb-4 shadow-neon-green">
            <Truck className="text-black" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Welcome Back</h1>
          <p className="text-gray-300">Log in to access your dashboard</p>
        </div>

        {showConfirmed && (
          <div className="mb-6 p-4 bg-vegas-neon-green/10 border border-vegas-neon-green rounded-lg text-vegas-neon-green text-sm flex items-center gap-2">
            <CheckCircle size={20} />
            <span>Email confirmed! You can now log in.</span>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-vegas-neon-pink/10 border border-vegas-neon-pink rounded-lg text-vegas-neon-pink text-sm">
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
              className="w-full px-4 py-4 text-base bg-vegas-dark-deepest border border-vegas-neon-cyan/30 rounded-lg focus:ring-2 focus:ring-vegas-neon-green focus:border-vegas-neon-green outline-none transition min-h-[44px] text-white placeholder-gray-500"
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
                className="w-full px-4 py-4 pr-12 text-base bg-vegas-dark-deepest border border-vegas-neon-cyan/30 rounded-lg focus:ring-2 focus:ring-vegas-neon-green focus:border-vegas-neon-green outline-none transition min-h-[44px] text-white placeholder-gray-500"
                placeholder="Your password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-vegas-neon-cyan p-2"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-vegas-neon-green to-vegas-neon-cyan hover:shadow-neon-cyan text-black font-bold py-4 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-neon-green flex items-center justify-center gap-2 text-lg min-h-[60px]"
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
            className="text-sm text-vegas-neon-cyan hover:underline"
          >
            Forgot your password?
          </button>
          <p className="text-sm text-gray-400">
            Don't have an account?{' '}
            <button
              onClick={onNavigateToSignUp}
              className="text-vegas-neon-green font-semibold hover:underline"
            >
              Sign up
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
