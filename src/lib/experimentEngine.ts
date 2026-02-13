/**
 * Experiment Engine - A/B Testing for Interventions
 *
 * Tests different intervention strategies to find what works best
 * Uses multi-armed bandit algorithm for continuous optimization
 */

import { supabase } from './supabase';

export interface Experiment {
  id: string;
  name: string;
  description: string;
  status: 'DRAFT' | 'RUNNING' | 'PAUSED' | 'COMPLETED';
  hypothesisType: 'ACTION_WORDING' | 'IMPACT_ESTIMATE' | 'PRESENTATION_ORDER' | 'TIMING' | 'INCENTIVE';
  variantA: ExperimentVariant;
  variantB: ExperimentVariant;
  targetSampleSize: number;
  startDate: Date;
  endDate?: Date;
  primaryMetric: 'COMPLETION_RATE' | 'SUCCESS_RATE' | 'REVENUE_IMPACT' | 'RISK_REDUCTION';
  secondaryMetrics?: string[];
}

export interface ExperimentVariant {
  name: string;
  description: string;
  config: Record<string, any>;
  assignedUsers: number;
  completedActions: number;
  successfulOutcomes: number;
  avgRevenueImpact: number;
  avgRiskReduction: number;
  conversionRate: number;
  successRate: number;
}

export interface ExperimentResult {
  experimentId: string;
  winner: 'A' | 'B' | 'NO_DIFFERENCE';
  confidenceLevel: number;
  variantAPerformance: number;
  variantBPerformance: number;
  improvementPercentage: number;
  statisticalSignificance: boolean;
  sampleSize: number;
  recommendation: string;
}

/**
 * Multi-Armed Bandit - Adaptive Allocation
 * Starts with 50/50 split, gradually shifts traffic to better variant
 */
class MultiArmedBandit {
  private variantStats: Map<string, { successes: number; trials: number }>;
  private epsilon: number; // Exploration rate

  constructor(epsilon = 0.1) {
    this.variantStats = new Map();
    this.epsilon = epsilon;
  }

  /**
   * Choose which variant to show using epsilon-greedy strategy
   */
  selectVariant(variantA: string, variantB: string): string {
    // Initialize if needed
    if (!this.variantStats.has(variantA)) {
      this.variantStats.set(variantA, { successes: 0, trials: 0 });
    }
    if (!this.variantStats.has(variantB)) {
      this.variantStats.set(variantB, { successes: 0, trials: 0 });
    }

    const statsA = this.variantStats.get(variantA)!;
    const statsB = this.variantStats.get(variantB)!;

    // Epsilon-greedy: explore vs exploit
    if (Math.random() < this.epsilon) {
      // Explore: random selection
      return Math.random() < 0.5 ? variantA : variantB;
    }

    // Exploit: choose best performing variant
    const rateA = statsA.trials > 0 ? statsA.successes / statsA.trials : 0.5;
    const rateB = statsB.trials > 0 ? statsB.successes / statsB.trials : 0.5;

    return rateA >= rateB ? variantA : variantB;
  }

  /**
   * Update stats after observing outcome
   */
  updateStats(variant: string, success: boolean): void {
    const stats = this.variantStats.get(variant);
    if (stats) {
      stats.trials++;
      if (success) stats.successes++;
    }
  }

  /**
   * Get current success rate for variant
   */
  getSuccessRate(variant: string): number {
    const stats = this.variantStats.get(variant);
    if (!stats || stats.trials === 0) return 0;
    return stats.successes / stats.trials;
  }
}

// Global bandit instance (in production, store in Redis)
const bandit = new MultiArmedBandit(0.15); // 15% exploration

/**
 * Assign user to experiment variant
 */
export async function assignToExperiment(
  userId: string,
  experimentId: string
): Promise<'A' | 'B'> {
  try {
    // Check if user already assigned
    const { data: existing } = await supabase
      .from('experiment_assignments')
      .select('variant')
      .eq('user_id', userId)
      .eq('experiment_id', experimentId)
      .single();

    if (existing) {
      return existing.variant as 'A' | 'B';
    }

    // Get experiment details
    const { data: experiment } = await supabase
      .from('ab_experiments')
      .select('*')
      .eq('id', experimentId)
      .single();

    if (!experiment || experiment.status !== 'RUNNING') {
      return 'A'; // Default to control
    }

    // Use multi-armed bandit for adaptive allocation
    const variant = bandit.selectVariant('A', 'B') as 'A' | 'B';

    // Save assignment
    await supabase
      .from('experiment_assignments')
      .insert({
        experiment_id: experimentId,
        user_id: userId,
        variant,
        assigned_at: new Date().toISOString()
      });

    return variant;

  } catch (error) {
    console.error('Error assigning to experiment:', error);
    return 'A'; // Default to control on error
  }
}

/**
 * Get action configuration based on experiment assignment
 */
export async function getActionWithExperiment(
  userId: string,
  baseActionId: string
): Promise<any> {
  try {
    // Check for active experiments on this action
    const { data: experiments } = await supabase
      .from('ab_experiments')
      .select('*')
      .eq('action_id', baseActionId)
      .eq('status', 'RUNNING');

    if (!experiments || experiments.length === 0) {
      // No experiment, return base action
      const { data: action } = await supabase
        .from('intervention_actions')
        .select('*')
        .eq('id', baseActionId)
        .single();

      return action;
    }

    // Get user's variant assignment
    const experiment = experiments[0];
    const variant = await assignToExperiment(userId, experiment.id);

    // Get action with variant config applied
    const { data: action } = await supabase
      .from('intervention_actions')
      .select('*')
      .eq('id', baseActionId)
      .single();

    if (!action) return null;

    // Apply variant-specific modifications
    const variantConfig = variant === 'A' ? experiment.variant_a_config : experiment.variant_b_config;
    const modifiedAction = {
      ...action,
      ...variantConfig,
      _experimentId: experiment.id,
      _variant: variant
    };

    return modifiedAction;

  } catch (error) {
    console.error('Error getting action with experiment:', error);
    return null;
  }
}

/**
 * Record experiment outcome
 */
export async function recordExperimentOutcome(
  userId: string,
  experimentId: string,
  success: boolean,
  metrics: {
    revenueImpact?: number;
    riskReduction?: number;
    daysGained?: number;
  }
): Promise<void> {
  try {
    // Get user's variant
    const { data: assignment } = await supabase
      .from('experiment_assignments')
      .select('variant')
      .eq('user_id', userId)
      .eq('experiment_id', experimentId)
      .single();

    if (!assignment) return;

    // Update bandit stats
    bandit.updateStats(assignment.variant, success);

    // Record outcome
    await supabase
      .from('experiment_outcomes')
      .insert({
        experiment_id: experimentId,
        user_id: userId,
        variant: assignment.variant,
        success,
        revenue_impact: metrics.revenueImpact || 0,
        risk_reduction: metrics.riskReduction || 0,
        days_gained: metrics.daysGained || 0,
        measured_at: new Date().toISOString()
      });

    // Check if experiment has enough data to conclude
    await checkExperimentCompletion(experimentId);

  } catch (error) {
    console.error('Error recording experiment outcome:', error);
  }
}

/**
 * Calculate experiment results using statistical tests
 */
export async function calculateExperimentResults(
  experimentId: string
): Promise<ExperimentResult | null> {
  try {
    const { data: outcomes } = await supabase
      .from('experiment_outcomes')
      .select('*')
      .eq('experiment_id', experimentId);

    if (!outcomes || outcomes.length < 30) {
      return null; // Need at least 30 samples
    }

    const variantA = outcomes.filter(o => o.variant === 'A');
    const variantB = outcomes.filter(o => o.variant === 'B');

    // Calculate success rates
    const successRateA = variantA.filter(o => o.success).length / variantA.length;
    const successRateB = variantB.filter(o => o.success).length / variantB.length;

    // Two-proportion z-test
    const { pValue, zScore } = twoProportionZTest(
      variantA.filter(o => o.success).length,
      variantA.length,
      variantB.filter(o => o.success).length,
      variantB.length
    );

    const statisticalSignificance = pValue < 0.05; // 95% confidence
    const improvementPercentage = ((successRateB - successRateA) / successRateA) * 100;

    let winner: 'A' | 'B' | 'NO_DIFFERENCE' = 'NO_DIFFERENCE';
    if (statisticalSignificance) {
      winner = successRateB > successRateA ? 'B' : 'A';
    }

    const result: ExperimentResult = {
      experimentId,
      winner,
      confidenceLevel: (1 - pValue) * 100,
      variantAPerformance: successRateA,
      variantBPerformance: successRateB,
      improvementPercentage,
      statisticalSignificance,
      sampleSize: outcomes.length,
      recommendation: generateRecommendation(winner, improvementPercentage, statisticalSignificance)
    };

    return result;

  } catch (error) {
    console.error('Error calculating experiment results:', error);
    return null;
  }
}

/**
 * Two-proportion z-test for statistical significance
 */
function twoProportionZTest(
  successesA: number,
  trialsA: number,
  successesB: number,
  trialsB: number
): { pValue: number; zScore: number } {
  const p1 = successesA / trialsA;
  const p2 = successesB / trialsB;

  const pooledP = (successesA + successesB) / (trialsA + trialsB);
  const standardError = Math.sqrt(
    pooledP * (1 - pooledP) * (1 / trialsA + 1 / trialsB)
  );

  const zScore = (p2 - p1) / standardError;

  // Calculate p-value (two-tailed)
  const pValue = 2 * (1 - normalCDF(Math.abs(zScore)));

  return { pValue, zScore };
}

/**
 * Normal cumulative distribution function
 */
function normalCDF(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp(-z * z / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}

/**
 * Generate recommendation based on results
 */
function generateRecommendation(
  winner: 'A' | 'B' | 'NO_DIFFERENCE',
  improvement: number,
  significant: boolean
): string {
  if (!significant) {
    return 'Continue running experiment - no clear winner yet. Need more data to reach statistical significance.';
  }

  if (winner === 'NO_DIFFERENCE') {
    return 'No significant difference detected. Consider testing a more substantial variation.';
  }

  const absImprovement = Math.abs(improvement);

  if (absImprovement < 5) {
    return `Variant ${winner} wins with ${absImprovement.toFixed(1)}% improvement. Small but significant - consider cost of implementation.`;
  } else if (absImprovement < 15) {
    return `Variant ${winner} wins with ${absImprovement.toFixed(1)}% improvement. Recommended to roll out to all users.`;
  } else {
    return `Variant ${winner} wins with ${absImprovement.toFixed(1)}% improvement. Strong winner - roll out immediately!`;
  }
}

/**
 * Check if experiment has enough data to conclude
 */
async function checkExperimentCompletion(experimentId: string): Promise<void> {
  try {
    const { data: experiment } = await supabase
      .from('ab_experiments')
      .select('*')
      .eq('id', experimentId)
      .single();

    if (!experiment || experiment.status !== 'RUNNING') return;

    const results = await calculateExperimentResults(experimentId);

    if (!results) return;

    // Auto-complete if we have clear winner with >100 samples
    if (results.statisticalSignificance && results.sampleSize >= 100) {
      await supabase
        .from('ab_experiments')
        .update({
          status: 'COMPLETED',
          completed_at: new Date().toISOString(),
          winner: results.winner,
          confidence_level: results.confidenceLevel,
          improvement_percentage: results.improvementPercentage
        })
        .eq('id', experimentId);

      console.log(`Experiment ${experimentId} completed: Variant ${results.winner} wins`);
    }

  } catch (error) {
    console.error('Error checking experiment completion:', error);
  }
}

/**
 * Create new experiment
 */
export async function createExperiment(
  actionId: string,
  name: string,
  description: string,
  hypothesisType: string,
  variantAConfig: Record<string, any>,
  variantBConfig: Record<string, any>,
  primaryMetric: string
): Promise<string | null> {
  try {
    const { data, error } = await supabase
      .from('ab_experiments')
      .insert({
        action_id: actionId,
        name,
        description,
        hypothesis_type: hypothesisType,
        variant_a_config: variantAConfig,
        variant_b_config: variantBConfig,
        primary_metric: primaryMetric,
        status: 'RUNNING',
        started_at: new Date().toISOString()
      })
      .select('id')
      .single();

    if (error) {
      console.error('Error creating experiment:', error);
      return null;
    }

    return data.id;

  } catch (error) {
    console.error('Error creating experiment:', error);
    return null;
  }
}

/**
 * Get all running experiments
 */
export async function getActiveExperiments(): Promise<any[]> {
  const { data, error } = await supabase
    .from('ab_experiments')
    .select('*')
    .eq('status', 'RUNNING')
    .order('started_at', { ascending: false });

  if (error) {
    console.error('Error fetching experiments:', error);
    return [];
  }

  return data || [];
}

/**
 * Examples of what to test:
 *
 * 1. ACTION WORDING
 *    A: "Schedule counselor call"
 *    B: "Get expert help now (free 15min call)"
 *
 * 2. IMPACT ESTIMATES
 *    A: Show conservative estimates
 *    B: Show optimistic estimates
 *
 * 3. PRESENTATION ORDER
 *    A: Sort by impact
 *    B: Sort by ease
 *
 * 4. TIMING
 *    A: Send notification immediately
 *    B: Send notification in morning
 *
 * 5. INCENTIVES
 *    A: No incentive
 *    B: "Complete 3 actions, get $50 credit"
 */
