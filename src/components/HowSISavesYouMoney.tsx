import { useState } from 'react';
import { Check, DollarSign, Target, FileText, Sparkles, Gift } from 'lucide-react';

interface ProductFeature {
  text: string;
}

interface ProductTab {
  id: string;
  icon: React.ReactNode;
  name: string;
  price: string;
  tagline: string;
  visualDescription: string;
  features: ProductFeature[];
  hook: string;
  ctaText: string;
  accentColor: string;
}

interface HowSISavesYouMoneyProps {
  onNavigateToRevenueAuditor?: () => void;
  onNavigateToPermitPredictor?: () => void;
  onNavigateToPricing?: () => void;
}

export default function HowSISavesYouMoney({
  onNavigateToRevenueAuditor,
  onNavigateToPermitPredictor,
  onNavigateToPricing
}: HowSISavesYouMoneyProps) {
  const [activeTab, setActiveTab] = useState<string>('auditor');

  const products: ProductTab[] = [
    {
      id: 'auditor',
      icon: <DollarSign size={24} />,
      name: 'Revenue Leak Auditor',
      price: '$197',
      tagline: '5 minutes. $1,200+ found. Guaranteed.',
      visualDescription: 'Dashboard showing revenue leaks and opportunities',
      features: [
        { text: 'Operating hours optimization scan' },
        { text: 'Menu pricing gap analysis' },
        { text: 'Social media missed opportunity report' },
        { text: 'Downtime cost calculator' },
        { text: 'Personalized action plan' }
      ],
      hook: 'One truck found they were closing 2 hours before peak bar rush—$8K/year recovered.',
      ctaText: 'Run My Audit Now',
      accentColor: 'from-[#00FF88] to-[#00D9FF]'
    },
    {
      id: 'predictor',
      icon: <Target size={24} />,
      name: 'AI Permit Predictor',
      price: '$297',
      tagline: '87% approval rate. Never miss festival season again.',
      visualDescription: 'Calendar with events and approval probability bars',
      features: [
        { text: 'Real-time event/festival alerts' },
        { text: 'Permit approval probability (before you apply!)' },
        { text: 'Auto-filled applications' },
        { text: 'Deadline reminders' },
        { text: 'Success pattern analysis' }
      ],
      hook: 'Catch Life is Beautiful, EDC, NASCAR weekend—$15K revenue opportunities.',
      ctaText: 'Predict My Next Permit',
      accentColor: 'from-[#00D9FF] to-[#FF006E]'
    },
    {
      id: 'blueprint',
      icon: <FileText size={24} />,
      name: 'Event Compliance Blueprint',
      price: '$247',
      tagline: '$15K festival spots with fill-in-the-blank applications.',
      visualDescription: 'Template documents and compliance checklists',
      features: [
        { text: 'Pre-filled templates for major Vegas events' },
        { text: 'Step-by-step compliance checklists' },
        { text: 'Timeline calendars (when to apply)' },
        { text: 'Required document checklist' },
        { text: 'Success rate data per event' }
      ],
      hook: 'Copy-paste your way into Life is Beautiful in 20 minutes.',
      ctaText: 'Get The Blueprint',
      accentColor: 'from-[#FF006E] to-[#00FF88]'
    }
  ];

  const activeProduct = products.find(p => p.id === activeTab) || products[0];

  const handleCTA = (productId: string) => {
    if (productId === 'auditor' && onNavigateToRevenueAuditor) {
      onNavigateToRevenueAuditor();
    } else if (productId === 'predictor' && onNavigateToPermitPredictor) {
      onNavigateToPermitPredictor();
    } else if (productId === 'blueprint' && onNavigateToPricing) {
      onNavigateToPricing();
    } else {
      const signUpButton = document.querySelector('[data-cta="signup"]') as HTMLElement;
      if (signUpButton) {
        signUpButton.click();
      }
    }
  };

  return (
    <section className="relative bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-20 px-4">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `linear-gradient(rgba(0, 217, 255, 0.1) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(0, 217, 255, 0.1) 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }}></div>
      </div>

      <div className="relative max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-[#00D9FF]/20 to-[#00FF88]/20 border border-[#00D9FF]/50 rounded-full px-6 py-2 mb-6">
            <Sparkles className="text-[#00FF88]" size={18} />
            <span className="text-[#00D9FF] font-semibold text-sm sm:text-base">
              The S.I. Toolkit
            </span>
          </div>

          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-4">
            How <span className="bg-gradient-to-r from-[#00D9FF] to-[#00FF88] bg-clip-text text-transparent">Synthetic Intelligence</span>
          </h2>
          <h3 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-6">
            Saves You Money
          </h3>

          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Three tools. Three ways to stop the bleeding. Pick one or bundle all three.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-col sm:flex-row gap-4 mb-12 justify-center">
          {products.map((product) => (
            <button
              key={product.id}
              onClick={() => setActiveTab(product.id)}
              className={`relative px-6 py-4 rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-105 ${
                activeTab === product.id
                  ? `bg-gradient-to-r ${product.accentColor} text-black shadow-[0_0_30px_rgba(0,217,255,0.5)]`
                  : 'bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] text-gray-300 border border-[#00D9FF]/30 hover:border-[#00D9FF]/60'
              }`}
            >
              <div className="flex items-center gap-3">
                {product.icon}
                <div className="text-left">
                  <div className="text-sm sm:text-base">{product.name}</div>
                  <div className="text-xs opacity-80">{product.price}</div>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-3xl p-8 sm:p-12 border-2 border-[#00D9FF]/30 shadow-[0_0_50px_rgba(0,217,255,0.2)]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Visual Side */}
            <div className="order-2 lg:order-1">
              <div className="relative bg-gradient-to-br from-[#0a0a0a] to-[#1a1a2e] rounded-2xl p-8 border border-[#00D9FF]/30 min-h-[400px] flex items-center justify-center">
                {/* Placeholder for screenshot/visual */}
                <div className="text-center">
                  <div className={`w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-r ${activeProduct.accentColor} flex items-center justify-center shadow-[0_0_40px_rgba(0,217,255,0.4)]`}>
                    <div className="text-5xl">{activeProduct.icon}</div>
                  </div>
                  <p className="text-gray-400 text-lg leading-relaxed">
                    {activeProduct.visualDescription}
                  </p>
                  <div className="mt-8 space-y-2">
                    <div className="h-3 bg-gradient-to-r from-[#00D9FF]/30 to-transparent rounded"></div>
                    <div className="h-3 bg-gradient-to-r from-[#00FF88]/30 to-transparent rounded w-4/5"></div>
                    <div className="h-3 bg-gradient-to-r from-[#FF006E]/30 to-transparent rounded w-3/5"></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Content Side */}
            <div className="order-1 lg:order-2">
              <div className="mb-6">
                <h3 className="text-3xl sm:text-4xl font-black text-white mb-3">
                  {activeProduct.name}
                </h3>
                <div className="flex items-center gap-4 mb-4">
                  <span className={`text-4xl font-black bg-gradient-to-r ${activeProduct.accentColor} bg-clip-text text-transparent`}>
                    {activeProduct.price}
                  </span>
                </div>
                <p className="text-xl text-[#00FF88] font-semibold">
                  {activeProduct.tagline}
                </p>
              </div>

              {/* Features List */}
              <div className="mb-8">
                <h4 className="text-xl font-bold text-white mb-4">What You Get:</h4>
                <div className="space-y-3">
                  {activeProduct.features.map((feature, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <div className={`mt-1 p-1 rounded-full bg-gradient-to-r ${activeProduct.accentColor}`}>
                        <Check size={16} className="text-black" />
                      </div>
                      <span className="text-gray-300 text-lg">{feature.text}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hook */}
              <div className="bg-gradient-to-r from-[#00D9FF]/10 to-[#00FF88]/10 border-l-4 border-[#00FF88] rounded-lg p-4 mb-8">
                <p className="text-gray-200 italic text-lg">
                  "{activeProduct.hook}"
                </p>
              </div>

              {/* CTA Button */}
              <button
                onClick={() => handleCTA(activeProduct.id)}
                className={`w-full py-5 px-8 bg-gradient-to-r ${activeProduct.accentColor} text-black font-bold text-xl rounded-xl shadow-[0_0_30px_rgba(0,255,136,0.4)] hover:shadow-[0_0_50px_rgba(0,255,136,0.6)] transition-all duration-300 transform hover:scale-105`}
              >
                {activeProduct.ctaText} →
              </button>
            </div>
          </div>
        </div>

        {/* Bundle Section */}
        <div className="mt-16 text-center">
          <div className="inline-block bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-3xl p-8 sm:p-12 border-2 border-[#FF006E] shadow-[0_0_60px_rgba(255,0,110,0.3)]">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Gift className="text-[#FF006E]" size={40} />
              <h3 className="text-3xl sm:text-4xl font-black text-white">
                Bundle All 3 Tools
              </h3>
            </div>

            <div className="mb-6">
              <div className="flex items-center justify-center gap-4 mb-2">
                <span className="text-2xl text-gray-400 line-through">$741</span>
                <span className="text-5xl font-black text-[#00FF88]">$597</span>
              </div>
              <p className="text-2xl font-bold text-[#FF006E]">
                Save $144!
              </p>
            </div>

            <p className="text-gray-300 text-lg mb-8 max-w-2xl mx-auto">
              Get complete coverage: find hidden money, predict permit success, and apply to festivals in minutes. Most trucks make back their investment in the first month.
            </p>

            <button
              onClick={onNavigateToPricing}
              className="px-12 py-6 bg-gradient-to-r from-[#FF006E] to-[#ff1744] text-white font-bold text-xl rounded-xl shadow-[0_0_40px_rgba(255,0,110,0.5)] hover:shadow-[0_0_60px_rgba(255,0,110,0.8)] transition-all duration-300 transform hover:scale-105"
            >
              Get The Bundle & Save $144 →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
