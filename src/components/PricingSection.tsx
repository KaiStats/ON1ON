import { Check, DollarSign, Sparkles, Crown, Shield, Star, Zap } from 'lucide-react';

interface PricingTierProps {
  name: string;
  price: string;
  period?: string;
  annualPrice?: string;
  description: string;
  valuePitch: string;
  features: string[];
  ctaText: string;
  onClick?: () => void;
  highlighted?: boolean;
  badge?: string;
  icon?: React.ReactNode;
}

function PricingTier({
  name,
  price,
  period,
  annualPrice,
  description,
  valuePitch,
  features,
  ctaText,
  onClick,
  highlighted = false,
  badge,
  icon
}: PricingTierProps) {
  return (
    <div className={`relative ${highlighted ? 'lg:-mt-8 lg:mb-8' : ''}`}>
      {badge && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#FF6B35] to-[#FF006E] text-white text-xs font-bold px-6 py-2 rounded-full shadow-lg z-10 flex items-center gap-2">
          <Star size={14} />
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
          <div className="flex items-center gap-3 mb-3">
            {icon && <div className="text-[#00FF88]">{icon}</div>}
            <h3 className="text-2xl font-black text-white">{name}</h3>
          </div>
          <p className="text-gray-400 text-sm mb-2">{description}</p>
          <p className="text-[#00FF88] text-sm font-semibold italic">{valuePitch}</p>
        </div>

        <div className="mb-6">
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-5xl font-black text-white">{price}</span>
            {period && <span className="text-gray-400 text-lg">{period}</span>}
          </div>
          {annualPrice && (
            <div className="text-sm text-gray-400">
              or <span className="text-[#00D9FF] font-bold">{annualPrice}</span> billed annually
              <span className="ml-2 text-[#00FF88] text-xs font-semibold">(Save 15%)</span>
            </div>
          )}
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
  const handleFreeTier = () => {
    if (onNavigateToSignUp) {
      onNavigateToSignUp();
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleStarterTier = () => {
    if (onNavigateToSignUp) {
      onNavigateToSignUp();
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleGrowthTier = () => {
    if (onNavigateToSignUp) {
      onNavigateToSignUp();
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleEnterpriseTier = () => {
    if (onNavigateToSignUp) {
      onNavigateToSignUp();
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
              Value-Based Pricing
            </span>
          </div>

          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-4">
            Pricing That Reflects <span className="text-[#00FF88]">Your Success</span>
          </h2>

          <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-4">
            Recover $8K-$14K per audit. Our pricing is designed for 10:1 value ratio.
          </p>
          <p className="text-lg text-[#00D9FF] font-semibold">
            All plans include free SymbioComp Dashboard access
          </p>
        </div>

        {/* Pricing Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          <PricingTier
            name="STARTER"
            price="$97"
            period="/month"
            annualPrice="$997/year"
            description="For new operators and single trucks"
            valuePitch="Pay for itself with one event optimization"
            icon={<Sparkles size={24} />}
            features={[
              '1 Revenue Leak Audit per month',
              'Basic permit prediction',
              'Access to Vegas event calendar',
              'Email support',
              'Free SymbioComp Dashboard'
            ]}
            ctaText="Start Growing"
            onClick={handleStarterTier}
          />

          <PricingTier
            name="GROWTH"
            price="$197"
            period="/month"
            annualPrice="$1,997/year"
            description="For established operators"
            valuePitch="Recover $8K-$14K in first audit alone"
            icon={<Zap size={24} />}
            features={[
              '3 Revenue Leak Audits per month',
              'Unlimited permit predictions',
              'Priority event opportunities',
              'Seasonal optimization recommendations',
              'Chat support',
              'Quarterly business review',
              'Free SymbioComp Dashboard'
            ]}
            ctaText="Scale Your Business"
            onClick={handleGrowthTier}
            highlighted={true}
            badge="MOST POPULAR"
          />

          <PricingTier
            name="ENTERPRISE"
            price="$497"
            period="/month"
            annualPrice="$4,997/year"
            description="For multi-truck operations"
            valuePitch="Scale your operation with data-driven intelligence"
            icon={<Crown size={24} />}
            features={[
              'Unlimited audits across all trucks',
              'Custom event blueprint planning',
              'Dedicated success manager',
              'White-glove compliance support',
              'API access for integrations',
              'Monthly strategy calls',
              'Free SymbioComp Dashboard'
            ]}
            ctaText="Go Enterprise"
            onClick={handleEnterpriseTier}
          />
        </div>

        {/* One-Time Deep Audit */}
        <div className="max-w-4xl mx-auto mb-12">
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00D9FF]/50 rounded-2xl p-8 shadow-[0_0_30px_rgba(0,217,255,0.2)]">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <DollarSign className="text-[#00FF88]" size={32} />
                  <h3 className="text-2xl font-black text-white">One-Time Deep Audit</h3>
                </div>
                <p className="text-gray-300 mb-2">
                  For non-subscribers or special situations
                </p>
                <ul className="space-y-2 text-sm text-gray-400">
                  <li className="flex items-center gap-2">
                    <Check size={14} className="text-[#00FF88]" />
                    Comprehensive one-time analysis
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={14} className="text-[#00FF88]" />
                    30-day implementation support
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={14} className="text-[#00FF88]" />
                    Executive summary report
                  </li>
                </ul>
              </div>
              <div className="text-center">
                <div className="text-5xl font-black text-white mb-2">$497</div>
                <button
                  onClick={onNavigateToRevenueAuditor}
                  className="bg-gradient-to-r from-[#00D9FF] to-[#00FF88] text-black font-bold py-3 px-8 rounded-xl hover:scale-105 transition-transform shadow-[0_0_20px_rgba(0,217,255,0.3)]"
                >
                  Get Deep Audit
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Money-Back Guarantee */}
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-2 border-[#00FF88] rounded-2xl p-8 text-center shadow-[0_0_40px_rgba(0,255,136,0.2)]">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Shield className="text-[#00FF88]" size={40} />
              <h3 className="text-2xl font-black text-white">30-Day Money-Back Guarantee</h3>
            </div>
            <p className="text-gray-300 text-lg">
              If S.I. doesn't find at least <span className="text-[#00FF88] font-bold">10x your investment</span> in savings, <span className="text-[#00FF88] font-bold">full refund</span>. No questions asked.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
