import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  DollarSign,
  AlertTriangle,
  Shield,
  BarChart3,
  Clock,
  Wrench,
  Activity,
  CheckCircle,
  ArrowRight,
  Zap,
  Target,
  ChevronDown,
} from 'lucide-react';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type RevenueTrend = 'growing' | 'stable' | 'declining';

interface FormData {
  monthlyRevenue: string;
  monthlyExpenses: string;
  totalDebt: string;
  cashReserves: string;
  revenueTrend: RevenueTrend;
  equipmentAge: number;
}

interface RecoveryAction {
  title: string;
  category: 'financial' | 'operational' | 'strategic';
  impact: 'high' | 'medium' | 'low';
  description: string;
}

interface PredictionResult {
  riskScore: number;
  prob30: number;
  prob60: number;
  prob90: number;
  recoveryActions: RecoveryAction[];
}

// ---------------------------------------------------------------------------
// Client-side risk calculation
// ---------------------------------------------------------------------------

function calculateRisk(data: FormData): PredictionResult {
  const rev = parseFloat(data.monthlyRevenue) || 0;
  const exp = parseFloat(data.monthlyExpenses) || 0;
  const debt = parseFloat(data.totalDebt) || 0;
  const cash = parseFloat(data.cashReserves) || 0;
  const trend = data.revenueTrend;
  const eqAge = data.equipmentAge;

  const margin = rev > 0 ? (rev - exp) / rev : 0;
  const debtToRev = rev > 0 ? debt / (rev * 12) : 2;
  const cashMonths = exp > 0 ? cash / exp : 0;

  let score = 50;

  // Margin factor
  if (margin > 0.25) score -= 15;
  else if (margin > 0.15) score -= 8;
  else if (margin > 0.05) score += 5;
  else if (margin > 0) score += 15;
  else score += 30;

  // Debt ratio
  if (debtToRev < 0.3) score -= 10;
  else if (debtToRev < 0.8) score -= 3;
  else if (debtToRev < 1.5) score += 8;
  else score += 20;

  // Cash reserves
  if (cashMonths > 6) score -= 15;
  else if (cashMonths > 3) score -= 8;
  else if (cashMonths > 1) score += 5;
  else score += 18;

  // Trend
  if (trend === 'growing') score -= 10;
  else if (trend === 'declining') score += 15;

  // Equipment age
  if (eqAge > 10) score += 12;
  else if (eqAge > 6) score += 5;
  else if (eqAge < 3) score -= 5;

  score = Math.max(2, Math.min(98, score));

  const base30 = score * 0.35;
  const base60 = score * 0.55;
  const base90 = score * 0.75;

  const prob30 = Math.max(1, Math.min(95, base30 + (Math.random() * 4 - 2)));
  const prob60 = Math.max(prob30, Math.min(97, base60 + (Math.random() * 4 - 2)));
  const prob90 = Math.max(prob60, Math.min(99, base90 + (Math.random() * 4 - 2)));

  const actions: RecoveryAction[] = [];

  if (margin < 0.15) {
    actions.push({
      title: 'Increase Menu Prices',
      category: 'financial',
      impact: 'high',
      description: `Current margin of ${(margin * 100).toFixed(1)}% is below the 15% healthy threshold. Raise prices on top items by 10-15%.`,
    });
  }
  if (cashMonths < 3) {
    actions.push({
      title: 'Build Cash Reserve',
      category: 'financial',
      impact: 'high',
      description: `Only ${cashMonths.toFixed(1)} months of runway. Target 3-6 months operating expenses in reserves.`,
    });
  }
  if (debtToRev > 0.8) {
    actions.push({
      title: 'Restructure Debt',
      category: 'financial',
      impact: 'medium',
      description: 'Debt-to-revenue ratio is elevated. Explore refinancing or consolidation to lower monthly payments.',
    });
  }
  if (trend === 'declining') {
    actions.push({
      title: 'Revenue Diversification',
      category: 'strategic',
      impact: 'high',
      description: 'Add catering, event bookings, or online ordering to reverse declining revenue trend.',
    });
  }
  if (eqAge > 6) {
    actions.push({
      title: 'Equipment Maintenance Plan',
      category: 'operational',
      impact: 'medium',
      description: `Equipment at ${eqAge} years needs proactive maintenance to avoid costly breakdowns.`,
    });
  }
  if (exp > rev * 0.85) {
    actions.push({
      title: 'Reduce Overhead Costs',
      category: 'operational',
      impact: 'medium',
      description: 'Operating expenses consume >85% of revenue. Audit supply costs, labor scheduling, and waste.',
    });
  }

  if (actions.length === 0) {
    actions.push({
      title: 'Maintain Current Strategy',
      category: 'strategic',
      impact: 'low',
      description: 'Financials look healthy. Focus on growth opportunities and building reserves.',
    });
  }

  return {
    riskScore: Math.round(score),
    prob30: Math.round(prob30),
    prob60: Math.round(prob60),
    prob90: Math.round(prob90),
    recoveryActions: actions,
  };
}

// ---------------------------------------------------------------------------
// Risk gauge
// ---------------------------------------------------------------------------

function RiskGauge({ score }: { score: number }) {
  const [animated, setAnimated] = useState(0);
  const size = 200;
  const stroke = 16;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animated / 100) * circumference;

  useEffect(() => {
    let raf: number;
    let start: number | null = null;
    const duration = 1600;
    const tick = (ts: number) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setAnimated(Math.round(p * score));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [score]);

  const color =
    score <= 30 ? '#10B981' : score <= 55 ? '#F59E0B' : score <= 75 ? '#F97316' : '#EF4444';
  const label =
    score <= 30 ? 'Low Risk' : score <= 55 ? 'Moderate' : score <= 75 ? 'Elevated' : 'High Risk';

  return (
    <div className="flex flex-col items-center">
      <div className="relative inline-flex items-center justify-center">
        <svg width={size} height={size} className="transform -rotate-90">
          <circle cx={size / 2} cy={size / 2} r={radius} stroke="#374151" strokeWidth={stroke} fill="none" />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={stroke}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-200 ease-out"
            style={{ filter: `drop-shadow(0 0 10px ${color}80)` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-5xl font-bold text-white">{animated}</span>
          <span className="text-sm text-gray-400 mt-0.5">/ 100</span>
        </div>
      </div>
      <span className="text-lg font-semibold mt-3" style={{ color }}>
        {label}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Probability bar
// ---------------------------------------------------------------------------

function ProbBar({ label, value, color }: { label: string; value: number; color: string }) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setWidth(value), 100);
    return () => clearTimeout(t);
  }, [value]);

  return (
    <div>
      <div className="flex justify-between text-sm mb-1.5">
        <span className="text-gray-300 font-medium">{label}</span>
        <span className="font-bold text-white">{value}%</span>
      </div>
      <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-1000 ease-out"
          style={{ width: `${width}%`, backgroundColor: color, boxShadow: `0 0 8px ${color}60` }}
        />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function DefaultPredictorPage() {
  const [form, setForm] = useState<FormData>({
    monthlyRevenue: '',
    monthlyExpenses: '',
    totalDebt: '',
    cashReserves: '',
    revenueTrend: 'stable',
    equipmentAge: 5,
  });
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [showResult, setShowResult] = useState(false);

  const update = <K extends keyof FormData>(key: K, value: FormData[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const canCalculate =
    parseFloat(form.monthlyRevenue) > 0 &&
    parseFloat(form.monthlyExpenses) > 0;

  const handleCalculate = () => {
    if (!canCalculate) return;
    const res = calculateRisk(form);
    setResult(res);
    setShowResult(true);
  };

  const handleReset = () => {
    setShowResult(false);
    setResult(null);
  };

  const categoryIcon = (cat: string) => {
    switch (cat) {
      case 'financial': return <DollarSign className="w-4 h-4" />;
      case 'operational': return <Wrench className="w-4 h-4" />;
      default: return <Target className="w-4 h-4" />;
    }
  };

  const impactColor = (imp: string) => {
    switch (imp) {
      case 'high': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'medium': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      default: return 'bg-green-500/20 text-green-400 border-green-500/30';
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      <Navbar />

      {/* Hero */}
      <section className="bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 py-14 md:py-20 border-b border-gray-800">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-orange-500/10 text-orange-400 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
            <Shield className="w-4 h-4" /> No Login Required — Instant Analysis
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
            Default Risk Predictor
          </h1>
          <p className="text-gray-400 text-lg">
            Enter your financial data and get an instant, client-side risk assessment with actionable recovery steps.
          </p>
        </div>
      </section>

      <main className="flex-1 container mx-auto px-4 py-10 max-w-5xl">
        {!showResult ? (
          <>
            {/* Input form */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 md:p-8 mb-8">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-orange-400" /> Financial Inputs
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Monthly Revenue */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Monthly Revenue ($)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="number"
                      min="0"
                      value={form.monthlyRevenue}
                      onChange={(e) => update('monthlyRevenue', e.target.value)}
                      placeholder="25000"
                      className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-9 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-colors"
                    />
                  </div>
                </div>

                {/* Monthly Expenses */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Monthly Expenses ($)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="number"
                      min="0"
                      value={form.monthlyExpenses}
                      onChange={(e) => update('monthlyExpenses', e.target.value)}
                      placeholder="20000"
                      className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-9 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-colors"
                    />
                  </div>
                </div>

                {/* Total Debt */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Total Debt ($)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="number"
                      min="0"
                      value={form.totalDebt}
                      onChange={(e) => update('totalDebt', e.target.value)}
                      placeholder="50000"
                      className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-9 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-colors"
                    />
                  </div>
                </div>

                {/* Cash Reserves */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Cash Reserves ($)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="number"
                      min="0"
                      value={form.cashReserves}
                      onChange={(e) => update('cashReserves', e.target.value)}
                      placeholder="15000"
                      className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-9 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-colors"
                    />
                  </div>
                </div>

                {/* Revenue Trend */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Revenue Trend</label>
                  <div className="relative">
                    <select
                      value={form.revenueTrend}
                      onChange={(e) => update('revenueTrend', e.target.value as RevenueTrend)}
                      className="w-full appearance-none bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-colors"
                    >
                      <option value="growing">Growing</option>
                      <option value="stable">Stable</option>
                      <option value="declining">Declining</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                  </div>
                </div>

                {/* Equipment Age */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">
                    Equipment Age: <span className="text-orange-400">{form.equipmentAge} years</span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    step={1}
                    value={form.equipmentAge}
                    onChange={(e) => update('equipmentAge', parseInt(e.target.value, 10))}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>0 yr</span>
                    <span>10 yr</span>
                    <span>20 yr</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
                <button
                  onClick={handleCalculate}
                  disabled={!canCalculate}
                  className={`inline-flex items-center gap-2 font-semibold px-8 py-3.5 rounded-xl transition-all text-lg ${
                    canCalculate
                      ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white hover:from-orange-600 hover:to-amber-600 shadow-lg shadow-orange-500/25'
                      : 'bg-gray-800 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  <Activity className="w-5 h-5" /> Calculate Risk
                </button>
                <p className="text-gray-500 text-sm">All calculations run locally — your data never leaves your browser.</p>
              </div>
            </div>

            {/* Trust badges */}
            <div className="flex flex-wrap items-center justify-center gap-6 text-gray-500 text-sm">
              <span className="flex items-center gap-1.5"><Shield className="w-4 h-4 text-blue-500" /> Client-Side Only</span>
              <span className="flex items-center gap-1.5"><Zap className="w-4 h-4 text-amber-500" /> Instant Results</span>
              <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-green-500" /> No Data Stored</span>
            </div>
          </>
        ) : result ? (
          <>
            {/* Results */}
            <button onClick={handleReset} className="text-gray-400 hover:text-white text-sm mb-6 flex items-center gap-1 transition-colors">
              <ArrowRight className="w-4 h-4 rotate-180" /> Back to calculator
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
              {/* Risk gauge */}
              <div className="lg:col-span-1 bg-gray-900 border border-gray-800 rounded-2xl p-6 flex flex-col items-center justify-center">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-orange-400" /> Default Risk Score
                </h3>
                <RiskGauge score={result.riskScore} />
              </div>

              {/* Probability bars */}
              <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-400" /> Default Probability Timeline
                </h3>
                <div className="space-y-6">
                  <ProbBar label="30-Day Probability" value={result.prob30} color="#F59E0B" />
                  <ProbBar label="60-Day Probability" value={result.prob60} color="#F97316" />
                  <ProbBar label="90-Day Probability" value={result.prob90} color="#EF4444" />
                </div>
              </div>
            </div>

            {/* Recovery Actions */}
            <section className="mb-10">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Wrench className="w-5 h-5 text-green-400" /> Recovery Actions
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.recoveryActions.map((action, i) => (
                  <div key={i} className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center text-orange-400">
                          {categoryIcon(action.category)}
                        </div>
                        <div>
                          <h3 className="font-semibold text-white text-sm">{action.title}</h3>
                          <span className="text-xs text-gray-500 capitalize">{action.category}</span>
                        </div>
                      </div>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${impactColor(action.impact)}`}>
                        {action.impact} impact
                      </span>
                    </div>
                    <p className="text-gray-400 text-sm mt-2">{action.description}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Input summary */}
            <section className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-8">
              <h3 className="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider">Your Inputs</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                <div><span className="text-gray-500">Revenue:</span> <span className="text-white ml-1">${parseFloat(form.monthlyRevenue).toLocaleString()}</span></div>
                <div><span className="text-gray-500">Expenses:</span> <span className="text-white ml-1">${parseFloat(form.monthlyExpenses).toLocaleString()}</span></div>
                <div><span className="text-gray-500">Debt:</span> <span className="text-white ml-1">${(parseFloat(form.totalDebt) || 0).toLocaleString()}</span></div>
                <div><span className="text-gray-500">Cash:</span> <span className="text-white ml-1">${(parseFloat(form.cashReserves) || 0).toLocaleString()}</span></div>
                <div><span className="text-gray-500">Trend:</span> <span className="text-white ml-1 capitalize">{form.revenueTrend}</span></div>
                <div><span className="text-gray-500">Equip. Age:</span> <span className="text-white ml-1">{form.equipmentAge} yr</span></div>
              </div>
            </section>
          </>
        ) : null}
      </main>

      <Footer />
    </div>
  );
}
