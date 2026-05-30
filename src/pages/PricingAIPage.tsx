import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,

} from 'recharts';
import {
  Brain,
  TrendingUp,

  Target,
  ArrowUp,
  ArrowDown,
  Minus,
  Beaker,
  MapPin,
  Lightbulb,
  Lock,
  Calculator,

  Sparkles,
} from 'lucide-react';

interface MenuItem {
  id: string;
  name: string;
  currentPrice: number;
  marketAvg: number;
  marketPosition: 'below' | 'at' | 'above';
  suggestedPrice: number;
  confidence: number;
}

interface ABTest {
  id: string;
  title: string;
  description: string;
  expectedLift: number;
  duration: string;
  status: 'recommended' | 'running' | 'completed';
}

interface CompetitorPrice {
  competitor: string;
  zone: string;
  tacos: number;
  burgers: number;
  bowls: number;
  drinks: number;
}

const menuItems: MenuItem[] = [
  { id: '1', name: 'Signature Tacos (3pc)', currentPrice: 12.99, marketAvg: 13.50, marketPosition: 'below', suggestedPrice: 13.99, confidence: 87 },
  { id: '2', name: 'Loaded Nachos', currentPrice: 10.99, marketAvg: 10.50, marketPosition: 'above', suggestedPrice: 10.49, confidence: 72 },
  { id: '3', name: 'Street Corn', currentPrice: 5.99, marketAvg: 6.00, marketPosition: 'at', suggestedPrice: 6.49, confidence: 91 },
  { id: '4', name: 'Burrito Bowl', currentPrice: 13.99, marketAvg: 14.25, marketPosition: 'below', suggestedPrice: 14.49, confidence: 85 },
  { id: '5', name: 'Agua Fresca (lg)', currentPrice: 4.99, marketAvg: 4.50, marketPosition: 'above', suggestedPrice: 4.49, confidence: 68 },
  { id: '6', name: 'Churro Platter', currentPrice: 7.99, marketAvg: 8.50, marketPosition: 'below', suggestedPrice: 8.99, confidence: 93 },
];

const abTests: ABTest[] = [
  { id: '1', title: 'Premium Taco Bundle', description: 'Test $15.99 taco bundle vs current $12.99 3-piece with added side', expectedLift: 12, duration: '2 weeks', status: 'recommended' },
  { id: '2', title: 'Happy Hour Pricing', description: 'Reduce bowl prices 15% during 2-4 PM to capture lunch crowd', expectedLift: 8, duration: '1 week', status: 'recommended' },
  { id: '3', title: 'Drink Upsell Combo', description: 'Add $2.99 drink upgrade to all entrees at checkout', expectedLift: 18, duration: '2 weeks', status: 'recommended' },
];

const competitorPrices: CompetitorPrice[] = [
  { competitor: 'Strip Eats', zone: 'Las Vegas Strip', tacos: 14.99, burgers: 16.99, bowls: 15.99, drinks: 5.99 },
  { competitor: 'Desert Bites', zone: 'Downtown', tacos: 11.99, burgers: 13.99, bowls: 12.99, drinks: 3.99 },
  { competitor: 'Neon Kitchen', zone: 'Arts District', tacos: 13.49, burgers: 15.49, bowls: 14.49, drinks: 4.99 },
  { competitor: 'Vegas Grub', zone: 'Henderson', tacos: 10.99, burgers: 12.99, bowls: 11.99, drinks: 3.49 },
];

const strategies = [
  { title: 'Value Anchoring', description: 'Add a premium item at $18+ to make mid-range items feel more accessible', impact: 'High' },
  { title: 'Bundle Psychology', description: 'Create 2-3 combos that increase avg ticket by $3-5', impact: 'High' },
  { title: 'Dynamic Event Pricing', description: 'Raise prices 10-15% during Strip events when foot traffic doubles', impact: 'Medium' },
  { title: 'Loss Leader Strategy', description: 'Keep street corn low-margin to drive traffic; upsell premium items', impact: 'Medium' },
];

export default function PricingAIPage() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [calculatorItem, setCalculatorItem] = useState(menuItems[0]);
  const [newPrice, setNewPrice] = useState(calculatorItem.suggestedPrice);
  const [weeklyUnits, setWeeklyUnits] = useState(150);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" />
      </div>
    );
  }

  const hasAccess = !!user && !!profile;
  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 max-w-md text-center">
            <Lock className="w-16 h-16 text-amber-400 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Starter+ Plan Required</h1>
            <p className="text-gray-600 mb-6">Upgrade your plan to access AI-powered pricing intelligence and optimization tools.</p>
            <button
              onClick={() => navigate('/pricing')}
              className="px-6 py-3 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors"
            >
              View Plans
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const priceDiff = newPrice - calculatorItem.currentPrice;
  const weeklyGain = priceDiff * weeklyUnits;

  const positionIcon = (pos: string) => {
    if (pos === 'below') return <ArrowDown className="w-4 h-4 text-blue-500" />;
    if (pos === 'above') return <ArrowUp className="w-4 h-4 text-red-500" />;
    return <Minus className="w-4 h-4 text-gray-400" />;
  };

  const positionLabel = (pos: string) => {
    if (pos === 'below') return <span className="text-blue-600 text-xs font-medium">Below Market</span>;
    if (pos === 'above') return <span className="text-red-600 text-xs font-medium">Above Market</span>;
    return <span className="text-gray-500 text-xs font-medium">At Market</span>;
  };

  const comparisonData = menuItems.map((item) => ({
    name: item.name.length > 12 ? item.name.substring(0, 12) + '...' : item.name,
    current: item.currentPrice,
    market: item.marketAvg,
    suggested: item.suggestedPrice,
  }));

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-1">
            <Brain className="w-6 h-6 text-orange-500" />
            <h1 className="text-3xl font-bold text-gray-900">AI Pricing Intelligence</h1>
          </div>
          <p className="text-gray-500">Competitive analysis, optimization suggestions, and revenue impact projections</p>
        </div>

        {/* Menu Items with Market Comparison */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-orange-500" />
            Current Menu Pricing vs. Market
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Item</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-500">Your Price</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-500">Market Avg</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-500">Position</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-500">AI Suggested</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-500">Confidence</th>
                </tr>
              </thead>
              <tbody>
                {menuItems.map((item) => (
                  <tr
                    key={item.id}
                    className={`border-b border-gray-50 cursor-pointer transition-colors ${selectedItem === item.id ? 'bg-orange-50' : 'hover:bg-gray-50'}`}
                    onClick={() => {
                      setSelectedItem(item.id);
                      setCalculatorItem(item);
                      setNewPrice(item.suggestedPrice);
                    }}
                  >
                    <td className="py-3 px-4 font-medium text-gray-900">{item.name}</td>
                    <td className="py-3 px-4 text-right text-gray-900">${item.currentPrice.toFixed(2)}</td>
                    <td className="py-3 px-4 text-right text-gray-600">${item.marketAvg.toFixed(2)}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1">
                        {positionIcon(item.marketPosition)}
                        {positionLabel(item.marketPosition)}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-orange-600">${item.suggestedPrice.toFixed(2)}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-16 bg-gray-100 rounded-full h-1.5">
                          <div className="bg-orange-500 h-1.5 rounded-full" style={{ width: `${item.confidence}%` }} />
                        </div>
                        <span className="text-xs text-gray-500">{item.confidence}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Price Comparison Chart */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Price Comparison</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={comparisonData} barGap={2}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} />
                <YAxis stroke="#9ca3af" fontSize={12} tickFormatter={(v) => `$${v}`} />
                <Tooltip  />
                <Bar dataKey="current" name="Your Price" fill="#f59e0b" radius={[3, 3, 0, 0]} />
                <Bar dataKey="market" name="Market Avg" fill="#94a3b8" radius={[3, 3, 0, 0]} />
                <Bar dataKey="suggested" name="AI Suggested" fill="#f97316" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Revenue Impact Calculator */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-orange-500" />
              Revenue Impact Calculator
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Selected Item</label>
                <p className="font-medium text-gray-900">{calculatorItem.name}</p>
                <p className="text-xs text-gray-400">Current: ${calculatorItem.currentPrice.toFixed(2)}</p>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">New Price</label>
                <input
                  type="number"
                  step="0.01"
                  value={newPrice}
                  onChange={(e) => setNewPrice(parseFloat(e.target.value) || 0)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Weekly Units Sold</label>
                <input
                  type="number"
                  value={weeklyUnits}
                  onChange={(e) => setWeeklyUnits(parseInt(e.target.value) || 0)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
              <div className={`p-4 rounded-lg ${weeklyGain >= 0 ? 'bg-green-50 border border-green-100' : 'bg-red-50 border border-red-100'}`}>
                <p className="text-sm text-gray-600">
                  If you adjust <strong>{calculatorItem.name}</strong> to <strong>${newPrice.toFixed(2)}</strong>:
                </p>
                <p className={`text-2xl font-bold mt-1 ${weeklyGain >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {weeklyGain >= 0 ? '+' : ''}{weeklyGain.toFixed(2)}/week
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Estimated {weeklyGain >= 0 ? 'gain' : 'loss'} of ${Math.abs(weeklyGain * 52).toFixed(0)}/year
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* A/B Test Recommendations */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Beaker className="w-5 h-5 text-orange-500" />
            A/B Test Recommendations
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {abTests.map((test) => (
              <div key={test.id} className="border border-gray-100 rounded-lg p-4 hover:border-orange-200 transition-colors">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-gray-900">{test.title}</h4>
                  <span className="bg-orange-100 text-orange-700 text-xs px-2 py-0.5 rounded-full font-medium">{test.status}</span>
                </div>
                <p className="text-sm text-gray-600 mb-3">{test.description}</p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-green-600 font-medium flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    +{test.expectedLift}% lift
                  </span>
                  <span className="text-gray-400">{test.duration}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Competitor Pricing by Zone */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-orange-500" />
            Competitor Pricing by Zone
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Competitor</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Zone</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-500">Tacos</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-500">Burgers</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-500">Bowls</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-500">Drinks</th>
                </tr>
              </thead>
              <tbody>
                {competitorPrices.map((cp) => (
                  <tr key={cp.competitor} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">{cp.competitor}</td>
                    <td className="py-3 px-4 text-gray-600">{cp.zone}</td>
                    <td className="py-3 px-4 text-right text-gray-900">${cp.tacos.toFixed(2)}</td>
                    <td className="py-3 px-4 text-right text-gray-900">${cp.burgers.toFixed(2)}</td>
                    <td className="py-3 px-4 text-right text-gray-900">${cp.bowls.toFixed(2)}</td>
                    <td className="py-3 px-4 text-right text-gray-900">${cp.drinks.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Strategy Recommendations */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-orange-500" />
            Pricing Strategy Recommendations
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {strategies.map((s) => (
              <div key={s.title} className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                <Sparkles className="w-5 h-5 text-orange-500 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold text-gray-900">{s.title}</h4>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      s.impact === 'High' ? 'bg-orange-100 text-orange-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {s.impact} Impact
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{s.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
