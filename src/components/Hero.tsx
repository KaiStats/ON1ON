import { Clock, TrendingUp, DollarSign, Zap, Shield, Users } from 'lucide-react';

export default function Hero() {
  const handleBookDemo = () => {
    const demoSection = document.getElementById('demo');
    if (demoSection) {
      demoSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative min-h-screen bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] pt-20 pb-16 px-4 sm:pt-24 sm:pb-20 overflow-hidden">
      {/* Animated background pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(0, 255, 136, 0.3) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      {/* Glowing orbs */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-[#00FF88] rounded-full filter blur-[100px] opacity-10 animate-pulse"></div>
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-[#00D9FF] rounded-full filter blur-[120px] opacity-10 animate-pulse" style={{ animationDelay: '1s' }}></div>

      <div className="relative max-w-7xl mx-auto">
        {/* Header with urgency badge */}
        <div className="flex justify-between items-center mb-8 sm:mb-12">
          <div className="text-2xl font-black text-white">ON1ON.Live</div>
          <div className="hidden sm:flex items-center gap-2 bg-[#FF006E]/20 border border-[#FF006E] rounded-full px-4 py-2 animate-pulse">
            <div className="w-2 h-2 bg-[#FF006E] rounded-full animate-ping"></div>
            <span className="text-[#FF006E] text-sm font-bold">3 Demo Spots Left Today</span>
          </div>
        </div>

        {/* Main Headline - Benefit-Driven */}
        <div className="text-center mb-10 sm:mb-12">
          <div className="inline-block mb-4 sm:mb-6">
            <div className="bg-gradient-to-r from-[#FFD700]/20 to-[#FF006E]/20 border border-[#FFD700] rounded-full px-4 sm:px-6 py-2 sm:py-3">
              <p className="text-[#FFD700] text-xs sm:text-sm font-bold uppercase tracking-wide">
                For Las Vegas Food Truck Operators
              </p>
            </div>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl xl:text-8xl font-black mb-4 sm:mb-6 leading-[1.1] tracking-tight px-2">
            <span className="block text-white mb-2">Stop Losing</span>
            <span className="block bg-gradient-to-r from-[#FF006E] via-[#FF6B35] to-[#FFD700] bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(255,0,110,0.5)]">
              $14,000+ Yearly
            </span>
            <span className="block text-white text-3xl sm:text-4xl lg:text-5xl mt-2 sm:mt-4">
              to Hidden Revenue Leaks
            </span>
          </h1>

          <p className="text-lg sm:text-2xl lg:text-3xl text-gray-300 mb-4 sm:mb-6 font-bold max-w-4xl mx-auto px-4 leading-tight">
            Our AI Finds Your Exact Leaks + Fixes in One 15-Minute Demo
          </p>

          <p className="text-sm sm:text-base lg:text-lg text-gray-400 max-w-3xl mx-auto mb-3 px-4">
            Vegas-trained AI scans your operation and reveals permit gaps, pricing mistakes,
            and bad parking spots—then shows you how to fix each one. Live.
          </p>

          <div className="flex items-center justify-center gap-2 text-[#00FF88] text-sm sm:text-base font-semibold mb-6 px-4">
            <Users className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>Join the Vegas Beta - Looking for first 25 operators</span>
          </div>

          {/* MEGA CTA - High Contrast */}
          <div className="max-w-2xl mx-auto mb-6 px-4">
            <button
              onClick={handleBookDemo}
              className="group relative w-full bg-gradient-to-r from-[#FF006E] to-[#FF6B35] text-white font-black text-xl sm:text-2xl lg:text-3xl px-8 sm:px-12 py-6 sm:py-8 rounded-2xl shadow-[0_0_40px_rgba(255,0,110,0.6)] hover:shadow-[0_0_60px_rgba(255,0,110,0.8)] transition-all duration-300 transform hover:scale-105 active:scale-95 border-4 border-white/20 focus:outline-none focus:ring-4 focus:ring-[#FFD700] focus:ring-offset-4 focus:ring-offset-[#0a0a0a] overflow-hidden"
              aria-label="Claim my demo spot now"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[200%] transition-transform duration-1000"></span>
              <span className="relative flex items-center justify-center gap-3">
                <Zap className="w-6 h-6 sm:w-8 sm:h-8 animate-pulse" />
                Claim My Free Demo
                <span className="text-2xl">→</span>
              </span>
            </button>

            <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 text-xs sm:text-sm text-gray-400">
              <span className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#00FF88]" />
                No credit card required
              </span>
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#00FF88]" />
                Only 15 minutes
              </span>
              <span className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-[#00FF88]" />
                Free $500 revenue analysis
              </span>
            </div>
          </div>

        </div>

        {/* Key Stats - Conversion-Focused */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-12 sm:mb-16 max-w-5xl mx-auto">
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-2 border-[#00FF88]/50 rounded-2xl p-6 sm:p-8 text-center transform hover:scale-105 transition-all duration-300 hover:border-[#00FF88] hover:shadow-[0_0_30px_rgba(0,255,136,0.3)]">
            <Clock className="w-10 h-10 sm:w-12 sm:h-12 text-[#00FF88] mx-auto mb-3" />
            <div className="text-4xl sm:text-5xl font-black text-white mb-2">15min</div>
            <div className="text-gray-400 text-sm sm:text-base font-semibold">To See Your Leaks</div>
          </div>
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-2 border-[#00D9FF]/50 rounded-2xl p-6 sm:p-8 text-center transform hover:scale-105 transition-all duration-300 hover:border-[#00D9FF] hover:shadow-[0_0_30px_rgba(0,217,255,0.3)]">
            <TrendingUp className="w-10 h-10 sm:w-12 sm:h-12 text-[#00D9FF] mx-auto mb-3" />
            <div className="text-4xl sm:text-5xl font-black text-white mb-2">Beta</div>
            <div className="text-gray-400 text-sm sm:text-base font-semibold">Testing Phase</div>
          </div>
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-2 border-[#FFD700]/50 rounded-2xl p-6 sm:p-8 text-center transform hover:scale-105 transition-all duration-300 hover:border-[#FFD700] hover:shadow-[0_0_30px_rgba(255,215,0,0.3)]">
            <DollarSign className="w-10 h-10 sm:w-12 sm:h-12 text-[#FFD700] mx-auto mb-3" />
            <div className="text-4xl sm:text-5xl font-black text-white mb-2">$14K+</div>
            <div className="text-gray-400 text-sm sm:text-base font-semibold">Average Recovery</div>
          </div>
        </div>

        {/* Where Your Money Goes - Streamlined */}
        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-2 border-[#FF006E]/50 rounded-2xl p-6 sm:p-8 lg:p-10 max-w-5xl mx-auto mb-8 sm:mb-12 shadow-[0_0_40px_rgba(255,0,110,0.2)]">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-3 mb-4">
              <span className="text-4xl sm:text-5xl">🔥</span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white">
                Where Your $14K+ Goes
              </h2>
              <span className="text-4xl sm:text-5xl">🔥</span>
            </div>
            <p className="text-sm sm:text-base text-gray-400 max-w-2xl mx-auto">
              Our Vegas-trained AI analyzes local market data. Common revenue leaks include:
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 sm:gap-4 mb-8">
            <div className="bg-gradient-to-br from-[#0a0a0a] to-[#1a1a2e] border border-[#FF006E]/30 rounded-xl p-4 sm:p-5 hover:border-[#FF006E] transition-all duration-300">
              <div className="flex justify-between items-start mb-2">
                <span className="text-base sm:text-lg text-gray-200 font-semibold">Underpriced Items</span>
                <span className="text-[#FF006E] text-2xl sm:text-3xl font-black">$4,800</span>
              </div>
              <p className="text-xs sm:text-sm text-gray-500">Missing competitive pricing intelligence</p>
            </div>

            <div className="bg-gradient-to-br from-[#0a0a0a] to-[#1a1a2e] border border-[#FF006E]/30 rounded-xl p-4 sm:p-5 hover:border-[#FF006E] transition-all duration-300">
              <div className="flex justify-between items-start mb-2">
                <span className="text-base sm:text-lg text-gray-200 font-semibold">Wrong Parking Zones</span>
                <span className="text-[#FF006E] text-2xl sm:text-3xl font-black">$3,200</span>
              </div>
              <p className="text-xs sm:text-sm text-gray-500">No real-time foot traffic data</p>
            </div>

            <div className="bg-gradient-to-br from-[#0a0a0a] to-[#1a1a2e] border border-[#FF006E]/30 rounded-xl p-4 sm:p-5 hover:border-[#FF006E] transition-all duration-300">
              <div className="flex justify-between items-start mb-2">
                <span className="text-base sm:text-lg text-gray-200 font-semibold">Avoidable Fines</span>
                <span className="text-[#FF006E] text-2xl sm:text-3xl font-black">$2,500</span>
              </div>
              <p className="text-xs sm:text-sm text-gray-500">Permit gaps and compliance issues</p>
            </div>

            <div className="bg-gradient-to-br from-[#0a0a0a] to-[#1a1a2e] border border-[#FF006E]/30 rounded-xl p-4 sm:p-5 hover:border-[#FF006E] transition-all duration-300">
              <div className="flex justify-between items-start mb-2">
                <span className="text-base sm:text-lg text-gray-200 font-semibold">Missed Events</span>
                <span className="text-[#FF006E] text-2xl sm:text-3xl font-black">$3,500</span>
              </div>
              <p className="text-xs sm:text-sm text-gray-500">No event calendar optimization</p>
            </div>
          </div>

          <div className="bg-[#FF006E]/10 border-2 border-[#FF006E] rounded-xl p-4 sm:p-6 text-center mb-6">
            <p className="text-gray-300 text-sm sm:text-base mb-2">Total Annual Loss</p>
            <p className="text-white text-3xl sm:text-4xl lg:text-5xl font-black mb-2">
              = $14,000+
            </p>
            <p className="text-[#FFD700] text-sm sm:text-base font-bold">
              That you'll never recover... unless you see this demo
            </p>
          </div>

          <button
            onClick={handleBookDemo}
            className="group relative w-full bg-gradient-to-r from-[#FF006E] to-[#FF6B35] text-white font-black text-lg sm:text-xl px-8 py-5 sm:py-6 rounded-xl shadow-[0_0_30px_rgba(255,0,110,0.5)] hover:shadow-[0_0_50px_rgba(255,0,110,0.7)] transition-all duration-300 transform active:scale-95 hover:scale-105 border-2 border-white/20 focus:outline-none focus:ring-4 focus:ring-[#FFD700] focus:ring-offset-2 focus:ring-offset-[#0a0a0a] overflow-hidden"
            aria-label="Stop losing money - book demo"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[200%] transition-transform duration-1000"></span>
            <span className="relative flex items-center justify-center gap-3">
              <Zap className="w-5 h-5 sm:w-6 sm:h-6" />
              Stop the Bleeding - Book My Demo
              <span className="text-xl sm:text-2xl">→</span>
            </span>
          </button>
        </div>

        {/* Secondary Action */}
        <div className="text-center max-w-4xl mx-auto">
          <div className="mb-8">
            <p className="text-gray-400 text-sm sm:text-base mb-4">
              Not ready for a demo?{' '}
              <button
                onClick={() => {
                  const pricingSection = document.getElementById('pricing');
                  if (pricingSection) {
                    pricingSection.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="text-[#FFD700] font-bold hover:text-[#00FF88] underline transition-colors focus:outline-none focus:ring-2 focus:ring-[#FFD700] focus:ring-offset-2 focus:ring-offset-[#0a0a0a] rounded px-1"
              >
                See pricing plans
              </button>
              {' '}or scroll to learn more
            </p>
          </div>

          {/* Value Props - Compact */}
          <div className="bg-gradient-to-r from-[#00FF88]/5 to-[#00D9FF]/5 border border-[#00FF88]/20 rounded-xl p-4 sm:p-6 mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              <div className="flex items-center justify-center gap-2 text-center">
                <span className="text-[#00FF88] text-lg">✓</span>
                <span className="text-white text-sm sm:text-base font-semibold">No Contracts</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-center">
                <span className="text-[#00FF88] text-lg">✓</span>
                <span className="text-white text-sm sm:text-base font-semibold">Cancel Anytime</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-center">
                <span className="text-[#00FF88] text-lg">✓</span>
                <span className="text-white text-sm sm:text-base font-semibold">From $47/mo</span>
              </div>
            </div>
          </div>

          {/* Trust Badges - Compact Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3 mb-6 max-w-5xl mx-auto">
            <div className="flex items-center gap-2 bg-[#1a1a2e] border border-[#00FF88]/20 rounded-lg px-2 sm:px-3 py-2 justify-center hover:border-[#00FF88]/50 transition-colors">
              <span className="text-[#00FF88]">📊</span>
              <span className="text-gray-300 text-xs sm:text-sm font-semibold whitespace-nowrap">150+ Events</span>
            </div>
            <div className="flex items-center gap-2 bg-[#1a1a2e] border border-[#00FF88]/20 rounded-lg px-2 sm:px-3 py-2 justify-center hover:border-[#00FF88]/50 transition-colors">
              <span className="text-[#00FF88]">🚚</span>
              <span className="text-gray-300 text-xs sm:text-sm font-semibold whitespace-nowrap">Vegas Beta</span>
            </div>
            <div className="flex items-center gap-2 bg-[#1a1a2e] border border-[#00FF88]/20 rounded-lg px-2 sm:px-3 py-2 justify-center hover:border-[#00FF88]/50 transition-colors">
              <span className="text-[#00FF88]">⭐</span>
              <span className="text-gray-300 text-xs sm:text-sm font-semibold whitespace-nowrap">4.9/5 Rating</span>
            </div>
            <div className="flex items-center gap-2 bg-[#1a1a2e] border border-[#00FF88]/20 rounded-lg px-2 sm:px-3 py-2 justify-center hover:border-[#00FF88]/50 transition-colors">
              <span className="text-[#00FF88]">🔒</span>
              <span className="text-gray-300 text-xs sm:text-sm font-semibold whitespace-nowrap">Bank Security</span>
            </div>
            <div className="flex items-center gap-2 bg-[#1a1a2e] border border-[#00FF88]/20 rounded-lg px-2 sm:px-3 py-2 justify-center hover:border-[#00FF88]/50 transition-colors col-span-2 sm:col-span-1">
              <span className="text-[#00FF88]">✓</span>
              <span className="text-gray-300 text-xs sm:text-sm font-semibold whitespace-nowrap">PCI Compliant</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
