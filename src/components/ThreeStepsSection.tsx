import { Upload, Scan, Bell, CheckCircle, X } from 'lucide-react';

const ThreeStepsSection = () => {
  const steps = [
    {
      number: "1",
      title: "Quick Setup",
      time: "5 minutes",
      description: "Upload 3 photos: your menu board, truck exterior, and last month's revenue. That's it.",
      icon: Upload,
      color: "from-blue-500 to-cyan-500"
    },
    {
      number: "2",
      title: "AI Scans Everything Daily",
      time: "Automated 24/7",
      description: "Our AI Revenue Advisor checks 847 data points every day: permit databases, event schedules, competitor pricing, traffic patterns, health code updates.",
      icon: Scan,
      color: "from-purple-500 to-pink-500"
    },
    {
      number: "3",
      title: "Get Money-Making Alerts",
      time: "Text/Email",
      description: "Text/email alerts ranked by impact. \"$2,400 opportunity\" comes before \"$50 opportunity.\" Most users spend 10 min/week reviewing.",
      icon: Bell,
      color: "from-green-500 to-emerald-500"
    }
  ];

  return (
    <section className="py-20 bg-black">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-white mb-4">
            ⚡ How ON1ON Works
          </h2>
          <p className="text-xl text-gray-400">
            (3 Simple Steps)
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Timeline */}
          <div className="relative">
            {/* Vertical Line */}
            <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-500 via-purple-500 to-green-500 hidden md:block" />

            {steps.map((step, index) => (
              <div
                key={index}
                className="relative flex gap-8 mb-12 last:mb-0 animate-fade-in-up"
                style={{ animationDelay: `${index * 0.2}s` }}
              >
                {/* Step Number */}
                <div className={`w-16 h-16 rounded-full bg-gradient-to-r ${step.color} flex items-center justify-center flex-shrink-0 z-10`}>
                  <span className="text-2xl font-bold text-white">{step.number}</span>
                </div>

                {/* Content */}
                <div className="flex-1 bg-gray-800/50 rounded-2xl p-6 border border-gray-700">
                  <div className="flex items-center gap-3 mb-3">
                    <h3 className="text-2xl font-bold text-white">{step.title}</h3>
                    <span className="bg-gray-700 text-gray-300 px-3 py-1 rounded-full text-sm">
                      {step.time}
                    </span>
                  </div>
                  <p className="text-gray-400">{step.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Example Alert Box */}
          <div
            className="mt-16 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 rounded-2xl p-8 border border-yellow-500/30 animate-fade-in-up"
            style={{ animationDelay: '0.6s' }}
          >
            <h4 className="text-lg font-semibold text-yellow-400 mb-4">Example Alert:</h4>
            <p className="text-gray-300 text-lg italic mb-6">
              "Your carnitas are underpriced by $2. Competitors charge $12-14, you charge $10. Fix = $8,200 extra/year. Change price?"
            </p>

            <div className="flex gap-4">
              <button className="bg-green-500 hover:bg-green-400 text-white font-bold py-3 px-8 rounded-full flex items-center gap-2 transition-colors">
                <CheckCircle className="w-5 h-5" />
                Yes
              </button>
              <button className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-8 rounded-full flex items-center gap-2 transition-colors">
                <X className="w-5 h-5" />
                No
              </button>
            </div>
          </div>

          <div className="text-center mt-12">
            <a
              href="#demo"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-bold py-4 px-10 rounded-full hover:scale-105 transition-transform"
            >
              See It In Action →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ThreeStepsSection;
