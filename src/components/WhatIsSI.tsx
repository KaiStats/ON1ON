import { BarChart3, Brain, DollarSign, ArrowRight, Sparkles, TrendingUp } from 'lucide-react';

interface StepProps {
  number: string;
  emoji: string;
  title: string;
  description: string;
  items: string[];
  showArrow?: boolean;
}

function ProcessStep({ number, emoji, title, description, items, showArrow = true }: StepProps) {
  return (
    <div className="relative flex flex-col items-center">
      <div className="w-full">
        {/* Step Number & Icon */}
        <div className="flex items-center justify-center mb-6">
          <div className="relative">
            <div className="absolute inset-0 bg-[#00D9FF] rounded-full blur-xl opacity-50 animate-pulse"></div>
            <div className="relative w-24 h-24 bg-gradient-to-br from-[#00D9FF] to-[#00FF88] rounded-full flex items-center justify-center text-5xl shadow-[0_0_30px_rgba(0,217,255,0.6)]">
              {emoji}
            </div>
          </div>
        </div>

        {/* Content Card */}
        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-6 border border-[#00D9FF]/30 hover:border-[#00D9FF]/60 transition-all duration-300 min-h-[320px]">
          <div className="text-sm font-bold text-[#00FF88] mb-2">STEP {number}</div>
          <h3 className="text-2xl font-bold text-white mb-3">{title}</h3>
          <p className="text-gray-300 mb-4 leading-relaxed">{description}</p>

          <div className="space-y-2">
            {items.map((item, index) => (
              <div key={index} className="flex items-start gap-2">
                <div className="mt-1 w-1.5 h-1.5 rounded-full bg-[#00D9FF]"></div>
                <span className="text-gray-400 text-sm">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Arrow */}
      {showArrow && (
        <div className="hidden lg:block absolute -right-12 top-1/2 -translate-y-1/2">
          <ArrowRight className="text-[#00D9FF] animate-pulse" size={40} />
        </div>
      )}
    </div>
  );
}

interface WhatIsSIProps {
  onStartAudit?: () => void;
}

export default function WhatIsSI({ onStartAudit }: WhatIsSIProps) {
  const steps = [
    {
      number: '1',
      emoji: '📊',
      title: 'AI Scans Everything',
      description: 'Our AI-Powered Business Advisor monitors:',
      items: [
        'City permits',
        'Event calendars',
        'Health department updates',
        'Traffic patterns',
        'Competitor locations',
        'Social media trends',
        'Weather',
        'Conventions',
        'Sports schedules'
      ]
    },
    {
      number: '2',
      emoji: '🧠',
      title: 'AI Predicts Opportunities',
      description: 'Then it calculates:',
      items: [
        'Where to be',
        'When to be there',
        'What permits you need',
        'How to price',
        'Which events to hit',
        'Violations before they happen'
      ]
    },
    {
      number: '3',
      emoji: '💰',
      title: 'You Make More Money',
      description: 'You get:',
      items: [
        'Alerts 48hrs before opportunities',
        'Permit applications pre-filled',
        'Compliance warnings',
        'Revenue optimization tips'
      ]
    }
  ];

  const handleStartAudit = () => {
    if (onStartAudit) {
      onStartAudit();
    } else {
      const signUpButton = document.querySelector('[data-cta="signup"]') as HTMLElement;
      if (signUpButton) {
        signUpButton.click();
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        const topSignUp = document.querySelector('button[class*="bg-[#FF6B35]"]') as HTMLElement;
        if (topSignUp) {
          setTimeout(() => topSignUp.click(), 300);
        }
      }
    }
  };

  return (
    <section className="relative bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-20 px-4 overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 20% 50%, rgba(0, 217, 255, 0.3) 0%, transparent 50%),
                           radial-gradient(circle at 80% 50%, rgba(0, 255, 136, 0.3) 0%, transparent 50%)`,
        }}></div>
      </div>

      {/* Floating data particles */}
      <div className="absolute top-20 left-10 w-2 h-2 bg-[#00D9FF] rounded-full animate-ping"></div>
      <div className="absolute top-40 right-20 w-2 h-2 bg-[#00FF88] rounded-full animate-ping" style={{ animationDelay: '0.5s' }}></div>
      <div className="absolute bottom-40 left-20 w-2 h-2 bg-[#00D9FF] rounded-full animate-ping" style={{ animationDelay: '1s' }}></div>

      <div className="relative max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-[#00D9FF]/20 to-[#00FF88]/20 border border-[#00D9FF]/50 rounded-full px-6 py-2 mb-6">
            <Brain className="text-[#00D9FF]" size={18} />
            <span className="text-[#00D9FF] font-semibold text-sm sm:text-base">
              How It Works
            </span>
          </div>

          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-4">
            What Is Our <span className="bg-gradient-to-r from-[#00D9FF] to-[#00FF88] bg-clip-text text-transparent">AI-Powered Business Advisor</span>?
          </h2>

          <p className="text-3xl sm:text-4xl font-bold text-gray-300 mb-6">
            Not Magic. <span className="text-[#00FF88]">Math.</span> <span className="text-gray-400">(Vegas-Smart Math.)</span>
          </p>
        </div>

        {/* 3-Step Process */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-16 mb-16">
          {steps.map((step, index) => (
            <ProcessStep
              key={step.number}
              {...step}
              showArrow={index < steps.length - 1}
            />
          ))}
        </div>

        {/* Data Flow Visualization */}
        <div className="flex items-center justify-center gap-4 mb-16 flex-wrap">
          <div className="flex items-center gap-3 bg-gradient-to-r from-[#1a1a2e] to-[#0f0f1e] border border-[#00D9FF]/30 rounded-full px-6 py-3">
            <BarChart3 className="text-[#00D9FF]" size={24} />
            <span className="text-white font-semibold">Data</span>
          </div>
          <ArrowRight className="text-[#00FF88]" size={24} />
          <div className="flex items-center gap-3 bg-gradient-to-r from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/30 rounded-full px-6 py-3">
            <Brain className="text-[#00FF88]" size={24} />
            <span className="text-white font-semibold">AI Analysis</span>
          </div>
          <ArrowRight className="text-[#00D9FF]" size={24} />
          <div className="flex items-center gap-3 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] rounded-full px-6 py-3 shadow-[0_0_30px_rgba(0,255,136,0.4)]">
            <DollarSign className="text-black" size={24} />
            <span className="text-black font-bold">Your Money</span>
          </div>
        </div>

        {/* Real Example Box */}
        <div className="max-w-4xl mx-auto mb-12">
          <div className="relative bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-8 sm:p-12 border-2 border-[#00FF88] shadow-[0_0_50px_rgba(0,255,136,0.3)]">
            {/* Badge */}
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] rounded-full px-6 py-2 flex items-center gap-2 shadow-lg">
              <Sparkles className="text-black" size={18} />
              <span className="text-black font-bold text-sm">REAL EXAMPLE</span>
            </div>

            <div className="mt-4">
              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-6 text-center">
                How Dragon Grille Made <span className="text-[#00FF88]">$2,400</span> in One Day
              </h3>

              <div className="bg-[#0a0a0a]/50 rounded-xl p-6 border-l-4 border-[#00D9FF] mb-6">
                <p className="text-gray-300 text-lg leading-relaxed">
                  <span className="text-[#00D9FF] font-bold">AI Alert:</span> "Convention at Mandalay Bay tomorrow, 5K attendees, permit available, 73% approval odds for your cuisine type. Vegas Strip foot traffic peaks at 11am-2pm."
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-[#0a0a0a]/30 rounded-lg p-4 border border-[#00D9FF]/20 text-center">
                  <div className="text-[#00FF88] font-bold text-sm mb-1">ACTION</div>
                  <div className="text-white">Applied</div>
                </div>
                <div className="bg-[#0a0a0a]/30 rounded-lg p-4 border border-[#00D9FF]/20 text-center">
                  <div className="text-[#00FF88] font-bold text-sm mb-1">RESULT</div>
                  <div className="text-white">Approved</div>
                </div>
                <div className="bg-[#0a0a0a]/30 rounded-lg p-4 border border-[#00D9FF]/20 text-center">
                  <div className="text-[#00FF88] font-bold text-sm mb-1">REVENUE</div>
                  <div className="text-white font-bold">$2,400</div>
                </div>
              </div>

              <p className="text-center text-gray-400 italic">
                They wouldn't have known about this Vegas opportunity without our hyper-local AI.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <button
            onClick={handleStartAudit}
            className="group relative px-12 py-6 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold text-xl rounded-xl shadow-[0_0_40px_rgba(0,255,136,0.5)] hover:shadow-[0_0_60px_rgba(0,255,136,0.8)] transition-all duration-300 transform hover:scale-105"
          >
            <span className="relative z-10 flex items-center gap-3">
              <TrendingUp size={24} />
              Let AI Find My Opportunities
            </span>
            <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#00D9FF] to-[#00FF88] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </button>

          <p className="text-gray-400 mt-4 text-sm">
            Start finding revenue opportunities in 60 seconds
          </p>
        </div>
      </div>

      <style>{`
        @keyframes ping {
          75%, 100% {
            transform: scale(2);
            opacity: 0;
          }
        }
      `}</style>
    </section>
  );
}
