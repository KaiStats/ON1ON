/*
 * Diagnostic Test Endpoint for Free Scan
 *
 * Purpose: Verify edge function health and configuration
 * Usage: Call from browser console or test scripts
 */

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { getCorsHeaders } from '../_shared/cors.ts';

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
    const claudeApiKey = Deno.env.get('CLAUDE_API_KEY') || Deno.env.get('ANTHROPIC_API_KEY');
    const openaiApiKey = Deno.env.get('OPENAI_API_KEY');
    const braveApiKey = Deno.env.get('BRAVE_API_KEY') || Deno.env.get('BRAVE_SEARCH_API_KEY');
    const tavilyApiKey = Deno.env.get('TAVILY_API_KEY');

    const deploymentId = Deno.env.get('DENO_DEPLOYMENT_ID');
    const region = Deno.env.get('DENO_REGION');

    return new Response(JSON.stringify({
      success: true,
      status: 'healthy',
      environment: {
        deployment: deploymentId || 'local',
        region: region || 'unknown',
      },
      secrets: {
        claudeApiKey: claudeApiKey ? '✓ Configured' : '✗ Missing',
        openaiApiKey: openaiApiKey ? '✓ Configured' : '✗ Missing',
        braveApiKey: braveApiKey ? '✓ Configured (Optional)' : '✗ Not configured',
        tavilyApiKey: tavilyApiKey ? '✓ Configured (Optional)' : '✗ Not configured',
      },
      cors: {
        requestOrigin: origin || 'none',
        allowedOrigin: corsHeaders['Access-Control-Allow-Origin'],
        corsEnabled: true,
      },
      readiness: {
        freeScan: (claudeApiKey && openaiApiKey) ? '✓ Ready' : '✗ Not Ready - Missing API keys',
        premiumScan: (claudeApiKey && openaiApiKey) ? '✓ Ready' : '✗ Not Ready - Missing API keys',
      },
      timestamp: new Date().toISOString(),
      version: '1.0.0',
    }), {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json',
      },
    });
  } catch (error: any) {
    console.error('Diagnostic endpoint error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message || 'Diagnostic check failed',
      timestamp: new Date().toISOString(),
    }), {
      status: 500,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json',
      },
    });
  }
});
