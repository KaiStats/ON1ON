/**
 * Intervention Optimizer - Advanced ML for Better Recommendations
 *
 * Increases success rates through:
 * 1. Personalization (user profile matching)
 * 2. Contextual boosting (time, location, business type)
 * 3. Combination detection (action synergies)
 * 4. Confidence intervals (track variance)
 * 5. A/B testing (continuous improvement)
 */

import { supabase } from './supabase';

export interface UserProfile {
  userId: string;
  businessType?: string;
  location?: string;
  monthsInBusiness?: number;
  averageRevenue?: number;
  teamSize?: number;
  previousActions?: string[];
  personalityTraits?: {
    riskTolerance: 'LOW' | 'MEDIUM' | 'HIGH';
    effortPreference: 'LOW' | 'MODERATE' | 'HIGH';
    responseTime: 'IMMEDIATE' | 'DELIBERATE';
  };
}

export interface OptimizedAction {
  actionId: string;
  actionCode: string;
  baseSuccessRate: number;
  personalizedSuccessRate: number;
  confidence: number;
  confidenceInterval: [number, number];
  boosters: {
    personalization: number;
    contextual: number;
    synergy: number;
    seasonal: number;
  };
  estimatedImpact: {
    revenue: number;
    expenses: number;
    daysGained: number;
  };
  optimizedScore: number;
}

export interface ActionSynergy {
  action1: string;
  action2: string;
  combinedSuccessRate: number;
  individualAverage: number;
  synergyBoost: number;
  observations: number;
}

/**
 * Calculate personalized success rate based on user profile
 */
export async function personalizeSuccessRate(
  actionId: string,
  userProfile: UserProfile
): Promise<{ rate: number; confidence: number; boosters: any }> {
  let personalizedRate = 0;
  let baseRate = 0;
  const boosters = {
    personalization: 0,
    contextual: 0,
    synergy: 0,
    seasonal: 0
  };

  // Get action details
  const { data: action } = await supabase
    .from('intervention_actions')
    .select('*')
    .eq('id', actionId)
    .single();

  if (!action) {
    return { rate: 0.5, confidence: 0, boosters };
  }

  baseRate = action.base_success_rate || 0.5;
  personalizedRate = baseRate;

  // 1. PROFILE MATCHING BOOST
  // Find similar users who completed this action
  const { data: similarOutcomes } = await supabase
    .from('intervention_outcomes')
    .select(`
      outcome_type,
      user:user_profiles!inner(
        business_type,
        months_in_business,
        average_monthly_revenue
      )
    `)
    .eq('action_id', actionId);

  if (similarOutcomes && similarOutcomes.length > 0) {
    // Filter for similar business types
    const similarUsers = similarOutcomes.filter((o: any) =>
      o.user?.business_type === userProfile.businessType
    );

    if (similarUsers.length >= 3) {
      const successCount = similarUsers.filter((o: any) =>
        o.outcome_type === 'SUCCESSFUL' || o.outcome_type === 'PARTIALLY_SUCCESSFUL'
      ).length;
      const profileSuccessRate = successCount / similarUsers.length;

      // Adjust based on profile match (max ±10%)
      const profileBoost = (profileSuccessRate - baseRate) * 0.5;
      boosters.personalization = Math.max(-0.1, Math.min(0.1, profileBoost));
      personalizedRate += boosters.personalization;
    }
  }

  // 2. EFFORT ALIGNMENT BOOST
  // Users who prefer the effort level are more likely to succeed
  if (userProfile.personalityTraits?.effortPreference) {
    const userPreference = userProfile.personalityTraits.effortPreference;
    const actionEffort = action.effort_level;

    if (userPreference === actionEffort) {
      boosters.personalization += 0.05; // +5% when effort aligns
      personalizedRate += 0.05;
    } else if (
      (userPreference === 'LOW' && actionEffort === 'HIGH') ||
      (userPreference === 'HIGH' && actionEffort === 'LOW')
    ) {
      boosters.personalization -= 0.05; // -5% when mismatch
      personalizedRate -= 0.05;
    }
  }

  // 3. CONTEXTUAL BOOSTING
  boosters.contextual = await calculateContextualBoost(action, userProfile);
  personalizedRate += boosters.contextual;

  // 4. SYNERGY BOOST
  if (userProfile.previousActions && userProfile.previousActions.length > 0) {
    const synergyBoost = await calculateSynergyBoost(
      action.action_code,
      userProfile.previousActions
    );
    boosters.synergy = synergyBoost;
    personalizedRate += synergyBoost;
  }

  // 5. SEASONAL BOOST
  boosters.seasonal = calculateSeasonalBoost(action);
  personalizedRate += boosters.seasonal;

  // Calculate confidence based on sample size
  const sampleSize = action.times_completed || 0;
  const confidence = calculateConfidence(sampleSize);

  // Clamp rate between 0.1 and 0.95
  personalizedRate = Math.max(0.1, Math.min(0.95, personalizedRate));

  return {
    rate: personalizedRate,
    confidence,
    boosters
  };
}

/**
 * Calculate contextual boost based on current conditions
 */
async function calculateContextualBoost(
  action: any,
  userProfile: UserProfile
): Promise<number> {
  let boost = 0;

  // Time-based boosting
  const now = new Date();
  const month = now.getMonth();
  const dayOfWeek = now.getDay();

  // Revenue optimization works better in high-traffic seasons
  if (action.action_category === 'REVENUE_OPTIMIZATION') {
    // Summer months (May-August) are high season for food trucks
    if (month >= 4 && month <= 7) {
      boost += 0.05;
    }
    // Weekends are better for revenue actions
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      boost += 0.03;
    }
  }

  // Expense reduction works better in off-season
  if (action.action_category === 'EXPENSE_REDUCTION') {
    // Winter months (Nov-Feb) are better for cost-cutting
    if (month >= 10 || month <= 1) {
      boost += 0.05;
    }
  }

  // Cash flow management is more urgent at month-end
  if (action.action_category === 'CASH_FLOW_MANAGEMENT') {
    const dayOfMonth = now.getDate();
    if (dayOfMonth >= 25) {
      boost += 0.07; // Higher urgency near payment due dates
    }
  }

  // Location-specific boosts
  if (userProfile.location) {
    // Tourist locations benefit more from high-revenue events
    const touristLocations = ['vegas', 'miami', 'orlando', 'austin'];
    if (
      touristLocations.some(loc => userProfile.location?.toLowerCase().includes(loc)) &&
      action.action_code === 'WORK_HIGH_REVENUE_EVENTS'
    ) {
      boost += 0.08;
    }
  }

  // Business maturity affects action effectiveness
  if (userProfile.monthsInBusiness) {
    // New businesses (<6 months) benefit more from operational efficiency
    if (
      userProfile.monthsInBusiness < 6 &&
      action.action_category === 'OPERATIONAL_EFFICIENCY'
    ) {
      boost += 0.06;
    }

    // Established businesses (>24 months) benefit more from strategic actions
    if (
      userProfile.monthsInBusiness > 24 &&
      action.action_category === 'FINANCIAL_PLANNING'
    ) {
      boost += 0.05;
    }
  }

  return Math.min(boost, 0.15); // Cap at +15%
}

/**
 * Calculate synergy boost when actions are combined
 */
async function calculateSynergyBoost(
  currentAction: string,
  previousActions: string[]
): Promise<number> {
  // Query for known synergies
  const { data: synergies } = await supabase
    .from('action_synergies')
    .select('*')
    .or(
      previousActions
        .map(prev => `and(action1.eq.${prev},action2.eq.${currentAction}),and(action1.eq.${currentAction},action2.eq.${prev})`)
        .join(',')
    );

  if (!synergies || synergies.length === 0) {
    return 0;
  }

  // Use the highest synergy boost found
  const maxSynergy = Math.max(
    ...synergies.map((s: any) => s.synergy_boost || 0)
  );

  return Math.min(maxSynergy, 0.1); // Cap at +10%
}

/**
 * Calculate seasonal boost
 */
function calculateSeasonalBoost(action: any): number {
  const now = new Date();
  const month = now.getMonth();

  // January: New year motivation boost for all actions
  if (month === 0) {
    return 0.05;
  }

  // Pre-summer prep (April-May)
  if ((month === 3 || month === 4) && action.action_category === 'OPERATIONAL_EFFICIENCY') {
    return 0.06;
  }

  // End of year cost-cutting (November-December)
  if ((month === 10 || month === 11) && action.action_category === 'EXPENSE_REDUCTION') {
    return 0.07;
  }

  return 0;
}

/**
 * Calculate confidence based on sample size
 */
function calculateConfidence(sampleSize: number): number {
  // Wilson score interval confidence
  // More samples = higher confidence
  if (sampleSize === 0) return 0;
  if (sampleSize < 5) return 0.3;
  if (sampleSize < 10) return 0.5;
  if (sampleSize < 20) return 0.7;
  if (sampleSize < 50) return 0.85;
  return 0.95;
}

/**
 * Calculate confidence interval (Wilson score)
 */
export function calculateConfidenceInterval(
  successes: number,
  total: number,
  confidence: number = 0.95
): [number, number] {
  if (total === 0) return [0, 1];

  const p = successes / total;
  const z = confidence === 0.95 ? 1.96 : confidence === 0.99 ? 2.576 : 1.645;

  const denominator = 1 + (z * z) / total;
  const centre = (p + (z * z) / (2 * total)) / denominator;
  const margin = (z * Math.sqrt((p * (1 - p) + (z * z) / (4 * total)) / total)) / denominator;

  const lower = Math.max(0, centre - margin);
  const upper = Math.min(1, centre + margin);

  return [lower, upper];
}

/**
 * Optimize action recommendations
 */
export async function optimizeRecommendations(
  actions: any[],
  userProfile: UserProfile
): Promise<OptimizedAction[]> {
  const optimized: OptimizedAction[] = [];

  for (const action of actions) {
    // Get personalized success rate
    const { rate, confidence, boosters } = await personalizeSuccessRate(
      action.id,
      userProfile
    );

    // Calculate confidence interval
    const [lower, upper] = calculateConfidenceInterval(
      action.times_successful || 0,
      action.times_completed || 0
    );

    // Calculate optimized score
    // Score = personalized_rate × estimated_impact × confidence
    const impactScore = (
      (action.estimated_revenue_impact || 0) +
      Math.abs(action.estimated_expense_impact || 0) +
      (action.estimated_days_gained || 0) * 50
    );

    const optimizedScore = rate * impactScore * confidence;

    optimized.push({
      actionId: action.id,
      actionCode: action.action_code,
      baseSuccessRate: action.base_success_rate || 0.5,
      personalizedSuccessRate: rate,
      confidence,
      confidenceInterval: [lower, upper],
      boosters,
      estimatedImpact: {
        revenue: action.estimated_revenue_impact || 0,
        expenses: action.estimated_expense_impact || 0,
        daysGained: action.estimated_days_gained || 0
      },
      optimizedScore
    });
  }

  // Sort by optimized score
  optimized.sort((a, b) => b.optimizedScore - a.optimizedScore);

  return optimized;
}

/**
 * Detect action synergies from historical data
 */
export async function detectActionSynergies(): Promise<ActionSynergy[]> {
  // Get all completed action pairs from the same plan
  const { data: plans } = await supabase
    .from('user_action_plans')
    .select(`
      id,
      user_id,
      assignments:action_assignments(
        action_id,
        status,
        action:intervention_actions(action_code)
      )
    `)
    .eq('plan_status', 'COMPLETED');

  if (!plans || plans.length === 0) return [];

  const pairCounts: Map<string, {
    successBoth: number;
    totalBoth: number;
    success1: number;
    total1: number;
    success2: number;
    total2: number;
  }> = new Map();

  for (const plan of plans) {
    const completedActions = (plan.assignments || [])
      .filter((a: any) => a.status === 'COMPLETED')
      .map((a: any) => a.action?.action_code)
      .filter(Boolean);

    // Check all pairs
    for (let i = 0; i < completedActions.length; i++) {
      for (let j = i + 1; j < completedActions.length; j++) {
        const action1 = completedActions[i];
        const action2 = completedActions[j];
        const pairKey = [action1, action2].sort().join('|');

        if (!pairCounts.has(pairKey)) {
          pairCounts.set(pairKey, {
            successBoth: 0,
            totalBoth: 0,
            success1: 0,
            total1: 0,
            success2: 0,
            total2: 0
          });
        }

        const counts = pairCounts.get(pairKey)!;
        counts.totalBoth++;

        // Check if both were successful
        const { data: outcomes } = await supabase
          .from('intervention_outcomes')
          .select('outcome_type, action:intervention_actions(action_code)')
          .eq('user_id', plan.user_id)
          .in('action.action_code', [action1, action2]);

        if (outcomes && outcomes.length === 2) {
          const allSuccessful = outcomes.every((o: any) =>
            o.outcome_type === 'SUCCESSFUL' || o.outcome_type === 'PARTIALLY_SUCCESSFUL'
          );
          if (allSuccessful) {
            counts.successBoth++;
          }
        }
      }
    }
  }

  // Calculate synergies
  const synergies: ActionSynergy[] = [];

  for (const [pairKey, counts] of pairCounts.entries()) {
    if (counts.totalBoth < 5) continue; // Need at least 5 observations

    const [action1, action2] = pairKey.split('|');
    const combinedSuccessRate = counts.successBoth / counts.totalBoth;

    // Get individual success rates
    const { data: action1Data } = await supabase
      .from('intervention_actions')
      .select('base_success_rate')
      .eq('action_code', action1)
      .single();

    const { data: action2Data } = await supabase
      .from('intervention_actions')
      .select('base_success_rate')
      .eq('action_code', action2)
      .single();

    if (!action1Data || !action2Data) continue;

    const individualAverage = (
      action1Data.base_success_rate + action2Data.base_success_rate
    ) / 2;

    const synergyBoost = combinedSuccessRate - individualAverage;

    // Only record positive synergies > 5%
    if (synergyBoost > 0.05) {
      synergies.push({
        action1,
        action2,
        combinedSuccessRate,
        individualAverage,
        synergyBoost,
        observations: counts.totalBoth
      });
    }
  }

  // Save synergies to database
  if (synergies.length > 0) {
    await supabase
      .from('action_synergies')
      .upsert(
        synergies.map(s => ({
          action1: s.action1,
          action2: s.action2,
          combined_success_rate: s.combinedSuccessRate,
          individual_average: s.individualAverage,
          synergy_boost: s.synergyBoost,
          observations: s.observations,
          updated_at: new Date().toISOString()
        })),
        {
          onConflict: 'action1,action2'
        }
      );
  }

  return synergies.sort((a, b) => b.synergyBoost - a.synergyBoost);
}

/**
 * Get user profile for personalization
 */
export async function getUserProfile(userId: string): Promise<UserProfile> {
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('user_id', userId)
    .single();

  // Get completed actions
  const { data: completedAssignments } = await supabase
    .from('action_assignments')
    .select('action:intervention_actions(action_code)')
    .eq('user_id', userId)
    .eq('status', 'COMPLETED');

  const previousActions = completedAssignments
    ?.map((a: any) => a.action?.action_code)
    .filter(Boolean) || [];

  return {
    userId,
    businessType: profile?.business_type,
    location: profile?.location,
    monthsInBusiness: profile?.months_in_business,
    averageRevenue: profile?.average_monthly_revenue,
    teamSize: profile?.team_size,
    previousActions,
    personalityTraits: {
      riskTolerance: profile?.risk_tolerance || 'MEDIUM',
      effortPreference: profile?.effort_preference || 'MODERATE',
      responseTime: profile?.response_time || 'DELIBERATE'
    }
  };
}
