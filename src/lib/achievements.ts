import { supabase } from './supabase';

export interface Achievement {
  type: string;
  name: string;
  description: string;
  icon: string;
}

export const ACHIEVEMENTS: Record<string, Achievement> = {
  first_scan: {
    type: 'first_scan',
    name: 'First Steps',
    description: 'Completed your first revenue scan',
    icon: 'star'
  },
  five_scans: {
    type: 'five_scans',
    name: 'Getting Serious',
    description: 'Completed 5 revenue scans',
    icon: 'trending'
  },
  ten_scans: {
    type: 'ten_scans',
    name: 'Data Driven',
    description: 'Completed 10 revenue scans',
    icon: 'trophy'
  },
  first_booking: {
    type: 'first_booking',
    name: 'Taking Action',
    description: 'Booked your first demo',
    icon: 'calendar'
  },
  subscription_start: {
    type: 'subscription_start',
    name: 'All In',
    description: 'Started your subscription',
    icon: 'zap'
  },
  first_referral: {
    type: 'first_referral',
    name: 'Spreading the Word',
    description: 'Made your first referral',
    icon: 'users'
  },
  five_referrals: {
    type: 'five_referrals',
    name: 'Ambassador',
    description: 'Made 5 successful referrals',
    icon: 'award'
  },
  week_streak: {
    type: 'week_streak',
    name: 'Consistency',
    description: 'Used the platform for 7 days in a row',
    icon: 'flame'
  },
  month_member: {
    type: 'month_member',
    name: '30 Days Strong',
    description: 'Been a member for 30 days',
    icon: 'heart'
  },
  revenue_gain: {
    type: 'revenue_gain',
    name: 'First Win',
    description: 'Achieved measurable revenue gain',
    icon: 'trending-up'
  },
  perfect_score: {
    type: 'perfect_score',
    name: 'Optimized',
    description: 'Achieved 90+ efficiency score',
    icon: 'star'
  },
  early_adopter: {
    type: 'early_adopter',
    name: 'Early Adopter',
    description: 'Joined during beta period',
    icon: 'rocket'
  }
};

export class AchievementService {
  static async checkAndAwardAchievement(type: string): Promise<Achievement | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const achievement = ACHIEVEMENTS[type];
      if (!achievement) return null;

      const { data: existing } = await supabase
        .from('user_achievements')
        .select('id, celebrated')
        .eq('user_id', user.id)
        .eq('achievement_type', type)
        .maybeSingle();

      if (existing) {
        return null;
      }

      await supabase.from('user_achievements').insert({
        user_id: user.id,
        achievement_type: achievement.type,
        achievement_name: achievement.name,
        achievement_description: achievement.description,
        icon: achievement.icon,
        celebrated: false
      });

      return achievement;
    } catch (error) {
      console.error('Error awarding achievement:', error);
      return null;
    }
  }

  static async getUncelebratedAchievements(): Promise<Achievement[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from('user_achievements')
        .select('achievement_type, achievement_name, achievement_description, icon')
        .eq('user_id', user.id)
        .eq('celebrated', false)
        .order('earned_at', { ascending: true });

      if (error) throw error;

      return data.map((a) => ({
        type: a.achievement_type,
        name: a.achievement_name,
        description: a.achievement_description,
        icon: a.icon
      }));
    } catch (error) {
      console.error('Error getting uncelebrated achievements:', error);
      return [];
    }
  }

  static async markAsCelebrated(type: string): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await supabase
        .from('user_achievements')
        .update({ celebrated: true })
        .eq('user_id', user.id)
        .eq('achievement_type', type);
    } catch (error) {
      console.error('Error marking achievement as celebrated:', error);
    }
  }

  static async getAllAchievements(): Promise<
    Array<Achievement & { earned: boolean; earnedAt?: string }>
  > {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return Object.values(ACHIEVEMENTS).map((a) => ({ ...a, earned: false }));
      }

      const { data: earned } = await supabase
        .from('user_achievements')
        .select('achievement_type, earned_at')
        .eq('user_id', user.id);

      const earnedMap = new Map(
        (earned || []).map((e) => [e.achievement_type, e.earned_at])
      );

      return Object.values(ACHIEVEMENTS).map((achievement) => ({
        ...achievement,
        earned: earnedMap.has(achievement.type),
        earnedAt: earnedMap.get(achievement.type)
      }));
    } catch (error) {
      console.error('Error getting all achievements:', error);
      return Object.values(ACHIEVEMENTS).map((a) => ({ ...a, earned: false }));
    }
  }

  static async checkScanMilestones(scanCount: number): Promise<void> {
    if (scanCount === 1) {
      await this.checkAndAwardAchievement('first_scan');
    } else if (scanCount === 5) {
      await this.checkAndAwardAchievement('five_scans');
    } else if (scanCount === 10) {
      await this.checkAndAwardAchievement('ten_scans');
    }
  }

  static async checkReferralMilestones(referralCount: number): Promise<void> {
    if (referralCount === 1) {
      await this.checkAndAwardAchievement('first_referral');
    } else if (referralCount === 5) {
      await this.checkAndAwardAchievement('five_referrals');
    }
  }

  static async checkEfficiencyScore(score: number): Promise<void> {
    if (score >= 90) {
      await this.checkAndAwardAchievement('perfect_score');
    }
  }

  static async checkMembershipDuration(daysActive: number): Promise<void> {
    if (daysActive >= 7) {
      await this.checkAndAwardAchievement('week_streak');
    }
    if (daysActive >= 30) {
      await this.checkAndAwardAchievement('month_member');
    }
  }

  static async checkRevenueGain(hasGain: boolean): Promise<void> {
    if (hasGain) {
      await this.checkAndAwardAchievement('revenue_gain');
    }
  }
}