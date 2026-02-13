import { useNavigate } from 'react-router-dom';
import { Check, X, TrendingUp } from 'lucide-react';

export default function CompetitorComparison() {
  const navigate = useNavigate();

  const handleCTA = () => {
    navigate('/signup');
  };

  const comparisons = [
    {
      feature: 'AI Revenue Audits & Leak Detection',
      on1on: 'Yes (4 separate AI tools for Vision and Analysis)',
      goodfynd: 'Partial (AI website/menu updates)',
      forwheel: 'No',
      toast: 'No',
      square: 'No',
      bestFoodTrucks: 'No',
      streetFoodFinder: 'No'
    },
    {
      feature: 'Location Optimization',
      on1on: 'Yes (Heat maps, data-driven spots)',
      goodfynd: 'Partial (Events finder)',
      forwheel: 'Yes (Sharing & partner network)',
      toast: 'Partial (Mobile tracking)',
      square: 'Partial (Basic analytics)',
      bestFoodTrucks: 'Yes (Booking & maps)',
      streetFoodFinder: 'Yes (Bookings & notifications)'
    },
    {
      feature: 'Dynamic Pricing Intelligence',
      on1on: 'Yes (AI suggestions, A/B testing)',
      goodfynd: 'Partial (Real-time menu pricing)',
      forwheel: 'No',
      toast: 'Partial (Menu management)',
      square: 'Partial (Analytics)',
      bestFoodTrucks: 'No',
      streetFoodFinder: 'No'
    },
    {
      feature: 'Event Opportunity Identification',
      on1on: 'Yes (Alerts for high-revenue events)',
      goodfynd: 'Yes (AI-curated recommendations)',
      forwheel: 'Partial (Location sharing)',
      toast: 'Partial (Integrations)',
      square: 'No',
      bestFoodTrucks: 'Yes (Catering/bookings)',
      streetFoodFinder: 'Yes (Location management)'
    },
    {
      feature: 'Permit/Compliance Prediction',
      on1on: 'Yes (Violation scanner, predictions)',
      goodfynd: 'No',
      forwheel: 'Partial (Supplies/services)',
      toast: 'No',
      square: 'No',
      bestFoodTrucks: 'No',
      streetFoodFinder: 'No'
    },
    {
      feature: 'Photo/Menu Analysis',
      on1on: 'Yes AI (Vision for optimization)',
      goodfynd: 'Partial (Menu management)',
      forwheel: 'No',
      toast: 'No',
      square: 'No',
      bestFoodTrucks: 'No',
      streetFoodFinder: 'No'
    },
    {
      feature: 'Autopilot/Automation Mode',
      on1on: 'Yes (Automated tasks, quick wins)',
      goodfynd: 'No',
      forwheel: 'No',
      toast: 'Partial (Order automation)',
      square: 'No',
      bestFoodTrucks: 'Partial (Bookings)',
      streetFoodFinder: 'Partial (Cancellations)'
    },
    {
      feature: 'Security & Compliance',
      on1on: 'Yes (RLS, encryption, GDPR, Sentry)',
      goodfynd: 'Partial (Basic)',
      forwheel: 'Partial',
      toast: 'Yes (Enterprise-grade)',
      square: 'Yes (PCI compliant)',
      bestFoodTrucks: 'Partial',
      streetFoodFinder: 'Partial'
    },
    {
      feature: 'Subscription Tiers',
      on1on: 'Yes (Starter $47/mo to Autopilot $697/mo)',
      goodfynd: 'Yes (Starts at $20/mo for basics)',
      forwheel: 'Partial (Partner deals)',
      toast: 'Yes (Custom for food trucks)',
      square: 'Free + transaction fees',
      bestFoodTrucks: 'Free for basics, fees on orders',
      streetFoodFinder: 'Free with premiums'
    },
    {
      feature: 'Multi-City Scalability',
      on1on: 'Yes (Built-in support)',
      goodfynd: 'Yes',
      forwheel: 'Yes',
      toast: 'Yes',
      square: 'Yes',
      bestFoodTrucks: 'Yes',
      streetFoodFinder: 'Yes'
    },
    {
      feature: 'Vegas-Specific Focus',
      on1on: 'Yes (Beta exclusive)',
      goodfynd: 'No',
      forwheel: 'No',
      toast: 'Partial (Mobile for events)',
      square: 'Partial',
      bestFoodTrucks: 'No',
      streetFoodFinder: 'No',
      highlighted: true
    },
    {
      feature: 'Overall AI Depth',
      on1on: 'High (Multi-model: AI Platforms)',
      goodfynd: 'Medium (Events/marketing)',
      forwheel: 'Low',
      toast: 'Low',
      square: 'Low',
      bestFoodTrucks: 'Low',
      streetFoodFinder: 'Low'
    },
    {
      feature: 'Pricing (Entry-Level)',
      on1on: '$47/mo',
      goodfynd: '$20/mo',
      forwheel: 'Free (with upsells)',
      toast: '$69/mo+',
      square: 'Free',
      bestFoodTrucks: 'Free',
      streetFoodFinder: 'Free',
      highlighted: true
    }
  ];

  return (
    <section className="relative py-20 bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] overflow-hidden">
      {/* Animated background gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#00D9FF]/5 via-transparent to-transparent"></div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-[#00FF88]/5 via-transparent to-transparent"></div>

      {/* Dot pattern background */}
      <div className="absolute inset-0 opacity-10" aria-hidden="true">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(0, 255, 136, 0.3) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-[#00FF88]/10 border border-[#00FF88]/30 rounded-full px-4 py-2 mb-6">
            <TrendingUp className="text-[#00FF88]" size={20} />
            <span className="text-[#00FF88] font-bold text-sm">The Smart Choice</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
            Why Food Trucks Choose ON1ON
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00D9FF] to-[#00FF88]">
              Over Everything Else
            </span>
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            We're not the cheapest. We're the <span className="text-[#00FF88] font-bold">most profitable</span>.
          </p>
        </div>

        {/* Comparison Table */}
        <div className="max-w-[95%] mx-auto mb-16">
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-2 border-[#00D9FF]/20 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(0,217,255,0.15)]">
            {/* Desktop Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-[#00D9FF]/20">
                    <th className="px-4 py-4 text-left text-gray-400 font-bold text-xs uppercase tracking-wider bg-black/30 sticky left-0 z-10">
                      Feature Category
                    </th>
                    <th className="px-4 py-4 text-center text-white font-black text-xs uppercase tracking-wider bg-gradient-to-r from-[#00D9FF] to-[#00FF88]">
                      ON1ON.Live
                    </th>
                    <th className="px-4 py-4 text-center text-gray-400 font-bold text-xs uppercase tracking-wider bg-black/30">
                      Goodfynd
                    </th>
                    <th className="px-4 py-4 text-center text-gray-400 font-bold text-xs uppercase tracking-wider bg-black/30">
                      Forwheel
                    </th>
                    <th className="px-4 py-4 text-center text-gray-400 font-bold text-xs uppercase tracking-wider bg-black/30">
                      Toast
                    </th>
                    <th className="px-4 py-4 text-center text-gray-400 font-bold text-xs uppercase tracking-wider bg-black/30">
                      Square
                    </th>
                    <th className="px-4 py-4 text-center text-gray-400 font-bold text-xs uppercase tracking-wider bg-black/30">
                      Best Food Trucks
                    </th>
                    <th className="px-4 py-4 text-center text-gray-400 font-bold text-xs uppercase tracking-wider bg-black/30">
                      StreetFoodFinder
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {comparisons.map((row, idx) => (
                    <tr
                      key={idx}
                      className={`border-b border-[#00D9FF]/10 hover:bg-[#00D9FF]/5 transition-colors ${
                        row.highlighted ? 'bg-gradient-to-r from-[#00FF88]/10 to-[#00D9FF]/10' : ''
                      }`}
                    >
                      <td className="px-4 py-4 text-white font-semibold text-xs sticky left-0 bg-black/80 z-10">
                        {row.feature}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span className={`font-bold text-xs ${row.highlighted ? 'text-[#00FF88]' : 'text-[#00D9FF]'}`}>
                          {row.on1on}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-center text-gray-400 text-xs">
                        {row.goodfynd}
                      </td>
                      <td className="px-4 py-4 text-center text-gray-400 text-xs">
                        {row.forwheel}
                      </td>
                      <td className="px-4 py-4 text-center text-gray-400 text-xs">
                        {row.toast}
                      </td>
                      <td className="px-4 py-4 text-center text-gray-400 text-xs">
                        {row.square}
                      </td>
                      <td className="px-4 py-4 text-center text-gray-400 text-xs">
                        {row.bestFoodTrucks}
                      </td>
                      <td className="px-4 py-4 text-center text-gray-400 text-xs">
                        {row.streetFoodFinder}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Tablet/Mobile Horizontal Scroll Table */}
            <div className="lg:hidden overflow-x-auto px-4 py-6">
              <table className="w-full text-xs min-w-[800px]">
                <thead>
                  <tr className="border-b-2 border-[#00D9FF]/20">
                    <th className="px-3 py-3 text-left text-gray-400 font-bold text-xs uppercase bg-black/30 sticky left-0 z-10">
                      Feature
                    </th>
                    <th className="px-3 py-3 text-center text-white font-black text-xs uppercase bg-gradient-to-r from-[#00D9FF] to-[#00FF88]">
                      ON1ON.Live
                    </th>
                    <th className="px-3 py-3 text-center text-gray-400 font-bold text-xs uppercase bg-black/30">
                      Goodfynd
                    </th>
                    <th className="px-3 py-3 text-center text-gray-400 font-bold text-xs uppercase bg-black/30">
                      Forwheel
                    </th>
                    <th className="px-3 py-3 text-center text-gray-400 font-bold text-xs uppercase bg-black/30">
                      Toast
                    </th>
                    <th className="px-3 py-3 text-center text-gray-400 font-bold text-xs uppercase bg-black/30">
                      Square
                    </th>
                    <th className="px-3 py-3 text-center text-gray-400 font-bold text-xs uppercase bg-black/30">
                      Best Food Trucks
                    </th>
                    <th className="px-3 py-3 text-center text-gray-400 font-bold text-xs uppercase bg-black/30">
                      StreetFoodFinder
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {comparisons.map((row, idx) => (
                    <tr
                      key={idx}
                      className={`border-b border-[#00D9FF]/10 ${
                        row.highlighted ? 'bg-gradient-to-r from-[#00FF88]/10 to-[#00D9FF]/10' : ''
                      }`}
                    >
                      <td className="px-3 py-3 text-white font-semibold text-xs sticky left-0 bg-black/80 z-10 max-w-[120px]">
                        {row.feature}
                      </td>
                      <td className="px-3 py-3 text-center">
                        <span className={`font-bold text-xs ${row.highlighted ? 'text-[#00FF88]' : 'text-[#00D9FF]'}`}>
                          {row.on1on}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-center text-gray-400 text-xs">
                        {row.goodfynd}
                      </td>
                      <td className="px-3 py-3 text-center text-gray-400 text-xs">
                        {row.forwheel}
                      </td>
                      <td className="px-3 py-3 text-center text-gray-400 text-xs">
                        {row.toast}
                      </td>
                      <td className="px-3 py-3 text-center text-gray-400 text-xs">
                        {row.square}
                      </td>
                      <td className="px-3 py-3 text-center text-gray-400 text-xs">
                        {row.bestFoodTrucks}
                      </td>
                      <td className="px-3 py-3 text-center text-gray-400 text-xs">
                        {row.streetFoodFinder}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-center text-gray-400 text-xs mt-4">Scroll horizontally to see all competitors →</p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <div className="inline-block bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-2 border-[#00FF88]/30 rounded-2xl p-8 shadow-[0_0_40px_rgba(0,255,136,0.2)]">
            <p className="text-2xl md:text-3xl font-bold text-white mb-6">
              See how much you could be making with{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00D9FF] to-[#00FF88]">
                ON1ON
              </span>
            </p>
            <button
              onClick={handleCTA}
              className="group relative bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white text-lg font-black px-10 py-5 rounded-xl hover:shadow-[0_0_40px_rgba(255,107,0,0.6)] transition-all duration-300 hover:scale-105"
            >
              <span className="relative z-10">Calculate My Profit Potential</span>
              <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-300"></div>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
