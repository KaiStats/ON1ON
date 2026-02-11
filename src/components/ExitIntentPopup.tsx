import { useState, useEffect } from 'react';
import { X, CheckCircle2, TrendingUp, Target, Calendar } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function ExitIntentPopup() {
  const [isVisible, setIsVisible] = useState(false);
  const [email, setEmail] = useState('');
  const [truckName, setTruckName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [hasShown, setHasShown] = useState(false);

  useEffect(() => {
    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 0 && !hasShown && !isVisible) {
        setIsVisible(true);
        setHasShown(true);
      }
    };

    const handleMobileScroll = () => {
      if (!hasShown && window.scrollY > 500) {
        const scrollPercentage = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
        if (scrollPercentage > 70) {
          setHasShown(true);
          setIsVisible(true);
        }
      }
    };

    document.addEventListener('mouseleave', handleMouseLeave);

    if (window.innerWidth <= 768) {
      window.addEventListener('scroll', handleMobileScroll);
    }

    return () => {
      document.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('scroll', handleMobileScroll);
    };
  }, [hasShown, isVisible]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from('demo_bookings')
        .insert({
          full_name: truckName,
          email: email,
          truck_name: truckName,
          notes: 'Exit intent popup - Free Profit Report request',
          status: 'scheduled'
        });

      if (error) throw error;

      setIsSuccess(true);
      setTimeout(() => {
        setIsVisible(false);
      }, 3000);
    } catch (error) {
      console.error('Error saving lead:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center animate-fadeIn">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={handleClose}
      />

      <div className="relative bg-white rounded-2xl max-w-2xl w-[90%] mx-4 shadow-2xl animate-slideUp overflow-hidden">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 min-w-[48px] min-h-[48px] flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors z-10 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 active:scale-95 rounded-lg"
          aria-label="Close popup"
        >
          <X size={24} />
        </button>

        <div className="p-6 sm:p-10">
          {isSuccess ? (
            <div className="text-center py-8">
              <CheckCircle2 size={64} className="mx-auto text-green-500 mb-4" />
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
                You're All Set!
              </h2>
              <p className="text-lg text-gray-600">
                We'll send your Free Profit Report within 24 hours.
              </p>
              <p className="text-sm text-gray-500 mt-4">
                Check your email (including spam folder) for your custom analysis.
              </p>
            </div>
          ) : (
            <>
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#FF6B35] to-[#FF006E] rounded-full mb-4">
                  <TrendingUp size={32} className="text-white" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
                  Wait! Before You Go...
                </h2>
                <p className="text-lg text-gray-600">
                  See exactly how much revenue you're leaving on the table right now.
                </p>
              </div>

              <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  Get Your Free Profit Report
                </h3>
                <p className="text-gray-700 mb-4">
                  We'll analyze your specific situation and show you:
                </p>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 size={20} className="text-[#00FF88] flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">
                      Your exact revenue leak (usually $800-3,200/month)
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Target size={20} className="text-[#00FF88] flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">
                      Top 3 opportunities in your area RIGHT NOW
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Calendar size={20} className="text-[#00FF88] flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">
                      Custom 90-day profit roadmap
                    </span>
                  </li>
                </ul>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email address"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#FF6B35] focus:outline-none transition-colors text-base"
                    required
                  />
                </div>
                <div>
                  <input
                    type="text"
                    value={truckName}
                    onChange={(e) => setTruckName(e.target.value)}
                    placeholder="Your truck/business name"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#FF6B35] focus:outline-none transition-colors text-base"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full primary-cta bg-gradient-to-r from-[#FF6B35] to-[#FF006E] text-white font-bold py-4 px-6 min-h-[48px] rounded-lg hover:shadow-lg hover:shadow-[#FF006E]/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed text-lg active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#FF006E] focus:ring-offset-2"
                >
                  {isSubmitting ? 'Submitting...' : 'Get My Free Report'}
                </button>
              </form>

              <p className="text-center text-sm text-gray-500 mt-4">
                No spam. Just data. You'll get the report in 24 hours.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
