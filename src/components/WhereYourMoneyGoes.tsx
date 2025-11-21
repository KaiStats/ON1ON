import { DollarSign, AlertTriangle, MapPin, TrendingUp } from 'lucide-react';

interface LeakColumnProps {
  emoji: string;
  title: string;
  amount: string;
  description: string;
  solution: string;
}

function LeakColumn({ emoji, title, amount, description, solution }: LeakColumnProps) {
  return (
    <div className="relative bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-8 border border-[#FF006E]/30 hover:border-[#FF006E]/60 transition-all duration-300 group">
      {/* Pulsing red glow on hover */}
      <div className="absolute inset-0 rounded-2xl bg-[#FF006E] opacity-0 group-hover:opacity-10 blur-xl transition-opacity duration-300 animate-pulse"></div>

      <div className="relative">
        {/* Leak Icon */}
        <div className="flex items-center justify-center mb-6">
          <div className="relative">
            <div className="absolute inset-0 bg-[#FF006E] rounded-full blur-xl opacity-50 animate-pulse"></div>
            <div className="relative w-20 h-20 bg-gradient-to-br from-[#FF006E] to-[#ff1744] rounded-full flex items-center justify-center text-4xl shadow-[0_0_30px_rgba(255,0,110,0.6)] animate-pulse">
              {emoji}
            </div>
          </div>
        </div>

        {/* Title */}
        <h3 className="text-2xl font-bold text-white mb-4 text-center">
          {title}
        </h3>

        {/* Amount */}
        <div className="text-center mb-6">
          <div className="inline-block bg-[#FF006E]/20 border border-[#FF006E] rounded-full px-6 py-3">
            <span className="text-3xl font-black text-[#FF006E]">{amount}</span>
            <span className="text-gray-400 text-sm ml-2">/year</span>
          </div>
        </div>

        {/* Description */}
        <p className="text-gray-300 text-center mb-6 leading-relaxed min-h-[80px]">
          {description}
        </p>

        {/* Solution */}
        <div className="flex items-center justify-center gap-2 text-[#00FF88] font-semibold">
          <TrendingUp size={20} />
          <span>{solution}</span>
        </div>
      </div>
    </div>
  );
}

interface WhereYourMoneyGoesProps {
  onStartAudit?: () => void;
}

export default function WhereYourMoneyGoes({ onStartAudit }: WhereYourMoneyGoesProps) {
  const leaks = [
    {
      emoji: '💸',
      title: 'Missed Events',
      amount: '$8,000',
      description: 'Life is Beautiful, EDC, First Friday—you\'re not there because you didn\'t know or couldn\'t get permits in time.',
      solution: 'Fix it: AI Permit Predictor'
    },
    {
      emoji: '🚨',
      title: 'Preventable Fines',
      amount: '$4,000',
      description: 'Expired permits, wrong zones, health code violations you didn\'t see coming.',
      solution: 'Fix it: Smart Compliance Alerts'
    },
    {
      emoji: '📍',
      title: 'Bad Locations',
      amount: '$6,000',
      description: 'You\'re parked where foot traffic died 2 hours ago while the Strip is packed.',
      solution: 'Fix it: Traffic Intelligence'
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
    <section className="relative bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-20 px-4">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(255, 0, 110, 0.3) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      <div className="relative max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-[#FF006E]/20 to-[#FF006E]/20 border border-[#FF006E]/50 rounded-full px-6 py-2 mb-6">
            <AlertTriangle className="text-[#FF006E]" size={18} />
            <span className="text-[#FF006E] font-semibold text-sm sm:text-base">
              The $18K Problem
            </span>
          </div>

          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-4">
            Where Your Money <span className="text-[#FF006E]">Goes</span>
          </h2>

          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Every Vegas food truck is bleeding cash in these 3 areas. The S.I. plugs all the leaks.
          </p>
        </div>

        {/* 3-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {leaks.map((leak, index) => (
            <LeakColumn key={index} {...leak} />
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="text-center">
          <button
            onClick={handleStartAudit}
            className="group relative px-12 py-6 bg-gradient-to-r from-[#FF006E] to-[#ff1744] text-white font-bold text-xl rounded-xl shadow-[0_0_40px_rgba(255,0,110,0.5)] hover:shadow-[0_0_60px_rgba(255,0,110,0.8)] transition-all duration-300 transform hover:scale-105"
          >
            <span className="relative z-10 flex items-center gap-3">
              <DollarSign size={24} />
              Show Me My Leaks (Free 5-Min Audit)
            </span>
            <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#ff1744] to-[#FF006E] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </button>

          <p className="text-gray-400 mt-4 text-sm">
            No credit card required • See your results in 60 seconds
          </p>
        </div>
      </div>

      <style>{`
        @keyframes pulse-glow {
          0%, 100% {
            box-shadow: 0 0 20px rgba(255, 0, 110, 0.4);
          }
          50% {
            box-shadow: 0 0 40px rgba(255, 0, 110, 0.8);
          }
        }
      `}</style>
    </section>
  );
}
