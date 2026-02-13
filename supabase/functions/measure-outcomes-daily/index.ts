import { createClient } from 'npm:@supabase/supabase-js@2.57.4';
import { corsHeaders } from '../_shared/cors.ts';

/**
 * Daily Outcome Measurement - Cron Job
 *
 * Measures effectiveness of completed actions 7-14 days after completion
 * Updates success rates for continuous learning
 *
 * Should be triggered daily via cron or scheduled function
 */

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

    // Get completed actions from 7-14 days ago that haven't been measured yet
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

    const { data: assignments, error: assignmentsError } = await supabase
      .from('action_assignments')
      .select(`
        id,
        user_id,
        action_id,
        action_plan_id,
        completed_at,
        action:intervention_actions(action_category)
      `)
      .eq('status', 'COMPLETED')
      .gte('completed_at', fourteenDaysAgo.toISOString())
      .lte('completed_at', sevenDaysAgo.toISOString());

    if (assignmentsError) {
      throw assignmentsError;
    }

    if (!assignments || assignments.length === 0) {
      return new Response(
        JSON.stringify({ message: 'No actions to measure', count: 0 }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    console.log(`Measuring outcomes for ${assignments.length} completed actions`);

    const results = [];

    for (const assignment of assignments) {
      try {
        // Check if outcome already measured
        const { data: existingOutcome } = await supabase
          .from('intervention_outcomes')
          .select('id')
          .eq('action_assignment_id', assignment.id)
          .single();

        if (existingOutcome) {
          console.log(`Outcome already measured for assignment ${assignment.id}`);
          continue;
        }

        // Measure outcome
        const outcome = await measureOutcome(supabase, assignment);
        results.push(outcome);

      } catch (error: any) {
        console.error(`Error measuring outcome for ${assignment.id}:`, error.message);
        results.push({ assignmentId: assignment.id, error: error.message });
      }
    }

    // Update all action success rates
    await supabase.rpc('update_action_success_rates');

    return new Response(
      JSON.stringify({
        message: 'Outcome measurement complete',
        measured: results.length,
        total: assignments.length
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error: any) {
    console.error('Outcome measurement error:', error);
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
 * Measure outcome for a single completed action
 */
async function measureOutcome(supabase: any, assignment: any) {
  const completedAt = new Date(assignment.completed_at);
  const now = new Date();
  const daysAfterCompletion = Math.floor((now.getTime() - completedAt.getTime()) / (1000 * 60 * 60 * 24));

  // Get business metrics before action (7 days before completion)
  const beforeDate = new Date(completedAt.getTime() - 7 * 24 * 60 * 60 * 1000);
  const { data: metricsBefore } = await supabase
    .from('business_metrics_hourly')
    .select('hourly_revenue, hourly_expenses')
    .eq('user_id', assignment.user_id)
    .gte('recorded_hour', beforeDate.toISOString())
    .lte('recorded_hour', completedAt.toISOString());

  // Get business metrics after action (7 days after completion)
  const afterStartDate = completedAt;
  const afterEndDate = new Date(completedAt.getTime() + 7 * 24 * 60 * 60 * 1000);
  const { data: metricsAfter } = await supabase
    .from('business_metrics_hourly')
    .select('hourly_revenue, hourly_expenses')
    .eq('user_id', assignment.user_id)
    .gte('recorded_hour', afterStartDate.toISOString())
    .lte('recorded_hour', afterEndDate.toISOString());

  if (!metricsBefore || !metricsAfter || metricsBefore.length === 0 || metricsAfter.length === 0) {
    throw new Error('Insufficient data to measure outcome');
  }

  // Calculate before/after metrics
  const revenueBefore = metricsBefore.reduce((sum: number, m: any) => sum + (m.hourly_revenue || 0), 0);
  const revenueAfter = metricsAfter.reduce((sum: number, m: any) => sum + (m.hourly_revenue || 0), 0);
  const revenueChange = revenueAfter - revenueBefore;

  const expensesBefore = metricsBefore.reduce((sum: number, m: any) => sum + (m.hourly_expenses || 0), 0);
  const expensesAfter = metricsAfter.reduce((sum: number, m: any) => sum + (m.hourly_expenses || 0), 0);
  const expenseChange = expensesAfter - expensesBefore;

  // Get risk assessments before/after
  const { data: riskBefore } = await supabase
    .from('risk_assessments')
    .select('risk_score')
    .eq('user_id', assignment.user_id)
    .lte('created_at', completedAt.toISOString())
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  const { data: riskAfter } = await supabase
    .from('risk_assessments')
    .select('risk_score')
    .eq('user_id', assignment.user_id)
    .gte('created_at', afterStartDate.toISOString())
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  const riskScoreBefore = riskBefore?.risk_score || 0;
  const riskScoreAfter = riskAfter?.risk_score || riskScoreBefore;
  const riskScoreChange = riskScoreBefore - riskScoreAfter;

  // Determine outcome type
  const outcomeType = determineOutcomeType(
    assignment.action.action_category,
    revenueChange,
    expenseChange,
    riskScoreChange
  );

  // Calculate attribution confidence
  const attributionConfidence = calculateAttributionConfidence(
    daysAfterCompletion,
    assignment.priority || 3,
    revenueChange,
    expenseChange,
    riskScoreChange
  );

  // Check if default was prevented
  const defaultPrevented = riskScoreBefore >= 70 && riskScoreAfter < 70;
  const daysGained = riskScoreChange > 0 ? Math.round(riskScoreChange / 3) : 0;

  // Get action plan
  const { data: actionPlan } = await supabase
    .from('user_action_plans')
    .select('risk_score, health_grade')
    .eq('id', assignment.action_plan_id)
    .single();

  // Save outcome
  const { data: outcome, error: outcomeError } = await supabase
    .from('intervention_outcomes')
    .insert({
      user_id: assignment.user_id,
      action_assignment_id: assignment.id,
      action_id: assignment.action_id,
      initial_risk_score: actionPlan?.risk_score || riskScoreBefore,
      initial_health_grade: actionPlan?.health_grade || 'UNKNOWN',
      outcome_type: outcomeType,
      days_after_completion: daysAfterCompletion,
      revenue_before: Math.round(revenueBefore),
      revenue_after: Math.round(revenueAfter),
      revenue_change: Math.round(revenueChange),
      expenses_before: Math.round(expensesBefore),
      expenses_after: Math.round(expensesAfter),
      expense_change: Math.round(expenseChange),
      risk_score_before: riskScoreBefore,
      risk_score_after: riskScoreAfter,
      risk_score_change: riskScoreChange,
      default_prevented: defaultPrevented,
      days_gained: daysGained,
      attribution_confidence: attributionConfidence,
      measured_at: now.toISOString(),
      measurement_window_days: 7
    })
    .select()
    .single();

  if (outcomeError) {
    throw outcomeError;
  }

  return {
    assignmentId: assignment.id,
    outcomeType,
    revenueChange: Math.round(revenueChange),
    expenseChange: Math.round(expenseChange),
    riskScoreChange,
    defaultPrevented
  };
}

function determineOutcomeType(
  category: string,
  revenueChange: number,
  expenseChange: number,
  riskScoreChange: number
): 'SUCCESSFUL' | 'PARTIALLY_SUCCESSFUL' | 'NO_IMPACT' | 'NEGATIVE_IMPACT' {
  if (category === 'REVENUE_OPTIMIZATION') {
    if (revenueChange > 500 && riskScoreChange > 5) return 'SUCCESSFUL';
    if (revenueChange > 200 || riskScoreChange > 2) return 'PARTIALLY_SUCCESSFUL';
    if (revenueChange < -200) return 'NEGATIVE_IMPACT';
    return 'NO_IMPACT';
  }

  if (category === 'EXPENSE_REDUCTION') {
    if (expenseChange < -300 && riskScoreChange > 3) return 'SUCCESSFUL';
    if (expenseChange < -100 || riskScoreChange > 1) return 'PARTIALLY_SUCCESSFUL';
    if (expenseChange > 300) return 'NEGATIVE_IMPACT';
    return 'NO_IMPACT';
  }

  if (category === 'CASH_FLOW_MANAGEMENT') {
    if (riskScoreChange > 10) return 'SUCCESSFUL';
    if (riskScoreChange > 3) return 'PARTIALLY_SUCCESSFUL';
    if (riskScoreChange < -5) return 'NEGATIVE_IMPACT';
    return 'NO_IMPACT';
  }

  // Default: use risk score change
  if (riskScoreChange > 5) return 'SUCCESSFUL';
  if (riskScoreChange > 2) return 'PARTIALLY_SUCCESSFUL';
  if (riskScoreChange < -3) return 'NEGATIVE_IMPACT';
  return 'NO_IMPACT';
}

function calculateAttributionConfidence(
  daysAfterCompletion: number,
  priority: number,
  revenueChange: number,
  expenseChange: number,
  riskScoreChange: number
): number {
  let confidence = 0.5;

  if (daysAfterCompletion <= 7) confidence += 0.2;
  else if (daysAfterCompletion <= 14) confidence += 0.1;

  const totalChange = Math.abs(revenueChange) + Math.abs(expenseChange) + Math.abs(riskScoreChange * 50);
  if (totalChange > 1000) confidence += 0.2;
  else if (totalChange > 500) confidence += 0.1;

  if (priority <= 2) confidence += 0.1;

  return Math.min(confidence, 0.95);
}
