const allowedOrigins = [
  'https://onion.live',
  'https://www.onion.live',
  'https://on1on.live',
  'https://www.on1on.live',
  'https://on1on.netlify.app',
  'https://on1on-production.netlify.app',
  'https://mellifluous-marigold-75814f.netlify.app',
  'http://localhost:5173',
  'http://localhost:4173',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:4173',
];

export function getCorsHeaders(requestOrigin?: string | null): Record<string, string> {
  const origin = requestOrigin && allowedOrigins.includes(requestOrigin)
    ? requestOrigin
    : '*';  // Fallback to wildcard for maximum compatibility

  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS, PATCH',
    'Access-Control-Allow-Headers': '*',  // Allow ALL headers
    'Access-Control-Max-Age': '86400',
    'Access-Control-Allow-Credentials': 'true',
  };
}

export const corsHeaders = getCorsHeaders();
