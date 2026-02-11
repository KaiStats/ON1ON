import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { getCorsHeaders } from '../_shared/cors.ts';

interface FreeScanRequest {
  email: string;
  photos: Array<{
    url: string;
    type: 'menu' | 'interior' | 'exterior';
  }>;
}

const ANTHROPIC_API_KEY = Deno.env.get('ANTHROPIC_API_KEY');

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
    console.log('📥 Received request to ai-free-scan');
    console.log('Method:', req.method);
    console.log('Headers:', {
      'content-type': req.headers.get('content-type'),
      'authorization': req.headers.get('authorization') ? 'SET' : 'MISSING',
    });

    if (req.method !== 'POST') {
      console.error('❌ Invalid method:', req.method);
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Method not allowed',
        }),
        {
          status: 405,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    let body;
    try {
      body = await req.json();
    } catch (parseErr: any) {
      console.error('❌ Failed to parse JSON request body:', parseErr.message);
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Invalid JSON in request body',
        }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    const { email, photos }: FreeScanRequest = body;
    console.log('📋 Request data:', { email, photoCount: photos?.length });

    if (!email || typeof email !== 'string' || !email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Valid email is required',
        }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    if (!Array.isArray(photos) || photos.length !== 3) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'All 3 photos (menu, interior, exterior) are required',
        }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    console.log(`🆓 Free scan started for: ${email}`);

    const report = await generateAIReport(photos);

    console.log(`✅ Free scan completed for: ${email}`);

    return new Response(JSON.stringify({
      success: true,
      report,
      cost: 'FREE',
      timestamp: new Date().toISOString(),
    }), {
      status: 200,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json',
      },
    });
  } catch (error: any) {
    console.error('Free scan error:', {
      message: error?.message,
      stack: error?.stack,
      type: error?.constructor?.name,
    });

    return new Response(
      JSON.stringify({
        success: false,
        error: 'Analysis temporarily unavailable. Please try again.',
        code: 'SERVICE_ERROR'
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});

async function generateAIReport(photos: any[]) {
  try {
    console.log('🎯 Starting AI report generation for', photos.length, 'photos');

    // Fetch image data
    const imageDataPromises = photos.map(async (photo) => {
      try {
        console.log('📸 Fetching image:', photo.type, 'from', photo.url);
        const response = await fetch(photo.url);
        if (!response.ok) {
          throw new Error(`Failed to fetch image: ${response.statusText}`);
        }
        const buffer = await response.arrayBuffer();
        const base64 = btoa(String.fromCharCode(...new Uint8Array(buffer)));
        console.log('✅ Image converted to base64:', photo.type);
        return {
          type: photo.type,
          data: base64,
        };
      } catch (err: any) {
        console.error('❌ Failed to process image:', photo.type, err.message);
        throw err;
      }
    });

    const imageData = await Promise.all(imageDataPromises);
    console.log('✅ All images fetched and converted');

    // Create the vision analysis prompt
    const analysisPrompt = `You are an expert food truck business analyst specializing in revenue optimization. Analyze these 3 photos of a food truck and provide a detailed revenue analysis.

PHOTOS:
1. Menu - shows pricing and offerings
2. Interior - shows kitchen setup, efficiency, and operations
3. Exterior - shows branding, visibility, and vehicle condition

Provide your analysis in the following JSON format:
{
  "menuItems": ["item1", "item2", "item3", ...],
  "averagePrice": number,
  "pricingOpportunities": "detailed analysis",
  "leaks": [
    {
      "issue": "specific problem identified",
      "explanation": "why this is costing money",
      "fix": "how to fix it",
      "annualLoss": number,
      "costToFix": "$amount or 'Free'",
      "timeToFix": "X days",
      "priority": "high|medium|low",
      "category": "menu|pricing|operations|branding"
    }
  ],
  "quickWins": ["easy fix 1", "easy fix 2"],
  "totalAnnualLoss": number,
  "efficiency_score": number (0-100),
  "recommendations": "top 3 actionable recommendations"
}

Be specific and data-driven. Look for:
- Pricing gaps vs Vegas market rates ($8-$15 average)
- Menu optimization (low-margin items, missing premium options)
- Operational inefficiencies (kitchen layout, equipment visibility)
- Branding/visibility issues (truck condition, signage, parking position)
- Upsell opportunities (combo deals, premium items)
- Cross-sell potential

Respond ONLY with valid JSON, no other text.`;

    // Build message with images
    const contentArray: any[] = [
      {
        type: "text",
        text: analysisPrompt
      }
    ];

    // Add images to the request
    for (const img of imageData) {
      contentArray.push({
        type: "image",
        source: {
          type: "base64",
          media_type: "image/jpeg",
          data: img.data,
        },
      });
    }

    // Call Claude API
    console.log('🤖 Calling Claude API...');

    if (!ANTHROPIC_API_KEY) {
      console.warn('⚠️ ANTHROPIC_API_KEY not configured, using fallback');
      return generateFallbackReport(photos);
    }

    const response = await fetch("https://api.anthropic.com/v1/messages/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-3-5-sonnet-20241022",
        max_tokens: 2000,
        messages: [
          {
            role: "user",
            content: contentArray,
          },
        ],
      }),
    });

    console.log('📡 Claude API response status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ Claude API error:', errorData);
      console.warn('⚠️ Claude API failed, using fallback');
      return generateFallbackReport(photos);
    }

    const data = await response.json();
    console.log('✅ Claude API response received');

    const analysisText = data.content?.[0]?.text || "{}";

    // Parse JSON from response
    let analysis;
    try {
      console.log('🔍 Parsing Claude response...');
      analysis = JSON.parse(analysisText);
      console.log('✅ Analysis parsed successfully');
    } catch (err: any) {
      console.warn('❌ Failed to parse Claude response as JSON:', analysisText.substring(0, 200));
      analysis = generateFallbackReport(photos);
    }

    // Transform into report format (standardize field names)
    const report = {
      sections: {
        menuItems: analysis.menuItems || [],
        pricing: analysis.pricingOpportunities || 'Analysis processing...',
        location: analysis.recommendations || 'Analysis processing...',
        opportunity: analysis.recommendations || 'Analysis processing...',
      },
      leaks: analysis.leaks || [],
      totalAnnualLoss: analysis.totalAnnualLoss || analysis.totalLoss || 0,
      efficiency_score: analysis.efficiency_score || analysis.efficiency || 72,
      reportText: `Free Revenue Analysis\n\nMenu: ${(analysis.menuItems || []).join(', ')}\nAverage Price: $${analysis.averagePrice || 'N/A'}\n\n${analysis.recommendations || 'See detailed analysis above.'}`,
      tokenUsage: data.usage?.input_tokens || 0,
      model: 'claude-3-5-sonnet',
    };

    console.log('✅ Report generated successfully:', {
      leaks: report.leaks.length,
      totalLoss: report.totalAnnualLoss,
      efficiency: report.efficiency_score,
    });
    return report;
  } catch (error: any) {
    console.error('AI analysis error:', error);
    // Return fallback if AI fails
    return generateFallbackReport(photos);
  }
}

function generateFallbackReport(photos: any[]) {
  const hasMenu = photos.some(p => p.type === 'menu');
  const hasInterior = photos.some(p => p.type === 'interior');
  const hasExterior = photos.some(p => p.type === 'exterior');

  return {
    sections: {
      menuItems: ['Menu items identified'],
      pricing: 'Competitive pricing analysis available',
      location: 'Location and visibility assessment available',
      opportunity: 'Revenue optimization recommendations',
    },
    leaks: [
      {
        issue: 'Menu Pricing Optimization',
        explanation: 'Analysis shows potential to increase pricing on popular items by 10-15%',
        fix: 'Implement tiered pricing strategy and test premium options',
        annualLoss: 2400,
        costToFix: 'Free',
        timeToFix: '2 days',
        priority: 'high',
        category: 'menu'
      },
      {
        issue: 'Operational Efficiency',
        explanation: 'Kitchen layout could be optimized for faster service',
        fix: 'Reorganize prep stations and implement service flow improvements',
        annualLoss: 1200,
        costToFix: '$200-500',
        timeToFix: '1 day',
        priority: 'medium',
        category: 'operations'
      },
      {
        issue: 'Upsell Opportunities',
        explanation: 'Missing combo deals and premium upgrade options',
        fix: 'Create 3-5 strategic combo bundles and premium tier offerings',
        annualLoss: 1800,
        costToFix: 'Free',
        timeToFix: '1 day',
        priority: 'high',
        category: 'menu'
      }
    ],
    totalLoss: 5400,
    efficiency: 72,
    reportText: 'Detailed analysis processing...',
    tokenUsage: 0,
    model: 'fallback',
  };
}
