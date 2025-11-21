import { Check, AlertTriangle, MapPin, DollarSign, TrendingDown, Users, BarChart3, Clock } from 'lucide-react';

interface StartFreeDashboardProps {
  onNavigateToSignUp?: () => void;
}

export default function StartFreeDashboard({ onNavigateToSignUp }: StartFreeDashboardProps) {
  const freeFeatures = [
    '8 compliance alerts (permits, health, zones)',
    'Basic location tracking',
    'Revenue opportunity notifications (limited)',
    'Weekly savings report',
    'Access to community forum'
  ];

  const handleStartFree = () => {
    if (onNavigateToSignUp) {
      onNavigateToSignUp();
    } else {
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
    }
  };

  return (
    <section className="relative bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-20 px-4">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(0, 217, 255, 0.3) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      <div className="relative max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-[#00FF88]/20 to-[#00FF88]/20 border border-[#00FF88]/50 rounded-full px-6 py-2 mb-6">
            <DollarSign className="text-[#00FF88]" size={18} />
            <span className="text-[#00FF88] font-semibold text-sm sm:text-base">
              Start for $0
            </span>
          </div>

          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-4">
            Try It <span className="text-[#00FF88]">Free</span>.
          </h2>
          <h3 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-6">
            See Revenue Leaks in Real-Time.
          </h3>

          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            No credit card. No commitment. Just instant insights into where your money is going.
          </p>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-12">
          {/* Dashboard Visual */}
          <div className="order-2 lg:order-1">
            <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-6 border border-[#00D9FF]/30 shadow-[0_0_40px_rgba(0,217,255,0.2)]">
              {/* Dashboard Header */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-700">
                <h4 className="text-white font-bold text-lg">SymbioComp Dashboard</h4>
                <span className="text-[#00FF88] text-xs font-bold px-3 py-1 bg-[#00FF88]/20 rounded-full">
                  FREE
                </span>
              </div>

              {/* Main Revenue Metric */}
              <div className="bg-gradient-to-br from-[#FF006E]/20 to-[#FF006E]/10 border-2 border-[#FF006E] rounded-xl p-6 mb-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#FF006E] opacity-10 blur-3xl"></div>
                <div className="relative">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingDown className="text-[#FF006E]" size={24} />
                    <span className="text-gray-300 text-sm font-semibold">THIS WEEK</span>
                  </div>
                  <div className="text-5xl sm:text-6xl font-black text-[#FF006E] mb-2 animate-pulse">
                    $340
                  </div>
                  <div className="text-gray-300 text-lg">Revenue Lost</div>
                </div>
              </div>

              {/* Mini Stats Grid */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-[#0a0a0a]/50 rounded-lg p-4 border border-[#00D9FF]/20">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="text-[#FF006E]" size={18} />
                    <span className="text-gray-400 text-xs">Alerts</span>
                  </div>
                  <div className="text-2xl font-bold text-white">3</div>
                  <div className="text-gray-500 text-xs">Need attention</div>
                </div>

                <div className="bg-[#0a0a0a]/50 rounded-lg p-4 border border-[#00D9FF]/20">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="text-[#00D9FF]" size={18} />
                    <span className="text-gray-400 text-xs">Locations</span>
                  </div>
                  <div className="text-2xl font-bold text-white">12</div>
                  <div className="text-gray-500 text-xs">Tracked this week</div>
                </div>

                <div className="bg-[#0a0a0a]/50 rounded-lg p-4 border border-[#00D9FF]/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="text-[#00FF88]" size={18} />
                    <span className="text-gray-400 text-xs">Hours</span>
                  </div>
                  <div className="text-2xl font-bold text-white">48</div>
                  <div className="text-gray-500 text-xs">Operating time</div>
                </div>

                <div className="bg-[#0a0a0a]/50 rounded-lg p-4 border border-[#00D9FF]/20">
                  <div className="flex items-center gap-2 mb-2">
                    <BarChart3 className="text-[#00FF88]" size={18} />
                    <span className="text-gray-400 text-xs">Opportunities</span>
                  </div>
                  <div className="text-2xl font-bold text-white">5</div>
                  <div className="text-gray-500 text-xs">This week</div>
                </div>
              </div>

              {/* Recent Alert Example */}
              <div className="bg-gradient-to-r from-[#FF006E]/10 to-transparent border-l-4 border-[#FF006E] rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="text-[#FF006E] flex-shrink-0 mt-1" size={20} />
                  <div>
                    <div className="text-white font-semibold text-sm mb-1">
                      Health Permit Expiring Soon
                    </div>
                    <div className="text-gray-400 text-xs">
                      Renew by Nov 28 to avoid $500 fine
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Features List */}
          <div className="order-1 lg:order-2">
            <div className="mb-8">
              <h3 className="text-3xl sm:text-4xl font-black text-white mb-4">
                Free Tier Includes:
              </h3>
              <div className="space-y-4">
                {freeFeatures.map((feature, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="mt-1 p-1 rounded-full bg-gradient-to-r from-[#00FF88] to-[#00D9FF]">
                      <Check size={16} className="text-black" />
                    </div>
                    <span className="text-gray-300 text-lg">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Hook */}
            <div className="bg-gradient-to-r from-[#00FF88]/10 to-[#00D9FF]/10 border-l-4 border-[#00FF88] rounded-lg p-6 mb-8">
              <p className="text-gray-200 text-lg leading-relaxed">
                <span className="text-[#00FF88] font-bold">Real talk:</span> The free version alone saves most trucks $2-3K/year. The paid products? That's when it gets serious.
              </p>
            </div>

            {/* CTA */}
            <div>
              <button
                onClick={handleStartFree}
                className="w-full py-6 px-8 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold text-xl rounded-xl shadow-[0_0_40px_rgba(0,255,136,0.5)] hover:shadow-[0_0_60px_rgba(0,255,136,0.8)] transition-all duration-300 transform hover:scale-105 mb-4"
              >
                Start Free Dashboard →
              </button>
              <div className="text-center space-y-1">
                <p className="text-gray-400 text-sm">
                  No credit card required • Upgrade anytime
                </p>
                <p className="text-[#00FF88] text-xs font-semibold">
                  Takes 60 seconds to set up
                </p>
              </div>
            </div>

            {/* Community Badge */}
            <div className="mt-8 flex items-center gap-3 bg-gradient-to-r from-[#1a1a2e] to-[#0f0f1e] border border-[#00D9FF]/30 rounded-lg p-4">
              <Users className="text-[#00D9FF]" size={32} />
              <div>
                <div className="text-white font-bold">Join 400+ Vegas Food Trucks</div>
                <div className="text-gray-400 text-sm">Already using SymbioComp</div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Notice */}
        <div className="text-center">
          <div className="inline-block bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00D9FF]/30 rounded-xl px-6 py-4">
            <p className="text-gray-300">
              <span className="text-[#00D9FF] font-bold">Free forever.</span> No forced upgrades. But when you're ready to unlock permit prediction and revenue audits, we're here.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
