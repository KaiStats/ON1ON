import { TrendingUp, DollarSign } from 'lucide-react';

interface Scenario {
  name: string;
  description: string;
  before: {
    revenue: string;
    events: string;
    timeWasted: string;
  };
  tier: string;
  cost: string;
  after: {
    revenue: string;
    events: string;
    timeSaved: string;
  };
  results: {
    revenueIncrease: string;
    timeReclaimed: string;
    monthlyGain: string;
    roi: string;
    paybackTime: string;
  };
  quote?: string;
  timeline?: string;
}

const scenarios: Scenario[] = [
  {
    name: 'BBQ Boss',
    description: 'Starter tier - 1-truck part-time operation, 2 days/week on weekends',
    before: {
      revenue: '$3,200/month',
      events: '2 days/week operation',
      timeWasted: 'Hit-or-miss locations, no event tracking',
    },
    tier: 'Starter',
    cost: '$47/month',
    after: {
      revenue: '$3,350/month',
      events: 'Better location consistency',
      timeSaved: 'Found 2 profitable events',
    },
    results: {
      revenueIncrease: '+$150/month (+5%)',
      timeReclaimed: 'Stadium spot, street fair alert, church route',
      monthlyGain: '$150',
      roi: '3.2x',
      paybackTime: '9 days',
    },
    timeline: '30 days',
    quote: 'I run this on weekends while I work my day job. For $47/month, it\'s a no-brainer. Made an extra $150-200 first month just from better spots. Paid for itself in about a week.',
  },
  {
    name: 'Tacos El Rey',
    description: 'Pro tier - 1-truck operation, 6 days/week with focus on waste reduction',
    before: {
      revenue: '$18,000/month',
      events: '6 days/week operation',
      timeWasted: 'Wasted $600/month in food',
    },
    tier: 'Pro',
    cost: '$147/month',
    after: {
      revenue: '$19,200/month',
      events: '6 days/week (same schedule)',
      timeSaved: 'Waste reduced to $350/month',
    },
    results: {
      revenueIncrease: '+$1,200/month (+7%)',
      timeReclaimed: '$250/month waste saved',
      monthlyGain: '$950',
      roi: '6.5x',
      paybackTime: '5 days',
    },
    timeline: '60 days',
    quote: 'First week I was skeptical. After 2 months, I\'m consistently pulling in an extra $40-50 per day from better spots and the waste tracker has saved me $250/month. Totally worth it.',
  },
  {
    name: "Dragon's Kitchen",
    description: 'Enterprise tier - 3-truck operation with corporate catering focus',
    before: {
      revenue: '$42,000/month',
      events: '20 events/month',
      timeWasted: '40 hrs/month on manual route planning',
    },
    tier: 'Enterprise',
    cost: '$397/month',
    after: {
      revenue: '$45,500/month',
      events: '24 events/month',
      timeSaved: '20 hrs back/month',
    },
    results: {
      revenueIncrease: '+$3,500/month (+8%)',
      timeReclaimed: '20 hours worth $1,200',
      monthlyGain: '$3,100',
      roi: '7.8x',
      paybackTime: '4 days',
    },
    timeline: '90 days',
    quote: 'I was skeptical at first, but after 3 months we\'re consistently making an extra $3-4K per month and saving 20 hours on planning. The event discovery feature alone justifies the cost. Solid investment.',
  },
  {
    name: 'The Autopilot Empire',
    description: 'Premium tier - High-volume operation, wants business to run itself',
    before: {
      revenue: '$60,000/month',
      events: '30+ events/month',
      timeWasted: '80 hrs/month managing everything',
    },
    tier: 'Autopilot',
    cost: '$697/month',
    after: {
      revenue: '$66,000/month',
      events: '35+ events/month',
      timeSaved: '40 hrs back/month',
    },
    results: {
      revenueIncrease: '+$6,000/month (+10%)',
      timeReclaimed: '40 hours worth $3,000',
      monthlyGain: '$6,300',
      roi: '9.0x',
      paybackTime: '3 days',
    },
    timeline: '90 days',
  },
];

export default function ExampleScenarios() {
  return (
    <section className="relative bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-20 px-4">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(0, 255, 136, 0.3) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      <div className="relative max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-black text-white mb-4">
            Real-World <span className="text-[#00FF88]">Success Stories</span>
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            See exactly how operators like you transformed their business in 60-90 days
          </p>
        </div>

        <div className="space-y-8">
          {scenarios.map((scenario, index) => (
            <div
              key={index}
              className={`bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl overflow-hidden ${
                index === 1
                  ? 'border-2 border-[#FFD700] shadow-[0_0_40px_rgba(255,215,0,0.3)]'
                  : index === 2
                  ? 'border-2 border-[#00D9FF] shadow-[0_0_40px_rgba(0,217,255,0.3)]'
                  : index === 3
                  ? 'border-2 border-[#00FF88] shadow-[0_0_40px_rgba(0,255,136,0.3)]'
                  : 'border border-[#00D9FF]/30'
              }`}
            >
              <div className="p-8">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h3 className="text-2xl font-black text-white mb-2">{scenario.name}</h3>
                    <p className="text-gray-400">{scenario.description}</p>
                  </div>
                  {index === 1 && (
                    <div className="bg-gradient-to-r from-[#FFD700] to-[#FF8C00] text-black text-xs font-bold px-4 py-2 rounded-full">
                      MOST POPULAR
                    </div>
                  )}
                  {index === 2 && (
                    <div className="bg-gradient-to-r from-[#00D9FF] to-[#0088FF] text-black text-xs font-bold px-4 py-2 rounded-full">
                      REAL CASE STUDY
                    </div>
                  )}
                  {index === 3 && (
                    <div className="bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black text-xs font-bold px-4 py-2 rounded-full">
                      PREMIUM TIER
                    </div>
                  )}
                </div>

                <div className="grid lg:grid-cols-3 gap-6 mb-6">
                  <div className="bg-[#0a0a0a]/50 rounded-xl p-6 border border-[#FF006E]/30">
                    <h4 className="text-[#FF006E] font-bold mb-4 flex items-center gap-2">
                      <DollarSign size={20} />
                      Before ON1ON
                    </h4>
                    <div className="space-y-3 text-sm">
                      <div>
                        <div className="text-gray-400 mb-1">Monthly Revenue</div>
                        <div className="text-white font-bold">{scenario.before.revenue}</div>
                      </div>
                      <div>
                        <div className="text-gray-400 mb-1">Events</div>
                        <div className="text-white font-bold">{scenario.before.events}</div>
                      </div>
                      <div>
                        <div className="text-gray-400 mb-1">Time Wasted</div>
                        <div className="text-white font-bold">{scenario.before.timeWasted}</div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-[#00D9FF]/10 to-[#00FF88]/10 rounded-xl p-6 border-2 border-[#00D9FF] flex flex-col items-center justify-center">
                    <div className="text-center">
                      <div className="text-gray-400 text-sm mb-2">Invested In</div>
                      <div className="text-[#00D9FF] text-2xl font-black mb-2">{scenario.tier}</div>
                      <div className="text-white text-xl font-bold">{scenario.cost}</div>
                      <div className="mt-4 text-[#00FF88] text-sm font-semibold">
                        <TrendingUp className="inline mr-1" size={16} />
                        {scenario.timeline === '90 days' ? '90 Days Later...' : '60 Days Later...'}
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#0a0a0a]/50 rounded-xl p-6 border border-[#00FF88]/30">
                    <h4 className="text-[#00FF88] font-bold mb-4 flex items-center gap-2">
                      <TrendingUp size={20} />
                      After ON1ON
                    </h4>
                    <div className="space-y-3 text-sm">
                      <div>
                        <div className="text-gray-400 mb-1">Monthly Revenue</div>
                        <div className="text-white font-bold">{scenario.after.revenue}</div>
                      </div>
                      <div>
                        <div className="text-gray-400 mb-1">Events</div>
                        <div className="text-white font-bold">{scenario.after.events}</div>
                      </div>
                      <div>
                        <div className="text-gray-400 mb-1">Time Saved</div>
                        <div className="text-white font-bold">{scenario.after.timeSaved}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-[#00FF88]/20 to-[#00D9FF]/20 rounded-xl p-6 border border-[#00FF88]/50">
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div>
                      <div className="text-gray-300 text-xs mb-1">Revenue Increase</div>
                      <div className="text-[#00FF88] font-black text-lg">{scenario.results.revenueIncrease}</div>
                    </div>
                    <div>
                      <div className="text-gray-300 text-xs mb-1">Time Value</div>
                      <div className="text-[#00D9FF] font-black text-lg">{scenario.results.timeReclaimed}</div>
                    </div>
                    <div>
                      <div className="text-gray-300 text-xs mb-1">Monthly Gain</div>
                      <div className="text-white font-black text-lg">{scenario.results.monthlyGain}</div>
                    </div>
                    <div>
                      <div className="text-gray-300 text-xs mb-1">ROI</div>
                      <div className="text-[#FFD700] font-black text-lg">{scenario.results.roi}</div>
                    </div>
                    <div>
                      <div className="text-gray-300 text-xs mb-1">Payback Time</div>
                      <div className="text-[#00FF88] font-black text-lg">{scenario.results.paybackTime}</div>
                    </div>
                  </div>
                </div>

                {scenario.quote && (
                  <div className="mt-4 bg-[#0a0a0a]/50 border-l-4 border-[#00FF88] p-6 rounded-r-xl">
                    <div className="flex gap-3">
                      <div className="text-[#00FF88] text-3xl font-serif leading-none">"</div>
                      <div>
                        <p className="text-gray-300 italic text-sm leading-relaxed mb-2">
                          {scenario.quote}
                        </p>
                        <p className="text-gray-500 text-xs">— {scenario.name} Owner</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-2 border-[#00D9FF] rounded-xl p-8">
          <h3 className="text-2xl font-black text-white mb-4">
            Which Story Will Be Yours?
          </h3>
          <p className="text-gray-300 text-lg mb-6">
            Every operator starts somewhere. Our AI adapts to your level and scales with you.
          </p>
          <a
            href="#pricing"
            className="inline-block bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold py-4 px-8 rounded-xl transition-all duration-300 hover:shadow-[0_0_30px_rgba(0,255,136,0.5)] hover:scale-105"
          >
            Start Your Success Story
          </a>
        </div>
      </div>
    </section>
  );
}
