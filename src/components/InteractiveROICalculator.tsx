import { useState } from 'react';
import { Calculator } from 'lucide-react';

export default function InteractiveROICalculator() {
  const [monthlyRevenue, setMonthlyRevenue] = useState(15000);
  const [eventsPerMonth, setEventsPerMonth] = useState(8);
  const [avgEventValue, setAvgEventValue] = useState(1800);
  const [hoursWasted, setHoursWasted] = useState(30);

  const timeValuePerHour = 75;
  const missedOpportunitiesRate = 0.15; // More realistic: capturing 15% of missed opportunities

  const calculations = {
    timeWasted: hoursWasted * timeValuePerHour,
    missedRevenue: eventsPerMonth * avgEventValue * missedOpportunitiesRate,
    newOpportunitiesFound: Math.floor(eventsPerMonth * 0.25), // More realistic: 25% increase in events
    additionalRevenue: Math.floor(eventsPerMonth * 0.25) * avgEventValue,
  };

  const tierResults = [
    {
      name: 'The Weekend Warrior',
      cost: 47,
      scans: 25,
      opportunitiesFound: Math.floor(calculations.newOpportunitiesFound * 0.5),
      expectedRecovery: Math.floor(calculations.additionalRevenue * 0.3),
      roiRange: '2.5-3.5x',
    },
    {
      name: 'The Busy Operator',
      cost: 147,
      scans: 150,
      opportunitiesFound: calculations.newOpportunitiesFound,
      expectedRecovery: Math.floor(calculations.additionalRevenue * 0.7),
      roiRange: '6-7x',
    },
    {
      name: 'The Power Player',
      cost: 397,
      scans: 999,
      opportunitiesFound: Math.floor(calculations.newOpportunitiesFound * 1.2),
      expectedRecovery: Math.floor(calculations.additionalRevenue * 0.9),
      roiRange: '7-8.5x',
    },
    {
      name: 'The Autopilot Empire',
      cost: 697,
      scans: 'Unlimited',
      opportunitiesFound: Math.floor(calculations.newOpportunitiesFound * 1.5),
      expectedRecovery: Math.floor(calculations.additionalRevenue * 1.1),
      roiRange: '8-10x',
    },
  ];

  return (
    <section className="relative bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-20 px-4">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(0, 217, 255, 0.3) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      <div className="relative max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl sm:text-5xl font-black text-white mb-4">
            Calculate <span className="text-[#00FF88]">Your ROI</span>
          </h2>
          <p className="text-gray-300 text-lg">
            See your potential return with real numbers from your business
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-2 border-[#00D9FF] rounded-2xl p-8">
            <div className="flex items-center gap-3 mb-6">
              <Calculator className="text-[#00D9FF]" size={32} />
              <h3 className="text-2xl font-black text-white">Your Current Business</h3>
            </div>

            <div className="space-y-6">
              <div>
                <label className="text-gray-300 text-sm mb-2 block">Monthly Revenue</label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="5000"
                    max="50000"
                    step="1000"
                    value={monthlyRevenue}
                    onChange={(e) => setMonthlyRevenue(Number(e.target.value))}
                    className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[#00D9FF]"
                  />
                  <div className="text-white font-bold text-xl min-w-[120px] text-right">
                    ${monthlyRevenue.toLocaleString()}
                  </div>
                </div>
              </div>

              <div>
                <label className="text-gray-300 text-sm mb-2 block">Events Per Month</label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="2"
                    max="30"
                    step="1"
                    value={eventsPerMonth}
                    onChange={(e) => setEventsPerMonth(Number(e.target.value))}
                    className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[#00D9FF]"
                  />
                  <div className="text-white font-bold text-xl min-w-[120px] text-right">
                    {eventsPerMonth} events
                  </div>
                </div>
              </div>

              <div>
                <label className="text-gray-300 text-sm mb-2 block">Average Event Value</label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="500"
                    max="5000"
                    step="100"
                    value={avgEventValue}
                    onChange={(e) => setAvgEventValue(Number(e.target.value))}
                    className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[#00D9FF]"
                  />
                  <div className="text-white font-bold text-xl min-w-[120px] text-right">
                    ${avgEventValue.toLocaleString()}
                  </div>
                </div>
              </div>

              <div>
                <label className="text-gray-300 text-sm mb-2 block">Hours Wasted on Manual Tasks</label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="5"
                    max="80"
                    step="5"
                    value={hoursWasted}
                    onChange={(e) => setHoursWasted(Number(e.target.value))}
                    className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[#00D9FF]"
                  />
                  <div className="text-white font-bold text-xl min-w-[120px] text-right">
                    {hoursWasted} hrs/mo
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-700">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Time value wasted:</span>
                  <span className="text-[#FF006E] font-bold text-lg">${calculations.timeWasted.toLocaleString()}/mo</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Missed opportunities:</span>
                  <span className="text-[#FF006E] font-bold text-lg">${calculations.missedRevenue.toLocaleString()}/mo</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-gradient-to-r from-[#00FF88]/10 to-[#00D9FF]/10 border border-[#00FF88]/30 rounded-xl p-6 mb-6">
              <h4 className="text-white text-xl font-bold mb-2">With ON1ON AI Working For You:</h4>
              <p className="text-gray-300 text-sm">See how each tier transforms your numbers</p>
            </div>

            {tierResults.map((tier) => (
              <div
                key={tier.name}
                className={`bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl p-6 ${
                  tier.name === 'The Autopilot Empire'
                    ? 'border-2 border-[#FFD700] shadow-[0_0_30px_rgba(255,215,0,0.3)]'
                    : 'border border-[#00D9FF]/30'
                }`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="text-white text-xl font-black">{tier.name}</h4>
                    <p className="text-gray-400 text-sm">{tier.scans} scans/month</p>
                  </div>
                  <div className="text-right">
                    <div className="text-gray-400 text-sm">Monthly cost</div>
                    <div className="text-white font-bold text-xl">${tier.cost}</div>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-300">New opportunities found:</span>
                    <span className="text-[#00FF88] font-bold">{tier.opportunitiesFound}/month</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-300">Expected recovery:</span>
                    <span className="text-[#00FF88] font-bold">${tier.expectedRecovery.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-300">Time saved value:</span>
                    <span className="text-[#00FF88] font-bold">${calculations.timeWasted.toLocaleString()}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-700">
                  <div className="flex justify-between items-center">
                    <span className="text-white font-bold">Monthly Net Gain:</span>
                    <span className="text-[#00FF88] text-2xl font-black">
                      ${(calculations.timeWasted + tier.expectedRecovery - tier.cost).toLocaleString()}
                    </span>
                  </div>
                  <div className="text-center mt-3">
                    <div className={`inline-block px-4 py-2 rounded-full text-sm font-black ${
                      tier.name === 'The Autopilot Empire' ? 'bg-gradient-to-r from-[#FFD700] to-[#FF8C00] text-black' : 'bg-[#00FF88]/20 text-[#00FF88]'
                    }`}>
                      {tier.roiRange} ROI
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-gray-300 text-sm">
            Results based on typical Vegas food truck operators. Your actual results may vary.
          </p>
        </div>
      </div>
    </section>
  );
}
