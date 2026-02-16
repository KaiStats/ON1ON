export function getCorsHeaders(requestOrigin?: string | null): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': '*',  // Accept ALL origins
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS, PATCH',
    'Access-Control-Allow-Headers': '*',  // Accept ALL headers
    'Access-Control-Max-Age': '86400',
  };
}

export const corsHeaders = getCorsHeaders();
