import { useNavigate } from 'react-router-dom';
import { Rocket, Users, CheckCircle, Clock, Target, Zap } from 'lucide-react';

export default function BetaInviteSection() {
  const navigate = useNavigate();

  const handleSignUp = () => {
    navigate('/signup');
  };

  const benefits = [
    {
      icon: Target,
      title: 'Be a Founding Member',
      description: 'Help shape the future of ON1ON with direct input on features'
    },
    {
      icon: Zap,
      title: 'Exclusive Beta Pricing',
      description: 'Lock in special rates that will never be available again'
    },
    {
      icon: Users,
      title: 'Direct Access',
      description: 'Work directly with our team to optimize your business'
    },
    {
      icon: Clock,
      title: 'Early Advantage',
      description: 'Get ahead of competitors with AI-powered insights first'
    }
  ];

  return (
    <section className="relative bg-gradient-to-b from-[#1a1a2e] via-[#0a0a0a] to-[#1a1a2e] py-20 px-4">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(0, 217, 255, 0.3) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      <div className="relative max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-[#FF006E]/10 border border-[#FF006E]/30 rounded-full px-6 py-2 mb-6">
            <Rocket className="text-[#FF006E]" size={20} />
            <span className="text-[#FF006E] font-bold text-sm">VEGAS BETA PROGRAM</span>
          </div>

          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-6">
            Join the <span className="text-[#00FF88]">Vegas Beta</span>
          </h2>

          <div className="bg-gradient-to-r from-[#FF006E]/20 to-[#00D9FF]/20 border-2 border-[#FF006E] rounded-2xl p-8 mb-8">
            <p className="text-2xl sm:text-3xl font-black text-white mb-4">
              Looking for Our First 25 Operators
            </p>
            <p className="text-lg text-gray-300">
              We're building something special for Vegas food truck operators.
              Be one of the first 25 to test ON1ON and help us create the perfect tool for your business.
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {benefits.map((benefit, index) => (
            <div
              key={index}
              className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00D9FF]/30 rounded-2xl p-6 hover:border-[#00FF88]/60 hover:shadow-[0_0_40px_rgba(0,217,255,0.2)] transition-all duration-300"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-[#00D9FF] to-[#00FF88] rounded-xl flex items-center justify-center flex-shrink-0">
                  <benefit.icon className="text-black" size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">{benefit.title}</h3>
                  <p className="text-gray-400 text-sm">{benefit.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-2 border-[#00FF88] rounded-2xl p-8">
          <h3 className="text-2xl font-black text-white mb-6 text-center">What Beta Testers Get</h3>

          <div className="grid md:grid-cols-2 gap-4 mb-8">
            {[
              'Full platform access',
              'Priority support from our team',
              'Exclusive beta pricing (locked forever)',
              'Direct input on new features',
              'One-on-one onboarding',
              'Early access to AI updates',
              'Beta tester badge & recognition',
              'Flexible cancellation (no commitment)'
            ].map((feature, index) => (
              <div key={index} className="flex items-center gap-3">
                <CheckCircle className="text-[#00FF88] flex-shrink-0" size={20} />
                <span className="text-gray-300">{feature}</span>
              </div>
            ))}
          </div>

          <div className="bg-gradient-to-r from-[#00FF88]/20 to-[#00D9FF]/20 border border-[#00FF88]/30 rounded-xl p-6 mb-8">
            <p className="text-white text-center text-lg">
              <span className="font-bold text-[#00FF88]">Limited to 25 spots</span> •
              No long-term contracts •
              <span className="font-bold text-[#00D9FF]"> Cancel anytime</span>
            </p>
          </div>

          <div className="text-center">
            <button
              onClick={handleSignUp}
              className="group relative bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-black text-xl px-12 py-5 rounded-xl hover:shadow-[0_0_40px_rgba(0,255,136,0.6)] transition-all duration-300 hover:scale-105"
            >
              <span className="relative z-10">Apply for Beta Access</span>
              <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 rounded-xl transition-opacity duration-300"></div>
            </button>

            <p className="text-gray-400 text-sm mt-4">
              Join Vegas food truck operators building the future of mobile food business
            </p>
          </div>
        </div>

        <div className="mt-12 text-center">
          <div className="inline-block bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00D9FF]/20 rounded-2xl px-8 py-6">
            <p className="text-gray-300 text-lg mb-2">
              <span className="font-bold text-white">Why Vegas first?</span>
            </p>
            <p className="text-gray-400">
              Vegas has unique food truck regulations, permit requirements, and market dynamics.
              We're building ON1ON specifically for Vegas operators, and we need your expertise to get it right.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
