/**
 * Direct Edge Function Invoker
 *
 * Alternative to supabase.functions.invoke() that uses direct HTTP calls.
 * More reliable and easier to debug than the SDK method.
 */

import { validateSupabaseEnv } from './envValidation';

interface InvocationOptions {
  body?: any;
  headers?: Record<string, string>;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
}

type InvocationResult =
  | {
      data: any;
      error: null;
    }
  | {
      data: null;
      error: {
        message: string;
        status: number;
      };
    };

/**
 * Invokes an edge function directly via HTTP
 *
 * @param functionName - Name of the edge function (e.g., 'ai-revenue-analysis')
 * @param options - Request options
 * @returns Result object with data or error
 */
export async function invokeEdgeFunction(
  functionName: string,
  options: InvocationOptions = {}
): Promise<InvocationResult> {
  try {
    // Validate environment
    const envStatus = validateSupabaseEnv();
    if (!envStatus.isValid) {
      return {
        data: null,
        error: {
          message: `Configuration error: ${envStatus.errors[0]}`,
          status: 500,
        },
      };
    }

    const supabaseUrl = envStatus.supabaseUrl!;
    const anonKey = envStatus.anonKey!;

    // Build request
    const url = `${supabaseUrl}/functions/v1/${functionName}`;
    const method = options.method || 'POST';
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${anonKey}`,
      ...options.headers,
    };

    console.log(`📡 Invoking edge function: ${functionName}`, {
      url: url.substring(0, 50) + '...',
      method,
      hasBody: !!options.body,
    });

    const response = await fetch(url, {
      method,
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    // Parse response
    let responseData: any;
    const contentType = response.headers.get('content-type');

    if (contentType?.includes('application/json')) {
      responseData = await response.json();
    } else {
      responseData = await response.text();
    }

    // Handle response status
    if (!response.ok) {
      console.error(`❌ Edge function error (${response.status}):`, {
        functionName,
        status: response.status,
        error: responseData.error || responseData,
      });

      return {
        data: null,
        error: {
          message: responseData.error || `HTTP ${response.status}: ${response.statusText}`,
          status: response.status,
        },
      };
    }

    console.log(`✅ Edge function succeeded:`, {
      functionName,
      status: response.status,
      dataKeys: typeof responseData === 'object' ? Object.keys(responseData) : 'N/A',
    });

    return {
      data: responseData,
      error: null,
    };
  } catch (err) {
    console.error(`❌ Edge function invocation error:`, err);

    const errorMessage = err instanceof Error
      ? err.message
      : 'Unknown error occurred';

    return {
      data: null,
      error: {
        message: errorMessage,
        status: 0, // 0 indicates network/unknown error
      },
    };
  }
}

/**
 * Wraps edge function invocation with timeout
 */
export async function invokeEdgeFunctionWithTimeout(
  functionName: string,
  options: InvocationOptions = {},
  timeoutMs: number = 30000
): Promise<InvocationResult> {
  const timeoutPromise = new Promise<InvocationResult>((resolve) => {
    setTimeout(() => {
      resolve({
        data: null,
        error: {
          message: `Edge function call timed out after ${timeoutMs}ms`,
          status: 408, // Request Timeout
        },
      });
    }, timeoutMs);
  });

  const invocationPromise = invokeEdgeFunction(functionName, options);

  return Promise.race([invocationPromise, timeoutPromise]);
}
