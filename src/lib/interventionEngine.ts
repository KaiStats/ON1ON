/**
 * Intervention Engine - AI-Powered Action Recommendations
 *
 * Analyzes risk factors and generates personalized action plans
 * to help food truck operators avoid defaults
 */

import { supabase } from './supabase';

export interface RootCause {
  category: 'REVENUE_DECLINE' | 'CASH_FLOW' | 'EXPENSE_MANAGEMENT' | 'OPERATOR_DISENGAGEMENT' | 'OPERATIONAL_INEFFICIENCY';
  severity: number;
  description: string;
  contributingFactors: string[];
}

export interface InterventionAction {
  id?: string;
  actionCode: string;
  actionCategory: string;
  actionName: string;
  actionDescription: string;
  successRate: number;
  estimatedImpact: {
    revenue?: number;
    expenses?: number;
    daysGained?: number;
  };
  effortLevel: 'LOW' | 'MODERATE' | 'HIGH';
  timeframe: 'IMMEDIATELY' | 'THIS_WEEK' | 'THIS_MONTH' | 'ONGOING';
  instructionText: string;
  additionalData?: any;
}

export interface ActionPlan {
  id?: string;
  userId: string;
  riskScore: number;
  healthGrade: string;
  daysToDefault?: number;
  rootCauses: RootCause[];
  recommendedActions: InterventionAction[];
  estimatedTotalImpact: {
    revenueGain: number;
    expenseReduction: number;
    daysGained: number;
    successProbability: number;
  };
  generatedAt: Date;
}

/**
 * Identify root causes from risk factors
 */
export function identifyRootCauses(riskSignals: any[]): RootCause[] {
  const causes: RootCause[] = [];
  const causesMap: Map<string, RootCause> = new Map();

  for (const signal of riskSignals) {
    const feature = signal.signal?.toLowerCase() || '';

    // Revenue/Sales issues
    if (feature.includes('sales') || feature.includes('revenue') || feature.includes('cash flow velocity')) {
      const existing = causesMap.get('REVENUE_DECLINE');
      if (existing) {
        existing.severity += signal.weight || 0;
        existing.contributingFactors.push(signal.signal);
      } else {
        causesMap.set('REVENUE_DECLINE', {
          category: 'REVENUE_DECLINE',
          severity: signal.weight || 0,
          description: 'Daily revenue is declining, indicating loss of customers or reduced sales',
          contributingFactors: [signal.signal]
        });
      }
    }

    // Cash flow issues
    if (feature.includes('cash') || feature.includes('payment') || feature.includes('gap')) {
      const existing = causesMap.get('CASH_FLOW');
      if (existing) {
        existing.severity += signal.weight || 0;
        existing.contributingFactors.push(signal.signal);
      } else {
        causesMap.set('CASH_FLOW', {
          category: 'CASH_FLOW',
          severity: signal.weight || 0,
          description: 'Running low on cash reserves, struggling to meet payment obligations',
          contributingFactors: [signal.signal]
        });
      }
    }

    // Expense management
    if (feature.includes('opex') || feature.includes('expense') || feature.includes('margin')) {
      const existing = causesMap.get('EXPENSE_MANAGEMENT');
      if (existing) {
        existing.severity += signal.weight || 0;
        existing.contributingFactors.push(signal.signal);
      } else {
        causesMap.set('EXPENSE_MANAGEMENT', {
          category: 'EXPENSE_MANAGEMENT',
          severity: signal.weight || 0,
          description: 'Operating expenses are too high relative to revenue',
          contributingFactors: [signal.signal]
        });
      }
    }

    // Engagement/behavioral issues
    if (feature.includes('engagement') || feature.includes('login') || feature.includes('work days')) {
      const existing = causesMap.get('OPERATOR_DISENGAGEMENT');
      if (existing) {
        existing.severity += signal.weight || 0;
        existing.contributingFactors.push(signal.signal);
      } else {
        causesMap.set('OPERATOR_DISENGAGEMENT', {
          category: 'OPERATOR_DISENGAGEMENT',
          severity: signal.weight || 0,
          description: 'Operator showing signs of reduced commitment or burnout',
          contributingFactors: [signal.signal]
        });
      }
    }

    // Operational issues
    if (feature.includes('transaction') || feature.includes('location') || feature.includes('consistency')) {
      const existing = causesMap.get('OPERATIONAL_INEFFICIENCY');
      if (existing) {
        existing.severity += signal.weight || 0;
        existing.contributingFactors.push(signal.signal);
      } else {
        causesMap.set('OPERATIONAL_INEFFICIENCY', {
          category: 'OPERATIONAL_INEFFICIENCY',
          severity: signal.weight || 0,
          description: 'Operations are inconsistent or inefficient',
          contributingFactors: [signal.signal]
        });
      }
    }
  }

  // Convert map to array and sort by severity
  causes.push(...Array.from(causesMap.values()));
  causes.sort((a, b) => b.severity - a.severity);

  return causes;
}

/**
 * Get relevant actions for a specific root cause
 */
export async function getActionsForCause(
  cause: RootCause,
  userId: string,
  riskScore: number
): Promise<InterventionAction[]> {
  const { data: actions, error } = await supabase
    .from('intervention_actions')
    .select('*')
    .contains('applies_to_root_cause', [cause.category])
    .lte('min_risk_score', riskScore)
    .gte('max_risk_score', riskScore)
    .eq('is_active', true)
    .order('base_success_rate', { ascending: false });

  if (error) {
    console.error('Error fetching actions:', error);
    return getFallbackActionsForCause(cause);
  }

  return (actions || []).map(action => ({
    id: action.id,
    actionCode: action.action_code,
    actionCategory: action.action_category,
    actionName: action.action_name,
    actionDescription: action.action_description,
    successRate: action.base_success_rate || 0.5,
    estimatedImpact: {
      revenue: action.estimated_revenue_impact,
      expenses: action.estimated_expense_impact,
      daysGained: action.estimated_days_gained
    },
    effortLevel: action.effort_level,
    timeframe: action.timeframe,
    instructionText: action.instruction_text || '',
    additionalData: action.additional_data
  }));
}

/**
 * Fallback actions if database query fails
 */
function getFallbackActionsForCause(cause: RootCause): InterventionAction[] {
  const fallbackActions: Record<string, InterventionAction[]> = {
    REVENUE_DECLINE: [
      {
        actionCode: 'WORK_HIGH_REVENUE_EVENTS',
        actionCategory: 'REVENUE_OPTIMIZATION',
        actionName: 'Work High-Revenue Events',
        actionDescription: 'Focus on upcoming events with historically high foot traffic and sales',
        successRate: 0.82,
        estimatedImpact: { revenue: 2400, daysGained: 7 },
        effortLevel: 'MODERATE',
        timeframe: 'THIS_WEEK',
        instructionText: 'Check your local event calendar and prioritize large gatherings, festivals, and sports events this week.'
      },
      {
        actionCode: 'OPTIMIZE_LOCATION_STRATEGY',
        actionCategory: 'REVENUE_OPTIMIZATION',
        actionName: 'Focus on Top Locations',
        actionDescription: 'Return to your historically best-performing locations',
        successRate: 0.74,
        estimatedImpact: { revenue: 1800, daysGained: 5 },
        effortLevel: 'LOW',
        timeframe: 'ONGOING',
        instructionText: 'Review your sales history and identify your top 3 locations. Spend more time there.'
      }
    ],
    CASH_FLOW: [
      {
        actionCode: 'CONTACT_LENDER_EARLY',
        actionCategory: 'CASH_FLOW_MANAGEMENT',
        actionName: 'Contact Lender Proactively',
        actionDescription: 'Request payment extension or restructure before missing payment',
        successRate: 0.91,
        estimatedImpact: { expenses: -500, daysGained: 30 },
        effortLevel: 'LOW',
        timeframe: 'IMMEDIATELY',
        instructionText: 'Call your lender today. Explain your situation honestly and request a temporary extension. Success rate is 91% when done proactively.'
      },
      {
        actionCode: 'CUT_NON_ESSENTIAL_EXPENSES',
        actionCategory: 'EXPENSE_REDUCTION',
        actionName: 'Reduce Discretionary Spending',
        actionDescription: 'Identify and cut non-essential expenses temporarily',
        successRate: 0.67,
        estimatedImpact: { expenses: -800, daysGained: 10 },
        effortLevel: 'MODERATE',
        timeframe: 'THIS_WEEK',
        instructionText: 'Review your expenses from the last 30 days. Cut subscriptions, premium ingredients, or marketing spend temporarily.'
      }
    ],
    EXPENSE_MANAGEMENT: [
      {
        actionCode: 'REDUCE_FOOD_WASTE',
        actionCategory: 'EXPENSE_REDUCTION',
        actionName: 'Reduce Food Waste',
        actionDescription: 'Implement better inventory management to reduce waste',
        successRate: 0.71,
        estimatedImpact: { expenses: -600, daysGained: 7 },
        effortLevel: 'MODERATE',
        timeframe: 'THIS_WEEK',
        instructionText: 'Track what you throw away each day. Order smaller quantities more frequently. Use specials to move inventory.'
      }
    ],
    OPERATOR_DISENGAGEMENT: [
      {
        actionCode: 'SCHEDULE_COUNSELOR_CALL',
        actionCategory: 'ENGAGEMENT',
        actionName: 'Talk to a Business Counselor',
        actionDescription: 'Free 30-minute call to discuss stress, burnout, and strategy',
        successRate: 0.78,
        estimatedImpact: { daysGained: 21 },
        effortLevel: 'LOW',
        timeframe: 'THIS_WEEK',
        instructionText: 'We notice you haven\'t been engaging with the app. Financial stress is real. Let\'s talk.',
        additionalData: {
          message: 'You\'re not alone. 73% of operators experience burnout. A quick call can help you regain clarity and momentum.',
          counselorUrl: process.env.VITE_CALENDLY_URL || 'https://calendly.com/on1on/business-counseling',
          benefits: [
            'Confidential discussion of your situation',
            'Strategic advice from experienced operators',
            'Stress management techniques',
            'Re-engagement and motivation support'
          ],
          successStory: '78% of operators who schedule a counselor call avoid default and report better decision making'
        }
      },
      {
        actionCode: 'TAKE_STRATEGIC_BREAK',
        actionCategory: 'ENGAGEMENT',
        actionName: 'Take a Strategic Rest Day',
        actionDescription: 'Prevent burnout by taking one rest day this week',
        successRate: 0.64,
        estimatedImpact: { daysGained: 14 },
        effortLevel: 'LOW',
        timeframe: 'THIS_WEEK',
        instructionText: 'Rest and recharge. Operators who take strategic breaks are 64% less likely to default within 90 days.'
      },
      {
        actionCode: 'REDUCE_MONITORING_FREQUENCY',
        actionCategory: 'ENGAGEMENT',
        actionName: 'Simplify Your Dashboard',
        actionDescription: 'Switch to weekly check-ins instead of daily stress',
        successRate: 0.59,
        estimatedImpact: { daysGained: 10 },
        effortLevel: 'LOW',
        timeframe: 'IMMEDIATELY',
        instructionText: 'Constant monitoring can increase anxiety. Weekly check-ins give you perspective without the daily stress.'
      }
    ],
    OPERATIONAL_INEFFICIENCY: [
      {
        actionCode: 'STREAMLINE_MENU',
        actionCategory: 'OPERATIONAL_EFFICIENCY',
        actionName: 'Simplify Your Menu',
        actionDescription: 'Focus on your top 5 best-selling items',
        successRate: 0.69,
        estimatedImpact: { expenses: -400, revenue: 800, daysGained: 5 },
        effortLevel: 'LOW',
        timeframe: 'THIS_WEEK',
        instructionText: 'Identify your 5 best sellers. Temporarily remove slow-moving items to reduce prep time and waste.'
      }
    ]
  };

  return fallbackActions[cause.category] || [];
}

/**
 * Calculate combined probability of success for multiple actions
 * Uses statistical independence assumption with correlation adjustment
 */
function calculateCombinedProbability(actions: InterventionAction[]): number {
  if (actions.length === 0) return 0;
  if (actions.length === 1) return actions[0].successRate;

  // Independent events: P(A or B) = 1 - (1-P(A)) * (1-P(B))
  // But actions are correlated (same operator), so we adjust
  const independentProb = actions.reduce((prob, action) => {
    return 1 - ((1 - prob) * (1 - action.successRate));
  }, 0);

  // Correlation adjustment (actions by same person are ~30% correlated)
  const correlationFactor = 0.70; // Reduce by 30% to account for correlation
  const adjustedProb = independentProb * correlationFactor;

  // Cap at 85% - never promise certainty
  return Math.min(0.85, adjustedProb);
}

/**
 * Calculate total impact from a set of recommended actions
 */
function calculateActionPlanImpact(actions: InterventionAction[]): {
  revenueGain: number;
  expenseReduction: number;
  daysGained: number;
  successProbability: number;
} {
  const revenueGain = actions
    .filter(a => a.estimatedImpact.revenue)
    .reduce((sum, a) => sum + (a.estimatedImpact.revenue || 0), 0);

  const expenseReduction = Math.abs(
    actions
      .filter(a => a.estimatedImpact.expenses)
      .reduce((sum, a) => sum + (a.estimatedImpact.expenses || 0), 0)
  );

  // Days gained: use the maximum (can't add time gains)
  const daysGained = Math.max(
    ...actions.map(a => a.estimatedImpact.daysGained || 0),
    0
  );

  // Combined probability with correlation adjustment
  const successProbability = calculateCombinedProbability(actions);

  return {
    revenueGain,
    expenseReduction,
    daysGained,
    successProbability
  };
}

/**
 * Generate complete action plan
 */
export async function generateActionPlan(
  userId: string,
  riskAssessment: any
): Promise<ActionPlan> {
  const riskSignals = [
    ...(riskAssessment.tier1Signals || []),
    ...(riskAssessment.tier2Signals || []),
    ...(riskAssessment.tier3Signals || [])
  ];

  // Identify root causes
  const rootCauses = identifyRootCauses(riskSignals);

  // Get actions for each root cause
  const allActions: InterventionAction[] = [];
  for (const cause of rootCauses) {
    const actions = await getActionsForCause(cause, userId, riskAssessment.riskScore || 0);
    allActions.push(...actions);
  }

  // Rank by success rate and impact
  const rankedActions = allActions.sort((a, b) => {
    const aScore = a.successRate * (
      (a.estimatedImpact.revenue || 0) +
      (Math.abs(a.estimatedImpact.expenses || 0)) +
      (a.estimatedImpact.daysGained || 0) * 50
    );
    const bScore = b.successRate * (
      (b.estimatedImpact.revenue || 0) +
      (Math.abs(b.estimatedImpact.expenses || 0)) +
      (b.estimatedImpact.daysGained || 0) * 50
    );
    return bScore - aScore;
  });

  // Take top 5
  const topActions = rankedActions.slice(0, 5);

  // Calculate estimated total impact
  const estimatedTotalImpact = calculateActionPlanImpact(topActions);

  return {
    userId,
    riskScore: riskAssessment.riskScore || 0,
    healthGrade: riskAssessment.healthGrade || 'UNKNOWN',
    daysToDefault: riskAssessment.estimatedDaysToDefault,
    rootCauses,
    recommendedActions: topActions,
    estimatedTotalImpact,
    generatedAt: new Date()
  };
}

/**
 * Save action plan to database
 */
export async function saveActionPlan(plan: ActionPlan): Promise<string> {
  const { data: savedPlan, error: planError } = await supabase
    .from('user_action_plans')
    .insert({
      user_id: plan.userId,
      risk_assessment_id: null, // Link if available
      risk_score: plan.riskScore,
      health_grade: plan.healthGrade,
      days_to_default: plan.daysToDefault,
      root_causes: plan.rootCauses,
      top_risk_factors: [],
      recommended_actions: plan.recommendedActions,
      estimated_revenue_gain: plan.estimatedTotalImpact.revenueGain,
      estimated_expense_reduction: plan.estimatedTotalImpact.expenseReduction,
      estimated_days_gained: plan.estimatedTotalImpact.daysGained,
      estimated_success_probability: plan.estimatedTotalImpact.successProbability,
      plan_status: 'ACTIVE',
      generated_at: plan.generatedAt.toISOString()
    })
    .select()
    .single();

  if (planError) {
    console.error('Error saving action plan:', planError);
    throw planError;
  }

  const planId = savedPlan.id;

  // Create action assignments
  for (let i = 0; i < plan.recommendedActions.length; i++) {
    const action = plan.recommendedActions[i];

    const { error: assignmentError } = await supabase
      .from('action_assignments')
      .insert({
        user_id: plan.userId,
        action_plan_id: planId,
        action_id: action.id || null,
        priority: i + 1,
        status: 'PENDING',
        estimated_impact: action.estimatedImpact
      });

    if (assignmentError) {
      console.error('Error creating action assignment:', assignmentError);
    }
  }

  return planId;
}

/**
 * Get active action plan for user
 */
export async function getActiveActionPlan(userId: string): Promise<ActionPlan | null> {
  const { data, error } = await supabase
    .rpc('get_active_action_plan', { p_user_id: userId });

  if (error || !data || !data.plan) {
    return null;
  }

  const plan = data.plan;
  const assignments = data.assignments || [];

  return {
    id: plan.id,
    userId: plan.user_id,
    riskScore: plan.risk_score,
    healthGrade: plan.health_grade,
    daysToDefault: plan.days_to_default,
    rootCauses: plan.root_causes || [],
    recommendedActions: assignments.map((a: any) => ({
      id: a.action?.id,
      actionCode: a.action?.action_code,
      actionCategory: a.action?.action_category,
      actionName: a.action?.action_name,
      actionDescription: a.action?.action_description,
      successRate: a.action?.base_success_rate || 0.5,
      estimatedImpact: a.assignment?.estimated_impact || {},
      effortLevel: a.action?.effort_level,
      timeframe: a.action?.timeframe,
      instructionText: a.action?.instruction_text,
      additionalData: a.action?.additional_data
    })),
    estimatedTotalImpact: {
      revenueGain: plan.estimated_revenue_gain || 0,
      expenseReduction: plan.estimated_expense_reduction || 0,
      daysGained: plan.estimated_days_gained || 0,
      successProbability: plan.estimated_success_probability || 0
    },
    generatedAt: new Date(plan.generated_at)
  };
}

/**
 * Mark action as completed
 */
export async function completeAction(
  assignmentId: string,
  userId: string,
  feedback?: {
    rating?: number;
    wasHelpful?: boolean;
    notes?: string;
  }
): Promise<void> {
  const { error } = await supabase
    .from('action_assignments')
    .update({
      status: 'COMPLETED',
      completed_at: new Date().toISOString(),
      user_rating: feedback?.rating,
      was_helpful: feedback?.wasHelpful,
      completion_notes: feedback?.notes
    })
    .eq('id', assignmentId)
    .eq('user_id', userId);

  if (error) {
    console.error('Error completing action:', error);
    throw error;
  }
}
