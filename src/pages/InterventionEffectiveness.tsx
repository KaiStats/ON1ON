import { useState, useEffect } from 'react';
import { TrendingUp, Target, CheckCircle, XCircle, AlertCircle, DollarSign, Clock } from 'lucide-react';
import { getInterventionStats } from '../lib/outcomeTracker';
import { supabase } from '../lib/supabase';

interface EffectivenessStats {
  total_outcomes: number;
  successful: number;
  partially_successful: number;
  no_impact: number;
  success_rate: number;
  avg_revenue_change: number;
  avg_expense_change: number;
  avg_risk_reduction: number;
  defaults_prevented: number;
  avg_days_gained: number;
}

export default function InterventionEffectiveness() {
  const [stats, setStats] = useState<EffectivenessStats | null>(null);
  const [categoryStats, setCategoryStats] = useState<Record<string, EffectivenessStats>>({});
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      // Overall stats
      const overallStats = await getInterventionStats();
      setStats(overallStats);

      // Category-specific stats
      const categories = [
        'REVENUE_OPTIMIZATION',
        'CASH_FLOW_MANAGEMENT',
        'EXPENSE_REDUCTION',
        'OPERATIONAL_EFFICIENCY',
        'ENGAGEMENT',
        'FINANCIAL_PLANNING'
      ];

      const categoryData: Record<string, EffectivenessStats> = {};
      for (const category of categories) {
        const catStats = await getInterventionStats(undefined, category);
        if (catStats && catStats.total_outcomes > 0) {
          categoryData[category] = catStats;
        }
      }

      setCategoryStats(categoryData);
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const displayStats = selectedCategory === 'all' ? stats : categoryStats[selectedCategory];

  if (!displayStats || displayStats.total_outcomes === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No Data Yet</h3>
            <p className="mt-1 text-sm text-gray-500">
              Intervention effectiveness data will appear here after actions are completed and measured.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Intervention Effectiveness</h1>
        <p className="mt-2 text-sm text-gray-600">
          Real-world data on which actions actually work to prevent defaults
        </p>
      </div>

      {/* Category Filter */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedCategory === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Actions
          </button>
          {Object.keys(categoryStats).map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedCategory === category
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Success Rate</p>
              <p className="text-3xl font-bold text-green-600 mt-2">
                {Math.round(displayStats.success_rate * 100)}%
              </p>
            </div>
            <Target className="h-12 w-12 text-green-600 opacity-20" />
          </div>
          <p className="text-xs text-gray-500 mt-2">
            {displayStats.successful + displayStats.partially_successful} of {displayStats.total_outcomes} actions
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg Revenue Impact</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">
                ${Math.round(displayStats.avg_revenue_change || 0).toLocaleString()}
              </p>
            </div>
            <DollarSign className="h-12 w-12 text-blue-600 opacity-20" />
          </div>
          <p className="text-xs text-gray-500 mt-2">Per completed action</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Defaults Prevented</p>
              <p className="text-3xl font-bold text-purple-600 mt-2">
                {displayStats.defaults_prevented || 0}
              </p>
            </div>
            <CheckCircle className="h-12 w-12 text-purple-600 opacity-20" />
          </div>
          <p className="text-xs text-gray-500 mt-2">
            {displayStats.total_outcomes > 0
              ? Math.round((displayStats.defaults_prevented / displayStats.total_outcomes) * 100)
              : 0}% prevention rate
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg Days Gained</p>
              <p className="text-3xl font-bold text-amber-600 mt-2">
                {Math.round(displayStats.avg_days_gained || 0)}
              </p>
            </div>
            <Clock className="h-12 w-12 text-amber-600 opacity-20" />
          </div>
          <p className="text-xs text-gray-500 mt-2">Additional runway time</p>
        </div>
      </div>

      {/* Outcome Distribution */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Outcome Distribution</h3>
        <div className="space-y-4">
          <OutcomeBar
            label="Successful"
            count={displayStats.successful}
            total={displayStats.total_outcomes}
            color="green"
            icon={CheckCircle}
          />
          <OutcomeBar
            label="Partially Successful"
            count={displayStats.partially_successful}
            total={displayStats.total_outcomes}
            color="blue"
            icon={TrendingUp}
          />
          <OutcomeBar
            label="No Impact"
            count={displayStats.no_impact}
            total={displayStats.total_outcomes}
            color="gray"
            icon={AlertCircle}
          />
        </div>
      </div>

      {/* Impact Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Financial Impact</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Average Revenue Change</span>
              <span className={`font-semibold ${
                (displayStats.avg_revenue_change || 0) > 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {(displayStats.avg_revenue_change || 0) > 0 ? '+' : ''}
                ${Math.round(displayStats.avg_revenue_change || 0).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Average Expense Change</span>
              <span className={`font-semibold ${
                (displayStats.avg_expense_change || 0) < 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {(displayStats.avg_expense_change || 0) > 0 ? '+' : ''}
                ${Math.round(displayStats.avg_expense_change || 0).toLocaleString()}
              </span>
            </div>
            <div className="pt-3 border-t">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-900">Net Financial Impact</span>
                <span className="text-lg font-bold text-green-600">
                  +${Math.round(
                    (displayStats.avg_revenue_change || 0) - (displayStats.avg_expense_change || 0)
                  ).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Risk Reduction</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Average Risk Score Reduction</span>
              <span className="text-2xl font-bold text-blue-600">
                -{Math.round(displayStats.avg_risk_reduction || 0)}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Lower risk score = healthier business. A 10-point reduction typically adds 30 days of runway.
            </p>
            <div className="pt-3 border-t">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-900">Estimated Days Gained</span>
                <span className="text-lg font-bold text-amber-600">
                  +{Math.round(displayStats.avg_days_gained || 0)} days
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Learning Insights */}
      <div className="mt-8 bg-blue-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Continuous Learning</h3>
        <p className="text-sm text-gray-700">
          These statistics are updated continuously as operators complete actions and outcomes are measured.
          The system learns which interventions work best and adjusts recommendations accordingly.
        </p>
        <p className="text-sm text-gray-700 mt-2">
          Measured outcomes: <strong>{displayStats.total_outcomes}</strong> |
          Data freshness: Outcomes measured 7-14 days after action completion
        </p>
      </div>
    </div>
  );
}

interface OutcomeBarProps {
  label: string;
  count: number;
  total: number;
  color: 'green' | 'blue' | 'gray';
  icon: React.ElementType;
}

function OutcomeBar({ label, count, total, color, icon: Icon }: OutcomeBarProps) {
  const percentage = total > 0 ? (count / total) * 100 : 0;

  const colorClasses = {
    green: 'bg-green-600',
    blue: 'bg-blue-600',
    gray: 'bg-gray-400'
  };

  const iconColorClasses = {
    green: 'text-green-600',
    blue: 'text-blue-600',
    gray: 'text-gray-600'
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Icon className={`h-4 w-4 ${iconColorClasses[color]}`} />
          <span className="text-sm font-medium text-gray-900">{label}</span>
        </div>
        <div className="text-sm text-gray-600">
          {count} ({Math.round(percentage)}%)
        </div>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className={`${colorClasses[color]} h-2 rounded-full transition-all`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
}
