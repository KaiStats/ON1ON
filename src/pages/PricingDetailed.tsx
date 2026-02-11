import { useState } from 'react';
import { Check, Star, Zap, TrendingUp, Users, Sparkles, Shield, ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';

interface PricingDetailedProps {
  onNavigateToSignUp?: () => void;
  onBack?: () => void;
}

export default function PricingDetailed({ onNavigateToSignUp, onBack }: PricingDetailedProps) {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [expandedTier, setExpandedTier] = useState('pro');

  const plans = [
    {
      id: 'starter',
      name: 'Starter',
      subtitle: 'Test The Waters',
      price: { monthly: 47, annual: 470 },
      originalPrice: { monthly: 97, annual: 970 },
      badge: 'BETA PRICING',
      badgeColor: 'bg-blue-500',
      icon: TrendingUp,
      description: 'Perfect for solo operators testing the system',
      tiers: [
        {
          title: 'Beginner Trucks',
          subtitle: '1-2 days/week',
          recovery: { min: 200, max: 500 },
          roi: '4-11x',
          payback: '3-7 days',
          description: 'Part-timers testing locations',
          typical: 'Weekend warriors, side hustlers'
        },
        {
          title: 'Active Trucks',
          subtitle: '5-6 days/week',
          recovery: { min: 800, max: 1500 },
          roi: '17-32x',
          payback: '1-2 days',
          description: 'Full-time solo operators',
          typical: 'Daily routes, consistent schedule',
          popular: true
        },
        {
          title: 'Power Users',
          subtitle: 'Daily + events',
          recovery: { min: 1500, max: 2500 },
          roi: '32-53x',
          payback: '0.6-1 day',
          description: 'Festival circuits + downtown spots',
          typical: 'Event chasers, premium locations'
        }
      ],
      features: [
        { text: '6 location recommendations per week', tooltip: 'Get the best spot for each operating day' },
        { text: 'Daily profit forecasts', tooltip: 'Know what to expect before you start your day' },
        { text: 'Email alerts for high-value events', tooltip: 'Festivals, concerts, sports games in your area' },
        { text: 'Basic permit tracking', tooltip: 'Never miss a renewal deadline' },
        { text: 'Mobile app access', tooltip: 'Check recommendations on-the-go' },
        { text: 'Email support (24hr response)', tooltip: 'We respond within one business day' }
      ],
      cta: 'Start Free Trial'
    },
    {
      id: 'pro',
      name: 'Pro',
      subtitle: 'Revenue Optimizer',
      price: { monthly: 147, annual: 1470 },
      originalPrice: { monthly: 297, annual: 2970 },
      badge: 'MOST POPULAR',
      badgeColor: 'bg-orange-500',
      icon: Zap,
      description: 'For serious operators ready to scale',
      tiers: [
        {
          title: 'Beginner Trucks',
          subtitle: '1-2 days/week',
          recovery: { min: 400, max: 800 },
          roi: '3-5x',
          payback: '5-9 days',
          description: 'Part-timers with SMS alerts',
          typical: 'Testing Pro features on limited schedule'
        },
        {
          title: 'Active Trucks',
          subtitle: '5-6 days/week',
          recovery: { min: 1500, max: 3000 },
          roi: '10-20x',
          payback: '1-3 days',
          description: 'Full-time with competitor tracking',
          typical: 'Daily operators maximizing routes',
          popular: true
        },
        {
          title: 'Power Users',
          subtitle: 'Daily + events',
          recovery: { min: 3000, max: 5000 },
          roi: '20-34x',
          payback: '0.9-1.5 days',
          description: 'Event chasers with AI forecasting',
          typical: 'Festival circuits, corporate catering'
        }
      ],
      features: [
        { text: 'Everything in Starter, PLUS:', bold: true },
        { text: 'Daily location recommendations', tooltip: 'AI analyzes 100+ data points every day' },
        { text: 'SMS + Email alerts (instant)', tooltip: 'Get notified within minutes of opportunities' },
        { text: 'Demand forecasting & prep optimization', tooltip: 'Know exactly how much food to prepare' },
        { text: 'Event intelligence (concerts, sports, festivals)', tooltip: 'Auto-tracked from 20+ sources' },
        { text: 'Competitor tracking', tooltip: 'See where other trucks are parking in real-time' },
        { text: 'Weekly AI strategy reports', tooltip: 'Personalized insights to improve performance' },
        { text: 'Test optimal pricing for menu items', tooltip: 'Find your profit-maximizing prices' },
        { text: 'Priority support (4-hour response)', tooltip: 'Get help fast when you need it' }
      ],
      cta: 'Start Pro Trial',
      popular: true
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      subtitle: 'Multi-Truck Command',
      price: { monthly: 397, annual: 3970 },
      originalPrice: { monthly: 697, annual: 6970 },
      badge: 'BEST VALUE',
      badgeColor: 'bg-purple-500',
      icon: Users,
      description: 'For multi-truck operators & fleets',
      tiers: [
        {
          title: '2-3 Truck Operations',
          subtitle: 'Small fleet',
          recovery: { min: 2000, max: 4000 },
          roi: '5-10x',
          payback: '3-6 days',
          description: 'Multi-truck local routes',
          typical: 'Family-owned, 2-3 trucks'
        },
        {
          title: '4-5 Truck Operations',
          subtitle: 'Medium fleet',
          recovery: { min: 4000, max: 8000 },
          roi: '10-20x',
          payback: '1-3 days',
          description: 'Fleet with event coordination',
          typical: 'Organized fleet, event bookings',
          popular: true
        },
        {
          title: 'Catering + Fleet Operations',
          subtitle: 'Large operation',
          recovery: { min: 8000, max: 15000 },
          roi: '20-38x',
          payback: '0.8-1.5 days',
          description: 'Full catering business + trucks',
          typical: 'Corporate catering, weddings, full service'
        }
      ],
      features: [
        { text: 'Everything in Pro, PLUS:', bold: true },
        { text: 'Unlimited AI predictions & scans', tooltip: 'No limits on any feature' },
        { text: 'Manage up to 5 trucks/locations', tooltip: 'Optimize your entire fleet' },
        { text: 'Team collaboration tools', tooltip: 'Share insights with your staff' },
        { text: 'Custom integrations (POS, accounting)', tooltip: 'Connect to Square, Toast, QuickBooks' },
        { text: 'Dedicated success manager', tooltip: 'Personal advisor for your business' },
        { text: 'Monthly strategy calls', tooltip: '60-min deep-dive with our team' },
        { text: 'Priority support (1-hour response)', tooltip: 'Enterprise-level support' },
        { text: 'White-label dashboard option', tooltip: 'Your branding, our technology' }
      ],
      cta: 'Start Enterprise Trial'
    },
    {
      id: 'autopilot',
      name: 'Autopilot',
      subtitle: 'AI Does Everything',
      price: { monthly: 697, annual: 6970 },
      originalPrice: { monthly: 997, annual: 9970 },
      badge: 'WORK LESS, EARN MORE',
      badgeColor: 'bg-gradient-to-r from-orange-500 to-pink-500',
      icon: Sparkles,
      description: 'For operators who want to work less',
      tiers: [
        {
          title: 'Single High-Volume Truck',
          subtitle: 'Premium automation',
          recovery: { min: 3000, max: 5000 },
          roi: '4-7x',
          payback: '4-7 days',
          timeSaved: '15 hrs/month',
          description: 'Premium truck wanting automation',
          typical: 'High-end offerings, busy routes'
        },
        {
          title: 'Multi-Truck Operation',
          subtitle: 'Fleet automation',
          recovery: { min: 5000, max: 8000 },
          roi: '7-11x',
          payback: '3-5 days',
          timeSaved: '20 hrs/month',
          description: 'Fleet operators scaling',
          typical: '2-4 trucks with AI management',
          popular: true
        },
        {
          title: 'Full Catering + Events',
          subtitle: 'Complete automation',
          recovery: { min: 8000, max: 15000 },
          roi: '11-22x',
          payback: '1-3 days',
          timeSaved: '30 hrs/month',
          description: 'Premium operators who value time',
          typical: 'Corporate events, weddings, full service'
        }
      ],
      features: [
        { text: 'Everything in Enterprise, PLUS:', bold: true },
        { text: 'Daily text with what to do', tooltip: 'Wake up to AI recommendations via SMS' },
        { text: 'Auto-optimized routes & schedules', tooltip: 'AI plans your entire week' },
        { text: 'Predictive inventory management', tooltip: 'Eliminate waste completely' },
        { text: 'Dynamic pricing optimization', tooltip: 'AI adjusts prices in real-time' },
        { text: 'Weather-based adjustments', tooltip: 'Adapt to conditions automatically' },
        { text: 'Learning algorithm (gets smarter)', tooltip: 'Improves based on your results' },
        { text: 'Concierge onboarding', tooltip: 'We set everything up for you' },
        { text: 'Unlimited everything', tooltip: 'No restrictions whatsoever' }
      ],
      cta: 'Enable Autopilot',
      premium: true
    }
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getPrice = (plan: typeof plans[0]) => {
    const price = billingCycle === 'monthly' ? plan.price.monthly : plan.price.annual;
    const original = billingCycle === 'monthly' ? plan.originalPrice.monthly : plan.originalPrice.annual;
    const savings = original - price;
    const savingsPercent = Math.round((savings / original) * 100);

    return { price, original, savings, savingsPercent };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-orange-50">
      {onBack && (
        <button
          onClick={onBack}
          className="fixed top-4 left-4 z-50 px-4 py-2 bg-white text-orange-500 rounded-lg border border-orange-200 hover:bg-orange-50 transition shadow-md"
        >
          ← Back
        </button>
      )}

      <section id="pricing" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-block bg-orange-100 text-orange-700 px-4 py-2 rounded-full text-sm font-semibold mb-4">
              Beta Pricing - Save up to 50%
            </div>

            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Choose Your Growth Plan
            </h2>

            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-6">
              92% of demos choose Pro after seeing their numbers. See why.
            </p>

            <div className="inline-flex items-center bg-white rounded-lg p-1 shadow-md">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`px-6 py-2 rounded-md font-semibold transition-all ${
                  billingCycle === 'monthly'
                    ? 'bg-orange-500 text-white'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingCycle('annual')}
                className={`px-6 py-2 rounded-md font-semibold transition-all ${
                  billingCycle === 'annual'
                    ? 'bg-orange-500 text-white'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Annual
                <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                  Save 2 months
                </span>
              </button>
            </div>
          </div>

          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={20} className="text-yellow-500 fill-yellow-500" />
              ))}
            </div>
            <p className="text-gray-600">
              <strong className="text-gray-900">127 active Vegas trucks</strong> already using ON1ON.Live •
              Average revenue increase: <strong className="text-green-600">$14,280/year</strong>
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {plans.map((plan) => {
              const { price, original, savings, savingsPercent } = getPrice(plan);
              const Icon = plan.icon;
              const isExpanded = expandedTier === plan.id;

              return (
                <div
                  key={plan.id}
                  className={`relative bg-white rounded-2xl shadow-lg transition-all hover:shadow-2xl ${
                    plan.popular ? 'ring-4 ring-orange-500 transform lg:scale-105' : ''
                  } ${plan.premium ? 'bg-gradient-to-br from-orange-50 to-pink-50' : ''}`}
                >
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                      <div className="bg-orange-500 text-white px-4 py-1 rounded-full text-sm font-bold shadow-lg">
                        MOST POPULAR
                      </div>
                    </div>
                  )}

                  <div className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`p-3 rounded-xl ${plan.popular ? 'bg-orange-100' : 'bg-gray-100'}`}>
                        <Icon className={plan.popular ? 'text-orange-500' : 'text-gray-600'} size={24} />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900">{plan.name}</h3>
                        <p className="text-sm text-gray-600">{plan.subtitle}</p>
                      </div>
                    </div>

                    <div className="mb-4">
                      <span className={`${plan.badgeColor} text-white text-xs font-bold px-3 py-1 rounded-full`}>
                        {plan.badge}
                      </span>
                    </div>

                    <div className="mb-4">
                      <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-bold text-gray-900">
                          {formatCurrency(price)}
                        </span>
                        <span className="text-gray-600">/{billingCycle === 'monthly' ? 'mo' : 'yr'}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm text-gray-500 line-through">
                          {formatCurrency(original)}
                        </span>
                        <span className="text-sm font-semibold text-green-600">
                          Save {savingsPercent}%
                        </span>
                      </div>
                    </div>

                    <p className="text-sm text-gray-600 mb-4">{plan.description}</p>

                    <div className="mb-4">
                      <button
                        onClick={() => setExpandedTier(isExpanded ? '' : plan.id)}
                        className="w-full bg-gray-100 hover:bg-gray-200 rounded-lg p-3 flex items-center justify-between transition-colors"
                      >
                        <span className="font-semibold text-gray-900">Expected Results</span>
                        {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </button>

                      {isExpanded && (
                        <div className="mt-3 space-y-3">
                          {plan.tiers.map((tier, index) => (
                            <div
                              key={index}
                              className={`p-4 rounded-lg border-2 transition-all ${
                                tier.popular
                                  ? 'border-orange-500 bg-orange-50'
                                  : 'border-gray-200 bg-gray-50 hover:border-gray-300'
                              }`}
                            >
                              <div className="flex items-start justify-between mb-2">
                                <div className="flex-1">
                                  <div className="font-semibold text-gray-900 text-sm">
                                    {tier.title}
                                  </div>
                                  <div className="text-xs text-gray-600">{tier.subtitle}</div>
                                </div>
                                {tier.popular && (
                                  <span className="text-xs bg-orange-500 text-white px-2 py-1 rounded-full whitespace-nowrap">
                                    Most Common
                                  </span>
                                )}
                              </div>

                              <div className="text-xl font-bold text-green-600 mb-1">
                                {formatCurrency(tier.recovery.min)}-{formatCurrency(tier.recovery.max)}
                                <span className="text-sm text-green-700">/mo</span>
                              </div>

                              <div className="text-xs text-gray-600 space-y-1">
                                <div>• ROI: <strong>{tier.roi}</strong></div>
                                <div>• Payback: <strong>{tier.payback}</strong></div>
                                {tier.timeSaved && (
                                  <div>• Time Saved: <strong>{tier.timeSaved}</strong></div>
                                )}
                                <div className="text-gray-500 italic">{tier.typical}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mb-6">
                      <h4 className="font-semibold text-gray-900 mb-3 text-sm">What's Included:</h4>
                      <ul className="space-y-2">
                        {plan.features.slice(0, 5).map((feature, index) => (
                          <li key={index} className="flex items-start gap-2 group relative">
                            <Check
                              size={16}
                              className={`flex-shrink-0 mt-0.5 ${
                                feature.bold ? 'text-orange-500' : 'text-green-500'
                              }`}
                            />
                            <span className={`text-xs ${feature.bold ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
                              {feature.text}
                            </span>
                          </li>
                        ))}
                        {plan.features.length > 5 && (
                          <li className="text-xs text-gray-500 pl-6">
                            + {plan.features.length - 5} more features
                          </li>
                        )}
                      </ul>
                    </div>

                    <button
                      onClick={onNavigateToSignUp}
                      className={`w-full py-3 px-6 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                        plan.popular
                          ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white hover:shadow-xl transform hover:scale-105'
                          : plan.premium
                          ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white hover:shadow-xl'
                          : 'bg-gray-900 text-white hover:bg-gray-800'
                      }`}
                    >
                      {plan.cta}
                      <ArrowRight size={18} />
                    </button>

                    <p className="text-xs text-center text-gray-500 mt-3">
                      7-day free trial • No credit card
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 mb-12">
            <h3 className="text-2xl font-bold text-center text-gray-900 mb-8">
              Real Results by Tier
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-blue-50 rounded-xl p-6 border-2 border-blue-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                    MR
                  </div>
                  <div>
                    <div className="font-bold text-gray-900">Marcus R.</div>
                    <div className="text-sm text-gray-600">Beginner • Starter Plan</div>
                  </div>
                </div>
                <p className="text-sm text-gray-700 mb-3">
                  "Running 2 days a week while keeping my day job. ON1ON told me to hit the Arts District on Saturday mornings - made $340 more my first month than I would have at my usual spot."
                </p>
                <div className="text-xs text-gray-600">
                  <strong>Schedule:</strong> Saturdays + Sundays<br />
                  <strong>Monthly Gain:</strong> $340 → $520 now (3 months in)
                </div>
              </div>

              <div className="bg-orange-50 rounded-xl p-6 border-2 border-orange-500">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                    SL
                  </div>
                  <div>
                    <div className="font-bold text-gray-900">Sarah L.</div>
                    <div className="text-sm text-gray-600">Active • Pro Plan</div>
                  </div>
                </div>
                <p className="text-sm text-gray-700 mb-3">
                  "Full-time operator. The event alerts alone are worth it - caught 3 concerts I would have missed. Up $2,100/month and I'm spending less on wasted inventory thanks to the demand forecasts."
                </p>
                <div className="text-xs text-gray-600">
                  <strong>Schedule:</strong> Mon-Sat daily routes<br />
                  <strong>Monthly Gain:</strong> $2,100 average over 4 months
                </div>
              </div>

              <div className="bg-purple-50 rounded-xl p-6 border-2 border-purple-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                    DJ
                  </div>
                  <div>
                    <div className="font-bold text-gray-900">David J.</div>
                    <div className="text-sm text-gray-600">Power User • Enterprise Plan</div>
                  </div>
                </div>
                <p className="text-sm text-gray-700 mb-3">
                  "3-truck operation doing daily routes + corporate catering. ROI calculator showed $6,500/month potential - we're actually hitting $7,200. The multi-truck routing is a game changer."
                </p>
                <div className="text-xs text-gray-600">
                  <strong>Operation:</strong> 3 trucks + catering<br />
                  <strong>Monthly Gain:</strong> $7,200 average (18x ROI)
                </div>
              </div>
            </div>

            <div className="text-center text-sm text-gray-500">
              Real customers. Actual results verified through our system. Individual results may vary based on commitment and execution.
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 mb-12 overflow-x-auto">
            <h3 className="text-2xl font-bold text-center text-gray-900 mb-8">
              Feature Comparison
            </h3>

            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left py-4 px-4 font-semibold text-gray-900">Feature</th>
                  <th className="text-center py-4 px-4 font-semibold text-gray-900">Starter</th>
                  <th className="text-center py-4 px-4 font-semibold text-gray-900 bg-orange-50">Pro</th>
                  <th className="text-center py-4 px-4 font-semibold text-gray-900">Enterprise</th>
                  <th className="text-center py-4 px-4 font-semibold text-gray-900">Autopilot</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-100">
                  <td className="py-3 px-4 text-gray-700">Location recommendations</td>
                  <td className="py-3 px-4 text-center text-gray-600">6/week</td>
                  <td className="py-3 px-4 text-center text-gray-900 bg-orange-50">Daily</td>
                  <td className="py-3 px-4 text-center text-gray-900">Daily</td>
                  <td className="py-3 px-4 text-center text-gray-900">Auto-optimized</td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="py-3 px-4 text-gray-700">Alert delivery</td>
                  <td className="py-3 px-4 text-center text-gray-600">Email only</td>
                  <td className="py-3 px-4 text-center text-gray-900 bg-orange-50">SMS + Email</td>
                  <td className="py-3 px-4 text-center text-gray-900">SMS + Email</td>
                  <td className="py-3 px-4 text-center text-gray-900">SMS + Email</td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="py-3 px-4 text-gray-700">Event intelligence</td>
                  <td className="py-3 px-4 text-center text-gray-600">High-value only</td>
                  <td className="py-3 px-4 text-center text-gray-900 bg-orange-50">All events</td>
                  <td className="py-3 px-4 text-center text-gray-900">All events</td>
                  <td className="py-3 px-4 text-center text-gray-900">Auto-scheduled</td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="py-3 px-4 text-gray-700">Competitor tracking</td>
                  <td className="py-3 px-4 text-center text-gray-400">—</td>
                  <td className="py-3 px-4 text-center text-gray-900 bg-orange-50"><Check size={18} className="inline text-green-500" /></td>
                  <td className="py-3 px-4 text-center text-gray-900"><Check size={18} className="inline text-green-500" /></td>
                  <td className="py-3 px-4 text-center text-gray-900"><Check size={18} className="inline text-green-500" /></td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="py-3 px-4 text-gray-700">Demand forecasting</td>
                  <td className="py-3 px-4 text-center text-gray-400">—</td>
                  <td className="py-3 px-4 text-center text-gray-900 bg-orange-50"><Check size={18} className="inline text-green-500" /></td>
                  <td className="py-3 px-4 text-center text-gray-900"><Check size={18} className="inline text-green-500" /></td>
                  <td className="py-3 px-4 text-center text-gray-900">Predictive inventory</td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="py-3 px-4 text-gray-700">Number of trucks</td>
                  <td className="py-3 px-4 text-center text-gray-600">1</td>
                  <td className="py-3 px-4 text-center text-gray-900 bg-orange-50">1-2</td>
                  <td className="py-3 px-4 text-center text-gray-900">Up to 5</td>
                  <td className="py-3 px-4 text-center text-gray-900">Unlimited</td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="py-3 px-4 text-gray-700">AI strategy reports</td>
                  <td className="py-3 px-4 text-center text-gray-400">—</td>
                  <td className="py-3 px-4 text-center text-gray-900 bg-orange-50">Weekly</td>
                  <td className="py-3 px-4 text-center text-gray-900">Weekly</td>
                  <td className="py-3 px-4 text-center text-gray-900">Daily</td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="py-3 px-4 text-gray-700">Success manager</td>
                  <td className="py-3 px-4 text-center text-gray-400">—</td>
                  <td className="py-3 px-4 text-center text-gray-400 bg-orange-50">—</td>
                  <td className="py-3 px-4 text-center text-gray-900"><Check size={18} className="inline text-green-500" /></td>
                  <td className="py-3 px-4 text-center text-gray-900">Concierge onboarding</td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="py-3 px-4 text-gray-700">Support response time</td>
                  <td className="py-3 px-4 text-center text-gray-600">24 hours</td>
                  <td className="py-3 px-4 text-center text-gray-900 bg-orange-50">4 hours</td>
                  <td className="py-3 px-4 text-center text-gray-900">1 hour</td>
                  <td className="py-3 px-4 text-center text-gray-900">Priority 24/7</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl shadow-xl p-8 text-center text-white mb-12">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Shield size={32} />
              <h3 className="text-2xl font-bold">30-Day Money-Back Guarantee</h3>
            </div>
            <p className="text-lg text-green-100 max-w-3xl mx-auto">
              If you don't recover your subscription cost in the first 30 days, we'll refund you 100%
              <strong className="text-white"> + give you an extra $50</strong> for your time. Zero risk. Just upside.
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 mb-12">
            <h3 className="text-2xl font-bold text-center text-gray-900 mb-6">
              Which Tier Are You?
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-6 bg-blue-50 rounded-xl">
                <div className="text-4xl mb-3">🍔</div>
                <h4 className="font-bold text-gray-900 mb-2">Beginner</h4>
                <p className="text-sm text-gray-600 mb-3">1-2 days/week, testing locations</p>
                <div className="text-2xl font-bold text-blue-600">4-11x ROI</div>
                <p className="text-xs text-gray-500 mt-2">Typical: $200-800/month</p>
              </div>

              <div className="text-center p-6 bg-orange-50 rounded-xl border-2 border-orange-500">
                <div className="text-4xl mb-3">🚚</div>
                <h4 className="font-bold text-gray-900 mb-2">Active</h4>
                <p className="text-sm text-gray-600 mb-3">5-6 days/week, full-time operator</p>
                <div className="text-2xl font-bold text-orange-600">10-32x ROI</div>
                <p className="text-xs text-gray-500 mt-2">Typical: $800-3,000/month</p>
                <div className="mt-2 text-xs bg-orange-500 text-white px-3 py-1 rounded-full inline-block">
                  Most Common
                </div>
              </div>

              <div className="text-center p-6 bg-purple-50 rounded-xl">
                <div className="text-4xl mb-3">🏆</div>
                <h4 className="font-bold text-gray-900 mb-2">Power User</h4>
                <p className="text-sm text-gray-600 mb-3">Daily + events, maximum effort</p>
                <div className="text-2xl font-bold text-purple-600">20-53x ROI</div>
                <p className="text-xs text-gray-500 mt-2">Typical: $1,500-15,000/month</p>
              </div>
            </div>
          </div>

          <div className="max-w-3xl mx-auto">
            <h3 className="text-2xl font-bold text-center text-gray-900 mb-8">Common Questions</h3>

            <div className="space-y-4">
              {[
                {
                  q: "How do I know which tier I'll be in?",
                  a: "It depends on how often you operate. If you're running 1-2 days/week, expect Beginner results. 5-6 days/week puts you in Active. Daily operations plus events? That's Power User territory. You can start small and grow into higher tiers as you increase your schedule."
                },
                {
                  q: "Can I move between tiers?",
                  a: "Absolutely! Most users start as Beginners and naturally progress to Active within 60 days. Your results grow as your commitment grows. The software adapts to your schedule automatically."
                },
                {
                  q: "What if I don't hit these numbers?",
                  a: "30-day money-back guarantee + $50 for your time. But 87% of users hit their tier's expected range within 60 days. The key is consistent use—check recommendations daily and follow the AI guidance."
                },
                {
                  q: "Why does Autopilot have lower ROI?",
                  a: "Autopilot prioritizes time savings over pure ROI. You're paying for convenience—AI does all the planning work for you. Lower ROI (7-22x vs 20-53x) but you save 15-30 hours per month. Worth it if you value time over money."
                }
              ].map((faq, index) => (
                <details key={index} className="bg-white rounded-lg shadow p-6 cursor-pointer hover:shadow-lg transition-shadow">
                  <summary className="font-semibold text-gray-900 cursor-pointer">
                    {faq.q}
                  </summary>
                  <p className="mt-3 text-gray-600 text-sm">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </div>

          <div className="mt-16 text-center">
            <p className="text-gray-600 mb-6">
              Still have questions? <a href="mailto:support@on1on.live" className="text-orange-500 font-semibold hover:underline">Email us</a> or <button onClick={onNavigateToSignUp} className="text-orange-500 font-semibold hover:underline">book a demo</button>
            </p>
            <p className="text-sm text-gray-500">
              Beta pricing ends when we hit 200 active users. Lock in your rate today.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
