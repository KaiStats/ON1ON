import { DollarSign, Target, FileText } from 'lucide-react';

interface ProductCardProps {
  icon: React.ReactNode;
  price: string;
  headline: string;
  bullets: string[];
  buttonText: string;
  onClick?: () => void;
}

function ProductCard({ icon, price, headline, bullets, buttonText, onClick }: ProductCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-shadow border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <div className="text-[#FF6B35]">{icon}</div>
        <div className="bg-[#FF6B35] text-white px-4 py-2 rounded-full font-bold text-lg">
          {price}
        </div>
      </div>

      <h3 className="text-2xl font-bold text-black mb-6">{headline}</h3>

      <ul className="space-y-4 mb-8">
        {bullets.map((bullet, index) => (
          <li key={index} className="flex items-start">
            <span className="text-[#FF6B35] mr-2 font-bold">•</span>
            <span className="text-gray-700">{bullet}</span>
          </li>
        ))}
      </ul>

      <button
        onClick={onClick}
        className="w-full bg-[#FF6B35] hover:bg-[#FF5722] text-white font-semibold py-4 px-6 rounded-xl transition-colors text-lg"
      >
        {buttonText}
      </button>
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
      onClick: onNavigateToRevenueAuditor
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
      onClick: onNavigateToPermitPredictor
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
      onClick: onNavigateToPricing
    }
  ];

  return (
    <section className="bg-gray-50 py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {products.map((product, index) => (
            <ProductCard key={index} {...product} />
          ))}
        </div>
      </div>
    </section>
  );
}
