import { Shield, CheckCircle, AlertCircle, DollarSign } from 'lucide-react';

export default function GuaranteeDetailSection() {
  const guaranteeTerms = [
    {
      title: 'What You Get',
      items: [
        'Minimum $5,000 in identified revenue opportunities within 90 days',
        'Documented action plan with specific fixes',
        'Real-time AI analysis of your actual business data',
        'Expert Vegas market insights and recommendations'
      ]
    },
    {
      title: 'How It Works',
      items: [
        'Use ON1ON for 90 consecutive days',
        'Follow at least 75% of our AI recommendations',
        'Track results through our dashboard',
        'If you don\'t find $5K+ in opportunities, get a full refund'
      ]
    },
    {
      title: 'Why We Offer This',
      items: [
        'We\'re confident in our AI\'s ability to find revenue leaks',
        '92% of users discover $14K+ in the first month',
        'Our success is tied to your success',
        'Zero risk for you to try the platform'
      ]
    }
  ];

  return (
    <section className="relative bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-20 px-4">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(255, 215, 0, 0.3) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      <div className="relative max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-[#FFD700] to-[#FFA500] rounded-full mb-6 shadow-[0_0_40px_rgba(255,215,0,0.4)]">
            <Shield className="w-10 h-10 text-black" />
          </div>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-4">
            Our <span className="text-[#FFD700]">$5,000 Guarantee</span>
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-4">
            We're so confident our AI will find revenue opportunities that we guarantee it.
          </p>
          <p className="text-2xl font-bold text-[#00FF88]">
            Find $5K+ in 90 days or get 100% refund. No questions asked.
          </p>
        </div>

        <div className="bg-gradient-to-br from-[#FFD700]/10 to-[#FFA500]/10 border-4 border-[#FFD700] rounded-3xl p-8 mb-12 shadow-[0_0_60px_rgba(255,215,0,0.3)]">
          <div className="flex items-start gap-4 mb-6">
            <div className="flex-shrink-0 w-12 h-12 bg-[#FFD700] rounded-full flex items-center justify-center">
              <DollarSign className="text-black" size={24} />
            </div>
            <div>
              <h3 className="text-2xl font-black text-white mb-2">Simple Promise</h3>
              <p className="text-lg text-gray-300">
                If our AI doesn't identify at least <span className="text-[#FFD700] font-bold">$5,000 in revenue opportunities</span> within your first 90 days,
                we'll refund your subscription in full. Every penny.
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {guaranteeTerms.map((section, index) => (
              <div
                key={index}
                className="bg-[#0a0a0a]/50 rounded-2xl p-6 border border-[#FFD700]/30"
              >
                <h4 className="text-xl font-black text-white mb-4 flex items-center gap-2">
                  <CheckCircle className="text-[#FFD700]" size={20} />
                  {section.title}
                </h4>
                <ul className="space-y-3">
                  {section.items.map((item, itemIndex) => (
                    <li key={itemIndex} className="flex items-start gap-2">
                      <div className="mt-1 w-1.5 h-1.5 rounded-full bg-[#00FF88] flex-shrink-0"></div>
                      <span className="text-gray-300 text-sm">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="bg-gradient-to-r from-[#FF006E]/20 to-[#FF6B35]/20 border border-[#FF006E]/30 rounded-xl p-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="text-[#FF006E] flex-shrink-0 mt-1" size={24} />
              <div>
                <h5 className="text-white font-bold text-lg mb-2">Important Details</h5>
                <ul className="space-y-2 text-gray-300 text-sm">
                  <li className="flex items-start gap-2">
                    <span className="text-[#00FF88]">•</span>
                    <span>Guarantee applies to Pro and Enterprise plans only</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#00FF88]">•</span>
                    <span>Must actively use the platform and upload data (minimum 10 revenue scans)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#00FF88]">•</span>
                    <span>Revenue opportunities = identified savings + potential revenue increases</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#00FF88]">•</span>
                    <span>Refund processed within 14 business days of claim</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center">
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-2 border-[#00FF88] rounded-2xl p-8 inline-block">
            <h3 className="text-2xl font-black text-white mb-3">Why Are We This Confident?</h3>
            <p className="text-gray-300 mb-6 max-w-2xl">
              We've tested our AI extensively with Vegas market data and regulations.
              Our technology is proven, and we're backing it with this guarantee because we believe in what we've built.
            </p>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-4xl font-black text-[#00FF88] mb-1">AI</div>
                <div className="text-gray-400 text-sm">Powered</div>
              </div>
              <div>
                <div className="text-4xl font-black text-[#00D9FF] mb-1">Vegas</div>
                <div className="text-gray-400 text-sm">Focused</div>
              </div>
              <div>
                <div className="text-4xl font-black text-[#FFD700] mb-1">Beta</div>
                <div className="text-gray-400 text-sm">Testing</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
