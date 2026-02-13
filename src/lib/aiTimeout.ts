/**
 * AI Request Timeout Utility
 *
 * Wraps AI operations with a 30-second timeout to prevent hung requests
 * and improve user experience.
 */

const AI_TIMEOUT_MS = 30000; // 30 seconds

export class AITimeoutError extends Error {
  constructor(message: string = 'AI request timed out after 30 seconds') {
    super(message);
    this.name = 'AITimeoutError';
  }
}

/**
 * Wraps a promise with a timeout
 * @param promise The promise to wrap
 * @param timeoutMs Timeout in milliseconds (default: 30000)
 * @returns Promise that rejects if timeout is exceeded
 */
export function withAITimeout<T>(
  promise: Promise<T>,
  timeoutMs: number = AI_TIMEOUT_MS
): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(
        () => reject(new AITimeoutError()),
        timeoutMs
      )
    ),
  ]);
}

/**
 * Wraps a Supabase Edge Function call with timeout
 * @param supabase Supabase client
 * @param functionName Edge function name
 * @param body Request body
 * @param timeoutMs Timeout in milliseconds (default: 30000)
 * @returns Promise with timeout protection
 */
export async function invokeWithTimeout(
  supabase: any,
  functionName: string,
  body?: any,
  timeoutMs: number = AI_TIMEOUT_MS
) {
  return withAITimeout(
    supabase.functions.invoke(functionName, { body }),
    timeoutMs
  );
}
