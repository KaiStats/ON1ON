import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { getCorsHeaders } from '../_shared/cors.ts';

const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');

Deno.serve(async (req: Request) => {
  const corsHeaders = getCorsHeaders(req.headers.get('origin'));

  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ success: false, error: 'Method not allowed' }),
        { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.json();
    const { email, photos } = body;

    if (!email || !Array.isArray(photos) || photos.length !== 3) {
      return new Response(
        JSON.stringify({ success: false, error: 'Email and 3 photos required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!OPENAI_API_KEY) {
      return new Response(
        JSON.stringify({ success: false, error: 'API key not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const contentArray = [
      {
        type: "text",
        text: `You are a food truck revenue optimization expert. Analyze these 3 photos of a food truck and provide a detailed revenue analysis report.

For the analysis, examine:
1. Menu pricing strategy - is it competitive for Vegas market?
2. Menu presentation - quality of signage, readability, item descriptions
3. Location strategy - foot traffic visibility, positioning
4. Revenue opportunities - what specific changes could increase revenue?

Provide your response as a JSON object with this exact structure:
{
  "sections": {
    "menuItems": ["item1", "item2", ...],
    "pricing": "analysis of pricing strategy",
    "location": "analysis of location/positioning",
    "opportunity": "top revenue opportunity"
  },
  "leaks": [
    {
      "issue": "title",
      "explanation": "why this matters",
      "fix": "specific action to take",
      "annualLoss": number,
      "costToFix": "cost in dollars",
      "timeToFix": "implementation time",
      "priority": "high/medium/low",
      "category": "pricing/menu/operations/location"
    }
  ],
  "totalAnnualLoss": number,
  "efficiency_score": number (0-100),
  "reportText": "executive summary"
}

Analyze each photo carefully and provide specific, actionable insights.`
      }
    ];

    for (const photo of photos) {
      contentArray.push({
        type: "image_url",
        image_url: {
          url: photo.url,
        }
      });
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          {
            role: 'user',
            content: contentArray,
          }
        ],
        max_tokens: 2000,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return new Response(
        JSON.stringify({
          success: false,
          error: `OpenAI API error: ${response.status}`,
          details: errorText
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    const analysisText = data.choices?.[0]?.message?.content || '{}';

    let analysisData;
    try {
      analysisData = JSON.parse(analysisText);
    } catch {
      analysisData = {
        sections: {
          menuItems: [],
          pricing: analysisText,
          location: 'Unable to parse structured response',
          opportunity: 'Please review the analysis text'
        },
        leaks: [],
        totalAnnualLoss: 0,
        efficiency_score: 0,
        reportText: analysisText
      };
    }

    return new Response(
      JSON.stringify({
        success: true,
        analysis: analysisData,
        tokenUsage: data.usage?.total_tokens || 0,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'Unknown error occurred'
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
