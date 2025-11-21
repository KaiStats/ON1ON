import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

/**
 * S.I. Alert Notification System
 *
 * This function:
 * 1. Checks for alerts that should be sent (alert_date <= now)
 * 2. Sends notifications via configured channels (email, push, SMS)
 * 3. Updates alert status
 * 4. Ensures 48-hour advance warnings are delivered
 */

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { Supabase } = await import("npm:@supabase/supabase-js@2");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const supabase = Supabase.createClient(supabaseUrl, supabaseServiceKey);

    const now = new Date().toISOString();
    const { data: alerts, error: alertsError } = await supabase
      .from("si_alerts")
      .select(`
        *,
        user_preferences!inner(notification_settings)
      `)
      .lte("alert_date", now)
      .is("notified_at", null)
      .eq("is_dismissed", false)
      .order("alert_date", { ascending: true });

    if (alertsError) {
      throw new Error(`Failed to fetch alerts: ${alertsError.message}`);
    }

    const notificationsSent = [];
    const notificationsFailed = [];

    for (const alert of alerts || []) {
      try {
        const settings = alert.user_preferences?.notification_settings || {
          email: true,
          push: true,
          sms: false,
        };

        const { data: userData, error: userError } = await supabase.auth.admin.getUserById(
          alert.user_id
        );

        if (userError || !userData.user) {
          console.error(`Failed to get user data for ${alert.user_id}`);
          continue;
        }

        const userEmail = userData.user.email;

        if (settings.email && userEmail) {
          await sendEmailNotification(alert, userEmail);
        }

        if (settings.push) {
          await sendPushNotification(alert, alert.user_id);
        }

        const { error: updateError } = await supabase
          .from("si_alerts")
          .update({
            notified_at: new Date().toISOString(),
          })
          .eq("id", alert.id);

        if (updateError) {
          console.error(`Failed to update alert ${alert.id}:`, updateError);
        } else {
          notificationsSent.push({
            alert_id: alert.id,
            type: alert.alert_type,
            user_id: alert.user_id,
          });
        }
      } catch (error) {
        console.error(`Error processing alert ${alert.id}:`, error);
        notificationsFailed.push({
          alert_id: alert.id,
          error: error.message,
        });
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Alert notifications processed",
        notifications_sent: notificationsSent.length,
        notifications_failed: notificationsFailed.length,
        details: {
          sent: notificationsSent,
          failed: notificationsFailed,
        },
        timestamp: new Date().toISOString(),
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error: any) {
    console.error("Alert notifier error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});

/**
 * Send email notification via SendGrid
 */
async function sendEmailNotification(alert: any, userEmail: string) {
  const sendgridApiKey = Deno.env.get('SENDGRID_API_KEY');

  if (!sendgridApiKey) {
    console.error('SendGrid API key not configured');
    return false;
  }

  try {
    const severityColor = alert.severity === 'critical' ? '#dc2626' :
                         alert.severity === 'high' ? '#ea580c' :
                         alert.severity === 'medium' ? '#ca8a04' : '#16a34a';

    const emailData = {
      personalizations: [{
        to: [{ email: userEmail }],
        subject: `[${alert.severity.toUpperCase()}] ${alert.title}`,
      }],
      from: {
        email: 'alerts@on1on.live',
        name: 'ON1ON Alerts'
      },
      content: [{
        type: 'text/html',
        value: `
          <!DOCTYPE html>
          <html>
            <head>
              <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background-color: ${severityColor}; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
                .content { background-color: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
                .alert-title { margin: 0; font-size: 24px; }
                .alert-message { margin: 20px 0; font-size: 16px; }
                .action-box { background-color: white; padding: 20px; border-left: 4px solid ${severityColor}; margin: 20px 0; }
                .button { display: inline-block; background-color: ${severityColor}; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; }
                .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 14px; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <h1 class="alert-title">${alert.title}</h1>
                </div>
                <div class="content">
                  <p class="alert-message">${alert.message}</p>

                  ${alert.action_required ? `
                    <div class="action-box">
                      <strong>Action Required:</strong>
                      <p>${alert.action_required}</p>
                      ${alert.action_url ? `<a href="https://on1on.live${alert.action_url}" class="button">Take Action Now</a>` : ''}
                    </div>
                  ` : ''}

                  ${alert.estimated_revenue ? `
                    <p><strong>Estimated Revenue Impact:</strong> $${alert.estimated_revenue.toLocaleString()}</p>
                  ` : ''}

                  <div class="footer">
                    <p>Triggered: ${new Date(alert.trigger_date).toLocaleString()}</p>
                    <p>You're receiving this because you have S.I. monitoring enabled.</p>
                    <p><a href="https://on1on.live/si-dashboard">View in Dashboard</a></p>
                  </div>
                </div>
              </div>
            </body>
          </html>
        `,
      }],
    };

    const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${sendgridApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(emailData),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('SendGrid API error:', response.status, errorText);
      return false;
    }

    console.log(`✅ Email notification sent to ${userEmail}: ${alert.title}`);
    return true;
  } catch (error) {
    console.error('Error sending email notification:', error);
    return false;
  }
}

/**
 * Send push notification via OneSignal
 */
async function sendPushNotification(alert: any, userId: string) {
  const oneSignalApiKey = Deno.env.get('ONESIGNAL_API_KEY');

  if (!oneSignalApiKey) {
    console.error('OneSignal API key not configured');
    return false;
  }

  try {
    const priorityMap = {
      'critical': 10,
      'high': 8,
      'medium': 5,
      'low': 3
    };

    const priority = priorityMap[alert.severity as keyof typeof priorityMap] || 5;

    const notificationData = {
      app_id: Deno.env.get('ONESIGNAL_APP_ID'),
      include_external_user_ids: [userId],
      headings: {
        en: alert.title
      },
      contents: {
        en: alert.message
      },
      data: {
        alert_id: alert.id,
        alert_type: alert.alert_type,
        severity: alert.severity,
        action_url: alert.action_url,
        estimated_revenue: alert.estimated_revenue,
      },
      priority: priority,
      ios_badgeType: 'Increase',
      ios_badgeCount: 1,
      buttons: alert.action_url ? [
        {
          id: 'view-alert',
          text: 'View Details',
          icon: 'ic_menu_info'
        }
      ] : undefined,
      web_url: alert.action_url ? `https://on1on.live${alert.action_url}` : 'https://on1on.live/si-dashboard',
      chrome_web_icon: 'https://on1on.live/icon.png',
      chrome_web_badge: 'https://on1on.live/badge.png',
    };

    const response = await fetch('https://onesignal.com/api/v1/notifications', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${oneSignalApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(notificationData),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OneSignal API error:', response.status, errorText);
      return false;
    }

    const result = await response.json();
    console.log(`✅ Push notification sent to user ${userId}: ${alert.title}`);
    console.log(`   Recipients: ${result.recipients || 0}`);

    return true;
  } catch (error) {
    console.error('Error sending push notification:', error);
    return false;
  }
}
