import { supabase } from './supabase';

export async function checkDatabaseHealth(): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from('pricing_tiers')
      .select('id')
      .limit(1)
      .maybeSingle();

    return !error;
  } catch (error) {
    console.error('Database health check failed:', error);
    return false;
  }
}

export async function waitForDatabaseRecovery(
  maxAttempts = 5,
  delayMs = 2000
): Promise<boolean> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const isHealthy = await checkDatabaseHealth();

    if (isHealthy) {
      return true;
    }

    if (attempt < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }

  return false;
}
