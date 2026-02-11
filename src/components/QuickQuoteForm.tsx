import { useState } from 'react';
import { Sparkles, Zap, Crown, Send, ArrowRight } from 'lucide-react';

export default function QuickQuoteForm() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    revenue: '',
    events: '',
    growth: '',
    name: '',
    email: '',
    phone: '',
  });
  const [showResult, setShowResult] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      setShowResult(true);
    }
  };

  const getRecommendedTier = () => {
    const revenue = parseInt(formData.revenue);
    const events = parseInt(formData.events);

    if (revenue <= 10000 || events <= 5) {
      return {
        tier: 'Starter',
        price: 47,
        icon: <Sparkles size={32} />,
        color: 'from-[#00D9FF] to-[#00FF88]',
        roi: '8-27x',
        monthlyGain: Math.max(0, revenue * 0.15 - 47),
      };
    } else if (revenue <= 25000 || events <= 12) {
      return {
        tier: 'Pro',
        price: 147,
        icon: <Zap size={32} />,
        color: 'from-[#FFD700] to-[#FF8C00]',
        roi: '24-50x',
        monthlyGain: Math.max(0, revenue * 0.22 - 147),
      };
    } else {
      return {
        tier: 'Enterprise',
        price: 397,
        icon: <Crown size={32} />,
        color: 'from-[#FF006E] to-[#8B5CF6]',
        roi: '30-100x',
        monthlyGain: Math.max(0, revenue * 0.12 - 397),
      };
    }
  };

  const handleSubmit = async () => {
    setSubmitted(true);
    console.log('Quote request submitted:', formData);
  };

  const recommendation = showResult ? getRecommendedTier() : null;

  return (
    <section className="relative bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-20 px-4">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(0, 217, 255, 0.3) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      <div className="relative max-w-2xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl sm:text-5xl font-black text-white mb-4">
            Get Your <span className="text-[#00FF88]">Custom Quote</span>
          </h2>
          <p className="text-xl text-gray-300">
            3 quick questions and we will show you exactly what to expect
          </p>
        </div>

        {!showResult ? (
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-2 border-[#00D9FF] rounded-2xl p-8 shadow-[0_0_40px_rgba(0,217,255,0.2)]">
            <div className="mb-8">
              <div className="flex justify-between items-center mb-4">
                <span className="text-gray-400 text-sm">Step {step} of 3</span>
                <span className="text-[#00FF88] text-sm font-semibold">{Math.round((step / 3) * 100)}% Complete</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-[#00D9FF] to-[#00FF88] h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(step / 3) * 100}%` }}
                ></div>
              </div>
            </div>

            {step === 1 && (
              <div>
                <h3 className="text-2xl font-black text-white mb-6">What is your current monthly revenue?</h3>
                <div className="space-y-3">
                  {[
                    { label: 'Under $8,000', value: '6000' },
                    { label: '$8,000 - $15,000', value: '12000' },
                    { label: '$15,000 - $30,000', value: '22000' },
                    { label: 'Over $30,000', value: '40000' },
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        handleInputChange('revenue', option.value);
                        setTimeout(handleNext, 300);
                      }}
                      className={`w-full border rounded-xl p-4 text-left transition-all duration-300 ${
                        formData.revenue === option.value
                          ? 'border-[#00FF88] bg-[#00FF88]/10 text-white'
                          : 'border-[#00D9FF]/30 hover:border-[#00FF88] hover:bg-[#00FF88]/5 text-white'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold">{option.label}</span>
                        <ArrowRight size={20} />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h3 className="text-2xl font-black text-white mb-6">How many events do you do per month?</h3>
                <div className="space-y-3">
                  {[
                    { label: '1-5 events', value: '3' },
                    { label: '6-10 events', value: '8' },
                    { label: '11-15 events', value: '13' },
                    { label: '16+ events', value: '20' },
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        handleInputChange('events', option.value);
                        setTimeout(handleNext, 300);
                      }}
                      className={`w-full border rounded-xl p-4 text-left transition-all duration-300 ${
                        formData.events === option.value
                          ? 'border-[#00FF88] bg-[#00FF88]/10 text-white'
                          : 'border-[#00D9FF]/30 hover:border-[#00FF88] hover:bg-[#00FF88]/5 text-white'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold">{option.label}</span>
                        <ArrowRight size={20} />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h3 className="text-2xl font-black text-white mb-6">What is your main goal?</h3>
                <div className="space-y-3">
                  {[
                    { label: 'Reduce time spent on admin work', value: 'efficiency' },
                    { label: 'Find more high-value events', value: 'opportunities' },
                    { label: 'Grow revenue 30%+', value: 'growth' },
                    { label: 'Scale to multiple trucks', value: 'scale' },
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        handleInputChange('growth', option.value);
                        setTimeout(handleNext, 300);
                      }}
                      className={`w-full border rounded-xl p-4 text-left transition-all duration-300 ${
                        formData.growth === option.value
                          ? 'border-[#00FF88] bg-[#00FF88]/10 text-white'
                          : 'border-[#00D9FF]/30 hover:border-[#00FF88] hover:bg-[#00FF88]/5 text-white'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold">{option.label}</span>
                        <ArrowRight size={20} />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : !submitted ? (
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-2 border-[#FFD700] rounded-2xl p-8 shadow-[0_0_60px_rgba(255,215,0,0.3)]">
            <div className="text-center mb-8">
              <div className="inline-block text-[#FFD700] mb-4">
                {recommendation?.icon}
              </div>
              <h3 className="text-3xl font-black text-white mb-2">
                Perfect Match: <span className="text-[#00FF88]">{recommendation?.tier}</span>
              </h3>
              <p className="text-2xl font-black bg-gradient-to-r from-[#00D9FF] to-[#00FF88] bg-clip-text text-transparent">
                ${recommendation?.price}/month
              </p>
            </div>

            <div className="bg-gradient-to-r from-[#00FF88]/20 to-[#00D9FF]/20 rounded-xl p-6 mb-6 border border-[#00FF88]/50">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <div className="text-gray-300 text-sm mb-1">Expected ROI</div>
                  <div className="text-[#00FF88] text-3xl font-black">{recommendation?.roi}</div>
                </div>
                <div>
                  <div className="text-gray-300 text-sm mb-1">Estimated Monthly Gain</div>
                  <div className="text-[#FFD700] text-3xl font-black">${Math.floor(recommendation?.monthlyGain || 0).toLocaleString()}</div>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <p className="text-gray-300 text-center mb-6">
                Get your detailed custom quote emailed to you in 2 minutes
              </p>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Your Name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full bg-[#0a0a0a]/50 border border-[#00D9FF]/30 rounded-xl p-4 text-white placeholder-gray-500 focus:border-[#00FF88] focus:outline-none"
                />
                <input
                  type="email"
                  placeholder="Email Address"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="w-full bg-[#0a0a0a]/50 border border-[#00D9FF]/30 rounded-xl p-4 text-white placeholder-gray-500 focus:border-[#00FF88] focus:outline-none"
                />
                <input
                  type="tel"
                  placeholder="Phone Number (Optional)"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className="w-full bg-[#0a0a0a]/50 border border-[#00D9FF]/30 rounded-xl p-4 text-white placeholder-gray-500 focus:border-[#00FF88] focus:outline-none"
                />
              </div>
            </div>

            {(!formData.name || !formData.email) && (
              <div className="mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                <p className="text-red-400 text-sm text-center font-semibold">
                  Please fill in your name and email to continue
                </p>
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={!formData.name || !formData.email}
              className="w-full bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold py-4 px-6 min-h-[48px] rounded-xl transition-all duration-300 hover:shadow-[0_0_30px_rgba(0,255,136,0.5)] hover:scale-105 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#00FF88] focus:ring-offset-2 focus:ring-offset-[#0a0a0a] active:scale-95"
              aria-label="Send custom quote"
              aria-disabled={!formData.name || !formData.email}
            >
              <Send size={20} />
              Send My Custom Quote
            </button>

            <p className="text-gray-400 text-xs text-center mt-4">
              No commitment required. We will email you a detailed breakdown in 2 minutes.
            </p>
          </div>
        ) : (
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-2 border-[#00FF88] rounded-2xl p-8 text-center">
            <div className="text-[#00FF88] text-6xl mb-4">✓</div>
            <h3 className="text-3xl font-black text-white mb-4">Quote Sent!</h3>
            <p className="text-gray-300 text-lg mb-6">
              Check your email for your personalized {recommendation?.tier} plan breakdown.
            </p>
            <p className="text-gray-400 mb-8">
              Expected in your inbox within 2 minutes. Check spam if you don't see it.
            </p>
            <a
              href="#pricing"
              className="inline-block bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold py-4 px-8 rounded-xl transition-all duration-300 hover:shadow-[0_0_30px_rgba(0,255,136,0.5)]"
            >
              View All Plans
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
