import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ROUTES } from '../lib/routes';
import { Truck, Loader2, Mail, CheckCircle, ArrowLeft } from 'lucide-react';
import { resetPasswordSchema, updatePasswordSchema } from '../lib/validations/auth';
import { z } from 'zod';

interface ResetPasswordProps {
  mode?: 'request' | 'update';
}

export default function ResetPassword({ mode = 'request' }: ResetPasswordProps) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const { resetPassword, updatePassword } = useAuth();

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setLoading(true);

    try {
      const validated = resetPasswordSchema.parse({ email });
      const { error: resetError } = await resetPassword(validated.email);

      if (resetError) {
        setError(resetError.message || 'Failed to send reset email');
      } else {
        setSuccess(true);
      }
    } catch (err) {
      if (err instanceof z.ZodError) {
        const errors: Record<string, string> = {};
        err.issues.forEach((issue) => {
          if (issue.path[0]) {
            errors[issue.path[0] as string] = issue.message;
          }
        });
        setFieldErrors(errors);
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setLoading(true);

    try {
      const validated = updatePasswordSchema.parse({ password, confirmPassword });
      const { error: updateError } = await updatePassword(validated.password);

      if (updateError) {
        setError(updateError.message || 'Failed to update password');
      } else {
        setSuccess(true);
        setTimeout(() => {
          navigate(ROUTES.LOGIN);
        }, 2000);
      }
    } catch (err) {
      if (err instanceof z.ZodError) {
        const errors: Record<string, string> = {};
        err.issues.forEach((issue) => {
          if (issue.path[0]) {
            errors[issue.path[0] as string] = issue.message;
          }
        });
        setFieldErrors(errors);
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  if (success && mode === 'request') {
    return (
      <div className="min-h-screen bg-vegas-gradient flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <CheckCircle className="w-16 h-16 text-vegas-neon-green" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Check Your Email</h1>
            <p className="text-gray-400">We sent a password reset link to</p>
            <p className="text-vegas-neon-cyan font-semibold mt-2">{email}</p>
          </div>

          <div className="bg-vegas-dark-deep rounded-2xl shadow-2xl p-8 border border-vegas-neon-cyan/20">
            <div className="space-y-4 text-gray-300">
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-vegas-neon-cyan mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-white">Check your inbox</p>
                  <p className="text-sm">Click the link in the email to reset your password</p>
                </div>
              </div>
              <div className="border-t border-gray-700 pt-4">
                <p className="text-sm text-gray-400">
                  Didn't receive the email? Check your spam folder or try again.
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate(ROUTES.LOGIN)}
              className="w-full mt-6 bg-gradient-to-r from-vegas-neon-green to-vegas-neon-cyan text-black font-bold py-3 px-6 rounded-lg shadow-neon-green hover:shadow-neon-cyan transition hover:scale-105 transform flex items-center justify-center gap-2"
            >
              <ArrowLeft size={20} />
              Back to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (success && mode === 'update') {
    return (
      <div className="min-h-screen bg-vegas-gradient flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <CheckCircle className="w-16 h-16 text-vegas-neon-green" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Password Updated</h1>
            <p className="text-gray-400">Your password has been successfully updated</p>
          </div>

          <div className="bg-vegas-dark-deep rounded-2xl shadow-2xl p-8 border border-vegas-neon-cyan/20">
            <p className="text-center text-gray-300 mb-6">
              Redirecting to login...
            </p>
            <div className="flex justify-center">
              <Loader2 className="animate-spin text-vegas-neon-green" size={32} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-vegas-gradient flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Truck className="w-12 h-12 text-vegas-neon-cyan" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            {mode === 'request' ? 'Reset Password' : 'Set New Password'}
          </h1>
          <p className="text-gray-400">
            {mode === 'request'
              ? "Enter your email and we'll send you a reset link"
              : 'Choose a new password for your account'}
          </p>
        </div>

        <div className="bg-vegas-dark-deep rounded-2xl shadow-2xl p-8 border border-vegas-neon-cyan/20">
          <form onSubmit={mode === 'request' ? handleRequestReset : handleUpdatePassword} className="space-y-6">
            {mode === 'request' ? (
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-vegas-dark border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-vegas-neon-cyan focus:ring-2 focus:ring-vegas-neon-cyan/20 transition"
                  placeholder="your@email.com"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-sm text-red-400">{fieldErrors.email}</p>
                )}
              </div>
            ) : (
              <>
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
                    New Password
                  </label>
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-vegas-dark border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-vegas-neon-cyan focus:ring-2 focus:ring-vegas-neon-cyan/20 transition"
                    placeholder="Minimum 8 characters"
                  />
                  {fieldErrors.password && (
                    <p className="mt-1 text-sm text-red-400">{fieldErrors.password}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300 mb-2">
                    Confirm Password
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-vegas-dark border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-vegas-neon-cyan focus:ring-2 focus:ring-vegas-neon-cyan/20 transition"
                    placeholder="Re-enter your password"
                  />
                  {fieldErrors.confirmPassword && (
                    <p className="mt-1 text-sm text-red-400">{fieldErrors.confirmPassword}</p>
                  )}
                </div>
              </>
            )}

            {error && (
              <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-vegas-neon-green to-vegas-neon-cyan text-black font-bold py-3 px-6 rounded-lg shadow-neon-green hover:shadow-neon-cyan transition hover:scale-105 transform disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  <span>{mode === 'request' ? 'Sending...' : 'Updating...'}</span>
                </>
              ) : (
                mode === 'request' ? 'Send Reset Link' : 'Update Password'
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => navigate(ROUTES.LOGIN)}
              className="text-vegas-neon-cyan hover:text-vegas-neon-green transition font-medium inline-flex items-center gap-2"
            >
              <ArrowLeft size={16} />
              Back to Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
