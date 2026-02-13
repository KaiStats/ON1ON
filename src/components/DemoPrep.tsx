import { useNavigate } from 'react-router-dom';
import { Camera, DollarSign, Target } from 'lucide-react';

export default function DemoPrep() {
  const navigate = useNavigate();

  const handleFreeScan = () => {
    navigate('/revenue-scan');
  };

  return (
    <section className="relative bg-gradient-to-b from-[#1a1a2e] to-[#0a0a0a] py-20 px-4">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(0, 255, 136, 0.3) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      <div className="relative max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl sm:text-5xl font-black text-white mb-4">
            📋 Have These Ready <span className="text-[#00FF88]">(Takes 5 Minutes)</span>
          </h2>
          <p className="text-gray-300 text-lg mb-4">
            This prep makes your demo 3x more valuable. Seriously, don't skip it.
          </p>

          {/* Free Scan CTA */}
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] px-6 py-3 rounded-full shadow-[0_0_20px_rgba(255,107,53,0.4)] mt-4">
            <span className="text-white font-bold text-sm">
              💡 Or try our{' '}
              <button onClick={handleFreeScan} className="underline hover:text-black transition-colors font-black">
                FREE $500 AI Scan
              </button>
              {' '}instead
            </span>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00D9FF]/30 rounded-xl p-8">
            <div className="flex items-start gap-4">
              <div className="bg-[#00D9FF]/20 p-3 rounded-lg">
                <Camera className="text-[#00D9FF]" size={32} />
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-black text-white mb-3">📸 3 Quick Photos</h3>
                <p className="text-gray-300">
                  Menu board (shows pricing), truck interior (equipment visible), exterior shot (branding/condition). Use your phone. Doesn't need to be perfect.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/30 rounded-xl p-8">
            <div className="flex items-start gap-4">
              <div className="bg-[#00FF88]/20 p-3 rounded-lg">
                <DollarSign className="text-[#00FF88]" size={32} />
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-black text-white mb-3">💰 Last Month's Revenue</h3>
                <p className="text-gray-300">
                  Ballpark is fine! "$18K in October" or "About $600/day average." AI uses this to calculate your specific savings, not generic numbers.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#FF006E]/30 rounded-xl p-8">
            <div className="flex items-start gap-4">
              <div className="bg-[#FF006E]/20 p-3 rounded-lg">
                <Target className="text-[#FF006E]" size={32} />
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-black text-white mb-3">🎯 Your Biggest Pain Point</h3>
                <p className="text-gray-300">
                  Permits rejected? Can't find good spots? Events ignoring you? We'll solve YOUR problem first, not waste time on features you don't need.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
