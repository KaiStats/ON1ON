import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { getCorsHeaders } from '../_shared/cors.ts';

interface SendSMSRequest {
  action: 'send' | 'verify' | 'resend_code' | 'check_verification';
  phone_number?: string;
  message?: string;
  verification_code?: string;
  alert_id?: string;
  alert_type?: string;
}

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

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("Missing authorization header");
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user } } = await supabase.auth.getUser(
      authHeader.replace("Bearer ", "")
    );

    if (!user) {
      throw new Error("Unauthorized");
    }

    const requestData: SendSMSRequest = await req.json();

    let result;

    switch (requestData.action) {
      case 'send':
        result = await sendSMS(supabase, user.id, requestData);
        break;
      case 'verify':
        result = await sendVerificationCode(supabase, user.id, requestData.phone_number!);
        break;
      case 'resend_code':
        result = await resendVerificationCode(supabase, user.id);
        break;
      case 'check_verification':
        result = await checkVerificationCode(supabase, user.id, requestData.verification_code!);
        break;
      default:
        throw new Error("Invalid action");
    }

    return new Response(
      JSON.stringify(result),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    console.error("SMS Service Error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      }
    );
  }
});

async function sendSMS(supabase: any, userId: string, request: SendSMSRequest) {
  const { data: prefs } = await supabase
    .from('sms_preferences')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (!prefs?.phone_verified || !prefs?.sms_enabled) {
    throw new Error("Phone not verified or SMS disabled");
  }

  if (request.alert_type) {
    const { data: canSend } = await supabase.rpc('can_receive_sms', {
      p_user_id: userId,
      p_alert_type: request.alert_type
    });

    if (!canSend) {
      return { success: false, message: "User preferences prevent SMS delivery" };
    }
  }

  const twilioResult = await sendTwilioSMS(
    prefs.phone_number,
    request.message || "ON1ON Alert"
  );

  await supabase.from('sms_messages').insert({
    user_id: userId,
    phone_number: prefs.phone_number,
    direction: 'outbound',
    message_body: request.message,
    twilio_sid: twilioResult.sid,
    status: twilioResult.status,
    alert_id: request.alert_id || null
  });

  await supabase
    .from('sms_preferences')
    .update({
      daily_sms_count: (prefs.daily_sms_count || 0) + 1
    })
    .eq('user_id', userId);

  return { success: true, sid: twilioResult.sid };
}

async function sendVerificationCode(supabase: any, userId: string, phoneNumber: string) {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

  const { data: existing } = await supabase
    .from('sms_preferences')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (existing) {
    await supabase
      .from('sms_preferences')
      .update({
        phone_number: phoneNumber,
        verification_code: code,
        verification_expires_at: expiresAt,
        verification_attempts: 0,
        phone_verified: false
      })
      .eq('user_id', userId);
  } else {
    await supabase
      .from('sms_preferences')
      .insert({
        user_id: userId,
        phone_number: phoneNumber,
        verification_code: code,
        verification_expires_at: expiresAt,
        verification_attempts: 0,
        phone_verified: false
      });
  }

  const message = `Your ON1ON verification code is: ${code}. Valid for 10 minutes. Never share this code.`;
  
  const twilioResult = await sendTwilioSMS(phoneNumber, message);

  await supabase.from('sms_messages').insert({
    user_id: userId,
    phone_number: phoneNumber,
    direction: 'outbound',
    message_body: message,
    twilio_sid: twilioResult.sid,
    status: twilioResult.status
  });

  return { success: true, message: "Verification code sent" };
}

async function resendVerificationCode(supabase: any, userId: string) {
  const { data: prefs } = await supabase
    .from('sms_preferences')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (!prefs?.phone_number) {
    throw new Error("No phone number found");
  }

  return sendVerificationCode(supabase, userId, prefs.phone_number);
}

async function checkVerificationCode(supabase: any, userId: string, code: string) {
  const { data: prefs } = await supabase
    .from('sms_preferences')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (!prefs) {
    throw new Error("No verification in progress");
  }

  if (prefs.verification_attempts >= 3) {
    throw new Error("Too many attempts. Please request a new code.");
  }

  if (new Date(prefs.verification_expires_at) < new Date()) {
    throw new Error("Verification code expired");
  }

  if (prefs.verification_code !== code) {
    await supabase
      .from('sms_preferences')
      .update({
        verification_attempts: prefs.verification_attempts + 1
      })
      .eq('user_id', userId);

    throw new Error("Invalid verification code");
  }

  await supabase
    .from('sms_preferences')
    .update({
      phone_verified: true,
      verification_code: null,
      verification_expires_at: null,
      verification_attempts: 0
    })
    .eq('user_id', userId);

  return { success: true, message: "Phone verified successfully" };
}

async function sendTwilioSMS(to: string, body: string) {
  const accountSid = Deno.env.get("TWILIO_ACCOUNT_SID");
  const authToken = Deno.env.get("TWILIO_AUTH_TOKEN");
  const fromNumber = Deno.env.get("TWILIO_PHONE_NUMBER");

  if (!accountSid || !authToken || !fromNumber) {
    throw new Error("Twilio credentials not configured");
  }

  const auth = btoa(`${accountSid}:${authToken}`);

  const response = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "Authorization": `Basic ${auth}`,
      },
      body: new URLSearchParams({
        To: to,
        From: fromNumber,
        Body: body,
      }),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Twilio error: ${error.message}`);
  }

  const result = await response.json();
  return {
    sid: result.sid,
    status: result.status
  };
}
