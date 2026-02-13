import { Calendar, FileText, Phone } from 'lucide-react';
import { useState, useEffect } from 'react';
import { throttle } from '../utils/debounce';

export default function StickyCTABar() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = throttle(() => {
      const scrolled = window.scrollY > 600;
      setIsVisible(scrolled);
    }, 100);

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToDemo = () => {
    const demoSection = document.getElementById('demo');
    if (demoSection) {
      demoSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToPricing = () => {
    const pricingSection = document.getElementById('pricing');
    if (pricingSection) {
      pricingSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-50 transform transition-transform duration-300 ${
        isVisible ? 'translate-y-0' : 'translate-y-full'
      }`}
    >
      <div className="bg-gradient-to-r from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] border-t-4 border-[#00FF88] shadow-[0_-4px_30px_rgba(0,255,136,0.3)] pb-safe">
        <div className="max-w-7xl mx-auto px-4 py-3 sm:py-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="text-center md:text-left w-full md:w-auto">
              <p className="text-white font-black text-base sm:text-lg mb-1">
                Stop Losing <span className="text-[#FF006E]">$14K+</span> Every Year
              </p>
              <p className="text-gray-400 text-sm">
                Join the Vegas Beta - First 25 operators
              </p>
            </div>

            <div className="flex flex-col sm:flex-row w-full md:w-auto items-stretch sm:items-center gap-2 sm:gap-3">
              <button
                onClick={scrollToDemo}
                className="bg-gradient-to-r from-[#FF006E] to-[#FF6B35] text-white font-bold text-base px-6 py-4 min-h-[48px] rounded-lg hover:shadow-[0_0_20px_rgba(255,0,110,0.5)] transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2 whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-[#FF006E] focus:ring-offset-2 focus:ring-offset-[#0a0a0a] active:scale-95"
                aria-label="Book free demo"
              >
                <Calendar size={18} />
                Book Free Demo
              </button>

              <button
                onClick={scrollToPricing}
                className="bg-gradient-to-r from-[#FFD700] to-[#FFA500] text-black font-bold text-base px-6 py-4 min-h-[48px] rounded-lg hover:shadow-[0_0_20px_rgba(255,215,0,0.5)] transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2 whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-[#FFD700] focus:ring-offset-2 focus:ring-offset-[#0a0a0a] active:scale-95"
                aria-label="See pricing"
              >
                <FileText size={18} />
                See Pricing
              </button>

              {import.meta.env.VITE_SUPPORT_PHONE && (
                <a
                  href={`tel:${import.meta.env.VITE_SUPPORT_PHONE}`}
                  className="hidden md:flex bg-[#00D9FF] text-black font-bold text-base px-6 py-4 min-h-[48px] rounded-lg hover:shadow-[0_0_20px_rgba(0,217,255,0.5)] transition-all duration-300 transform hover:scale-105 items-center justify-center gap-2 whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-[#00D9FF] focus:ring-offset-2 focus:ring-offset-[#0a0a0a] active:scale-95"
                  aria-label="Call us now"
                >
                  <Phone size={18} />
                  Call Now
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
