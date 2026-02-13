import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2.49.1';
import { getCorsHeaders } from '../_shared/cors.ts';
import { sanitize, sanitizeHtml, isValidEmail, isValidPhone, errorResponse, successResponse, checkRateLimit } from '../_shared/security.ts';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

interface InquiryRequest {
  name: string;
  email: string;
  phone?: string;
  question?: string;
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get('origin');
  const corsHeaders = getCorsHeaders(origin);

  try {
    if (req.method === 'OPTIONS') {
      return new Response(null, {
        status: 200,
        headers: corsHeaders,
      });
    }

    if (req.method !== 'POST') {
      return errorResponse('Method not allowed', 405, corsHeaders);
    }

    // Rate limiting
    const clientIp = req.headers.get('x-forwarded-for') || 'unknown';
    const rateLimit = checkRateLimit(`demo-inquiry:${clientIp}`, 5, 60000);

    if (!rateLimit.allowed) {
      return errorResponse('Too many requests. Please try again later.', 429, corsHeaders);
    }

    const resendApiKey = Deno.env.get('RESEND_API_KEY');

    if (!resendApiKey) {
      console.error('RESEND_API_KEY not configured');
      return errorResponse('Email service not configured', 503, corsHeaders);
    }

    const { name, email, phone, question }: InquiryRequest = await req.json();

    // Validate required fields
    if (!name || !email) {
      return errorResponse('Name and email are required', 400, corsHeaders);
    }

    // Validate email format
    if (!isValidEmail(email)) {
      return errorResponse('Invalid email format', 400, corsHeaders);
    }

    // Validate phone if provided
    if (phone && !isValidPhone(phone)) {
      return errorResponse('Invalid phone format', 400, corsHeaders);
    }

    // Sanitize inputs
    const safeName = sanitize(name, 100);
    const safeEmail = sanitize(email, 254);
    const safePhone = phone ? sanitize(phone, 20) : null;
    const safeQuestion = question ? sanitize(question, 1000) : null;

    if (!safeName || !safeEmail) {
      return errorResponse('Invalid input data', 400, corsHeaders);
    }

    const calendlyUrl = Deno.env.get('VITE_CALENDLY_URL') || 'https://calendly.com/on1on/15min';

    const { error: dbError } = await supabase
      .from('demo_bookings')
      .insert({
        email: safeEmail,
        full_name: safeName,
        phone: safePhone,
        notes: safeQuestion ? `Pre-booking inquiry: ${safeQuestion}` : 'Pre-booking inquiry via form',
        status: 'scheduled',
      });

    if (dbError) {
      console.error('Error saving inquiry to database:', dbError);
    }

    // Sanitize for HTML to prevent XSS in email
    const htmlSafeName = sanitizeHtml(safeName);
    const htmlSafeQuestion = safeQuestion ? sanitizeHtml(safeQuestion) : null;

    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Book Your ON1ON Demo</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0a0a0a;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #0a0a0a; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background: linear-gradient(135deg, #1a1a2e 0%, #0f0f1e 100%); border-radius: 16px; border: 1px solid rgba(0, 255, 136, 0.3);">

          <!-- Header -->
          <tr>
            <td style="padding: 40px; text-align: center;">
              <h1 style="color: #00FF88; margin: 0; font-size: 36px; font-weight: bold;">ON1ON</h1>
              <p style="color: #ffffff; margin: 10px 0 0 0; font-size: 18px;">AI-Powered Revenue Intelligence</p>
            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td style="padding: 0 40px 40px 40px;">
              <div style="background: linear-gradient(135deg, #00FF88 0%, #00D9FF 100%); padding: 30px; border-radius: 12px; text-align: center; margin-bottom: 30px;">
                <h2 style="color: #000000; margin: 0 0 15px 0; font-size: 28px; font-weight: bold;">
                  Hey ${htmlSafeName}! 👋
                </h2>
                <p style="color: #000000; margin: 0; font-size: 16px; line-height: 1.6;">
                  Thanks for your interest in ON1ON. We're excited to show you how we can help uncover $14K+ in hidden revenue!
                </p>
              </div>

              ${htmlSafeQuestion ? `
              <div style="background-color: rgba(255, 255, 255, 0.05); padding: 25px; border-radius: 12px; margin-bottom: 30px; border-left: 4px solid #00D9FF;">
                <h3 style="color: #00D9FF; margin: 0 0 10px 0; font-size: 18px;">Your Question:</h3>
                <p style="color: #ffffff; margin: 0; font-size: 15px; line-height: 1.6;">
                  "${htmlSafeQuestion}"
                </p>
                <p style="color: #a0a0a0; margin: 15px 0 0 0; font-size: 14px;">
                  We'll address this during your personalized demo!
                </p>
              </div>
              ` : ''}

              <div style="background-color: rgba(255, 255, 255, 0.05); padding: 30px; border-radius: 12px; margin-bottom: 30px;">
                <h3 style="color: #00FF88; margin: 0 0 20px 0; font-size: 22px; text-align: center;">📅 Book Your 15-Minute Demo</h3>
                
                <div style="text-align: center; margin: 30px 0;">
                  <a href="${calendlyUrl}" style="display: inline-block; background: linear-gradient(135deg, #00FF88 0%, #00D9FF 100%); color: #000000; font-size: 18px; font-weight: bold; padding: 18px 50px; text-decoration: none; border-radius: 8px; box-shadow: 0 4px 12px rgba(0, 255, 136, 0.4);">
                    🚀 Choose Your Time Now
                  </a>
                </div>

                <p style="color: #a0a0a0; text-align: center; font-size: 14px; margin: 0;">
                  Or copy this link: <a href="${calendlyUrl}" style="color: #00D9FF; text-decoration: none;">${calendlyUrl}</a>
                </p>
              </div>

              <div style="background-color: rgba(0, 217, 255, 0.1); padding: 25px; border-radius: 12px; margin-bottom: 30px;">
                <h3 style="color: #ffffff; margin: 0 0 15px 0; font-size: 18px;">What You'll See in Your Demo:</h3>
                <ul style="color: #ffffff; margin: 0; padding: 0 0 0 20px; font-size: 15px; line-height: 2;">
                  <li><strong style="color: #00FF88;">Live AI Analysis</strong> of your actual food truck operation</li>
                  <li><strong style="color: #00FF88;">Revenue Leaks</strong> specific to your business (usually $14K+ found)</li>
                  <li><strong style="color: #00FF88;">Quick Wins</strong> you can implement immediately</li>
                  <li><strong style="color: #00FF88;">Vegas Market Intelligence</strong> for your specific spots</li>
                  <li><strong style="color: #00FF88;">Custom Recommendations</strong> based on your menu & setup</li>
                </ul>
              </div>

              <div style="background-color: rgba(0, 255, 136, 0.1); padding: 25px; border-radius: 12px; margin-bottom: 30px;">
                <h3 style="color: #00FF88; margin: 0 0 15px 0; font-size: 18px;">📸 Have These Ready (Optional but Valuable):</h3>
                <ul style="color: #ffffff; margin: 0; padding: 0 0 0 20px; font-size: 14px; line-height: 1.8;">
                  <li>Photo of your food truck exterior</li>
                  <li>Photo of your current menu board</li>
                  <li>Photo of your interior/cooking setup</li>
                  <li>Your typical operating locations in Vegas</li>
                  <li>Average monthly revenue (ballpark is fine)</li>
                </ul>
                <p style="color: #a0a0a0; margin: 15px 0 0 0; font-size: 13px;">
                  💡 The more context we have, the more specific (and valuable) your analysis will be!
                </p>
              </div>

              <div style="background: linear-gradient(135deg, #1f2937 0%, #0f0f1e 100%); padding: 25px; border-radius: 12px; border: 1px solid rgba(239, 68, 68, 0.3);">
                <h3 style="color: #EF4444; margin: 0 0 10px 0; font-size: 18px;">⚡ 92% of Demos Convert Same Day</h3>
                <p style="color: #ffffff; margin: 0; font-size: 14px; line-height: 1.6;">
                  Why? Because we show you REAL money you're leaving on the table. This isn't theory—it's your actual revenue opportunities, mapped out and ready to capture.
                </p>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: rgba(0, 0, 0, 0.5); padding: 30px; text-align: center; border-radius: 0 0 16px 16px;">
              <div style="color: #a0a0a0; font-size: 12px; line-height: 1.8;">
                Questions? Reply to this email or call us directly.<br>
                <a href="mailto:demo@on1on.live" style="color: #00D9FF; text-decoration: none;">demo@on1on.live</a>
                <br><br>
                <a href="https://on1on.live" style="color: #00D9FF; text-decoration: none;">Visit Website</a>
                &nbsp;•&nbsp;
                <a href="https://on1on.live/pricing" style="color: #00D9FF; text-decoration: none;">Pricing</a>
                &nbsp;•&nbsp;
                <a href="https://on1on.live/privacy" style="color: #00D9FF; text-decoration: none;">Privacy</a>
              </div>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;

    const textContent = `
Hey ${name}! 👋

Thanks for your interest in ON1ON. We're excited to show you how we can help uncover $14K+ in hidden revenue!

${question ? `YOUR QUESTION:\n"${question}"\n\nWe'll address this during your personalized demo!\n\n` : ''}
📅 BOOK YOUR 15-MINUTE DEMO
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

👉 Choose your time: ${calendlyUrl}


WHAT YOU'LL SEE IN YOUR DEMO:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

• Live AI Analysis of your actual food truck operation
• Revenue Leaks specific to your business (usually $14K+ found)
• Quick Wins you can implement immediately
• Vegas Market Intelligence for your specific spots
• Custom Recommendations based on your menu & setup


📸 HAVE THESE READY (Optional but Valuable):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

• Photo of your food truck exterior
• Photo of your current menu board
• Photo of your interior/cooking setup
• Your typical operating locations in Vegas
• Average monthly revenue (ballpark is fine)

💡 The more context we have, the more specific (and valuable) your analysis will be!


⚡ 92% OF DEMOS CONVERT SAME DAY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Why? Because we show you REAL money you're leaving on the table. This isn't theory—it's your actual revenue opportunities, mapped out and ready to capture.


Questions? Reply to this email or contact us:
📧 demo@on1on.live
🌐 https://on1on.live


Powered by ON1ON.live
AI-Powered Revenue Intelligence for Food Trucks
    `.trim();

    const emailData = {
      from: 'ON1ON Demo Team <demo@on1on.live>',
      to: [email],
      subject: `${name}, Your ON1ON Demo Link is Ready! 🚀`,
      html: htmlContent,
      text: textContent,
      reply_to: 'demo@on1on.live',
    };

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify(emailData),
    });

    const responseData = await response.json();

    if (!response.ok) {
      console.error('Resend API error:', responseData);
      throw new Error(responseData.message || 'Failed to send email');
    }

    console.log('Demo inquiry email sent successfully to:', email);

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Email sent successfully',
        email_id: responseData.id,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error: any) {
    console.error('Error processing demo inquiry:', error);
    return new Response(
      JSON.stringify({
        error: error.message || 'Failed to process inquiry',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});