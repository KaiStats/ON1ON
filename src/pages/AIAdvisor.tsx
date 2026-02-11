import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ROUTES } from '../lib/routes';
import { supabase } from '../lib/supabase';
import RevenueAlert, { Alert } from '../components/RevenueAlert';
import { toastError } from '../lib/toastUtils';
import {
  ArrowLeft,
  Sparkles,
  TrendingUp,
  Filter,
  BarChart3,
  RefreshCw,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Clock,
  DollarSign,
  LogOut,
} from 'lucide-react';

type FilterType = 'all' | 'pricing' | 'location' | 'permit' | 'event' | 'violation' | 'weather' | 'competition' | 'menu' | 'staffing';
type StatusFilter = 'all' | 'new' | 'viewed' | 'acted_on';

export default function AIAdvisor() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<'priority' | 'impact' | 'date'>('priority');
  const [refreshing, setRefreshing] = useState(false);

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  useEffect(() => {
    loadAlerts();
  }, [user]);

  const loadAlerts = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('ai_revenue_alerts')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setAlerts(data || []);
    } catch (error) {
      console.error('Error loading alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadAlerts();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleStatusChange = async (alertId: string, newStatus: Alert['status']) => {
    try {
      const { error } = await supabase
        .from('ai_revenue_alerts')
        .update({ status: newStatus })
        .eq('id', alertId);

      if (error) throw error;

      setAlerts(alerts.map(alert =>
        alert.id === alertId ? { ...alert, status: newStatus } : alert
      ));
    } catch (error) {
      console.error('Error updating alert status:', error);
      toastError('Failed to update alert status. Please try again.');
    }
  };

  const handleDismiss = async (alertId: string) => {
    try {
      const { error } = await supabase
        .from('ai_revenue_alerts')
        .update({ status: 'dismissed' })
        .eq('id', alertId);

      if (error) throw error;

      setAlerts(alerts.filter(alert => alert.id !== alertId));
    } catch (error) {
      console.error('Error dismissing alert:', error);
      toastError('Failed to dismiss alert. Please try again.');
    }
  };

  const filteredAlerts = alerts
    .filter(alert => {
      if (filterType !== 'all' && alert.alert_type !== filterType) return false;
      if (statusFilter !== 'all' && alert.status !== statusFilter) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'priority') return b.priority - a.priority;
      if (sortBy === 'impact') return b.impact_amount - a.impact_amount;
      if (sortBy === 'date') {
        return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
      }
      return 0;
    });

  const totalPotentialImpact = filteredAlerts
    .filter(a => a.status !== 'acted_on')
    .reduce((sum, alert) => sum + alert.impact_amount, 0);

  const stats = {
    total: alerts.length,
    new: alerts.filter(a => a.status === 'new').length,
    actedOn: alerts.filter(a => a.status === 'acted_on').length,
    highPriority: alerts.filter(a => a.priority >= 4 && a.status !== 'acted_on').length,
  };

  const filterButtons: { value: FilterType; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'pricing', label: 'Pricing' },
    { value: 'location', label: 'Location' },
    { value: 'event', label: 'Events' },
    { value: 'permit', label: 'Permits' },
    { value: 'violation', label: 'Violations' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] text-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate(ROUTES.DASHBOARD)}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition"
          >
            <ArrowLeft size={20} />
            <span>Back to Dashboard</span>
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-gradient-to-r from-[#00FF88] to-[#00D9FF] rounded-xl p-3">
              <Sparkles size={32} className="text-black" />
            </div>
            <div>
              <h1 className="text-4xl font-black bg-gradient-to-r from-[#00FF88] to-[#00D9FF] bg-clip-text text-transparent">
                AI-Powered Business Advisor
              </h1>
              <p className="text-gray-400 mt-1">
                AI-powered opportunities to maximize your revenue
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl p-5 border border-[#00D9FF]/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-400 text-sm">Total Alerts</span>
                <AlertCircle size={20} className="text-[#00D9FF]" />
              </div>
              <div className="text-3xl font-black text-white">{stats.total}</div>
            </div>

            <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl p-5 border border-[#FF006E]/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-400 text-sm">New</span>
                <Clock size={20} className="text-[#FF006E]" />
              </div>
              <div className="text-3xl font-black text-white">{stats.new}</div>
            </div>

            <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl p-5 border border-[#00FF88]/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-400 text-sm">Completed</span>
                <CheckCircle2 size={20} className="text-[#00FF88]" />
              </div>
              <div className="text-3xl font-black text-white">{stats.actedOn}</div>
            </div>

            <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl p-5 border border-[#FFD60A]/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-400 text-sm">Potential Revenue</span>
                <DollarSign size={20} className="text-[#FFD60A]" />
              </div>
              <div className="text-2xl font-black bg-gradient-to-r from-[#00FF88] to-[#00D9FF] bg-clip-text text-transparent">
                ${totalPotentialImpact.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl border border-[#00D9FF]/30 p-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2">
              <Filter size={20} className="text-[#00D9FF]" />
              <span className="font-bold text-white">Filters</span>
            </div>

            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 bg-[#00D9FF]/20 text-[#00D9FF] font-semibold rounded-lg hover:bg-[#00D9FF]/30 transition disabled:opacity-50"
            >
              <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 mb-2 block">Alert Type</label>
              <div className="flex flex-wrap gap-2">
                {filterButtons.map(btn => (
                  <button
                    key={btn.value}
                    onClick={() => setFilterType(btn.value)}
                    className={`px-4 py-2 rounded-lg font-semibold transition ${
                      filterType === btn.value
                        ? 'bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black'
                        : 'bg-[#0a0a0a] text-gray-400 hover:text-white border border-[#00D9FF]/30'
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Status</label>
                <div className="flex flex-wrap gap-2">
                  {(['all', 'new', 'acted_on'] as StatusFilter[]).map(status => (
                    <button
                      key={status}
                      onClick={() => setStatusFilter(status)}
                      className={`px-4 py-2 rounded-lg font-semibold transition ${
                        statusFilter === status
                          ? 'bg-[#00D9FF]/30 text-[#00D9FF] border-2 border-[#00D9FF]'
                          : 'bg-[#0a0a0a] text-gray-400 hover:text-white border border-[#00D9FF]/30'
                      }`}
                    >
                      {status === 'all' ? 'All' : status === 'new' ? 'New' : 'Completed'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm text-gray-400 mb-2 block">Sort By</label>
                <div className="flex flex-wrap gap-2">
                  {(['priority', 'impact', 'date'] as const).map(sort => (
                    <button
                      key={sort}
                      onClick={() => setSortBy(sort)}
                      className={`px-4 py-2 rounded-lg font-semibold transition ${
                        sortBy === sort
                          ? 'bg-[#00FF88]/30 text-[#00FF88] border-2 border-[#00FF88]'
                          : 'bg-[#0a0a0a] text-gray-400 hover:text-white border border-[#00D9FF]/30'
                      }`}
                    >
                      {sort === 'priority' ? 'Priority' : sort === 'impact' ? 'Impact' : 'Date'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 size={48} className="text-[#00D9FF] animate-spin mb-4" />
            <p className="text-gray-400">Loading AI recommendations...</p>
          </div>
        ) : filteredAlerts.length === 0 ? (
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl border border-[#00D9FF]/30 p-12 text-center">
            <div className="bg-[#00D9FF]/10 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
              <Sparkles size={40} className="text-[#00D9FF]" />
            </div>
            <h3 className="text-2xl font-bold mb-2 text-white">No Alerts Yet</h3>
            <p className="text-gray-400 mb-6 max-w-md mx-auto">
              {filterType !== 'all' || statusFilter !== 'all'
                ? 'No alerts match your current filters. Try adjusting your filters.'
                : 'Our AI is analyzing your business. Check back soon for personalized revenue opportunities!'}
            </p>
            {(filterType !== 'all' || statusFilter !== 'all') && (
              <button
                onClick={() => {
                  setFilterType('all');
                  setStatusFilter('all');
                }}
                className="px-6 py-3 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold rounded-lg hover:shadow-[0_0_30px_rgba(0,255,136,0.5)] transition"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">
                {filteredAlerts.length} {filteredAlerts.length === 1 ? 'Alert' : 'Alerts'}
              </h2>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <TrendingUp size={16} className="text-[#00FF88]" />
                <span>
                  <span className="text-[#00FF88] font-bold">
                    ${totalPotentialImpact.toLocaleString()}
                  </span>{' '}
                  potential revenue
                </span>
              </div>
            </div>

            {filteredAlerts.map(alert => (
              <RevenueAlert
                key={alert.id}
                alert={alert}
                onStatusChange={handleStatusChange}
                onDismiss={handleDismiss}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
