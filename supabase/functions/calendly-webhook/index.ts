import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2.49.1';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// Restrict CORS to Calendly webhook origins
const corsHeaders = {
  'Access-Control-Allow-Origin': 'https://calendly.com',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Calendly-Webhook-Signature',
};

// Verify Calendly webhook signature
async function verifyWebhookSignature(
  body: string,
  signature: string | null,
  secret: string
): Promise<boolean> {
  if (!signature || !secret) {
    return false;
  }

  try {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );

    const signatureBytes = new Uint8Array(
      signature.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16))
    );

    return await crypto.subtle.verify(
      'HMAC',
      key,
      signatureBytes,
      encoder.encode(body)
    );
  } catch {
    return false;
  }
}

// Validate required payload fields
function validatePayload(payload: any): { valid: boolean; error?: string } {
  if (!payload || typeof payload !== 'object') {
    return { valid: false, error: 'Invalid payload format' };
  }

  if (!payload.event || typeof payload.event !== 'string') {
    return { valid: false, error: 'Missing or invalid event type' };
  }

  if (!payload.payload || typeof payload.payload !== 'object') {
    return { valid: false, error: 'Missing event payload' };
  }

  return { valid: true };
}

// Sanitize string input
function sanitize(input: string | null | undefined): string | null {
  if (!input) return null;
  return String(input).substring(0, 500).trim();
}

Deno.serve(async (req: Request) => {
  try {
    if (req.method === 'OPTIONS') {
      return new Response(null, {
        status: 200,
        headers: corsHeaders,
      });
    }

    if (req.method !== 'POST') {
      return new Response('Method not allowed', {
        status: 405,
        headers: corsHeaders,
      });
    }

    // Get raw body for signature verification
    const body = await req.text();

    // Verify webhook signature
    const signature = req.headers.get('Calendly-Webhook-Signature');
    const webhookSecret = Deno.env.get('CALENDLY_WEBHOOK_SECRET');

    if (webhookSecret) {
      const isValid = await verifyWebhookSignature(body, signature, webhookSecret);
      if (!isValid) {
        console.error('Invalid webhook signature');
        return new Response(
          JSON.stringify({ error: 'Invalid signature' }),
          {
            status: 401,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
    } else {
      console.warn('CALENDLY_WEBHOOK_SECRET not configured - signature verification skipped');
    }

    const payload = JSON.parse(body);

    // Validate payload structure
    const validation = validatePayload(payload);
    if (!validation.valid) {
      console.error('Invalid payload:', validation.error);
      return new Response(
        JSON.stringify({ error: validation.error }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    console.log('Calendly webhook received:', payload.event);

    const eventType = payload.event;

    if (eventType === 'invitee.created') {
      const { payload: eventPayload } = payload;
      const invitee = eventPayload.invitee;
      const event = eventPayload.event;

      const calendlyEventId = event.uri.split('/').pop();

      const { data: existingBooking, error: checkError } = await supabase
        .from('demo_bookings')
        .select('id')
        .eq('calendly_event_id', calendlyEventId)
        .maybeSingle();

      if (existingBooking) {
        console.log('Booking already exists:', calendlyEventId);
        return new Response(
          JSON.stringify({ success: true, message: 'Booking already recorded', booking_id: existingBooking.id }),
          {
            status: 200,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      const bookingData = {
        email: sanitize(invitee.email),
        full_name: sanitize(invitee.name),
        phone: sanitize(invitee.text_reminder_number),
        demo_date: event.start_time,
        calendly_event_id: calendlyEventId,
        status: 'scheduled',
        notes: sanitize(`Booked via Calendly webhook. Event: ${event.name}`),
      };

      const { data, error } = await supabase
        .from('demo_bookings')
        .insert(bookingData)
        .select('id')
        .single();

      if (error) {
        console.error('Error saving demo booking:', error);
        return new Response(
          JSON.stringify({ error: 'Failed to save booking' }),
          {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      console.log('Demo booking saved successfully:', data.id);

      return new Response(
        JSON.stringify({ success: true, booking_id: data.id }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (eventType === 'invitee.canceled') {
      const { payload: eventPayload } = payload;
      const event = eventPayload.event;
      const calendlyEventId = event.uri.split('/').pop();

      const { error } = await supabase
        .from('demo_bookings')
        .update({ status: 'cancelled', updated_at: new Date().toISOString() })
        .eq('calendly_event_id', calendlyEventId);

      if (error) {
        console.error('Error updating booking status:', error);
      } else {
        console.log('Booking cancelled:', calendlyEventId);
      }
    }

    return new Response(
      JSON.stringify({ received: true, event_type: eventType }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error: any) {
    console.error('Error processing Calendly webhook:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});