import { supabase } from './supabase';

export interface SMSNotification {
  alert_type: string;
  message: string;
  alert_id?: string;
}

/**
 * Send SMS notification to a user
 */
export async function sendSMS(userId: string, notification: SMSNotification): Promise<{ success: boolean; error?: string }> {
  try {
    const { data: session } = await supabase.auth.getSession();

    if (!session?.session) {
      throw new Error('No active session');
    }

    const response = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/twilio-sms-service`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'send',
          message: notification.message,
          alert_type: notification.alert_type,
          alert_id: notification.alert_id,
        }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Failed to send SMS');
    }

    return { success: true };
  } catch (error: any) {
    console.error('SMS Service Error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Send revenue opportunity alert via SMS
 */
export async function sendRevenueOpportunityAlert(userId: string, opportunity: {
  title: string;
  impact: number;
  alertId: string;
}): Promise<void> {
  const message = `ON1ON Alert: ${opportunity.title}\n\nRevenue Impact: $${opportunity.impact.toLocaleString()}\n\nReply YES to accept or view dashboard:\nhttps://on1on.live/dashboard`;

  await sendSMS(userId, {
    alert_type: 'revenue',
    message,
    alert_id: opportunity.alertId,
  });
}

/**
 * Send event application reminder via SMS
 */
export async function sendEventApplicationAlert(userId: string, event: {
  name: string;
  deadline: string;
  expectedRevenue: number;
}): Promise<void> {
  const message = `ON1ON: ${event.name} application deadline ${event.deadline}!\n\nExpected Revenue: $${event.expectedRevenue.toLocaleString()}\n\nApply now to secure your spot. Reply YES for more info.`;

  await sendSMS(userId, {
    alert_type: 'event',
    message,
  });
}

/**
 * Send permit deadline reminder via SMS
 */
export async function sendPermitDeadlineAlert(userId: string, permit: {
  type: string;
  daysRemaining: number;
  fine: number;
}): Promise<void> {
  const urgency = permit.daysRemaining <= 3 ? '🚨 URGENT' : 'REMINDER';
  const message = `${urgency}: ${permit.type} permit expires in ${permit.daysRemaining} days!\n\nAvoid $${permit.fine.toLocaleString()} fine. Renew now:\nhttps://on1on.live/dashboard`;

  await sendSMS(userId, {
    alert_type: 'permit',
    message,
  });
}

/**
 * Send pricing opportunity alert via SMS
 */
export async function sendPricingOpportunityAlert(userId: string, pricing: {
  competitor: string;
  increase: number;
  potentialGain: number;
}): Promise<void> {
  const message = `ON1ON: ${pricing.competitor} raised prices by ${pricing.increase}%!\n\nYou can safely increase yours too.\nPotential gain: $${pricing.potentialGain.toLocaleString()}/month\n\nReply YES to apply`;

  await sendSMS(userId, {
    alert_type: 'pricing',
    message,
  });
}

/**
 * Send weather opportunity alert via SMS
 */
export async function sendWeatherOpportunityAlert(userId: string, weather: {
  date: string;
  conditions: string;
  expectedGain: number;
}): Promise<void> {
  const message = `ON1ON: Perfect weather ${weather.date}!\n\n${weather.conditions}\nExtend hours for +$${weather.expectedGain.toLocaleString()}\n\nReply YES to set reminder`;

  await sendSMS(userId, {
    alert_type: 'weather',
    message,
  });
}

/**
 * Send demo booking confirmation via SMS
 */
export async function sendDemoConfirmation(phoneNumber: string, bookingDetails: {
  date: string;
  time: string;
  name: string;
}): Promise<void> {
  // This would use a different endpoint since it's not user-specific
  try {
    const message = `Hi ${bookingDetails.name}! Your ON1ON demo is confirmed for ${bookingDetails.date} at ${bookingDetails.time}.\n\nWe'll show you how to find $2K-$5K/month in hidden revenue.\n\nQuestions? Text back!`;

    // For non-authenticated SMS (like demo confirmations), we'd use the service directly
    // This is a simplified version - in production you'd want a separate endpoint
    console.log('Demo confirmation SMS:', message, phoneNumber);
  } catch (error) {
    console.error('Error sending demo confirmation:', error);
  }
}

/**
 * Send onboarding progress SMS
 */
export async function sendOnboardingProgressSMS(userId: string, step: string): Promise<void> {
  const messages: Record<string, string> = {
    'photos_uploaded': 'Great start! Photos uploaded ✓\n\nNext: Connect your sales data to unlock revenue insights.\n\nVisit: https://on1on.live/dashboard',
    'revenue_connected': 'Awesome! Sales data connected ✓\n\nOur AI is analyzing your business now. Check your dashboard in 2 minutes for opportunities!',
    'goals_set': 'Perfect! Setup complete ✓\n\nYou\'re all set! We\'ll alert you when we find revenue opportunities.\n\nDashboard: https://on1on.live/dashboard',
  };

  const message = messages[step] || 'ON1ON setup progress updated. Check your dashboard!';

  await sendSMS(userId, {
    alert_type: 'onboarding',
    message,
  });
}

/**
 * Get SMS statistics for a user
 */
export async function getSMSStats(userId: string): Promise<{
  total: number;
  delivered: number;
  failed: number;
  today: number;
}> {
  try {
    const { data, error } = await supabase
      .from('sms_messages')
      .select('status, sent_at')
      .eq('user_id', userId)
      .eq('direction', 'outbound');

    if (error) throw error;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return {
      total: data?.length || 0,
      delivered: data?.filter(m => m.status === 'delivered').length || 0,
      failed: data?.filter(m => m.status === 'failed').length || 0,
      today: data?.filter(m => new Date(m.sent_at) >= today).length || 0,
    };
  } catch (error) {
    console.error('Error getting SMS stats:', error);
    return { total: 0, delivered: 0, failed: 0, today: 0 };
  }
}

/**
 * Get SMS message history
 */
export async function getSMSHistory(userId: string, limit: number = 20) {
  try {
    const { data, error } = await supabase
      .from('sms_messages')
      .select('*')
      .eq('user_id', userId)
      .order('sent_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    return { success: true, messages: data };
  } catch (error) {
    console.error('Error getting SMS history:', error);
    return { success: false, messages: [] };
  }
}
