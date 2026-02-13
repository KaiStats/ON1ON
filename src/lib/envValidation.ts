/**
 * Environment Variable Validation Utility
 * Provides consistent checking for required env vars across all edge function calls
 */

export interface EnvCheckResult {
  isValid: boolean;
  supabaseUrl: string | null;
  anonKey: string | null;
  errors: string[];
}

/**
 * Validates that required Supabase environment variables are set
 * Logs detailed diagnostics for debugging
 */
export function validateSupabaseEnv(): EnvCheckResult {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  const errors: string[] = [];

  if (!supabaseUrl) {
    errors.push('VITE_SUPABASE_URL is not set');
  } else if (!supabaseUrl.startsWith('https://')) {
    errors.push('VITE_SUPABASE_URL must start with https://');
  } else if (supabaseUrl.endsWith('/')) {
    errors.push('VITE_SUPABASE_URL should not have a trailing slash');
  }

  if (!anonKey) {
    errors.push('VITE_SUPABASE_ANON_KEY is not set');
  } else if (!anonKey.startsWith('eyJ')) {
    errors.push('VITE_SUPABASE_ANON_KEY appears to be invalid (should be a JWT starting with eyJ)');
  } else if (anonKey.length < 100) {
    errors.push('VITE_SUPABASE_ANON_KEY appears to be too short (valid keys are 100+ characters)');
  }

  const isValid = errors.length === 0;

  if (import.meta.env.DEV) {
    console.log('🔍 Environment Validation:', {
      isValid,
      supabaseUrl: supabaseUrl ? supabaseUrl.substring(0, 30) + '...' : 'MISSING',
      anonKey: anonKey ? anonKey.substring(0, 10) + '...' : 'MISSING',
      errors: isValid ? ['None'] : errors,
    });
  }

  return {
    isValid,
    supabaseUrl: supabaseUrl || null,
    anonKey: anonKey || null,
    errors,
  };
}

/**
 * Gets the error message to display to users
 */
export function getEnvErrorMessage(result: EnvCheckResult): string {
  if (result.isValid) {
    return '';
  }

  if (!result.supabaseUrl && !result.anonKey) {
    return 'Configuration error: Supabase credentials not found. Please contact support.';
  }

  if (!result.supabaseUrl) {
    return 'Configuration error: Supabase URL not found. Please contact support.';
  }

  if (!result.anonKey) {
    return 'Configuration error: Supabase API key not found. Please contact support.';
  }

  return `Configuration error: ${result.errors[0]}. Please contact support.`;
}

/**
 * Validates env vars and throws if invalid
 * Use this for critical operations
 */
export function requireSupabaseEnv(): { supabaseUrl: string; anonKey: string } {
  const result = validateSupabaseEnv();

  if (!result.isValid) {
    throw new Error(getEnvErrorMessage(result));
  }

  return {
    supabaseUrl: result.supabaseUrl!,
    anonKey: result.anonKey!,
  };
}
