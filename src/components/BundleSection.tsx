import { Flame, Star, Zap } from 'lucide-react';

interface BundleSectionProps {
  onNavigateToPricing?: () => void;
}

export default function BundleSection({ onNavigateToPricing }: BundleSectionProps) {
  return (
    <section className="relative bg-gradient-to-b from-[#1a1a2e] to-[#0a0a0a] py-20 px-4">
      {/* Background glow */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#FF006E] rounded-full filter blur-[150px]"></div>
      </div>

      <div className="relative max-w-4xl mx-auto">
        <div className="relative bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-3xl p-8 sm:p-12 text-center border-2 border-[#FF006E] shadow-[0_0_60px_rgba(255,0,110,0.4)] overflow-hidden">
          {/* Animated background */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#FF006E]/10 to-[#00FF88]/10 animate-pulse"></div>

          <div className="absolute -top-4 -right-4 bg-gradient-to-r from-[#FF006E] to-[#00FF88] rounded-full p-3 shadow-lg flex items-center space-x-1 animate-bounce">
            <Star className="text-black fill-black" size={20} />
            <span className="font-bold text-black text-sm">MOST POPULAR</span>
          </div>

          <div className="relative">
            <div className="flex items-center justify-center mb-4">
              <div className="relative">
                <Flame className="text-[#FF006E]" size={48} />
                <Zap className="absolute -top-2 -right-2 text-[#00FF88]" size={24} />
              </div>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
              EMPIRE STARTER BUNDLE
            </h2>
            <p className="text-xl sm:text-2xl text-gray-300 mb-2 font-semibold">
              Get all 3 S.I. tools for{' '}
              <span className="text-[#00FF88] text-3xl font-bold">$597</span>
            </p>
            <p className="text-3xl sm:text-4xl font-bold text-[#FF006E] mb-8">
              Save $144!
            </p>
            <button
              onClick={onNavigateToPricing}
              className="bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black hover:from-[#00D9FF] hover:to-[#00FF88] font-bold py-6 px-16 rounded-xl transition-all duration-300 text-2xl shadow-[0_0_30px_rgba(0,255,136,0.5)] hover:shadow-[0_0_50px_rgba(0,255,136,0.8)] transform hover:scale-105"
            >
              Get The Bundle →
            </button>
            <p className="text-gray-400 mt-6 font-semibold text-lg">
              <span className="text-[#FF006E]">⚡ Launch special</span> - Price increases Nov 15
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
