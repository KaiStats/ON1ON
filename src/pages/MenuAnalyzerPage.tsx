import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Upload, FileText, Camera, TrendingUp,
  AlertTriangle, Download, Lock, Shield, BarChart3,
  ChevronRight, Minus, ArrowUpRight, ArrowDownRight, Sparkles,
  ClipboardList, Tag, Loader2
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

interface MenuItem {
  name: string;
  price: number;
  category: string;
  marketComparison: 'underpriced' | 'fair' | 'overpriced';
  suggestedPrice: number;
  margin: number;
  flag?: string;
}

interface AnalysisResult {
  items: MenuItem[];
  summary: {
    overallAssessment: string;
    avgMargin: number;
    pricePosition: string;
    totalItems: number;
    underpricedCount: number;
    fairCount: number;
    overpricedCount: number;
    potentialRevenueGain: number;
  };
  underrepresentedCategories: string[];
  qualityFlags: string[];
  optimizationSteps: string[];
}

const DEMO_RESULT: AnalysisResult = {
  items: [
    { name: 'Classic Burger', price: 8.99, category: 'Entrees', marketComparison: 'underpriced', suggestedPrice: 11.49, margin: 42, flag: 'High demand item — price can increase' },
    { name: 'Truffle Fries', price: 6.99, category: 'Sides', marketComparison: 'fair', suggestedPrice: 7.49, margin: 68 },
    { name: 'Fish Tacos (3)', price: 13.99, category: 'Entrees', marketComparison: 'fair', suggestedPrice: 13.99, margin: 55 },
    { name: 'BBQ Pulled Pork Sandwich', price: 9.49, category: 'Entrees', marketComparison: 'underpriced', suggestedPrice: 12.99, margin: 38, flag: 'Significantly below market' },
    { name: 'Caesar Salad', price: 10.99, category: 'Entrees', marketComparison: 'overpriced', suggestedPrice: 9.49, margin: 72 },
    { name: 'Loaded Nachos', price: 11.49, category: 'Appetizers', marketComparison: 'fair', suggestedPrice: 11.99, margin: 61 },
    { name: 'Lemonade', price: 3.49, category: 'Drinks', marketComparison: 'underpriced', suggestedPrice: 4.99, margin: 85, flag: 'Beverage margins should be 80%+' },
    { name: 'Churros (4 pc)', price: 5.99, category: 'Desserts', marketComparison: 'fair', suggestedPrice: 6.49, margin: 74 },
    { name: 'Iced Tea', price: 2.99, category: 'Drinks', marketComparison: 'underpriced', suggestedPrice: 4.49, margin: 88 },
    { name: 'Street Corn', price: 4.49, category: 'Sides', marketComparison: 'underpriced', suggestedPrice: 5.99, margin: 71, flag: 'Trending item in Vegas market' },
  ],
  summary: {
    overallAssessment: 'Your menu is generally well-structured but leaves significant revenue on the table with underpriced staples and beverages. Entrees are competitive but 3 items are priced 15–30% below Las Vegas food truck market averages.',
    avgMargin: 61.4,
    pricePosition: 'Below Market (−12% avg)',
    totalItems: 10,
    underpricedCount: 4,
    fairCount: 4,
    overpricedCount: 1,
    potentialRevenueGain: 847,
  },
  underrepresentedCategories: [
    'Combo Meals — 78% of top Vegas trucks offer combos with 20–30% higher ticket sizes',
    'Premium/Specialty Items — Limited-edition or premium-tier options missing',
    'Kids Menu — Family zones (Summerlin, Henderson) benefit from kids offerings',
    'Breakfast Items — Morning shifts near UNLV/Convention Center underserved',
  ],
  qualityFlags: [
    'Beverage prices significantly below market — easy margin gains',
    'No combo/meal deal options reduces average ticket size',
    'BBQ Pulled Pork is 27% below competitor average — raises quality perception concerns',
    'Dessert section is thin — consider 2–3 more options for impulse buys',
  ],
  optimizationSteps: [
    'Raise beverage prices by $1.00–$1.50 immediately — customers are price-insensitive on drinks',
    'Introduce 3 combo meals (Entree + Side + Drink) at $14.99–$18.99 price points',
    'Increase Classic Burger to $10.99 and BBQ Pork to $11.99 over 2 weeks',
    'Add a premium specialty item at $16–$18 to anchor higher price perception',
    'Create a kids menu with 2–3 items at $5.99–$7.99 for family-zone days',
    'Add seasonal/limited-time items to create urgency and test new price points',
  ],
};

function ComparisonBadge({ comparison }: { comparison: 'underpriced' | 'fair' | 'overpriced' }) {
  const config = {
    underpriced: { bg: 'bg-amber-500/20', text: 'text-amber-400', icon: ArrowDownRight, label: 'Underpriced' },
    fair: { bg: 'bg-green-500/20', text: 'text-green-400', icon: Minus, label: 'Fair' },
    overpriced: { bg: 'bg-red-500/20', text: 'text-red-400', icon: ArrowUpRight, label: 'Overpriced' },
  };
  const c = config[comparison];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${c.bg} ${c.text}`}>
      <c.icon className="w-3 h-3" />
      {c.label}
    </span>
  );
}

export default function MenuAnalyzerPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [menuText, setMenuText] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [inputMode, setInputMode] = useState<'text' | 'photo'>('text');
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      setInputMode('photo');
    }
  };

  const analyzeMenu = () => {
    setAnalyzing(true);
    setTimeout(() => {
      setResult(DEMO_RESULT);
      setAnalyzing(false);
    }, 2500);
  };

  const downloadReport = () => {
    const lines: string[] = [
      'ON1ON.Live — Menu Analysis Report',
      `Generated: ${new Date().toLocaleString()}`,
      '',
      '=== PRICING SUMMARY ===',
      `Overall: ${result?.summary.overallAssessment}`,
      `Average Margin: ${result?.summary.avgMargin}%`,
      `Market Position: ${result?.summary.pricePosition}`,
      `Potential Monthly Revenue Gain: $${result?.summary.potentialRevenueGain}`,
      '',
      '=== ITEM ANALYSIS ===',
    ];

    result?.items.forEach((item) => {
      lines.push(`${item.name} | $${item.price.toFixed(2)} | ${item.category} | ${item.marketComparison} | Suggested: $${item.suggestedPrice.toFixed(2)} | Margin: ${item.margin}%`);
    });

    lines.push('', '=== UNDERREPRESENTED CATEGORIES ===');
    result?.underrepresentedCategories.forEach((c) => lines.push(`- ${c}`));

    lines.push('', '=== QUALITY FLAGS ===');
    result?.qualityFlags.forEach((f) => lines.push(`⚠ ${f}`));

    lines.push('', '=== OPTIMIZATION STEPS ===');
    result?.optimizationSteps.forEach((s, i) => lines.push(`${i + 1}. ${s}`));

    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'menu-analysis-report.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-950">
        <Navbar />
        <div className="flex items-center justify-center min-h-[70vh]">
          <div className="text-center max-w-md mx-auto px-6">
            <Lock className="w-16 h-16 text-orange-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Login Required</h2>
            <p className="text-gray-400 mb-6">Sign in to access the AI Menu Analyzer and get pricing intelligence.</p>
            <button onClick={() => navigate('/login')} className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-semibold transition-colors">
              Sign In
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const hasSubscription = true;

  if (!hasSubscription) {
    return (
      <div className="min-h-screen bg-gray-950">
        <Navbar />
        <div className="flex items-center justify-center min-h-[70vh]">
          <div className="text-center max-w-lg mx-auto px-6">
            <Shield className="w-16 h-16 text-orange-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Active Subscription Required</h2>
            <p className="text-gray-400 mb-6">
              The AI Menu Analyzer is available to Starter plan subscribers and above. Get item-by-item pricing intelligence, market comparisons, and optimization strategies.
            </p>
            <button onClick={() => navigate('/pricing')} className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-8 py-3 rounded-lg font-semibold transition-all">
              View Plans & Pricing
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-orange-500/20 rounded-lg">
              <ClipboardList className="w-6 h-6 text-orange-400" />
            </div>
            <h1 className="text-3xl font-bold text-white">Menu Analyzer</h1>
          </div>
          <p className="text-gray-400">AI-powered menu pricing intelligence and optimization</p>
        </div>

        {/* Input Section */}
        {!result && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <div className="flex gap-2 mb-6">
                <button
                  onClick={() => setInputMode('text')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    inputMode === 'text' ? 'bg-orange-500/20 text-orange-400' : 'bg-gray-800 text-gray-400 hover:text-gray-200'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  Paste Menu Text
                </button>
                <button
                  onClick={() => setInputMode('photo')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    inputMode === 'photo' ? 'bg-orange-500/20 text-orange-400' : 'bg-gray-800 text-gray-400 hover:text-gray-200'
                  }`}
                >
                  <Camera className="w-4 h-4" />
                  Upload Photo
                </button>
              </div>

              {inputMode === 'text' ? (
                <div>
                  <textarea
                    value={menuText}
                    onChange={(e) => setMenuText(e.target.value)}
                    placeholder={"Paste your menu items here...\n\nExample:\nClassic Burger — $8.99\nFish Tacos (3) — $13.99\nTruffle Fries — $6.99\nLemonade — $3.49"}
                    className="w-full h-48 bg-gray-800 border border-gray-700 rounded-lg p-4 text-white placeholder-gray-500 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500"
                  />
                  <p className="text-xs text-gray-500 mt-2">Include item names and prices. Categories are auto-detected.</p>
                </div>
              ) : (
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full border-2 border-dashed border-gray-700 rounded-lg p-12 text-center hover:border-orange-500/50 transition-colors"
                  >
                    <Upload className="w-10 h-10 text-gray-500 mx-auto mb-3" />
                    <p className="text-gray-400 font-medium">
                      {fileName ? fileName : 'Click to upload menu photo'}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">JPG, PNG, or HEIC — max 10MB</p>
                  </button>
                </div>
              )}

              <button
                onClick={analyzeMenu}
                disabled={analyzing || (inputMode === 'text' && !menuText.trim() && !fileName)}
                className="w-full mt-6 flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:from-gray-700 disabled:to-gray-700 text-white py-3 rounded-lg font-semibold transition-all"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Analyzing Menu...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Analyze My Menu
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Results Section */}
        {result && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                <div className="text-xs text-gray-500 mb-1">Total Items</div>
                <div className="text-2xl font-bold text-white">{result.summary.totalItems}</div>
              </div>
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                <div className="text-xs text-gray-500 mb-1">Avg Margin</div>
                <div className="text-2xl font-bold text-green-400">{result.summary.avgMargin}%</div>
              </div>
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                <div className="text-xs text-gray-500 mb-1">Market Position</div>
                <div className="text-lg font-bold text-amber-400">{result.summary.pricePosition}</div>
              </div>
              <div className="bg-gray-900 border border-orange-800/50 rounded-xl p-4">
                <div className="text-xs text-gray-500 mb-1">Monthly Revenue Gain</div>
                <div className="text-2xl font-bold text-orange-400">+${result.summary.potentialRevenueGain}</div>
              </div>
            </div>

            {/* Overall Assessment */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-orange-400" />
                Pricing Analysis Summary
              </h3>
              <p className="text-gray-300 text-sm leading-relaxed">{result.summary.overallAssessment}</p>
              <div className="flex gap-4 mt-4">
                <div className="flex items-center gap-2 text-sm">
                  <span className="w-3 h-3 rounded-full bg-amber-500" />
                  <span className="text-gray-400">Underpriced: {result.summary.underpricedCount}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="w-3 h-3 rounded-full bg-green-500" />
                  <span className="text-gray-400">Fair: {result.summary.fairCount}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="w-3 h-3 rounded-full bg-red-500" />
                  <span className="text-gray-400">Overpriced: {result.summary.overpricedCount}</span>
                </div>
              </div>
            </div>

            {/* Item Table */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-gray-800">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Tag className="w-5 h-5 text-orange-400" />
                  Item-by-Item Analysis
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-800/50">
                    <tr>
                      <th className="text-left text-xs text-gray-400 font-medium px-4 py-3">Item</th>
                      <th className="text-left text-xs text-gray-400 font-medium px-4 py-3">Price</th>
                      <th className="text-left text-xs text-gray-400 font-medium px-4 py-3 hidden sm:table-cell">Category</th>
                      <th className="text-left text-xs text-gray-400 font-medium px-4 py-3">Market</th>
                      <th className="text-left text-xs text-gray-400 font-medium px-4 py-3">Suggested</th>
                      <th className="text-left text-xs text-gray-400 font-medium px-4 py-3 hidden md:table-cell">Margin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {result.items.map((item, idx) => (
                      <tr key={idx} className="hover:bg-gray-800/30 transition-colors">
                        <td className="px-4 py-3">
                          <div className="text-white text-sm font-medium">{item.name}</div>
                          {item.flag && (
                            <div className="text-xs text-amber-400 mt-0.5 flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" />{item.flag}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-white text-sm">${item.price.toFixed(2)}</td>
                        <td className="px-4 py-3 text-gray-400 text-sm hidden sm:table-cell">{item.category}</td>
                        <td className="px-4 py-3"><ComparisonBadge comparison={item.marketComparison} /></td>
                        <td className="px-4 py-3">
                          <span className={`text-sm font-medium ${
                            item.suggestedPrice > item.price ? 'text-green-400' :
                            item.suggestedPrice < item.price ? 'text-red-400' : 'text-gray-400'
                          }`}>
                            ${item.suggestedPrice.toFixed(2)}
                          </span>
                        </td>
                        <td className="px-4 py-3 hidden md:table-cell">
                          <div className="flex items-center gap-2">
                            <div className="w-16 bg-gray-700 rounded-full h-1.5">
                              <div
                                className="bg-orange-400 h-1.5 rounded-full"
                                style={{ width: `${item.margin}%` }}
                              />
                            </div>
                            <span className="text-xs text-gray-400">{item.margin}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Two Column: Categories + Flags */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Underrepresented Categories */}
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-orange-400" />
                  Underrepresented Categories
                </h3>
                <div className="space-y-3">
                  {result.underrepresentedCategories.map((cat, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <ChevronRight className="w-4 h-4 text-orange-400 mt-0.5 flex-shrink-0" />
                      <p className="text-gray-300 text-sm">{cat}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quality Flags */}
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                  Quality Flags
                </h3>
                <div className="space-y-3">
                  {result.qualityFlags.map((flag, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <AlertTriangle className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                      <p className="text-gray-300 text-sm">{flag}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Optimization Strategy */}
            <div className="bg-gray-900 border border-orange-800/30 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-orange-400" />
                Optimization Strategy
              </h3>
              <div className="space-y-3">
                {result.optimizationSteps.map((step, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-orange-500/20 text-orange-400 text-xs font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <p className="text-gray-300 text-sm">{step}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={downloadReport}
                className="flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                <Download className="w-4 h-4" />
                Download Report
              </button>
              <button
                onClick={() => setResult(null)}
                className="flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                <Upload className="w-4 h-4" />
                Analyze Another Menu
              </button>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
