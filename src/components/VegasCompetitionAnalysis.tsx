import { TrendingUp, TrendingDown, Minus, Truck } from 'lucide-react';

interface FoodCategory {
  category: string;
  saturation: 'high' | 'medium' | 'low';
  truckCount: string;
  opportunity: string;
  avgRevenue: string;
  recommendation: string;
}

const categories: FoodCategory[] = [
  {
    category: 'Tacos & Mexican',
    saturation: 'high',
    truckCount: '40-50 trucks',
    opportunity: 'Saturated - Differentiation required',
    avgRevenue: '$500-$800/day',
    recommendation: 'Consider unique twist (fusion, premium ingredients, niche Mexican regions)',
  },
  {
    category: 'BBQ & Smoked Meats',
    saturation: 'medium',
    truckCount: '15-20 trucks',
    opportunity: 'Good - Consistent demand',
    avgRevenue: '$700-$1,100/day',
    recommendation: 'Solid option with quality focus. Texas vs Carolina vs Kansas City styles available',
  },
  {
    category: 'Asian Fusion',
    saturation: 'low',
    truckCount: '5-10 trucks',
    opportunity: 'Excellent - Growing demand',
    avgRevenue: '$800-$1,300/day',
    recommendation: 'High opportunity! Korean, Thai, Vietnamese fusion all underserved',
  },
  {
    category: 'Burgers & Sliders',
    saturation: 'high',
    truckCount: '35-45 trucks',
    opportunity: 'Saturated - Premium angle needed',
    avgRevenue: '$600-$900/day',
    recommendation: 'Need unique angle (gourmet, plant-based, international flavors)',
  },
  {
    category: 'Pizza',
    saturation: 'medium',
    truckCount: '12-18 trucks',
    opportunity: 'Moderate - Event-dependent',
    avgRevenue: '$650-$950/day',
    recommendation: 'Wood-fired and artisan styles perform well. Great for events',
  },
  {
    category: 'Desserts & Ice Cream',
    saturation: 'low',
    truckCount: '8-12 trucks',
    opportunity: 'Very Good - Year-round demand',
    avgRevenue: '$550-$900/day',
    recommendation: 'Strong evening and event opportunities. Consider unique flavors',
  },
  {
    category: 'Mediterranean & Middle Eastern',
    saturation: 'low',
    truckCount: '4-8 trucks',
    opportunity: 'Excellent - Untapped market',
    avgRevenue: '$750-$1,200/day',
    recommendation: 'Very high opportunity! Health-conscious crowd, minimal competition',
  },
  {
    category: 'Vegan & Plant-Based',
    saturation: 'low',
    truckCount: '6-10 trucks',
    opportunity: 'Excellent - Niche with growth',
    avgRevenue: '$650-$1,100/day',
    recommendation: 'Growing segment. Premium pricing possible. Target Strip and conventions',
  },
  {
    category: 'Breakfast Specialist',
    saturation: 'low',
    truckCount: '5-8 trucks',
    opportunity: 'Excellent - Underserved time slot',
    avgRevenue: '$600-$1,000/day',
    recommendation: 'Early morning conventions and business districts. Low competition',
  },
  {
    category: 'Seafood',
    saturation: 'medium',
    truckCount: '10-15 trucks',
    opportunity: 'Good - Premium segment',
    avgRevenue: '$800-$1,400/day',
    recommendation: 'Higher price point viable. Focus on poke, fish tacos, lobster rolls',
  },
];

export default function VegasCompetitionAnalysis() {
  const getSaturationIcon = (saturation: string) => {
    if (saturation === 'high') return <TrendingUp className="w-5 h-5 text-red-600" />;
    if (saturation === 'medium') return <Minus className="w-5 h-5 text-yellow-600" />;
    return <TrendingDown className="w-5 h-5 text-green-600" />;
  };

  const getSaturationColor = (saturation: string) => {
    if (saturation === 'high') return 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-300';
    if (saturation === 'medium') return 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/30 dark:text-yellow-300';
    return 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-300';
  };

  const lowSaturation = categories.filter((c) => c.saturation === 'low');
  const mediumSaturation = categories.filter((c) => c.saturation === 'medium');
  const highSaturation = categories.filter((c) => c.saturation === 'high');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-lg p-8">
        <div className="flex items-center gap-4 mb-4">
          <Truck className="w-12 h-12" />
          <div>
            <h2 className="text-3xl font-bold">Competition Analysis</h2>
            <p className="text-purple-100 mt-2">
              Understand market saturation and identify high-opportunity niches in Las Vegas
            </p>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium opacity-90">Low Competition</h3>
            <TrendingDown className="w-6 h-6" />
          </div>
          <p className="text-3xl font-bold">{lowSaturation.length}</p>
          <p className="text-sm opacity-75 mt-1">High opportunity categories</p>
        </div>

        <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium opacity-90">Medium Competition</h3>
            <Minus className="w-6 h-6" />
          </div>
          <p className="text-3xl font-bold">{mediumSaturation.length}</p>
          <p className="text-sm opacity-75 mt-1">Moderate opportunity</p>
        </div>

        <div className="bg-gradient-to-br from-red-500 to-red-600 text-white rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium opacity-90">High Competition</h3>
            <TrendingUp className="w-6 h-6" />
          </div>
          <p className="text-3xl font-bold">{highSaturation.length}</p>
          <p className="text-sm opacity-75 mt-1">Differentiation required</p>
        </div>
      </div>

      {/* Top Recommendations */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-800 rounded-lg p-6">
        <h3 className="text-lg font-bold text-blue-900 dark:text-blue-100 mb-4">
          Top Recommended Niches (Low Competition)
        </h3>
        <div className="grid md:grid-cols-3 gap-4">
          {lowSaturation.slice(0, 3).map((category) => (
            <div key={category.category} className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-blue-200 dark:border-blue-700">
              <h4 className="font-semibold text-slate-900 dark:text-white mb-2">{category.category}</h4>
              <p className="text-sm text-green-600 dark:text-green-400 font-medium mb-2">{category.opportunity}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">{category.recommendation}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Full Competition Table */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 dark:bg-slate-700">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                  Saturation
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                  Truck Count
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                  Avg Revenue
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                  Recommendation
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {categories.map((category) => (
                <tr key={category.category} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Truck className="w-5 h-5 text-slate-400" />
                      <span className="font-semibold text-slate-900 dark:text-white">{category.category}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {getSaturationIcon(category.saturation)}
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getSaturationColor(category.saturation)}`}>
                        {category.saturation.toUpperCase()}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400 font-medium">
                    {category.truckCount}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-semibold text-green-600 dark:text-green-400">
                      {category.avgRevenue}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300 max-w-md">
                    {category.recommendation}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Market Insights */}
      <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-6 border border-slate-200 dark:border-slate-600">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Market Insights</h3>
        <div className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
          <p className="flex items-start gap-2">
            <span className="text-blue-600 font-bold mt-1">•</span>
            <span><strong>Convention Season (Dec-Apr):</strong> Mediterranean and healthy options perform 40% better due to business travelers</span>
          </p>
          <p className="flex items-start gap-2">
            <span className="text-blue-600 font-bold mt-1">•</span>
            <span><strong>Festival Season (May-Sep):</strong> Desserts and unique fusion see highest demand at EDC, Life is Beautiful</span>
          </p>
          <p className="flex items-start gap-2">
            <span className="text-blue-600 font-bold mt-1">•</span>
            <span><strong>Sports Events:</strong> BBQ and classic American fare dominate at Raiders/Golden Knights games</span>
          </p>
          <p className="flex items-start gap-2">
            <span className="text-blue-600 font-bold mt-1">•</span>
            <span><strong>Late Night Strip:</strong> Quick, handheld items (tacos, sliders) perform best 10pm-4am</span>
          </p>
        </div>
      </div>
    </div>
  );
}
