import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { getCorsHeaders } from '../_shared/cors.ts';

interface EmailRequest {
  to: string;
  reportData: {
    efficiency_score: number;
    total_annual_loss: number;
    leaks: Array<{
      issue: string;
      explanation: string;
      fix: string;
      annualLoss: number;
      costToFix: string;
      timeToFix: string;
    }>;
  };
  reportUrl: string;
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get('origin');
  const corsHeaders = getCorsHeaders(origin);

  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const resendApiKey = Deno.env.get("RESEND_API_KEY") || Deno.env.get("RESEND_API_KEYS");

    if (!resendApiKey) {
      throw new Error("RESEND_API_KEY not configured");
    }

    const { to, reportData, reportUrl }: EmailRequest = await req.json();

    if (!to || !reportData) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: to, reportData" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const topLeaks = reportData.leaks?.slice(0, 3) || [];
    const quickWins = reportData.leaks?.filter((leak) => {
      const cost = leak.costToFix?.toLowerCase();
      return cost === 'free' || (cost && cost.includes('$') && parseInt(cost.match(/\d+/)?.[0] || '999') < 50);
    }) || [];

    const quickWinsTotal = quickWins.reduce((sum, leak) => sum + (leak.annualLoss || 0), 0);

    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ON1ON Revenue Leak Report</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">

          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 100%); padding: 40px; text-align: center; border-radius: 16px 16px 0 0;">
              <h1 style="color: #00FF88; margin: 0; font-size: 32px; font-weight: bold;">ON1ON</h1>
              <p style="color: #ffffff; margin: 10px 0 0 0; font-size: 16px;">Revenue Leak Report</p>
            </td>
          </tr>

          <!-- Summary Box -->
          <tr>
            <td style="padding: 40px;">
              <div style="background: linear-gradient(135deg, #00FF88 0%, #00D9FF 100%); padding: 30px; border-radius: 12px; text-align: center; margin-bottom: 30px;">
                <div style="font-size: 48px; font-weight: bold; color: #ffffff; margin-bottom: 10px;">
                  $${reportData.total_annual_loss?.toLocaleString() || 0}
                </div>
                <div style="font-size: 18px; color: #ffffff; margin-bottom: 5px;">
                  Total Annual Revenue Loss Found
                </div>
                <div style="font-size: 24px; font-weight: bold; color: #ffffff; margin-top: 15px;">
                  ${reportData.efficiency_score || 0}%
                </div>
                <div style="font-size: 14px; color: #ffffff;">
                  Operating Efficiency Score
                </div>
              </div>

              <!-- Status Message -->
              <div style="background-color: ${reportData.efficiency_score >= 80 ? '#10B981' : reportData.efficiency_score >= 60 ? '#F59E0B' : '#EF4444'}; color: #ffffff; padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 30px; font-size: 16px; font-weight: 600;">
                ${reportData.efficiency_score >= 80 ? '✅ Excellent Operations' : reportData.efficiency_score >= 60 ? '📊 Good, But Room to Grow' : '⚠️ Needs Immediate Attention'}
              </div>

              <!-- Stats Grid -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 30px;">
                <tr>
                  <td width="50%" style="padding: 15px; text-align: center; background-color: #f9fafb; border-radius: 8px;">
                    <div style="font-size: 28px; font-weight: bold; color: #1f2937;">${reportData.leaks?.length || 0}</div>
                    <div style="font-size: 14px; color: #6b7280;">Total Leaks Found</div>
                  </td>
                  <td width="50%" style="padding: 15px; text-align: center; background-color: #f9fafb; border-radius: 8px;">
                    <div style="font-size: 28px; font-weight: bold; color: #1f2937;">${quickWins.length}</div>
                    <div style="font-size: 14px; color: #6b7280;">Quick Wins Available</div>
                  </td>
                </tr>
              </table>

              <!-- Top 3 Leaks -->
              <h2 style="color: #1f2937; font-size: 22px; margin: 30px 0 20px 0;">🔴 Top 3 Revenue Leaks</h2>
              ${topLeaks.map((leak, i) => `
              <div style="background-color: #f9fafb; padding: 25px; border-radius: 8px; margin-bottom: 15px; border-left: 4px solid ${i === 0 ? '#EF4444' : i === 1 ? '#F59E0B' : '#FBBF24'};">
                <div style="font-size: 18px; font-weight: bold; color: #1f2937; margin-bottom: 10px;">
                  ${i + 1}. ${leak.issue}
                </div>
                <div style="font-size: 24px; font-weight: bold; color: #EF4444; margin-bottom: 15px;">
                  -$${leak.annualLoss?.toLocaleString() || 0}/year
                </div>
                <div style="font-size: 14px; color: #4b5563; margin-bottom: 15px; line-height: 1.6;">
                  <strong>Problem:</strong> ${leak.explanation}
                </div>
                <div style="font-size: 14px; color: #059669; margin-bottom: 15px; line-height: 1.6;">
                  <strong>Fix:</strong> ${leak.fix}
                </div>
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="font-size: 13px; color: #6b7280; padding: 5px 0;">
                      <strong>Cost:</strong> ${leak.costToFix}
                    </td>
                    <td style="font-size: 13px; color: #6b7280; padding: 5px 0; text-align: right;">
                      <strong>Time:</strong> ${leak.timeToFix}
                    </td>
                  </tr>
                </table>
              </div>
              `).join('')}

              ${quickWins.length > 0 ? `
              <!-- Quick Wins -->
              <div style="background: linear-gradient(135deg, #FBBF24 0%, #F59E0B 100%); padding: 25px; border-radius: 12px; margin: 30px 0;">
                <h3 style="color: #ffffff; font-size: 20px; margin: 0 0 15px 0;">⚡ Quick Wins (Start Here!)</h3>
                <p style="color: #ffffff; font-size: 14px; margin: 0 0 20px 0;">
                  Free or low-cost fixes you can implement immediately:
                </p>
                ${quickWins.map((leak, i) => `
                <div style="background-color: rgba(255,255,255,0.2); padding: 15px; border-radius: 8px; margin-bottom: 10px;">
                  <div style="color: #ffffff; font-weight: bold; font-size: 15px; margin-bottom: 5px;">
                    ${i + 1}. ${leak.issue}
                  </div>
                  <div style="color: #ffffff; font-size: 13px;">
                    💰 Savings: $${leak.annualLoss?.toLocaleString() || 0}/year
                    &nbsp;&nbsp;•&nbsp;&nbsp;
                    💵 Cost: ${leak.costToFix}
                    &nbsp;&nbsp;•&nbsp;&nbsp;
                    ⏱️ Time: ${leak.timeToFix}
                  </div>
                </div>
                `).join('')}
                <div style="background-color: rgba(255,255,255,0.3); padding: 15px; border-radius: 8px; margin-top: 15px; text-align: center;">
                  <div style="color: #ffffff; font-size: 18px; font-weight: bold;">
                    Total Quick Wins Potential: $${quickWinsTotal.toLocaleString()}/year
                  </div>
                </div>
              </div>
              ` : ''}

              <!-- View Full Report Button -->
              <div style="text-align: center; margin: 40px 0;">
                <a href="${reportUrl}" style="display: inline-block; background: linear-gradient(135deg, #00FF88 0%, #00D9FF 100%); color: #000000; font-size: 16px; font-weight: bold; padding: 16px 40px; text-decoration: none; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,255,136,0.3);">
                  📊 View Full Interactive Report
                </a>
              </div>

              <!-- Implementation Package CTA -->
              <div style="background-color: #1f2937; padding: 30px; border-radius: 12px; margin-top: 30px;">
                <h3 style="color: #00FF88; font-size: 20px; margin: 0 0 15px 0;">💼 Need Help Implementing?</h3>
                <p style="color: #ffffff; font-size: 14px; line-height: 1.6; margin: 0 0 20px 0;">
                  Get hands-on support from Vegas food truck experts.
                </p>
                <div style="color: #ffffff; font-size: 15px; line-height: 1.8;">
                  <strong style="color: #00FF88;">$147 Implementation Package includes:</strong><br>
                  ✓ 1-hour video consultation<br>
                  ✓ Custom step-by-step roadmap<br>
                  ✓ 30 days of email support<br>
                  ✓ Vendor & supplier referrals<br>
                  ✓ Follow-up analysis (free)
                </div>
                <div style="text-align: center; margin-top: 20px;">
                  <a href="https://on1on.live" style="display: inline-block; background-color: #00FF88; color: #000000; font-size: 15px; font-weight: bold; padding: 12px 30px; text-decoration: none; border-radius: 6px;">
                    Get Started →
                  </a>
                </div>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-radius: 0 0 16px 16px;">
              <div style="color: #6b7280; font-size: 12px; line-height: 1.6;">
                Powered by <strong style="color: #00FF88;">ON1ON.live</strong><br>
                AI-Powered Revenue Analysis for Food Trucks<br>
                <br>
                <a href="https://on1on.live" style="color: #00D9FF; text-decoration: none;">Visit Website</a>
                &nbsp;•&nbsp;
                <a href="https://on1on.live/pricing" style="color: #00D9FF; text-decoration: none;">Pricing</a>
                &nbsp;•&nbsp;
                <a href="mailto:support@on1on.live" style="color: #00D9FF; text-decoration: none;">Support</a>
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
ON1ON REVENUE LEAK REPORT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🎯 EXECUTIVE SUMMARY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Total Annual Revenue Loss: $${reportData.total_annual_loss?.toLocaleString() || 0}
Operating Efficiency Score: ${reportData.efficiency_score || 0}%
Total Leaks Found: ${reportData.leaks?.length || 0}
Quick Wins Available: ${quickWins.length}

${reportData.efficiency_score >= 80 ? '✅ Your operations are strong, but there\'s still room for growth!' :
  reportData.efficiency_score >= 60 ? '📊 Good foundation with significant upside potential.' :
  '⚠️ Critical opportunities for immediate improvement.'}


🔴 TOP 3 REVENUE LEAKS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${topLeaks.map((leak, i) => `
${i + 1}. ${leak.issue}
   Annual Loss: $${leak.annualLoss?.toLocaleString() || 0}

   Problem: ${leak.explanation}

   Fix: ${leak.fix}

   Cost to Fix: ${leak.costToFix}
   Time Needed: ${leak.timeToFix}
   ────────────────────────────────────────
`).join('\n')}

${quickWins.length > 0 ? `
⚡ QUICK WINS (Start Here!)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

These are free or cheap fixes you can implement today:
${quickWins.map((leak, i) => `
${i + 1}. ${leak.issue}
   Savings: $${leak.annualLoss?.toLocaleString() || 0}/year
   Cost: ${leak.costToFix}
   Time: ${leak.timeToFix}
`).join('\n')}

Total Quick Wins Potential: $${quickWinsTotal.toLocaleString()}/year
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
` : ''}

📊 VIEW FULL INTERACTIVE REPORT
${reportUrl}


💼 NEED HELP IMPLEMENTING?
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Get hands-on support from Vegas food truck experts.

$147 Implementation Package includes:
• 1-hour video consultation
• Custom step-by-step roadmap
• 30 days of email support
• Vendor & supplier referrals
• Follow-up analysis (free)

👉 Get started: https://on1on.live


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Powered by ON1ON.live
AI-Powered Revenue Analysis for Food Trucks
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `.trim();

    const emailData = {
      from: "ON1ON <noreply@on1on.live>",
      to: [to],
      subject: `ON1ON Revenue Leak Report - $${reportData.total_annual_loss?.toLocaleString() || 0} Found`,
      html: htmlContent,
      text: textContent,
    };

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify(emailData),
    });

    const responseData = await response.json();

    if (!response.ok) {
      console.error("Resend API error:", responseData);
      throw new Error(responseData.message || "Failed to send email");
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Email sent successfully",
        id: responseData.id,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error sending email:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Failed to send email",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});