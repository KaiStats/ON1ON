import { useState, useEffect } from 'react';
import { getActivationMetrics, getUserActivationStatus } from '../../lib/metrics/activationMetrics';
import { getEngagementMetrics, getRetentionCurve, getUserEngagementScore } from '../../lib/metrics/engagementMetrics';
import { getQualityMetrics, calculateNPSScore, calculateCrashFreeRate, calculateAPIErrorRate, getPerformanceMetrics } from '../../lib/metrics/qualityMetrics';
import { useAuth } from '../../hooks/useAuth';
import EnhancedButton from '../../components/EnhancedButton';
import {
  BarChart2,
  Users,
  Activity,
  Zap,
  Shield,
  Award,
  TrendingUp,
  Clock,
  Target,
  CheckCircle,
  XCircle,
  RefreshCw
} from 'lucide-react';

interface MetricsData {
  activation?: any;
  engagement?: any;
  quality?: any;
  retention?: any;
  userScore?: number;
  performance?: any;
}

export default function SuccessMetricsTest() {
  const [metrics, setMetrics] = useState<MetricsData>({});
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d'>('30d');
  const { user } = useAuth();

  const loadMetrics = async () => {
    setLoading(true);
    try {
      const endDate = new Date();
      const startDate = new Date();

      switch(selectedPeriod) {
        case '7d':
          startDate.setDate(endDate.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(endDate.getDate() - 30);
          break;
        case '90d':
          startDate.setDate(endDate.getDate() - 90);
          break;
      }

      const [activationData, engagementData, qualityData, retentionData, crashFree, apiError, performanceData] = await Promise.all([
        getActivationMetrics(startDate, endDate),
        getEngagementMetrics(startDate, endDate),
        getQualityMetrics(startDate, endDate),
        getRetentionCurve(startDate),
        calculateCrashFreeRate(Number(selectedPeriod.replace('d', ''))),
        calculateAPIErrorRate(Number(selectedPeriod.replace('d', ''))),
        Promise.resolve(getPerformanceMetrics())
      ]);

      let userScore = 0;
      if (user?.id) {
        userScore = await getUserEngagementScore(user.id);
      }

      setMetrics({
        activation: activationData,
        engagement: engagementData,
        quality: { ...qualityData, crashFreeRate: crashFree, apiErrorRate: apiError },
        retention: retentionData,
        userScore,
        performance: performanceData
      });
    } catch (error) {
      console.error('Failed to load metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMetrics();
  }, [selectedPeriod]);

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}m ${secs}s`;
  };

  const getStatusColor = (value: number, threshold: number, inverse = false) => {
    const isGood = inverse ? value < threshold : value >= threshold;
    return isGood ? 'text-[#00FF88]' : 'text-[#FF006E]';
  };

  const getScoreGrade = (score: number) => {
    if (score >= 90) return { grade: 'A+', color: 'text-[#00FF88]' };
    if (score >= 80) return { grade: 'A', color: 'text-[#00D9FF]' };
    if (score >= 70) return { grade: 'B', color: 'text-[#B537F2]' };
    if (score >= 60) return { grade: 'C', color: 'text-[#FFD700]' };
    return { grade: 'D', color: 'text-[#FF006E]' };
  };

  return (
    <div className="min-h-screen bg-black text-white pb-20">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <div>
              <div className="flex items-center gap-3">
                <BarChart2 className="w-8 h-8 text-[#00D9FF]" />
                <h1 className="text-3xl font-bold">User Success Metrics</h1>
              </div>
              <p className="text-gray-400 mt-2">
                Comprehensive metrics tracking for activation, engagement, and quality
              </p>
            </div>
            <EnhancedButton
              variant="secondary"
              size="sm"
              onClick={loadMetrics}
              disabled={loading}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </EnhancedButton>
          </div>
        </div>

        <div className="mb-6 flex gap-2">
          {(['7d', '30d', '90d'] as const).map(period => (
            <button
              key={period}
              onClick={() => setSelectedPeriod(period)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                selectedPeriod === period
                  ? 'bg-[#00D9FF] text-black'
                  : 'bg-[#1a1a2e] text-gray-400 hover:bg-gray-800'
              }`}
            >
              {period === '7d' ? '7 Days' : period === '30d' ? '30 Days' : '90 Days'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <RefreshCw className="w-8 h-8 text-[#00D9FF] animate-spin" />
          </div>
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-6">
              <div className="p-6 bg-gradient-to-br from-[#00FF88]/20 to-[#00FF88]/5 rounded-lg border border-[#00FF88]/30">
                <div className="flex items-center justify-between mb-2">
                  <Users className="w-5 h-5 text-[#00FF88]" />
                  <span className="text-3xl font-bold text-[#00FF88]">
                    {metrics.engagement?.dau || 0}
                  </span>
                </div>
                <div className="text-sm text-gray-400">Daily Active Users</div>
              </div>

              <div className="p-6 bg-gradient-to-br from-[#00D9FF]/20 to-[#00D9FF]/5 rounded-lg border border-[#00D9FF]/30">
                <div className="flex items-center justify-between mb-2">
                  <Activity className="w-5 h-5 text-[#00D9FF]" />
                  <span className="text-3xl font-bold text-[#00D9FF]">
                    {metrics.engagement?.wau || 0}
                  </span>
                </div>
                <div className="text-sm text-gray-400">Weekly Active Users</div>
              </div>

              <div className="p-6 bg-gradient-to-br from-[#B537F2]/20 to-[#B537F2]/5 rounded-lg border border-[#B537F2]/30">
                <div className="flex items-center justify-between mb-2">
                  <TrendingUp className="w-5 h-5 text-[#B537F2]" />
                  <span className="text-3xl font-bold text-[#B537F2]">
                    {metrics.engagement?.mau || 0}
                  </span>
                </div>
                <div className="text-sm text-gray-400">Monthly Active Users</div>
              </div>

              <div className="p-6 bg-gradient-to-br from-[#FFD700]/20 to-[#FFD700]/5 rounded-lg border border-[#FFD700]/30">
                <div className="flex items-center justify-between mb-2">
                  <Award className="w-5 h-5 text-[#FFD700]" />
                  <span className="text-3xl font-bold text-[#FFD700]">
                    {metrics.quality?.npsScore || 0}
                  </span>
                </div>
                <div className="text-sm text-gray-400">NPS Score</div>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2 mb-6">
              <div className="p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <Target className="w-6 h-6 text-[#00FF88]" />
                  Activation Metrics
                </h2>

                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-400">Onboarding Completion Rate</span>
                      <span className={`text-lg font-bold ${getStatusColor(metrics.activation?.onboardingCompletionRate || 0, 80)}`}>
                        {(metrics.activation?.onboardingCompletionRate || 0).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-[#00FF88] h-2 rounded-full transition-all duration-300"
                        style={{ width: `${metrics.activation?.onboardingCompletionRate || 0}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-400">Avg Time to First Action</span>
                      <span className="text-lg font-bold text-[#00D9FF]">
                        {formatDuration(metrics.activation?.avgTimeToFirstAction || 0)}
                      </span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-400">Returned Within 24h</span>
                      <span className={`text-lg font-bold ${getStatusColor(metrics.activation?.returnedWithin24hRate || 0, 40)}`}>
                        {(metrics.activation?.returnedWithin24hRate || 0).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-[#00D9FF] h-2 rounded-full transition-all duration-300"
                        style={{ width: `${metrics.activation?.returnedWithin24hRate || 0}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-400">Invited Others (Week 1)</span>
                      <span className={`text-lg font-bold ${getStatusColor(metrics.activation?.invitedOthersRate || 0, 10)}`}>
                        {(metrics.activation?.invitedOthersRate || 0).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-[#B537F2] h-2 rounded-full transition-all duration-300"
                        style={{ width: `${metrics.activation?.invitedOthersRate || 0}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <Activity className="w-6 h-6 text-[#00D9FF]" />
                  Engagement Metrics
                </h2>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-black/30 rounded-lg">
                    <span className="text-sm text-gray-400">Avg Session Duration</span>
                    <span className="text-lg font-bold text-[#00FF88]">
                      {formatDuration(Math.round(metrics.engagement?.avgSessionDuration || 0))}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-black/30 rounded-lg">
                    <span className="text-sm text-gray-400">User Content Created</span>
                    <span className="text-lg font-bold text-[#00D9FF]">
                      {metrics.engagement?.userContentVolume || 0}
                    </span>
                  </div>

                  {user?.id && (
                    <div className="p-4 bg-gradient-to-r from-[#00FF88]/10 to-[#00D9FF]/10 rounded-lg border border-[#00FF88]/30 mt-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Your Engagement Score</span>
                        <span className={`text-3xl font-bold ${getScoreGrade(metrics.userScore || 0).color}`}>
                          {getScoreGrade(metrics.userScore || 0).grade}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="w-full bg-gray-700 rounded-full h-3 mr-3">
                          <div
                            className="bg-gradient-to-r from-[#00FF88] to-[#00D9FF] h-3 rounded-full transition-all duration-300"
                            style={{ width: `${metrics.userScore || 0}%` }}
                          />
                        </div>
                        <span className="text-lg font-bold">{metrics.userScore || 0}</span>
                      </div>
                    </div>
                  )}

                  {metrics.engagement?.featureAdoptionRates && Object.keys(metrics.engagement.featureAdoptionRates).length > 0 && (
                    <div className="mt-4">
                      <div className="text-sm font-medium text-gray-400 mb-2">Feature Adoption</div>
                      <div className="space-y-2">
                        {Object.entries(metrics.engagement.featureAdoptionRates).slice(0, 5).map(([feature, rate]) => (
                          <div key={feature} className="flex items-center justify-between text-sm">
                            <span className="text-gray-400 capitalize">{feature.replace('_', ' ')}</span>
                            <span className="text-[#00FF88] font-bold">{(rate as number).toFixed(1)}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2 mb-6">
              <div className="p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <Shield className="w-6 h-6 text-[#FFD700]" />
                  Quality Metrics
                </h2>

                <div className="space-y-4">
                  <div className="p-4 bg-black/30 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-400">Crash-Free Rate</span>
                      <div className="flex items-center gap-2">
                        {(metrics.quality?.crashFreeRate || 0) >= 99.5 ? (
                          <CheckCircle className="w-5 h-5 text-[#00FF88]" />
                        ) : (
                          <XCircle className="w-5 h-5 text-[#FF006E]" />
                        )}
                        <span className={`text-lg font-bold ${getStatusColor(metrics.quality?.crashFreeRate || 0, 99.5)}`}>
                          {(metrics.quality?.crashFreeRate || 0).toFixed(2)}%
                        </span>
                      </div>
                    </div>
                    <div className="text-xs text-gray-500">Target: &gt;99.5%</div>
                  </div>

                  <div className="p-4 bg-black/30 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-400">Avg Page Load Time</span>
                      <span className={`text-lg font-bold ${getStatusColor(3000, metrics.quality?.avgPageLoadTime || 0, true)}`}>
                        {(metrics.quality?.avgPageLoadTime || 0).toFixed(0)}ms
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">Target: &lt;3000ms</div>
                  </div>

                  <div className="p-4 bg-black/30 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-400">API Error Rate</span>
                      <div className="flex items-center gap-2">
                        {(metrics.quality?.apiErrorRate || 0) < 0.1 ? (
                          <CheckCircle className="w-5 h-5 text-[#00FF88]" />
                        ) : (
                          <XCircle className="w-5 h-5 text-[#FF006E]" />
                        )}
                        <span className={`text-lg font-bold ${getStatusColor(0.1, metrics.quality?.apiErrorRate || 0, true)}`}>
                          {(metrics.quality?.apiErrorRate || 0).toFixed(3)}%
                        </span>
                      </div>
                    </div>
                    <div className="text-xs text-gray-500">Target: &lt;0.1%</div>
                  </div>

                  <div className="p-4 bg-black/30 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-400">NPS Score</span>
                      <div className="flex items-center gap-2">
                        {(metrics.quality?.npsScore || 0) >= 50 ? (
                          <CheckCircle className="w-5 h-5 text-[#00FF88]" />
                        ) : (
                          <XCircle className="w-5 h-5 text-[#FF006E]" />
                        )}
                        <span className={`text-lg font-bold ${getStatusColor(metrics.quality?.npsScore || 0, 50)}`}>
                          {metrics.quality?.npsScore || 0}
                        </span>
                      </div>
                    </div>
                    <div className="text-xs text-gray-500">Target: &gt;50</div>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <Clock className="w-6 h-6 text-[#B537F2]" />
                  Retention Curve
                </h2>

                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-400">Day 1 Retention</span>
                      <span className="text-lg font-bold text-[#00FF88]">
                        {(metrics.retention?.day1 || 0).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-[#00FF88] h-2 rounded-full transition-all duration-300"
                        style={{ width: `${metrics.retention?.day1 || 0}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-400">Day 7 Retention</span>
                      <span className="text-lg font-bold text-[#00D9FF]">
                        {(metrics.retention?.day7 || 0).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-[#00D9FF] h-2 rounded-full transition-all duration-300"
                        style={{ width: `${metrics.retention?.day7 || 0}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-400">Day 30 Retention</span>
                      <span className="text-lg font-bold text-[#B537F2]">
                        {(metrics.retention?.day30 || 0).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-[#B537F2] h-2 rounded-full transition-all duration-300"
                        style={{ width: `${metrics.retention?.day30 || 0}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-400">Day 90 Retention</span>
                      <span className="text-lg font-bold text-[#FFD700]">
                        {(metrics.retention?.day90 || 0).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-[#FFD700] h-2 rounded-full transition-all duration-300"
                        style={{ width: `${metrics.retention?.day90 || 0}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {metrics.performance && (
              <div className="p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <Zap className="w-6 h-6 text-[#FFD700]" />
                  Current Page Performance
                </h2>

                <div className="grid gap-4 md:grid-cols-5">
                  <div className="p-4 bg-black/30 rounded-lg">
                    <div className="text-2xl font-bold text-[#00FF88] mb-1">
                      {Math.round(metrics.performance.pageLoadTime)}ms
                    </div>
                    <div className="text-xs text-gray-400">Page Load</div>
                  </div>

                  <div className="p-4 bg-black/30 rounded-lg">
                    <div className="text-2xl font-bold text-[#00D9FF] mb-1">
                      {Math.round(metrics.performance.dnsLookupTime)}ms
                    </div>
                    <div className="text-xs text-gray-400">DNS Lookup</div>
                  </div>

                  <div className="p-4 bg-black/30 rounded-lg">
                    <div className="text-2xl font-bold text-[#B537F2] mb-1">
                      {Math.round(metrics.performance.tcpConnectTime)}ms
                    </div>
                    <div className="text-xs text-gray-400">TCP Connect</div>
                  </div>

                  <div className="p-4 bg-black/30 rounded-lg">
                    <div className="text-2xl font-bold text-[#FFD700] mb-1">
                      {Math.round(metrics.performance.serverResponseTime)}ms
                    </div>
                    <div className="text-xs text-gray-400">Server Response</div>
                  </div>

                  <div className="p-4 bg-black/30 rounded-lg">
                    <div className="text-2xl font-bold text-[#FF006E] mb-1">
                      {Math.round(metrics.performance.domLoadTime)}ms
                    </div>
                    <div className="text-xs text-gray-400">DOM Load</div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
