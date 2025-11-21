import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import {
  Brain,
  TrendingUp,
  Bell,
  Calendar,
  MapPin,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  Settings,
  RefreshCw,
  Zap,
} from 'lucide-react';

interface Opportunity {
  id: string;
  opportunity_type: string;
  title: string;
  description: string;
  location: string;
  event_date: string;
  predicted_revenue: number;
  confidence_score: number;
  priority: string;
  status: string;
  requirements: any;
  created_at: string;
}

interface Alert {
  id: string;
  alert_type: string;
  severity: string;
  title: string;
  message: string;
  action_required: string;
  action_url: string;
  trigger_date: string;
  alert_date: string;
  is_read: boolean;
  created_at: string;
}

export default function SIDashboard() {
  const { user } = useAuth();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'opportunities' | 'alerts'>('opportunities');

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load opportunities
      const { data: opps, error: oppsError } = await supabase
        .from('si_opportunities')
        .select('*')
        .eq('user_id', user?.id)
        .eq('status', 'pending')
        .order('event_date', { ascending: true })
        .limit(10);

      if (oppsError) throw oppsError;
      setOpportunities(opps || []);

      // Load alerts
      const { data: alertsData, error: alertsError } = await supabase
        .from('si_alerts')
        .select('*')
        .eq('user_id', user?.id)
        .eq('is_dismissed', false)
        .order('alert_date', { ascending: true })
        .limit(20);

      if (alertsError) throw alertsError;
      setAlerts(alertsData || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAlertRead = async (alertId: string) => {
    try {
      await supabase
        .from('si_alerts')
        .update({ is_read: true })
        .eq('id', alertId);

      setAlerts(alerts.map(a => a.id === alertId ? { ...a, is_read: true } : a));
    } catch (error) {
      console.error('Error marking alert as read:', error);
    }
  };

  const acceptOpportunity = async (opportunityId: string) => {
    try {
      await supabase
        .from('si_opportunities')
        .update({ status: 'accepted' })
        .eq('id', opportunityId);

      setOpportunities(opportunities.filter(o => o.id !== opportunityId));
    } catch (error) {
      console.error('Error accepting opportunity:', error);
    }
  };

  const rejectOpportunity = async (opportunityId: string) => {
    try {
      await supabase
        .from('si_opportunities')
        .update({ status: 'rejected' })
        .eq('id', opportunityId);

      setOpportunities(opportunities.filter(o => o.id !== opportunityId));
    } catch (error) {
      console.error('Error rejecting opportunity:', error);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-[#FF006E] border-[#FF006E]';
      case 'medium':
        return 'text-[#FF6B35] border-[#FF6B35]';
      case 'low':
        return 'text-[#00FF88] border-[#00FF88]';
      default:
        return 'text-gray-400 border-gray-400';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-[#FF006E]/20 border-[#FF006E] text-[#FF006E]';
      case 'warning':
        return 'bg-[#FF6B35]/20 border-[#FF6B35] text-[#FF6B35]';
      case 'info':
        return 'bg-[#00D9FF]/20 border-[#00D9FF] text-[#00D9FF]';
      default:
        return 'bg-gray-700/20 border-gray-600 text-gray-400';
    }
  };

  const unreadAlertsCount = alerts.filter(a => !a.is_read).length;
  const totalPredictedRevenue = opportunities.reduce((sum, o) => sum + o.predicted_revenue, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 text-[#00FF88] animate-spin mx-auto mb-4" />
          <p className="text-gray-300">Loading S.I. Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] rounded-xl">
              <Brain className="w-8 h-8 text-black" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white">S.I. Dashboard</h1>
              <p className="text-gray-400">Synthetic Intelligence Revenue Optimization</p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/30 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="text-[#00FF88]" size={24} />
                <span className="text-gray-400 text-sm">Opportunities</span>
              </div>
              <div className="text-3xl font-bold text-white">{opportunities.length}</div>
              <div className="text-[#00FF88] text-xs mt-1">Active</div>
            </div>

            <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00D9FF]/30 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <Bell className="text-[#00D9FF]" size={24} />
                <span className="text-gray-400 text-sm">Alerts</span>
              </div>
              <div className="text-3xl font-bold text-white">{unreadAlertsCount}</div>
              <div className="text-[#00D9FF] text-xs mt-1">Unread</div>
            </div>

            <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#FF6B35]/30 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <DollarSign className="text-[#FF6B35]" size={24} />
                <span className="text-gray-400 text-sm">Predicted Revenue</span>
              </div>
              <div className="text-3xl font-bold text-white">${totalPredictedRevenue.toLocaleString()}</div>
              <div className="text-[#FF6B35] text-xs mt-1">Next 30 days</div>
            </div>

            <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/30 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <Zap className="text-[#00FF88]" size={24} />
                <span className="text-gray-400 text-sm">S.I. Status</span>
              </div>
              <div className="text-xl font-bold text-[#00FF88]">ACTIVE</div>
              <div className="text-gray-400 text-xs mt-1">Monitoring 9 sources</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setActiveTab('opportunities')}
            className={`px-6 py-3 rounded-lg font-bold transition-all ${
              activeTab === 'opportunities'
                ? 'bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black'
                : 'bg-[#1a1a2e] text-gray-400 border border-[#00D9FF]/30'
            }`}
          >
            <div className="flex items-center gap-2">
              <TrendingUp size={20} />
              <span>Opportunities</span>
              <span className="px-2 py-0.5 bg-black/30 rounded-full text-xs">
                {opportunities.length}
              </span>
            </div>
          </button>

          <button
            onClick={() => setActiveTab('alerts')}
            className={`px-6 py-3 rounded-lg font-bold transition-all ${
              activeTab === 'alerts'
                ? 'bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black'
                : 'bg-[#1a1a2e] text-gray-400 border border-[#00D9FF]/30'
            }`}
          >
            <div className="flex items-center gap-2">
              <Bell size={20} />
              <span>Alerts</span>
              {unreadAlertsCount > 0 && (
                <span className="px-2 py-0.5 bg-[#FF006E] rounded-full text-xs text-white">
                  {unreadAlertsCount}
                </span>
              )}
            </div>
          </button>

          <button
            onClick={loadData}
            className="ml-auto px-6 py-3 bg-[#1a1a2e] text-gray-300 border border-[#00D9FF]/30 rounded-lg hover:border-[#00FF88]/50 transition-all font-semibold"
          >
            <div className="flex items-center gap-2">
              <RefreshCw size={20} />
              <span>Refresh</span>
            </div>
          </button>
        </div>

        {/* Opportunities Tab */}
        {activeTab === 'opportunities' && (
          <div className="space-y-4">
            {opportunities.length === 0 ? (
              <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00D9FF]/30 rounded-xl p-12 text-center">
                <Brain className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">No Active Opportunities</h3>
                <p className="text-gray-400">S.I. is monitoring... Check back soon for revenue opportunities!</p>
              </div>
            ) : (
              opportunities.map((opp) => (
                <div
                  key={opp.id}
                  className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00D9FF]/30 rounded-xl p-6 hover:border-[#00FF88]/50 transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-white">{opp.title}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getPriorityColor(opp.priority)}`}>
                          {opp.priority.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-gray-400 mb-4">{opp.description}</p>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div className="flex items-center gap-2">
                          <MapPin className="text-[#00D9FF]" size={18} />
                          <span className="text-gray-300 text-sm">{opp.location}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="text-[#00FF88]" size={18} />
                          <span className="text-gray-300 text-sm">
                            {new Date(opp.event_date).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <DollarSign className="text-[#FF6B35]" size={18} />
                          <span className="text-[#00FF88] font-bold text-sm">
                            ${opp.predicted_revenue.toLocaleString()} predicted
                          </span>
                        </div>
                      </div>

                      {opp.requirements && (
                        <div className="bg-[#0a0a0a]/50 border border-[#00D9FF]/20 rounded-lg p-4 mb-4">
                          <h4 className="text-white font-semibold mb-2 flex items-center gap-2">
                            <FileText size={16} className="text-[#00D9FF]" />
                            Requirements
                          </h4>
                          {opp.requirements.permits_needed && (
                            <div className="mb-2">
                              <span className="text-gray-400 text-sm">Permits: </span>
                              <span className="text-gray-300 text-sm">
                                {opp.requirements.permits_needed.join(', ')}
                              </span>
                            </div>
                          )}
                          {opp.requirements.pricing_strategy && (
                            <div>
                              <span className="text-gray-400 text-sm">Strategy: </span>
                              <span className="text-gray-300 text-sm">{opp.requirements.pricing_strategy}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => acceptOpportunity(opp.id)}
                      className="flex-1 py-3 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold rounded-lg hover:shadow-[0_0_30px_rgba(0,255,136,0.6)] transition-all"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <CheckCircle size={20} />
                        <span>Accept & Prepare</span>
                      </div>
                    </button>
                    <button
                      onClick={() => rejectOpportunity(opp.id)}
                      className="px-6 py-3 bg-[#0a0a0a] text-gray-400 border border-gray-700 rounded-lg hover:border-[#FF006E] hover:text-[#FF006E] transition-all font-semibold"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Alerts Tab */}
        {activeTab === 'alerts' && (
          <div className="space-y-4">
            {alerts.length === 0 ? (
              <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00D9FF]/30 rounded-xl p-12 text-center">
                <Bell className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">No Active Alerts</h3>
                <p className="text-gray-400">You're all caught up!</p>
              </div>
            ) : (
              alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border rounded-xl p-6 transition-all ${
                    alert.is_read ? 'opacity-60' : ''
                  } ${getSeverityColor(alert.severity)}`}
                  onClick={() => !alert.is_read && markAlertRead(alert.id)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <AlertTriangle className={alert.severity === 'critical' ? 'text-[#FF006E]' : 'text-[#FF6B35]'} size={24} />
                      <div>
                        <h3 className="text-lg font-bold text-white">{alert.title}</h3>
                        <p className="text-gray-400 text-sm">
                          <Clock size={14} className="inline mr-1" />
                          {new Date(alert.alert_date).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${getSeverityColor(alert.severity)}`}>
                      {alert.severity.toUpperCase()}
                    </span>
                  </div>

                  <p className="text-gray-300 mb-4">{alert.message}</p>

                  {alert.action_required && (
                    <div className="bg-[#0a0a0a]/50 rounded-lg p-3 mb-3">
                      <span className="text-[#00FF88] font-semibold text-sm">Action Required: </span>
                      <span className="text-gray-300 text-sm">{alert.action_required}</span>
                    </div>
                  )}

                  {alert.action_url && (
                    <button
                      onClick={() => window.location.href = alert.action_url}
                      className="w-full py-2 bg-gradient-to-r from-[#00D9FF] to-[#00FF88] text-black font-bold rounded-lg hover:shadow-[0_0_20px_rgba(0,217,255,0.4)] transition-all"
                    >
                      Take Action
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
