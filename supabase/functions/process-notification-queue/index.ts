import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { getCorsHeaders } from '../_shared/cors.ts';

Deno.serve(async (req: Request) => {
  const origin = req.headers.get('origin');
  const corsHeaders = getCorsHeaders(origin);

  try {
    if (req.method === "OPTIONS") {
      return new Response(null, {
        status: 200,
        headers: corsHeaders,
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { data: pendingNotifications, error: fetchError } = await supabase
      .from("notification_queue")
      .select("*")
      .eq("status", "pending")
      .order("priority", { ascending: false })
      .order("created_at", { ascending: true })
      .limit(50);

    if (fetchError) throw fetchError;

    if (!pendingNotifications || pendingNotifications.length === 0) {
      return new Response(
        JSON.stringify({ message: "No pending notifications", processed: 0 }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    const results = [];

    for (const notification of pendingNotifications) {
      try {
        const { data: prefs } = await supabase
          .from("notification_preferences")
          .select("*")
          .eq("user_id", notification.user_id)
          .maybeSingle();

        if (!prefs) {
          await supabase
            .from("notification_queue")
            .update({ status: "skipped", error_message: "No preferences found" })
            .eq("id", notification.id);
          results.push({ id: notification.id, status: "skipped" });
          continue;
        }

        const shouldSend = await checkIfShouldSend(
          prefs,
          notification.trigger_type,
          notification.priority
        );

        if (!shouldSend) {
          await supabase
            .from("notification_queue")
            .update({ status: "skipped", error_message: "User preferences blocked" })
            .eq("id", notification.id);
          results.push({ id: notification.id, status: "skipped" });
          continue;
        }

        const sendResults = [];

        if (
          (notification.notification_type === "email" ||
            notification.notification_type === "both") &&
          prefs.email_enabled &&
          prefs.email
        ) {
          try {
            await sendEmail(notification, prefs.email);
            sendResults.push({ channel: "email", status: "sent" });

            await supabase.from("notification_history").insert({
              user_id: notification.user_id,
              notification_type: "email",
              trigger_type: notification.trigger_type,
              subject: notification.subject,
              message: notification.message,
              sent_at: new Date().toISOString(),
            });
          } catch (error) {
            sendResults.push({ channel: "email", status: "failed", error: error.message });
          }
        }

        if (
          (notification.notification_type === "sms" ||
            notification.notification_type === "both") &&
          prefs.sms_enabled &&
          prefs.phone_number
        ) {
          try {
            await sendSMS(notification, prefs.phone_number);
            sendResults.push({ channel: "sms", status: "sent" });

            await supabase.from("notification_history").insert({
              user_id: notification.user_id,
              notification_type: "sms",
              trigger_type: notification.trigger_type,
              subject: notification.subject,
              message: notification.message,
              sent_at: new Date().toISOString(),
            });
          } catch (error) {
            sendResults.push({ channel: "sms", status: "failed", error: error.message });
          }
        }

        const allFailed = sendResults.every((r) => r.status === "failed");
        const anySent = sendResults.some((r) => r.status === "sent");

        await supabase
          .from("notification_queue")
          .update({
            status: allFailed ? "failed" : "sent",
            sent_at: anySent ? new Date().toISOString() : null,
            error_message: allFailed
              ? sendResults.map((r) => r.error).join(", ")
              : null,
          })
          .eq("id", notification.id);

        results.push({ id: notification.id, status: allFailed ? "failed" : "sent", channels: sendResults });
      } catch (error) {
        await supabase
          .from("notification_queue")
          .update({
            status: "failed",
            error_message: error.message,
          })
          .eq("id", notification.id);

        results.push({ id: notification.id, status: "failed", error: error.message });
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        processed: results.length,
        results,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    console.error("Notification Queue Error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});

function checkIfShouldSend(
  prefs: any,
  triggerType: string,
  priority: number
): boolean {
  if (!prefs.sms_enabled && !prefs.email_enabled) {
    return false;
  }

  if (prefs.notify_high_priority && priority < 4) {
    return false;
  }

  if (triggerType === "event" && !prefs.notify_events) return false;
  if (triggerType === "pricing" && !prefs.notify_pricing) return false;
  if (triggerType === "weather" && !prefs.notify_weather) return false;
  if (triggerType === "permit" && !prefs.notify_permits) return false;

  if (prefs.quiet_hours_start && prefs.quiet_hours_end) {
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTime = currentHour * 60 + currentMinute;

    const [startHour, startMinute] = prefs.quiet_hours_start.split(":").map(Number);
    const [endHour, endMinute] = prefs.quiet_hours_end.split(":").map(Number);
    const startTime = startHour * 60 + startMinute;
    const endTime = endHour * 60 + endMinute;

    if (startTime < endTime) {
      if (currentTime >= startTime && currentTime <= endTime) {
        return false;
      }
    } else {
      if (currentTime >= startTime || currentTime <= endTime) {
        return false;
      }
    }
  }

  return true;
}

async function sendEmail(notification: any, email: string) {
  const resendApiKey = Deno.env.get("RESEND_API_KEY");

  if (!resendApiKey) {
    console.log("RESEND_API_KEY not configured, skipping email");
    throw new Error("Email service not configured");
  }

  const urgencyEmoji = notification.priority >= 4 ? "🚨" : notification.priority >= 3 ? "⚡" : "💡";
  const urgencyColor = notification.priority >= 4 ? "#FF006E" : notification.priority >= 3 ? "#FFD60A" : "#00D9FF";

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${resendApiKey}`,
    },
    body: JSON.stringify({
      from: "ON1ON Alerts <alerts@on1on.live>",
      to: email,
      subject: `${urgencyEmoji} ${notification.subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 100%); padding: 30px; border-radius: 10px;">
            <div style="background-color: ${urgencyColor}; padding: 4px 12px; border-radius: 20px; display: inline-block; margin-bottom: 20px;">
              <span style="color: #000; font-weight: bold; text-transform: uppercase; font-size: 12px;">
                ${notification.trigger_type.toUpperCase()} ALERT
              </span>
            </div>

            <h1 style="color: #fff; margin: 0 0 20px 0;">${notification.subject}</h1>

            <p style="color: #ccc; line-height: 1.6; font-size: 16px;">${notification.message}</p>

            <div style="margin-top: 30px; text-align: center;">
              <a href="https://on1on.live/dashboard" style="display: inline-block; background: linear-gradient(135deg, #00FF88 0%, #00D9FF 100%); color: #000; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold;">
                View in Dashboard
              </a>
            </div>
          </div>

          <p style="text-align: center; color: #666; font-size: 12px; margin-top: 20px;">
            ON1ON - Revenue Intelligence Platform<br>
            <a href="https://on1on.live/settings" style="color: #00D9FF;">Manage notification preferences</a>
          </p>
        </div>
      `,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to send email: ${errorText}`);
  }
}

async function sendSMS(notification: any, phoneNumber: string) {
  const twilioAccountSid = Deno.env.get("TWILIO_ACCOUNT_SID");
  const twilioAuthToken = Deno.env.get("TWILIO_AUTH_TOKEN");
  const twilioPhoneNumber = Deno.env.get("TWILIO_PHONE_NUMBER");

  if (!twilioAccountSid || !twilioAuthToken || !twilioPhoneNumber) {
    console.log("Twilio not configured, skipping SMS");
    throw new Error("SMS service not configured");
  }

  const urgencyEmoji = notification.priority >= 4 ? "🚨" : notification.priority >= 3 ? "⚡" : "💡";

  const message = `${urgencyEmoji} ${notification.subject}\n\n${notification.message}\n\nView: https://on1on.live/dashboard`;

  const auth = btoa(`${twilioAccountSid}:${twilioAuthToken}`);

  const response = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${twilioAccountSid}/Messages.json`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${auth}`,
      },
      body: new URLSearchParams({
        To: phoneNumber,
        From: twilioPhoneNumber,
        Body: message,
      }),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to send SMS: ${errorText}`);
  }
}
