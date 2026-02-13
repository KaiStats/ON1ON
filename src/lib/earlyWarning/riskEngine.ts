/**
 * Early Warning System - Risk Calculation Engine
 *
 * Calculates default risk scores based on 7 leading indicators across 3 tiers
 * Prediction accuracy target: 70% to 95%
 *
 * TIER 1: CRITICAL SIGNALS (60-90 days before default) - 30 points each
 * TIER 2: WARNING SIGNALS (30-60 days before default) - 20 points each
 * TIER 3: STRESS SIGNALS (15-30 days before default) - 15 points each
 */

export interface TruckBusinessData {
  // TIER 1 Indicators
  salesDecline14Day: number; // 0.15 = 15% decline
  weeklyVariance: number; // 0.40 = 40% variance
  daysCashOnHand: number; // days of runway

  // TIER 2 Indicators
  opexRatio: number; // 0.65 = 65% of revenue
  transactionDecline: number; // 0.20 = 20% decline
  workDaysPerWeek: number; // 4 days threshold

  // TIER 3 Indicators
  currentBalance: number; // dollars
  projectedRevenue30Day: number; // dollars
  nextPayment: number; // dollars

  // Additional context
  userId: string;
  businessName?: string;
  assessmentDate: Date;
}

export interface RiskSignal {
  tier: 1 | 2 | 3;
  signal: string;
  severity: 'CRITICAL' | 'WARNING' | 'STRESS';
  value: string;
  daysOut: number; // estimated days until default
  weight: number; // points contributed to risk score
  description: string;
  recommendedAction: string;
}

export interface HealthGrade {
  grade: 'CRITICAL' | 'WARNING' | 'CAUTION' | 'HEALTHY';
  color: string;
  action: string;
  description: string;
}

export interface RiskAssessmentResult {
  userId: string;
  assessmentDate: Date;
  score: number; // 0-100
  signals: RiskSignal[];
  tier1Signals: RiskSignal[];
  tier2Signals: RiskSignal[];
  tier3Signals: RiskSignal[];
  healthGrade: HealthGrade;
  defaultProbability: number; // 0.00-1.00
  estimatedDaysToDefault: number | null;
  recommendedActions: string[];
  urgencyLevel: 'IMMEDIATE' | 'URGENT' | 'MODERATE' | 'LOW';
}

/**
 * Main risk calculation function
 * Implements the complete 7-indicator algorithm
 */
export function calculateRiskScore(truckData: TruckBusinessData): RiskAssessmentResult {
  let riskScore = 0;
  const signals: RiskSignal[] = [];

  // ==========================================
  // TIER 1 SIGNALS (Weight: 30 points each)
  // ==========================================

  // 1. Cash Flow Velocity Decline
  if (truckData.salesDecline14Day >= 0.15) {
    const signal: RiskSignal = {
      tier: 1,
      signal: 'Cash Flow Velocity Decline',
      severity: 'CRITICAL',
      value: `${(truckData.salesDecline14Day * 100).toFixed(1)}% decline`,
      daysOut: 75,
      weight: 30,
      description: 'Daily sales declining 15%+ over 14-day rolling average',
      recommendedAction: 'URGENT: Analyze menu pricing, review location strategy, assess competition'
    };
    riskScore += 30;
    signals.push(signal);
  }

  // 2. Revenue Volatility
  if (truckData.weeklyVariance >= 0.40) {
    const signal: RiskSignal = {
      tier: 1,
      signal: 'Revenue Volatility',
      severity: 'CRITICAL',
      value: `${(truckData.weeklyVariance * 100).toFixed(1)}% variance`,
      daysOut: 70,
      weight: 30,
      description: 'Week-to-week revenue variance >40% indicates unstable income',
      recommendedAction: 'URGENT: Stabilize location schedule, build regular customer base'
    };
    riskScore += 30;
    signals.push(signal);
  }

  // 3. Days Cash On Hand Declining
  if (truckData.daysCashOnHand < 15) {
    const signal: RiskSignal = {
      tier: 1,
      signal: 'Days Cash On Hand',
      severity: 'CRITICAL',
      value: `${truckData.daysCashOnHand} days`,
      daysOut: 65,
      weight: 30,
      description: 'Bank balance ÷ daily burn rate <15 days - critical cash shortage',
      recommendedAction: 'IMMEDIATE: Reduce non-essential expenses, accelerate collections'
    };
    riskScore += 30;
    signals.push(signal);
  }

  // ==========================================
  // TIER 2 SIGNALS (Weight: 20 points each)
  // ==========================================

  // 4. Operating Expense Ratio Creeping
  if (truckData.opexRatio >= 0.65) {
    const signal: RiskSignal = {
      tier: 2,
      signal: 'Operating Expense Ratio',
      severity: 'WARNING',
      value: `${(truckData.opexRatio * 100).toFixed(1)}%`,
      daysOut: 50,
      weight: 20,
      description: 'Expenses as % of revenue >65% - unsustainable cost structure',
      recommendedAction: 'Review vendor contracts, optimize inventory, reduce overhead'
    };
    riskScore += 20;
    signals.push(signal);
  }

  // 5. Transaction Frequency Dropping
  if (truckData.transactionDecline >= 0.20) {
    const signal: RiskSignal = {
      tier: 2,
      signal: 'Transaction Frequency Drop',
      severity: 'WARNING',
      value: `${(truckData.transactionDecline * 100).toFixed(1)}% decline`,
      daysOut: 45,
      weight: 20,
      description: 'Number of daily transactions down 20%+ - losing customers',
      recommendedAction: 'Improve marketing, review menu appeal, assess service quality'
    };
    riskScore += 20;
    signals.push(signal);
  }

  // 6. Location Abandonment Pattern
  if (truckData.workDaysPerWeek < 4) {
    const signal: RiskSignal = {
      tier: 2,
      signal: 'Location Abandonment',
      severity: 'WARNING',
      value: `${truckData.workDaysPerWeek} days/week`,
      daysOut: 40,
      weight: 20,
      description: 'Working <4 days/week indicates desperation or disengagement',
      recommendedAction: 'Schedule consistency check, operator engagement review'
    };
    riskScore += 20;
    signals.push(signal);
  }

  // ==========================================
  // TIER 3 SIGNALS (Weight: 15 points each)
  // ==========================================

  // 7. Payment-Date Cash Gap
  const paymentGap = truckData.currentBalance + truckData.projectedRevenue30Day - truckData.nextPayment;
  if (paymentGap < 0) {
    const signal: RiskSignal = {
      tier: 3,
      signal: 'Payment Cash Gap',
      severity: 'STRESS',
      value: `$${Math.abs(paymentGap).toLocaleString()} short`,
      daysOut: 25,
      weight: 15,
      description: 'Current balance + projected revenue < next payment amount',
      recommendedAction: 'Contact lender immediately, explore payment options'
    };
    riskScore += 15;
    signals.push(signal);
  }

  // ==========================================
  // Calculate Results
  // ==========================================

  const finalScore = Math.min(riskScore, 100); // Cap at 100
  const healthGrade = getHealthGrade(finalScore);
  const defaultProbability = calculateDefaultProbability(finalScore);
  const estimatedDaysToDefault = estimateDaysToDefault(signals);

  // Categorize signals by tier
  const tier1Signals = signals.filter(s => s.tier === 1);
  const tier2Signals = signals.filter(s => s.tier === 2);
  const tier3Signals = signals.filter(s => s.tier === 3);

  // Generate recommended actions
  const recommendedActions = generateRecommendedActions(signals, healthGrade);

  // Determine urgency level
  const urgencyLevel = determineUrgencyLevel(finalScore, tier1Signals.length);

  return {
    userId: truckData.userId,
    assessmentDate: truckData.assessmentDate,
    score: finalScore,
    signals,
    tier1Signals,
    tier2Signals,
    tier3Signals,
    healthGrade,
    defaultProbability,
    estimatedDaysToDefault,
    recommendedActions,
    urgencyLevel
  };
}

/**
 * Determine health grade based on risk score
 */
export function getHealthGrade(score: number): HealthGrade {
  if (score >= 70) {
    return {
      grade: 'CRITICAL',
      color: '#DC2626', // red-600
      action: 'IMMEDIATE_INTERVENTION',
      description: 'Business is at severe risk of default. Immediate action required.'
    };
  }
  if (score >= 50) {
    return {
      grade: 'WARNING',
      color: '#F59E0B', // amber-500
      action: 'MONITOR_CLOSELY',
      description: 'Business showing warning signs. Close monitoring and corrective action needed.'
    };
  }
  if (score >= 30) {
    return {
      grade: 'CAUTION',
      color: '#FCD34D', // yellow-300
      action: 'WATCH',
      description: 'Business has elevated risk factors. Preventative measures recommended.'
    };
  }
  return {
    grade: 'HEALTHY',
    color: '#10B981', // green-500
    action: 'ROUTINE',
    description: 'Business is financially healthy. Continue routine monitoring.'
  };
}

/**
 * Calculate probability of default based on risk score
 * Uses logistic regression mapping (will be refined with ML)
 */
export function calculateDefaultProbability(riskScore: number): number {
  // Based on beta observations and industry benchmarks
  if (riskScore >= 70) return 0.65; // 65% chance of default
  if (riskScore >= 50) return 0.35; // 35% chance
  if (riskScore >= 30) return 0.12; // 12% chance
  return 0.03; // 3% baseline
}

/**
 * Estimate days until potential default
 * Returns earliest warning signal's daysOut
 */
export function estimateDaysToDefault(signals: RiskSignal[]): number | null {
  if (signals.length === 0) return null;
  return Math.min(...signals.map(s => s.daysOut));
}

/**
 * Generate actionable recommendations based on triggered signals
 */
export function generateRecommendedActions(signals: RiskSignal[], healthGrade: HealthGrade): string[] {
  const actions: string[] = [];

  if (healthGrade.grade === 'CRITICAL') {
    actions.push('📞 Contact ON1ON support immediately for emergency consultation');
    actions.push('💰 Review cash position daily');
    actions.push('📊 Implement emergency cost reduction plan');
  }

  if (healthGrade.grade === 'WARNING' || healthGrade.grade === 'CRITICAL') {
    actions.push('🎯 Focus on high-margin menu items');
    actions.push('📍 Analyze and optimize location strategy');
  }

  // Add signal-specific actions
  signals.forEach(signal => {
    if (!actions.includes(signal.recommendedAction)) {
      actions.push(signal.recommendedAction);
    }
  });

  if (healthGrade.grade === 'CAUTION') {
    actions.push('📈 Monitor metrics daily');
    actions.push('🔍 Review business fundamentals');
  }

  if (healthGrade.grade === 'HEALTHY') {
    actions.push('✅ Continue current operational practices');
    actions.push('📊 Maintain regular data tracking');
  }

  return actions;
}

/**
 * Determine urgency level for alerts
 */
export function determineUrgencyLevel(
  score: number,
  tier1Count: number
): 'IMMEDIATE' | 'URGENT' | 'MODERATE' | 'LOW' {
  if (score >= 70 && tier1Count >= 2) return 'IMMEDIATE';
  if (score >= 70 || tier1Count >= 1) return 'URGENT';
  if (score >= 50) return 'MODERATE';
  return 'LOW';
}

/**
 * Calculate individual indicator metrics
 * Used for detailed tracking and trending
 */
export interface IndicatorMetrics {
  salesDecline14Day: number;
  weeklyVariance: number;
  daysCashOnHand: number;
  opexRatio: number;
  transactionDecline: number;
  workDaysPerWeek: number;
  paymentCashGap: number;
}

export function calculateIndicatorMetrics(
  recentData: {
    dailySales: number[];
    weeklySales: number[];
    currentBalance: number;
    dailyBurnRate: number;
    monthlyExpenses: number;
    monthlyRevenue: number;
    dailyTransactions: number[];
    workDays: number;
    nextPaymentAmount: number;
    projectedRevenue30Day: number;
  }
): IndicatorMetrics {
  // Calculate 14-day sales decline
  const recent14Days = recentData.dailySales.slice(-14);
  const previous14Days = recentData.dailySales.slice(-28, -14);
  const recentAvg = recent14Days.reduce((a, b) => a + b, 0) / recent14Days.length;
  const previousAvg = previous14Days.reduce((a, b) => a + b, 0) / previous14Days.length;
  const salesDecline14Day = previousAvg > 0 ? (previousAvg - recentAvg) / previousAvg : 0;

  // Calculate weekly variance
  const weeklyMean = recentData.weeklySales.reduce((a, b) => a + b, 0) / recentData.weeklySales.length;
  const variance = recentData.weeklySales.reduce((sum, val) => sum + Math.pow(val - weeklyMean, 2), 0) / recentData.weeklySales.length;
  const weeklyVariance = weeklyMean > 0 ? Math.sqrt(variance) / weeklyMean : 0;

  // Calculate days cash on hand
  const daysCashOnHand = recentData.dailyBurnRate > 0 ? recentData.currentBalance / recentData.dailyBurnRate : 999;

  // Calculate operating expense ratio
  const opexRatio = recentData.monthlyRevenue > 0 ? recentData.monthlyExpenses / recentData.monthlyRevenue : 0;

  // Calculate transaction decline
  const recent7Transactions = recentData.dailyTransactions.slice(-7);
  const previous7Transactions = recentData.dailyTransactions.slice(-14, -7);
  const recentTxAvg = recent7Transactions.reduce((a, b) => a + b, 0) / recent7Transactions.length;
  const previousTxAvg = previous7Transactions.reduce((a, b) => a + b, 0) / previous7Transactions.length;
  const transactionDecline = previousTxAvg > 0 ? (previousTxAvg - recentTxAvg) / previousTxAvg : 0;

  // Work days per week (already provided)
  const workDaysPerWeek = recentData.workDays;

  // Payment cash gap
  const paymentCashGap = recentData.currentBalance + recentData.projectedRevenue30Day - recentData.nextPaymentAmount;

  return {
    salesDecline14Day,
    weeklyVariance,
    daysCashOnHand,
    opexRatio,
    transactionDecline,
    workDaysPerWeek,
    paymentCashGap
  };
}

/**
 * Validate business data for completeness
 */
export function validateBusinessData(data: Partial<TruckBusinessData>): {
  isValid: boolean;
  missingFields: string[];
} {
  const requiredFields: (keyof TruckBusinessData)[] = [
    'salesDecline14Day',
    'weeklyVariance',
    'daysCashOnHand',
    'opexRatio',
    'transactionDecline',
    'workDaysPerWeek',
    'currentBalance',
    'projectedRevenue30Day',
    'nextPayment',
    'userId',
    'assessmentDate'
  ];

  const missingFields: string[] = [];

  requiredFields.forEach(field => {
    if (data[field] === undefined || data[field] === null) {
      missingFields.push(field);
    }
  });

  return {
    isValid: missingFields.length === 0,
    missingFields
  };
}
