/**
 * Alert Notification Service
 *
 * Manages risk alert creation, delivery, and tracking
 * Supports SMS, email, push, and in-app notifications
 */

import { supabase } from '../supabase';

export interface RiskAlert {
  id: string;
  user_id: string;
  assessment_id: string;
  alert_type: 'IMMEDIATE' | 'URGENT' | 'WARNING' | 'INFO';
  priority: number; // 1-10
  title: string;
  message: string;
  recommended_actions: string[];
  is_read: boolean;
  is_acted_on: boolean;
  acted_on_at: string | null;
  expires_at: string | null;
  created_at: string;
}

/**
 * Create a new risk alert
 */
export async function createRiskAlert(
  userId: string,
  assessmentId: string,
  alertData: {
    type: 'IMMEDIATE' | 'URGENT' | 'WARNING' | 'INFO';
    priority: number;
    title: string;
    message: string;
    recommendedActions: string[];
    expiresInDays?: number;
  }
): Promise<RiskAlert> {
  const expiresAt = alertData.expiresInDays
    ? new Date(Date.now() + alertData.expiresInDays * 24 * 60 * 60 * 1000).toISOString()
    : null;

  const { data, error } = await supabase
    .from('risk_alerts')
    .insert({
      user_id: userId,
      assessment_id: assessmentId,
      alert_type: alertData.type,
      priority: alertData.priority,
      title: alertData.title,
      message: alertData.message,
      recommended_actions: alertData.recommendedActions,
      expires_at: expiresAt,
      is_read: false,
      is_acted_on: false
    })
    .select()
    .single();

  if (error) throw error;

  // Send notification through appropriate channels
  await sendAlertNotification(userId, data);

  return data;
}

/**
 * Get unread alerts for a user
 */
export async function getUnreadAlerts(userId: string): Promise<RiskAlert[]> {
  const { data, error } = await supabase
    .from('risk_alerts')
    .select('*')
    .eq('user_id', userId)
    .eq('is_read', false)
    .order('priority', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

/**
 * Mark alert as read
 */
export async function markAlertRead(alertId: string): Promise<void> {
  const { error } = await supabase
    .from('risk_alerts')
    .update({ is_read: true })
    .eq('id', alertId);

  if (error) throw error;
}

/**
 * Mark alert as acted upon
 */
export async function markAlertActedOn(alertId: string): Promise<void> {
  const { error } = await supabase
    .from('risk_alerts')
    .update({
      is_acted_on: true,
      acted_on_at: new Date().toISOString()
    })
    .eq('id', alertId);

  if (error) throw error;
}

/**
 * Send alert notification through appropriate channels
 */
async function sendAlertNotification(userId: string, alert: RiskAlert): Promise<void> {
  // Get user notification preferences
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('email, phone_number, notification_preferences')
    .eq('id', userId)
    .single();

  if (!profile) return;

  const preferences = profile.notification_preferences || {};

  // Always send in-app notification (already in database)

  // Send SMS for IMMEDIATE and URGENT alerts
  if (
    (alert.alert_type === 'IMMEDIATE' || alert.alert_type === 'URGENT') &&
    preferences.sms_enabled !== false &&
    profile.phone_number
  ) {
    await sendSMSAlert(profile.phone_number, alert);
  }

  // Send email for all alerts
  if (preferences.email_enabled !== false && profile.email) {
    await sendEmailAlert(profile.email, alert);
  }

  // Send push notification if enabled
  if (preferences.push_enabled) {
    await sendPushNotification(userId, alert);
  }
}

/**
 * Send SMS alert via Twilio
 */
async function sendSMSAlert(phoneNumber: string, alert: RiskAlert): Promise<void> {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/twilio-sms-service`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          to: phoneNumber,
          message: `⚠️ ${alert.title}\n\n${alert.message}\n\nLog in to ON1ON for details.`
        }),
      }
    );

    if (!response.ok) {
      console.error('Failed to send SMS alert:', await response.text());
    }
  } catch (error) {
    console.error('SMS alert error:', error);
  }
}

/**
 * Send email alert
 */
async function sendEmailAlert(email: string, alert: RiskAlert): Promise<void> {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-alert-notification`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          to: email,
          alert: {
            type: alert.alert_type,
            title: alert.title,
            message: alert.message,
            actions: alert.recommended_actions
          }
        }),
      }
    );

    if (!response.ok) {
      console.error('Failed to send email alert:', await response.text());
    }
  } catch (error) {
    console.error('Email alert error:', error);
  }
}

/**
 * Send push notification
 */
async function sendPushNotification(userId: string, alert: RiskAlert): Promise<void> {
  // Placeholder for push notification service
  // Would integrate with Firebase Cloud Messaging or similar
  console.log('Push notification sent:', { userId, alert });
}

/**
 * Get alert statistics for a user
 */
export async function getAlertStatistics(userId: string, days: number = 30): Promise<{
  total: number;
  byType: Record<string, number>;
  unreadCount: number;
  actedOnCount: number;
}> {
  const sinceDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

  const { data, error } = await supabase
    .from('risk_alerts')
    .select('alert_type, is_read, is_acted_on')
    .eq('user_id', userId)
    .gte('created_at', sinceDate);

  if (error) throw error;

  const byType: Record<string, number> = {};
  let unreadCount = 0;
  let actedOnCount = 0;

  data.forEach(alert => {
    byType[alert.alert_type] = (byType[alert.alert_type] || 0) + 1;
    if (!alert.is_read) unreadCount++;
    if (alert.is_acted_on) actedOnCount++;
  });

  return {
    total: data.length,
    byType,
    unreadCount,
    actedOnCount
  };
}

/**
 * Generate daily risk summary
 */
export async function generateDailySummary(userId: string): Promise<string> {
  const { data: latestAssessment } = await supabase
    .from('risk_assessments')
    .select('*')
    .eq('user_id', userId)
    .order('assessment_date', { ascending: false })
    .limit(1)
    .single();

  if (!latestAssessment) {
    return 'No risk assessment available yet.';
  }

  const signalCount = (latestAssessment.all_signals as any[]).length;

  let summary = `📊 Daily Risk Summary\n\n`;
  summary += `Health Status: ${latestAssessment.health_grade}\n`;
  summary += `Risk Score: ${latestAssessment.risk_score}/100\n`;
  summary += `Default Risk: ${(latestAssessment.default_probability * 100).toFixed(0)}%\n\n`;

  if (signalCount > 0) {
    summary += `⚠️ ${signalCount} risk indicator${signalCount > 1 ? 's' : ''} detected\n`;
    if (latestAssessment.estimated_days_to_default) {
      summary += `⏱️ Early warning: ${latestAssessment.estimated_days_to_default} days\n`;
    }
  } else {
    summary += `✅ No risk indicators detected\n`;
  }

  return summary;
}

/**
 * Schedule alert for future delivery
 */
export async function scheduleAlert(
  userId: string,
  assessmentId: string,
  deliveryDate: Date,
  alertData: {
    type: 'IMMEDIATE' | 'URGENT' | 'WARNING' | 'INFO';
    priority: number;
    title: string;
    message: string;
    recommendedActions: string[];
  }
): Promise<void> {
  // Store in database with future delivery time
  // A cron job or scheduled function would process these
  await supabase
    .from('scheduled_alerts')
    .insert({
      user_id: userId,
      assessment_id: assessmentId,
      delivery_at: deliveryDate.toISOString(),
      alert_data: alertData
    });
}
