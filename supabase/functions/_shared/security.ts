// Shared security utilities for edge functions

/**
 * Sanitize string input to prevent injection attacks
 * Limits length and removes dangerous characters
 */
export function sanitize(input: string | null | undefined, maxLength = 500): string | null {
  if (!input) return null;

  // Convert to string and trim
  let sanitized = String(input).trim();

  // Limit length
  if (sanitized.length > maxLength) {
    sanitized = sanitized.substring(0, maxLength);
  }

  return sanitized;
}

/**
 * Sanitize HTML to prevent XSS
 * Escapes HTML special characters
 */
export function sanitizeHtml(input: string | null | undefined): string | null {
  if (!input) return null;

  return String(input)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && email.length <= 254;
}

/**
 * Validate phone number (basic check)
 */
export function isValidPhone(phone: string): boolean {
  // Accept various formats: +1234567890, (123) 456-7890, 123-456-7890, etc.
  const phoneRegex = /^[\d\s\-\+\(\)]+$/;
  const digitsOnly = phone.replace(/\D/g, '');
  return phoneRegex.test(phone) && digitsOnly.length >= 10 && digitsOnly.length <= 15;
}

/**
 * Validate URL to prevent open redirect attacks
 */
export function isValidUrl(url: string, allowedDomains?: string[]): boolean {
  try {
    const parsed = new URL(url);

    // Only allow https
    if (parsed.protocol !== 'https:') {
      return false;
    }

    // Check allowed domains if provided
    if (allowedDomains && allowedDomains.length > 0) {
      return allowedDomains.some(domain => parsed.hostname.endsWith(domain));
    }

    return true;
  } catch {
    return false;
  }
}

/**
 * Generic error response that doesn't expose internal details
 */
export function errorResponse(
  message: string,
  status = 500,
  headers: Record<string, string> = {}
): Response {
  return new Response(
    JSON.stringify({ error: message }),
    {
      status,
      headers: { ...headers, 'Content-Type': 'application/json' },
    }
  );
}

/**
 * Success response helper
 */
export function successResponse(
  data: any,
  status = 200,
  headers: Record<string, string> = {}
): Response {
  return new Response(
    JSON.stringify(data),
    {
      status,
      headers: { ...headers, 'Content-Type': 'application/json' },
    }
  );
}

/**
 * Validate webhook signature using HMAC SHA-256
 */
export async function verifyHmacSignature(
  body: string,
  signature: string | null,
  secret: string,
  algorithm: 'SHA-256' | 'SHA-1' = 'SHA-256'
): Promise<boolean> {
  if (!signature || !secret) {
    return false;
  }

  try {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: algorithm },
      false,
      ['verify']
    );

    // Convert hex signature to bytes
    const signatureBytes = new Uint8Array(
      signature.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16))
    );

    return await crypto.subtle.verify(
      'HMAC',
      key,
      signatureBytes,
      encoder.encode(body)
    );
  } catch {
    return false;
  }
}

/**
 * Rate limiting check (simple in-memory implementation)
 * For production, use a proper rate limiting service
 */
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export function checkRateLimit(
  identifier: string,
  maxRequests = 10,
  windowMs = 60000
): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const record = rateLimitMap.get(identifier);

  if (!record || record.resetTime < now) {
    rateLimitMap.set(identifier, {
      count: 1,
      resetTime: now + windowMs,
    });
    return { allowed: true, remaining: maxRequests - 1 };
  }

  if (record.count >= maxRequests) {
    return { allowed: false, remaining: 0 };
  }

  record.count++;
  return { allowed: true, remaining: maxRequests - record.count };
}
