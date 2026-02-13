import { useState, useEffect, memo, useCallback, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import {
  TrendingUp,
  AlertTriangle,
  Zap,
  X,
  ChevronRight,
  DollarSign,
  Users,
  Clock,
  CheckCircle,
  ExternalLink
} from 'lucide-react';
import Modal from './Modal';

interface CompetitiveAlert {
  alert_id: string;
  alert_type: string;
  priority: number;
  title: string;
  message: string;
  action_text: string;
  action_context: string;
  impact_monthly: number;
  impact_annual: number;
  status: string;
  data: {
    competitors?: number;
    average_price?: number;
    current_market_trend?: string;
    confidence_score?: number;
  };
  created_at: string;
}

interface CompetitiveAlertProps {
  onActedOn?: () => void;
}

function CompetitiveAlert({ onActedOn }: CompetitiveAlertProps) {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<CompetitiveAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState<CompetitiveAlert | null>(null);
  const [acting, setActing] = useState(false);

  useEffect(() => {
    if (user) {
      loadAlerts();
    }
  }, [user]);

  const loadAlerts = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase.rpc('get_user_competitive_alerts', {
        p_user_id: user.id
      } as any);

      if (error) throw error;

      setAlerts(data || []);
    } catch (error) {
      // Error loading competitive alerts - silent fail
    } finally {
      setLoading(false);
    }
  };

  const handleActOn = useCallback(async (alertId: string) => {
    if (!user || acting) return;

    setActing(true);

    try {
      const { error } = await supabase.rpc('act_on_competitive_alert', {
        p_user_id: user.id,
        p_alert_id: alertId
      } as any);

      if (error) throw error;

      await loadAlerts();

      if (onActedOn) {
        onActedOn();
      }

      setSelectedAlert(null);
    } catch (error) {
      // Error acting on alert - silent fail
    } finally {
      setActing(false);
    }
  }, [user, onActedOn]);

  const handleDismiss = useCallback(async (alertId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase.rpc('dismiss_competitive_alert', {
        p_user_id: user.id,
        p_alert_id: alertId
      } as any);

      if (error) throw error;

      await loadAlerts();
    } catch (error) {
      // Error dismissing alert - silent fail
    }
  }, [user]);

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'price_movement':
        return <TrendingUp size={24} />;
      case 'opportunity':
        return <Zap size={24} />;
      case 'threat':
        return <AlertTriangle size={24} />;
      default:
        return <DollarSign size={24} />;
    }
  };

  const getAlertColor = (priority: number) => {
    if (priority >= 5) return 'from-red-500 to-orange-500';
    if (priority >= 4) return 'from-[#FFD60A] to-[#FFA500]';
    if (priority >= 3) return 'from-[#00D9FF] to-[#00FF88]';
    return 'from-gray-600 to-gray-700';
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
    return 'Over a week ago';
  };

  const topAlert = useMemo(() => alerts[0], [alerts]);

  if (loading || alerts.length === 0) {
    return null;
  }

  return (
    <>
      {/* Primary Alert Banner */}
      <div
        className="relative bg-gradient-to-r from-red-500/20 via-orange-500/20 to-yellow-500/20 border-2 border-red-500/50 rounded-2xl p-4 sm:p-6 cursor-pointer hover:border-red-500 transition-all overflow-hidden group"
        onClick={() => setSelectedAlert(topAlert)}
      >
        {/* Animated pulse effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-red-500/0 via-red-500/20 to-red-500/0 animate-pulse" />

        {/* Urgency indicator */}
        <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-black px-3 py-1 rounded-full flex items-center gap-1 animate-pulse">
          <Clock size={12} />
          URGENT
        </div>

        <div className="relative z-10">
          <div className="flex items-start gap-4">
            {/* Icon */}
            <div className={`flex-shrink-0 rounded-xl p-3 bg-gradient-to-br ${getAlertColor(topAlert.priority)}`}>
              <div className="text-black">
                {getAlertIcon(topAlert.alert_type)}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-4 mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                      Market Alert
                    </span>
                    <span className="text-xs text-gray-500">
                      {getTimeAgo(topAlert.created_at)}
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-black text-white mb-2 leading-tight">
                    {topAlert.title}
                  </h3>
                  <p className="text-sm sm:text-base text-gray-300 mb-3 line-clamp-2">
                    {topAlert.message}
                  </p>
                </div>

                {/* Dismiss button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDismiss(topAlert.alert_id);
                  }}
                  className="flex-shrink-0 p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition"
                  aria-label="Dismiss alert"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Action and Impact */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 bg-[#00FF88]/20 rounded-lg px-3 py-1.5 border border-[#00FF88]/30">
                    <DollarSign size={16} className="text-[#00FF88]" />
                    <span className="text-[#00FF88] font-black text-sm sm:text-base">
                      +${topAlert.impact_monthly.toLocaleString()}/mo
                    </span>
                  </div>

                  {topAlert.data.competitors && (
                    <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-1.5">
                      <Users size={16} className="text-gray-300" />
                      <span className="text-gray-300 font-semibold text-sm">
                        {topAlert.data.competitors} competitors
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedAlert(topAlert);
                    }}
                    className="flex items-center gap-2 bg-gradient-to-r from-[#FFD60A] to-[#FFA500] text-black px-4 py-2 rounded-lg font-bold text-sm hover:shadow-[0_0_20px_rgba(255,214,10,0.5)] transition group-hover:scale-105"
                  >
                    <span>{topAlert.action_text}</span>
                    <ChevronRight size={16} />
                  </button>

                  {topAlert.action_context && (
                    <span className="text-xs text-gray-400 italic hidden sm:inline">
                      {topAlert.action_context}
                    </span>
                  )}
                </div>
              </div>

              {/* Confidence indicator */}
              {topAlert.data.confidence_score && (
                <div className="mt-3 flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-black/50 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#00FF88] to-[#00D9FF]"
                      style={{ width: `${topAlert.data.confidence_score}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-400 font-semibold">
                    {topAlert.data.confidence_score}% confidence
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Additional Alerts Stack */}
      {alerts.length > 1 && (
        <div className="mt-4 space-y-2">
          <div className="text-sm font-semibold text-gray-400 mb-2">
            {alerts.length - 1} more {alerts.length === 2 ? 'alert' : 'alerts'}
          </div>
          {alerts.slice(1, 4).map((alert) => (
            <div
              key={alert.alert_id}
              className="bg-[#1a1a2e] border border-gray-700 rounded-lg p-3 cursor-pointer hover:border-[#00D9FF] transition-all group"
              onClick={() => setSelectedAlert(alert)}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className={`flex-shrink-0 rounded-lg p-2 bg-gradient-to-br ${getAlertColor(alert.priority)}`}>
                    <div className="text-black">
                      {getAlertIcon(alert.alert_type)}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-white truncate">{alert.title}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[#00FF88] text-xs font-bold">
                        +${alert.impact_monthly.toLocaleString()}/mo
                      </span>
                      <span className="text-gray-500 text-xs">
                        {getTimeAgo(alert.created_at)}
                      </span>
                    </div>
                  </div>
                </div>
                <ChevronRight size={20} className="text-gray-500 group-hover:text-[#00D9FF] flex-shrink-0" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedAlert && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedAlert(null)}
          title="Competitive Intelligence Alert"
        >
          <div className="space-y-6">
            {/* Alert Header */}
            <div className="bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-red-500/30 rounded-lg p-4">
              <div className="flex items-start gap-3 mb-3">
                <div className={`flex-shrink-0 rounded-lg p-3 bg-gradient-to-br ${getAlertColor(selectedAlert.priority)}`}>
                  <div className="text-black">
                    {getAlertIcon(selectedAlert.alert_type)}
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-red-500 text-white text-xs font-black px-2 py-1 rounded">
                      URGENT
                    </span>
                    <span className="text-xs text-gray-400">
                      {getTimeAgo(selectedAlert.created_at)}
                    </span>
                  </div>
                  <h3 className="text-xl font-black text-white mb-2">
                    {selectedAlert.title}
                  </h3>
                </div>
              </div>
            </div>

            {/* Market Data */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-[#0a0a0a] rounded-lg p-3 border border-[#00FF88]/30 text-center">
                <div className="text-2xl font-black text-[#00FF88]">
                  +${selectedAlert.impact_monthly}
                </div>
                <div className="text-xs text-gray-400">per month</div>
              </div>
              <div className="bg-[#0a0a0a] rounded-lg p-3 border border-[#FFD60A]/30 text-center">
                <div className="text-2xl font-black text-[#FFD60A]">
                  ${(selectedAlert.impact_annual / 1000).toFixed(1)}K
                </div>
                <div className="text-xs text-gray-400">per year</div>
              </div>
              {selectedAlert.data.competitors && (
                <div className="bg-[#0a0a0a] rounded-lg p-3 border border-[#00D9FF]/30 text-center">
                  <div className="text-2xl font-black text-[#00D9FF]">
                    {selectedAlert.data.competitors}
                  </div>
                  <div className="text-xs text-gray-400">competitors</div>
                </div>
              )}
              {selectedAlert.data.confidence_score && (
                <div className="bg-[#0a0a0a] rounded-lg p-3 border border-purple-500/30 text-center">
                  <div className="text-2xl font-black text-purple-400">
                    {selectedAlert.data.confidence_score}%
                  </div>
                  <div className="text-xs text-gray-400">confidence</div>
                </div>
              )}
            </div>

            {/* Full Message */}
            <div>
              <h4 className="text-lg font-bold text-white mb-2">What's Happening</h4>
              <p className="text-gray-300 leading-relaxed">{selectedAlert.message}</p>
            </div>

            {/* Why Act Now */}
            <div className="bg-[#FFD60A]/10 border border-[#FFD60A]/30 rounded-lg p-4">
              <h4 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                <Zap size={20} className="text-[#FFD60A]" />
                Why Act Now
              </h4>
              <ul className="space-y-2 text-sm text-gray-300">
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-[#00FF88] flex-shrink-0 mt-0.5" />
                  <span>Market has already validated this price point</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-[#00FF88] flex-shrink-0 mt-0.5" />
                  <span>Customers are primed and expecting price increases</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-[#00FF88] flex-shrink-0 mt-0.5" />
                  <span>Delaying means leaving money on the table</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-[#00FF88] flex-shrink-0 mt-0.5" />
                  <span>{selectedAlert.action_context}</span>
                </li>
              </ul>
            </div>

            {/* Competitor Details */}
            {selectedAlert.data.average_price && (
              <div>
                <h4 className="text-lg font-bold text-white mb-3">Market Details</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between bg-[#0a0a0a] rounded-lg p-3 border border-gray-700">
                    <span className="text-gray-400">Average competitor price:</span>
                    <span className="text-white font-bold">${selectedAlert.data.average_price.toFixed(2)}</span>
                  </div>
                  {selectedAlert.data.current_market_trend && (
                    <div className="flex items-center justify-between bg-[#0a0a0a] rounded-lg p-3 border border-gray-700">
                      <span className="text-gray-400">Market trend:</span>
                      <span className="text-[#00FF88] font-bold capitalize flex items-center gap-1">
                        <TrendingUp size={16} />
                        {selectedAlert.data.current_market_trend}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => handleActOn(selectedAlert.alert_id)}
                disabled={acting}
                className="flex-1 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black py-3 px-6 rounded-lg font-bold hover:shadow-[0_0_30px_rgba(0,255,136,0.5)] transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {acting ? (
                  <>Processing...</>
                ) : (
                  <>
                    <CheckCircle size={20} />
                    {selectedAlert.action_text}
                  </>
                )}
              </button>

              <button
                onClick={() => {
                  handleDismiss(selectedAlert.alert_id);
                  setSelectedAlert(null);
                }}
                className="px-6 py-3 border-2 border-gray-600 text-gray-300 rounded-lg font-semibold hover:bg-gray-800 transition"
              >
                Dismiss
              </button>
            </div>

            <div className="text-center">
              <p className="text-xs text-gray-500 mb-2">
                This recommendation is based on real-time market intelligence
              </p>
              <button
                onClick={() => window.open('https://www.vegas.com/events/', '_blank')}
                className="text-xs text-[#00D9FF] hover:underline inline-flex items-center gap-1"
              >
                View market data sources
                <ExternalLink size={12} />
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

export default memo(CompetitiveAlert);
