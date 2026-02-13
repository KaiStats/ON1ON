import { supabase } from '../supabase';

export interface EngagementMetrics {
  dau: number;
  wau: number;
  mau: number;
  avgSessionDuration: number;
  featureAdoptionRates: Record<string, number>;
  userContentVolume: number;
}

export interface RetentionCurve {
  day1: number;
  day7: number;
  day30: number;
  day90: number;
}

export async function getEngagementMetrics(
  startDate?: Date,
  endDate?: Date
): Promise<EngagementMetrics> {
  try {
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [dauResult, wauResult, mauResult, sessionsResult, featuresResult, contentResult] = await Promise.all([
      supabase
        .from('user_metrics')
        .select('user_id', { count: 'exact' })
        .gte('last_active_at', oneDayAgo.toISOString()),

      supabase
        .from('user_metrics')
        .select('user_id', { count: 'exact' })
        .gte('last_active_at', oneWeekAgo.toISOString()),

      supabase
        .from('user_metrics')
        .select('user_id', { count: 'exact' })
        .gte('last_active_at', oneMonthAgo.toISOString()),

      supabase
        .from('user_sessions')
        .select('duration_seconds')
        .not('duration_seconds', 'is', null),

      supabase
        .from('feature_adoption')
        .select('feature_name, user_id'),

      supabase
        .from('user_metrics')
        .select('revenue_scans_created, reports_generated')
    ]);

    const dau = dauResult.count || 0;
    const wau = wauResult.count || 0;
    const mau = mauResult.count || 0;

    const sessions = sessionsResult.data || [];
    const avgSessionDuration = sessions.length > 0
      ? sessions.reduce((sum, s) => sum + (s.duration_seconds || 0), 0) / sessions.length
      : 0;

    const features = featuresResult.data || [];
    const featureAdoptionRates: Record<string, number> = {};

    if (features.length > 0 && mau > 0) {
      const featureGroups = features.reduce((acc, f) => {
        acc[f.feature_name] = (acc[f.feature_name] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      Object.entries(featureGroups).forEach(([feature, count]) => {
        featureAdoptionRates[feature] = (count / mau) * 100;
      });
    }

    const content = contentResult.data || [];
    const userContentVolume = content.reduce(
      (sum, c) => sum + (c.revenue_scans_created || 0) + (c.reports_generated || 0),
      0
    );

    return {
      dau,
      wau,
      mau,
      avgSessionDuration,
      featureAdoptionRates,
      userContentVolume
    };
  } catch (error) {
    console.error('Failed to get engagement metrics:', error);
    throw error;
  }
}

export async function getRetentionCurve(cohortDate: Date): Promise<RetentionCurve> {
  try {
    const { data: cohortUsers } = await supabase
      .from('user_metrics')
      .select('user_id, day_1_active, day_7_active, day_30_active, day_90_active')
      .gte('created_at', cohortDate.toISOString())
      .lt('created_at', new Date(cohortDate.getTime() + 24 * 60 * 60 * 1000).toISOString());

    if (!cohortUsers || cohortUsers.length === 0) {
      return { day1: 0, day7: 0, day30: 0, day90: 0 };
    }

    const totalUsers = cohortUsers.length;

    return {
      day1: (cohortUsers.filter(u => u.day_1_active).length / totalUsers) * 100,
      day7: (cohortUsers.filter(u => u.day_7_active).length / totalUsers) * 100,
      day30: (cohortUsers.filter(u => u.day_30_active).length / totalUsers) * 100,
      day90: (cohortUsers.filter(u => u.day_90_active).length / totalUsers) * 100
    };
  } catch (error) {
    console.error('Failed to get retention curve:', error);
    throw error;
  }
}

export async function updateRetentionFlags(userId: string): Promise<void> {
  try {
    const { data: metrics } = await supabase
      .from('user_metrics')
      .select('created_at')
      .eq('user_id', userId)
      .single();

    if (!metrics) return;

    const signupDate = new Date(metrics.created_at);
    const now = new Date();
    const daysSinceSignup = Math.floor((now.getTime() - signupDate.getTime()) / (24 * 60 * 60 * 1000));

    const updates: Record<string, boolean> = {};

    if (daysSinceSignup >= 1) updates.day_1_active = true;
    if (daysSinceSignup >= 7) updates.day_7_active = true;
    if (daysSinceSignup >= 30) updates.day_30_active = true;
    if (daysSinceSignup >= 90) updates.day_90_active = true;

    if (Object.keys(updates).length > 0) {
      await supabase
        .from('user_metrics')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('user_id', userId);
    }
  } catch (error) {
    console.error('Failed to update retention flags:', error);
  }
}

export async function getUserEngagementScore(userId: string): Promise<number> {
  try {
    const { data: metrics } = await supabase
      .from('user_metrics')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (!metrics) return 0;

    let score = 0;

    if (metrics.onboarding_completed) score += 20;
    if (metrics.total_sessions > 0) score += Math.min(metrics.total_sessions * 2, 30);
    if (metrics.total_events > 0) score += Math.min(metrics.total_events, 20);
    if (metrics.revenue_scans_created > 0) score += Math.min(metrics.revenue_scans_created * 5, 15);
    if (metrics.reports_generated > 0) score += Math.min(metrics.reports_generated * 3, 15);

    return Math.min(score, 100);
  } catch (error) {
    console.error('Failed to get user engagement score:', error);
    return 0;
  }
}
