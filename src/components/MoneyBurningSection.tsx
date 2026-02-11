import { Flame, TrendingDown, AlertTriangle, DollarSign } from 'lucide-react';

export default function MoneyBurningSection() {
  const moneyLeaks = [
    {
      icon: Flame,
      title: 'Permit Violations',
      amount: '$3,200/month',
      description: 'Average fines from expired permits and compliance gaps',
      gradient: 'from-red-500 to-orange-500'
    },
    {
      icon: TrendingDown,
      title: 'Revenue Loss',
      amount: '$8,400/month',
      description: 'Lost sales from poor staffing, inventory, and pricing decisions',
      gradient: 'from-orange-500 to-yellow-500'
    },
    {
      icon: AlertTriangle,
      title: 'Health Violations',
      amount: '$1,800/month',
      description: 'Fines and closures from preventable health code issues',
      gradient: 'from-yellow-500 to-red-500'
    },
    {
      icon: DollarSign,
      title: 'Wasted Inventory',
      amount: '$2,100/month',
      description: 'Spoilage and over-ordering due to lack of predictive analytics',
      gradient: 'from-red-500 to-pink-500'
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-b from-black via-gray-900 to-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center space-x-2 mb-4">
            <Flame className="w-8 h-8 text-red-500 animate-pulse" />
            <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 bg-clip-text text-transparent">
              Where Your Money is Burning
            </h2>
            <Flame className="w-8 h-8 text-red-500 animate-pulse" />
          </div>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            Most Vegas restaurants lose <span className="text-red-400 font-bold">$14,000+ every month</span> from preventable issues
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {moneyLeaks.map((leak, index) => (
            <div
              key={index}
              className="bg-gray-900/50 border border-gray-800 rounded-2xl p-8 hover:border-red-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-red-500/20"
            >
              <div className="flex items-start space-x-4">
                <div className={`bg-gradient-to-br ${leak.gradient} p-3 rounded-xl`}>
                  <leak.icon className="w-8 h-8 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-white mb-2">{leak.title}</h3>
                  <p className={`text-3xl font-bold bg-gradient-to-r ${leak.gradient} bg-clip-text text-transparent mb-3`}>
                    {leak.amount}
                  </p>
                  <p className="text-gray-400">{leak.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <div className="bg-gradient-to-r from-red-500/20 to-orange-500/20 border border-red-500/30 rounded-2xl p-8 max-w-3xl mx-auto">
            <p className="text-3xl font-bold text-white mb-4">
              Total Preventable Losses: <span className="text-red-400">$15,500/month</span>
            </p>
            <p className="text-xl text-gray-300">
              That's <span className="text-red-400 font-bold">$186,000/year</span> going up in smoke
            </p>
            <p className="text-lg text-gray-400 mt-4">
              Our AI catches these issues before they cost you a dime
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
