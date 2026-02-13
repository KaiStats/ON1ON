import { createClient } from 'npm:@supabase/supabase-js@2'
import { getCorsHeaders } from '../_shared/cors.ts'

interface AlertNotificationRequest {
  alert_id: string
  user_id: string
  channels: Array<'sms' | 'email' | 'push' | 'slack'>
}

Deno.serve(async (req) => {
  const origin = req.headers.get('origin');
  const corsHeaders = getCorsHeaders(origin);

  try {
    if (req.method === 'OPTIONS') {
      return new Response(null, {
        status: 200,
        headers: corsHeaders,
      })
    }

    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      throw new Error('Missing authorization header')
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    )

    const { alert_id, user_id, channels }: AlertNotificationRequest = await req.json()

    const { data: alert } = await supabase
      .from('ai_revenue_alerts')
      .select('*')
      .eq('id', alert_id)
      .single()

    if (!alert) {
      throw new Error('Alert not found')
    }

    const { data: preferences } = await supabase
      .from('alert_preferences')
      .select('*')
      .eq('user_id', user_id)
      .single()

    const { data: userProfile } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user_id)
      .single()

    const results = []

    for (const channel of channels) {
      try {
        let status = 'sent'

        switch (channel) {
          case 'email':
            if (preferences?.email_enabled && userProfile?.email) {
              await sendEmailNotification(alert, userProfile.email)
              status = 'sent'
            }
            break

          case 'sms':
            if (preferences?.sms_enabled && preferences?.phone_number) {
              await sendSMSNotification(alert, preferences.phone_number)
              status = 'sent'
            }
            break

          case 'slack':
            if (preferences?.slack_webhook) {
              await sendSlackNotification(alert, preferences.slack_webhook)
              status = 'sent'
            }
            break

          case 'push':
            if (preferences?.push_enabled) {
              status = 'sent'
            }
            break
        }

        await supabase.from('alert_deliveries').insert({
          alert_id,
          user_id,
          channel,
          status,
        })

        results.push({ channel, status: 'success' })
      } catch (error) {
        await supabase.from('alert_deliveries').insert({
          alert_id,
          user_id,
          channel,
          status: 'failed',
        })

        results.push({ channel, status: 'failed', error: error.message })
      }
    }

    return new Response(
      JSON.stringify({ success: true, results }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )
  } catch (error) {
    console.error('Alert Notification Error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})

async function sendEmailNotification(alert: any, email: string) {
  const resendApiKey = Deno.env.get('RESEND_API_KEY')

  if (!resendApiKey) {
    console.log('RESEND_API_KEY not configured, skipping email')
    return
  }

  const urgencyColor = alert.priority >= 4 ? '#FF006E' : alert.priority >= 3 ? '#FFD60A' : '#00D9FF'

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${resendApiKey}`,
    },
    body: JSON.stringify({
      from: 'ON1ON Alerts <alerts@on1on.live>',
      to: email,
      subject: `💰 New Revenue Opportunity: ${alert.title}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 100%); padding: 30px; border-radius: 10px;">
            <div style="background-color: ${urgencyColor}; padding: 4px 12px; border-radius: 20px; display: inline-block; margin-bottom: 20px;">
              <span style="color: #000; font-weight: bold; text-transform: uppercase; font-size: 12px;">
                Priority ${alert.priority}/5
              </span>
            </div>

            <h1 style="color: #fff; margin: 0 0 10px 0;">${alert.title}</h1>
            <p style="color: #00D9FF; font-size: 18px; margin: 0 0 20px 0;">
              <strong>Revenue Impact: $${alert.impact_amount.toLocaleString()}</strong>
            </p>

            <p style="color: #ccc; line-height: 1.6;">${alert.description}</p>

            ${alert.action_items && alert.action_items.length > 0 ? `
              <div style="margin-top: 20px; padding: 15px; background-color: rgba(0, 217, 255, 0.1); border-left: 3px solid #00D9FF; border-radius: 5px;">
                <h3 style="color: #00D9FF; margin: 0 0 10px 0;">Recommended Actions:</h3>
                <ul style="color: #ccc; margin: 0; padding-left: 20px;">
                  ${alert.action_items.map((item: string) => `<li style="margin-bottom: 8px;">${item}</li>`).join('')}
                </ul>
              </div>
            ` : ''}

            <div style="margin-top: 30px; text-align: center;">
              <a href="https://on1on.live/dashboard" style="display: inline-block; background: linear-gradient(135deg, #00FF88 0%, #00D9FF 100%); color: #000; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold;">
                View in Dashboard
              </a>
            </div>
          </div>

          <p style="text-align: center; color: #666; font-size: 12px; margin-top: 20px;">
            ON1ON - Revenue Intelligence Platform<br>
            <a href="https://on1on.live/settings" style="color: #00D9FF;">Manage alert preferences</a>
          </p>
        </div>
      `,
    }),
  })

  if (!response.ok) {
    throw new Error('Failed to send email')
  }
}

async function sendSMSNotification(alert: any, phoneNumber: string) {
  const twilioAccountSid = Deno.env.get('TWILIO_ACCOUNT_SID')
  const twilioAuthToken = Deno.env.get('TWILIO_AUTH_TOKEN')
  const twilioPhoneNumber = Deno.env.get('TWILIO_PHONE_NUMBER')

  if (!twilioAccountSid || !twilioAuthToken || !twilioPhoneNumber) {
    console.log('Twilio not configured, skipping SMS')
    return
  }

  const message = `ON1ON Alert: ${alert.title}\nRevenue Impact: $${alert.impact_amount.toLocaleString()}\nView: https://on1on.live/dashboard`

  const auth = btoa(`${twilioAccountSid}:${twilioAuthToken}`)

  const response = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${twilioAccountSid}/Messages.json`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${auth}`,
      },
      body: new URLSearchParams({
        To: phoneNumber,
        From: twilioPhoneNumber,
        Body: message,
      }),
    }
  )

  if (!response.ok) {
    throw new Error('Failed to send SMS')
  }
}

async function sendSlackNotification(alert: any, webhookUrl: string) {
  const color = alert.priority >= 4 ? '#FF006E' : alert.priority >= 3 ? '#FFD60A' : '#00D9FF'

  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      attachments: [
        {
          color: color,
          title: alert.title,
          text: alert.description,
          fields: [
            {
              title: 'Revenue Impact',
              value: `$${alert.impact_amount.toLocaleString()}`,
              short: true,
            },
            {
              title: 'Priority',
              value: `${alert.priority}/5`,
              short: true,
            },
          ],
          actions: [
            {
              type: 'button',
              text: 'View in Dashboard',
              url: 'https://on1on.live/dashboard',
            },
          ],
        },
      ],
    }),
  })

  if (!response.ok) {
    throw new Error('Failed to send Slack notification')
  }
}