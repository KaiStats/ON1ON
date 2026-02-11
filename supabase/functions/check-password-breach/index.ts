import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { getCorsHeaders } from '../_shared/cors.ts';

/**
 * Checks if a password has been compromised using HaveIBeenPwned API
 * Uses k-anonymity model - only sends first 5 chars of SHA-1 hash
 */
async function checkPasswordBreach(password: string): Promise<{ isBreached: boolean; count: number }> {
  try {
    // Hash the password with SHA-1
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-1', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();

    // Send only first 5 characters to API (k-anonymity)
    const prefix = hashHex.substring(0, 5);
    const suffix = hashHex.substring(5);

    // Call HaveIBeenPwned API
    const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      headers: {
        'User-Agent': 'ON1ON-Security-Check'
      }
    });

    if (!response.ok) {
      console.error('HaveIBeenPwned API error:', response.status);
      // If API fails, allow the password (fail open to not block users)
      return { isBreached: false, count: 0 };
    }

    const text = await response.text();
    const hashes = text.split('\n');

    // Check if our hash suffix is in the results
    for (const line of hashes) {
      const [hashSuffix, count] = line.split(':');
      if (hashSuffix === suffix) {
        return { isBreached: true, count: parseInt(count, 10) };
      }
    }

    return { isBreached: false, count: 0 };
  } catch (error) {
    console.error('Error checking password breach:', error);
    // Fail open - don't block users if check fails
    return { isBreached: false, count: 0 };
  }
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
    const { password } = await req.json();

    if (!password || typeof password !== 'string') {
      return new Response(
        JSON.stringify({ error: 'Password is required' }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    // Check minimum password strength requirements
    if (password.length < 8) {
      return new Response(
        JSON.stringify({
          valid: false,
          reason: 'Password must be at least 8 characters long'
        }),
        {
          status: 200,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    // Check against HaveIBeenPwned
    const { isBreached, count } = await checkPasswordBreach(password);

    if (isBreached) {
      return new Response(
        JSON.stringify({
          valid: false,
          reason: `This password has been exposed in ${count.toLocaleString()} data breaches. Please choose a different password.`,
          breachCount: count
        }),
        {
          status: 200,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    return new Response(
      JSON.stringify({ valid: true }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('Error in check-password-breach function:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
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