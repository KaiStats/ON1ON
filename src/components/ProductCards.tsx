import { DollarSign, Target, FileText, Sparkles } from 'lucide-react';

interface ProductCardProps {
  icon: React.ReactNode;
  price: string;
  headline: string;
  bullets: string[];
  buttonText: string;
  onClick?: () => void;
  accentColor: string;
}

function ProductCard({ icon, price, headline, bullets, buttonText, onClick, accentColor }: ProductCardProps) {
  return (
    <div className="relative bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-8 hover:shadow-[0_0_40px_rgba(0,217,255,0.3)] transition-all duration-300 border border-[#00D9FF]/30 group transform hover:scale-105">
      {/* Glow effect on hover */}
      <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r ${accentColor} blur-xl opacity-0 group-hover:opacity-20 transition-opacity duration-300`}></div>

      <div className="relative">
        <div className="flex items-center justify-between mb-6">
          <div className={`text-[#00D9FF] group-hover:text-[#00FF88] transition-colors`}>
            {icon}
          </div>
          <div className={`bg-gradient-to-r ${accentColor} text-black px-4 py-2 rounded-full font-bold text-lg shadow-lg`}>
            {price}
          </div>
        </div>

        <h3 className="text-2xl font-bold text-white mb-6 group-hover:text-[#00FF88] transition-colors">
          {headline}
        </h3>

        <ul className="space-y-4 mb-8">
          {bullets.map((bullet, index) => (
            <li key={index} className="flex items-start">
              <span className="text-[#00FF88] mr-3 font-bold text-xl">•</span>
              <span className="text-gray-300">{bullet}</span>
            </li>
          ))}
        </ul>

        <button
          onClick={onClick}
          className={`w-full bg-gradient-to-r ${accentColor} text-black font-bold py-4 px-6 rounded-xl transition-all duration-300 text-lg shadow-[0_0_20px_rgba(0,255,136,0.3)] hover:shadow-[0_0_30px_rgba(0,255,136,0.6)] transform hover:scale-105`}
        >
          {buttonText}
        </button>
      </div>
    </div>
  );
}

interface ProductCardsProps {
  onNavigateToRevenueAuditor?: () => void;
  onNavigateToPermitPredictor?: () => void;
  onNavigateToPricing?: () => void;
}

export default function ProductCards({
  onNavigateToRevenueAuditor,
  onNavigateToPermitPredictor,
  onNavigateToPricing
}: ProductCardsProps) {
  const products = [
    {
      icon: <DollarSign size={40} />,
      price: '$197',
      headline: 'Find Hidden Money in 5 Minutes',
      bullets: [
        'Upload 3 photos of your truck',
        'AI finds $5K-$15K in lost revenue',
        'Get specific fixes (costs $0-$500 each)'
      ],
      buttonText: 'Scan My Truck →',
      onClick: onNavigateToRevenueAuditor,
      accentColor: 'from-[#00FF88] to-[#00D9FF]'
    },
    {
      icon: <Target size={40} />,
      price: '$297',
      headline: '87% Approval Accuracy',
      bullets: [
        'Answer 8 quick questions',
        'Know your odds BEFORE applying',
        'Save $300+ in rejection fees'
      ],
      buttonText: 'Check My Odds →',
      onClick: onNavigateToPermitPredictor,
      accentColor: 'from-[#00D9FF] to-[#00FF88]'
    },
    {
      icon: <FileText size={40} />,
      price: '$247',
      headline: 'Festival Applications in 30 Seconds',
      bullets: [
        '40+ Vegas events pre-loaded',
        'Auto-generate applications',
        'Life is Beautiful, EDC, Punk Rock Bowling'
      ],
      buttonText: 'See Events →',
      onClick: onNavigateToPricing,
      accentColor: 'from-[#00FF88] to-[#00D9FF]'
    }
  ];

  return (
    <section data-section="products" className="relative bg-gradient-to-b from-[#0a0a0a] to-[#1a1a2e] py-20 px-4">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(0, 217, 255, 0.3) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      <div className="relative max-w-7xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-[#00D9FF]/20 to-[#00FF88]/20 border border-[#00D9FF]/50 rounded-full px-6 py-2 mb-6">
            <Sparkles className="text-[#00FF88]" size={18} />
            <span className="text-[#00D9FF] font-semibold text-sm sm:text-base">
              S.I.-Powered Solutions
            </span>
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Choose Your <span className="text-[#00FF88]">Money-Making Tool</span>
          </h2>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Each tool pays for itself in the first week. Most trucks save $10K+ in year one.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {products.map((product, index) => (
            <ProductCard key={index} {...product} />
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-12">
          <p className="text-gray-400 text-lg">
            Not sure which tool? Get the{' '}
            <button
              onClick={onNavigateToPricing}
              className="text-[#00FF88] font-bold hover:text-[#00D9FF] transition-colors underline"
            >
              Bundle & Save $200+
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}
