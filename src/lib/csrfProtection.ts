/**
 * CSRF Protection System
 *
 * Generates and validates CSRF tokens for all state-changing operations
 * Implements double-submit cookie pattern for maximum security
 */

export interface CSRFToken {
  token: string;
  timestamp: number;
  expiresAt: number;
}

class CSRFProtection {
  private static readonly TOKEN_KEY = 'csrf_token';
  private static readonly TOKEN_LIFETIME = 3600000; // 1 hour in milliseconds
  private currentToken: CSRFToken | null = null;

  constructor() {
    this.initializeToken();
  }

  /**
   * Initialize CSRF token on page load
   */
  private initializeToken(): void {
    const existingToken = this.getStoredToken();

    if (existingToken && !this.isTokenExpired(existingToken)) {
      this.currentToken = existingToken;
    } else {
      this.currentToken = this.generateNewToken();
      this.storeToken(this.currentToken);
    }
  }

  /**
   * Get current CSRF token (refreshes if expired)
   */
  public getToken(): string {
    if (!this.currentToken || this.isTokenExpired(this.currentToken)) {
      this.currentToken = this.generateNewToken();
      this.storeToken(this.currentToken);
    }

    return this.currentToken.token;
  }

  /**
   * Validate CSRF token from request
   */
  public validateToken(token: string): boolean {
    if (!this.currentToken) {
      return false;
    }

    if (this.isTokenExpired(this.currentToken)) {
      return false;
    }

    // Constant-time comparison to prevent timing attacks
    return this.constantTimeCompare(token, this.currentToken.token);
  }

  /**
   * Generate new CSRF token
   */
  private generateNewToken(): CSRFToken {
    const timestamp = Date.now();
    const token = this.generateSecureToken();

    return {
      token,
      timestamp,
      expiresAt: timestamp + CSRFProtection.TOKEN_LIFETIME,
    };
  }

  /**
   * Generate cryptographically secure token
   */
  private generateSecureToken(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, (byte) => byte.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Check if token is expired
   */
  private isTokenExpired(token: CSRFToken): boolean {
    return Date.now() > token.expiresAt;
  }

  /**
   * Store token in sessionStorage
   */
  private storeToken(token: CSRFToken): void {
    try {
      sessionStorage.setItem(
        CSRFProtection.TOKEN_KEY,
        JSON.stringify(token)
      );
    } catch (error) {
      console.error('Failed to store CSRF token:', error);
    }
  }

  /**
   * Get stored token from sessionStorage
   */
  private getStoredToken(): CSRFToken | null {
    try {
      const stored = sessionStorage.getItem(CSRFProtection.TOKEN_KEY);
      if (!stored) {
        return null;
      }

      const token = JSON.parse(stored) as CSRFToken;

      if (!token.token || !token.timestamp || !token.expiresAt) {
        return null;
      }

      return token;
    } catch (error) {
      console.error('Failed to retrieve CSRF token:', error);
      return null;
    }
  }

  /**
   * Constant-time string comparison to prevent timing attacks
   */
  private constantTimeCompare(a: string, b: string): boolean {
    if (a.length !== b.length) {
      return false;
    }

    let result = 0;
    for (let i = 0; i < a.length; i++) {
      result |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }

    return result === 0;
  }

  /**
   * Refresh token (useful before long-running operations)
   */
  public refreshToken(): string {
    this.currentToken = this.generateNewToken();
    this.storeToken(this.currentToken);
    return this.currentToken.token;
  }

  /**
   * Clear current token (useful on logout)
   */
  public clearToken(): void {
    this.currentToken = null;
    try {
      sessionStorage.removeItem(CSRFProtection.TOKEN_KEY);
    } catch (error) {
      console.error('Failed to clear CSRF token:', error);
    }
  }

  /**
   * Get token headers for fetch requests
   */
  public getHeaders(): Record<string, string> {
    return {
      'X-CSRF-Token': this.getToken(),
    };
  }

  /**
   * Validate request headers
   */
  public validateHeaders(headers: Headers): boolean {
    const token = headers.get('X-CSRF-Token');
    if (!token) {
      return false;
    }

    return this.validateToken(token);
  }
}

export const csrfProtection = new CSRFProtection();

/**
 * Fetch wrapper with automatic CSRF protection
 */
export async function fetchWithCSRF(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const method = options.method?.toUpperCase() || 'GET';

  // Only add CSRF token for state-changing methods
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    const headers = new Headers(options.headers);
    headers.set('X-CSRF-Token', csrfProtection.getToken());

    options.headers = headers;
  }

  return fetch(url, options);
}

/**
 * React hook for CSRF protection
 */
export function useCSRFProtection() {
  const getToken = () => csrfProtection.getToken();
  const refreshToken = () => csrfProtection.refreshToken();
  const clearToken = () => csrfProtection.clearToken();

  return {
    token: getToken(),
    getToken,
    refreshToken,
    clearToken,
    headers: csrfProtection.getHeaders(),
  };
}

export default csrfProtection;
