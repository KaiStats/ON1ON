import { useState, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
} from 'recharts';
import {
  LayoutDashboard, BarChart3, MapPin, UtensilsCrossed, Shield, Calendar,
  Brain, DollarSign, ClipboardList, FileBarChart, Scan, TrendingUp,
  AlertTriangle, Star, Lightbulb, Clock, ArrowUpRight, Share2, Copy,
  Check, ChevronDown, ChevronUp, Filter, Zap, Target, Users,
  Award, Gift, LogOut, Menu, X,
} from 'lucide-react';

interface ScanRecord {
  id: string;
  date: string;
  type: string;
  score: number;
  opportunities: number;
  status: 'completed' | 'pending' | 'failed';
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

function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { signOut } = useAuth();

  return (
    <>
      <button
        onClick={onToggle}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-md border border-gray-200"
        aria-label="Toggle navigation"
      >
        {collapsed ? <Menu size={20} /> : <X size={20} />}
      </button>

      <aside
        className={`fixed inset-y-0 left-0 z-40 bg-white border-r border-gray-200 transition-transform duration-300 w-64
          ${collapsed ? '-translate-x-full lg:translate-x-0 lg:w-20' : 'translate-x-0'}`}
      >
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
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                  ${active
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}
              >
                <span className={active ? 'text-emerald-600' : 'text-gray-400'}>{item.icon}</span>
                {!collapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-4 left-0 right-0 px-3">
          <button
            onClick={() => signOut()}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            <LogOut size={20} />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}

function generateForecastData() {
  const data = [];
  const now = new Date();
  for (let i = 0; i < 30; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() + i);
    const base = 800 + Math.sin(i / 3) * 200;
    const weekend = d.getDay() === 0 || d.getDay() === 6 ? 1.35 : 1;
    data.push({
      date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      revenue: Math.round(base * weekend + Math.random() * 150),
      forecast: Math.round(base * weekend * 1.1 + Math.random() * 100),
    });
  }
  return data;
}

function generateScanHistory(): ScanRecord[] {
  const types = ['Revenue', 'Menu', 'Location', 'Compliance', 'Pricing'];
  const records: ScanRecord[] = [];
  const now = new Date();
  for (let i = 0; i < 12; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i * 3);
    records.push({
      id: `scan-${i}`,
      date: d.toISOString().split('T')[0],
      type: types[i % types.length],
      score: Math.round(60 + Math.random() * 35),
      opportunities: Math.floor(2 + Math.random() * 8),
      status: i === 0 ? 'pending' : Math.random() > 0.1 ? 'completed' : 'failed',
    });
  }
  return records;
}

const dollarFormatter = (value: number) => `$${value}`;

export default function DashboardPage() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [copiedReferral, setCopiedReferral] = useState(false);
  const [scanSortKey, setScanSortKey] = useState<'date' | 'score' | 'opportunities'>('date');
  const [scanSortAsc, setScanSortAsc] = useState(false);
  const [scanFilterType, setScanFilterType] = useState('all');
  const [forecastRange, setForecastRange] = useState<'7d' | '30d'>('7d');

  const forecastData = useMemo(() => generateForecastData(), []);
  const scanHistory = useMemo(() => generateScanHistory(), []);

  const displayForecast = forecastRange === '7d' ? forecastData.slice(0, 7) : forecastData;

  const sortedScans = useMemo(() => {
    const filtered = scanFilterType === 'all'
      ? [...scanHistory]
      : scanHistory.filter((s) => s.type === scanFilterType);
    filtered.sort((a, b) => {
      const aVal = a[scanSortKey];
      const bVal = b[scanSortKey];
      if (typeof aVal === 'string' && typeof bVal === 'string') return scanSortAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      return scanSortAsc ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number);
    });
    return filtered;
  }, [scanHistory, scanSortKey, scanSortAsc, scanFilterType]);

  const handleCopyReferral = () => {
    navigator.clipboard.writeText('ON1ON-REF-' + (profile?.id?.slice(0, 6) || 'DEMO').toUpperCase());
    setCopiedReferral(true);
    setTimeout(() => setCopiedReferral(false), 2000);
  };

  const toggleSort = (key: 'date' | 'score' | 'opportunities') => {
    if (scanSortKey === key) setScanSortAsc(!scanSortAsc);
    else { setScanSortKey(key); setScanSortAsc(false); }
  };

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
          <p className="text-gray-500 mb-6">Please sign in to access your dashboard.</p>
          <button onClick={() => navigate('/login')} className="px-6 py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-colors">
            Sign In
          </button>
        </div>
      </div>
    );
  }

  const referralCode = 'ON1ON-REF-' + (profile?.id?.slice(0, 6) || 'DEMO').toUpperCase();

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />

      <main className={`transition-all duration-300 ${sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64'} p-4 sm:p-6 lg:p-8`}>
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Welcome back{profile?.truck_name ? `, ${profile.truck_name}` : ''}
          </h1>
          <p className="text-gray-500 mt-1">Here&apos;s your business intelligence overview</p>
        </div>

        {/* 1. Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Scans Used', value: '7 / 10', sub: 'This month', icon: <Scan size={20} />, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { label: 'Opportunities Found', value: '23', sub: '+5 this week', icon: <Target size={20} />, color: 'text-cyan-600', bg: 'bg-cyan-50' },
            { label: 'Efficiency Score', value: '87%', sub: 'Top quartile', icon: <TrendingUp size={20} />, color: 'text-violet-600', bg: 'bg-violet-50' },
            { label: 'Compliance Risks', value: '2', sub: 'Action needed', icon: <AlertTriangle size={20} />, color: 'text-amber-600', bg: 'bg-amber-50' },
          ].map((card) => (
            <div key={card.label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-500">{card.label}</span>
                <span className={`${card.bg} ${card.color} p-2 rounded-lg`}>{card.icon}</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
              <p className="text-xs text-gray-400 mt-1">{card.sub}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* 2. AI Alerts */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Zap size={20} className="text-amber-500" />
              <h2 className="text-lg font-bold text-gray-900">AI Revenue Alerts</h2>
              <span className="ml-auto text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">Live</span>
            </div>
            <div className="space-y-3">
              {[
                { title: 'Weekend Price Surge Opportunity', desc: 'Competitors raised Fri-Sun prices 12%. Match to gain $340/wk.', urgency: 'high' as const },
                { title: 'Event: Downtown Music Festival', desc: 'Expected 15k attendees Saturday. Top-3 vending slot still open.', urgency: 'high' as const },
                { title: 'Menu Gap Detected', desc: 'No vegan option — 22% of nearby searches include "vegan".', urgency: 'medium' as const },
                { title: 'Permit Renewal in 14 Days', desc: 'Clark County mobile vendor permit expires Jun 12.', urgency: 'low' as const },
              ].map((alert, i) => (
                <div key={i} className={`flex items-start gap-3 p-3 rounded-lg border ${
                  alert.urgency === 'high' ? 'border-red-100 bg-red-50/50' :
                  alert.urgency === 'medium' ? 'border-amber-100 bg-amber-50/50' :
                  'border-gray-100 bg-gray-50/50'
                }`}>
                  <div className={`mt-0.5 w-2 h-2 rounded-full shrink-0 ${
                    alert.urgency === 'high' ? 'bg-red-500' : alert.urgency === 'medium' ? 'bg-amber-500' : 'bg-gray-400'
                  }`} />
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{alert.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{alert.desc}</p>
                  </div>
                  <button className="ml-auto shrink-0 text-gray-400 hover:text-emerald-600">
                    <ArrowUpRight size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Upcoming Events */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Calendar size={20} className="text-cyan-500" />
              <h2 className="text-lg font-bold text-gray-900">Upcoming Events</h2>
            </div>
            <div className="space-y-3">
              {[
                { name: 'Fremont Street Live', date: 'Fri, Jun 6', score: 92, type: 'Music' },
                { name: 'Arts District Market', date: 'Sat, Jun 7', score: 88, type: 'Market' },
                { name: 'Downtown Food Fest', date: 'Fri, Jun 13', score: 85, type: 'Food' },
                { name: 'Henderson Night Market', date: 'Sat, Jun 14', score: 79, type: 'Night' },
              ].map((evt, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer">
                  <div className="w-10 h-10 bg-cyan-100 rounded-lg flex items-center justify-center">
                    <Star size={16} className="text-cyan-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{evt.name}</p>
                    <p className="text-xs text-gray-500">{evt.date} &middot; {evt.type}</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-sm font-bold ${evt.score >= 85 ? 'text-emerald-600' : 'text-amber-600'}`}>{evt.score}</span>
                    <p className="text-[10px] text-gray-400">score</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 4. Revenue Forecast */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp size={20} className="text-emerald-500" />
              <h2 className="text-lg font-bold text-gray-900">Revenue Forecast</h2>
            </div>
            <div className="flex bg-gray-100 rounded-lg p-1">
              {(['7d', '30d'] as const).map((r) => (
                <button key={r} onClick={() => setForecastRange(r)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${forecastRange === r ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
                  {r === '7d' ? '7 Day' : '30 Day'}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={displayForecast}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#9ca3af" />
              <YAxis tick={{ fontSize: 11 }} stroke="#9ca3af" tickFormatter={dollarFormatter} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: 12 }} />
              <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} fill="url(#colorRevenue)" name="Actual" />
              <Area type="monotone" dataKey="forecast" stroke="#06b6d4" strokeWidth={2} strokeDasharray="5 5" fill="url(#colorForecast)" name="Forecast" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* 5. Benchmark Widget */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Award size={20} className="text-violet-500" />
              <h2 className="text-lg font-bold text-gray-900">Benchmark</h2>
            </div>
            <div className="flex flex-col items-center py-4">
              <div className="relative w-32 h-32">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="#f3f4f6" strokeWidth="8" />
                  <circle cx="50" cy="50" r="42" fill="none" stroke="#8b5cf6" strokeWidth="8"
                    strokeDasharray={`${85 * 2.64} ${100 * 2.64}`} strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-gray-900">Top 15%</span>
                </div>
              </div>
              <p className="text-sm text-gray-500 mt-4 text-center">You outperform 85% of food truck operators in your area</p>
              <div className="mt-4 grid grid-cols-2 gap-3 w-full text-center">
                <div className="bg-gray-50 rounded-lg p-2">
                  <p className="text-xs text-gray-400">Revenue</p>
                  <p className="text-sm font-bold text-emerald-600">Top 12%</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-2">
                  <p className="text-xs text-gray-400">Efficiency</p>
                  <p className="text-sm font-bold text-cyan-600">Top 18%</p>
                </div>
              </div>
            </div>
          </div>

          {/* 6. AI Recommendations */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Lightbulb size={20} className="text-amber-500" />
              <h2 className="text-lg font-bold text-gray-900">AI Recommendations</h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                { title: 'Add a Breakfast Menu', impact: '+$1,200/mo', desc: 'Morning foot traffic near your top location is underserved.', tag: 'Revenue' },
                { title: 'Optimize Taco Pricing', impact: '+$340/mo', desc: 'Your street tacos are 18% below market. Raise to $4.50.', tag: 'Pricing' },
                { title: 'Book Henderson Farmers Market', impact: '+$800/mo', desc: 'Saturday slot available. 92 opportunity score.', tag: 'Location' },
                { title: 'Launch a Loyalty Program', impact: '+$500/mo', desc: 'Repeat customers spend 40% more. Simple punch card works.', tag: 'Growth' },
              ].map((rec, i) => (
                <div key={i} className="p-4 rounded-lg border border-gray-100 hover:border-emerald-200 hover:shadow-sm transition-all">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-gray-400 uppercase">{rec.tag}</span>
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">{rec.impact}</span>
                  </div>
                  <p className="text-sm font-semibold text-gray-900 mb-1">{rec.title}</p>
                  <p className="text-xs text-gray-500">{rec.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* 7. Scan Insights */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Brain size={20} className="text-indigo-500" />
              <h2 className="text-lg font-bold text-gray-900">Scan Insights</h2>
            </div>
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-indigo-50 border border-indigo-100">
                <p className="text-sm font-semibold text-indigo-900 mb-1">Pattern Detected: Weekend Revenue Spike</p>
                <p className="text-xs text-indigo-700">Your Fri-Sun revenue averages 35% higher. AI suggests extending hours on Fridays to capture early dinner traffic.</p>
              </div>
              <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-100">
                <p className="text-sm font-semibold text-emerald-900 mb-1">Trend: Beverage Margin Growth</p>
                <p className="text-xs text-emerald-700">Drink sales margin improved 8% over 30 days. Current pricing is optimal — maintain.</p>
              </div>
              <div className="p-4 rounded-lg bg-amber-50 border border-amber-100">
                <p className="text-sm font-semibold text-amber-900 mb-1">Anomaly: Tuesday Dip</p>
                <p className="text-xs text-amber-700">Tuesdays show 22% lower revenue than other weekdays. Consider a Taco Tuesday promo.</p>
              </div>
            </div>
          </div>

          {/* 8. Customer Success Panel */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Users size={20} className="text-emerald-500" />
              <h2 className="text-lg font-bold text-gray-900">Customer Success</h2>
            </div>
            <div className="space-y-4">
              {[
                { label: 'Revenue Target ($12k/mo)', progress: 72, value: '$8,640' },
                { label: 'Scans Completed', progress: 70, value: '7 / 10' },
                { label: 'Recommendations Applied', progress: 55, value: '11 / 20' },
                { label: 'Compliance Score', progress: 90, value: '90%' },
              ].map((item, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">{item.label}</span>
                    <span className="text-sm font-bold text-gray-900">{item.value}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        item.progress >= 80 ? 'bg-emerald-500' :
                        item.progress >= 50 ? 'bg-cyan-500' : 'bg-amber-500'
                      }`}
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 9. Referral Panel */}
        <div className="bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-xl p-6 mb-8 text-white">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Gift size={20} />
                <h2 className="text-lg font-bold">Refer & Earn</h2>
              </div>
              <p className="text-sm text-emerald-100">Share your referral code and earn 1 free month for each signup.</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="bg-white/20 backdrop-blur-sm rounded-lg px-4 py-2 font-mono text-sm tracking-wider">
                {referralCode}
              </div>
              <button onClick={handleCopyReferral} className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors" aria-label="Copy referral code">
                {copiedReferral ? <Check size={18} /> : <Copy size={18} />}
              </button>
              <button className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors" aria-label="Share referral code">
                <Share2 size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* 10. Scan History Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Clock size={20} className="text-gray-400" />
              <h2 className="text-lg font-bold text-gray-900">Scan History</h2>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <select value={scanFilterType} onChange={(e) => setScanFilterType(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-xs border border-gray-200 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                  <option value="all">All Types</option>
                  {['Revenue', 'Menu', 'Location', 'Compliance', 'Pricing'].map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  {([
                    { key: 'date' as const, label: 'Date' },
                    { key: null, label: 'Type' },
                    { key: 'score' as const, label: 'Score' },
                    { key: 'opportunities' as const, label: 'Opportunities' },
                    { key: null, label: 'Status' },
                  ] as const).map((col, i) => (
                    <th key={i} className="text-left py-3 px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                      {col.key ? (
                        <button onClick={() => toggleSort(col.key)} className="flex items-center gap-1 hover:text-gray-600">
                          {col.label}
                          {scanSortKey === col.key && (scanSortAsc ? <ChevronUp size={12} /> : <ChevronDown size={12} />)}
                        </button>
                      ) : col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sortedScans.map((scan) => (
                  <tr key={scan.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-3 text-gray-700">{scan.date}</td>
                    <td className="py-3 px-3">
                      <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded-full">{scan.type}</span>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`font-bold ${scan.score >= 80 ? 'text-emerald-600' : scan.score >= 60 ? 'text-amber-600' : 'text-red-500'}`}>
                        {scan.score}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-gray-700">{scan.opportunities}</td>
                    <td className="py-3 px-3">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                        scan.status === 'completed' ? 'bg-emerald-50 text-emerald-700' :
                        scan.status === 'pending' ? 'bg-amber-50 text-amber-700' :
                        'bg-red-50 text-red-700'
                      }`}>
                        {scan.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
