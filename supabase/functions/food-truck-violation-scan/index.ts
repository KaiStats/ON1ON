import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import Anthropic from "npm:@anthropic-ai/sdk@0.32.1";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";
import { getCorsHeaders } from '../_shared/cors.ts';

interface ViolationScanRequest {
  photos: Array<{
    url: string;
    type: 'menu' | 'interior' | 'exterior';
  }>;
  truckInfo?: {
    name?: string;
    location?: string;
  };
}

interface DetectedViolation {
  violation_number: number;
  violation_name: string;
  confidence: number;
  evidence: string;
  severity: 'minor' | 'major' | 'critical';
  fine_amount: string;
  estimated_fix_time: string;
  estimated_fix_cost: string;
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
    const { photos, truckInfo }: ViolationScanRequest = await req.json();

    const claudeApiKey = Deno.env.get('CLAUDE_API_KEY') || Deno.env.get('ANTHROPIC_API_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!claudeApiKey) {
      throw new Error('Missing Claude API key');
    }

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Missing Supabase configuration');
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: violationTypes, error: dbError } = await supabase
      .from('violation_types')
      .select('*')
      .order('violation_number');

    if (dbError || !violationTypes) {
      throw new Error('Failed to load violation types from database');
    }

    const violations = await analyzeForViolations(photos, violationTypes, claudeApiKey);

    const totalDemerits = violations.reduce((sum, v) => {
      const violationType = violationTypes.find(vt => vt.violation_number === v.violation_number);
      return sum + (violationType?.demerit_points || 0);
    }, 0);

    const isShutdownRisk = totalDemerits >= 11;

    const totalFineCost = violations.reduce((sum, v) => {
      const costMatch = v.fine_amount.match(/\$(\d+)/);
      return sum + (costMatch ? parseInt(costMatch[1]) : 0);
    }, 0);

    const result = {
      violations,
      summary: {
        totalViolations: violations.length,
        totalDemerits,
        isShutdownRisk,
        estimatedTotalFines: totalFineCost,
        severity: isShutdownRisk ? 'critical' :
                  totalDemerits >= 7 ? 'high' :
                  totalDemerits >= 4 ? 'medium' : 'low',
      },
      timestamp: new Date().toISOString(),
    };

    return new Response(JSON.stringify(result), {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json',
      },
    });
  } catch (error: any) {
    console.error('Violation scan error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Violation scan failed' }),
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

async function compressImage(imageUrl: string): Promise<string> {
  try {
    const response = await fetch(imageUrl);
    const arrayBuffer = await response.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);
    const base64 = btoa(String.fromCharCode(...uint8Array));
    return base64;
  } catch (error) {
    console.error('Image compression error:', error);
    throw error;
  }
}

async function analyzeForViolations(
  photos: any[],
  violationTypes: any[],
  apiKey: string
): Promise<DetectedViolation[]> {
  const client = new Anthropic({ apiKey });

  const imageContents = await Promise.all(
    photos.map(async (photo) => {
      const base64 = await compressImage(photo.url);
      return {
        type: 'image' as const,
        source: {
          type: 'base64' as const,
          media_type: 'image/jpeg' as const,
          data: base64,
        },
      };
    })
  );

  const violationGuide = violationTypes.map(v =>
    `${v.violation_number}. ${v.violation_name}
Visual Indicator: ${v.visual_indicator}
Fine: ${v.fine_amount} | Demerits: ${v.demerit_points}`
  ).join('\n\n');

  const response = await client.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 3000,
    messages: [
      {
        role: 'user',
        content: [
          ...imageContents,
          {
            type: 'text',
            text: `You are a Las Vegas food truck health inspector. Analyze these photos for violations.

LAS VEGAS FOOD TRUCK VIOLATIONS REFERENCE:

${violationGuide}

Analyze the photos and identify ANY violations you can see. For each violation found, provide:
1. The violation number (1-13)
2. Your confidence level (0.0 to 1.0)
3. Specific evidence you see in the photos
4. Which photo(s) show the violation

Return JSON array:
[
  {
    "violation_number": 1,
    "confidence": 0.85,
    "evidence": "Menu board shows food items and prices but no allergen warnings visible anywhere. No 'Contains: Nuts, Dairy' text or allergy information.",
    "photos_affected": ["menu"]
  }
]

Be thorough but only report violations you can actually see evidence for. If no violations are found, return empty array [].`,
          },
        ],
      },
    ],
  });

  const textContent = response.content.find((c: any) => c.type === 'text');
  const text = textContent?.text || '[]';
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  const detectedViolations = jsonMatch ? JSON.parse(jsonMatch[0]) : [];

  return detectedViolations.map((dv: any) => {
    const violationType = violationTypes.find(vt => vt.violation_number === dv.violation_number);
    if (!violationType) return null;

    return {
      violation_number: dv.violation_number,
      violation_name: violationType.violation_name,
      confidence: dv.confidence || 0.5,
      evidence: dv.evidence || 'Detected in photos',
      severity: violationType.severity,
      fine_amount: violationType.fine_amount,
      estimated_fix_time: violationType.fix_time,
      estimated_fix_cost: violationType.fix_cost,
    };
  }).filter(Boolean);
}
