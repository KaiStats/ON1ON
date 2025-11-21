import { CheckCircle, Lock, Zap, Award } from 'lucide-react';

interface BadgeProps {
  icon: React.ReactNode;
  label: string;
  gradient: string;
}

function Badge({ icon, label, gradient }: BadgeProps) {
  return (
    <div className="flex flex-col items-center animate-fade-in-up">
      <div className={`bg-gradient-to-br ${gradient} p-4 rounded-2xl mb-3 shadow-[0_0_20px_rgba(0,217,255,0.3)]`}>
        {icon}
      </div>
      <p className="text-center font-semibold text-gray-300 text-sm sm:text-base">
        {label}
      </p>
    </div>
  );
}

export default function TrustBadge() {
  const badges = [
    {
      icon: <CheckCircle className="text-black" size={40} />,
      label: 'Vegas-Specific Rules',
      gradient: 'from-[#00FF88] to-[#00D9FF]'
    },
    {
      icon: <Lock className="text-black" size={40} />,
      label: 'Bank-Level Security',
      gradient: 'from-[#00D9FF] to-[#00FF88]'
    },
    {
      icon: <Zap className="text-black" size={40} />,
      label: 'Results in 60 Seconds',
      gradient: 'from-[#00FF88] to-[#00D9FF]'
    },
    {
      icon: <Award className="text-black" size={40} />,
      label: 'Money-Back Guarantee',
      gradient: 'from-[#00D9FF] to-[#00FF88]'
    }
  ];

  return (
    <section className="relative bg-gradient-to-b from-[#0a0a0a] to-[#1a1a2e] py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {badges.map((badge, index) => (
            <Badge key={index} {...badge} />
          ))}
        </div>
      </div>
    </section>
  );
}
