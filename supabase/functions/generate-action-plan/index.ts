import { createClient } from 'npm:@supabase/supabase-js@2.57.4';
import { corsHeaders } from '../_shared/cors.ts';

/**
 * Generate Action Plan Edge Function
 *
 * Analyzes risk assessment and generates personalized action recommendations
 * Uses historical success rates to rank recommendations
 */

interface RiskSignal {
  tier: number;
  signal: string;
  severity: string;
  value: string;
  weight: number;
  description: string;
  recommendedAction: string;
}

interface RootCause {
  category: string;
  severity: number;
  description: string;
  contributingFactors: string[];
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const { userId, riskAssessmentId } = await req.json();

    if (!userId) {
      return new Response(
        JSON.stringify({ error: 'userId required' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Get latest risk assessment
    let riskAssessment;
    if (riskAssessmentId) {
      const { data } = await supabase
        .from('risk_assessments')
        .select('*')
        .eq('id', riskAssessmentId)
        .single();
      riskAssessment = data;
    } else {
      const { data } = await supabase
        .from('risk_assessments')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
      riskAssessment = data;
    }

    if (!riskAssessment) {
      return new Response(
        JSON.stringify({ error: 'No risk assessment found' }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Identify root causes from risk signals
    const allSignals: RiskSignal[] = [
      ...(riskAssessment.tier1_signals || []),
      ...(riskAssessment.tier2_signals || []),
      ...(riskAssessment.tier3_signals || [])
    ];

    const rootCauses = identifyRootCauses(allSignals);

    // Get actions for each root cause
    const allActions: any[] = [];
    for (const cause of rootCauses) {
      const actions = await getActionsForCause(
        supabase,
        cause,
        userId,
        riskAssessment.risk_score
      );
      allActions.push(...actions);
    }

    // Get user profile for personalization
    const { data: userProfile } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', userId)
      .single();

    // Get completed actions for synergy detection
    const { data: completedActions } = await supabase
      .from('action_assignments')
      .select('action:intervention_actions(action_code)')
      .eq('user_id', userId)
      .eq('status', 'COMPLETED');

    const previousActionCodes = completedActions
      ?.map((a: any) => a.action?.action_code)
      .filter(Boolean) || [];

    // PERSONALIZED RANKING with optimization
    const optimizedActions = await Promise.all(
      allActions.map(async (action) => {
        // Calculate personalized success rate
        const personalizedRate = await personalizeActionSuccessRate(
          supabase,
          action,
          userProfile,
          previousActionCodes
        );

        // Calculate optimized score
        const impactScore = (
          (action.estimated_revenue_impact || 0) +
          Math.abs(action.estimated_expense_impact || 0) +
          (action.estimated_days_gained || 0) * 50
        );

        const optimizedScore = personalizedRate * impactScore;

        return {
          ...action,
          personalized_success_rate: personalizedRate,
          optimized_score: optimizedScore
        };
      })
    );

    // Rank by optimized score
    const rankedActions = optimizedActions.sort((a, b) =>
      b.optimized_score - a.optimized_score
    );

    // Take top 5
    const topActions = rankedActions.slice(0, 5);

    // Calculate estimated total impact
    const estimatedTotalImpact = {
      revenueGain: topActions.reduce((sum, a) => sum + (a.estimated_revenue_impact || 0), 0),
      expenseReduction: Math.abs(topActions.reduce((sum, a) => sum + (a.estimated_expense_impact || 0), 0)),
      daysGained: Math.max(...topActions.map(a => a.estimated_days_gained || 0), 0),
      successProbability: topActions.length > 0
        ? topActions.reduce((sum, a) => sum + a.base_success_rate, 0) / topActions.length
        : 0
    };

    // Supersede any existing active plan
    await supabase
      .from('user_action_plans')
      .update({ plan_status: 'SUPERSEDED' })
      .eq('user_id', userId)
      .eq('plan_status', 'ACTIVE');

    // Save new action plan
    const { data: savedPlan, error: planError } = await supabase
      .from('user_action_plans')
      .insert({
        user_id: userId,
        risk_assessment_id: riskAssessment.id,
        risk_score: riskAssessment.risk_score,
        health_grade: riskAssessment.health_grade,
        days_to_default: riskAssessment.estimated_days_to_default,
        root_causes: rootCauses,
        top_risk_factors: allSignals.slice(0, 5),
        recommended_actions: topActions,
        estimated_revenue_gain: estimatedTotalImpact.revenueGain,
        estimated_expense_reduction: estimatedTotalImpact.expenseReduction,
        estimated_days_gained: estimatedTotalImpact.daysGained,
        estimated_success_probability: estimatedTotalImpact.successProbability,
        plan_status: 'ACTIVE',
        generated_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days
      })
      .select()
      .single();

    if (planError) {
      console.error('Error saving action plan:', planError);
      throw planError;
    }

    // Create action assignments
    for (let i = 0; i < topActions.length; i++) {
      const action = topActions[i];

      await supabase
        .from('action_assignments')
        .insert({
          user_id: userId,
          action_plan_id: savedPlan.id,
          action_id: action.id,
          priority: i + 1,
          status: 'PENDING',
          due_date: getDueDate(action.timeframe),
          estimated_impact: {
            revenue: action.estimated_revenue_impact,
            expenses: action.estimated_expense_impact,
            daysGained: action.estimated_days_gained
          }
        });
    }

    return new Response(
      JSON.stringify({
        planId: savedPlan.id,
        rootCauses,
        recommendedActions: topActions.length,
        estimatedImpact: estimatedTotalImpact
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error: any) {
    console.error('Action plan generation error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});

/**
 * Identify root causes from risk signals
 */
function identifyRootCauses(signals: RiskSignal[]): RootCause[] {
  const causesMap: Map<string, RootCause> = new Map();

  for (const signal of signals) {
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
  const causes = Array.from(causesMap.values());
  causes.sort((a, b) => b.severity - a.severity);

  return causes;
}

/**
 * Get actions for a specific root cause
 */
async function getActionsForCause(
  supabase: any,
  cause: RootCause,
  userId: string,
  riskScore: number
): Promise<any[]> {
  const { data: actions, error } = await supabase
    .from('intervention_actions')
    .select('*')
    .contains('applies_to_root_cause', [cause.category])
    .lte('min_risk_score', riskScore)
    .gte('max_risk_score', riskScore)
    .eq('is_active', true)
    .order('base_success_rate', { ascending: false });

  if (error || !actions || actions.length === 0) {
    return [];
  }

  return actions;
}

/**
 * Get due date based on timeframe
 */
function getDueDate(timeframe: string): string {
  const now = new Date();

  switch (timeframe) {
    case 'IMMEDIATELY':
      return new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(); // 1 day
    case 'THIS_WEEK':
      return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(); // 7 days
    case 'THIS_MONTH':
      return new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(); // 30 days
    case 'ONGOING':
      return new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000).toISOString(); // 90 days
    default:
      return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
  }
}

/**
 * Personalize action success rate based on user profile and context
 */
async function personalizeActionSuccessRate(
  supabase: any,
  action: any,
  userProfile: any,
  previousActionCodes: string[]
): Promise<number> {
  let personalizedRate = action.base_success_rate || 0.5;
  let boost = 0;

  // 1. PROFILE MATCHING BOOST
  if (userProfile?.business_type) {
    const { data: similarOutcomes } = await supabase
      .from('intervention_outcomes')
      .select(`
        outcome_type,
        user_id,
        user_profiles!inner(business_type)
      `)
      .eq('action_id', action.id)
      .eq('user_profiles.business_type', userProfile.business_type);

    if (similarOutcomes && similarOutcomes.length >= 3) {
      const successCount = similarOutcomes.filter((o: any) =>
        o.outcome_type === 'SUCCESSFUL' || o.outcome_type === 'PARTIALLY_SUCCESSFUL'
      ).length;
      const profileSuccessRate = successCount / similarOutcomes.length;
      const profileBoost = (profileSuccessRate - personalizedRate) * 0.5;
      boost += Math.max(-0.1, Math.min(0.1, profileBoost));
    }
  }

  // 2. EFFORT ALIGNMENT BOOST
  if (userProfile?.effort_preference === action.effort_level) {
    boost += 0.05;
  } else if (
    (userProfile?.effort_preference === 'LOW' && action.effort_level === 'HIGH') ||
    (userProfile?.effort_preference === 'HIGH' && action.effort_level === 'LOW')
  ) {
    boost -= 0.05;
  }

  // 3. CONTEXTUAL BOOSTING (time/season)
  const now = new Date();
  const month = now.getMonth();
  const dayOfWeek = now.getDay();
  const dayOfMonth = now.getDate();

  if (action.action_category === 'REVENUE_OPTIMIZATION') {
    if (month >= 4 && month <= 7) boost += 0.05; // Summer high season
    if (dayOfWeek === 0 || dayOfWeek === 6) boost += 0.03; // Weekends
  }

  if (action.action_category === 'EXPENSE_REDUCTION') {
    if (month >= 10 || month <= 1) boost += 0.05; // Winter cost-cutting
  }

  if (action.action_category === 'CASH_FLOW_MANAGEMENT') {
    if (dayOfMonth >= 25) boost += 0.07; // Month-end urgency
  }

  // New year motivation
  if (month === 0) boost += 0.05;

  // 4. SYNERGY BOOST
  if (previousActionCodes.length > 0) {
    const { data: synergies } = await supabase
      .from('action_synergies')
      .select('synergy_boost')
      .or(
        `and(action1.eq.${action.action_code},action2.in.(${previousActionCodes.join(',')})),` +
        `and(action2.eq.${action.action_code},action1.in.(${previousActionCodes.join(',')}))`
      )
      .order('synergy_boost', { ascending: false })
      .limit(1);

    if (synergies && synergies.length > 0) {
      boost += Math.min(synergies[0].synergy_boost, 0.1);
    }
  }

  // 5. LOCATION BOOST
  if (userProfile?.location) {
    const location = userProfile.location.toLowerCase();
    const touristLocations = ['vegas', 'miami', 'orlando', 'austin'];

    if (
      touristLocations.some((loc: string) => location.includes(loc)) &&
      action.action_code === 'WORK_HIGH_REVENUE_EVENTS'
    ) {
      boost += 0.08;
    }
  }

  // 6. BUSINESS MATURITY
  if (userProfile?.months_in_business) {
    if (
      userProfile.months_in_business < 6 &&
      action.action_category === 'OPERATIONAL_EFFICIENCY'
    ) {
      boost += 0.06;
    }

    if (
      userProfile.months_in_business > 24 &&
      action.action_category === 'FINANCIAL_PLANNING'
    ) {
      boost += 0.05;
    }
  }

  personalizedRate += boost;

  // Clamp between 0.1 and 0.95
  return Math.max(0.1, Math.min(0.95, personalizedRate));
}
