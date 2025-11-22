import { Zap, X } from 'lucide-react';

export default function Hero() {
  const handleStartAudit = () => {
    const signUpButton = document.querySelector('[data-cta="signup"]') as HTMLElement;
    if (signUpButton) {
      signUpButton.click();
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      const topSignUp = document.querySelector('button[class*="bg-[#FF6B35]"]') as HTMLElement;
      if (topSignUp) {
        setTimeout(() => topSignUp.click(), 300);
      }
    }
  };

  const handleSeeHow = () => {
    const productsSection = document.querySelector('[data-section="products"]');
    if (productsSection) {
      productsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative min-h-screen bg-vegas-gradient pt-20 pb-16 px-4 sm:pt-24 sm:pb-20 overflow-hidden">
      {/* Animated background pattern */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0" style={{
          backgroundImage: `linear-gradient(rgba(0, 217, 255, 0.1) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(0, 217, 255, 0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px',
          animation: 'slideDown 20s linear infinite'
        }}></div>
      </div>

      {/* Vegas Strip-inspired glowing orbs */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-vegas-neon-cyan rounded-full filter blur-[100px] opacity-20 animate-pulse"></div>
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-vegas-neon-green rounded-full filter blur-[120px] opacity-20 animate-pulse" style={{ animationDelay: '1s' }}></div>
      <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-vegas-neon-pink rounded-full filter blur-[100px] opacity-10 animate-pulse-slow" style={{ animationDelay: '2s' }}></div>

      <div className="relative max-w-5xl mx-auto text-center">
        {/* Pre-headline */}
        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-vegas-neon-cyan/20 to-vegas-neon-green/20 border border-vegas-neon-cyan/50 rounded-full px-6 py-2 mb-8 shadow-neon-cyan animate-glow">
          <Zap className="text-vegas-neon-green" size={18} />
          <span className="text-vegas-neon-cyan font-semibold text-sm sm:text-base tracking-wide">
            Powered by Synthetic Intelligence
          </span>
        </div>

        {/* Main Headline */}
        <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black mb-6 tracking-tight leading-tight">
          <span className="bg-gradient-to-r from-vegas-neon-cyan via-vegas-neon-green to-vegas-neon-cyan bg-clip-text text-transparent animate-gradient">
            The S.I. That Saves
          </span>
          <br />
          <span className="text-white">
            Food Trucks{' '}
            <span className="text-vegas-neon-green drop-shadow-[0_0_10px_rgba(0,255,136,0.5)]">$10,000+</span>
          </span>
          <br />
          <span className="text-white">Per Year</span>
        </h1>

        {/* Subheadline */}
        <p className="text-xl sm:text-2xl text-gray-300 max-w-3xl mx-auto mb-12 font-medium">
          Smart compliance + revenue optimization for Las Vegas food trucks.{' '}
          <span className="text-vegas-neon-pink font-bold drop-shadow-[0_0_8px_rgba(255,0,110,0.4)]">Stop leaving money on the table.</span>
        </p>

        {/* Reality Check Box */}
        <div className="relative bg-card-gradient border-2 border-vegas-neon-cyan rounded-2xl p-6 sm:p-10 max-w-3xl mx-auto mb-12 shadow-neon-cyan hover:shadow-neon-green transition-all duration-500">
          {/* Neon glow effect */}
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-vegas-neon-cyan/20 to-vegas-neon-green/20 blur-xl"></div>

          <div className="relative">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-6 tracking-tight">
              The average Vegas food truck loses{' '}
              <span className="text-vegas-neon-pink text-3xl sm:text-4xl drop-shadow-[0_0_10px_rgba(255,0,110,0.5)]">$18,000/year</span> to:
            </h2>

            <div className="space-y-4 text-left max-w-2xl mx-auto mb-8">
              <div className="flex items-start gap-4 bg-vegas-dark-deepest/50 rounded-lg p-4 border border-vegas-neon-cyan/30 hover:border-vegas-neon-green/50 transition-all duration-300 hover:shadow-neon-green">
                <span className="text-vegas-neon-green text-2xl font-bold drop-shadow-[0_0_5px_rgba(0,255,136,0.5)]">•</span>
                <div>
                  <span className="text-white text-lg sm:text-xl font-medium">Missed high-revenue events</span>
                  <span className="text-vegas-neon-green text-xl sm:text-2xl font-bold ml-3 drop-shadow-[0_0_8px_rgba(0,255,136,0.4)]">$8K</span>
                </div>
              </div>

              <div className="flex items-start gap-4 bg-vegas-dark-deepest/50 rounded-lg p-4 border border-vegas-neon-cyan/30 hover:border-vegas-neon-green/50 transition-all duration-300 hover:shadow-neon-green">
                <span className="text-vegas-neon-green text-2xl font-bold drop-shadow-[0_0_5px_rgba(0,255,136,0.5)]">•</span>
                <div>
                  <span className="text-white text-lg sm:text-xl font-medium">Preventable violations & fines</span>
                  <span className="text-vegas-neon-green text-xl sm:text-2xl font-bold ml-3 drop-shadow-[0_0_8px_rgba(0,255,136,0.4)]">$4K</span>
                </div>
              </div>

              <div className="flex items-start gap-4 bg-vegas-dark-deepest/50 rounded-lg p-4 border border-vegas-neon-cyan/30 hover:border-vegas-neon-green/50 transition-all duration-300 hover:shadow-neon-green">
                <span className="text-vegas-neon-green text-2xl font-bold drop-shadow-[0_0_5px_rgba(0,255,136,0.5)]">•</span>
                <div>
                  <span className="text-white text-lg sm:text-xl font-medium">Operating in low-traffic zones</span>
                  <span className="text-vegas-neon-green text-xl sm:text-2xl font-bold ml-3 drop-shadow-[0_0_8px_rgba(0,255,136,0.4)]">$6K</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 mb-8">
              <X className="text-vegas-neon-pink animate-pulse" size={32} />
              <p className="text-xl sm:text-2xl font-bold text-white">
                How much are{' '}
                <span className="text-vegas-neon-pink drop-shadow-[0_0_10px_rgba(255,0,110,0.5)]">YOU</span>{' '}
                leaving on the table?
              </p>
            </div>
          </div>
        </div>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
          <button
            onClick={handleStartAudit}
            className="group relative px-8 sm:px-12 py-4 sm:py-5 bg-gradient-to-r from-vegas-neon-green to-vegas-neon-cyan text-black font-bold text-lg sm:text-xl rounded-xl shadow-neon-green hover:shadow-neon-cyan transition-all duration-300 transform hover:scale-105 animate-glow"
          >
            <span className="relative z-10">Start Free Audit</span>
            <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-vegas-neon-cyan to-vegas-neon-green opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </button>

          <button
            onClick={handleSeeHow}
            className="px-8 sm:px-12 py-4 sm:py-5 border-2 border-vegas-neon-cyan text-vegas-neon-cyan font-bold text-lg sm:text-xl rounded-xl hover:bg-vegas-neon-cyan/10 hover:shadow-neon-cyan transition-all duration-300 transform hover:scale-105"
          >
            See How S.I. Works
          </button>
        </div>

        {/* Trust badge */}
        <div className="inline-flex items-center gap-2 text-gray-400">
          <div className="flex -space-x-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-vegas-neon-cyan to-vegas-neon-green border-2 border-vegas-dark-deepest shadow-neon-cyan"></div>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-vegas-neon-green to-vegas-neon-cyan border-2 border-vegas-dark-deepest shadow-neon-green"></div>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-vegas-neon-cyan to-vegas-neon-pink border-2 border-vegas-dark-deepest shadow-neon-pink"></div>
          </div>
          <span className="text-sm sm:text-base font-medium">
            Trusted by <span className="text-vegas-neon-green font-bold">50+ Vegas food trucks</span>
          </span>
        </div>
      </div>

      <style>{`
        @keyframes slideDown {
          0% {
            transform: translateY(0);
          }
          100% {
            transform: translateY(50px);
          }
        }

        @keyframes gradient {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        .animate-gradient {
          background-size: 200% auto;
          animation: gradient 3s ease infinite;
        }
      `}</style>
    </section>
  );
}
