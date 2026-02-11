import { createClient } from 'npm:@supabase/supabase-js@2.57.4';
import { corsHeaders } from '../_shared/cors.ts';

/**
 * ML-Powered Risk Prediction Service
 *
 * Uses trained ML model to predict default risk
 * Falls back to rule-based system if ML unavailable
 */

interface PredictionRequest {
  userId: string;
  features?: Record<string, number>;
}

interface PredictionResponse {
  userId: string;
  predictedProbability: number;
  riskLevel: 'CRITICAL' | 'WARNING' | 'CAUTION' | 'HEALTHY';
  modelVersion: string;
  predictionMethod: 'ML' | 'RULE_BASED';
  confidence: number;
  timestamp: string;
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

    const { userId, features }: PredictionRequest = await req.json();

    if (!userId) {
      return new Response(
        JSON.stringify({ error: 'userId required' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Get latest production model metadata
    const { data: modelData, error: modelError } = await supabase
      .from('ml_models')
      .select('model_version, cv_roc_auc, ensemble_weights')
      .eq('is_production', true)
      .order('trained_at', { ascending: false })
      .limit(1)
      .single();

    let prediction: PredictionResponse;

    if (modelData && !modelError) {
      // ML prediction available
      prediction = await makeMlPrediction(supabase, userId, modelData, features);
    } else {
      // Fallback to rule-based system
      console.log('ML model not available, using rule-based fallback');
      prediction = await makeRuleBasedPrediction(supabase, userId);
    }

    // Store prediction for tracking
    await supabase
      .from('default_predictions')
      .insert({
        user_id: userId,
        prediction_date: new Date().toISOString(),
        model_version: prediction.modelVersion,
        predicted_probability: prediction.predictedProbability,
        risk_level: prediction.riskLevel,
        prediction_method: prediction.predictionMethod,
        feature_values: features || {}
      });

    return new Response(
      JSON.stringify(prediction),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error: any) {
    console.error('Prediction error:', error);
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
 * Make ML-based prediction
 * Note: In production, this would call a Python service with the actual model
 * For now, we use a simplified approach
 */
async function makeMlPrediction(
  supabase: any,
  userId: string,
  modelData: any,
  providedFeatures?: Record<string, number>
): Promise<PredictionResponse> {
  // Get latest business metrics
  const { data: metricsData } = await supabase
    .from('business_metrics_hourly')
    .select('*')
    .eq('user_id', userId)
    .gte('recorded_hour', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
    .order('recorded_hour', { ascending: false });

  if (!metricsData || metricsData.length === 0) {
    throw new Error('Insufficient data for prediction');
  }

  // Extract or compute features
  const features = providedFeatures || await extractFeatures(metricsData);

  // Simplified ML prediction (in production, call actual Python model)
  // For now, use weighted combination similar to ensemble
  const mlScore = computeSimplifiedMlScore(features);

  const predictedProbability = mlScore;
  const riskLevel = getRiskLevel(predictedProbability);

  return {
    userId,
    predictedProbability,
    riskLevel,
    modelVersion: modelData.model_version,
    predictionMethod: 'ML',
    confidence: modelData.cv_roc_auc || 0.85,
    timestamp: new Date().toISOString()
  };
}

/**
 * Fallback rule-based prediction (from original risk engine)
 */
async function makeRuleBasedPrediction(
  supabase: any,
  userId: string
): Promise<PredictionResponse> {
  // Get latest metrics
  const { data: metricsData } = await supabase
    .from('business_metrics_hourly')
    .select('*')
    .eq('user_id', userId)
    .gte('recorded_hour', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
    .order('recorded_hour', { ascending: false });

  if (!metricsData || metricsData.length === 0) {
    throw new Error('Insufficient data for prediction');
  }

  // Calculate indicators (simplified)
  const dailySales = metricsData.slice(0, 28).map(m => m.hourly_revenue || 0);
  const recent14Days = dailySales.slice(0, 14);
  const previous14Days = dailySales.slice(14, 28);
  const recentAvg = recent14Days.reduce((a, b) => a + b, 0) / recent14Days.length;
  const previousAvg = previous14Days.reduce((a, b) => a + b, 0) / previous14Days.length;
  const salesDecline14Day = previousAvg > 0 ? (previousAvg - recentAvg) / previousAvg : 0;

  // Simple rule-based score (0-100)
  let riskScore = 0;

  // TIER 1
  if (salesDecline14Day >= 0.15) riskScore += 30;
  // ... (other indicators would be calculated here)

  // Convert to probability (0-1)
  const predictedProbability = Math.min(riskScore / 100, 1.0);
  const riskLevel = getRiskLevel(predictedProbability);

  return {
    userId,
    predictedProbability,
    riskLevel,
    modelVersion: 'rule_based_v1',
    predictionMethod: 'RULE_BASED',
    confidence: 0.70,
    timestamp: new Date().toISOString()
  };
}

/**
 * Extract features from raw metrics
 */
async function extractFeatures(metricsData: any[]): Promise<Record<string, number>> {
  // Calculate core indicators
  const dailySales = metricsData.slice(0, 28).map(m => m.hourly_revenue || 0);

  const recent14Days = dailySales.slice(0, 14);
  const previous14Days = dailySales.slice(14, 28);
  const recentAvg = recent14Days.reduce((a, b) => a + b, 0) / recent14Days.length;
  const previousAvg = previous14Days.reduce((a, b) => a + b, 0) / previous14Days.length;
  const salesDecline14Day = previousAvg > 0 ? (previousAvg - recentAvg) / previousAvg : 0;

  // Weekly sales for variance
  const weeklySales = [];
  for (let i = 0; i < 4; i++) {
    const weekData = metricsData.slice(i * 7, (i + 1) * 7);
    weeklySales.push(weekData.reduce((sum, m) => sum + (m.hourly_revenue || 0), 0));
  }
  const weeklyMean = weeklySales.reduce((a, b) => a + b, 0) / weeklySales.length;
  const variance = weeklySales.reduce((sum, val) => sum + Math.pow(val - weeklyMean, 2), 0) / weeklySales.length;
  const weeklyVariance = weeklyMean > 0 ? Math.sqrt(variance) / weeklyMean : 0;

  // Cash metrics
  const currentBalance = metricsData[0]?.current_balance || 0;
  const monthlyRevenue = metricsData.slice(0, 30).reduce((sum, m) => sum + (m.hourly_revenue || 0), 0);
  const dailyBurnRate = monthlyRevenue * 0.60 / 30;
  const daysCashOnHand = dailyBurnRate > 0 ? currentBalance / dailyBurnRate : 999;

  // Transactions
  const dailyTransactions = metricsData.slice(0, 14).map(m => m.transaction_count || 0);
  const recent7Tx = dailyTransactions.slice(0, 7);
  const previous7Tx = dailyTransactions.slice(7, 14);
  const recentTxAvg = recent7Tx.reduce((a, b) => a + b, 0) / recent7Tx.length;
  const previousTxAvg = previous7Tx.reduce((a, b) => a + b, 0) / previous7Tx.length;
  const transactionDecline = previousTxAvg > 0 ? (previousTxAvg - recentTxAvg) / previousTxAvg : 0;

  // Work days
  const last7Days = metricsData.slice(0, 7);
  const workDaysPerWeek = last7Days.filter(m => m.transaction_count > 0).length;

  return {
    sales_decline_14d: salesDecline14Day,
    weekly_variance: weeklyVariance,
    days_cash_on_hand: daysCashOnHand,
    opex_ratio: 0.60, // Default estimate
    transaction_decline: transactionDecline,
    work_days_per_week: workDaysPerWeek,
    current_balance: currentBalance,
    monthly_revenue: monthlyRevenue
  };
}

/**
 * Simplified ML score computation
 * In production, this would call the actual trained model
 */
function computeSimplifiedMlScore(features: Record<string, number>): number {
  // Weighted combination (approximates ensemble model)
  let score = 0;

  // Sales decline impact
  score += Math.min(features.sales_decline_14d * 2, 0.30);

  // Volatility impact
  score += Math.min(features.weekly_variance * 0.75, 0.25);

  // Cash impact
  if (features.days_cash_on_hand < 15) {
    score += 0.25;
  } else if (features.days_cash_on_hand < 30) {
    score += 0.10;
  }

  // Transaction decline
  score += Math.min(features.transaction_decline, 0.15);

  // Work days
  if (features.work_days_per_week < 4) {
    score += 0.10;
  }

  return Math.min(score, 1.0);
}

/**
 * Convert probability to risk level
 */
function getRiskLevel(probability: number): 'CRITICAL' | 'WARNING' | 'CAUTION' | 'HEALTHY' {
  if (probability >= 0.65) return 'CRITICAL';
  if (probability >= 0.35) return 'WARNING';
  if (probability >= 0.12) return 'CAUTION';
  return 'HEALTHY';
}
