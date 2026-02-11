import { Bell, CheckCircle, DollarSign, ArrowRight, Clock, TrendingUp } from 'lucide-react';

export default function CaseStudy() {
  const handleGetStarted = () => {
    const pricingSection = document.getElementById('pricing');
    if (pricingSection) {
      pricingSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="py-20 bg-gradient-to-b from-gray-900 to-black">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mb-4">
            Real Results from Vegas Operators
          </h2>
          <p className="text-base sm:text-xl text-gray-400 max-w-3xl mx-auto">
            These operators discovered revenue they didn't know existed
          </p>
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 mb-12">
          <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 rounded-3xl p-6 sm:p-8 lg:p-10 border border-yellow-500/30 opacity-0 animate-fade-in-up h-full flex flex-col">
            <div className="flex items-center gap-3 mb-4 sm:mb-6">
              <span className="bg-yellow-500 text-black px-3 sm:px-4 py-1 rounded-full text-xs sm:text-sm font-bold">
                EVENT OPPORTUNITY
              </span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-bold text-white mb-4 sm:mb-6">
              Dragon Grille: <span className="text-yellow-400">$2,400</span> in One Day
            </h3>

            <div className="bg-gray-800/50 rounded-xl p-4 sm:p-6 mb-6 sm:mb-8 border-l-4 border-yellow-500 flex-grow">
              <div className="flex items-start gap-3">
                <Bell className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400 flex-shrink-0 mt-1" />
                <div>
                  <p className="text-sm sm:text-base lg:text-lg text-gray-300">
                    <span className="text-yellow-400 font-semibold">AI Alert:</span> "Convention at Mandalay Bay tomorrow, 5K attendees, permit available, 73% approval odds for your cuisine type."
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:gap-6 mb-6 sm:mb-8">
              <div className="bg-gray-800/30 rounded-xl p-3 sm:p-6 text-center">
                <span className="text-xs sm:text-sm text-gray-500 uppercase tracking-wider">Action</span>
                <div className="flex items-center justify-center gap-1 sm:gap-2 mt-2">
                  <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400" />
                  <span className="text-sm sm:text-xl font-bold text-blue-400">Applied</span>
                </div>
              </div>

              <div className="bg-gray-800/30 rounded-xl p-3 sm:p-6 text-center">
                <span className="text-xs sm:text-sm text-gray-500 uppercase tracking-wider">Result</span>
                <div className="flex items-center justify-center gap-1 sm:gap-2 mt-2">
                  <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-green-400" />
                  <span className="text-sm sm:text-xl font-bold text-green-400">Approved</span>
                </div>
              </div>

              <div className="bg-gray-800/30 rounded-xl p-3 sm:p-6 text-center">
                <span className="text-xs sm:text-sm text-gray-500 uppercase tracking-wider">Revenue</span>
                <div className="flex items-center justify-center gap-1 sm:gap-2 mt-2">
                  <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-400" />
                  <span className="text-sm sm:text-xl font-bold text-yellow-400">$2,400</span>
                </div>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-gray-400 text-center italic">
              They wouldn't have known about this opportunity without AI.
            </p>
          </div>

          <div className="bg-gradient-to-r from-[#00FF88]/10 to-[#00D9FF]/10 rounded-3xl p-6 sm:p-8 lg:p-10 border border-[#00FF88]/30 opacity-0 animate-fade-in-up-delay h-full flex flex-col">
            <div className="flex items-center gap-3 mb-4 sm:mb-6">
              <span className="bg-[#00FF88] text-black px-3 sm:px-4 py-1 rounded-full text-xs sm:text-sm font-bold">
                CATERING AUTOMATION
              </span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-bold text-white mb-4 sm:mb-6">
              Tacos El Gordo: <span className="text-[#00FF88]">+79%</span> Catering Revenue
            </h3>

            <div className="bg-gray-800/50 rounded-xl p-4 sm:p-6 mb-6 border-l-4 border-[#00FF88]">
              <div className="mb-4">
                <p className="text-sm sm:text-base text-gray-400 mb-2">
                  <span className="text-red-400 font-semibold">Challenge:</span>
                </p>
                <p className="text-sm sm:text-base text-gray-300">
                  35% no-show rate costing $3,400/month
                </p>
              </div>
              <div>
                <p className="text-sm sm:text-base text-gray-400 mb-2">
                  <span className="text-[#00FF88] font-semibold">Solution:</span>
                </p>
                <p className="text-sm sm:text-base text-gray-300">
                  ON1ON pre-payment + automated reminders
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:gap-4 mb-6 flex-grow">
              <div className="bg-gray-800/30 rounded-xl p-4 sm:p-5 flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-[#00FF88] flex-shrink-0" />
                <div className="text-left">
                  <p className="text-xs sm:text-sm text-gray-400">No-show rate</p>
                  <p className="text-base sm:text-lg font-bold text-white">35% → 4%</p>
                </div>
              </div>

              <div className="bg-gray-800/30 rounded-xl p-4 sm:p-5 flex items-center gap-3">
                <TrendingUp className="w-5 h-5 text-[#00FF88] flex-shrink-0" />
                <div className="text-left">
                  <p className="text-xs sm:text-sm text-gray-400">Monthly catering revenue</p>
                  <p className="text-base sm:text-lg font-bold text-white">$8,200 → $14,700 (+79%)</p>
                </div>
              </div>

              <div className="bg-gray-800/30 rounded-xl p-4 sm:p-5 flex items-center gap-3">
                <Clock className="w-5 h-5 text-[#00FF88] flex-shrink-0" />
                <div className="text-left">
                  <p className="text-xs sm:text-sm text-gray-400">Admin time saved</p>
                  <p className="text-base sm:text-lg font-bold text-white">12 hours/week</p>
                </div>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-gray-400 text-center italic">
              Automation turned chaos into predictable revenue.
            </p>
          </div>
        </div>

        <div className="text-center max-w-4xl mx-auto">
          <button
            onClick={handleGetStarted}
            className="bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-bold text-base sm:text-lg py-4 sm:py-5 px-8 sm:px-12 rounded-full hover:scale-105 active:scale-95 transition-transform flex items-center gap-2 mx-auto"
          >
            Let AI Find My Opportunities
            <ArrowRight className="w-5 h-5" />
          </button>
          <p className="text-gray-500 text-xs sm:text-sm mt-3 px-4">
            Start finding revenue opportunities in 60 seconds
          </p>
        </div>
      </div>

      <style>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
        }

        .animate-fade-in-up-delay {
          animation: fade-in-up 0.8s ease-out 0.2s forwards;
        }
      `}</style>
    </section>
  );
}
