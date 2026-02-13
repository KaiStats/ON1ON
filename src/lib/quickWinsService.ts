import { supabase } from './supabase';
import { createNotification } from './notificationService';

export interface QuickWin {
  quick_win_id: string;
  title: string;
  description: string;
  category: string;
  time_to_implement: string;
  expected_monthly_revenue: number;
  difficulty: string;
  action_items: string[];
  icon: string;
  status: 'pending' | 'in_progress' | 'completed' | 'abandoned';
  started_at?: string;
  completed_at?: string;
  actual_monthly_revenue?: number;
}

export async function getUserQuickWins(userId: string): Promise<QuickWin[]> {
  try {
    const { data, error } = await supabase.rpc('get_user_quick_wins', {
      p_user_id: userId
    });

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('Error loading quick wins:', error);
    return [];
  }
}

export async function markQuickWinComplete(
  userId: string,
  quickWinId: string,
  quickWinTitle: string,
  expectedRevenue: number
): Promise<void> {
  try {
    const now = new Date().toISOString();

    const { error } = await supabase
      .from('user_quick_wins')
      .upsert({
        user_id: userId,
        quick_win_id: quickWinId,
        status: 'completed',
        started_at: now,
        completed_at: now,
        updated_at: now
      }, { onConflict: 'user_id,quick_win_id' });

    if (error) throw error;

    await createNotification({
      userId,
      notificationType: 'email',
      triggerType: 'opportunity',
      priority: 3,
      subject: `Quick Win Completed: ${quickWinTitle}`,
      message: `Congratulations! You've completed "${quickWinTitle}" and unlocked $${expectedRevenue}/month in additional revenue. Keep implementing quick wins to maximize your income!`
    });
  } catch (error) {
    console.error('Error marking quick win complete:', error);
    throw error;
  }
}

export async function markQuickWinInProgress(
  userId: string,
  quickWinId: string
): Promise<void> {
  try {
    const now = new Date().toISOString();

    const { error } = await supabase
      .from('user_quick_wins')
      .upsert({
        user_id: userId,
        quick_win_id: quickWinId,
        status: 'in_progress',
        started_at: now,
        updated_at: now
      }, { onConflict: 'user_id,quick_win_id' });

    if (error) throw error;
  } catch (error) {
    console.error('Error marking quick win in progress:', error);
    throw error;
  }
}

export async function calculateQuickWinsImpact(userId: string): Promise<{
  totalPotential: number;
  totalCompleted: number;
  totalInProgress: number;
  completionRate: number;
}> {
  try {
    const { data, error } = await supabase.rpc('calculate_quick_wins_impact', {
      p_user_id: userId
    });

    if (error) throw error;

    if (data && data.length > 0) {
      return {
        totalPotential: data[0].total_potential || 0,
        totalCompleted: data[0].total_completed || 0,
        totalInProgress: data[0].total_in_progress || 0,
        completionRate: data[0].completion_rate || 0
      };
    }

    return {
      totalPotential: 0,
      totalCompleted: 0,
      totalInProgress: 0,
      completionRate: 0
    };
  } catch (error) {
    console.error('Error calculating quick wins impact:', error);
    return {
      totalPotential: 0,
      totalCompleted: 0,
      totalInProgress: 0,
      completionRate: 0
    };
  }
}

export async function sendQuickWinsReminder(
  userId: string,
  pendingCount: number,
  totalRevenue: number
): Promise<void> {
  try {
    await createNotification({
      userId,
      notificationType: 'both',
      triggerType: 'opportunity',
      priority: 4,
      subject: 'Quick Wins Waiting: $1,700/month',
      message: `You have ${pendingCount} quick wins ready to implement (less than 1 hour each). Capture $${totalRevenue.toLocaleString()}/month in additional revenue this week!`
    });
  } catch (error) {
    console.error('Error sending quick wins reminder:', error);
  }
}

export async function celebrateAllQuickWinsComplete(
  userId: string,
  totalRevenue: number
): Promise<void> {
  try {
    await createNotification({
      userId,
      notificationType: 'both',
      triggerType: 'opportunity',
      priority: 5,
      subject: 'ALL Quick Wins Complete! 🎉',
      message: `Amazing! You've completed all quick wins and unlocked $${totalRevenue.toLocaleString()}/month in new revenue. You're capturing opportunities that others miss. Keep up the momentum!`
    });
  } catch (error) {
    console.error('Error sending celebration notification:', error);
  }
}

export const quickWinCategories = {
  pricing: {
    name: 'Pricing',
    color: 'from-[#00FF88] to-[#FFD60A]',
    icon: 'dollar-sign'
  },
  upsell: {
    name: 'Upselling',
    color: 'from-[#00D9FF] to-[#00FF88]',
    icon: 'message-square'
  },
  event: {
    name: 'Events',
    color: 'from-[#FFD60A] to-[#FFA500]',
    icon: 'calendar'
  },
  marketing: {
    name: 'Marketing',
    color: 'from-[#FF006E] to-[#FFD60A]',
    icon: 'megaphone'
  },
  operations: {
    name: 'Operations',
    color: 'from-[#00D9FF] to-[#FF006E]',
    icon: 'settings'
  }
};
