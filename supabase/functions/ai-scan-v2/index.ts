import "jsr:@supabase/functions-js/edge-runtime.d.ts";

Deno.serve(async (req: Request) => {
  // ULTRA-PERMISSIVE CORS
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': '*',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Max-Age': '86400',
  };

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const body = await req.json();
    console.log('🔍 Scan started:', body.scanId);

    // Return template analysis
    const result = {
      success: true,
      report: { executive_summary: 'Analysis complete' },
      analysis: 'Your truck has revenue optimization opportunities.',
      opportunities: [
        { id: 1, title: 'Premium Pricing', description: 'Increase prices 15%', impact: '$2,400/month', effort: 'Low', timeline: 'Immediate' },
        { id: 2, title: 'Menu Optimization', description: 'Add combo deals', impact: '$1,800/month', effort: 'Low', timeline: '1 week' }
      ],
      efficiencyScore: 72,
      timestamp: new Date().toISOString()
    };

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ success: false, error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
