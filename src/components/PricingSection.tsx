import { Check, DollarSign, Sparkles, Crown, Shield } from 'lucide-react';

interface PricingTierProps {
  name: string;
  price: string;
  period?: string;
  description: string;
  features: string[];
  ctaText: string;
  onClick?: () => void;
  highlighted?: boolean;
  badge?: string;
}

function PricingTier({
  name,
  price,
  period,
  description,
  features,
  ctaText,
  onClick,
  highlighted = false,
  badge
}: PricingTierProps) {
  return (
    <div className={`relative ${highlighted ? 'lg:-mt-8 lg:mb-8' : ''}`}>
      {badge && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#FF6B35] to-[#FF006E] text-white text-xs font-bold px-6 py-2 rounded-full shadow-lg z-10">
          {badge}
        </div>
      )}

      <div
        className={`relative h-full bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-8 ${
          highlighted
            ? 'border-2 border-[#00FF88] shadow-[0_0_60px_rgba(0,255,136,0.4)]'
            : 'border border-[#00D9FF]/30'
        } hover:border-[#00FF88]/50 transition-all duration-300`}
      >
        <div className="mb-6">
          <h3 className="text-2xl font-black text-white mb-2">{name}</h3>
          <p className="text-gray-400 text-sm">{description}</p>
        </div>

        <div className="mb-6">
          <div className="flex items-baseline gap-2">
            <span className="text-5xl font-black text-white">{price}</span>
            {period && <span className="text-gray-400 text-lg">{period}</span>}
          </div>
        </div>

        <ul className="space-y-4 mb-8">
          {features.map((feature, index) => (
            <li key={index} className="flex items-start gap-3">
              <div className="mt-1 p-0.5 rounded-full bg-gradient-to-r from-[#00FF88] to-[#00D9FF]">
                <Check size={14} className="text-black" />
              </div>
              <span className="text-gray-300 text-sm leading-relaxed">{feature}</span>
            </li>
          ))}
        </ul>

        <button
          onClick={onClick}
          className={`w-full font-bold py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 ${
            highlighted
              ? 'bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black shadow-[0_0_30px_rgba(0,255,136,0.5)] hover:shadow-[0_0_40px_rgba(0,255,136,0.7)]'
              : 'bg-gradient-to-r from-[#00D9FF] to-[#00FF88] text-black shadow-[0_0_20px_rgba(0,217,255,0.3)] hover:shadow-[0_0_30px_rgba(0,217,255,0.5)]'
          }`}
        >
          {ctaText}
        </button>
      </div>
    </div>
  );
}

interface PricingSectionProps {
  onNavigateToSignUp?: () => void;
  onNavigateToRevenueAuditor?: () => void;
  onNavigateToPricing?: () => void;
}

export default function PricingSection({
  onNavigateToSignUp,
  onNavigateToRevenueAuditor,
  onNavigateToPricing
}: PricingSectionProps) {
  const tiers = [
    {
      name: 'FREE',
      price: '$0',
      period: '/month',
      description: 'SymbioComp Dashboard',
      features: [
        '8 compliance alerts',
        'Basic tracking',
        'Weekly reports',
        'Community access'
      ],
      ctaText: 'Start Free',
      onClick: onNavigateToSignUp
    },
    {
      name: 'REVENUE OPTIMIZER',
      price: '$197',
      period: 'one-time',
      description: 'Find your money once',
      features: [
        'Everything in Free',
        'Revenue Leak Auditor (one-time scan)',
        'Personalized action plan',
        '30-day email support'
      ],
      ctaText: 'Buy Audit',
      onClick: onNavigateToRevenueAuditor,
      highlighted: false
    },
    {
      name: 'ALL-ACCESS',
      price: '$597',
      period: 'one-time',
      description: 'The complete S.I. system',
      features: [
        'Everything above PLUS',
        'AI Permit Predictor (ongoing)',
        'Event Compliance Blueprint (all templates)',
        'Priority support',
        'Lifetime updates'
      ],
      ctaText: 'Go All-Access',
      onClick: onNavigateToPricing,
      highlighted: true,
      badge: 'MOST POPULAR'
    }
  ];

  const handleFreeTier = () => {
    if (onNavigateToSignUp) {
      onNavigateToSignUp();
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleRevenueTier = () => {
    if (onNavigateToRevenueAuditor) {
      onNavigateToRevenueAuditor();
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAllAccessTier = () => {
    if (onNavigateToPricing) {
      onNavigateToPricing();
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <section className="relative bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-20 px-4">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(0, 255, 136, 0.3) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      <div className="relative max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-[#00FF88]/20 to-[#00FF88]/20 border border-[#00FF88]/50 rounded-full px-6 py-2 mb-6">
            <DollarSign className="text-[#00FF88]" size={18} />
            <span className="text-[#00FF88] font-semibold text-sm sm:text-base">
              Transparent Pricing
            </span>
          </div>

          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-4">
            Choose Your <span className="text-[#00FF88]">S.I. Package</span>
          </h2>

          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Start free, upgrade when you're ready to unlock more savings
          </p>
        </div>

        {/* Pricing Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          <PricingTier
            name="FREE"
            price="$0"
            period="/month"
            description="SymbioComp Dashboard"
            features={[
              '8 compliance alerts',
              'Basic tracking',
              'Weekly reports',
              'Community access'
            ]}
            ctaText="Start Free"
            onClick={handleFreeTier}
          />

          <PricingTier
            name="REVENUE OPTIMIZER"
            price="$197"
            period="one-time"
            description="Find your money once"
            features={[
              'Everything in Free',
              'Revenue Leak Auditor (one-time scan)',
              'Personalized action plan',
              '30-day email support'
            ]}
            ctaText="Buy Audit"
            onClick={handleRevenueTier}
          />

          <PricingTier
            name="ALL-ACCESS"
            price="$597"
            period="one-time"
            description="The complete S.I. system"
            features={[
              'Everything above PLUS',
              'AI Permit Predictor (ongoing)',
              'Event Compliance Blueprint (all templates)',
              'Priority support',
              'Lifetime updates'
            ]}
            ctaText="Go All-Access"
            onClick={handleAllAccessTier}
            highlighted={true}
            badge="MOST POPULAR"
          />
        </div>

        {/* Alternative Pricing Note */}
        <div className="text-center mb-12">
          <p className="text-gray-400 text-sm">
            All-Access also available at{' '}
            <span className="text-[#00FF88] font-bold">$97/month</span>{' '}
            if you prefer monthly billing
          </p>
        </div>

        {/* Money-Back Guarantee */}
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-2 border-[#00FF88] rounded-2xl p-8 text-center shadow-[0_0_40px_rgba(0,255,136,0.2)]">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Shield className="text-[#00FF88]" size={40} />
              <h3 className="text-2xl font-black text-white">30-Day Money-Back Guarantee</h3>
            </div>
            <p className="text-gray-300 text-lg">
              If S.I. doesn't find savings, <span className="text-[#00FF88] font-bold">full refund</span>. No questions asked.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
