import { useState, useEffect } from 'react';
import { metricsService } from '../../lib/metrics/metricsService';
import { getAllMetrics, formatMetricValue, getMetricStatus, getMetricColor } from '../../lib/metrics/metricsCalculator';
import { measurePerformance, getPerformanceMetrics } from '../../lib/metrics/qualityMetrics';
import ResponsiveContainer from '../../components/ResponsiveContainer';
import {
  Activity,
  Users,
  TrendingUp,
  Clock,
  Star,
  Zap,
  Shield,
  BarChart,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

export default function MetricsTest() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [npsScore, setNpsScore] = useState(8);
  const [npsFeedback, setNpsFeedback] = useState('');
  const [performanceData, setPerformanceData] = useState<any>(null);

  useEffect(() => {
    measurePerformance();
    const perfData = getPerformanceMetrics();
    setPerformanceData(perfData);
  }, []);

  const loadMetrics = async () => {
    setLoading(true);
    try {
      const data = await getAllMetrics();
      setMetrics(data);
    } catch (error) {
      console.error('Failed to load metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTrackEvent = async (eventName: string, category: string) => {
    await metricsService.trackEvent({
      eventName,
      eventCategory: category,
      eventProperties: { timestamp: new Date().toISOString() }
    });
    alert(`Event tracked: ${eventName}`);
  };

  const handleTrackFeature = async (featureName: string) => {
    await metricsService.trackFeatureUsage(featureName);
    alert(`Feature tracked: ${featureName}`);
  };

  const handleCompleteOnboarding = async () => {
    await metricsService.trackOnboardingComplete();
    alert('Onboarding completed!');
  };

  const handleTrackInvite = async () => {
    await metricsService.trackInvite();
    alert('Invite tracked!');
  };

  const handleSubmitNPS = async () => {
    try {
      await metricsService.submitNPS(npsScore, npsFeedback);
      alert('NPS submitted successfully!');
      setNpsFeedback('');
    } catch (error) {
      alert('Failed to submit NPS');
    }
  };

  const MetricCard = ({ title, value, unit, status, icon: Icon }: any) => {
    const statusColor = getMetricColor(status);

    return (
      <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Icon className="text-[#00FF88]" size={20} />
            <h3 className="text-sm font-medium text-gray-400">{title}</h3>
          </div>
          {status && (
            <span className={`text-xs font-bold ${statusColor}`}>
              {status.toUpperCase()}
            </span>
          )}
        </div>
        <div className="text-3xl font-bold text-white">
          {value}
          {unit && <span className="text-xl text-gray-400 ml-1">{unit}</span>}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#0a0a0a] to-[#1a1a2e] text-white pb-20">
      <ResponsiveContainer maxWidth="2xl" className="py-8">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold mb-2 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] bg-clip-text text-transparent">
            User Success Metrics Test
          </h1>
          <p className="text-gray-400">
            Track activation, engagement, retention, and quality metrics
          </p>
        </div>

        {/* Event Tracking Section */}
        <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20 mb-8">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Activity className="text-[#00FF88]" size={24} />
            Event Tracking
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => handleTrackEvent('button_click', 'interaction')}
              className="px-6 py-3 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold rounded-lg hover:shadow-lg transition-all min-h-[48px]"
            >
              Track Button Click
            </button>

            <button
              onClick={() => handleTrackEvent('page_view', 'navigation')}
              className="px-6 py-3 bg-gradient-to-r from-[#00D9FF] to-[#00FF88] text-black font-bold rounded-lg hover:shadow-lg transition-all min-h-[48px]"
            >
              Track Page View
            </button>

            <button
              onClick={() => handleTrackFeature('revenue_scan')}
              className="px-6 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-all min-h-[48px]"
            >
              Track Feature: Revenue Scan
            </button>

            <button
              onClick={() => handleTrackFeature('ai_advisor')}
              className="px-6 py-3 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-700 transition-all min-h-[48px]"
            >
              Track Feature: AI Advisor
            </button>

            <button
              onClick={handleCompleteOnboarding}
              className="px-6 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-all min-h-[48px]"
            >
              Complete Onboarding
            </button>

            <button
              onClick={handleTrackInvite}
              className="px-6 py-3 bg-yellow-600 text-white font-bold rounded-lg hover:bg-yellow-700 transition-all min-h-[48px]"
            >
              Track User Invite
            </button>
          </div>
        </div>

        {/* NPS Survey Section */}
        <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20 mb-8">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Star className="text-[#00FF88]" size={24} />
            Net Promoter Score (NPS)
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                How likely are you to recommend ON1ON? (0-10)
              </label>
              <div className="flex gap-2 flex-wrap">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
                  <button
                    key={score}
                    onClick={() => setNpsScore(score)}
                    className={`w-12 h-12 rounded-lg font-bold transition-all ${
                      npsScore === score
                        ? 'bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black'
                        : 'bg-gray-700 text-white hover:bg-gray-600'
                    }`}
                  >
                    {score}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Feedback (optional)
              </label>
              <textarea
                value={npsFeedback}
                onChange={(e) => setNpsFeedback(e.target.value)}
                className="w-full px-4 py-2 bg-black/30 border-2 border-gray-600 rounded-lg text-white focus:border-[#00D9FF] focus:outline-none"
                rows={3}
                placeholder="Tell us why you gave this score..."
              />
            </div>

            <button
              onClick={handleSubmitNPS}
              className="w-full px-6 py-3 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold rounded-lg hover:shadow-lg transition-all min-h-[48px]"
            >
              Submit NPS
            </button>
          </div>
        </div>

        {/* Load Metrics Button */}
        <div className="mb-8">
          <button
            onClick={loadMetrics}
            disabled={loading}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#FF006E] to-[#FF6B35] text-white font-bold rounded-lg hover:shadow-lg transition-all min-h-[48px] disabled:opacity-50"
          >
            {loading ? 'Loading Metrics...' : 'Load All Metrics'}
          </button>
        </div>

        {/* Metrics Dashboard */}
        {metrics && (
          <div className="space-y-8">
            {/* Activation Metrics */}
            <div>
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <Zap className="text-[#00FF88]" size={28} />
                Activation Metrics
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard
                  title="Onboarding Completion"
                  value={formatMetricValue(metrics.activation.onboardingCompletionRate, 'percentage')}
                  status={getMetricStatus('onboardingCompletionRate', metrics.activation.onboardingCompletionRate)}
                  icon={CheckCircle}
                />
                <MetricCard
                  title="Avg Time to First Action"
                  value={formatMetricValue(metrics.activation.avgTimeToFirstAction, 'duration')}
                  icon={Clock}
                />
                <MetricCard
                  title="Returned Within 24h"
                  value={formatMetricValue(metrics.activation.returnedWithin24hRate, 'percentage')}
                  status={getMetricStatus('returnedWithin24hRate', metrics.activation.returnedWithin24hRate)}
                  icon={TrendingUp}
                />
                <MetricCard
                  title="Invited Others"
                  value={formatMetricValue(metrics.activation.invitedOthersRate, 'percentage')}
                  icon={Users}
                />
              </div>
            </div>

            {/* Engagement Metrics */}
            <div>
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <Activity className="text-[#00D9FF]" size={28} />
                Engagement Metrics
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard
                  title="Daily Active Users"
                  value={formatMetricValue(metrics.engagement.dau, 'number')}
                  icon={Users}
                />
                <MetricCard
                  title="Weekly Active Users"
                  value={formatMetricValue(metrics.engagement.wau, 'number')}
                  icon={Users}
                />
                <MetricCard
                  title="Monthly Active Users"
                  value={formatMetricValue(metrics.engagement.mau, 'number')}
                  icon={Users}
                />
                <MetricCard
                  title="Avg Session Duration"
                  value={formatMetricValue(metrics.engagement.avgSessionDuration, 'duration')}
                  icon={Clock}
                />
              </div>

              {Object.keys(metrics.engagement.featureAdoptionRates).length > 0 && (
                <div className="mt-6 bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
                  <h3 className="text-lg font-bold mb-4">Feature Adoption Rates</h3>
                  <div className="space-y-3">
                    {Object.entries(metrics.engagement.featureAdoptionRates).map(([feature, rate]: [string, any]) => (
                      <div key={feature} className="flex items-center justify-between">
                        <span className="text-gray-300 capitalize">{feature.replace(/_/g, ' ')}</span>
                        <span className="text-[#00FF88] font-bold">{formatMetricValue(rate, 'percentage')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Retention Curve */}
            <div>
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <TrendingUp className="text-[#FFD700]" size={28} />
                Retention Curve
              </h2>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard
                  title="Day 1 Retention"
                  value={formatMetricValue(metrics.retention.day1, 'percentage')}
                  icon={BarChart}
                />
                <MetricCard
                  title="Day 7 Retention"
                  value={formatMetricValue(metrics.retention.day7, 'percentage')}
                  icon={BarChart}
                />
                <MetricCard
                  title="Day 30 Retention"
                  value={formatMetricValue(metrics.retention.day30, 'percentage')}
                  icon={BarChart}
                />
                <MetricCard
                  title="Day 90 Retention"
                  value={formatMetricValue(metrics.retention.day90, 'percentage')}
                  icon={BarChart}
                />
              </div>
            </div>

            {/* Quality Metrics */}
            <div>
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <Shield className="text-[#FF006E]" size={28} />
                Quality Metrics
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <MetricCard
                  title="Crash-Free Rate"
                  value={formatMetricValue(metrics.quality.crashFreeRate, 'percentage')}
                  status={getMetricStatus('crashFreeRate', metrics.quality.crashFreeRate)}
                  icon={Shield}
                />
                <MetricCard
                  title="Avg Page Load Time"
                  value={`${metrics.quality.avgPageLoadTime.toFixed(0)}ms`}
                  icon={Zap}
                />
                <MetricCard
                  title="API Error Rate"
                  value={formatMetricValue(metrics.quality.apiErrorRate, 'percentage')}
                  status={getMetricStatus('apiErrorRate', metrics.quality.apiErrorRate)}
                  icon={AlertTriangle}
                />
                <MetricCard
                  title="Support Tickets"
                  value={formatMetricValue(metrics.quality.supportTicketVolume, 'number')}
                  icon={Users}
                />
                <MetricCard
                  title="NPS Score"
                  value={metrics.quality.npsScore}
                  status={getMetricStatus('npsScore', metrics.quality.npsScore)}
                  icon={Star}
                />
              </div>
            </div>
          </div>
        )}

        {/* Performance Data */}
        {performanceData && (
          <div className="mt-8 bg-[#1a1a2e] rounded-xl p-6 border-2 border-green-500/20">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Zap className="text-green-500" size={24} />
              Current Page Performance
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-black/30 rounded-lg p-4">
                <div className="text-sm text-gray-400 mb-1">Page Load Time</div>
                <div className="text-2xl font-bold text-white">{performanceData.pageLoadTime.toFixed(0)}ms</div>
              </div>
              <div className="bg-black/30 rounded-lg p-4">
                <div className="text-sm text-gray-400 mb-1">DNS Lookup</div>
                <div className="text-2xl font-bold text-white">{performanceData.dnsLookupTime.toFixed(0)}ms</div>
              </div>
              <div className="bg-black/30 rounded-lg p-4">
                <div className="text-sm text-gray-400 mb-1">Server Response</div>
                <div className="text-2xl font-bold text-white">{performanceData.serverResponseTime.toFixed(0)}ms</div>
              </div>
            </div>
          </div>
        )}
      </ResponsiveContainer>
    </div>
  );
}
