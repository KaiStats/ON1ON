import { getActivationMetrics } from './activationMetrics';
import { getEngagementMetrics, getRetentionCurve } from './engagementMetrics';
import { getQualityMetrics } from './qualityMetrics';

export interface AllMetrics {
  activation: {
    onboardingCompletionRate: number;
    avgTimeToFirstAction: number;
    returnedWithin24hRate: number;
    invitedOthersRate: number;
  };
  engagement: {
    dau: number;
    wau: number;
    mau: number;
    avgSessionDuration: number;
    featureAdoptionRates: Record<string, number>;
    userContentVolume: number;
  };
  retention: {
    day1: number;
    day7: number;
    day30: number;
    day90: number;
  };
  quality: {
    crashFreeRate: number;
    avgPageLoadTime: number;
    apiErrorRate: number;
    supportTicketVolume: number;
    npsScore: number;
  };
}

export async function getAllMetrics(
  startDate?: Date,
  endDate?: Date
): Promise<AllMetrics> {
  try {
    const cohortDate = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [activation, engagement, retention, quality] = await Promise.all([
      getActivationMetrics(startDate, endDate),
      getEngagementMetrics(startDate, endDate),
      getRetentionCurve(cohortDate),
      getQualityMetrics(startDate, endDate)
    ]);

    return {
      activation,
      engagement,
      retention,
      quality
    };
  } catch (error) {
    console.error('Failed to get all metrics:', error);
    throw error;
  }
}

export function formatMetricValue(value: number, type: 'percentage' | 'number' | 'duration' | 'currency'): string {
  switch (type) {
    case 'percentage':
      return `${value.toFixed(1)}%`;
    case 'number':
      return value.toLocaleString();
    case 'duration':
      return formatDuration(value);
    case 'currency':
      return `$${value.toLocaleString()}`;
    default:
      return value.toString();
  }
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${Math.round(seconds)}s`;
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.round(seconds % 60);

  if (minutes < 60) {
    return `${minutes}m ${remainingSeconds}s`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return `${hours}h ${remainingMinutes}m`;
}

export function getMetricStatus(
  metricName: string,
  value: number
): 'excellent' | 'good' | 'warning' | 'critical' {
  const thresholds: Record<string, { excellent: number; good: number; warning: number }> = {
    onboardingCompletionRate: { excellent: 80, good: 60, warning: 40 },
    returnedWithin24hRate: { excellent: 40, good: 25, warning: 10 },
    crashFreeRate: { excellent: 99.5, good: 98, warning: 95 },
    apiErrorRate: { excellent: 0.1, good: 0.5, warning: 1 },
    npsScore: { excellent: 50, good: 30, warning: 10 }
  };

  const threshold = thresholds[metricName];
  if (!threshold) return 'good';

  if (metricName === 'apiErrorRate') {
    if (value <= threshold.excellent) return 'excellent';
    if (value <= threshold.good) return 'good';
    if (value <= threshold.warning) return 'warning';
    return 'critical';
  }

  if (value >= threshold.excellent) return 'excellent';
  if (value >= threshold.good) return 'good';
  if (value >= threshold.warning) return 'warning';
  return 'critical';
}

export function getMetricColor(status: 'excellent' | 'good' | 'warning' | 'critical'): string {
  switch (status) {
    case 'excellent':
      return 'text-green-500';
    case 'good':
      return 'text-blue-500';
    case 'warning':
      return 'text-yellow-500';
    case 'critical':
      return 'text-red-500';
  }
}

export function calculateGrowthRate(current: number, previous: number): number {
  if (previous === 0) return 0;
  return ((current - previous) / previous) * 100;
}

export interface MetricTrend {
  value: number;
  change: number;
  trend: 'up' | 'down' | 'stable';
}

export function calculateMetricTrend(currentValue: number, previousValue: number): MetricTrend {
  const change = calculateGrowthRate(currentValue, previousValue);
  const trend = Math.abs(change) < 1 ? 'stable' : change > 0 ? 'up' : 'down';

  return {
    value: currentValue,
    change,
    trend
  };
}
