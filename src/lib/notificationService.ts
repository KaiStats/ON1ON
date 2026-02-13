import { supabase } from './supabase';

export type NotificationType = 'sms' | 'email' | 'both';
export type TriggerType = 'event' | 'pricing' | 'weather' | 'permit' | 'deadline' | 'opportunity';

interface CreateNotificationParams {
  userId: string;
  alertId?: string;
  notificationType: NotificationType;
  triggerType: TriggerType;
  priority: 1 | 2 | 3 | 4 | 5;
  subject: string;
  message: string;
}

export async function createNotification(params: CreateNotificationParams) {
  try {
    const { error } = await supabase
      .from('notification_queue')
      .insert({
        user_id: params.userId,
        alert_id: params.alertId || null,
        notification_type: params.notificationType,
        trigger_type: params.triggerType,
        priority: params.priority,
        subject: params.subject,
        message: params.message,
        status: 'pending'
      });

    if (error) throw error;

    await processNotificationQueue();

    return { success: true };
  } catch (error) {
    console.error('Error creating notification:', error);
    return { success: false, error };
  }
}

export async function processNotificationQueue() {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/process-notification-queue`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error('Failed to process notification queue');
    }

    return await response.json();
  } catch (error) {
    console.error('Error processing notification queue:', error);
    throw error;
  }
}

export async function createEventNotification(userId: string, eventName: string, deadline: string, expectedRevenue: number) {
  return createNotification({
    userId,
    notificationType: 'both',
    triggerType: 'event',
    priority: 5,
    subject: `New Event Application Open: ${eventName}`,
    message: `The ${eventName} application is now open! Apply by ${deadline}. Expected revenue: $${expectedRevenue.toLocaleString()}/day. Don't miss this opportunity!`
  });
}

export async function createPricingNotification(userId: string, competitorName: string, priceChange: number) {
  return createNotification({
    userId,
    notificationType: 'both',
    triggerType: 'pricing',
    priority: 4,
    subject: `Competitor Price Increase Detected`,
    message: `${competitorName} just raised their prices by ${priceChange}%. This is your opportunity to increase your prices and boost revenue without losing customers.`
  });
}

export async function createWeatherNotification(userId: string, date: string, expectedRevenue: number) {
  return createNotification({
    userId,
    notificationType: 'email',
    triggerType: 'weather',
    priority: 3,
    subject: `Perfect Weather Tomorrow - Extend Your Hours`,
    message: `${date} will have perfect weather conditions (75°F, sunny, low wind). Consider extending hours to capture an extra $${expectedRevenue.toLocaleString()} in revenue.`
  });
}

export async function createPermitNotification(userId: string, permitType: string, daysUntilDeadline: number, fine: number) {
  return createNotification({
    userId,
    notificationType: 'both',
    triggerType: 'permit',
    priority: 5,
    subject: `Permit Deadline Approaching - ${daysUntilDeadline} Days Left`,
    message: `Your ${permitType} permit renewal is due in ${daysUntilDeadline} days. Failing to renew will result in a $${fine.toLocaleString()} fine and potential closure. Renew now to avoid penalties.`
  });
}

export async function getNotificationHistory(userId: string, limit: number = 20) {
  try {
    const { data, error } = await supabase
      .from('notification_history')
      .select('*')
      .eq('user_id', userId)
      .order('sent_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    return { success: true, data };
  } catch (error) {
    console.error('Error fetching notification history:', error);
    return { success: false, error };
  }
}

export async function markNotificationAsOpened(notificationId: string) {
  try {
    const { error } = await supabase
      .from('notification_history')
      .update({ opened_at: new Date().toISOString() })
      .eq('id', notificationId)
      .is('opened_at', null);

    if (error) throw error;

    return { success: true };
  } catch (error) {
    console.error('Error marking notification as opened:', error);
    return { success: false, error };
  }
}

export const notificationExamples = {
  event: {
    subject: '🎪 Life is Beautiful Application Now Open!',
    message: 'Apply by Feb 15th. Expected revenue: $3,500/day over 3 days. Last year vendors made $10K+',
    priority: 5
  },
  pricing: {
    subject: '💰 Competitor Raised Taco Price to $4.50',
    message: 'Desert Tacos increased prices 12%. You can safely raise yours to $4.25 without losing customers. +$770/month.',
    priority: 4
  },
  weather: {
    subject: '☀️ Perfect Weather Tomorrow - Extend Hours',
    message: 'Saturday will be 75°F, sunny, light breeze. Extend to 11 PM and capture +$380 in evening sales.',
    priority: 3
  },
  permit: {
    subject: '🚨 Health Permit Expires in 5 Days',
    message: 'Your health permit expires on Jan 30th. Renew now to avoid $500 fine and potential closure.',
    priority: 5
  }
};
