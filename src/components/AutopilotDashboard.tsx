import { useState, useEffect, memo, useMemo, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  getAutopilotSettings,
  updateAutopilotSettings,
  enableAutopilot,
  disableAutopilot,
  getTodaysRecommendations,
  actOnRecommendation,
  recordPerformance,
  getAutopilotStats,
  getWeeklyReports,
  type AutopilotSettings,
  type DailyRecommendation,
  type AutopilotStats
} from '../lib/autopilotService';
import {
  Power,
  DollarSign,
  CheckCircle,
  Zap,
  Settings as SettingsIcon,
  Calendar,
  Brain,
  Target,
  ChevronRight
} from 'lucide-react';
import Modal from './Modal';

function AutopilotDashboard() {
  const { user } = useAuth();
  const [settings, setSettings] = useState<AutopilotSettings | null>(null);
  const [stats, setStats] = useState<AutopilotStats | null>(null);
  const [recommendations, setRecommendations] = useState<DailyRecommendation[]>([]);
  const [weeklyReports, setWeeklyReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showPerformanceModal, setShowPerformanceModal] = useState(false);
  const [selectedRec, setSelectedRec] = useState<DailyRecommendation | null>(null);
  const [performanceData, setPerformanceData] = useState({ revenue: 0, feedback: '' });

  useEffect(() => {
    if (user) {
      loadAutopilotData();
    }
  }, [user]);

  const loadAutopilotData = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const [settingsData, statsData, recsData, reportsData] = await Promise.all([
        getAutopilotSettings(user.id),
        getAutopilotStats(user.id),
        getTodaysRecommendations(user.id),
        getWeeklyReports(user.id, 4)
      ]);

      setSettings(settingsData);
      setStats(statsData);
      setRecommendations(recsData);
      setWeeklyReports(reportsData);
    } catch (error) {
      // Error loading autopilot data - silent fail
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAutopilot = useCallback(async () => {
    if (!user || !settings || toggling) return;

    setToggling(true);

    try {
      if (settings.enabled) {
        await disableAutopilot(user.id);
      } else {
        await enableAutopilot(user.id);
      }

      await loadAutopilotData();
    } catch (error) {
      // Error toggling autopilot - silent fail
    } finally {
      setToggling(false);
    }
  }, [user, settings]);

  const handleActOnRecommendation = async (recId: string) => {
    if (!user) return;

    try {
      await actOnRecommendation(user.id, recId);
      await loadAutopilotData();
    } catch (error) {
      // Error acting on recommendation - silent fail
    }
  };

  const handleRecordPerformance = async () => {
    if (!user || !selectedRec) return;

    try {
      await recordPerformance(
        user.id,
        selectedRec.recommendation_id,
        performanceData.revenue,
        performanceData.feedback
      );

      setShowPerformanceModal(false);
      setSelectedRec(null);
      setPerformanceData({ revenue: 0, feedback: '' });
      await loadAutopilotData();
    } catch (error) {
      // Error recording performance - silent fail
    }
  };

  const handleUpdateSettings = async (updates: Partial<AutopilotSettings>) => {
    if (!user) return;

    try {
      await updateAutopilotSettings(user.id, updates);
      await loadAutopilotData();
    } catch (error) {
      // Error updating settings - silent fail
    }
  };

  const getRecommendationIcon = (type: string) => {
    switch (type) {
      case 'weather':
        return '🌤️';
      case 'competitor':
        return '💰';
      case 'event':
        return '📅';
      case 'pricing':
        return '📈';
      case 'menu':
        return '🍽️';
      case 'timing':
        return '⏰';
      default:
        return '🎯';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00D9FF]" />
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="bg-[#1a1a2e] rounded-xl p-8 text-center border border-gray-700">
        <div className="text-6xl mb-4">🤖</div>
        <h3 className="text-2xl font-black text-white mb-2">Autopilot Unavailable</h3>
        <p className="text-gray-400">Unable to load autopilot settings. Please try again later.</p>
      </div>
    );
  }

  const totalTodayImpact = useMemo(() =>
    recommendations.reduce((sum, r) => sum + r.expected_impact, 0),
    [recommendations]
  );

  return (
    <div className="space-y-6">
      {/* Master Control */}
      <div className={`relative overflow-hidden rounded-2xl p-6 border-2 transition-all ${
        settings.enabled
          ? 'bg-gradient-to-br from-[#00FF88]/20 to-[#00D9FF]/20 border-[#00FF88]'
          : 'bg-[#1a1a2e] border-gray-700'
      }`}>
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`rounded-xl p-3 ${settings.enabled ? 'bg-[#00FF88]' : 'bg-gray-700'}`}>
              <Power size={32} className={settings.enabled ? 'text-black' : 'text-gray-400'} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white mb-1">
                Autopilot {settings.enabled ? 'ACTIVE' : 'OFF'}
              </h2>
              <p className="text-sm text-gray-400">
                {settings.enabled
                  ? 'Daily recommendations being generated'
                  : 'Enable to start receiving daily revenue actions'}
              </p>
            </div>
          </div>

          <button
            onClick={handleToggleAutopilot}
            disabled={toggling}
            className={`relative inline-flex h-12 w-24 items-center rounded-full transition-colors ${
              settings.enabled ? 'bg-[#00FF88]' : 'bg-gray-600'
            } disabled:opacity-50`}
          >
            <span
              className={`inline-block h-10 w-10 transform rounded-full bg-white transition-transform ${
                settings.enabled ? 'translate-x-12' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {settings.enabled && stats && (
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-black/30 rounded-lg p-3 border border-[#00FF88]/30">
              <div className="text-2xl font-black text-[#00FF88]">
                ${stats.total_revenue_generated.toLocaleString()}
              </div>
              <div className="text-xs text-gray-400">Total Generated</div>
            </div>
            <div className="bg-black/30 rounded-lg p-3 border border-[#00D9FF]/30">
              <div className="text-2xl font-black text-[#00D9FF]">
                ${stats.avg_daily_impact}
              </div>
              <div className="text-xs text-gray-400">Avg Daily Impact</div>
            </div>
            <div className="bg-black/30 rounded-lg p-3 border border-[#FFD60A]/30">
              <div className="text-2xl font-black text-[#FFD60A]">
                {stats.success_rate.toFixed(0)}%
              </div>
              <div className="text-xs text-gray-400">Success Rate</div>
            </div>
            <div className="bg-black/30 rounded-lg p-3 border border-purple-500/30">
              <div className="text-2xl font-black text-purple-400">
                {stats.total_acted_on}
              </div>
              <div className="text-xs text-gray-400">Actions Taken</div>
            </div>
          </div>
        )}
      </div>

      {settings.enabled && (
        <>
          {/* Today's Recommendations */}
          {recommendations.length > 0 && (
            <div className="bg-[#1a1a2e] rounded-xl p-6 border border-gray-700">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-black text-white flex items-center gap-2">
                  <Zap size={24} className="text-[#FFD60A]" />
                  Today's Actions
                  <span className="text-sm font-normal text-gray-400">
                    (+${totalTodayImpact} opportunity)
                  </span>
                </h3>
              </div>

              <div className="space-y-4">
                {recommendations.map((rec) => (
                  <div
                    key={rec.recommendation_id}
                    className={`rounded-xl p-4 border-2 transition-all ${
                      rec.status === 'acted_on'
                        ? 'bg-[#00FF88]/10 border-[#00FF88]/30'
                        : 'bg-[#0a0a0a] border-gray-700 hover:border-[#00D9FF]'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`flex-shrink-0 text-3xl ${rec.status === 'acted_on' ? 'opacity-50' : ''}`}>
                        {getRecommendationIcon(rec.recommendation_type)}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              {rec.priority >= 4 && (
                                <span className="bg-red-500 text-white text-xs font-black px-2 py-0.5 rounded">
                                  URGENT
                                </span>
                              )}
                              <span className="text-xs text-gray-500 uppercase tracking-wide">
                                {rec.recommendation_type}
                              </span>
                            </div>
                            <h4 className="text-lg font-bold text-white mb-1">
                              {rec.title}
                            </h4>
                            <p className="text-sm text-gray-400 mb-2">
                              {rec.message}
                            </p>
                            <div className="bg-[#FFD60A]/10 border border-[#FFD60A]/30 rounded-lg p-3 mb-3">
                              <div className="text-xs text-gray-400 mb-1">ACTION REQUIRED:</div>
                              <div className="text-sm font-bold text-white">
                                {rec.action_required}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <div className="flex items-center gap-2 bg-[#00FF88]/20 rounded-lg px-3 py-1.5 border border-[#00FF88]/30">
                            <DollarSign size={16} className="text-[#00FF88]" />
                            <span className="text-[#00FF88] font-black text-sm">
                              +${rec.expected_impact}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-1.5">
                            <Target size={16} className="text-gray-300" />
                            <span className="text-gray-300 font-semibold text-sm">
                              {rec.confidence_score}% confidence
                            </span>
                          </div>

                          {rec.status === 'acted_on' ? (
                            <div className="flex items-center gap-2 text-[#00FF88]">
                              <CheckCircle size={20} />
                              <span className="font-semibold text-sm">Completed</span>
                            </div>
                          ) : (
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleActOnRecommendation(rec.recommendation_id)}
                                className="flex items-center gap-2 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black px-4 py-2 rounded-lg font-bold text-sm hover:shadow-[0_0_20px_rgba(0,255,136,0.5)] transition"
                              >
                                <CheckCircle size={16} />
                                <span>Done</span>
                              </button>

                              <button
                                onClick={() => {
                                  setSelectedRec(rec);
                                  setShowPerformanceModal(true);
                                }}
                                className="flex items-center gap-2 bg-[#FFD60A] text-black px-4 py-2 rounded-lg font-bold text-sm hover:shadow-[0_0_20px_rgba(255,214,10,0.5)] transition"
                              >
                                <Brain size={16} />
                                <span>Track Result</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {recommendations.length === 0 && (
            <div className="bg-[#1a1a2e] rounded-xl p-8 text-center border border-gray-700">
              <div className="text-5xl mb-4">📬</div>
              <h3 className="text-xl font-black text-white mb-2">
                No recommendations yet today
              </h3>
              <p className="text-gray-400">
                Check back tomorrow morning for your daily revenue actions!
              </p>
            </div>
          )}

          {/* Weekly Reports */}
          {weeklyReports.length > 0 && (
            <div className="bg-[#1a1a2e] rounded-xl p-6 border border-gray-700">
              <h3 className="text-xl font-black text-white mb-4 flex items-center gap-2">
                <Calendar size={24} className="text-[#00D9FF]" />
                Weekly Performance
              </h3>

              <div className="space-y-3">
                {weeklyReports.map((report) => {
                  const variance = report.total_actual_revenue - report.total_expected_revenue;
                  const isPositive = variance >= 0;

                  return (
                    <div
                      key={report.id}
                      className="bg-[#0a0a0a] rounded-lg p-4 border border-gray-700 hover:border-[#00D9FF] transition-colors"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="text-sm text-gray-400">
                          {new Date(report.week_start).toLocaleDateString()} -{' '}
                          {new Date(report.week_end).toLocaleDateString()}
                        </div>
                        <div className={`text-xl font-black ${isPositive ? 'text-[#00FF88]' : 'text-red-400'}`}>
                          ${report.total_actual_revenue.toLocaleString()}
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                          <div className="text-2xl font-black text-white">
                            {report.recommendations_acted_on}
                          </div>
                          <div className="text-xs text-gray-500">Actions</div>
                        </div>
                        <div>
                          <div className="text-2xl font-black text-[#FFD60A]">
                            {report.success_rate.toFixed(0)}%
                          </div>
                          <div className="text-xs text-gray-500">Success</div>
                        </div>
                        <div>
                          <div className={`text-2xl font-black ${isPositive ? 'text-[#00FF88]' : 'text-red-400'}`}>
                            {isPositive ? '+' : ''}${variance.toLocaleString()}
                          </div>
                          <div className="text-xs text-gray-500">vs Expected</div>
                        </div>
                      </div>

                      {report.biggest_win && (
                        <div className="mt-3 pt-3 border-t border-gray-700">
                          <div className="text-xs text-gray-500 mb-1">🏆 Biggest Win:</div>
                          <div className="text-sm font-bold text-white">
                            {report.biggest_win.title}
                          </div>
                          <div className="text-sm text-[#00FF88]">
                            +${report.biggest_win.actual}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Settings Button */}
          <button
            onClick={() => setShowSettings(true)}
            className="w-full bg-[#1a1a2e] hover:bg-[#252542] rounded-xl p-4 border border-gray-700 hover:border-[#00D9FF] transition-colors flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <SettingsIcon size={24} className="text-gray-400" />
              <span className="font-bold text-white">Autopilot Settings</span>
            </div>
            <ChevronRight size={20} className="text-gray-500" />
          </button>
        </>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <Modal
          isOpen={true}
          onClose={() => setShowSettings(false)}
          title="Autopilot Settings"
        >
          <div className="space-y-6">
            <div>
              <h4 className="text-lg font-bold text-white mb-3">Features</h4>
              <div className="space-y-3">
                <label className="flex items-center justify-between p-3 bg-[#0a0a0a] rounded-lg border border-gray-700 cursor-pointer hover:border-[#00D9FF] transition">
                  <span className="text-white font-semibold">Monitor Competitors</span>
                  <input
                    type="checkbox"
                    checked={settings.auto_monitor_competitors}
                    onChange={(e) =>
                      handleUpdateSettings({ auto_monitor_competitors: e.target.checked })
                    }
                    className="w-5 h-5 rounded bg-gray-700 border-gray-600"
                  />
                </label>

                <label className="flex items-center justify-between p-3 bg-[#0a0a0a] rounded-lg border border-gray-700 cursor-pointer hover:border-[#00D9FF] transition">
                  <span className="text-white font-semibold">Weather Recommendations</span>
                  <input
                    type="checkbox"
                    checked={settings.auto_weather_recommendations}
                    onChange={(e) =>
                      handleUpdateSettings({ auto_weather_recommendations: e.target.checked })
                    }
                    className="w-5 h-5 rounded bg-gray-700 border-gray-600"
                  />
                </label>

                <label className="flex items-center justify-between p-3 bg-[#0a0a0a] rounded-lg border border-gray-700 cursor-pointer hover:border-[#00D9FF] transition">
                  <span className="text-white font-semibold">Auto-Apply to Events</span>
                  <input
                    type="checkbox"
                    checked={settings.auto_apply_to_events}
                    onChange={(e) =>
                      handleUpdateSettings({ auto_apply_to_events: e.target.checked })
                    }
                    className="w-5 h-5 rounded bg-gray-700 border-gray-600"
                  />
                </label>

                <label className="flex items-center justify-between p-3 bg-[#0a0a0a] rounded-lg border border-gray-700 cursor-pointer hover:border-[#00D9FF] transition">
                  <span className="text-white font-semibold">Learning Mode</span>
                  <input
                    type="checkbox"
                    checked={settings.learning_enabled}
                    onChange={(e) =>
                      handleUpdateSettings({ learning_enabled: e.target.checked })
                    }
                    className="w-5 h-5 rounded bg-gray-700 border-gray-600"
                  />
                </label>
              </div>
            </div>

            <div>
              <h4 className="text-lg font-bold text-white mb-3">Notification Preferences</h4>
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Notification Method</label>
                  <select
                    value={settings.notification_method}
                    onChange={(e) =>
                      handleUpdateSettings({ notification_method: e.target.value as any })
                    }
                    className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg px-4 py-2 text-white"
                  >
                    <option value="sms">SMS Only</option>
                    <option value="email">Email Only</option>
                    <option value="both">Both SMS & Email</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Daily Notification Time</label>
                  <input
                    type="time"
                    value={settings.notification_time}
                    onChange={(e) =>
                      handleUpdateSettings({ notification_time: e.target.value })
                    }
                    className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg px-4 py-2 text-white"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowSettings(false)}
              className="w-full bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black py-3 rounded-lg font-bold hover:shadow-[0_0_30px_rgba(0,255,136,0.5)] transition"
            >
              Save Settings
            </button>
          </div>
        </Modal>
      )}

      {/* Performance Tracking Modal */}
      {showPerformanceModal && selectedRec && (
        <Modal
          isOpen={true}
          onClose={() => {
            setShowPerformanceModal(false);
            setSelectedRec(null);
            setPerformanceData({ revenue: 0, feedback: '' });
          }}
          title="Track Performance"
        >
          <div className="space-y-6">
            <div>
              <h4 className="text-lg font-bold text-white mb-2">{selectedRec.title}</h4>
              <p className="text-sm text-gray-400">Expected: +${selectedRec.expected_impact}</p>
            </div>

            <div>
              <label className="text-sm text-gray-400 mb-2 block">Actual Revenue Generated</label>
              <input
                type="number"
                value={performanceData.revenue}
                onChange={(e) =>
                  setPerformanceData({ ...performanceData, revenue: parseInt(e.target.value) || 0 })
                }
                placeholder="0"
                className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg px-4 py-3 text-white text-xl font-bold"
              />
            </div>

            <div>
              <label className="text-sm text-gray-400 mb-2 block">Feedback (Optional)</label>
              <textarea
                value={performanceData.feedback}
                onChange={(e) =>
                  setPerformanceData({ ...performanceData, feedback: e.target.value })
                }
                placeholder="How did it go?"
                rows={3}
                className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg px-4 py-2 text-white"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleRecordPerformance}
                className="flex-1 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black py-3 rounded-lg font-bold hover:shadow-[0_0_30px_rgba(0,255,136,0.5)] transition"
              >
                Save Performance
              </button>
              <button
                onClick={() => {
                  setShowPerformanceModal(false);
                  setSelectedRec(null);
                  setPerformanceData({ revenue: 0, feedback: '' });
                }}
                className="px-6 py-3 border-2 border-gray-600 text-gray-300 rounded-lg font-semibold hover:bg-gray-800 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default memo(AutopilotDashboard);
