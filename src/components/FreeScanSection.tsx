import { useNavigate } from 'react-router-dom';
import { Camera, ArrowRight, Sparkles, TrendingUp, DollarSign } from 'lucide-react';

export default function FreeScanSection() {
  const navigate = useNavigate();

  const handleStartScan = () => {
    navigate('/revenue-scan');
  };

  return (
    <section className="relative bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-12 sm:py-20 px-4 overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(255, 107, 53, 0.4) 1px, transparent 0)`,
          backgroundSize: '40px 40px',
          animation: 'pulse 4s ease-in-out infinite'
        }}></div>
      </div>

      <div className="relative max-w-6xl mx-auto">
        {/* Free Badge */}
        <div className="flex justify-center mb-6 sm:mb-8">
          <div className="inline-flex items-center gap-1.5 sm:gap-2 bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] px-4 sm:px-8 py-2 sm:py-3 rounded-full shadow-[0_0_30px_rgba(255,107,53,0.5)]">
            <Sparkles className="text-white flex-shrink-0" size={18} />
            <span className="text-white font-black text-sm sm:text-base md:text-xl text-center">
              LIMITED TIME: FREE $500 REVENUE SCAN
            </span>
            <Sparkles className="text-white flex-shrink-0" size={18} />
          </div>
        </div>

        {/* Main Content */}
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white mb-4 sm:mb-6 leading-tight px-2">
            Get Your <span className="text-[#FF6B35]">FREE</span> AI Revenue Analysis
          </h2>
          <p className="text-lg sm:text-xl md:text-2xl text-gray-300 mb-3 sm:mb-4 px-2">
            <span className="line-through text-gray-500">$500 Value</span>{' '}
            <span className="text-[#00FF88] font-bold">→ FREE Today</span>
          </p>
          <p className="text-base sm:text-lg md:text-xl text-gray-400 max-w-3xl mx-auto px-2">
            Upload 3 photos. Get a complete AI-powered business analysis in minutes.
            See exactly how much revenue you're leaving on the table.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mb-8 sm:mb-12">
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#FF6B35]/30 rounded-xl p-5 sm:p-6">
            <div className="bg-[#FF6B35]/20 w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center mb-3 sm:mb-4 mx-auto">
              <Camera className="text-[#FF6B35]" size={28} />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white mb-2 text-center">3 Quick Photos</h3>
            <p className="text-gray-400 text-center text-sm">
              Menu board, interior, and exterior. Takes 2 minutes with your phone.
            </p>
          </div>

          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/30 rounded-xl p-5 sm:p-6">
            <div className="bg-[#00FF88]/20 w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center mb-3 sm:mb-4 mx-auto">
              <Sparkles className="text-[#00FF88]" size={28} />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white mb-2 text-center">AI Analysis</h3>
            <p className="text-gray-400 text-center text-sm">
              Advanced AI analyzes your pricing, menu, operations, and branding.
            </p>
          </div>

          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00D9FF]/30 rounded-xl p-5 sm:p-6">
            <div className="bg-[#00D9FF]/20 w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center mb-3 sm:mb-4 mx-auto">
              <TrendingUp className="text-[#00D9FF]" size={28} />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white mb-2 text-center">Revenue Report</h3>
            <p className="text-gray-400 text-center text-sm">
              Get specific recommendations with dollar amounts for each opportunity.
            </p>
          </div>
        </div>

        {/* What You'll Discover */}
        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#FF6B35]/30 rounded-2xl p-5 sm:p-8 mb-8 sm:mb-12">
          <h3 className="text-2xl sm:text-3xl font-black text-white mb-4 sm:mb-6 text-center px-2">
            What You'll Discover in Your FREE Report:
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            <div className="flex items-start gap-3">
              <div className="bg-[#00FF88]/20 rounded-full p-1 mt-1">
                <DollarSign className="text-[#00FF88]" size={20} />
              </div>
              <div>
                <p className="text-white font-semibold">Menu Pricing Analysis</p>
                <p className="text-gray-400 text-sm">Find underpriced items leaving money on the table</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="bg-[#00FF88]/20 rounded-full p-1 mt-1">
                <DollarSign className="text-[#00FF88]" size={20} />
              </div>
              <div>
                <p className="text-white font-semibold">Efficiency Score</p>
                <p className="text-gray-400 text-sm">See how your operation stacks up (0-100 scale)</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="bg-[#00FF88]/20 rounded-full p-1 mt-1">
                <DollarSign className="text-[#00FF88]" size={20} />
              </div>
              <div>
                <p className="text-white font-semibold">Revenue Opportunities</p>
                <p className="text-gray-400 text-sm">Specific fixes with annual dollar impact</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="bg-[#00FF88]/20 rounded-full p-1 mt-1">
                <DollarSign className="text-[#00FF88]" size={20} />
              </div>
              <div>
                <p className="text-white font-semibold">Quick Wins</p>
                <p className="text-gray-400 text-sm">Easy changes you can implement today</p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Button */}
        <div className="text-center px-2">
          <button
            onClick={handleStartScan}
            className="group inline-flex items-center justify-center gap-2 sm:gap-3 bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] hover:shadow-[0_0_40px_rgba(255,107,53,0.7)] text-white font-black text-base sm:text-xl md:text-2xl px-6 sm:px-10 md:px-12 py-4 sm:py-5 md:py-6 rounded-xl transition-all transform hover:scale-105 shadow-[0_0_30px_rgba(255,107,53,0.4)] w-full sm:w-auto max-w-lg mx-auto focus:outline-none focus:ring-2 focus:ring-[#FF6B35] focus:ring-offset-2 focus:ring-offset-black active:scale-95"
            aria-label="Start your free $500 revenue scan now"
          >
            <Camera size={24} className="flex-shrink-0 sm:w-7 sm:h-7 md:w-8 md:h-8" aria-hidden="true" />
            <span className="leading-tight">START YOUR FREE $500 SCAN NOW</span>
            <ArrowRight size={24} className="flex-shrink-0 sm:w-7 sm:h-7 md:w-8 md:h-8 group-hover:translate-x-2 transition-transform" aria-hidden="true" />
          </button>
          <p className="text-gray-400 mt-3 sm:mt-4 text-xs sm:text-sm px-2">
            No credit card required • Takes 5 minutes • Instant results
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 mt-4 sm:mt-6 text-xs sm:text-sm text-gray-500">
            <span className="flex items-center gap-1.5 sm:gap-2">
              <div className="w-2 h-2 bg-[#00FF88] rounded-full flex-shrink-0"></div>
              No Sign-Up Required
            </span>
            <span className="flex items-center gap-1.5 sm:gap-2">
              <div className="w-2 h-2 bg-[#00FF88] rounded-full flex-shrink-0"></div>
              100% Private
            </span>
            <span className="flex items-center gap-1.5 sm:gap-2">
              <div className="w-2 h-2 bg-[#00FF88] rounded-full flex-shrink-0"></div>
              AI-Powered
            </span>
          </div>
        </div>

        {/* Social Proof */}
        <div className="mt-8 sm:mt-12 text-center px-2">
          <p className="text-gray-400 mb-3 sm:mb-4 text-sm sm:text-base">Already helped Vegas operators find:</p>
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8">
            <div className="flex-shrink-0">
              <div className="text-2xl sm:text-3xl font-black text-[#FF6B35]">$847K+</div>
              <div className="text-xs sm:text-sm text-gray-500">Revenue Identified</div>
            </div>
            <div className="hidden sm:block w-px h-12 bg-gray-700"></div>
            <div className="flex-shrink-0">
              <div className="text-2xl sm:text-3xl font-black text-[#00FF88]">Beta</div>
              <div className="text-xs sm:text-sm text-gray-500">Testing Phase</div>
            </div>
            <div className="hidden sm:block w-px h-12 bg-gray-700"></div>
            <div className="flex-shrink-0">
              <div className="text-2xl sm:text-3xl font-black text-[#00D9FF]">$6,669</div>
              <div className="text-xs sm:text-sm text-gray-500">Avg. Opportunity Found</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
