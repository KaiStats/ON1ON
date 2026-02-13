import { Database, Brain, DollarSign, CheckCircle } from 'lucide-react';

export default function HowSIWorks() {
  const steps = [
    {
      icon: Database,
      step: "STEP 1",
      title: "AI Scans Everything",
      description: "Our AI-Powered Business Advisor monitors:",
      items: [
        "City permits & health department",
        "Event calendars & conventions",
        "Traffic patterns & foot traffic",
        "Competitor locations & pricing",
        "Weather forecasts",
        "Social media trends"
      ],
      color: "from-blue-500 to-cyan-500"
    },
    {
      icon: Brain,
      step: "STEP 2",
      title: "AI Predicts Opportunities",
      description: "Then it calculates:",
      items: [
        "Where to be & when",
        "Optimal menu pricing",
        "Which permits you need",
        "Events worth attending",
        "Violations before they happen",
        "Revenue optimization tips"
      ],
      color: "from-purple-500 to-pink-500"
    },
    {
      icon: DollarSign,
      step: "STEP 3",
      title: "You Make More Money",
      description: "You get:",
      items: [
        "Alerts 48hrs before opportunities",
        "Pre-filled permit applications",
        "Compliance warnings",
        "Weekly insight reports",
        "Priority-ranked by $ impact",
        "One-tap actions"
      ],
      color: "from-green-500 to-emerald-500"
    }
  ];

  return (
    <section id="how-it-works" className="py-20 bg-gray-900">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-white mb-4">
            What Is Our AI-Powered Business Advisor?
          </h2>
          <p className="text-xl text-gray-400">
            Not Magic. Math. <span className="text-yellow-400">(Really Smart Math.)</span>
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {steps.map((step, index) => {
            const IconComponent = step.icon;
            return (
              <div
                key={index}
                className="bg-gray-800/50 rounded-2xl p-8 border border-gray-700 hover:border-gray-500 transition-all opacity-0 animate-fade-in"
                style={{ animationDelay: `${index * 0.2}s`, animationFillMode: 'forwards' }}
              >
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${step.color} flex items-center justify-center mb-6`}>
                  <IconComponent className="w-8 h-8 text-white" />
                </div>

                <span className="text-sm font-bold text-gray-500 tracking-wider">
                  {step.step}
                </span>

                <h3 className="text-2xl font-bold text-white mt-2 mb-4">
                  {step.title}
                </h3>

                <p className="text-gray-400 mb-4">{step.description}</p>

                <ul className="space-y-2">
                  {step.items.map((item, i) => (
                    <li key={i} className="flex items-center gap-2 text-gray-300">
                      <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-center gap-4 text-center flex-wrap">
          <div className="bg-blue-500/20 px-6 py-3 rounded-full border border-blue-500/50">
            <span className="text-blue-400 font-semibold">Data</span>
          </div>
          <span className="text-gray-500 text-2xl">→</span>
          <div className="bg-purple-500/20 px-6 py-3 rounded-full border border-purple-500/50">
            <span className="text-purple-400 font-semibold">AI Analysis</span>
          </div>
          <span className="text-gray-500 text-2xl">→</span>
          <div className="bg-green-500/20 px-6 py-3 rounded-full border border-green-500/50">
            <span className="text-green-400 font-semibold">Your Money</span>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }
      `}</style>
    </section>
  );
}
