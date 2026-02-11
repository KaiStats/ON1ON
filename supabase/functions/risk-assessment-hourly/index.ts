import { createClient } from 'npm:@supabase/supabase-js@2.57.4';
import { corsHeaders } from '../_shared/cors.ts';

/**
 * Risk Assessment Hourly - Early Warning System
 *
 * Runs hourly to assess default risk for all active users
 * Implements the 7-indicator algorithm
 */

interface TruckBusinessData {
  salesDecline14Day: number;
  weeklyVariance: number;
  daysCashOnHand: number;
  opexRatio: number;
  transactionDecline: number;
  workDaysPerWeek: number;
  currentBalance: number;
  projectedRevenue30Day: number;
  nextPayment: number;
  userId: string;
  businessName?: string;
  assessmentDate: Date;
}

interface RiskSignal {
  tier: 1 | 2 | 3;
  signal: string;
  severity: 'CRITICAL' | 'WARNING' | 'STRESS';
  value: string;
  daysOut: number;
  weight: number;
  description: string;
  recommendedAction: string;
}

// Risk Calculation Engine (duplicated for edge function - no imports available)
function calculateRiskScore(truckData: TruckBusinessData) {
  let riskScore = 0;
  const signals: RiskSignal[] = [];

  // TIER 1 SIGNALS (30 points each)
  if (truckData.salesDecline14Day >= 0.15) {
    riskScore += 30;
    signals.push({
      tier: 1,
      signal: 'Cash Flow Velocity Decline',
      severity: 'CRITICAL',
      value: `${(truckData.salesDecline14Day * 100).toFixed(1)}% decline`,
      daysOut: 75,
      weight: 30,
      description: 'Daily sales declining 15%+ over 14-day rolling average',
      recommendedAction: 'URGENT: Analyze menu pricing, review location strategy'
    });
  }

  if (truckData.weeklyVariance >= 0.40) {
    riskScore += 30;
    signals.push({
      tier: 1,
      signal: 'Revenue Volatility',
      severity: 'CRITICAL',
      value: `${(truckData.weeklyVariance * 100).toFixed(1)}% variance`,
      daysOut: 70,
      weight: 30,
      description: 'Week-to-week revenue variance >40%',
      recommendedAction: 'URGENT: Stabilize location schedule'
    });
  }

  if (truckData.daysCashOnHand < 15) {
    riskScore += 30;
    signals.push({
      tier: 1,
      signal: 'Days Cash On Hand',
      severity: 'CRITICAL',
      value: `${truckData.daysCashOnHand} days`,
      daysOut: 65,
      weight: 30,
      description: 'Critical cash shortage',
      recommendedAction: 'IMMEDIATE: Reduce expenses, accelerate collections'
    });
  }

  // TIER 2 SIGNALS (20 points each)
  if (truckData.opexRatio >= 0.65) {
    riskScore += 20;
    signals.push({
      tier: 2,
      signal: 'Operating Expense Ratio',
      severity: 'WARNING',
      value: `${(truckData.opexRatio * 100).toFixed(1)}%`,
      daysOut: 50,
      weight: 20,
      description: 'Unsustainable cost structure',
      recommendedAction: 'Review vendor contracts, optimize inventory'
    });
  }

  if (truckData.transactionDecline >= 0.20) {
    riskScore += 20;
    signals.push({
      tier: 2,
      signal: 'Transaction Frequency Drop',
      severity: 'WARNING',
      value: `${(truckData.transactionDecline * 100).toFixed(1)}% decline`,
      daysOut: 45,
      weight: 20,
      description: 'Losing customers',
      recommendedAction: 'Improve marketing, review menu appeal'
    });
  }

  if (truckData.workDaysPerWeek < 4) {
    riskScore += 20;
    signals.push({
      tier: 2,
      signal: 'Location Abandonment',
      severity: 'WARNING',
      value: `${truckData.workDaysPerWeek} days/week`,
      daysOut: 40,
      weight: 20,
      description: 'Reduced operational commitment',
      recommendedAction: 'Schedule consistency check'
    });
  }

  // TIER 3 SIGNALS (15 points each)
  const paymentGap = truckData.currentBalance + truckData.projectedRevenue30Day - truckData.nextPayment;
  if (paymentGap < 0) {
    riskScore += 15;
    signals.push({
      tier: 3,
      signal: 'Payment Cash Gap',
      severity: 'STRESS',
      value: `$${Math.abs(paymentGap).toLocaleString()} short`,
      daysOut: 25,
      weight: 15,
      description: 'Insufficient funds for next payment',
      recommendedAction: 'Contact lender immediately'
    });
  }

  const finalScore = Math.min(riskScore, 100);
  const healthGrade = getHealthGrade(finalScore);
  const defaultProbability = calculateDefaultProbability(finalScore);
  const estimatedDaysToDefault = signals.length > 0 ? Math.min(...signals.map(s => s.daysOut)) : null;

  return {
    score: finalScore,
    signals,
    tier1Signals: signals.filter(s => s.tier === 1),
    tier2Signals: signals.filter(s => s.tier === 2),
    tier3Signals: signals.filter(s => s.tier === 3),
    healthGrade,
    defaultProbability,
    estimatedDaysToDefault
  };
}

function getHealthGrade(score: number) {
  if (score >= 70) return { grade: 'CRITICAL', action: 'IMMEDIATE_INTERVENTION' };
  if (score >= 50) return { grade: 'WARNING', action: 'MONITOR_CLOSELY' };
  if (score >= 30) return { grade: 'CAUTION', action: 'WATCH' };
  return { grade: 'HEALTHY', action: 'ROUTINE' };
}

function calculateDefaultProbability(riskScore: number): number {
  if (riskScore >= 70) return 0.65;
  if (riskScore >= 50) return 0.35;
  if (riskScore >= 30) return 0.12;
  return 0.03;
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

    const { userId } = await req.json();

    if (!userId) {
      return new Response(
        JSON.stringify({ error: 'userId required' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Fetch business metrics for the user
    const { data: metricsData, error: metricsError } = await supabase
      .from('business_metrics_hourly')
      .select('*')
      .eq('user_id', userId)
      .gte('recorded_hour', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
      .order('recorded_hour', { ascending: false });

    if (metricsError) throw metricsError;

    if (!metricsData || metricsData.length === 0) {
      return new Response(
        JSON.stringify({ error: 'No metrics data available' }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Calculate indicator metrics from raw data
    const dailySales = metricsData.slice(0, 28).map(m => m.hourly_revenue || 0);
    const weeklySales = [];
    for (let i = 0; i < 4; i++) {
      const weekData = metricsData.slice(i * 7, (i + 1) * 7);
      weeklySales.push(weekData.reduce((sum, m) => sum + (m.hourly_revenue || 0), 0));
    }

    const dailyTransactions = metricsData.slice(0, 14).map(m => m.transaction_count || 0);
    const currentBalance = metricsData[0]?.current_balance || 0;
    const monthlyRevenue = metricsData.slice(0, 30).reduce((sum, m) => sum + (m.hourly_revenue || 0), 0);

    // Calculate 14-day sales decline
    const recent14Days = dailySales.slice(0, 14);
    const previous14Days = dailySales.slice(14, 28);
    const recentAvg = recent14Days.reduce((a, b) => a + b, 0) / recent14Days.length;
    const previousAvg = previous14Days.reduce((a, b) => a + b, 0) / previous14Days.length;
    const salesDecline14Day = previousAvg > 0 ? (previousAvg - recentAvg) / previousAvg : 0;

    // Calculate weekly variance
    const weeklyMean = weeklySales.reduce((a, b) => a + b, 0) / weeklySales.length;
    const variance = weeklySales.reduce((sum, val) => sum + Math.pow(val - weeklyMean, 2), 0) / weeklySales.length;
    const weeklyVariance = weeklyMean > 0 ? Math.sqrt(variance) / weeklyMean : 0;

    // Estimate daily burn rate (simple calculation)
    const dailyBurnRate = monthlyRevenue * 0.60 / 30; // Assume 60% expense ratio
    const daysCashOnHand = dailyBurnRate > 0 ? currentBalance / dailyBurnRate : 999;

    // Operating expense ratio (estimate)
    const opexRatio = 0.60; // Default estimate, needs actual expense data

    // Transaction decline
    const recent7Tx = dailyTransactions.slice(0, 7);
    const previous7Tx = dailyTransactions.slice(7, 14);
    const recentTxAvg = recent7Tx.reduce((a, b) => a + b, 0) / recent7Tx.length;
    const previousTxAvg = previous7Tx.reduce((a, b) => a + b, 0) / previous7Tx.length;
    const transactionDecline = previousTxAvg > 0 ? (previousTxAvg - recentTxAvg) / previousTxAvg : 0;

    // Work days per week (count days with transactions)
    const last7Days = metricsData.slice(0, 7);
    const workDaysPerWeek = last7Days.filter(m => m.transaction_count > 0).length;

    // Payment data (needs loan service integration)
    const projectedRevenue30Day = monthlyRevenue; // Simplified
    const nextPayment = monthlyRevenue * 0.15; // Estimate 15% payment

    // Build business data object
    const businessData: TruckBusinessData = {
      salesDecline14Day,
      weeklyVariance,
      daysCashOnHand,
      opexRatio,
      transactionDecline,
      workDaysPerWeek,
      currentBalance,
      projectedRevenue30Day,
      nextPayment,
      userId,
      assessmentDate: new Date()
    };

    // Calculate risk score
    const riskAssessment = calculateRiskScore(businessData);

    // Store assessment in database
    const { data: insertData, error: insertError } = await supabase
      .from('risk_assessments')
      .insert({
        user_id: userId,
        assessment_date: new Date().toISOString(),
        risk_score: riskAssessment.score,
        health_grade: riskAssessment.healthGrade.grade,
        default_probability: riskAssessment.defaultProbability,
        estimated_days_to_default: riskAssessment.estimatedDaysToDefault,
        tier1_signals: riskAssessment.tier1Signals,
        tier2_signals: riskAssessment.tier2Signals,
        tier3_signals: riskAssessment.tier3Signals,
        all_signals: riskAssessment.signals,
        recommended_action: riskAssessment.healthGrade.action
      })
      .select()
      .single();

    if (insertError) throw insertError;

    // Generate alerts for critical/warning conditions
    if (riskAssessment.healthGrade.grade === 'CRITICAL' || riskAssessment.healthGrade.grade === 'WARNING') {
      const alertType = riskAssessment.healthGrade.grade === 'CRITICAL' ? 'IMMEDIATE' : 'URGENT';
      const priority = riskAssessment.healthGrade.grade === 'CRITICAL' ? 10 : 7;

      await supabase
        .from('risk_alerts')
        .insert({
          user_id: userId,
          assessment_id: insertData.id,
          alert_type: alertType,
          priority,
          title: `${riskAssessment.healthGrade.grade}: Default Risk Alert`,
          message: `Your business has triggered ${riskAssessment.signals.length} risk indicators. Estimated time to potential default: ${riskAssessment.estimatedDaysToDefault} days.`,
          recommended_actions: riskAssessment.signals.map(s => s.recommendedAction),
          expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        });
    }

    return new Response(
      JSON.stringify({
        success: true,
        assessment: riskAssessment,
        assessmentId: insertData.id,
        message: `Risk assessment completed for user ${userId}`
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error: any) {
    console.error('Risk assessment error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
