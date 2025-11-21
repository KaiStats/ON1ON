import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Truck, Eye, EyeOff, Loader2, Mail } from 'lucide-react';

interface SignUpProps {
  onNavigateToLogin: () => void;
}

export default function SignUp({ onNavigateToLogin }: SignUpProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [truckName, setTruckName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [showEmailSent, setShowEmailSent] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');
  const { signUp } = useAuth();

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

    setLoading(true);

    const { error: signUpError, needsEmailConfirmation } = await signUp(email, password, truckName, phoneNumber);

    if (signUpError) {
      const errorMessage = signUpError.message.toLowerCase();

      if (errorMessage.includes('already') || errorMessage.includes('exists')) {
        setError('This email is already in use. Try logging in?');
      } else if (errorMessage.includes('password')) {
        setError('Password must be at least 8 characters');
      } else {
        setError('Something went wrong. Try again?');
      }

      setLoading(false);
    } else {
      if (needsEmailConfirmation) {
        setSubmittedEmail(email);
        setShowEmailSent(true);
        setLoading(false);
      } else {
        setLoading(false);
        setTimeout(() => {
          onNavigateToLogin();
        }, 500);
      }
    }
  };

  if (showEmailSent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl shadow-[0_0_40px_rgba(0,217,255,0.2)] border border-[#00D9FF]/30 p-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-[#00FF88]/20 rounded-full mb-6 border-2 border-[#00FF88]">
              <Mail className="text-[#00FF88]" size={40} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-4">
              Check your email!
            </h1>
            <p className="text-gray-300 mb-2">
              We sent a confirmation link to:
            </p>
            <p className="text-[#00FF88] font-semibold mb-6">
              {submittedEmail}
            </p>
            <div className="bg-[#00D9FF]/10 border border-[#00D9FF]/50 rounded-lg p-4 mb-6">
              <p className="text-sm text-gray-300">
                Click the link to activate your account, then come back and log in.
              </p>
            </div>
            <button
              onClick={onNavigateToLogin}
              className="w-full bg-gradient-to-r from-[#00FF88] to-[#00D9FF] hover:shadow-[0_0_30px_rgba(0,255,136,0.6)] text-black font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105"
            >
              Go to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl shadow-[0_0_40px_rgba(0,217,255,0.2)] border border-[#00D9FF]/30 p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#00FF88] to-[#00D9FF] rounded-full mb-4">
            <Truck className="text-black" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Start Finding Money in Your Truck</h1>
          <p className="text-gray-300">Create your free account in 30 seconds</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-[#FF006E]/10 border border-[#FF006E] rounded-lg text-[#FF006E] text-sm">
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
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#00D9FF] p-2"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {passwordError && (
              <p className="mt-1 text-sm text-[#FF006E]">{passwordError}</p>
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
            disabled={loading}
            className="w-full bg-gradient-to-r from-[#00FF88] to-[#00D9FF] hover:shadow-[0_0_30px_rgba(0,255,136,0.6)] text-black font-bold py-4 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(0,217,255,0.3)] flex items-center justify-center gap-2 text-lg min-h-[60px]"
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

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-400">
            Already have an account?{' '}
            <button
              onClick={onNavigateToLogin}
              className="text-[#00FF88] font-semibold hover:underline"
            >
              Log in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
