/**
 * Prediction Accuracy Service
 *
 * Calculates and tracks early warning system performance:
 * - Prediction accuracy (precision, recall, F1)
 * - Intervention success rate
 * - Lead time metrics
 * - Confusion matrix
 * - Historical trends
 */

import { supabase } from './supabase';

export interface PredictionStats {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  accuracyTrend: number;
  interventionSuccess: number;
  interventionTrend: number;
  avgLeadTime: number;
  leadTimeTrend: number;
  confusionMatrix: ConfusionMatrix;
  recentSaves: CaseStudy[];
  accuracyHistory: AccuracyHistoryPoint[];
  totalPredictions: number;
  totalInterventions: number;
}

export interface ConfusionMatrix {
  truePositives: number;    // Predicted default, actually defaulted
  trueNegatives: number;     // Predicted safe, stayed safe
  falsePositives: number;    // Predicted default, didn't default (false alarm)
  falseNegatives: number;    // Predicted safe, actually defaulted (missed)
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  falseAlarmRate: number;
}

export interface CaseStudy {
  id: string;
  truckId: string;
  truckName: string;
  flaggedDate: string;
  riskScore: number;
  leadTimeDays: number;
  recommendedActions: string[];
  actionsCompleted: number;
  revenueGained: number;
  defaultPrevented: boolean;
  outcomeDate: string;
  savedAmount: number;
  story: string;
}

export interface AccuracyHistoryPoint {
  month: string;
  accuracy: number;
  precision: number;
  recall: number;
  interventionSuccess: number;
  sampleSize: number;
}

/**
 * Get comprehensive prediction statistics
 */
export async function getPredictionStats(
  daysBack: number = 90
): Promise<PredictionStats> {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - daysBack);

  // Get all predictions and their outcomes
  const { data: predictions, error } = await supabase
    .rpc('get_prediction_outcomes', {
      start_date: startDate.toISOString()
    });

  if (error || !predictions || predictions.length === 0) {
    console.error('Error fetching prediction stats:', error);
    return getDefaultStats();
  }

  // Calculate confusion matrix
  const confusionMatrix = calculateConfusionMatrix(predictions);

  // Calculate intervention success rate
  const interventionStats = calculateInterventionSuccess(predictions);

  // Calculate lead time metrics
  const leadTimeStats = calculateLeadTime(predictions);

  // Get historical trends
  const accuracyHistory = await getAccuracyHistory();

  // Calculate trends (vs previous period)
  const previousPeriodStart = new Date(startDate);
  previousPeriodStart.setDate(previousPeriodStart.getDate() - daysBack);
  const { data: previousPredictions } = await supabase
    .rpc('get_prediction_outcomes', {
      start_date: previousPeriodStart.toISOString(),
      end_date: startDate.toISOString()
    });

  const previousMatrix = previousPredictions
    ? calculateConfusionMatrix(previousPredictions)
    : confusionMatrix;

  const accuracyTrend = confusionMatrix.accuracy - previousMatrix.accuracy;
  const interventionTrend = interventionStats.successRate - (previousPredictions
    ? calculateInterventionSuccess(previousPredictions).successRate
    : interventionStats.successRate);
  const leadTimeTrend = leadTimeStats.avgLeadTime - (previousPredictions
    ? calculateLeadTime(previousPredictions).avgLeadTime
    : leadTimeStats.avgLeadTime);

  // Get recent success case studies
  const recentSaves = await getRecentCaseStudies(10);

  return {
    accuracy: confusionMatrix.accuracy,
    precision: confusionMatrix.precision,
    recall: confusionMatrix.recall,
    f1Score: confusionMatrix.f1Score,
    accuracyTrend,
    interventionSuccess: interventionStats.successRate,
    interventionTrend,
    avgLeadTime: leadTimeStats.avgLeadTime,
    leadTimeTrend,
    confusionMatrix,
    recentSaves,
    accuracyHistory,
    totalPredictions: predictions.length,
    totalInterventions: interventionStats.totalInterventions
  };
}

/**
 * Calculate confusion matrix from predictions
 */
function calculateConfusionMatrix(predictions: any[]): ConfusionMatrix {
  let truePositives = 0;
  let trueNegatives = 0;
  let falsePositives = 0;
  let falseNegatives = 0;

  for (const pred of predictions) {
    const predictedDefault = pred.risk_score >= 60; // High risk threshold
    const actuallyDefaulted = pred.actually_defaulted === true;

    if (predictedDefault && actuallyDefaulted) {
      truePositives++;
    } else if (!predictedDefault && !actuallyDefaulted) {
      trueNegatives++;
    } else if (predictedDefault && !actuallyDefaulted) {
      falsePositives++;
    } else if (!predictedDefault && actuallyDefaulted) {
      falseNegatives++;
    }
  }

  const total = predictions.length;
  const accuracy = (truePositives + trueNegatives) / total;
  const precision = truePositives / (truePositives + falsePositives) || 0;
  const recall = truePositives / (truePositives + falseNegatives) || 0;
  const f1Score = 2 * (precision * recall) / (precision + recall) || 0;
  const falseAlarmRate = falsePositives / (falsePositives + trueNegatives) || 0;

  return {
    truePositives,
    trueNegatives,
    falsePositives,
    falseNegatives,
    accuracy,
    precision,
    recall,
    f1Score,
    falseAlarmRate
  };
}

/**
 * Calculate intervention success rate
 */
function calculateInterventionSuccess(predictions: any[]): {
  successRate: number;
  totalInterventions: number;
} {
  const interventions = predictions.filter(p => p.intervention_occurred);

  if (interventions.length === 0) {
    return { successRate: 0, totalInterventions: 0 };
  }

  const successful = interventions.filter(p => !p.actually_defaulted).length;
  const successRate = successful / interventions.length;

  return {
    successRate,
    totalInterventions: interventions.length
  };
}

/**
 * Calculate lead time statistics
 */
function calculateLeadTime(predictions: any[]): {
  avgLeadTime: number;
  medianLeadTime: number;
  minLeadTime: number;
  maxLeadTime: number;
} {
  const leadTimes = predictions
    .filter(p => p.lead_time_days !== null)
    .map(p => p.lead_time_days)
    .sort((a, b) => a - b);

  if (leadTimes.length === 0) {
    return { avgLeadTime: 0, medianLeadTime: 0, minLeadTime: 0, maxLeadTime: 0 };
  }

  const avgLeadTime = leadTimes.reduce((sum, lt) => sum + lt, 0) / leadTimes.length;
  const medianLeadTime = leadTimes[Math.floor(leadTimes.length / 2)];
  const minLeadTime = leadTimes[0];
  const maxLeadTime = leadTimes[leadTimes.length - 1];

  return {
    avgLeadTime,
    medianLeadTime,
    minLeadTime,
    maxLeadTime
  };
}

/**
 * Get accuracy history over time
 */
async function getAccuracyHistory(): Promise<AccuracyHistoryPoint[]> {
  const { data, error } = await supabase
    .rpc('get_accuracy_history_by_month', {
      months_back: 12
    });

  if (error || !data) {
    console.error('Error fetching accuracy history:', error);
    return [];
  }

  return data.map((point: any) => ({
    month: point.month,
    accuracy: point.accuracy,
    precision: point.precision,
    recall: point.recall,
    interventionSuccess: point.intervention_success,
    sampleSize: point.sample_size
  }));
}

/**
 * Get recent successful case studies
 */
async function getRecentCaseStudies(limit: number = 10): Promise<CaseStudy[]> {
  const { data, error } = await supabase
    .from('early_warning_alerts')
    .select(`
      id,
      user_id,
      risk_score,
      created_at,
      lead_time_days,
      user:user_profiles!inner(business_name),
      interventions:user_action_plans(
        id,
        estimated_revenue_gain,
        actions_count,
        actions_completed_count
      ),
      outcome:intervention_outcomes(
        default_prevented,
        revenue_change,
        measured_at
      )
    `)
    .eq('outcome.default_prevented', true)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error || !data) {
    console.error('Error fetching case studies:', error);
    return [];
  }

  return data.map((alert: any) => {
    const intervention = alert.interventions?.[0];
    const outcome = alert.outcome?.[0];
    const truckValue = 68000; // Average truck value

    return {
      id: alert.id,
      truckId: alert.user_id,
      truckName: alert.user?.business_name || 'Food Truck',
      flaggedDate: alert.created_at,
      riskScore: alert.risk_score,
      leadTimeDays: alert.lead_time_days || 0,
      recommendedActions: [], // TODO: Fetch from action_assignments
      actionsCompleted: intervention?.actions_completed_count || 0,
      revenueGained: outcome?.revenue_change || 0,
      defaultPrevented: true,
      outcomeDate: outcome?.measured_at || new Date().toISOString(),
      savedAmount: truckValue + (outcome?.revenue_change || 0) * 52, // Truck value + annual revenue
      story: generateCaseStudyStory(alert, intervention, outcome)
    };
  });
}

/**
 * Generate narrative for case study
 */
function generateCaseStudyStory(alert: any, intervention: any, outcome: any): string {
  const truckName = alert.user?.business_name || 'Food Truck';
  const leadTime = alert.lead_time_days || 0;
  const riskScore = alert.risk_score;
  const actionsCompleted = intervention?.actions_completed_count || 0;
  const revenueGain = outcome?.revenue_change || 0;

  return `${truckName} was flagged ${leadTime} days before default with risk score ${riskScore}/100. ` +
    `After completing ${actionsCompleted} recommended actions, they increased revenue by $${revenueGain.toLocaleString()}/week ` +
    `and successfully made their payment on time. Total value saved: $${((68000 + revenueGain * 52)).toLocaleString()}`;
}

/**
 * Get default stats when no data available
 */
function getDefaultStats(): PredictionStats {
  return {
    accuracy: 0,
    precision: 0,
    recall: 0,
    f1Score: 0,
    accuracyTrend: 0,
    interventionSuccess: 0,
    interventionTrend: 0,
    avgLeadTime: 0,
    leadTimeTrend: 0,
    confusionMatrix: {
      truePositives: 0,
      trueNegatives: 0,
      falsePositives: 0,
      falseNegatives: 0,
      accuracy: 0,
      precision: 0,
      recall: 0,
      f1Score: 0,
      falseAlarmRate: 0
    },
    recentSaves: [],
    accuracyHistory: [],
    totalPredictions: 0,
    totalInterventions: 0
  };
}

/**
 * Calculate ROI of the early warning system
 */
export async function calculateSystemROI(months: number = 12): Promise<{
  totalDefaultsPrevented: number;
  totalValueSaved: number;
  costAvoidance: number;
  revenueRecovered: number;
  trucksSaved: number;
  roi: number;
}> {
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - months);

  const { data: outcomes, error } = await supabase
    .from('intervention_outcomes')
    .select('*')
    .eq('default_prevented', true)
    .gte('measured_at', startDate.toISOString());

  if (error || !outcomes) {
    return {
      totalDefaultsPrevented: 0,
      totalValueSaved: 0,
      costAvoidance: 0,
      revenueRecovered: 0,
      trucksSaved: 0,
      roi: 0
    };
  }

  const truckValue = 68000;
  const trucksSaved = outcomes.length;
  const costAvoidance = trucksSaved * truckValue;

  const revenueRecovered = outcomes.reduce((sum, o) => {
    return sum + (o.revenue_change || 0) * 52; // Annualize weekly revenue
  }, 0);

  const totalValueSaved = costAvoidance + revenueRecovered;

  // Assuming system cost is $50k/year
  const systemCost = 50000 * (months / 12);
  const roi = ((totalValueSaved - systemCost) / systemCost) * 100;

  return {
    totalDefaultsPrevented: trucksSaved,
    totalValueSaved,
    costAvoidance,
    revenueRecovered,
    trucksSaved,
    roi
  };
}

/**
 * Get calibration curve data (predicted vs actual default rates)
 */
export async function getCalibrationCurve(): Promise<{
  bins: { predictedRate: number; actualRate: number; count: number }[];
  calibrationError: number;
}> {
  const { data, error } = await supabase
    .rpc('get_calibration_curve');

  if (error || !data) {
    console.error('Error fetching calibration curve:', error);
    return { bins: [], calibrationError: 0 };
  }

  // Calculate mean absolute calibration error
  const calibrationError = data.reduce((sum: number, bin: any) => {
    return sum + Math.abs(bin.predicted_rate - bin.actual_rate);
  }, 0) / data.length;

  return {
    bins: data,
    calibrationError
  };
}
