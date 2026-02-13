import { Rocket, Target, Zap } from 'lucide-react';

export default function SocialProofBar() {
  const stats = [
    {
      icon: Rocket,
      value: "Beta",
      label: "Vegas Launch",
      color: "text-green-400"
    },
    {
      icon: Target,
      value: "25",
      label: "Founding Members",
      color: "text-blue-400"
    },
    {
      icon: Zap,
      value: "2025",
      label: "General Release",
      color: "text-yellow-400"
    }
  ];

  return (
    <section className="py-12 bg-gray-800/50 border-y border-gray-700">
      <div className="container mx-auto px-6">
        <p className="text-center text-gray-400 mb-8">
          <span className="text-white font-semibold">Join the Vegas Beta Program</span> - Looking for our first 25 operators
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="text-center opacity-0 animate-fade-in-scale"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <stat.icon className={`w-8 h-8 ${stat.color} mx-auto mb-3`} />
              <div className={`text-3xl md:text-4xl font-black ${stat.color}`}>
                {stat.value}
              </div>
              <div className="text-gray-400 text-sm mt-1">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes fade-in-scale {
          from {
            opacity: 0;
            transform: scale(0.8);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .animate-fade-in-scale {
          animation: fade-in-scale 0.5s ease-out forwards;
        }
      `}</style>
    </section>
  );
}
