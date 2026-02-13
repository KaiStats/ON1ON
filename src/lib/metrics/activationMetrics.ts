import { supabase } from '../supabase';

export interface ActivationMetrics {
  onboardingCompletionRate: number;
  avgTimeToFirstAction: number;
  returnedWithin24hRate: number;
  invitedOthersRate: number;
}

export async function getActivationMetrics(
  startDate?: Date,
  endDate?: Date
): Promise<ActivationMetrics> {
  try {
    let query = supabase.from('user_metrics').select('*');

    if (startDate) {
      query = query.gte('created_at', startDate.toISOString());
    }
    if (endDate) {
      query = query.lte('created_at', endDate.toISOString());
    }

    const { data, error } = await query;

    if (error) throw error;

    if (!data || data.length === 0) {
      return {
        onboardingCompletionRate: 0,
        avgTimeToFirstAction: 0,
        returnedWithin24hRate: 0,
        invitedOthersRate: 0
      };
    }

    const totalUsers = data.length;
    const completedOnboarding = data.filter(m => m.onboarding_completed).length;
    const returnedWithin24h = data.filter(m => m.returned_within_24h).length;
    const invitedOthers = data.filter(m => m.invited_others_first_week).length;

    const timesToFirstAction = data
      .filter(m => m.time_to_first_action_seconds !== null)
      .map(m => m.time_to_first_action_seconds);

    const avgTimeToFirstAction = timesToFirstAction.length > 0
      ? timesToFirstAction.reduce((sum, time) => sum + time, 0) / timesToFirstAction.length
      : 0;

    return {
      onboardingCompletionRate: (completedOnboarding / totalUsers) * 100,
      avgTimeToFirstAction,
      returnedWithin24hRate: (returnedWithin24h / totalUsers) * 100,
      invitedOthersRate: (invitedOthers / totalUsers) * 100
    };
  } catch (error) {
    console.error('Failed to get activation metrics:', error);
    throw error;
  }
}

export async function getUserActivationStatus(userId: string): Promise<{
  onboardingCompleted: boolean;
  timeToFirstAction: number | null;
  returnedWithin24h: boolean;
  invitedOthersFirstWeek: boolean;
}> {
  try {
    const { data, error } = await supabase
      .from('user_metrics')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) throw error;

    return {
      onboardingCompleted: data?.onboarding_completed || false,
      timeToFirstAction: data?.time_to_first_action_seconds || null,
      returnedWithin24h: data?.returned_within_24h || false,
      invitedOthersFirstWeek: data?.invited_others_first_week || false
    };
  } catch (error) {
    console.error('Failed to get user activation status:', error);
    throw error;
  }
}

export async function checkAndUpdateReturnWithin24h(userId: string): Promise<void> {
  try {
    const { data: metrics } = await supabase
      .from('user_metrics')
      .select('created_at, last_active_at')
      .eq('user_id', userId)
      .single();

    if (!metrics) return;

    const signupTime = new Date(metrics.created_at).getTime();
    const lastActiveTime = new Date(metrics.last_active_at).getTime();
    const twentyFourHours = 24 * 60 * 60 * 1000;

    if (lastActiveTime - signupTime <= twentyFourHours) {
      await supabase
        .from('user_metrics')
        .update({ returned_within_24h: true })
        .eq('user_id', userId);
    }
  } catch (error) {
    console.error('Failed to check return within 24h:', error);
  }
}
