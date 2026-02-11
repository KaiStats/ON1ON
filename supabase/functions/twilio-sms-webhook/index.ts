import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { getCorsHeaders } from '../_shared/cors.ts';

Deno.serve(async (req) => {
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

    const formData = await req.formData();
    const from = formData.get("From") as string;
    const body = (formData.get("Body") as string || "").trim().toUpperCase();
    const messageSid = formData.get("MessageSid") as string;

    const { data: prefs } = await supabase
      .from('sms_preferences')
      .select('user_id')
      .eq('phone_number', from)
      .eq('phone_verified', true)
      .single();

    if (!prefs) {
      return createTwiMLResponse("Phone number not registered. Visit on1on.live to sign up.");
    }

    await supabase.from('sms_messages').insert({
      user_id: prefs.user_id,
      phone_number: from,
      direction: 'inbound',
      message_body: body,
      twilio_sid: messageSid,
      status: 'received'
    });

    const response = await processInboundSMS(supabase, prefs.user_id, from, body);

    return createTwiMLResponse(response.message);
  } catch (error) {
    console.error("Webhook Error:", error);
    return createTwiMLResponse("Sorry, we encountered an error. Please try again or visit on1on.live");
  }
});

async function processInboundSMS(supabase: any, userId: string, phoneNumber: string, message: string) {
  if (message === "STOP" || message === "UNSUBSCRIBE") {
    await supabase
      .from('sms_preferences')
      .update({ sms_enabled: false })
      .eq('user_id', userId);
    
    return {
      message: "You've been unsubscribed from SMS alerts. To re-enable, visit Settings in your ON1ON dashboard."
    };
  }

  if (message === "START" || message === "SUBSCRIBE") {
    await supabase
      .from('sms_preferences')
      .update({ sms_enabled: true })
      .eq('user_id', userId);
    
    return {
      message: "You're now subscribed to SMS alerts! You'll receive revenue opportunities and important notifications."
    };
  }

  if (message === "HELP") {
    return {
      message: "ON1ON SMS Commands:\nYES - Apply to opportunity\nNO - Dismiss alert\nSTOP - Unsubscribe\nSTART - Subscribe\nVisit on1on.live for more"
    };
  }

  if (message === "YES" || message === "APPLY") {
    const { data: recentAlerts } = await supabase
      .from('sms_messages')
      .select('alert_id')
      .eq('user_id', userId)
      .eq('direction', 'outbound')
      .not('alert_id', 'is', null)
      .order('sent_at', { ascending: false })
      .limit(1)
      .single();

    if (recentAlerts?.alert_id) {
      await supabase.from('sms_quick_actions').insert({
        user_id: userId,
        sms_message_id: recentAlerts.id,
        action_type: 'yes',
        action_data: { message: message },
        status: 'completed'
      });

      await supabase
        .from('ai_revenue_alerts')
        .update({ status: 'acted_on' })
        .eq('id', recentAlerts.alert_id);

      return {
        message: "Great! We've marked this opportunity as accepted. Check your dashboard for next steps."
      };
    }
    
    return {
      message: "No recent alert found. Visit your dashboard to see all opportunities."
    };
  }

  if (message === "NO" || message === "DISMISS") {
    const { data: recentAlerts } = await supabase
      .from('sms_messages')
      .select('alert_id')
      .eq('user_id', userId)
      .eq('direction', 'outbound')
      .not('alert_id', 'is', null)
      .order('sent_at', { ascending: false })
      .limit(1)
      .single();

    if (recentAlerts?.alert_id) {
      await supabase.from('sms_quick_actions').insert({
        user_id: userId,
        sms_message_id: recentAlerts.id,
        action_type: 'no',
        action_data: { message: message },
        status: 'completed'
      });

      await supabase
        .from('ai_revenue_alerts')
        .update({ status: 'dismissed' })
        .eq('id', recentAlerts.alert_id);

      return {
        message: "Alert dismissed. We'll keep finding opportunities for you!"
      };
    }
    
    return {
      message: "No recent alert found."
    };
  }

  if (message.includes("STATUS")) {
    const { data: stats } = await supabase
      .from('ai_revenue_alerts')
      .select('impact_amount')
      .eq('user_id', userId)
      .eq('status', 'new');

    const totalImpact = stats?.reduce((sum: number, alert: any) => sum + alert.impact_amount, 0) || 0;
    const count = stats?.length || 0;

    return {
      message: `You have ${count} active alert${count !== 1 ? 's' : ''} worth $${totalImpact.toLocaleString()} in potential revenue. Visit on1on.live/dashboard to review.`
    };
  }

  return {
    message: "Reply YES to accept, NO to dismiss, STATUS for alerts, or HELP for commands. Visit on1on.live for full dashboard."
  };
}

function createTwiMLResponse(message: string): Response {
  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>${message}</Message>
</Response>`;

  return new Response(twiml, {
    headers: {
      "Content-Type": "text/xml",
    },
    status: 200,
  });
}
