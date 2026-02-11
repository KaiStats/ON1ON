import { useState } from 'react';
import { Check, X, DollarSign, TrendingUp, Clock, Shield } from 'lucide-react';
import LiveChat from '../components/LiveChat';
import RealWorldCaseStudies from '../components/RealWorldCaseStudies';

interface PricingProps {
  onNavigateToSignUp?: () => void;
  onBack?: () => void;
}

export default function Pricing({ onNavigateToSignUp, onBack }: PricingProps) {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [roiInputs, setRoiInputs] = useState({
    currentRevenue: 120000,
    profitMargin: 15,
  });

  const pricingTiers = [
    {
      name: 'Starter',
      monthlyPrice: 47,
      annualPrice: 470,
      tagline: 'The Weekend Warrior',
      features: [
        '10 revenue scans per month',
        'Competitor monitoring',
        'Market intelligence',
        'Quick wins dashboard',
        'Email support (24 hours)',
        'Mobile app access',
      ],
      limitations: [
        'No advanced competitor alerts',
        'No success tracking',
        'Limited to 1 location',
      ],
      cta: 'Start Your Story',
      popular: false,
      priceId: {
        monthly: 'price_1ScFYMCsDPaGs8pl6WCBovDb',
        annual: 'price_1ScHjrCsDPaGs8plf0CSTHFX',
      },
    },
    {
      name: 'Pro',
      monthlyPrice: 147,
      annualPrice: 1470,
      tagline: 'The Busy Operator',
      features: [
        'Unlimited revenue scans',
        'Advanced competitor alerts',
        'Success tracking',
        'Weekly revenue reports',
        'Performance tracking',
        'Priority email support (6 hours)',
        'Up to 20 tracking goals',
      ],
      limitations: [
        'Limited to 1 location',
      ],
      cta: 'Start Your Story',
      popular: true,
      priceId: {
        monthly: 'price_1ScFa1CsDPaGs8plnkPJ03vG',
        annual: 'price_1ScHhmCsDPaGs8plSZfo7zJJ',
      },
    },
    {
      name: 'Enterprise',
      monthlyPrice: 397,
      annualPrice: 3970,
      tagline: 'The Power Player',
      features: [
        'Everything in Pro',
        'Predictive modeling',
        'Cross-location learning',
        'Up to 5 locations',
        'Priority phone support (2 hours)',
        'Monthly strategy calls',
        'White-glove onboarding',
      ],
      limitations: [],
      cta: 'Start Your Story',
      popular: false,
      priceId: {
        monthly: 'price_1ScFc3CsDPaGs8plmxA4LS6g',
        annual: 'price_1ScHg8CsDPaGs8plaF6xBeBU',
      },
    },
    {
      name: 'Autopilot',
      monthlyPrice: 697,
      annualPrice: 6970,
      tagline: 'The Autopilot Empire',
      features: [
        'Everything in Enterprise',
        'Daily SMS action briefs',
        'AI-powered recommendations',
        'Weather optimization',
        'Auto-apply to events',
        'Learning algorithm',
        'Priority support (1 hour)',
        'Hands-free revenue growth',
      ],
      limitations: [],
      cta: 'Start Your Story',
      popular: false,
      premium: true,
      priceId: {
        monthly: 'price_1SicxeCsDPaGs8plVOIqpxAD',
        annual: 'price_1SjqsiCsDPaGs8plEr9jqeGy',
      },
    },
  ];

  const calculateROI = () => {
    const annualRevenue = roiInputs.currentRevenue;
    const profitMarginDecimal = roiInputs.profitMargin / 100;

    const averageLeakPercentage = 0.12;
    const currentLoss = annualRevenue * averageLeakPercentage;

    const recoverablePercentage = 0.65;
    const potentialSavings = currentLoss * recoverablePercentage;

    const monthlyPlanCost = billingCycle === 'monthly' ? 297 * 12 : 2970;
    const netGain = potentialSavings - monthlyPlanCost;
    const roi = ((netGain / monthlyPlanCost) * 100).toFixed(0);

    return {
      currentLoss: Math.round(currentLoss),
      potentialSavings: Math.round(potentialSavings),
      planCost: monthlyPlanCost,
      netGain: Math.round(netGain),
      roi: parseInt(roi),
      paybackMonths: Math.ceil(monthlyPlanCost / (potentialSavings / 12)),
    };
  };

  const roiData = calculateROI();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] text-white">
      {onBack && (
        <button
          onClick={onBack}
          className="fixed top-4 left-4 z-50 px-4 py-2 bg-[#1a1a2e] text-[#00D9FF] rounded-lg border border-[#00D9FF]/30 hover:bg-[#00D9FF]/10 transition"
        >
          ← Back
        </button>
      )}

      <div className="max-w-7xl mx-auto px-4 py-12 sm:py-20">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4">
            Simple, Transparent <span className="text-[#00FF88]">Pricing</span>
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8">
            Every plan pays for itself in weeks. Choose the one that fits your business.
          </p>

          {/* Billing Toggle */}
          <div className="inline-flex items-center gap-4 bg-[#1a1a2e] border border-[#00D9FF]/30 rounded-full p-2">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-6 py-2 rounded-full font-semibold transition ${
                billingCycle === 'monthly'
                  ? 'bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black'
                  : 'text-gray-400'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle('annual')}
              className={`px-6 py-2 rounded-full font-semibold transition ${
                billingCycle === 'annual'
                  ? 'bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black'
                  : 'text-gray-400'
              }`}
            >
              Annual <span className="text-[#00FF88] ml-1">(Save 2 months)</span>
            </button>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {pricingTiers.map((tier) => {
            const price = billingCycle === 'monthly' ? tier.monthlyPrice : tier.annualPrice;
            const savings = billingCycle === 'annual' ? tier.monthlyPrice * 2 : 0;

            return (
              <div
                key={tier.name}
                className={`relative rounded-2xl p-8 ${
                  tier.popular
                    ? 'bg-gradient-to-br from-[#00FF88]/20 to-[#00D9FF]/20 border-2 border-[#00FF88]'
                    : 'bg-[#1a1a2e] border border-[#00D9FF]/30'
                } hover:scale-105 transition-transform`}
              >
                {tier.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black px-6 py-1 rounded-full text-sm font-bold">
                    MOST POPULAR
                  </div>
                )}

                <h3 className="text-2xl font-bold mb-2">{tier.name}</h3>
                <p className="text-gray-400 text-sm mb-6">{tier.tagline}</p>

                <div className="mb-6">
                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-bold">${price.toLocaleString()}</span>
                    <span className="text-gray-400">/{billingCycle === 'monthly' ? 'mo' : 'yr'}</span>
                  </div>
                  {billingCycle === 'annual' && savings > 0 && (
                    <p className="text-[#00FF88] text-sm mt-2">Save ${savings} annually</p>
                  )}
                </div>

                <button
                  onClick={onNavigateToSignUp}
                  className={`w-full py-3 rounded-lg font-bold mb-6 transition ${
                    tier.popular
                      ? 'bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black hover:shadow-[0_0_30px_rgba(0,255,136,0.5)]'
                      : 'bg-[#0a0a0a] text-[#00D9FF] border border-[#00D9FF]/50 hover:bg-[#00D9FF]/10'
                  }`}
                >
                  {tier.cta}
                </button>

                <div className="space-y-3 mb-6">
                  {tier.features.map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <Check size={20} className="text-[#00FF88] mt-0.5 flex-shrink-0" />
                      <span className="text-gray-300 text-sm">{feature}</span>
                    </div>
                  ))}
                </div>

                {tier.limitations.length > 0 && (
                  <div className="border-t border-gray-700 pt-4 space-y-2">
                    {tier.limitations.map((limitation, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <X size={20} className="text-gray-500 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-500 text-sm">{limitation}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Real-World Case Studies */}
        <RealWorldCaseStudies onNavigateToSignUp={onNavigateToSignUp} />

        {/* ROI Calculator */}
        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl border border-[#00FF88]/30 p-8 mb-16">
          <h2 className="text-3xl font-bold text-center mb-8">
            Calculate Your <span className="text-[#00FF88]">ROI</span>
          </h2>

          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Annual Revenue
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="number"
                  value={roiInputs.currentRevenue}
                  onChange={(e) =>
                    setRoiInputs({ ...roiInputs, currentRevenue: parseInt(e.target.value) || 0 })
                  }
                  className="w-full bg-[#0a0a0a] border border-[#00D9FF]/30 rounded-lg py-3 pl-10 pr-4 text-white focus:outline-none focus:border-[#00FF88]"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Profit Margin (%)
              </label>
              <div className="relative">
                <TrendingUp className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="number"
                  value={roiInputs.profitMargin}
                  onChange={(e) =>
                    setRoiInputs({ ...roiInputs, profitMargin: parseInt(e.target.value) || 0 })
                  }
                  className="w-full bg-[#0a0a0a] border border-[#00D9FF]/30 rounded-lg py-3 pl-10 pr-4 text-white focus:outline-none focus:border-[#00FF88]"
                />
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-[#0a0a0a] rounded-lg p-6 border border-red-500/30">
              <div className="text-red-400 text-sm font-semibold mb-2">Current Annual Loss</div>
              <div className="text-3xl font-bold text-white">
                ${roiData.currentLoss.toLocaleString()}
              </div>
              <div className="text-xs text-gray-500 mt-1">~12% of revenue typically</div>
            </div>

            <div className="bg-[#0a0a0a] rounded-lg p-6 border border-[#00FF88]/30">
              <div className="text-[#00FF88] text-sm font-semibold mb-2">Potential Savings</div>
              <div className="text-3xl font-bold text-white">
                ${roiData.potentialSavings.toLocaleString()}
              </div>
              <div className="text-xs text-gray-500 mt-1">65% recovery rate</div>
            </div>

            <div className="bg-[#0a0a0a] rounded-lg p-6 border border-[#00D9FF]/30">
              <div className="text-[#00D9FF] text-sm font-semibold mb-2 flex items-center gap-1">
                <Clock size={14} />
                Payback Period
              </div>
              <div className="text-3xl font-bold text-white">{roiData.paybackMonths}</div>
              <div className="text-xs text-gray-500 mt-1">months to break even</div>
            </div>

            <div className="bg-gradient-to-br from-[#00FF88]/20 to-[#00D9FF]/20 rounded-lg p-6 border-2 border-[#00FF88]">
              <div className="text-[#00FF88] text-sm font-semibold mb-2">Net Annual Gain</div>
              <div className="text-3xl font-bold text-white">
                ${roiData.netGain.toLocaleString()}
              </div>
              <div className="text-xs text-[#00FF88] mt-1 font-bold">{roiData.roi}% ROI</div>
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="text-gray-400 text-sm mb-4">
              Based on average Vegas food truck data. Your actual results may vary.
            </p>
            <button
              onClick={onNavigateToSignUp}
              className="px-8 py-3 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold rounded-lg hover:shadow-[0_0_30px_rgba(0,255,136,0.5)] transition"
            >
              Start Recovering Revenue Today
            </button>
          </div>
        </div>

        {/* Guarantees */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          <div className="bg-[#1a1a2e] rounded-xl p-6 border border-[#00D9FF]/30 text-center">
            <Shield size={40} className="text-[#00FF88] mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">30-Day Money Back</h3>
            <p className="text-gray-400 text-sm">
              Not satisfied? Get a full refund, no questions asked.
            </p>
          </div>

          <div className="bg-[#1a1a2e] rounded-xl p-6 border border-[#00D9FF]/30 text-center">
            <TrendingUp size={40} className="text-[#00FF88] mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">3x ROI Guarantee</h3>
            <p className="text-gray-400 text-sm">
              Don't see 3x return in 60 days? We'll refund the difference.
            </p>
          </div>

          <div className="bg-[#1a1a2e] rounded-xl p-6 border border-[#00D9FF]/30 text-center">
            <Clock size={40} className="text-[#00FF88] mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">Cancel Anytime</h3>
            <p className="text-gray-400 text-sm">
              No long-term contracts. Cancel your subscription anytime.
            </p>
          </div>
        </div>

        {/* FAQ */}
        <div className="bg-[#1a1a2e] rounded-2xl p-8 border border-[#00D9FF]/30">
          <h2 className="text-3xl font-bold text-center mb-8">Pricing FAQs</h2>

          <div className="space-y-6 max-w-3xl mx-auto">
            <div>
              <h3 className="text-lg font-bold mb-2 text-[#00FF88]">
                What's included in the free trial?
              </h3>
              <p className="text-gray-400">
                We don't offer a free trial, but we do offer a free 15-minute demo where you can see
                the platform in action with your own data. Plus, our 30-day money-back guarantee
                means you're protected.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-2 text-[#00FF88]">
                Can I switch plans later?
              </h3>
              <p className="text-gray-400">
                Absolutely! Upgrade or downgrade anytime. If you upgrade, you'll be prorated. If you
                downgrade, the change takes effect at your next billing cycle.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-2 text-[#00FF88]">
                Do you offer discounts for multiple trucks?
              </h3>
              <p className="text-gray-400">
                Yes! The Empire plan includes multi-truck management. For 5+ trucks, contact us for
                enterprise pricing.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-2 text-[#00FF88]">
                What payment methods do you accept?
              </h3>
              <p className="text-gray-400">
                We accept all major credit cards (Visa, Mastercard, Amex, Discover) through Stripe.
                ACH/bank transfers available for annual plans.
              </p>
            </div>
          </div>
        </div>
      </div>

      <LiveChat />
    </div>
  );
}
