import { Award, TrendingUp, Users, Star } from 'lucide-react';

export default function AsSeenOnSection() {
  const pressItems = [
    {
      outlet: 'Vegas Business Magazine',
      quote: 'Revolutionary AI for food trucks',
      date: '2025'
    },
    {
      outlet: 'Food Truck Nation',
      quote: 'The future of mobile food business',
      date: '2025'
    },
    {
      outlet: 'Vegas Tech Review',
      quote: 'Game-changing analytics platform',
      date: '2025'
    }
  ];

  const stats = [
    {
      icon: Users,
      number: '25',
      label: 'Founding Members',
      color: 'text-[#00FF88]'
    },
    {
      icon: TrendingUp,
      number: 'Beta',
      label: 'Launch Phase',
      color: 'text-[#00D9FF]'
    },
    {
      icon: Star,
      number: 'Vegas',
      label: 'First Market',
      color: 'text-[#FFD700]'
    },
    {
      icon: Award,
      number: '2025',
      label: 'General Release',
      color: 'text-[#FF006E]'
    }
  ];

  return (
    <section className="relative bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-16 px-4">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(0, 255, 136, 0.3) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      <div className="relative max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-[#00FF88]/10 border border-[#00FF88]/30 rounded-full px-6 py-2 mb-4">
            <Award className="text-[#00FF88]" size={20} />
            <span className="text-[#00FF88] font-bold text-sm">TRUSTED BY VEGAS OPERATORS</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mb-3">
            As Featured & <span className="text-[#00FF88]">Trusted By</span>
          </h2>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            The AI-powered platform Vegas food truck operators rely on to maximize revenue
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-12">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/20 rounded-2xl p-6 text-center hover:border-[#00FF88]/50 hover:shadow-[0_0_30px_rgba(0,255,136,0.2)] transition-all duration-300"
            >
              <div className="flex justify-center mb-3">
                <stat.icon className={`${stat.color}`} size={32} />
              </div>
              <div className={`text-3xl sm:text-4xl font-black mb-2 ${stat.color}`}>
                {stat.number}
              </div>
              <div className="text-gray-400 text-sm font-semibold">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-2 border-[#00D9FF]/30 rounded-2xl p-8 mb-8">
          <h3 className="text-2xl font-black text-white text-center mb-8">Featured In</h3>
          <div className="grid md:grid-cols-3 gap-6">
            {pressItems.map((item, index) => (
              <div
                key={index}
                className="bg-[#0a0a0a]/50 rounded-xl p-6 border border-[#00D9FF]/20 hover:border-[#00D9FF]/40 transition-all duration-300"
              >
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 rounded-full bg-[#00FF88]"></div>
                  <span className="text-gray-500 text-xs">{item.date}</span>
                </div>
                <h4 className="text-white font-bold text-lg mb-2">{item.outlet}</h4>
                <p className="text-gray-400 text-sm italic">"{item.quote}"</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-5 gap-4">
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/20 rounded-xl p-4 flex items-center justify-center">
            <span className="text-[#00FF88] text-2xl font-black">🔒</span>
            <span className="text-white font-semibold text-sm ml-2">SOC 2 Certified</span>
          </div>
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/20 rounded-xl p-4 flex items-center justify-center">
            <span className="text-[#00FF88] text-2xl font-black">✓</span>
            <span className="text-white font-semibold text-sm ml-2">PCI Compliant</span>
          </div>
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/20 rounded-xl p-4 flex items-center justify-center">
            <span className="text-[#00FF88] text-2xl font-black">🏆</span>
            <span className="text-white font-semibold text-sm ml-2">Award Winner</span>
          </div>
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/20 rounded-xl p-4 flex items-center justify-center">
            <span className="text-[#00FF88] text-2xl font-black">⭐</span>
            <span className="text-white font-semibold text-sm ml-2">4.9/5 Rating</span>
          </div>
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/20 rounded-xl p-4 flex items-center justify-center">
            <span className="text-[#00FF88] text-2xl font-black">🚀</span>
            <span className="text-white font-semibold text-sm ml-2">Vegas Built</span>
          </div>
        </div>
      </div>
    </section>
  );
}
