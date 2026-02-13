import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Users, DollarSign, Calendar, FileText } from 'lucide-react';

interface OperatorData {
  id: string;
  business_name: string;
  full_name: string;
  phone: string;
  email: string;
  loan_amount: number;
  monthly_payment: number;
  current_monthly_revenue: number;
  risk_score: number;
  health_grade: string;
  default_probability: number;
  days_cash_on_hand: number;
  last_assessment: string;
}

interface LenderAlert {
  id: string;
  operator_id: string;
  operator_name: string;
  alert_type: string;
  risk_score: number;
  urgency: string;
  message: string;
  sent_at: string;
  read_at: string | null;
}

export default function LenderPortal() {
  const { user } = useAuth();
  const [operators, setOperators] = useState<OperatorData[]>([]);
  const [alerts, setAlerts] = useState<LenderAlert[]>([]);
  const [filter, setFilter] = useState<'all' | 'at_risk' | 'healthy'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOperator, setSelectedOperator] = useState<OperatorData | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, [user, filter]);

  async function loadDashboardData() {
    if (!user) return;

    setIsLoading(true);

    try {
      // Get lender ID for current user
      const { data: lenderUser } = await supabase
        .from('lender_users')
        .select('lender_id')
        .eq('user_id', user.id)
        .single();

      if (!lenderUser) {
        console.log('User is not a lender');
        setIsLoading(false);
        return;
      }

      // Get assigned operators with latest risk assessment
      const { data: assignments } = await supabase
        .from('lender_operator_assignments')
        .select(`
          *,
          operator:user_profiles!lender_operator_assignments_operator_id_fkey(
            id,
            business_name,
            full_name,
            phone,
            email,
            current_monthly_revenue
          )
        `)
        .eq('lender_id', lenderUser.lender_id)
        .eq('status', 'active');

      if (assignments) {
        // Get latest risk assessment for each operator
        const operatorIds = assignments.map(a => a.operator_id);
        const { data: riskAssessments } = await supabase
          .from('risk_assessments')
          .select('*')
          .in('user_id', operatorIds)
          .order('assessed_at', { ascending: false });

        const operatorsData: OperatorData[] = assignments.map(assignment => {
          const latestRisk = riskAssessments?.find(r => r.user_id === assignment.operator_id);
          const operator = assignment.operator;

          return {
            id: assignment.operator_id,
            business_name: operator.business_name || 'Unknown',
            full_name: operator.full_name || 'Unknown',
            phone: operator.phone || '',
            email: operator.email || '',
            loan_amount: parseFloat(assignment.loan_amount || 0),
            monthly_payment: parseFloat(assignment.monthly_payment || 0),
            current_monthly_revenue: parseFloat(operator.current_monthly_revenue || 0),
            risk_score: latestRisk?.risk_score || 0,
            health_grade: latestRisk?.health_grade || 'UNKNOWN',
            default_probability: latestRisk?.default_probability || 0,
            days_cash_on_hand: latestRisk?.days_cash_on_hand || 0,
            last_assessment: latestRisk?.assessed_at || 'Never',
          };
        });

        // Apply filter
        let filtered = operatorsData;
        if (filter === 'at_risk') {
          filtered = operatorsData.filter(op => op.risk_score > 50);
        } else if (filter === 'healthy') {
          filtered = operatorsData.filter(op => op.risk_score <= 50);
        }

        setOperators(filtered);
      }

      // Get recent alerts
      const { data: alertsData } = await supabase
        .from('lender_alerts')
        .select(`
          *,
          operator:user_profiles!lender_alerts_operator_id_fkey(business_name)
        `)
        .eq('lender_id', lenderUser.lender_id)
        .order('sent_at', { ascending: false })
        .limit(20);

      if (alertsData) {
        setAlerts(alertsData.map(alert => ({
          id: alert.id,
          operator_id: alert.operator_id,
          operator_name: alert.operator.business_name,
          alert_type: alert.alert_type,
          risk_score: alert.risk_score,
          urgency: alert.urgency,
          message: alert.message,
          sent_at: alert.sent_at,
          read_at: alert.read_at,
        })));
      }

    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  }

  async function markAlertRead(alertId: string) {
    await supabase
      .from('lender_alerts')
      .update({ read_at: new Date().toISOString() })
      .eq('id', alertId);

    loadDashboardData();
  }

  function getHealthGradeBadge(grade: string) {
    const colors = {
      CRITICAL: 'bg-red-100 text-red-800 border-red-300',
      WARNING: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      CAUTION: 'bg-orange-100 text-orange-800 border-orange-300',
      HEALTHY: 'bg-green-100 text-green-800 border-green-300',
      UNKNOWN: 'bg-gray-100 text-gray-800 border-gray-300',
    };

    return colors[grade as keyof typeof colors] || colors.UNKNOWN;
  }

  const stats = {
    total: operators.length,
    atRisk: operators.filter(op => op.risk_score > 50).length,
    healthy: operators.filter(op => op.risk_score <= 50).length,
    totalLoaned: operators.reduce((sum, op) => sum + op.loan_amount, 0),
    unreadAlerts: alerts.filter(a => !a.read_at).length,
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading lender dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Lender Portfolio Dashboard</h1>
        <p className="text-gray-600">Monitor your food truck loan portfolio in real-time</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-5 h-5 text-blue-600" />
            <span className="text-sm font-medium text-gray-600">Total Operators</span>
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.total}</div>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <span className="text-sm font-medium text-gray-600">At Risk</span>
          </div>
          <div className="text-3xl font-bold text-red-600">{stats.atRisk}</div>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span className="text-sm font-medium text-gray-600">Healthy</span>
          </div>
          <div className="text-3xl font-bold text-green-600">{stats.healthy}</div>
        </div>

        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-1">
            <DollarSign className="w-5 h-5 text-purple-600" />
            <span className="text-sm font-medium text-gray-600">Total Loaned</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">${(stats.totalLoaned / 1000000).toFixed(1)}M</div>
        </div>

        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className="w-5 h-5 text-orange-600" />
            <span className="text-sm font-medium text-gray-600">Unread Alerts</span>
          </div>
          <div className="text-3xl font-bold text-orange-600">{stats.unreadAlerts}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg font-medium ${
            filter === 'all'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          All Operators ({operators.length})
        </button>
        <button
          onClick={() => setFilter('at_risk')}
          className={`px-4 py-2 rounded-lg font-medium ${
            filter === 'at_risk'
              ? 'bg-red-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          At Risk ({stats.atRisk})
        </button>
        <button
          onClick={() => setFilter('healthy')}
          className={`px-4 py-2 rounded-lg font-medium ${
            filter === 'healthy'
              ? 'bg-green-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Healthy ({stats.healthy})
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Operators List */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold text-gray-900">Operators</h2>

          {operators.length === 0 ? (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-12 text-center">
              <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Operators Found</h3>
              <p className="text-gray-600">No operators match the selected filter.</p>
            </div>
          ) : (
            operators.map(op => (
              <div
                key={op.id}
                className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setSelectedOperator(op)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-lg text-gray-900">{op.business_name}</h3>
                    <p className="text-sm text-gray-600">{op.full_name}</p>
                  </div>

                  <span className={`px-3 py-1 text-sm font-semibold rounded border ${getHealthGradeBadge(op.health_grade)}`}>
                    {op.health_grade}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Risk Score</p>
                    <p className={`font-bold text-lg ${op.risk_score > 50 ? 'text-red-600' : 'text-green-600'}`}>
                      {op.risk_score}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-600">Default Prob.</p>
                    <p className="font-bold text-lg">{op.default_probability.toFixed(1)}%</p>
                  </div>

                  <div>
                    <p className="text-gray-600">Cash Days</p>
                    <p className="font-bold text-lg">{op.days_cash_on_hand}</p>
                  </div>

                  <div>
                    <p className="text-gray-600">Monthly Payment</p>
                    <p className="font-bold text-lg">${op.monthly_payment.toLocaleString()}</p>
                  </div>
                </div>

                {op.risk_score > 60 && (
                  <div className="mt-4 flex items-center gap-2 text-sm text-red-700 bg-red-50 p-3 rounded">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Intervention recommended - Contact operator</span>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Recent Alerts */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-gray-900">Recent Alerts</h2>

          <div className="space-y-3">
            {alerts.length === 0 ? (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
                <CheckCircle className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">No alerts</p>
              </div>
            ) : (
              alerts.slice(0, 10).map(alert => (
                <div
                  key={alert.id}
                  className={`border rounded-lg p-4 ${
                    alert.read_at
                      ? 'bg-gray-50 border-gray-200'
                      : 'bg-white border-orange-300 shadow-sm'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="font-semibold text-sm text-gray-900">
                      {alert.operator_name}
                    </div>
                    <span className={`text-xs px-2 py-1 rounded font-semibold ${
                      alert.urgency === 'immediate'
                        ? 'bg-red-100 text-red-800'
                        : alert.urgency === 'urgent'
                        ? 'bg-orange-100 text-orange-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {alert.urgency}
                    </span>
                  </div>

                  <p className="text-sm text-gray-700 mb-2">{alert.message}</p>

                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{new Date(alert.sent_at).toLocaleDateString()}</span>
                    {!alert.read_at && (
                      <button
                        onClick={() => markAlertRead(alert.id)}
                        className="text-blue-600 hover:text-blue-700 font-medium"
                      >
                        Mark Read
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
