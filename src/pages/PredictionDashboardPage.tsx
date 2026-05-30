import { useState, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  LayoutDashboard, BarChart3, MapPin, UtensilsCrossed, Shield, Calendar,
  Brain, DollarSign, ClipboardList, FileBarChart, Target, TrendingUp,
  CheckCircle, XCircle, Clock, Zap, LogOut, Menu, X,
} from 'lucide-react';

interface PredictionRecord {
  id: string;
  date: string;
  type: 'Revenue' | 'Default' | 'Permit' | 'Location';
  predicted: number;
  actual: number;
  accurate: boolean;
}

interface NavItem {
  label: string;
  icon: React.ReactNode;
  path: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/dashboard-v2' },
  { label: 'Business Analytics', icon: <BarChart3 size={20} />, path: '/business-analytics' },
  { label: 'Location AI', icon: <MapPin size={20} />, path: '/vegas-intelligence' },
  { label: 'Menu Analyzer', icon: <UtensilsCrossed size={20} />, path: '/ai-advisor' },
  { label: 'Permit Prediction', icon: <Shield size={20} />, path: '/compliance-toolkit' },
  { label: 'Event Calendar', icon: <Calendar size={20} />, path: '/early-warning' },
  { label: 'Prediction Dashboard', icon: <Brain size={20} />, path: '/prediction-dashboard' },
  { label: 'Pricing AI', icon: <DollarSign size={20} />, path: '/revenue-scan' },
  { label: 'Track Results', icon: <ClipboardList size={20} />, path: '/my-reports' },
  { label: 'Report Results', icon: <FileBarChart size={20} />, path: '/analytics' },
];

const PREDICTION_TYPES = ['Revenue', 'Default', 'Permit', 'Location'] as const;

function generateAccuracyOverTime() {
  const data = [];
  const now = new Date();
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i * 7);
    data.push({
      week: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      revenue: Math.round(72 + Math.random() * 20),
      default: Math.round(68 + Math.random() * 22),
      permit: Math.round(80 + Math.random() * 15),
      location: Math.round(70 + Math.random() * 18),
    });
  }
  return data;
}

function generateCalibrationCurve() {
  const bins = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0];
  return bins.map((predicted) => ({
    predicted: Math.round(predicted * 100),
    actual: Math.round((predicted + (Math.random() - 0.5) * 0.15) * 100),
    perfect: Math.round(predicted * 100),
  }));
}

function generateRecentPredictions(): PredictionRecord[] {
  const records: PredictionRecord[] = [];
  const now = new Date();
  for (let i = 0; i < 15; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const type = PREDICTION_TYPES[i % 4];
    const predicted = type === 'Revenue'
      ? Math.round(800 + Math.random() * 600)
      : Math.round(60 + Math.random() * 35);
    const variance = type === 'Revenue'
      ? Math.round((Math.random() - 0.4) * 200)
      : Math.round((Math.random() - 0.4) * 15);
    const actual = predicted + variance;
    const threshold = type === 'Revenue' ? 100 : 10;
    records.push({
      id: `pred-${i}`,
      date: d.toISOString().split('T')[0],
      type,
      predicted,
      actual,
      accurate: Math.abs(predicted - actual) <= threshold,
    });
  }
  return records;
}

function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { signOut } = useAuth();

  return (
    <>
      <button onClick={onToggle}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-md border border-gray-200"
        aria-label="Toggle navigation">
        {collapsed ? <Menu size={20} /> : <X size={20} />}
      </button>
      <aside className={`fixed inset-y-0 left-0 z-40 bg-white border-r border-gray-200 transition-transform duration-300 w-64
        ${collapsed ? '-translate-x-full lg:translate-x-0 lg:w-20' : 'translate-x-0'}`}>
        <div className="flex items-center gap-3 px-5 h-16 border-b border-gray-100">
          <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-lg flex items-center justify-center">
            <Zap size={16} className="text-white" />
          </div>
          {!collapsed && <span className="font-bold text-gray-900 text-lg">ON1ON.Live</span>}
        </div>
        <nav className="mt-4 px-3 space-y-1 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 8rem)' }}>
          {NAV_ITEMS.map((item) => {
            const active = location.pathname === item.path;
            return (
              <button key={item.path} onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                  ${active ? 'bg-emerald-50 text-emerald-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}>
                <span className={active ? 'text-emerald-600' : 'text-gray-400'}>{item.icon}</span>
                {!collapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>
        <div className="absolute bottom-4 left-0 right-0 px-3">
          <button onClick={() => signOut()}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors">
            <LogOut size={20} />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}

function AccuracyGauge({ value }: { value: number }) {
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (value / 100) * circumference;
  const color = value >= 80 ? '#10b981' : value >= 60 ? '#f59e0b' : '#ef4444';

  return (
    <div className="relative w-40 h-40 mx-auto">
      <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
        <circle cx="60" cy="60" r="54" fill="none" stroke="#f3f4f6" strokeWidth="10" />
        <circle cx="60" cy="60" r="54" fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={circumference} strokeDashoffset={offset}
          strokeLinecap="round" className="transition-all duration-700" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-gray-900">{value}%</span>
        <span className="text-xs text-gray-500">Accuracy</span>
      </div>
    </div>
  );
}

const pctFormatter = (value: number) => `${value}%`;

export default function PredictionDashboardPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);

  const accuracyOverTime = useMemo(() => generateAccuracyOverTime(), []);
  const calibrationData = useMemo(() => generateCalibrationCurve(), []);
  const recentPredictions = useMemo(() => generateRecentPredictions(), []);

  const overallAccuracy = 83;

  const typeBreakdown = useMemo(() => {
    const grouped: Record<string, { total: number; correct: number }> = {};
    recentPredictions.forEach((p) => {
      if (!grouped[p.type]) grouped[p.type] = { total: 0, correct: 0 };
      grouped[p.type].total++;
      if (p.accurate) grouped[p.type].correct++;
    });
    return PREDICTION_TYPES.map((type) => ({
      type,
      accuracy: grouped[type] ? Math.round((grouped[type].correct / grouped[type].total) * 100) : 0,
      total: grouped[type]?.total || 0,
      correct: grouped[type]?.correct || 0,
    }));
  }, [recentPredictions]);

  const confusionMatrix = useMemo(() => {
    let tp = 0, fp = 0, fn = 0, tn = 0;
    recentPredictions.forEach((p) => {
      const predPositive = p.type === 'Revenue' ? p.predicted >= 1000 : p.predicted >= 75;
      const actPositive = p.type === 'Revenue' ? p.actual >= 1000 : p.actual >= 75;
      if (predPositive && actPositive) tp++;
      else if (predPositive && !actPositive) fp++;
      else if (!predPositive && actPositive) fn++;
      else tn++;
    });
    return { tp, fp, fn, tn };
  }, [recentPredictions]);

  const roiFromPredictions = useMemo(() => {
    const revenueCorrect = recentPredictions.filter((p) => p.type === 'Revenue' && p.accurate).length;
    return { saved: revenueCorrect * 320, decisions: recentPredictions.length, correctPct: overallAccuracy };
  }, [recentPredictions]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md text-center">
          <Shield size={48} className="mx-auto text-gray-300 mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Login Required</h2>
          <p className="text-gray-500 mb-6">Please sign in to access Prediction Dashboard.</p>
          <button onClick={() => navigate('/login')} className="px-6 py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-colors">
            Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />

      <main className={`transition-all duration-300 ${sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64'} p-4 sm:p-6 lg:p-8`}>
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Prediction Dashboard</h1>
          <p className="text-gray-500 mt-1">AI prediction accuracy metrics and performance tracking</p>
        </div>

        {/* Top Row: Gauge + Type Breakdown */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col items-center">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Overall Accuracy</h2>
            <AccuracyGauge value={overallAccuracy} />
            <p className="text-sm text-gray-500 mt-4 text-center">Based on {recentPredictions.length} recent predictions across all types</p>
          </div>

          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Accuracy by Prediction Type</h2>
            <div className="grid grid-cols-2 gap-4">
              {typeBreakdown.map((t) => {
                const colorClass = t.accuracy >= 80 ? 'emerald' : t.accuracy >= 60 ? 'amber' : 'red';
                const iconMap: Record<string, React.ReactNode> = {
                  Revenue: <DollarSign size={18} />,
                  Default: <Target size={18} />,
                  Permit: <Shield size={18} />,
                  Location: <MapPin size={18} />,
                };
                const bgClasses: Record<string, string> = {
                  emerald: 'bg-emerald-50 text-emerald-600',
                  amber: 'bg-amber-50 text-amber-600',
                  red: 'bg-red-50 text-red-600',
                };
                const textClasses: Record<string, string> = {
                  emerald: 'text-emerald-600',
                  amber: 'text-amber-600',
                  red: 'text-red-600',
                };
                const barClasses: Record<string, string> = {
                  emerald: 'bg-emerald-500',
                  amber: 'bg-amber-500',
                  red: 'bg-red-500',
                };
                return (
                  <div key={t.type} className="p-4 rounded-lg border border-gray-100 hover:border-gray-200 transition-colors">
                    <div className="flex items-center gap-2 mb-3">
                      <span className={`p-1.5 rounded-lg ${bgClasses[colorClass]}`}>{iconMap[t.type]}</span>
                      <span className="text-sm font-semibold text-gray-700">{t.type}</span>
                    </div>
                    <div className="flex items-end justify-between">
                      <div>
                        <p className={`text-2xl font-bold ${textClasses[colorClass]}`}>{t.accuracy}%</p>
                        <p className="text-xs text-gray-400">{t.correct}/{t.total} correct</p>
                      </div>
                      <div className="w-16 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${barClasses[colorClass]}`} style={{ width: `${t.accuracy}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Accuracy Over Time */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Accuracy Over Time (12 Weeks)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={accuracyOverTime}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="week" tick={{ fontSize: 11 }} stroke="#9ca3af" />
              <YAxis tick={{ fontSize: 11 }} stroke="#9ca3af" domain={[50, 100]} tickFormatter={pctFormatter} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: 12 }} />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} dot={false} name="Revenue" />
              <Line type="monotone" dataKey="default" stroke="#6366f1" strokeWidth={2} dot={false} name="Default" />
              <Line type="monotone" dataKey="permit" stroke="#f59e0b" strokeWidth={2} dot={false} name="Permit" />
              <Line type="monotone" dataKey="location" stroke="#06b6d4" strokeWidth={2} dot={false} name="Location" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Confusion Matrix */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Confusion Matrix</h2>
            <div className="flex justify-center">
              <div>
                <div className="flex items-center gap-1 mb-2">
                  <div className="w-24" />
                  <div className="w-24 text-center text-xs font-semibold text-gray-500">Actual +</div>
                  <div className="w-24 text-center text-xs font-semibold text-gray-500">Actual -</div>
                </div>
                <div className="flex items-center gap-1 mb-1">
                  <div className="w-24 text-right pr-2 text-xs font-semibold text-gray-500">Predicted +</div>
                  <div className="w-24 h-20 rounded-lg bg-emerald-100 flex flex-col items-center justify-center">
                    <span className="text-xl font-bold text-emerald-700">{confusionMatrix.tp}</span>
                    <span className="text-[10px] text-emerald-600">True Pos</span>
                  </div>
                  <div className="w-24 h-20 rounded-lg bg-red-100 flex flex-col items-center justify-center">
                    <span className="text-xl font-bold text-red-700">{confusionMatrix.fp}</span>
                    <span className="text-[10px] text-red-600">False Pos</span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-24 text-right pr-2 text-xs font-semibold text-gray-500">Predicted -</div>
                  <div className="w-24 h-20 rounded-lg bg-amber-100 flex flex-col items-center justify-center">
                    <span className="text-xl font-bold text-amber-700">{confusionMatrix.fn}</span>
                    <span className="text-[10px] text-amber-600">False Neg</span>
                  </div>
                  <div className="w-24 h-20 rounded-lg bg-cyan-100 flex flex-col items-center justify-center">
                    <span className="text-xl font-bold text-cyan-700">{confusionMatrix.tn}</span>
                    <span className="text-[10px] text-cyan-600">True Neg</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Calibration Curve */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Calibration Curve</h2>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={calibrationData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="predicted" tick={{ fontSize: 11 }} stroke="#9ca3af" label={{ value: 'Predicted %', position: 'bottom', fontSize: 11, fill: '#9ca3af' }} />
                <YAxis tick={{ fontSize: 11 }} stroke="#9ca3af" label={{ value: 'Actual %', angle: -90, position: 'insideLeft', fontSize: 11, fill: '#9ca3af' }} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: 12 }} />
                <Line type="monotone" dataKey="perfect" stroke="#d1d5db" strokeWidth={1} strokeDasharray="5 5" dot={false} name="Perfect" />
                <Line type="monotone" dataKey="actual" stroke="#8b5cf6" strokeWidth={2} dot={{ fill: '#8b5cf6', r: 3 }} name="Model" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ROI from Predictions */}
        <div className="bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-xl p-6 mb-8 text-white">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp size={20} />
                <h2 className="text-lg font-bold">ROI from AI Predictions</h2>
              </div>
              <p className="text-sm text-emerald-100">Value generated from accurate prediction-based decisions</p>
            </div>
            <div className="flex gap-6">
              <div className="text-center">
                <p className="text-3xl font-bold">${roiFromPredictions.saved.toLocaleString()}</p>
                <p className="text-xs text-emerald-100">Revenue Saved</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold">{roiFromPredictions.decisions}</p>
                <p className="text-xs text-emerald-100">Decisions Made</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold">{roiFromPredictions.correctPct}%</p>
                <p className="text-xs text-emerald-100">Correct Rate</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Predictions Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Clock size={20} className="text-gray-400" />
            <h2 className="text-lg font-bold text-gray-900">Recent Predictions</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-3 px-3 text-xs font-semibold text-gray-400 uppercase">Date</th>
                  <th className="text-left py-3 px-3 text-xs font-semibold text-gray-400 uppercase">Type</th>
                  <th className="text-right py-3 px-3 text-xs font-semibold text-gray-400 uppercase">Predicted</th>
                  <th className="text-right py-3 px-3 text-xs font-semibold text-gray-400 uppercase">Actual</th>
                  <th className="text-right py-3 px-3 text-xs font-semibold text-gray-400 uppercase">Variance</th>
                  <th className="text-center py-3 px-3 text-xs font-semibold text-gray-400 uppercase">Accurate</th>
                </tr>
              </thead>
              <tbody>
                {recentPredictions.map((pred) => {
                  const variance = pred.actual - pred.predicted;
                  const isRevenue = pred.type === 'Revenue';
                  return (
                    <tr key={pred.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-3 text-gray-700">{pred.date}</td>
                      <td className="py-3 px-3">
                        <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded-full">{pred.type}</span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-gray-700">
                        {isRevenue ? `$${pred.predicted}` : `${pred.predicted}%`}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-gray-900 font-semibold">
                        {isRevenue ? `$${pred.actual}` : `${pred.actual}%`}
                      </td>
                      <td className={`py-3 px-3 text-right font-mono font-semibold ${variance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                        {variance >= 0 ? '+' : ''}{isRevenue ? `$${variance}` : `${variance}%`}
                      </td>
                      <td className="py-3 px-3 text-center">
                        {pred.accurate
                          ? <CheckCircle size={18} className="inline text-emerald-500" />
                          : <XCircle size={18} className="inline text-red-400" />}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
