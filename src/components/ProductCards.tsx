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
    <div className="relative bg-card-gradient rounded-2xl p-8 hover:shadow-neon-cyan transition-all duration-300 border border-vegas-neon-cyan/30 group transform hover:scale-105">
      {/* Glow effect on hover */}
      <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r ${accentColor} blur-xl opacity-0 group-hover:opacity-20 transition-opacity duration-300`}></div>

      <div className="relative">
        <div className="flex items-center justify-between mb-6">
          <div className={`text-vegas-neon-cyan group-hover:text-vegas-neon-green transition-colors`}>
            {icon}
          </div>
          <div className={`bg-gradient-to-r ${accentColor} text-black px-4 py-2 rounded-full font-bold text-lg shadow-neon-green`}>
            {price}
          </div>
        </div>

        <h3 className="text-2xl font-bold text-white mb-6 group-hover:text-vegas-neon-green transition-colors">
          {headline}
        </h3>

        <ul className="space-y-4 mb-8">
          {bullets.map((bullet, index) => (
            <li key={index} className="flex items-start">
              <span className="text-vegas-neon-green mr-3 font-bold text-xl drop-shadow-[0_0_5px_rgba(0,255,136,0.5)]">•</span>
              <span className="text-gray-300">{bullet}</span>
            </li>
          ))}
        </ul>

        <button
          onClick={onClick}
          className={`w-full bg-gradient-to-r ${accentColor} text-black font-bold py-4 px-6 rounded-xl transition-all duration-300 text-lg shadow-neon-green hover:shadow-neon-cyan transform hover:scale-105`}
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
      accentColor: 'from-vegas-neon-green to-vegas-neon-cyan'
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
      accentColor: 'from-vegas-neon-cyan to-vegas-neon-green'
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
      accentColor: 'from-vegas-neon-green to-vegas-neon-cyan'
    }
  ];

  return (
    <section data-section="products" className="relative bg-vegas-gradient py-20 px-4">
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
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-vegas-neon-cyan/20 to-vegas-neon-green/20 border border-vegas-neon-cyan/50 rounded-full px-6 py-2 mb-6 shadow-neon-cyan">
            <Sparkles className="text-vegas-neon-green" size={18} />
            <span className="text-vegas-neon-cyan font-semibold text-sm sm:text-base">
              S.I.-Powered Solutions
            </span>
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Choose Your <span className="text-vegas-neon-green drop-shadow-[0_0_10px_rgba(0,255,136,0.5)]">Money-Making Tool</span>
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
              className="text-vegas-neon-green font-bold hover:text-vegas-neon-cyan transition-colors underline"
            >
              Bundle & Save $200+
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}
