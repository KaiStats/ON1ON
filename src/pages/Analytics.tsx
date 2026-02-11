import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ROUTES } from '../lib/routes';
import { supabase } from '../lib/supabase';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  Calendar,
  Download,
  Filter,
  TrendingUp,
  DollarSign,
  MapPin,
  Cloud,
  UtensilsCrossed,
  ChevronDown,
  ArrowLeft,
  LogOut,
} from 'lucide-react';

interface RevenueData {
  date: string;
  revenue: number;
  location: string;
  weather: string;
  items_sold: any;
}

const COLORS = ['#00FF88', '#00D9FF', '#FF6B9D', '#FFC233', '#B968F0', '#FF5733'];

export default function Analytics() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState<'week' | 'month' | 'quarter' | 'year'>('month');
  const [revenueData, setRevenueData] = useState<RevenueData[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  useEffect(() => {
    loadAnalyticsData();
  }, [dateRange, selectedLocation]);

  const loadAnalyticsData = async () => {
    try {
      setLoading(true);

      let query = supabase
        .from('revenue_data')
        .select('*')
        .order('date', { ascending: true });

      if (selectedLocation !== 'all') {
        query = query.eq('location', selectedLocation);
      }

      const { data, error } = await query;

      if (error) throw error;

      if (data && data.length > 0) {
        setRevenueData(data);
      } else {
        generateSampleData();
      }
    } catch (error) {
      // Error loading analytics - use sample data
      generateSampleData();
    } finally {
      setLoading(false);
    }
  };

  const generateSampleData = () => {
    const locations = ['Fremont Street', 'Arts District', 'Downtown', 'Strip Area'];
    const weather = ['Sunny', 'Cloudy', 'Hot', 'Mild'];
    const daysInRange = dateRange === 'week' ? 7 : dateRange === 'month' ? 30 : dateRange === 'quarter' ? 90 : 365;

    const sampleData: RevenueData[] = [];
    const today = new Date();

    for (let i = daysInRange - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);

      const baseRevenue = 800 + Math.random() * 600;
      const weatherMultiplier = Math.random() * 0.3 + 0.85;
      const dayOfWeek = date.getDay();
      const weekendBonus = dayOfWeek === 0 || dayOfWeek === 6 ? 1.3 : 1.0;

      sampleData.push({
        date: date.toISOString().split('T')[0],
        revenue: Math.round(baseRevenue * weatherMultiplier * weekendBonus),
        location: locations[Math.floor(Math.random() * locations.length)],
        weather: weather[Math.floor(Math.random() * weather.length)],
        items_sold: {
          tacos: Math.floor(Math.random() * 50 + 30),
          burritos: Math.floor(Math.random() * 30 + 20),
          drinks: Math.floor(Math.random() * 40 + 25),
        },
      });
    }

    setRevenueData(sampleData);
  };

  const getLocationPerformance = () => {
    const locationTotals: { [key: string]: number } = {};

    revenueData.forEach((day) => {
      if (!locationTotals[day.location]) {
        locationTotals[day.location] = 0;
      }
      locationTotals[day.location] += day.revenue;
    });

    return Object.entries(locationTotals).map(([name, value]) => ({
      name,
      revenue: Math.round(value),
    }));
  };

  const getWeatherCorrelation = () => {
    const weatherTotals: { [key: string]: { total: number; count: number } } = {};

    revenueData.forEach((day) => {
      if (!weatherTotals[day.weather]) {
        weatherTotals[day.weather] = { total: 0, count: 0 };
      }
      weatherTotals[day.weather].total += day.revenue;
      weatherTotals[day.weather].count += 1;
    });

    return Object.entries(weatherTotals).map(([name, data]) => ({
      name,
      avgRevenue: Math.round(data.total / data.count),
    }));
  };

  const getMenuItemAnalysis = () => {
    const itemTotals: { [key: string]: number } = {};

    revenueData.forEach((day) => {
      if (day.items_sold) {
        Object.entries(day.items_sold).forEach(([item, count]) => {
          if (!itemTotals[item]) {
            itemTotals[item] = 0;
          }
          itemTotals[item] += count as number;
        });
      }
    });

    return Object.entries(itemTotals).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
    }));
  };

  const getTotalRevenue = () => {
    return revenueData.reduce((sum, day) => sum + day.revenue, 0);
  };

  const getAverageRevenue = () => {
    return revenueData.length > 0 ? getTotalRevenue() / revenueData.length : 0;
  };

  const getGrowthRate = () => {
    if (revenueData.length < 2) return 0;

    const firstHalf = revenueData.slice(0, Math.floor(revenueData.length / 2));
    const secondHalf = revenueData.slice(Math.floor(revenueData.length / 2));

    const firstHalfAvg = firstHalf.reduce((sum, d) => sum + d.revenue, 0) / firstHalf.length;
    const secondHalfAvg = secondHalf.reduce((sum, d) => sum + d.revenue, 0) / secondHalf.length;

    return ((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100;
  };

  const exportData = () => {
    const csv = [
      ['Date', 'Revenue', 'Location', 'Weather'],
      ...revenueData.map((d) => [d.date, d.revenue.toString(), d.location, d.weather]),
    ]
      .map((row) => row.join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-${dateRange}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalRevenue = getTotalRevenue();
  const avgRevenue = getAverageRevenue();
  const growthRate = getGrowthRate();

  const locations = Array.from(new Set(revenueData.map((d) => d.location)));

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] flex items-center justify-center">
        <div className="text-white text-xl">Loading analytics...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] text-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button
                onClick={() => navigate(ROUTES.DASHBOARD)}
                className="p-3 hover:bg-[#1a1a2e] rounded-lg transition min-w-[48px] min-h-[48px] flex items-center justify-center active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#00D9FF] focus:ring-offset-2 focus:ring-offset-black"
                aria-label="Go back"
              >
                <ArrowLeft size={24} />
              </button>
            <div>
              <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
              <p className="text-gray-400 mt-1">Performance insights and trends</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={exportData}
              className="flex items-center gap-2 px-4 py-3 bg-[#00FF88] text-black rounded-lg font-semibold hover:shadow-[0_0_20px_rgba(0,255,136,0.5)] transition min-h-[48px] active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#00FF88] focus:ring-offset-2 focus:ring-offset-black"
              aria-label="Export data to CSV"
            >
              <Download size={20} />
              <span className="hidden sm:inline">Export CSV</span>
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition min-h-[48px]"
              aria-label="Logout"
            >
              <LogOut size={18} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-[#1a1a2e] rounded-xl p-6 border border-[#00D9FF]/30 mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Filter size={20} className="text-[#00D9FF]" />
              <h2 className="text-xl font-bold">Filters</h2>
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="text-gray-400 hover:text-white transition"
            >
              <ChevronDown
                size={20}
                className={`transform transition ${showFilters ? 'rotate-180' : ''}`}
              />
            </button>
          </div>

          {showFilters && (
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-400 mb-2">
                  Date Range
                </label>
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value as any)}
                  className="w-full bg-[#0a0a0a] border border-[#00D9FF]/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#00FF88]"
                >
                  <option value="week">Last 7 Days</option>
                  <option value="month">Last 30 Days</option>
                  <option value="quarter">Last 90 Days</option>
                  <option value="year">Last Year</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-400 mb-2">
                  Location
                </label>
                <select
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-[#00D9FF]/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#00FF88]"
                >
                  <option value="all">All Locations</option>
                  {locations.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>

        {/* KPI Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl p-6 border border-[#00FF88]/30">
            <div className="flex items-center gap-2 text-[#00FF88] mb-2">
              <DollarSign size={20} />
              <span className="text-sm font-semibold">Total Revenue</span>
            </div>
            <div className="text-3xl font-bold">${totalRevenue.toLocaleString()}</div>
            <div className="text-xs text-gray-500 mt-1">Last {dateRange}</div>
          </div>

          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl p-6 border border-[#00D9FF]/30">
            <div className="flex items-center gap-2 text-[#00D9FF] mb-2">
              <Calendar size={20} />
              <span className="text-sm font-semibold">Avg Per Day</span>
            </div>
            <div className="text-3xl font-bold">${Math.round(avgRevenue).toLocaleString()}</div>
            <div className="text-xs text-gray-500 mt-1">Daily average</div>
          </div>

          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl p-6 border border-[#FF6B9D]/30">
            <div className="flex items-center gap-2 text-[#FF6B9D] mb-2">
              <TrendingUp size={20} />
              <span className="text-sm font-semibold">Growth Rate</span>
            </div>
            <div className="text-3xl font-bold">
              {growthRate > 0 ? '+' : ''}
              {growthRate.toFixed(1)}%
            </div>
            <div className="text-xs text-gray-500 mt-1">Period over period</div>
          </div>

          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl p-6 border border-[#FFC233]/30">
            <div className="flex items-center gap-2 text-[#FFC233] mb-2">
              <MapPin size={20} />
              <span className="text-sm font-semibold">Locations</span>
            </div>
            <div className="text-3xl font-bold">{locations.length}</div>
            <div className="text-xs text-gray-500 mt-1">Active spots</div>
          </div>
        </div>

        {/* Revenue Trend Chart */}
        <div className="bg-[#1a1a2e] rounded-xl p-6 border border-[#00D9FF]/30 mb-8">
          <h2 className="text-xl font-bold mb-6">Revenue Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="date" stroke="#888" />
              <YAxis stroke="#888" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1a1a2e',
                  border: '1px solid #00D9FF',
                  borderRadius: '8px',
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#00FF88"
                strokeWidth={2}
                dot={{ fill: '#00FF88' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Location Performance & Weather Correlation */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-[#1a1a2e] rounded-xl p-6 border border-[#00D9FF]/30">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <MapPin size={20} className="text-[#00D9FF]" />
              Location Performance
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={getLocationPerformance()}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="name" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1a1a2e',
                    border: '1px solid #00D9FF',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="revenue" fill="#00D9FF" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-[#1a1a2e] rounded-xl p-6 border border-[#00D9FF]/30">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Cloud size={20} className="text-[#00FF88]" />
              Weather Impact
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={getWeatherCorrelation()}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="name" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1a1a2e',
                    border: '1px solid #00D9FF',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="avgRevenue" fill="#00FF88" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Menu Item Analysis */}
        <div className="bg-[#1a1a2e] rounded-xl p-6 border border-[#00D9FF]/30">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <UtensilsCrossed size={20} className="text-[#FF6B9D]" />
            Menu Item Sales
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={getMenuItemAnalysis()}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(entry) => `${entry.name}: ${entry.value}`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {getMenuItemAnalysis().map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
