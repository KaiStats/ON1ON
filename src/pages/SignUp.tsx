import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ROUTES } from '../lib/routes';
import PasswordStrengthMeter from '../components/PasswordStrengthMeter';
import { Truck, Eye, EyeOff, Loader2, Chrome } from 'lucide-react';

export default function SignUp() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [truckName, setTruckName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const { signUp, signInWithGoogle } = useAuth();

  const formatPhoneNumber = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 3) return numbers;
    if (numbers.length <= 6) return `(${numbers.slice(0, 3)}) ${numbers.slice(3)}`;
    return `(${numbers.slice(0, 3)}) ${numbers.slice(3, 6)}-${numbers.slice(6, 10)}`;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setPhoneNumber(formatted);
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      setEmailError('');
      return false;
    }
    if (!emailRegex.test(email)) {
      setEmailError('Please enter a valid email address');
      return false;
    }
    setEmailError('');
    return true;
  };

  const validatePassword = (password: string) => {
    if (!password) {
      setPasswordError('');
      return false;
    }
    if (password.length < 8) {
      setPasswordError('Password must be at least 8 characters');
      return false;
    }
    setPasswordError('');
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const isEmailValid = validateEmail(email);
    const isPasswordValid = validatePassword(password);

    if (!isEmailValid || !isPasswordValid) {
      return;
    }

    if (!truckName.trim()) {
      setError('Please enter your truck name');
      return;
    }

    setLoading(true);

    try {
      const { error: signUpError } = await signUp(email, password, truckName, phoneNumber);

      if (signUpError) {
        const errorMessage = signUpError.message.toLowerCase();

        if (errorMessage.includes('already') || errorMessage.includes('exists')) {
          setError('This email is already in use. Try logging in?');
        } else if (errorMessage.includes('password')) {
          setError('Password must be at least 8 characters');
        } else if (errorMessage.includes('email')) {
          setError('Please enter a valid email address');
        } else if (errorMessage.includes('database') || errorMessage.includes('connection')) {
          setError('Connection issue. Please try again in a moment.');
          console.error('Database connection error during signup:', signUpError);
        } else if (errorMessage.includes('check your email')) {
          setError('Account created! Please check your email to confirm your account.');
        } else {
          setError(signUpError.message);
        }
      } else {
        // Success - AuthContext will handle navigation automatically
        // User will be redirected to onboarding or dashboard based on profile status
      }
    } catch (err: any) {
      console.error('Signup error:', err);
      if (err.message?.includes('network') || err.message?.includes('fetch')) {
        setError('Network error. Please check your connection and try again.');
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      const { error: googleError } = await signInWithGoogle();
      if (googleError) {
        setError(googleError.message || 'Failed to sign in with Google');
        setGoogleLoading(false);
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-vegas-gradient flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-card-gradient rounded-2xl shadow-neon-cyan border border-vegas-neon-cyan/30 p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-vegas-neon-green to-vegas-neon-cyan rounded-full mb-4 shadow-neon-green">
            <Truck className="text-black" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Start Finding Money in Your Truck</h1>
          <p className="text-gray-300">Create your free account in 30 seconds</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-vegas-neon-pink/10 border border-vegas-neon-pink rounded-lg text-vegas-neon-pink text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-white mb-2">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={(e) => validateEmail(e.target.value)}
              className="w-full px-4 py-4 text-base bg-[#0a0a0a] border border-[#00D9FF]/30 rounded-lg focus:ring-2 focus:ring-[#00FF88] focus:border-[#00FF88] outline-none transition min-h-[44px] text-white placeholder-gray-500"
              placeholder="your@email.com"
            />
            {emailError && (
              <p className="mt-1 text-sm text-[#FF006E]">{emailError}</p>
            )}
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
                onBlur={(e) => validatePassword(e.target.value)}
                className="w-full px-4 py-4 pr-12 text-base bg-[#0a0a0a] border border-[#00D9FF]/30 rounded-lg focus:ring-2 focus:ring-[#00FF88] focus:border-[#00FF88] outline-none transition min-h-[44px] text-white placeholder-gray-500"
                placeholder="Minimum 8 characters"
                minLength={8}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#00D9FF] p-2 min-w-[48px] min-h-[48px] flex items-center justify-center active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#00FF88] focus:ring-offset-2 focus:ring-offset-black rounded"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {passwordError && (
              <p className="mt-1 text-sm text-[#FF006E]">{passwordError}</p>
            )}
            {!passwordError && password && (
              <div className="mt-2">
                <PasswordStrengthMeter password={password} showFeedback={true} />
              </div>
            )}
          </div>

          <div>
            <label htmlFor="truckName" className="block text-sm font-semibold text-white mb-2">
              Truck Name
            </label>
            <input
              id="truckName"
              type="text"
              required
              value={truckName}
              onChange={(e) => setTruckName(e.target.value)}
              className="w-full px-4 py-4 text-base bg-[#0a0a0a] border border-[#00D9FF]/30 rounded-lg focus:ring-2 focus:ring-[#00FF88] focus:border-[#00FF88] outline-none transition min-h-[44px] text-white placeholder-gray-500"
              placeholder="Tacos El Gordo"
            />
          </div>

          <div>
            <label htmlFor="phoneNumber" className="block text-sm font-semibold text-white mb-2">
              Phone Number <span className="text-gray-400 font-normal">(Optional)</span>
            </label>
            <input
              id="phoneNumber"
              type="tel"
              value={phoneNumber}
              onChange={handlePhoneChange}
              className="w-full px-4 py-4 text-base bg-[#0a0a0a] border border-[#00D9FF]/30 rounded-lg focus:ring-2 focus:ring-[#00FF88] focus:border-[#00FF88] outline-none transition min-h-[44px] text-white placeholder-gray-500"
              placeholder="(702) 555-0123"
              maxLength={14}
            />
          </div>

          <button
            type="submit"
            disabled={loading || googleLoading}
            className="w-full bg-gradient-to-r from-[#00FF88] to-[#00D9FF] hover:shadow-[0_0_30px_rgba(0,255,136,0.6)] text-black font-bold py-4 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(0,217,255,0.3)] flex items-center justify-center gap-2 text-lg min-h-[60px] focus:outline-none focus:ring-2 focus:ring-[#00FF88] focus:ring-offset-2 focus:ring-offset-black"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <span>Create Free Account</span>
                <span>→</span>
              </>
            )}
          </button>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-700"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-card-gradient text-gray-400">Or continue with</span>
          </div>
        </div>

        <button
          onClick={handleGoogleSignIn}
          disabled={loading || googleLoading}
          className="w-full bg-white hover:bg-gray-100 text-gray-900 font-semibold py-4 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-3 border border-gray-300 min-h-[48px] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-black"
        >
          {googleLoading ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              <span>Connecting...</span>
            </>
          ) : (
            <>
              <Chrome size={20} />
              <span>Sign up with Google</span>
            </>
          )}
        </button>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-400">
            Already have an account?{' '}
            <Link
              to={ROUTES.LOGIN}
              className="text-[#00FF88] font-semibold hover:underline"
            >
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
