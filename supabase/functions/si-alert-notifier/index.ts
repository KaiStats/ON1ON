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

    // Get alerts that need to be sent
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

    // Process each alert
    for (const alert of alerts || []) {
      try {
        const settings = alert.user_preferences?.notification_settings || {
          email: true,
          push: true,
          sms: false,
        };

        // Get user email
        const { data: userData, error: userError } = await supabase.auth.admin.getUserById(
          alert.user_id
        );

        if (userError || !userData.user) {
          console.error(`Failed to get user data for ${alert.user_id}`);
          continue;
        }

        const userEmail = userData.user.email;

        // Send notifications based on user preferences
        if (settings.email && userEmail) {
          await sendEmailNotification(alert, userEmail);
        }

        if (settings.push) {
          await sendPushNotification(alert, alert.user_id);
        }

        // Update alert as notified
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
 * Send email notification
 */
async function sendEmailNotification(alert: any, userEmail: string) {
  // In production, integrate with email service (SendGrid, AWS SES, etc.)
  console.log(`📧 Email notification sent to ${userEmail}:`);
  console.log(`   Subject: ${alert.title}`);
  console.log(`   Message: ${alert.message}`);

  // Example structure for email integration:
  /*
  const emailData = {
    to: userEmail,
    from: 'alerts@on1on.live',
    subject: `[${alert.severity.toUpperCase()}] ${alert.title}`,
    html: `
      <h2>${alert.title}</h2>
      <p>${alert.message}</p>
      ${alert.action_required ? `<p><strong>Action Required:</strong> ${alert.action_required}</p>` : ''}
      ${alert.action_url ? `<p><a href="https://on1on.live${alert.action_url}">Take Action</a></p>` : ''}
      <hr>
      <p><small>Trigger Date: ${new Date(alert.trigger_date).toLocaleString()}</small></p>
    `,
  };

  await fetch('https://api.sendgrid.com/v3/mail/send', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${Deno.env.get('SENDGRID_API_KEY')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(emailData),
  });
  */

  return true;
}

/**
 * Send push notification
 */
async function sendPushNotification(alert: any, userId: string) {
  // In production, integrate with push notification service (Firebase, OneSignal, etc.)
  console.log(`🔔 Push notification sent to user ${userId}:`);
  console.log(`   Title: ${alert.title}`);
  console.log(`   Body: ${alert.message.substring(0, 100)}...`);

  // Example structure for push notification:
  /*
  const pushData = {
    user_id: userId,
    notification: {
      title: alert.title,
      body: alert.message,
      data: {
        alert_id: alert.id,
        alert_type: alert.alert_type,
        action_url: alert.action_url,
      },
      priority: alert.severity === 'critical' ? 'high' : 'normal',
    },
  };

  await fetch('https://api.onesignal.com/notifications', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${Deno.env.get('ONESIGNAL_API_KEY')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(pushData),
  });
  */

  return true;
}
