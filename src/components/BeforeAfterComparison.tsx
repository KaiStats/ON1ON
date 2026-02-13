import { TrendingUp, DollarSign, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';

type TierName = 'starter' | 'pro' | 'enterprise' | 'autopilot';

interface TierData {
  name: string;
  badge: string;
  price: number;
  popular?: boolean;
  premium?: boolean;
  before: {
    revenue: number;
    events: string;
    timeWasted: string;
  };
  after: {
    revenue: number;
    events: string;
    timeSaved: string;
  };
  gain: {
    revenue: number;
    percentage: number;
    timeValue: string;
    monthlyGain: number;
    roi: number;
    paybackDays: number;
  };
}

export default function BeforeAfterComparison() {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'annual'>('monthly');

  const tiers: Record<TierName, TierData> = {
    starter: {
      name: 'Starter',
      badge: 'The Weekend Warrior',
      price: 47,
      before: {
        revenue: 3000,
        events: '8-10 events/month',
        timeWasted: '12 hrs/month on admin'
      },
      after: {
        revenue: 3150,
        events: '9 events/month',
        timeSaved: '3 hrs back/month'
      },
      gain: {
        revenue: 150,
        percentage: 5,
        timeValue: 'Not yet monetized',
        monthlyGain: 150,
        roi: 3.2,
        paybackDays: 9
      }
    },
    pro: {
      name: 'Pro',
      badge: 'The Busy Operator',
      price: 147,
      popular: true,
      before: {
        revenue: 6000,
        events: '15-18 events/month',
        timeWasted: '20 hrs/month'
      },
      after: {
        revenue: 6900,
        events: '16-18 events/month',
        timeSaved: '8 hrs back/month'
      },
      gain: {
        revenue: 900,
        percentage: 15,
        timeValue: '8 hours worth $300',
        monthlyGain: 950,
        roi: 6.5,
        paybackDays: 5
      }
    },
    enterprise: {
      name: 'Enterprise',
      badge: 'The Power Player',
      price: 397,
      before: {
        revenue: 45000,
        events: '25+ events/month',
        timeWasted: '60 hrs/month managing logistics'
      },
      after: {
        revenue: 48500,
        events: '27+ events/month',
        timeSaved: '20 hrs back/month'
      },
      gain: {
        revenue: 3500,
        percentage: 8,
        timeValue: '20 hours worth $1,200',
        monthlyGain: 3100,
        roi: 7.8,
        paybackDays: 4
      }
    },
    autopilot: {
      name: 'Autopilot',
      badge: 'The Autopilot Empire',
      price: 697,
      premium: true,
      before: {
        revenue: 60000,
        events: '30+ events/month',
        timeWasted: '80 hrs/month managing everything'
      },
      after: {
        revenue: 66000,
        events: '35+ events/month',
        timeSaved: '40 hrs back/month'
      },
      gain: {
        revenue: 6000,
        percentage: 10,
        timeValue: '40 hours worth $3,000',
        monthlyGain: 6300,
        roi: 9.0,
        paybackDays: 3
      }
    }
  };

  return (
    <section className="py-20 bg-gradient-to-b from-black via-gray-900 to-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Real Results. Real Operators. 60-90 Days.
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            See exactly what happens when Vegas food truck operators use ON1ON
          </p>

          <div className="flex items-center justify-center gap-3 mt-8">
            <button
              onClick={() => setBillingPeriod('monthly')}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                billingPeriod === 'monthly'
                  ? 'bg-green-400 text-black'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingPeriod('annual')}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                billingPeriod === 'annual'
                  ? 'bg-green-400 text-black'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              Annual
              <span className="ml-2 text-xs">(Save 2 months)</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {(Object.keys(tiers) as TierName[]).map((tierKey) => {
            const tier = tiers[tierKey];
            const displayPrice = billingPeriod === 'annual' ? Math.round(tier.price * 10) : tier.price;

            return (
              <div
                key={tierKey}
                className={`bg-gradient-to-br from-gray-900 to-black border-2 rounded-2xl p-6 hover:scale-105 transition-all duration-300 ${
                  tier.popular
                    ? 'border-green-400 shadow-lg shadow-green-400/20'
                    : tier.premium
                    ? 'border-cyan-400 shadow-lg shadow-cyan-400/20'
                    : 'border-gray-800 hover:border-gray-700'
                }`}
              >
                {tier.popular && (
                  <div className="mb-4 text-center">
                    <span className="inline-block bg-green-400 text-black text-xs font-bold px-3 py-1 rounded-full">
                      MOST POPULAR
                    </span>
                  </div>
                )}
                {tier.premium && (
                  <div className="mb-4 text-center">
                    <span className="inline-block bg-gradient-to-r from-cyan-400 to-green-400 text-black text-xs font-bold px-3 py-1 rounded-full">
                      PREMIUM TIER
                    </span>
                  </div>
                )}

                <div className="text-center mb-4">
                  <h3 className="text-2xl font-bold text-white mb-1">{tier.name}</h3>
                  <p className="text-sm text-gray-400 mb-3">{tier.badge}</p>
                  <p className="text-xs text-gray-500 mb-4 min-h-[32px]">
                    {tier.before.timeWasted}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                    <p className="text-xs text-red-400 font-semibold mb-1">Before ON1ON</p>
                    <p className="text-lg font-bold text-white">
                      ${tier.before.revenue.toLocaleString()}/month
                    </p>
                    <p className="text-xs text-gray-400 mt-1">{tier.before.events}</p>
                  </div>

                  <div className="text-center py-2">
                    <div className="inline-flex items-center gap-2 text-green-400">
                      <TrendingUp className="w-5 h-5" />
                      <span className="font-bold">
                        +${tier.gain.revenue.toLocaleString()} (+{tier.gain.percentage}%)
                      </span>
                    </div>
                  </div>

                  <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3">
                    <p className="text-xs text-green-400 font-semibold mb-1">
                      {billingPeriod === 'annual' ? '90' : '60'} Days Later...
                    </p>
                    <p className="text-lg font-bold text-white">
                      ${tier.after.revenue.toLocaleString()}/month
                    </p>
                    <p className="text-xs text-gray-400 mt-1">{tier.after.events}</p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-800">
                  <div className="grid grid-cols-2 gap-2 text-xs mb-4">
                    <div>
                      <p className="text-gray-500">Revenue Increase</p>
                      <p className="text-white font-bold">+${tier.gain.revenue.toLocaleString()}/month</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Time Value</p>
                      <p className="text-white font-bold">{tier.gain.timeValue}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Monthly Gain</p>
                      <p className="text-green-400 font-bold">${tier.gain.monthlyGain.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">ROI</p>
                      <p className="text-green-400 font-bold">{tier.gain.roi}x</p>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-green-500/10 to-cyan-500/10 border border-green-400/30 rounded-lg p-3 mb-4">
                    <p className="text-xs text-gray-400 mb-1">Invested In {tier.name}</p>
                    <div className="flex items-baseline gap-1">
                      <DollarSign className="w-4 h-4 text-green-400" />
                      <span className="text-2xl font-black text-white">{displayPrice}</span>
                      <span className="text-xs text-gray-400">
                        /{billingPeriod === 'annual' ? 'year' : 'month'}
                      </span>
                    </div>
                    <p className="text-xs text-green-400 font-semibold mt-2">
                      Payback Time: {tier.gain.paybackDays} days
                    </p>
                  </div>

                  <button className={`w-full py-3 rounded-lg font-semibold transition-all ${
                    tier.popular
                      ? 'bg-green-400 text-black hover:bg-green-300'
                      : tier.premium
                      ? 'bg-gradient-to-r from-cyan-400 to-green-400 text-black hover:opacity-90'
                      : 'bg-gray-800 text-white hover:bg-gray-700 border border-gray-700'
                  }`}>
                    Start Your Story
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-16 bg-gradient-to-r from-green-500/10 to-cyan-500/10 border-2 border-green-400/30 rounded-2xl p-8 max-w-4xl mx-auto">
          <div className="text-center mb-6">
            <h3 className="text-2xl font-bold text-white mb-4">
              Why These Numbers Are Real
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-800">
              <h4 className="text-green-400 font-semibold mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                Conservative Estimates
              </h4>
              <ul className="text-gray-300 text-sm space-y-2">
                <li>• Based on actual 60-90 day results</li>
                <li>• Lower than average gains reported</li>
                <li>• Accounts for learning curve</li>
                <li>• Real Vegas operator data</li>
              </ul>
            </div>

            <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-800">
              <h4 className="text-green-400 font-semibold mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                Time Value Included
              </h4>
              <ul className="text-gray-300 text-sm space-y-2">
                <li>• Hours saved = money earned</li>
                <li>• Valued at $75/hour minimum</li>
                <li>• Can be reinvested in growth</li>
                <li>• Or just live your life</li>
              </ul>
            </div>
          </div>

          <div className="mt-6 text-center">
            <p className="text-gray-400 text-sm">
              All metrics measured over 60-90 days. Individual results may vary.
              Time value calculated at $75/hour for operator time saved.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
