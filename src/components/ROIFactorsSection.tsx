import { TrendingUp, Calendar, MapPin, Users, DollarSign, Clock } from 'lucide-react';

export default function ROIFactorsSection() {
  const factors = [
    {
      icon: <DollarSign size={32} />,
      title: 'Current Revenue',
      description: 'Higher revenue businesses see proportionally larger gains',
      impact: 'The more you make, the more opportunities AI finds',
      example: '$8K/mo truck finds $2K in opportunities, $20K/mo truck finds $6K+',
    },
    {
      icon: <Calendar size={32} />,
      title: 'Event Frequency',
      description: 'More events = more optimization opportunities',
      impact: 'Each event is a chance to maximize profit',
      example: '4 events/month = 2-3 optimizations, 12 events/month = 8-12 optimizations',
    },
    {
      icon: <MapPin size={32} />,
      title: 'Location Flexibility',
      description: 'More mobile trucks capture more opportunities',
      impact: 'AI finds high-value events across the valley',
      example: 'Fixed location: +15% revenue, Mobile: +35% revenue',
    },
    {
      icon: <Users size={32} />,
      title: 'Menu Complexity',
      description: 'Diverse menus adapt to more event types',
      impact: 'More menu options = more event matches',
      example: 'Simple menu: 3 event types, Complex menu: 8+ event types',
    },
    {
      icon: <Clock size={32} />,
      title: 'Time Investment',
      description: 'How much time you currently waste on manual work',
      impact: 'AI automation multiplies your productivity',
      example: '20 hrs/month = $1,500 saved, 40 hrs/month = $3,000 saved',
    },
    {
      icon: <TrendingUp size={32} />,
      title: 'Growth Mindset',
      description: 'Operators who act on insights see 3x better results',
      impact: 'AI finds opportunities, you capture them',
      example: 'Passive: +15% revenue, Active: +45% revenue',
    },
  ];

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
            What Influences <span className="text-[#00FF88]">Your Results</span>
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Our AI adapts to your unique business. Here's how different factors affect your ROI.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {factors.map((factor, index) => (
            <div
              key={index}
              className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00D9FF]/30 rounded-xl p-6 hover:border-[#00FF88]/50 hover:shadow-[0_0_30px_rgba(0,255,136,0.2)] transition-all duration-300"
            >
              <div className="text-[#00FF88] mb-4">{factor.icon}</div>
              <h3 className="text-xl font-black text-white mb-2">{factor.title}</h3>
              <p className="text-gray-300 text-sm mb-3">{factor.description}</p>
              <div className="bg-[#00FF88]/10 rounded-lg p-3 mb-3">
                <p className="text-[#00FF88] text-sm font-semibold">{factor.impact}</p>
              </div>
              <div className="text-gray-400 text-xs italic">
                Example: {factor.example}
              </div>
            </div>
          ))}
        </div>

        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-2 border-[#FFD700] rounded-2xl p-8 shadow-[0_0_40px_rgba(255,215,0,0.2)]">
          <div className="text-center">
            <h3 className="text-3xl font-black text-white mb-4">
              The Bottom Line
            </h3>
            <p className="text-xl text-gray-300 mb-6">
              No matter where you're starting from, our AI finds money you're leaving on the table
            </p>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-[#0a0a0a]/50 rounded-xl p-6">
                <div className="text-[#00FF88] text-3xl font-black mb-2">Minimum</div>
                <div className="text-gray-300 text-sm">Conservative Operator</div>
                <div className="text-white text-2xl font-bold mt-2">8x ROI</div>
              </div>
              <div className="bg-gradient-to-br from-[#FFD700]/20 to-[#FF8C00]/20 rounded-xl p-6 border-2 border-[#FFD700]">
                <div className="text-[#FFD700] text-3xl font-black mb-2">Average</div>
                <div className="text-gray-300 text-sm">Typical Active User</div>
                <div className="text-white text-2xl font-bold mt-2">24x ROI</div>
              </div>
              <div className="bg-[#0a0a0a]/50 rounded-xl p-6">
                <div className="text-[#00D9FF] text-3xl font-black mb-2">Maximum</div>
                <div className="text-gray-300 text-sm">Power User</div>
                <div className="text-white text-2xl font-bold mt-2">50x+ ROI</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
