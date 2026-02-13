import { createClient } from 'npm:@supabase/supabase-js@2.57.4';
import { corsHeaders } from '../_shared/cors.ts';

/**
 * Detect Action Synergies - Weekly Analysis
 *
 * Analyzes historical data to find action combinations that work better together
 * Updates synergy database for personalized recommendations
 *
 * Should be triggered weekly via cron or scheduled function
 */

interface ActionPair {
  action1: string;
  action2: string;
  successBoth: number;
  totalBoth: number;
  rate1: number;
  rate2: number;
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

    console.log('Starting synergy detection...');

    // Get all completed action plans with multiple actions
    const { data: plans, error: plansError } = await supabase
      .from('user_action_plans')
      .select(`
        id,
        user_id,
        assignments:action_assignments(
          action_id,
          status,
          action:intervention_actions(id, action_code, base_success_rate)
        )
      `)
      .eq('plan_status', 'COMPLETED');

    if (plansError) {
      throw plansError;
    }

    if (!plans || plans.length === 0) {
      return new Response(
        JSON.stringify({ message: 'No completed plans to analyze', synergiesFound: 0 }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    console.log(`Analyzing ${plans.length} completed plans...`);

    // Track action pairs
    const pairStats: Map<string, ActionPair> = new Map();

    // Analyze each plan
    for (const plan of plans) {
      const completedActions = (plan.assignments || [])
        .filter((a: any) => a.status === 'COMPLETED' && a.action?.action_code)
        .map((a: any) => ({
          id: a.action.id,
          code: a.action.action_code,
          baseRate: a.action.base_success_rate || 0.5
        }));

      if (completedActions.length < 2) continue;

      // Check outcomes for all completed actions
      const { data: outcomes } = await supabase
        .from('intervention_outcomes')
        .select('action_id, outcome_type')
        .eq('user_id', plan.user_id)
        .in('action_id', completedActions.map((a: any) => a.id));

      if (!outcomes || outcomes.length < 2) continue;

      // Find successful outcomes
      const successfulActionIds = new Set(
        outcomes
          .filter((o: any) =>
            o.outcome_type === 'SUCCESSFUL' || o.outcome_type === 'PARTIALLY_SUCCESSFUL'
          )
          .map((o: any) => o.action_id)
      );

      // Analyze all pairs in this plan
      for (let i = 0; i < completedActions.length; i++) {
        for (let j = i + 1; j < completedActions.length; j++) {
          const action1 = completedActions[i];
          const action2 = completedActions[j];

          // Ensure consistent ordering (alphabetically)
          const [first, second] = [action1.code, action2.code].sort();
          const pairKey = `${first}|${second}`;

          if (!pairStats.has(pairKey)) {
            pairStats.set(pairKey, {
              action1: first,
              action2: second,
              successBoth: 0,
              totalBoth: 0,
              rate1: action1.code === first ? action1.baseRate : action2.baseRate,
              rate2: action2.code === second ? action2.baseRate : action1.baseRate
            });
          }

          const pair = pairStats.get(pairKey)!;
          pair.totalBoth++;

          // Check if both were successful
          const bothSuccessful =
            successfulActionIds.has(action1.id) &&
            successfulActionIds.has(action2.id);

          if (bothSuccessful) {
            pair.successBoth++;
          }
        }
      }
    }

    console.log(`Found ${pairStats.size} unique action pairs`);

    // Calculate synergies
    const synergies: any[] = [];

    for (const [pairKey, pair] of pairStats.entries()) {
      // Need at least 5 observations for statistical significance
      if (pair.totalBoth < 5) continue;

      const combinedSuccessRate = pair.successBoth / pair.totalBoth;
      const individualAverage = (pair.rate1 + pair.rate2) / 2;
      const synergyBoost = combinedSuccessRate - individualAverage;

      // Only record positive synergies > 5%
      if (synergyBoost > 0.05) {
        // Calculate confidence based on sample size
        let confidence = 0.5;
        if (pair.totalBoth >= 20) confidence = 0.85;
        else if (pair.totalBoth >= 10) confidence = 0.7;

        synergies.push({
          action1: pair.action1,
          action2: pair.action2,
          combined_success_rate: combinedSuccessRate,
          individual_average: individualAverage,
          synergy_boost: synergyBoost,
          observations: pair.totalBoth,
          confidence,
          updated_at: new Date().toISOString()
        });
      }
    }

    console.log(`Identified ${synergies.length} positive synergies`);

    // Save synergies to database
    if (synergies.length > 0) {
      const { error: upsertError } = await supabase
        .from('action_synergies')
        .upsert(synergies, {
          onConflict: 'action1,action2',
          ignoreDuplicates: false
        });

      if (upsertError) {
        console.error('Error saving synergies:', upsertError);
        throw upsertError;
      }
    }

    // Get top synergies for reporting
    const topSynergies = synergies
      .sort((a, b) => b.synergy_boost - a.synergy_boost)
      .slice(0, 10)
      .map(s => ({
        pair: `${s.action1} + ${s.action2}`,
        boost: `+${Math.round(s.synergy_boost * 100)}%`,
        observations: s.observations
      }));

    return new Response(
      JSON.stringify({
        message: 'Synergy detection complete',
        totalPairs: pairStats.size,
        synergiesFound: synergies.length,
        topSynergies
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error: any) {
    console.error('Synergy detection error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
