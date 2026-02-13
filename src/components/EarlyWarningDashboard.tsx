import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import {
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  Clock,
  DollarSign,
  Activity,
  MapPin,
  Calendar,
  Target,
  Shield,
  AlertCircle,
  CheckCircle,
  ChevronRight,
  RefreshCw,
  Bell
} from 'lucide-react';

interface RiskSignal {
  tier: 1 | 2 | 3;
  signal: string;
  severity: 'CRITICAL' | 'WARNING' | 'STRESS';
  value: string;
  daysOut: number;
  weight: number;
  description: string;
  recommendedAction: string;
}

interface RiskAssessment {
  id: string;
  assessment_date: string;
  risk_score: number;
  health_grade: 'CRITICAL' | 'WARNING' | 'CAUTION' | 'HEALTHY';
  default_probability: number;
  estimated_days_to_default: number | null;
  tier1_signals: RiskSignal[];
  tier2_signals: RiskSignal[];
  tier3_signals: RiskSignal[];
  all_signals: RiskSignal[];
  recommended_action: string;
}

interface RiskAlert {
  id: string;
  alert_type: string;
  priority: number;
  title: string;
  message: string;
  recommended_actions: string[];
  is_read: boolean;
  created_at: string;
}

export default function EarlyWarningDashboard() {
  const { user } = useAuth();
  const [assessment, setAssessment] = useState<RiskAssessment | null>(null);
  const [alerts, setAlerts] = useState<RiskAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      loadRiskData();
    }
  }, [user]);

  const loadRiskData = async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError(null);

      // Load latest risk assessment
      const { data: assessmentData, error: assessmentError } = await supabase
        .from('risk_assessments')
        .select('*')
        .eq('user_id', user.id)
        .order('assessment_date', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (assessmentError) throw assessmentError;

      if (assessmentData) {
        setAssessment(assessmentData);
      }

      // Load unread alerts
      const { data: alertsData, error: alertsError } = await supabase
        .from('risk_alerts')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_read', false)
        .order('priority', { ascending: false })
        .limit(10);

      if (alertsError) throw alertsError;

      if (alertsData) {
        setAlerts(alertsData);
      }

    } catch (err: any) {
      console.error('Error loading risk data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    if (!user) return;

    try {
      setRefreshing(true);

      // Call edge function to recalculate risk
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/risk-assessment-hourly`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({ userId: user.id }),
        }
      );

      if (!response.ok) throw new Error('Failed to refresh risk assessment');

      await loadRiskData();
    } catch (err: any) {
      console.error('Error refreshing:', err);
      setError(err.message);
    } finally {
      setRefreshing(false);
    }
  };

  const markAlertRead = async (alertId: string) => {
    await supabase
      .from('risk_alerts')
      .update({ is_read: true })
      .eq('id', alertId);

    setAlerts(alerts.filter(a => a.id !== alertId));
  };

  const getHealthColor = (grade: string) => {
    switch (grade) {
      case 'CRITICAL': return 'text-red-600 bg-red-50 border-red-200';
      case 'WARNING': return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'CAUTION': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-green-600 bg-green-50 border-green-200';
    }
  };

  const getHealthIcon = (grade: string) => {
    switch (grade) {
      case 'CRITICAL': return <AlertTriangle className="w-8 h-8 text-red-600" />;
      case 'WARNING': return <AlertCircle className="w-8 h-8 text-amber-600" />;
      case 'CAUTION': return <Activity className="w-8 h-8 text-yellow-600" />;
      default: return <CheckCircle className="w-8 h-8 text-green-600" />;
    }
  };

  const getTierIcon = (tier: number) => {
    switch (tier) {
      case 1: return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 2: return <AlertCircle className="w-5 h-5 text-amber-600" />;
      case 3: return <Activity className="w-5 h-5 text-yellow-600" />;
      default: return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="h-32 bg-gray-200 rounded"></div>
              <div className="h-32 bg-gray-200 rounded"></div>
              <div className="h-32 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <AlertTriangle className="w-12 h-12 text-red-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Risk Data</h3>
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={loadRiskData}
              className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
            <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Risk Assessment Available</h3>
            <p className="text-gray-600 mb-6">
              Your first risk assessment will be generated within 24 hours of connecting your data sources.
            </p>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 inline-flex items-center gap-2"
            >
              <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
              Generate Assessment Now
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Early Warning System</h1>
            <p className="text-gray-600 mt-1">
              Last updated: {new Date(assessment.assessment_date).toLocaleString()}
            </p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 inline-flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Unread Alerts */}
        {alerts.length > 0 && (
          <div className="mb-6 space-y-3">
            {alerts.map(alert => (
              <div
                key={alert.id}
                className={`bg-white border-l-4 rounded-lg p-4 shadow-sm ${
                  alert.alert_type === 'IMMEDIATE' ? 'border-red-600' :
                  alert.alert_type === 'URGENT' ? 'border-amber-600' :
                  'border-blue-600'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <Bell className={`w-5 h-5 mt-0.5 ${
                      alert.alert_type === 'IMMEDIATE' ? 'text-red-600' :
                      alert.alert_type === 'URGENT' ? 'text-amber-600' :
                      'text-blue-600'
                    }`} />
                    <div>
                      <h4 className="font-semibold text-gray-900">{alert.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{alert.message}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => markAlertRead(alert.id)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Risk Score Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          {/* Overall Health */}
          <div className={`bg-white border-2 rounded-xl p-6 ${getHealthColor(assessment.health_grade)}`}>
            <div className="flex items-center justify-between mb-4">
              {getHealthIcon(assessment.health_grade)}
              <div className="text-right">
                <div className="text-3xl font-bold">{assessment.risk_score}</div>
                <div className="text-sm">Risk Score</div>
              </div>
            </div>
            <div className="text-lg font-semibold mb-1">{assessment.health_grade}</div>
            <div className="text-sm opacity-80">
              {assessment.health_grade === 'HEALTHY' && 'Business is financially healthy'}
              {assessment.health_grade === 'CAUTION' && 'Elevated risk factors detected'}
              {assessment.health_grade === 'WARNING' && 'Warning signs present'}
              {assessment.health_grade === 'CRITICAL' && 'Immediate action required'}
            </div>
          </div>

          {/* Default Probability */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <Target className="w-8 h-8 text-blue-600" />
              <div>
                <div className="text-3xl font-bold">{(assessment.default_probability * 100).toFixed(0)}%</div>
                <div className="text-sm text-gray-600">Default Risk</div>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-4">
              <div
                className={`h-2 rounded-full ${
                  assessment.default_probability >= 0.5 ? 'bg-red-600' :
                  assessment.default_probability >= 0.3 ? 'bg-amber-500' :
                  'bg-green-500'
                }`}
                style={{ width: `${assessment.default_probability * 100}%` }}
              />
            </div>
          </div>

          {/* Days to Default */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <Clock className="w-8 h-8 text-purple-600" />
              <div>
                <div className="text-3xl font-bold">
                  {assessment.estimated_days_to_default || '∞'}
                </div>
                <div className="text-sm text-gray-600">Days Estimate</div>
              </div>
            </div>
            <div className="text-sm text-gray-500">
              {assessment.estimated_days_to_default
                ? `Early warning detected ${assessment.estimated_days_to_default} days out`
                : 'No immediate risk detected'}
            </div>
          </div>
        </div>

        {/* Signal Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Tier 1 Signals */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <h3 className="font-semibold text-gray-900">Tier 1: Critical</h3>
              <span className="ml-auto text-sm text-gray-500">60-90 days</span>
            </div>
            {assessment.tier1_signals.length > 0 ? (
              <div className="space-y-3">
                {assessment.tier1_signals.map((signal, idx) => (
                  <div key={idx} className="p-3 bg-red-50 rounded-lg">
                    <div className="font-medium text-sm text-red-900">{signal.signal}</div>
                    <div className="text-xs text-red-700 mt-1">{signal.value}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-gray-500 italic">No critical signals</div>
            )}
          </div>

          {/* Tier 2 Signals */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <AlertCircle className="w-5 h-5 text-amber-600" />
              <h3 className="font-semibold text-gray-900">Tier 2: Warning</h3>
              <span className="ml-auto text-sm text-gray-500">30-60 days</span>
            </div>
            {assessment.tier2_signals.length > 0 ? (
              <div className="space-y-3">
                {assessment.tier2_signals.map((signal, idx) => (
                  <div key={idx} className="p-3 bg-amber-50 rounded-lg">
                    <div className="font-medium text-sm text-amber-900">{signal.signal}</div>
                    <div className="text-xs text-amber-700 mt-1">{signal.value}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-gray-500 italic">No warning signals</div>
            )}
          </div>

          {/* Tier 3 Signals */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-5 h-5 text-yellow-600" />
              <h3 className="font-semibold text-gray-900">Tier 3: Stress</h3>
              <span className="ml-auto text-sm text-gray-500">15-30 days</span>
            </div>
            {assessment.tier3_signals.length > 0 ? (
              <div className="space-y-3">
                {assessment.tier3_signals.map((signal, idx) => (
                  <div key={idx} className="p-3 bg-yellow-50 rounded-lg">
                    <div className="font-medium text-sm text-yellow-900">{signal.signal}</div>
                    <div className="text-xs text-yellow-700 mt-1">{signal.value}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-gray-500 italic">No stress signals</div>
            )}
          </div>
        </div>

        {/* Detailed Signals */}
        {assessment.all_signals.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed Analysis</h3>
            <div className="space-y-4">
              {assessment.all_signals.map((signal, idx) => (
                <div key={idx} className="border-l-4 pl-4 py-2" style={{
                  borderColor: signal.tier === 1 ? '#DC2626' : signal.tier === 2 ? '#F59E0B' : '#FCD34D'
                }}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {getTierIcon(signal.tier)}
                        <span className="font-semibold text-gray-900">{signal.signal}</span>
                        <span className="text-sm text-gray-500">({signal.value})</span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{signal.description}</p>
                      <div className="flex items-center gap-2 text-sm">
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded">
                          {signal.daysOut} days early warning
                        </span>
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded">
                          {signal.weight} risk points
                        </span>
                      </div>
                      <div className="mt-2 p-2 bg-blue-50 rounded text-sm text-blue-900">
                        <span className="font-medium">Action:</span> {signal.recommendedAction}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
