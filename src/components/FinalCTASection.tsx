import { ArrowRight, Zap, Clock, TrendingUp } from 'lucide-react';

export default function FinalCTASection() {
  const scrollToDemo = () => {
    const demoSection = document.querySelector('#demo');
    if (demoSection) {
      demoSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const urgencyPoints = [
    {
      icon: Clock,
      text: 'Every day you wait costs you $500+ in lost revenue'
    },
    {
      icon: TrendingUp,
      text: 'Operators who started last month already saved $12K+'
    },
    {
      icon: Zap,
      text: 'First 50 demos this month get priority onboarding'
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-b from-black via-gray-900 to-black relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-green-500/10 via-cyan-500/10 to-green-500/10 opacity-50"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-12">
          <div className="inline-block mb-6">
            <div className="flex items-center space-x-2 bg-gradient-to-r from-red-500/20 to-orange-500/20 border border-red-400/30 rounded-full px-6 py-3">
              <Clock className="w-5 h-5 text-red-400 animate-pulse" />
              <span className="text-red-400 font-semibold">Limited Time: Free Demo + Custom Revenue Analysis</span>
            </div>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-6xl font-bold text-white mb-6 px-4">
            Stop Losing Money.
            <br />
            <span className="bg-gradient-to-r from-green-400 to-cyan-400 bg-clip-text text-transparent">
              Start Growing Today.
            </span>
          </h2>

          <p className="text-lg sm:text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto mb-12 px-4">
            Book your free demo and discover exactly how much revenue you're leaving on the table
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-12 px-4">
            <button
              onClick={scrollToDemo}
              className="group px-8 sm:px-12 py-5 sm:py-6 bg-gradient-to-r from-green-400 to-cyan-400 text-black text-lg sm:text-xl font-bold rounded-xl hover:shadow-2xl hover:shadow-green-400/50 transition-all duration-300 transform active:scale-95 hover:scale-105 flex items-center space-x-3 w-full sm:w-auto justify-center focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-offset-2 focus:ring-offset-black"
              aria-label="Book your free demo now"
            >
              <span>Book Free Demo Now</span>
              <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 group-hover:translate-x-2 transition-transform" aria-hidden="true" />
            </button>

            <div className="text-center sm:text-left">
              <p className="text-xs sm:text-sm text-gray-400">No credit card required</p>
              <p className="text-xs sm:text-sm text-gray-400">15-minute custom analysis</p>
              <p className="text-xs sm:text-sm text-gray-400">See real revenue opportunities</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 max-w-5xl mx-auto px-4">
            {urgencyPoints.map((point, index) => (
              <div
                key={index}
                className="bg-gray-900/50 border border-gray-800 rounded-xl p-5 sm:p-6 hover:border-green-400/50 transition-all duration-300"
              >
                <div className="flex items-start space-x-3">
                  <div className="bg-gradient-to-br from-green-400/20 to-cyan-400/20 p-2 rounded-lg flex-shrink-0">
                    <point.icon className="w-4 h-4 sm:w-5 sm:h-5 text-green-400" />
                  </div>
                  <p className="text-gray-300 text-xs sm:text-sm text-left">{point.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gradient-to-r from-gray-900 to-black border-2 border-green-400/30 rounded-2xl p-6 sm:p-8 max-w-4xl mx-auto text-center">
          <p className="text-xl sm:text-2xl md:text-3xl font-bold text-white mb-4 px-4">
            Join the Vegas Beta Program - First 25 Operators
          </p>
          <p className="text-base sm:text-lg md:text-xl text-gray-400 px-4">
            Help us build the perfect tool for Vegas food trucks
          </p>
        </div>
      </div>
    </section>
  );
}
