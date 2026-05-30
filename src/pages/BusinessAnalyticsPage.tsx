import { useState, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import {
  LayoutDashboard, BarChart3, MapPin, UtensilsCrossed, Shield, Calendar,
  Brain, DollarSign, ClipboardList, FileBarChart, TrendingUp, TrendingDown,
  Download, Filter, ChevronDown, ArrowLeft, LogOut, Zap, Lock, Menu, X,
} from 'lucide-react';

interface RevenueDataPoint {
  date: string;
  revenue: number;
  prevRevenue: number;
}

interface MenuItemPerformance {
  name: string;
  revenue: number;
  quantity: number;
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

const LOCATIONS = ['All Locations', 'Fremont Street', 'Arts District', 'Downtown', 'Strip Area', 'Henderson'];

function generateRevenueTrend(days: number): RevenueDataPoint[] {
  const data: RevenueDataPoint[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dayOfWeek = d.getDay();
    const weekend = dayOfWeek === 0 || dayOfWeek === 6 ? 1.3 : 1;
    const base = 850 + Math.sin(i / 5) * 150;
    data.push({
      date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      revenue: Math.round(base * weekend + Math.random() * 200),
      prevRevenue: Math.round((base * 0.88) * weekend + Math.random() * 180),
    });
  }
  return data;
}

function generateMenuPerformance(): MenuItemPerformance[] {
  return [
    { name: 'Street Tacos', revenue: 4820, quantity: 1205 },
    { name: 'Loaded Nachos', revenue: 3650, quantity: 730 },
    { name: 'Burritos', revenue: 3200, quantity: 640 },
    { name: 'Quesadillas', revenue: 2800, quantity: 700 },
    { name: 'Agua Fresca', revenue: 2100, quantity: 1050 },
    { name: 'Elote', revenue: 1750, quantity: 580 },
    { name: 'Churros', revenue: 1400, quantity: 560 },
    { name: 'Horchata', revenue: 1200, quantity: 600 },
  ];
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

const dollarFormatter = (value: number) => `$${value}`;

export default function BusinessAnalyticsPage() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [selectedLocation, setSelectedLocation] = useState('All Locations');
  const [showCompare, setShowCompare] = useState(false);

  const revenueData = useMemo(() => {
    const days = { '7d': 7, '30d': 30, '90d': 90, '1y': 365 }[dateRange];
    return generateRevenueTrend(days);
  }, [dateRange]);
  const menuPerformance = useMemo(() => generateMenuPerformance(), []);

  const totalRevenue = revenueData.reduce((sum, d) => sum + d.revenue, 0);
  const avgDailyRevenue = Math.round(totalRevenue / revenueData.length);
  const prevTotalRevenue = revenueData.reduce((sum, d) => sum + d.prevRevenue, 0);
  const revenueChange = ((totalRevenue - prevTotalRevenue) / prevTotalRevenue * 100).toFixed(1);

  const topItem = menuPerformance.reduce((a, b) => a.revenue > b.revenue ? a : b);
  const worstItem = menuPerformance.reduce((a, b) => a.revenue < b.revenue ? a : b);

  const handleDownloadReport = () => {
    const lines = [
      'ON1ON.Live - Business Analytics Report',
      `Generated: ${new Date().toLocaleDateString()}`,
      `Period: ${dateRange}`,
      `Location: ${selectedLocation}`,
      '',
      '--- KPI Summary ---',
      `Total Revenue: $${totalRevenue.toLocaleString()}`,
      `Avg Daily Revenue: $${avgDailyRevenue.toLocaleString()}`,
      `Top Item: ${topItem.name} ($${topItem.revenue.toLocaleString()})`,
      `Growth vs Prior Period: ${revenueChange}%`,
      '',
      '--- Menu Performance ---',
      ...menuPerformance.map((m) => `${m.name}: $${m.revenue.toLocaleString()} (${m.quantity} sold)`),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-report-${dateRange}-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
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
          <p className="text-gray-500 mb-6">Please sign in to access Business Analytics.</p>
          <button onClick={() => navigate('/login')} className="px-6 py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-colors">
            Sign In
          </button>
        </div>
      </div>
    );
  }

  const planTier = (profile as Record<string, unknown>)?.subscription_tier as string | undefined;
  if (planTier === 'free') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
        <main className={`transition-all duration-300 ${sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64'} p-4 sm:p-6 lg:p-8`}>
          <div className="max-w-lg mx-auto mt-20 bg-white rounded-2xl shadow-lg p-8 text-center">
            <Lock size={48} className="mx-auto text-gray-300 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Pro+ Plan Required</h2>
            <p className="text-gray-500 mb-6">Business Analytics is available on Pro and Enterprise plans. Upgrade to unlock detailed revenue insights, menu performance tracking, and downloadable reports.</p>
            <button onClick={() => navigate('/pricing')} className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white rounded-lg font-semibold hover:shadow-lg transition-all">
              View Plans
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />

      <main className={`transition-all duration-300 ${sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64'} p-4 sm:p-6 lg:p-8`}>
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/dashboard-v2')} className="p-2 hover:bg-gray-100 rounded-lg transition-colors" aria-label="Back to dashboard">
              <ArrowLeft size={20} className="text-gray-500" />
            </button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Business Analytics</h1>
              <p className="text-gray-500 text-sm mt-0.5">Deep performance insights for your operation</p>
            </div>
          </div>
          <button onClick={handleDownloadReport}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg font-semibold text-sm hover:bg-emerald-700 transition-colors">
            <Download size={16} /> Download Report
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-gray-500">
            <Filter size={16} />
            <span className="text-sm font-medium">Filters</span>
          </div>
          <div className="flex bg-gray-100 rounded-lg p-1">
            {(['7d', '30d', '90d', '1y'] as const).map((r) => (
              <button key={r} onClick={() => setDateRange(r)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                  dateRange === r ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}>
                {r === '7d' ? '7 Days' : r === '30d' ? '30 Days' : r === '90d' ? '90 Days' : '1 Year'}
              </button>
            ))}
          </div>
          <div className="relative">
            <select value={selectedLocation} onChange={(e) => setSelectedLocation(e.target.value)}
              className="pl-3 pr-8 py-1.5 text-xs border border-gray-200 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 appearance-none">
              {LOCATIONS.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
            </select>
            <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
          <button onClick={() => setShowCompare(!showCompare)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
              showCompare ? 'border-emerald-300 bg-emerald-50 text-emerald-700' : 'border-gray-200 text-gray-500 hover:text-gray-700'
            }`}>
            Compare Periods
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-500">Total Revenue</span>
              <span className="bg-emerald-50 text-emerald-600 p-2 rounded-lg"><DollarSign size={18} /></span>
            </div>
            <p className="text-2xl font-bold text-gray-900">${totalRevenue.toLocaleString()}</p>
            <div className="flex items-center gap-1 mt-1">
              {Number(revenueChange) >= 0
                ? <TrendingUp size={14} className="text-emerald-500" />
                : <TrendingDown size={14} className="text-red-500" />}
              <span className={`text-xs font-medium ${Number(revenueChange) >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {revenueChange}% vs prior
              </span>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-500">Avg Daily Revenue</span>
              <span className="bg-cyan-50 text-cyan-600 p-2 rounded-lg"><BarChart3 size={18} /></span>
            </div>
            <p className="text-2xl font-bold text-gray-900">${avgDailyRevenue.toLocaleString()}</p>
            <p className="text-xs text-gray-400 mt-1">Per operating day</p>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-500">Top Performing</span>
              <span className="bg-violet-50 text-violet-600 p-2 rounded-lg"><TrendingUp size={18} /></span>
            </div>
            <p className="text-xl font-bold text-gray-900">{topItem.name}</p>
            <p className="text-xs text-gray-400 mt-1">${topItem.revenue.toLocaleString()} revenue</p>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-500">Needs Attention</span>
              <span className="bg-amber-50 text-amber-600 p-2 rounded-lg"><TrendingDown size={18} /></span>
            </div>
            <p className="text-xl font-bold text-gray-900">{worstItem.name}</p>
            <p className="text-xs text-gray-400 mt-1">${worstItem.revenue.toLocaleString()} revenue</p>
          </div>
        </div>

        {/* Revenue Trends Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Revenue Trends</h2>
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#9ca3af" />
              <YAxis tick={{ fontSize: 11 }} stroke="#9ca3af" tickFormatter={dollarFormatter} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: 12 }} />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} dot={false} name="Current Period" />
              {showCompare && (
                <Line type="monotone" dataKey="prevRevenue" stroke="#9ca3af" strokeWidth={2} strokeDasharray="5 5" dot={false} name="Previous Period" />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Menu Performance */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Menu Performance — Top Items by Revenue</h2>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={menuPerformance} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" tick={{ fontSize: 11 }} stroke="#9ca3af" tickFormatter={dollarFormatter} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} stroke="#9ca3af" width={100} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: 12 }} />
              <Bar dataKey="revenue" fill="#10b981" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Period Comparison Table */}
        {showCompare && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Period Comparison</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-3 px-3 text-xs font-semibold text-gray-400 uppercase">Metric</th>
                    <th className="text-right py-3 px-3 text-xs font-semibold text-gray-400 uppercase">This Period</th>
                    <th className="text-right py-3 px-3 text-xs font-semibold text-gray-400 uppercase">Last Period</th>
                    <th className="text-right py-3 px-3 text-xs font-semibold text-gray-400 uppercase">Change</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { metric: 'Total Revenue', current: totalRevenue, prev: prevTotalRevenue },
                    { metric: 'Avg Daily', current: avgDailyRevenue, prev: Math.round(prevTotalRevenue / revenueData.length) },
                    { metric: 'Peak Day', current: Math.max(...revenueData.map((d) => d.revenue)), prev: Math.max(...revenueData.map((d) => d.prevRevenue)) },
                  ].map((row) => {
                    const pctChange = ((row.current - row.prev) / row.prev * 100).toFixed(1);
                    return (
                      <tr key={row.metric} className="border-b border-gray-50">
                        <td className="py-3 px-3 font-medium text-gray-700">{row.metric}</td>
                        <td className="py-3 px-3 text-right font-bold text-gray-900">${row.current.toLocaleString()}</td>
                        <td className="py-3 px-3 text-right text-gray-500">${row.prev.toLocaleString()}</td>
                        <td className={`py-3 px-3 text-right font-bold ${Number(pctChange) >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                          {Number(pctChange) >= 0 ? '+' : ''}{pctChange}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
