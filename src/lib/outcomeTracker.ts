/**
 * Outcome Tracker - Measures Intervention Effectiveness
 *
 * Tracks whether completed actions actually improved outcomes
 * Feeds data back to ML system for continuous learning
 */

import { supabase } from './supabase';

export interface OutcomeData {
  assignmentId: string;
  userId: string;
  actionId: string;
  initialRiskScore: number;
  initialHealthGrade: string;
  outcomeType: 'SUCCESSFUL' | 'PARTIALLY_SUCCESSFUL' | 'NO_IMPACT' | 'NEGATIVE_IMPACT' | 'NOT_COMPLETED';
  daysAfterCompletion: number;
  revenueBefore: number;
  revenueAfter: number;
  expensesBefore: number;
  expensesAfter: number;
  riskScoreBefore: number;
  riskScoreAfter: number;
  defaultPrevented?: boolean;
  daysGained?: number;
  attributionConfidence: number;
  confoundingFactors?: string[];
  notes?: string;
}

/**
 * Measure outcome for a completed action
 * Called 7-14 days after action completion
 */
export async function measureOutcome(assignmentId: string): Promise<void> {
  try {
    // Get assignment details
    const { data: assignment, error: assignmentError } = await supabase
      .from('action_assignments')
      .select(`
        *,
        action:intervention_actions(*)
      `)
      .eq('id', assignmentId)
      .single();

    if (assignmentError || !assignment) {
      console.error('Assignment not found:', assignmentError);
      return;
    }

    if (assignment.status !== 'COMPLETED') {
      console.log('Action not completed, skipping outcome measurement');
      return;
    }

    const completedAt = new Date(assignment.completed_at);
    const now = new Date();
    const daysAfterCompletion = Math.floor((now.getTime() - completedAt.getTime()) / (1000 * 60 * 60 * 24));

    // Only measure outcomes 7-14 days after completion
    if (daysAfterCompletion < 7) {
      console.log('Too soon to measure outcome');
      return;
    }

    // Get business metrics before action (7 days before completion)
    const beforeDate = new Date(completedAt.getTime() - 7 * 24 * 60 * 60 * 1000);
    const { data: metricsBefore } = await supabase
      .from('business_metrics_hourly')
      .select('*')
      .eq('user_id', assignment.user_id)
      .gte('recorded_hour', beforeDate.toISOString())
      .lte('recorded_hour', completedAt.toISOString())
      .order('recorded_hour', { ascending: false });

    // Get business metrics after action (7 days after completion)
    const afterStartDate = completedAt;
    const afterEndDate = new Date(completedAt.getTime() + 7 * 24 * 60 * 60 * 1000);
    const { data: metricsAfter } = await supabase
      .from('business_metrics_hourly')
      .select('*')
      .eq('user_id', assignment.user_id)
      .gte('recorded_hour', afterStartDate.toISOString())
      .lte('recorded_hour', afterEndDate.toISOString())
      .order('recorded_hour', { ascending: false });

    if (!metricsBefore || !metricsAfter || metricsBefore.length === 0 || metricsAfter.length === 0) {
      console.log('Insufficient data to measure outcome');
      return;
    }

    // Calculate before/after metrics
    const revenueBefore = metricsBefore.reduce((sum, m) => sum + (m.hourly_revenue || 0), 0);
    const revenueAfter = metricsAfter.reduce((sum, m) => sum + (m.hourly_revenue || 0), 0);

    const expensesBefore = metricsBefore.reduce((sum, m) => sum + (m.hourly_expenses || 0), 0);
    const expensesAfter = metricsAfter.reduce((sum, m) => sum + (m.hourly_expenses || 0), 0);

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

    // Determine outcome type
    const revenueChange = revenueAfter - revenueBefore;
    const expenseChange = expensesAfter - expensesBefore;
    const riskScoreChange = riskScoreBefore - riskScoreAfter; // Positive = improvement

    const outcomeType = determineOutcomeType(
      assignment.action,
      revenueChange,
      expenseChange,
      riskScoreChange
    );

    // Calculate attribution confidence
    const attributionConfidence = calculateAttributionConfidence(
      daysAfterCompletion,
      assignment,
      revenueChange,
      expenseChange,
      riskScoreChange
    );

    // Check if default was prevented
    const defaultPrevented = riskScoreBefore >= 70 && riskScoreAfter < 70;
    const daysGained = riskScoreChange > 0 ? Math.round(riskScoreChange / 3) : 0;

    // Get action plan to find initial assessment
    const { data: actionPlan } = await supabase
      .from('user_action_plans')
      .select('risk_score, health_grade')
      .eq('id', assignment.action_plan_id)
      .single();

    // Save outcome
    const outcomeData: Partial<OutcomeData> = {
      userId: assignment.user_id,
      actionId: assignment.action_id,
      assignmentId: assignment.id,
      initialRiskScore: actionPlan?.risk_score || riskScoreBefore,
      initialHealthGrade: actionPlan?.health_grade || 'UNKNOWN',
      outcomeType,
      daysAfterCompletion,
      revenueBefore: Math.round(revenueBefore),
      revenueAfter: Math.round(revenueAfter),
      expensesBefore: Math.round(expensesBefore),
      expensesAfter: Math.round(expensesAfter),
      riskScoreBefore,
      riskScoreAfter,
      defaultPrevented,
      daysGained,
      attributionConfidence
    };

    const { error: outcomeError } = await supabase
      .from('intervention_outcomes')
      .insert({
        user_id: outcomeData.userId,
        action_assignment_id: outcomeData.assignmentId,
        action_id: outcomeData.actionId,
        initial_risk_score: outcomeData.initialRiskScore,
        initial_health_grade: outcomeData.initialHealthGrade,
        outcome_type: outcomeData.outcomeType,
        days_after_completion: outcomeData.daysAfterCompletion,
        revenue_before: outcomeData.revenueBefore,
        revenue_after: outcomeData.revenueAfter,
        revenue_change: revenueChange,
        expenses_before: outcomeData.expensesBefore,
        expenses_after: outcomeData.expensesAfter,
        expense_change: expenseChange,
        risk_score_before: outcomeData.riskScoreBefore,
        risk_score_after: outcomeData.riskScoreAfter,
        risk_score_change: riskScoreChange,
        default_prevented: outcomeData.defaultPrevented,
        days_gained: outcomeData.daysGained,
        attribution_confidence: outcomeData.attributionConfidence,
        measured_at: now.toISOString(),
        measurement_window_days: 7
      });

    if (outcomeError) {
      console.error('Error saving outcome:', outcomeError);
      return;
    }

    // Update action success rates (triggers database function)
    await supabase.rpc('update_action_success_rates');

    console.log('Outcome measured successfully:', outcomeData);

  } catch (error) {
    console.error('Error measuring outcome:', error);
  }
}

/**
 * Determine outcome type based on action category and metrics
 */
function determineOutcomeType(
  action: any,
  revenueChange: number,
  expenseChange: number,
  riskScoreChange: number
): 'SUCCESSFUL' | 'PARTIALLY_SUCCESSFUL' | 'NO_IMPACT' | 'NEGATIVE_IMPACT' {
  const category = action.action_category;

  // REVENUE_OPTIMIZATION actions
  if (category === 'REVENUE_OPTIMIZATION') {
    if (revenueChange > 500 && riskScoreChange > 5) return 'SUCCESSFUL';
    if (revenueChange > 200 || riskScoreChange > 2) return 'PARTIALLY_SUCCESSFUL';
    if (revenueChange < -200) return 'NEGATIVE_IMPACT';
    return 'NO_IMPACT';
  }

  // EXPENSE_REDUCTION actions
  if (category === 'EXPENSE_REDUCTION') {
    if (expenseChange < -300 && riskScoreChange > 3) return 'SUCCESSFUL';
    if (expenseChange < -100 || riskScoreChange > 1) return 'PARTIALLY_SUCCESSFUL';
    if (expenseChange > 300) return 'NEGATIVE_IMPACT';
    return 'NO_IMPACT';
  }

  // CASH_FLOW_MANAGEMENT actions
  if (category === 'CASH_FLOW_MANAGEMENT') {
    if (riskScoreChange > 10) return 'SUCCESSFUL';
    if (riskScoreChange > 3) return 'PARTIALLY_SUCCESSFUL';
    if (riskScoreChange < -5) return 'NEGATIVE_IMPACT';
    return 'NO_IMPACT';
  }

  // OPERATIONAL_EFFICIENCY actions
  if (category === 'OPERATIONAL_EFFICIENCY') {
    const netChange = revenueChange - expenseChange;
    if (netChange > 400 && riskScoreChange > 3) return 'SUCCESSFUL';
    if (netChange > 100 || riskScoreChange > 1) return 'PARTIALLY_SUCCESSFUL';
    if (netChange < -200) return 'NEGATIVE_IMPACT';
    return 'NO_IMPACT';
  }

  // ENGAGEMENT actions
  if (category === 'ENGAGEMENT') {
    if (riskScoreChange > 5) return 'SUCCESSFUL';
    if (riskScoreChange > 2) return 'PARTIALLY_SUCCESSFUL';
    return 'NO_IMPACT';
  }

  // Default: use risk score change
  if (riskScoreChange > 5) return 'SUCCESSFUL';
  if (riskScoreChange > 2) return 'PARTIALLY_SUCCESSFUL';
  if (riskScoreChange < -3) return 'NEGATIVE_IMPACT';
  return 'NO_IMPACT';
}

/**
 * Calculate how confident we are this outcome was caused by the action
 */
function calculateAttributionConfidence(
  daysAfterCompletion: number,
  assignment: any,
  revenueChange: number,
  expenseChange: number,
  riskScoreChange: number
): number {
  let confidence = 0.5; // Base 50%

  // Closer to completion = higher confidence
  if (daysAfterCompletion <= 7) confidence += 0.2;
  else if (daysAfterCompletion <= 14) confidence += 0.1;

  // Larger changes = higher confidence action had impact
  const totalChange = Math.abs(revenueChange) + Math.abs(expenseChange) + Math.abs(riskScoreChange * 50);
  if (totalChange > 1000) confidence += 0.2;
  else if (totalChange > 500) confidence += 0.1;

  // High priority actions = higher confidence user focused on them
  if (assignment.priority <= 2) confidence += 0.1;

  // Cap at 0.95 (never 100% certain of causation)
  return Math.min(confidence, 0.95);
}

/**
 * Schedule outcome measurement for completed actions
 * Run this daily as a cron job
 */
export async function scheduleOutcomeMeasurements(): Promise<void> {
  try {
    // Get all completed actions from 7-14 days ago
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

    const { data: assignments, error } = await supabase
      .from('action_assignments')
      .select('id')
      .eq('status', 'COMPLETED')
      .gte('completed_at', fourteenDaysAgo.toISOString())
      .lte('completed_at', sevenDaysAgo.toISOString());

    if (error || !assignments) {
      console.error('Error fetching assignments:', error);
      return;
    }

    console.log(`Measuring outcomes for ${assignments.length} completed actions`);

    for (const assignment of assignments) {
      await measureOutcome(assignment.id);
    }

  } catch (error) {
    console.error('Error scheduling outcome measurements:', error);
  }
}

/**
 * Get intervention effectiveness statistics
 */
export async function getInterventionStats(
  actionId?: string,
  category?: string
): Promise<any> {
  const { data, error } = await supabase
    .rpc('calculate_intervention_effectiveness', {
      p_action_id: actionId || null,
      p_category: category || null
    });

  if (error) {
    console.error('Error getting intervention stats:', error);
    return null;
  }

  return data;
}
