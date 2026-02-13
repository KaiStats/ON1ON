import { useState, useEffect } from 'react';
import { AlertCircle, TrendingUp, Calendar, CheckCircle2, Clock, Target, DollarSign } from 'lucide-react';
import { getActiveActionPlan, completeAction, type ActionPlan, type InterventionAction } from '../lib/interventionEngine';
import { supabase } from '../lib/supabase';
import { CounselorCallCard } from './CounselorCallCard';

export default function ActionPlanDashboard() {
  const [actionPlan, setActionPlan] = useState<ActionPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [completingAction, setCompletingAction] = useState<string | null>(null);

  useEffect(() => {
    loadActionPlan();
  }, []);

  const loadActionPlan = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const plan = await getActiveActionPlan(user.id);
      setActionPlan(plan);
    } catch (error) {
      console.error('Error loading action plan:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteAction = async (assignmentId: string, helpful: boolean) => {
    setCompletingAction(assignmentId);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await completeAction(assignmentId, user.id, {
        wasHelpful: helpful
      });

      // Reload action plan
      await loadActionPlan();
    } catch (error) {
      console.error('Error completing action:', error);
    } finally {
      setCompletingAction(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!actionPlan) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No Active Action Plan</h3>
          <p className="mt-1 text-sm text-gray-500">
            Complete a risk assessment to generate your personalized action plan
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Risk Context */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Your Action Plan</h2>
            <p className="mt-1 text-sm text-gray-500">
              Personalized recommendations to improve your financial health
            </p>
          </div>
          <div className={`px-4 py-2 rounded-full text-sm font-medium ${
            actionPlan.healthGrade === 'CRITICAL' ? 'bg-red-100 text-red-800' :
            actionPlan.healthGrade === 'WARNING' ? 'bg-amber-100 text-amber-800' :
            actionPlan.healthGrade === 'CAUTION' ? 'bg-yellow-100 text-yellow-800' :
            'bg-green-100 text-green-800'
          }`}>
            {actionPlan.healthGrade}
          </div>
        </div>

        {/* Current Status */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="border-l-4 border-red-500 pl-4">
            <div className="text-sm text-gray-500">Risk Score</div>
            <div className="text-2xl font-bold text-gray-900">{actionPlan.riskScore}</div>
          </div>
          {actionPlan.daysToDefault && (
            <div className="border-l-4 border-amber-500 pl-4">
              <div className="text-sm text-gray-500">Days to Default</div>
              <div className="text-2xl font-bold text-gray-900">{actionPlan.daysToDefault}</div>
            </div>
          )}
          <div className="border-l-4 border-blue-500 pl-4">
            <div className="text-sm text-gray-500">Actions to Take</div>
            <div className="text-2xl font-bold text-gray-900">{actionPlan.recommendedActions.length}</div>
          </div>
          <div className="border-l-4 border-green-500 pl-4">
            <div className="text-sm text-gray-500">Success Rate</div>
            <div className="text-2xl font-bold text-gray-900">
              {Math.round(actionPlan.estimatedTotalImpact.successProbability * 100)}%
            </div>
          </div>
        </div>
      </div>

      {/* Root Causes */}
      {actionPlan.rootCauses.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Why You're At Risk</h3>
          <div className="space-y-3">
            {actionPlan.rootCauses.map((cause, index) => (
              <div key={index} className="border-l-4 border-amber-500 pl-4">
                <div className="font-medium text-gray-900">{cause.category.replace(/_/g, ' ')}</div>
                <div className="text-sm text-gray-600 mt-1">{cause.description}</div>
                {cause.contributingFactors.length > 0 && (
                  <div className="mt-2 text-xs text-gray-500">
                    Factors: {cause.contributingFactors.slice(0, 2).join(', ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Estimated Impact */}
      <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          If You Complete All Actions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg p-4">
            <div className="flex items-center">
              <TrendingUp className="h-6 w-6 text-green-600 mr-2" />
              <div>
                <div className="text-sm text-gray-500">Revenue Gain</div>
                <div className="text-xl font-bold text-gray-900">
                  ${actionPlan.estimatedTotalImpact.revenueGain.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg p-4">
            <div className="flex items-center">
              <DollarSign className="h-6 w-6 text-blue-600 mr-2" />
              <div>
                <div className="text-sm text-gray-500">Cost Savings</div>
                <div className="text-xl font-bold text-gray-900">
                  ${actionPlan.estimatedTotalImpact.expenseReduction.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg p-4">
            <div className="flex items-center">
              <Clock className="h-6 w-6 text-amber-600 mr-2" />
              <div>
                <div className="text-sm text-gray-500">Days Gained</div>
                <div className="text-xl font-bold text-gray-900">
                  {actionPlan.estimatedTotalImpact.daysGained}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Cards */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Recommended Actions</h3>
        {actionPlan.recommendedActions.map((action, index) => {
          // Special rendering for counselor call (burnout/disengagement intervention)
          if (action.actionCode === 'SCHEDULE_COUNSELOR_CALL') {
            return (
              <CounselorCallCard
                key={index}
                action={action}
                onSchedule={() => handleCompleteAction(action.id!, true)}
              />
            );
          }

          // Standard action card for all other actions
          return (
            <ActionCard
              key={index}
              action={action}
              priority={index + 1}
              onComplete={(helpful) => handleCompleteAction(action.id!, helpful)}
              completing={completingAction === action.id}
            />
          );
        })}
      </div>
    </div>
  );
}

interface ActionCardProps {
  action: InterventionAction;
  priority: number;
  onComplete: (helpful: boolean) => void;
  completing: boolean;
}

function ActionCard({ action, priority, onComplete, completing }: ActionCardProps) {
  const [showDetails, setShowDetails] = useState(false);

  const effortColors = {
    LOW: 'bg-green-100 text-green-800',
    MODERATE: 'bg-yellow-100 text-yellow-800',
    HIGH: 'bg-red-100 text-red-800'
  };

  const timeframeLabels = {
    IMMEDIATELY: 'Do Today',
    THIS_WEEK: 'This Week',
    THIS_MONTH: 'This Month',
    ONGOING: 'Ongoing'
  };

  return (
    <div className="bg-white rounded-lg shadow hover:shadow-md transition-shadow">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-800 font-semibold text-sm">
                {priority}
              </span>
              <div>
                <h4 className="text-lg font-semibold text-gray-900">{action.actionName}</h4>
                <p className="text-sm text-gray-600 mt-1">{action.actionDescription}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${effortColors[action.effortLevel]}`}>
              {action.effortLevel}
            </span>
          </div>
        </div>

        {/* Metrics */}
        <div className="mt-4 flex items-center gap-6 text-sm">
          <div className="flex items-center text-green-600">
            <Target className="h-4 w-4 mr-1" />
            <span className="font-medium">{Math.round(action.successRate * 100)}% success rate</span>
          </div>
          <div className="flex items-center text-gray-600">
            <Calendar className="h-4 w-4 mr-1" />
            <span>{timeframeLabels[action.timeframe]}</span>
          </div>
          {action.estimatedImpact.revenue && action.estimatedImpact.revenue > 0 && (
            <div className="flex items-center text-blue-600">
              <TrendingUp className="h-4 w-4 mr-1" />
              <span>+${action.estimatedImpact.revenue}</span>
            </div>
          )}
          {action.estimatedImpact.daysGained && action.estimatedImpact.daysGained > 0 && (
            <div className="flex items-center text-amber-600">
              <Clock className="h-4 w-4 mr-1" />
              <span>+{action.estimatedImpact.daysGained} days</span>
            </div>
          )}
        </div>

        {/* Instructions */}
        {showDetails && (
          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            <h5 className="font-medium text-gray-900 mb-2">How to do this:</h5>
            <p className="text-sm text-gray-700">{action.instructionText}</p>
          </div>
        )}

        {/* Actions */}
        <div className="mt-4 flex items-center gap-3">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            {showDetails ? 'Hide Details' : 'Show Instructions'}
          </button>

          <div className="flex-1"></div>

          <button
            onClick={() => onComplete(true)}
            disabled={completing}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{completing ? 'Completing...' : 'Mark Complete'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
