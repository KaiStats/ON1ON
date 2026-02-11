import { ArrowRight, TrendingUp, Clock, DollarSign, Zap } from 'lucide-react';

interface CaseStudyProps {
  onNavigateToSignUp?: () => void;
}

export default function RealWorldCaseStudies({ onNavigateToSignUp }: CaseStudyProps) {
  const caseStudies = [
    {
      title: 'The Weekend Warrior',
      subtitle: 'Part-time operator making $2,000-4,000/month, testing the system',
      tier: 'Starter',
      price: '$47/month',
      popular: false,
      premium: false,
      before: {
        revenue: '$3,000/month',
        events: '8-10 events/month',
        timeWasted: '12 hrs/month on admin',
      },
      after: {
        revenue: '$3,700/month',
        events: '12-14 events/month',
        timeSaved: '8 hrs back/month',
        timeframe: '60 Days Later...',
      },
      results: {
        revenueIncrease: '+$700/month',
        revenuePercent: '+23%',
        timeValue: '8 hours worth $200',
        monthlyGain: '$900',
        roi: '19.1x',
        payback: '1.6 days',
      },
      howTheyDidIt: [
        'Found 4 high-traffic weekend spots via AI recommendations',
        'Caught 2 profitable festivals through event alerts',
        'Reduced food waste by 15% with demand forecasting',
      ],
    },
    {
      title: 'The Busy Operator',
      subtitle: 'Full-time solo operator making $4,000-8,000/month, daily routes',
      tier: 'Pro',
      price: '$147/month',
      popular: true,
      premium: false,
      before: {
        revenue: '$6,000/month',
        events: '15-18 events/month',
        timeWasted: '20 hrs/month',
      },
      after: {
        revenue: '$8,200/month',
        events: '22-25 events/month',
        timeSaved: '15 hrs back/month',
        timeframe: '60 Days Later...',
      },
      results: {
        revenueIncrease: '+$2,200/month',
        revenuePercent: '+37%',
        timeValue: '15 hours worth $750',
        monthlyGain: '$2,950',
        roi: '20.1x',
        payback: '1.5 days',
      },
      howTheyDidIt: [
        'Daily AI location recs added $60/day avg',
        'Event intelligence found 7 profitable gigs',
        'Demand forecasting cut waste by $400/month',
        'Competitor tracking revealed untapped spots',
      ],
    },
    {
      title: 'The Power Player',
      subtitle: 'Multi-truck operation ready to dominate the market',
      tier: 'Enterprise',
      price: '$397/month',
      popular: false,
      premium: false,
      before: {
        revenue: '$45,000/month',
        events: '25+ events/month',
        timeWasted: '60 hrs/month managing logistics',
      },
      after: {
        revenue: '$52,000/month',
        events: '32+ events/month',
        timeSaved: '35 hrs back/month',
        timeframe: '90 Days Later...',
      },
      results: {
        revenueIncrease: '+$7,000/month',
        revenuePercent: '+16%',
        timeValue: '35 hours worth $2,100',
        monthlyGain: '$9,100',
        roi: '22.9x',
        payback: '1.3 days',
      },
      howTheyDidIt: [
        'Fleet route optimization saved 15 hrs/week',
        'Found 7 corporate catering events',
        'Multi-truck coordination reduced overlap',
        'Custom POS integration streamlined ops',
        'Dedicated success manager optimized strategy',
      ],
    },
    {
      title: 'The Autopilot Empire',
      subtitle: 'Serious operator ready for hands-free revenue growth',
      tier: 'Autopilot',
      price: '$697/month',
      popular: false,
      premium: true,
      before: {
        revenue: '$60,000/month',
        events: '30+ events/month',
        timeWasted: '80 hrs/month managing everything',
      },
      after: {
        revenue: '$70,000/month',
        events: '42+ events/month',
        timeSaved: '60 hrs back/month',
        timeframe: '90 Days Later...',
      },
      results: {
        revenueIncrease: '+$10,000/month',
        revenuePercent: '+17%',
        timeValue: '60 hours worth $3,600',
        monthlyGain: '$13,600',
        roi: '19.5x',
        payback: '1.6 days',
      },
      howTheyDidIt: [
        'AI autopilot handled all daily planning',
        'Dynamic pricing increased margins 8%',
        'Predictive inventory eliminated waste',
        'Auto-event booking captured 12 new gigs',
        'Owner focused on growth, not logistics',
        'White-label dashboard for brand consistency',
      ],
    },
  ];

  return (
    <div className="py-20 bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a]">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl sm:text-5xl font-bold mb-4">
            Real-World <span className="text-[#00FF88]">Success Stories</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            See exactly how operators like you transformed their business in 60 days
          </p>
        </div>

        <div className="mb-16 text-center">
          <div className="inline-block bg-gradient-to-r from-[#00FF88]/20 to-[#00D9FF]/20 border border-[#00FF88] rounded-2xl px-8 py-4">
            <div className="flex items-center gap-3 justify-center">
              <div className="w-3 h-3 bg-[#00FF88] rounded-full animate-pulse"></div>
              <span className="text-2xl font-bold text-white">30-Day ROI Guarantee</span>
            </div>
            <p className="text-gray-300 mt-2">
              Make back your subscription in 30 days or get <span className="text-[#00FF88] font-bold">100% refunded + $50</span>
            </p>
          </div>
        </div>

        <div className="space-y-8">
          {caseStudies.map((study, idx) => (
            <div
              key={idx}
              className={`relative rounded-3xl overflow-hidden border-2 transition-all duration-300 hover:scale-[1.02] ${
                study.premium
                  ? 'bg-gradient-to-br from-amber-500/10 via-[#1a1a2e] to-[#0a0a0a] border-amber-500'
                  : study.popular
                  ? 'bg-gradient-to-br from-[#00FF88]/10 via-[#1a1a2e] to-[#0a0a0a] border-[#00FF88]'
                  : 'bg-gradient-to-br from-[#1a1a2e] to-[#0a0a0a] border-[#00D9FF]/30'
              }`}
            >
              {study.premium && (
                <div className="absolute top-6 right-6 bg-gradient-to-r from-amber-500 to-amber-600 text-black px-6 py-2 rounded-full text-sm font-bold flex items-center gap-2 shadow-lg">
                  <Zap size={16} className="fill-current" />
                  PREMIUM TIER
                </div>
              )}
              {study.popular && !study.premium && (
                <div className="absolute top-6 right-6 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black px-6 py-2 rounded-full text-sm font-bold shadow-lg">
                  MOST POPULAR
                </div>
              )}

              <div className="p-8 md:p-12">
                <div className="grid md:grid-cols-[1.2fr_0.8fr] gap-12">
                  <div>
                    <div className="mb-8">
                      <h3 className="text-3xl sm:text-4xl font-bold text-white mb-2">{study.title}</h3>
                      <p className="text-gray-400 text-lg">{study.subtitle}</p>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-8 mb-8">
                      <div className="bg-[#0a0a0a]/50 rounded-2xl p-6 border border-red-500/30">
                        <div className="text-red-400 font-bold mb-4 text-sm uppercase tracking-wide">
                          Before ON1ON
                        </div>
                        <div className="space-y-3">
                          <div>
                            <div className="text-gray-500 text-xs">Monthly Revenue</div>
                            <div className="text-white font-bold text-xl">{study.before.revenue}</div>
                          </div>
                          <div>
                            <div className="text-gray-500 text-xs">Events</div>
                            <div className="text-white font-semibold">{study.before.events}</div>
                          </div>
                          <div>
                            <div className="text-gray-500 text-xs">Time Wasted</div>
                            <div className="text-white font-semibold">{study.before.timeWasted}</div>
                          </div>
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-[#00FF88]/10 to-[#00D9FF]/10 rounded-2xl p-6 border border-[#00FF88]">
                        <div className="text-[#00FF88] font-bold mb-4 text-sm uppercase tracking-wide flex items-center gap-2">
                          <TrendingUp size={16} />
                          {study.after.timeframe}
                        </div>
                        <div className="space-y-3">
                          <div>
                            <div className="text-gray-400 text-xs">Monthly Revenue</div>
                            <div className="text-white font-bold text-xl">{study.after.revenue}</div>
                          </div>
                          <div>
                            <div className="text-gray-400 text-xs">Events</div>
                            <div className="text-white font-semibold">{study.after.events}</div>
                          </div>
                          <div>
                            <div className="text-gray-400 text-xs">Time Saved</div>
                            <div className="text-white font-semibold">{study.after.timeSaved}</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-[#0a0a0a]/50 rounded-2xl p-6 border border-[#00D9FF]/30 mb-8">
                      <div className="text-[#00D9FF] font-bold mb-4 text-sm uppercase tracking-wide">
                        Invested In
                      </div>
                      <div className="flex items-baseline gap-3">
                        <span className="text-4xl font-bold text-white">{study.tier}</span>
                        <span className="text-2xl text-[#00FF88] font-bold">{study.price}</span>
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-[#00FF88]/5 to-[#00D9FF]/5 rounded-2xl p-6 border border-[#00FF88]/50">
                      <div className="text-[#00FF88] font-bold mb-4 text-sm uppercase tracking-wide">
                        HOW THEY DID IT:
                      </div>
                      <ul className="space-y-2">
                        {study.howTheyDidIt.map((item, i) => (
                          <li key={i} className="flex items-start gap-3 text-gray-300">
                            <ArrowRight size={16} className="text-[#00FF88] mt-1 flex-shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-gradient-to-br from-[#00FF88]/20 to-[#00D9FF]/20 rounded-2xl p-6 border-2 border-[#00FF88] sticky top-24">
                      <div className="text-center mb-6">
                        <div className="text-sm text-gray-400 mb-2">Revenue Increase</div>
                        <div className="text-4xl font-bold text-white mb-1">
                          {study.results.revenueIncrease}
                        </div>
                        <div className="text-2xl text-[#00FF88] font-bold">
                          {study.results.revenuePercent}
                        </div>
                      </div>

                      <div className="border-t border-[#00FF88]/30 pt-4 space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-400 text-sm">Time Value</span>
                          <span className="text-white font-semibold">{study.results.timeValue}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-400 text-sm">Monthly Gain</span>
                          <span className="text-[#00FF88] font-bold text-xl">
                            {study.results.monthlyGain}
                          </span>
                        </div>
                        <div className="bg-[#0a0a0a]/50 rounded-lg p-4 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-gray-400 text-sm">ROI</span>
                            <span className="text-white font-bold text-2xl">{study.results.roi}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-400 text-sm flex items-center gap-1">
                              <Clock size={14} />
                              Payback Time
                            </span>
                            <span className="text-[#00D9FF] font-bold">{study.results.payback}</span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={onNavigateToSignUp}
                        className={`w-full mt-6 py-4 rounded-xl font-bold transition-all duration-300 flex items-center justify-center gap-2 ${
                          study.premium
                            ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-black hover:shadow-[0_0_30px_rgba(245,158,11,0.5)]'
                            : study.popular
                            ? 'bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black hover:shadow-[0_0_30px_rgba(0,255,136,0.5)]'
                            : 'bg-[#00D9FF] text-black hover:shadow-[0_0_30px_rgba(0,217,255,0.5)]'
                        }`}
                        aria-label={`Start your success story with ${study.tier} plan - ${study.price}`}
                      >
                        <DollarSign size={20} aria-hidden="true" />
                        Start Your Story
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <div className="bg-gradient-to-r from-[#1a1a2e] to-[#0f0f1e] rounded-3xl p-12 border border-[#00FF88]/30">
            <h3 className="text-3xl sm:text-4xl font-bold mb-4">
              Which Story Will Be <span className="text-[#00FF88]">Yours?</span>
            </h3>
            <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
              Every operator starts somewhere. Our AI adapts to your level and scales with you.
            </p>
            <button
              onClick={onNavigateToSignUp}
              className="px-12 py-5 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black text-xl font-bold rounded-xl hover:shadow-[0_0_40px_rgba(0,255,136,0.6)] transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#00FF88] focus:ring-offset-2 focus:ring-offset-black active:scale-95"
              aria-label="Start your success story with ON1ON"
            >
              Start Your Success Story
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
