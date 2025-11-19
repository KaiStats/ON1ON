import { Flame, Star } from 'lucide-react';

interface BundleSectionProps {
  onNavigateToPricing?: () => void;
}

export default function BundleSection({ onNavigateToPricing }: BundleSectionProps) {
  return (
    <section className="bg-white py-16 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="pulse-bundle bg-gradient-to-r from-[#FF6B35] to-[#FF5722] rounded-3xl p-8 sm:p-12 text-center border-4 border-[#FF6B35] shadow-2xl relative">
          <div className="absolute -top-4 -right-4 bg-white rounded-full p-3 shadow-lg flex items-center space-x-1">
            <Star className="text-[#FF6B35] fill-[#FF6B35]" size={20} />
            <span className="font-bold text-[#FF6B35] text-sm">MOST POPULAR</span>
          </div>

          <div className="flex items-center justify-center mb-4">
            <Flame className="text-white" size={48} />
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            EMPIRE STARTER BUNDLE
          </h2>
          <p className="text-xl sm:text-2xl text-white mb-2 font-semibold">
            Get all 3 products for $597
          </p>
          <p className="text-3xl sm:text-4xl font-bold text-[#FFD700] mb-8">
            Save $144!
          </p>
          <button
            onClick={onNavigateToPricing}
            className="bg-white text-[#FF6B35] hover:bg-gray-100 font-bold py-6 px-16 rounded-xl transition-colors text-2xl shadow-lg"
          >
            Get The Bundle →
          </button>
          <p className="text-white mt-6 font-semibold text-lg">
            Launch special - Price increases Nov 15
          </p>
        </div>
      </div>
    </section>
  );
}
