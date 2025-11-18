import { CheckCircle, Lock, Zap, Award } from 'lucide-react';

interface BadgeProps {
  icon: React.ReactNode;
  label: string;
  color: string;
}

function Badge({ icon, label, color }: BadgeProps) {
  return (
    <div className="flex flex-col items-center animate-fade-in-up">
      <div className={`${color} p-4 rounded-2xl mb-3 shadow-lg`}>
        {icon}
      </div>
      <p className="text-center font-semibold text-gray-800 text-sm sm:text-base">
        {label}
      </p>
    </div>
  );
}

export default function TrustBadge() {
  const badges = [
    {
      icon: <CheckCircle className="text-white" size={40} />,
      label: 'Vegas-Specific Rules',
      color: 'bg-green-500'
    },
    {
      icon: <Lock className="text-white" size={40} />,
      label: 'Bank-Level Security',
      color: 'bg-blue-600'
    },
    {
      icon: <Zap className="text-white" size={40} />,
      label: 'Results in 60 Seconds',
      color: 'bg-purple-500'
    },
    {
      icon: <Award className="text-white" size={40} />,
      label: 'Money-Back Guarantee',
      color: 'bg-[#FF6B35]'
    }
  ];

  return (
    <section className="bg-white py-12 px-4">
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
