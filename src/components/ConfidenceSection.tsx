import { Shield, CheckCircle, TrendingUp, Award } from 'lucide-react';

export default function ConfidenceSection() {
  const confidencePoints = [
    {
      icon: TrendingUp,
      title: 'Beta Testing',
      description: 'Join the first 25 Vegas operators building ON1ON',
      stat: 'Vegas',
      statLabel: 'First Market'
    },
    {
      icon: Award,
      title: 'AI-Powered',
      description: 'Advanced AI technology trained on Vegas market data',
      stat: 'Beta',
      statLabel: 'Launch Phase'
    },
    {
      icon: Shield,
      title: 'Risk-Free Trial',
      description: 'Try ON1ON with confidence - no long-term contracts',
      stat: '30 Days',
      statLabel: 'Money-Back Option'
    }
  ];

  const valueProps = [
    'No long-term contracts - cancel anytime',
    'Month-to-month pricing with clear tiers',
    'Immediate access to AI-powered insights',
    'Live support and onboarding included',
    'Transparent pricing - no hidden fees',
    'See results in your first 30 days'
  ];

  return (
    <section className="relative bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-20 px-4">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(0, 255, 136, 0.3) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      <div className="relative max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-[#00FF88] to-[#00D9FF] rounded-full mb-6 shadow-[0_0_40px_rgba(0,255,136,0.4)]">
            <Shield className="w-10 h-10 text-black" />
          </div>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-4">
            Try ON1ON With <span className="text-[#00FF88]">Confidence</span>
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-4">
            Be one of the first 25 Vegas operators to beta test ON1ON and shape its future.
          </p>
          <p className="text-lg text-[#00D9FF] font-semibold">
            No contracts. No commitments. Just results.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {confidencePoints.map((point, index) => (
            <div
              key={index}
              className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-2 border-[#00FF88]/30 rounded-2xl p-8 hover:border-[#00FF88]/60 hover:shadow-[0_0_40px_rgba(0,255,136,0.2)] transition-all duration-300"
            >
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-[#00FF88]/20 to-[#00D9FF]/20 rounded-full flex items-center justify-center">
                  <point.icon className="text-[#00FF88]" size={32} />
                </div>
              </div>
              <h3 className="text-2xl font-black text-white mb-3 text-center">{point.title}</h3>
              <p className="text-gray-400 text-center mb-4">{point.description}</p>
              <div className="border-t border-[#00FF88]/20 pt-4">
                <div className="text-center">
                  <div className="text-3xl font-black text-[#00FF88] mb-1">{point.stat}</div>
                  <div className="text-gray-500 text-xs">{point.statLabel}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-2 border-[#00D9FF]/30 rounded-2xl p-8 mb-8">
          <h3 className="text-2xl font-black text-white text-center mb-6">
            What Makes ON1ON Different
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            {valueProps.map((prop, index) => (
              <div key={index} className="flex items-start gap-3 bg-[#0a0a0a]/50 rounded-lg p-4">
                <CheckCircle className="text-[#00FF88] flex-shrink-0 mt-0.5" size={20} />
                <span className="text-gray-300">{prop}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center">
          <div className="bg-gradient-to-r from-[#00FF88]/10 to-[#00D9FF]/10 border-2 border-[#00FF88] rounded-2xl p-8 inline-block max-w-3xl">
            <h3 className="text-2xl font-black text-white mb-3">Ready to Stop Losing Revenue?</h3>
            <p className="text-gray-300 mb-6">
              Start with a <span className="text-[#00FF88] font-bold">free 15-minute demo</span> and see exactly where your money is going.
              No credit card required. No sales pressure. Just real insights.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => {
                  const demoSection = document.getElementById('demo');
                  if (demoSection) {
                    demoSection.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="bg-gradient-to-r from-[#FF006E] to-[#FF6B35] text-white font-bold text-lg px-10 py-4 rounded-xl hover:shadow-[0_0_30px_rgba(255,0,110,0.5)] transition-all duration-300 transform hover:scale-105"
              >
                Book Free Demo
              </button>
              <button
                onClick={() => {
                  const pricingSection = document.getElementById('pricing');
                  if (pricingSection) {
                    pricingSection.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="bg-gradient-to-r from-[#FFD700] to-[#FFA500] text-black font-bold text-lg px-10 py-4 rounded-xl hover:shadow-[0_0_30px_rgba(255,215,0,0.5)] transition-all duration-300 transform hover:scale-105"
              >
                View Pricing
              </button>
            </div>
            <p className="text-gray-400 text-sm mt-4">
              Join the Vegas Beta - Be one of the first 25 operators.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
