import { Shield, CheckCircle, Award, Target } from 'lucide-react';

export default function GuaranteeSection() {
  const values = [
    {
      icon: Target,
      title: 'Vegas Market Experts',
      description: 'Built specifically for Vegas food trucks with deep local market intelligence and regulatory knowledge'
    },
    {
      icon: Award,
      title: 'Beta Testing Phase',
      description: 'Join the first 25 Vegas operators building ON1ON from the ground up'
    },
    {
      icon: Shield,
      title: 'Enterprise-Grade Security',
      description: 'Bank-level encryption, SOC 2 compliance, and rigorous data protection for your business'
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-b from-black via-[#00FF88]/5 to-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-[#00FF88] to-[#00D9FF] rounded-full mb-6">
            <Award className="w-10 h-10 text-black" />
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Why Vegas Operators Choose ON1ON
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            The most advanced AI-powered revenue optimization platform built exclusively for the Las Vegas food truck market.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {values.map((value, index) => (
            <div
              key={index}
              className="bg-gradient-to-br from-[#1a1a2e] to-black border border-[#00FF88]/30 rounded-2xl p-8 text-center hover:border-[#00FF88]/50 transition-all duration-300 hover:shadow-xl hover:shadow-[#00FF88]/20"
            >
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#00FF88]/20 to-[#00D9FF]/20 rounded-full mb-6">
                <value.icon className="w-8 h-8 text-[#00FF88]" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">{value.title}</h3>
              <p className="text-gray-400">{value.description}</p>
            </div>
          ))}
        </div>

        <div className="bg-gradient-to-r from-[#00FF88]/10 to-[#00D9FF]/10 border-2 border-[#00FF88]/30 rounded-2xl p-12 text-center max-w-4xl mx-auto">
          <h3 className="text-3xl font-bold text-white mb-6">
            What You Get With ON1ON:
          </h3>
          <div className="space-y-4 text-left max-w-2xl mx-auto">
            <div className="flex items-start space-x-4">
              <CheckCircle className="w-6 h-6 text-[#00FF88] flex-shrink-0 mt-1" />
              <div>
                <p className="text-white font-semibold mb-1">AI-Powered Revenue Analysis</p>
                <p className="text-gray-400">Advanced algorithms analyze your operations to identify hidden revenue opportunities</p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <CheckCircle className="w-6 h-6 text-[#00FF88] flex-shrink-0 mt-1" />
              <div>
                <p className="text-white font-semibold mb-1">Vegas-Specific Market Intelligence</p>
                <p className="text-gray-400">Real-time insights on events, weather, competition, and optimal parking zones</p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <CheckCircle className="w-6 h-6 text-[#00FF88] flex-shrink-0 mt-1" />
              <div>
                <p className="text-white font-semibold mb-1">Health Permit Predictions</p>
                <p className="text-gray-400">AI-powered predictions to help you avoid violations and stay compliant</p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <CheckCircle className="w-6 h-6 text-[#00FF88] flex-shrink-0 mt-1" />
              <div>
                <p className="text-white font-semibold mb-1">Transparent Pricing, Real Results</p>
                <p className="text-gray-400">Choose the tier that fits your needs with clear, upfront pricing and no hidden fees</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#00FF88]/20 via-[#00D9FF]/20 to-[#FF006E]/20 border-4 border-[#00FF88] rounded-3xl p-10 text-center max-w-4xl mx-auto mt-12 shadow-2xl shadow-[#00FF88]/30">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-[#00FF88] to-[#00D9FF] rounded-full mb-6">
            <Shield className="w-10 h-10 text-black" />
          </div>
          <h3 className="text-3xl md:text-4xl font-black text-white mb-6">
            Our Iron-Clad Guarantee
          </h3>
          <div className="bg-black/40 backdrop-blur-sm border border-[#00FF88]/30 rounded-2xl p-8 mb-6">
            <p className="text-lg md:text-xl text-white leading-relaxed">
              Here's our promise: Try ON1ON.Live for 30 days. If we don't help you find at least $5,000 in lost revenue opportunities in your first 90 days, we'll give you the next 3 months free. And if you're not absolutely convinced this will make you money within the first 30 days, just cancel and get your money back. No questions, no hassle. Plus, refer 3 friends and we'll refund your first month entirely. <span className="font-black text-[#00FF88]">You literally cannot lose.</span>
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-4 mt-6">
            <div className="bg-black/30 border border-[#00FF88]/20 rounded-xl p-4">
              <p className="text-[#00FF88] font-bold text-lg mb-1">30-Day Trial</p>
              <p className="text-gray-300 text-sm">Risk-free money-back guarantee</p>
            </div>
            <div className="bg-black/30 border border-[#00D9FF]/20 rounded-xl p-4">
              <p className="text-[#00D9FF] font-bold text-lg mb-1">$5K+ Guarantee</p>
              <p className="text-gray-300 text-sm">Or get 3 months free</p>
            </div>
            <div className="bg-black/30 border border-[#FF006E]/20 rounded-xl p-4">
              <p className="text-[#FF006E] font-bold text-lg mb-1">Refer 3 Friends</p>
              <p className="text-gray-300 text-sm">First month fully refunded</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-[#00FF88]/10 to-[#00D9FF]/10 border-2 border-[#00FF88]/30 rounded-2xl p-8 text-center max-w-4xl mx-auto mt-12">
          <p className="text-2xl font-bold text-[#00FF88]">
            Join the Vegas Beta - First 25 Founding Members
          </p>
          <p className="text-gray-300 mt-2">
            Be part of building the perfect tool for Vegas food truck operators.
          </p>
        </div>
      </div>
    </section>
  );
}
