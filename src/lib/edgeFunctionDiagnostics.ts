/**
 * Edge Function Call Diagnostics
 * Helps troubleshoot why edge function calls are failing
 */

import { supabase } from './supabase';

export async function testEdgeFunctionConnection() {
  const diagnostics = {
    timestamp: new Date().toISOString(),
    supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
    hasAuthSession: false,
    testResults: {} as Record<string, any>,
    errors: [] as string[],
  };

  try {
    // Check if we have an auth session
    const { data: { session } } = await supabase.auth.getSession();
    diagnostics.hasAuthSession = !!session;

    // Test a simple edge function call
    console.log('📡 Testing edge function call...');

    const startTime = Date.now();

    const { data, error } = await supabase.functions.invoke('ai-revenue-analysis', {
      body: {
        scanId: 'test-' + Date.now(),
        menuImageUrl: 'https://via.placeholder.com/300',
        interiorImageUrl: 'https://via.placeholder.com/300',
        exteriorImageUrl: 'https://via.placeholder.com/300',
      },
    });

    const duration = Date.now() - startTime;

    if (error) {
      console.error('❌ Edge function call failed:', error);
      diagnostics.errors.push(error.message || String(error));
      diagnostics.testResults['ai-revenue-analysis'] = {
        status: 'FAILED',
        error: error.message || String(error),
        duration,
      };
    } else {
      console.log('✅ Edge function call succeeded:', data);
      diagnostics.testResults['ai-revenue-analysis'] = {
        status: 'SUCCESS',
        duration,
        hasData: !!data,
      };
    }
  } catch (err) {
    console.error('❌ Diagnostic error:', err);
    diagnostics.errors.push(err instanceof Error ? err.message : String(err));
  }

  console.log('📊 Diagnostics Report:', diagnostics);
  return diagnostics;
}

/**
 * Alternative: Use fetch directly instead of supabase.functions.invoke
 * This helps isolate if the issue is with the SDK or the network
 */
export async function testDirectFetch() {
  const diagnostics = {
    timestamp: new Date().toISOString(),
    testResults: {} as Record<string, any>,
    errors: [] as string[],
  };

  try {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !anonKey) {
      throw new Error('Supabase credentials missing');
    }

    const functionUrl = `${supabaseUrl}/functions/v1/ai-revenue-analysis`;

    console.log('📡 Testing direct fetch to:', functionUrl);

    const response = await fetch(functionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${anonKey}`,
      },
      body: JSON.stringify({
        scanId: 'test-direct-' + Date.now(),
        menuImageUrl: 'https://via.placeholder.com/300',
        interiorImageUrl: 'https://via.placeholder.com/300',
        exteriorImageUrl: 'https://via.placeholder.com/300',
      }),
    });

    const data = await response.json();

    if (response.ok) {
      console.log('✅ Direct fetch succeeded');
      diagnostics.testResults['direct-fetch'] = {
        status: 'SUCCESS',
        statusCode: response.status,
        hasData: !!data,
      };
    } else {
      console.error('❌ Direct fetch returned error status:', response.status);
      diagnostics.testResults['direct-fetch'] = {
        status: 'FAILED',
        statusCode: response.status,
        error: data.error || 'Unknown error',
      };
      diagnostics.errors.push(`HTTP ${response.status}: ${data.error || 'Unknown'}`);
    }
  } catch (err) {
    console.error('❌ Direct fetch error:', err);
    diagnostics.errors.push(err instanceof Error ? err.message : String(err));
    diagnostics.testResults['direct-fetch'] = {
      status: 'ERROR',
      error: err instanceof Error ? err.message : String(err),
    };
  }

  console.log('📊 Direct Fetch Diagnostics:', diagnostics);
  return diagnostics;
}

/**
 * Run all diagnostics
 */
export async function runAllDiagnostics() {
  console.log('🚀 Starting Edge Function Diagnostics...\n');

  const results = {
    sdk: await testEdgeFunctionConnection(),
    directFetch: await testDirectFetch(),
  };

  console.log('\n📋 FINAL DIAGNOSTICS SUMMARY:');
  console.log(JSON.stringify(results, null, 2));

  return results;
}
