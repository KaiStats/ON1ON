import { Check, X, Calculator, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LiveChat from '../components/LiveChat';

export default function WhyOn1On() {
  const navigate = useNavigate();
  const [annualRevenue, setAnnualRevenue] = useState<number>(150000);

  const calculateSavings = (revenue: number) => {
    const roamingHungerFee = revenue * 0.15;
    const on1onCost = 147 * 12;
    const savings = roamingHungerFee - on1onCost;
    const diyOpportunityCost = 14000;

    return {
      roamingHungerFee,
      on1onCost,
      savings,
      diyOpportunityCost,
      totalAdvantage: savings + diyOpportunityCost
    };
  };

  const savings = calculateSavings(annualRevenue);

  const features = [
    {
      category: 'Cost Structure',
      on1on: 'Fixed $47-697/month',
      roamingHunger: '15% of all bookings',
      diy: 'Time = Money',
      winner: 'on1on'
    },
    {
      category: 'Vegas-Specific Rules',
      on1on: 'AI trained on Vegas regulations',
      roamingHunger: 'Generic national platform',
      diy: 'Hours of research required',
      winner: 'on1on'
    },
    {
      category: 'Permit Tracking',
      on1on: 'Automated alerts & renewals',
      roamingHunger: 'Not included',
      diy: 'Manual calendar tracking',
      winner: 'on1on'
    },
    {
      category: 'Revenue Optimization',
      on1on: 'AI analyzes 847 data points daily',
      roamingHunger: 'Basic booking management',
      diy: 'Guesswork & intuition',
      winner: 'on1on'
    },
    {
      category: 'Location Intelligence',
      on1on: 'Real-time parking optimization',
      roamingHunger: 'Not included',
      diy: 'Trial and error',
      winner: 'on1on'
    },
    {
      category: 'Event Discovery',
      on1on: '150+ Vegas events tracked',
      roamingHunger: 'Limited to platform bookings',
      diy: 'Manual searching',
      winner: 'on1on'
    },
    {
      category: 'Support',
      on1on: 'Vegas operator experts',
      roamingHunger: 'Generic support team',
      diy: 'Google & forums',
      winner: 'on1on'
    },
    {
      category: 'Data Ownership',
      on1on: 'You own all customer data',
      roamingHunger: 'Platform controls data',
      diy: 'Full ownership',
      winner: 'tie'
    },
    {
      category: 'Contract Flexibility',
      on1on: 'Cancel anytime',
      roamingHunger: 'Ongoing per-booking fees',
      diy: 'No commitment',
      winner: 'tie'
    },
    {
      category: 'Time Investment',
      on1on: '10 min/week average',
      roamingHunger: '2-3 hours/week managing',
      diy: '5-10 hours/week',
      winner: 'on1on'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a]">
      <nav className="bg-[#0a0a0a]/80 backdrop-blur-sm border-b border-[#00FF88]/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="text-2xl font-black text-white hover:text-[#00FF88] transition-colors"
          >
            ON1ON.LIVE
          </button>
          <button
            onClick={() => navigate('/signup')}
            className="bg-[#00FF88] text-black px-6 py-2 rounded-lg font-bold hover:bg-[#00D9FF] transition-all"
          >
            Get Started
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-12 sm:py-20">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-6">
            Why <span className="text-[#00FF88]">ON1ON.Live</span> Beats The Competition
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            We're not just another booking platform. We're your Vegas-specific revenue optimization partner.
          </p>
        </div>

        <div className="bg-gradient-to-br from-[#FF006E]/20 to-[#FF6B35]/20 border-2 border-[#FF006E] rounded-2xl p-6 sm:p-8 mb-12 max-w-4xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-black text-white mb-6 text-center">
            Calculate Your Savings
          </h2>

          <div className="mb-6">
            <label className="block text-white font-semibold mb-3">
              Your Annual Revenue: ${annualRevenue.toLocaleString()}
            </label>
            <input
              type="range"
              min="50000"
              max="500000"
              step="10000"
              value={annualRevenue}
              onChange={(e) => setAnnualRevenue(Number(e.target.value))}
              className="w-full h-2 bg-[#1a1a2e] rounded-lg appearance-none cursor-pointer accent-[#00FF88]"
            />
            <div className="flex justify-between text-sm text-gray-400 mt-2">
              <span>$50K</span>
              <span>$500K</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#1a1a2e] rounded-xl p-4">
              <div className="text-gray-400 text-sm mb-1">Roaming Hunger (15% fee)</div>
              <div className="text-[#FF006E] text-2xl font-black">
                ${savings.roamingHungerFee.toLocaleString()}
              </div>
              <div className="text-gray-500 text-xs mt-1">per year</div>
            </div>

            <div className="bg-[#1a1a2e] rounded-xl p-4">
              <div className="text-gray-400 text-sm mb-1">ON1ON.Live</div>
              <div className="text-[#00FF88] text-2xl font-black">
                ${savings.on1onCost.toLocaleString()}
              </div>
              <div className="text-gray-500 text-xs mt-1">per year (Starter)</div>
            </div>

            <div className="bg-gradient-to-br from-[#00FF88]/20 to-[#00D9FF]/20 border-2 border-[#00FF88] rounded-xl p-4">
              <div className="text-[#00FF88] text-sm mb-1 font-semibold">You Save</div>
              <div className="text-white text-2xl font-black">
                ${savings.savings.toLocaleString()}
              </div>
              <div className="text-gray-300 text-xs mt-1">just on platform fees</div>
            </div>
          </div>

          <div className="mt-6 bg-[#0a0a0a]/50 rounded-xl p-4 border border-[#00FF88]/30">
            <div className="text-white font-semibold mb-2">Plus Revenue Optimization:</div>
            <div className="text-gray-300 text-sm mb-2">
              Average revenue recovery from AI recommendations: <span className="text-[#00FF88] font-bold">${savings.diyOpportunityCost.toLocaleString()}/year</span>
            </div>
            <div className="border-t border-[#00FF88]/30 pt-3 mt-3">
              <div className="flex justify-between items-center">
                <span className="text-white font-bold text-lg">Total Advantage:</span>
                <span className="text-[#00FF88] font-black text-3xl">
                  ${savings.totalAdvantage.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-12">
          <h2 className="text-3xl font-black text-white mb-8 text-center">
            Feature-by-Feature Comparison
          </h2>

          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl border border-[#00D9FF]/30 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px]">
                <thead>
                  <tr className="border-b border-[#00D9FF]/30">
                    <th className="text-left p-4 text-gray-400 font-semibold">Feature</th>
                    <th className="text-center p-4 bg-[#00FF88]/10">
                      <div className="text-[#00FF88] font-black text-lg">ON1ON.Live</div>
                    </th>
                    <th className="text-center p-4 text-gray-400 font-semibold">Roaming Hunger</th>
                    <th className="text-center p-4 text-gray-400 font-semibold">DIY</th>
                  </tr>
                </thead>
                <tbody>
                  {features.map((feature, index) => (
                    <tr
                      key={index}
                      className={`border-b border-[#00D9FF]/10 ${
                        feature.winner === 'on1on' ? 'bg-[#00FF88]/5' : ''
                      }`}
                    >
                      <td className="p-4 font-semibold text-white">{feature.category}</td>
                      <td className="p-4 text-center bg-[#00FF88]/5">
                        <div className="flex items-center justify-center gap-2">
                          {feature.winner === 'on1on' && (
                            <Check className="text-[#00FF88] flex-shrink-0" size={20} />
                          )}
                          <span className="text-[#00FF88] font-semibold text-sm">
                            {feature.on1on}
                          </span>
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {feature.winner === 'on1on' && (
                            <X className="text-[#FF006E] flex-shrink-0" size={20} />
                          )}
                          <span className="text-gray-400 text-sm">{feature.roamingHunger}</span>
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {feature.winner === 'on1on' && (
                            <X className="text-[#FF006E] flex-shrink-0" size={20} />
                          )}
                          <span className="text-gray-400 text-sm">{feature.diy}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#FF006E]/30 rounded-xl p-6">
            <div className="text-[#FF006E] font-black text-3xl mb-2">15%</div>
            <div className="text-white font-semibold mb-2">Commission Fees</div>
            <div className="text-gray-400 text-sm">
              Roaming Hunger takes 15% of every booking. On a $100K year, that's $15,000 gone.
            </div>
          </div>

          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/30 rounded-xl p-6">
            <div className="text-[#00FF88] font-black text-3xl mb-2">$147</div>
            <div className="text-white font-semibold mb-2">Fixed Monthly Fee</div>
            <div className="text-gray-400 text-sm">
              Predictable pricing. Keep 100% of your bookings. Unlimited AI analysis.
            </div>
          </div>

          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00D9FF]/30 rounded-xl p-6">
            <div className="text-[#00D9FF] font-black text-3xl mb-2">10min</div>
            <div className="text-white font-semibold mb-2">Weekly Time Investment</div>
            <div className="text-gray-400 text-sm">
              AI does the heavy lifting. You just review prioritized recommendations.
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#00FF88]/10 to-[#00D9FF]/10 border-2 border-[#00FF88] rounded-2xl p-8 text-center">
          <h2 className="text-3xl font-black text-white mb-4">
            Ready to Keep More of Your Money?
          </h2>
          <p className="text-gray-300 mb-6 text-lg">
            Join 40+ Vegas food trucks who stopped paying commission fees and started optimizing revenue.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={() => navigate('/signup')}
              className="bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold text-xl px-10 py-4 rounded-xl hover:shadow-[0_0_30px_rgba(0,255,136,0.5)] transition-all transform hover:scale-105 flex items-center gap-2"
            >
              Start Free Trial <ArrowRight size={24} />
            </button>
            <button
              onClick={() => {
                navigate('/');
                setTimeout(() => {
                  document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              }}
              className="bg-[#1a1a2e] border-2 border-[#00FF88] text-[#00FF88] font-bold text-xl px-10 py-4 rounded-xl hover:bg-[#00FF88]/10 transition-all"
            >
              Book Demo First
            </button>
          </div>
          <p className="text-gray-400 text-sm mt-4">No credit card required • Cancel anytime</p>
        </div>
      </div>
      <LiveChat />
    </div>
  );
}
