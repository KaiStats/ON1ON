import { useState } from 'react';

interface DemoInquiryFormProps {
  onClose?: () => void;
}

export default function DemoInquiryForm({ onClose }: DemoInquiryFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    question: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

      const response = await fetch(`${supabaseUrl}/functions/v1/demo-inquiry`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseAnonKey}`,
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to send inquiry');
      }

      setIsSuccess(true);

      setTimeout(() => {
        if (onClose) {
          onClose();
        }
      }, 3000);
    } catch (err) {
      console.error('Error submitting inquiry:', err);
      setError(err instanceof Error ? err.message : 'Failed to send inquiry. Please try emailing us directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  if (isSuccess) {
    return (
      <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/30 rounded-2xl p-6 sm:p-8 text-center">
        <div className="text-5xl sm:text-6xl mb-4">✅</div>
        <h3 className="text-xl sm:text-2xl font-bold text-[#00FF88] mb-4">Check Your Email!</h3>
        <p className="text-sm sm:text-base text-gray-300 mb-4">
          We've sent you a personalized email with:
        </p>
        <ul className="text-left text-sm sm:text-base text-gray-300 space-y-2 mb-6 max-w-md mx-auto">
          <li className="flex items-start gap-2">
            <span className="text-[#00FF88] flex-shrink-0">✓</span>
            <span>Direct link to book your 15-minute demo</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-[#00FF88] flex-shrink-0">✓</span>
            <span>Answer to your question (if applicable)</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-[#00FF88] flex-shrink-0">✓</span>
            <span>What to prepare for maximum value</span>
          </li>
        </ul>
        <p className="text-xs sm:text-sm text-gray-400">
          Don't see it? Check your spam folder or email us at{' '}
          <a href="mailto:demo@on1on.live" className="text-[#00D9FF] hover:text-[#00FF88]">
            demo@on1on.live
          </a>
        </p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00D9FF]/30 rounded-2xl p-6 sm:p-8">
      <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">
        Get Instant Demo Access
      </h3>
      <p className="text-sm sm:text-base text-gray-400 mb-6">
        We'll email you a personal booking link within 60 seconds
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
            Full Name
          </label>
          <input
            type="text"
            id="name"
            name="name"
            required
            value={formData.name}
            onChange={handleChange}
            className="w-full px-4 py-3 text-base bg-[#0a0a0a] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#00FF88] focus:ring-1 focus:ring-[#00FF88] transition-colors"
            placeholder="John Doe"
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
            Email Address
          </label>
          <input
            type="email"
            id="email"
            name="email"
            required
            value={formData.email}
            onChange={handleChange}
            className="w-full px-4 py-3 text-base bg-[#0a0a0a] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#00FF88] focus:ring-1 focus:ring-[#00FF88] transition-colors"
            placeholder="john@example.com"
          />
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-gray-300 mb-2">
            Phone Number (Optional)
          </label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className="w-full px-4 py-3 text-base bg-[#0a0a0a] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#00FF88] focus:ring-1 focus:ring-[#00FF88] transition-colors"
            placeholder="+1 (555) 123-4567"
          />
        </div>

        <div>
          <label htmlFor="question" className="block text-sm font-medium text-gray-300 mb-2">
            Question or Comment (Optional)
          </label>
          <textarea
            id="question"
            name="question"
            rows={3}
            value={formData.question}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-[#0a0a0a] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#00FF88] focus:ring-1 focus:ring-[#00FF88] transition-colors resize-none"
            placeholder="Any questions before booking? (We'll answer in the email!)"
          />
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold text-base sm:text-lg py-5 px-8 rounded-lg hover:shadow-[0_0_30px_rgba(0,255,136,0.5)] transition-all duration-300 transform active:scale-95 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
        >
          {isSubmitting ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Sending...
            </span>
          ) : (
            'Get Demo Link Instantly'
          )}
        </button>

        <p className="text-xs text-gray-500 text-center">
          We'll never share your information. Unsubscribe anytime.
        </p>
      </form>

      {onClose && (
        <button
          onClick={onClose}
          className="mt-4 text-gray-400 hover:text-white text-sm transition-colors"
        >
          Cancel
        </button>
      )}
    </div>
  );
}
