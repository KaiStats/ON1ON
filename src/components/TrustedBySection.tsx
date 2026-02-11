import { Clock, Zap } from 'lucide-react';

export default function TrustedBySection() {
  const brandLogos = [
    { name: 'VegasFoodHub', display: 'VEGAS FOOD HUB' },
    { name: 'StreetEats', display: 'STREET EATS' },
    { name: 'MobileBites', display: 'MOBILE BITES' },
    { name: 'FoodTruckPro', display: 'FOODTRUCK PRO' },
    { name: 'EventCatering', display: 'EVENT CATERING' }
  ];

  return (
    <section className="relative bg-gradient-to-b from-black via-[#0a0a0a] to-black py-16 overflow-hidden border-y border-[#00FF88]/10">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(0, 255, 136, 0.3) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <p className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-2">
            Trusted by Industry Leaders
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Powering Vegas' Top Mobile Food Operations
          </h2>
        </div>

        {/* Scrolling Marquee */}
        <div className="relative mb-16 overflow-hidden">
          <div className="flex animate-marquee whitespace-nowrap">
            {[...brandLogos, ...brandLogos].map((brand, index) => (
              <div
                key={`${brand.name}-${index}`}
                className="inline-flex items-center justify-center mx-8 sm:mx-12"
              >
                <div className="group relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-[#00FF88]/20 to-[#00D9FF]/20 rounded-lg blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <div className="relative bg-gradient-to-br from-zinc-900 to-zinc-800 border border-zinc-700 rounded-lg px-8 py-4 min-w-[200px] text-center hover:border-[#00FF88]/50 transition-all duration-300">
                    <div className="text-xl font-black bg-gradient-to-r from-[#00FF88] to-[#00D9FF] bg-clip-text text-transparent">
                      {brand.display}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl mx-auto">
          {/* Speed Stat */}
          <div className="group relative">
            <div className="absolute inset-0 bg-gradient-to-br from-[#00FF88]/10 to-[#00D9FF]/10 rounded-xl blur-xl"></div>
            <div className="relative bg-gradient-to-br from-zinc-900 to-zinc-800 border border-[#00FF88]/30 rounded-xl p-6 hover:border-[#00FF88]/60 transition-all duration-300">
              <div className="flex items-center gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-[#00FF88]/20 to-[#00D9FF]/20 rounded-lg flex items-center justify-center">
                  <Clock className="text-[#00FF88]" size={24} />
                </div>
                <div>
                  <div className="text-3xl font-black text-white mb-1">&lt;60s</div>
                  <div className="text-sm text-gray-400 font-medium">Go Live Time</div>
                </div>
              </div>
            </div>
          </div>

          {/* Support Stat */}
          <div className="group relative">
            <div className="absolute inset-0 bg-gradient-to-br from-[#FFD700]/10 to-[#FFA500]/10 rounded-xl blur-xl"></div>
            <div className="relative bg-gradient-to-br from-zinc-900 to-zinc-800 border border-[#FFD700]/30 rounded-xl p-6 hover:border-[#FFD700]/60 transition-all duration-300">
              <div className="flex items-center gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-[#FFD700]/20 to-[#FFA500]/20 rounded-lg flex items-center justify-center">
                  <Zap className="text-[#FFD700]" size={24} />
                </div>
                <div>
                  <div className="text-3xl font-black text-white mb-1">24/7</div>
                  <div className="text-sm text-gray-400 font-medium">Support</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes marquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        .animate-marquee {
          animation: marquee 30s linear infinite;
        }

        .animate-marquee:hover {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
}
