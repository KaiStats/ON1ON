export function sanitizeInput(input: string, maxLength: number = 1000): string {
  return input
    .trim()
    .slice(0, maxLength)
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '');
}

export function validateEmail(email: string): { valid: boolean; error?: string } {
  const trimmed = email.trim();

  if (!trimmed) {
    return { valid: false, error: 'Email is required' };
  }

  if (trimmed.length > 254) {
    return { valid: false, error: 'Email is too long' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) {
    return { valid: false, error: 'Invalid email format' };
  }

  const specialChars = /[<>()[\]\\,;:\s@"]/;
  const localPart = trimmed.split('@')[0];
  if (specialChars.test(localPart)) {
    return { valid: false, error: 'Email contains invalid characters' };
  }

  return { valid: true };
}

export function validatePhone(phone: string): { valid: boolean; error?: string } {
  const cleaned = phone.replace(/[\s\-()]/g, '');

  if (!cleaned) {
    return { valid: true };
  }

  if (cleaned.length < 10 || cleaned.length > 15) {
    return { valid: false, error: 'Phone number must be 10-15 digits' };
  }

  const phoneRegex = /^[+]?[\d]+$/;
  if (!phoneRegex.test(cleaned)) {
    return { valid: false, error: 'Phone number contains invalid characters' };
  }

  return { valid: true };
}

export function validateFileUpload(
  file: File,
  options: {
    maxSize?: number;
    allowedTypes?: string[];
    allowedExtensions?: string[];
  } = {}
): { valid: boolean; error?: string } {
  const {
    maxSize = 10 * 1024 * 1024,
    allowedTypes = ['image/jpeg', 'image/png', 'image/webp'],
    allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp']
  } = options;

  if (file.size > maxSize) {
    return {
      valid: false,
      error: `File size exceeds ${Math.floor(maxSize / 1024 / 1024)}MB limit`
    };
  }

  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `File type ${file.type} is not allowed`
    };
  }

  const extension = '.' + file.name.split('.').pop()?.toLowerCase();
  if (!allowedExtensions.includes(extension)) {
    return {
      valid: false,
      error: `File extension ${extension} is not allowed`
    };
  }

  if (file.name.length > 255) {
    return { valid: false, error: 'Filename is too long' };
  }

  const dangerousPatterns = /[<>:"\/\\|?*\x00-\x1f]/;
  if (dangerousPatterns.test(file.name)) {
    return { valid: false, error: 'Filename contains invalid characters' };
  }

  return { valid: true };
}

export function validateTextInput(
  text: string,
  options: {
    minLength?: number;
    maxLength?: number;
    required?: boolean;
    pattern?: RegExp;
    allowSpecialChars?: boolean;
  } = {}
): { valid: boolean; error?: string } {
  const {
    minLength = 0,
    maxLength = 1000,
    required = false,
    pattern,
    allowSpecialChars = true
  } = options;

  const trimmed = text.trim();

  if (required && !trimmed) {
    return { valid: false, error: 'This field is required' };
  }

  if (trimmed.length < minLength) {
    return { valid: false, error: `Minimum length is ${minLength} characters` };
  }

  if (trimmed.length > maxLength) {
    return { valid: false, error: `Maximum length is ${maxLength} characters` };
  }

  if (pattern && !pattern.test(trimmed)) {
    return { valid: false, error: 'Invalid format' };
  }

  if (!allowSpecialChars) {
    const specialCharsRegex = /[<>{}[\]\\\/`~!@#$%^&*()|+=;:'"]/;
    if (specialCharsRegex.test(trimmed)) {
      return { valid: false, error: 'Special characters are not allowed' };
    }
  }

  const sqlInjectionPatterns = /(union|select|insert|update|delete|drop|create|alter|exec|execute)/i;
  if (sqlInjectionPatterns.test(trimmed)) {
    return { valid: false, error: 'Input contains prohibited keywords' };
  }

  return { valid: true };
}

export class RateLimiter {
  private attempts: Map<string, number[]> = new Map();

  isAllowed(key: string, maxAttempts: number, windowMs: number): boolean {
    const now = Date.now();
    const attempts = this.attempts.get(key) || [];

    const recentAttempts = attempts.filter(time => now - time < windowMs);

    if (recentAttempts.length >= maxAttempts) {
      return false;
    }

    recentAttempts.push(now);
    this.attempts.set(key, recentAttempts);

    return true;
  }

  getRemainingAttempts(key: string, maxAttempts: number, windowMs: number): number {
    const now = Date.now();
    const attempts = this.attempts.get(key) || [];
    const recentAttempts = attempts.filter(time => now - time < windowMs);
    return Math.max(0, maxAttempts - recentAttempts.length);
  }

  reset(key: string): void {
    this.attempts.delete(key);
  }

  clear(): void {
    this.attempts.clear();
  }
}

export function preventRapidClicks(
  callback: (...args: any[]) => void,
  delayMs: number = 1000
): (...args: any[]) => void {
  let lastCall = 0;
  let timeoutId: NodeJS.Timeout | null = null;

  return (...args: any[]) => {
    const now = Date.now();

    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    if (now - lastCall >= delayMs) {
      lastCall = now;
      callback(...args);
    } else {
      timeoutId = setTimeout(() => {
        lastCall = Date.now();
        callback(...args);
      }, delayMs - (now - lastCall));
    }
  };
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  waitMs: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    timeoutId = setTimeout(() => {
      func(...args);
    }, waitMs);
  };
}

export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limitMs: number
): (...args: Parameters<T>) => void {
  let lastRun = 0;
  let timeoutId: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    const now = Date.now();

    if (now - lastRun >= limitMs) {
      lastRun = now;
      func(...args);
    } else if (!timeoutId) {
      timeoutId = setTimeout(() => {
        lastRun = Date.now();
        func(...args);
        timeoutId = null;
      }, limitMs - (now - lastRun));
    }
  };
}

export class OfflineDetector {
  private callbacks: Array<(isOnline: boolean) => void> = [];

  constructor() {
    window.addEventListener('online', () => this.notify(true));
    window.addEventListener('offline', () => this.notify(false));
  }

  isOnline(): boolean {
    return navigator.onLine;
  }

  subscribe(callback: (isOnline: boolean) => void): () => void {
    this.callbacks.push(callback);
    return () => {
      this.callbacks = this.callbacks.filter(cb => cb !== callback);
    };
  }

  private notify(isOnline: boolean): void {
    this.callbacks.forEach(callback => callback(isOnline));
  }
}

export function handleBackButton(callback: () => void): () => void {
  const handler = () => callback();

  window.addEventListener('popstate', handler);

  return () => {
    window.removeEventListener('popstate', handler);
  };
}

export function detectEmptyState<T>(
  data: T[] | null | undefined
): { isEmpty: boolean; isLoading: boolean } {
  if (data === null || data === undefined) {
    return { isEmpty: false, isLoading: true };
  }

  return { isEmpty: data.length === 0, isLoading: false };
}

export function detectMaxState(
  current: number,
  limit: number
): { isAtLimit: boolean; remaining: number; percentUsed: number } {
  return {
    isAtLimit: current >= limit,
    remaining: Math.max(0, limit - current),
    percentUsed: Math.min(100, (current / limit) * 100)
  };
}

export function sanitizeFileName(fileName: string): string {
  return fileName
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_{2,}/g, '_')
    .slice(0, 200);
}

export function validateJSON(jsonString: string): { valid: boolean; error?: string; data?: any } {
  try {
    const data = JSON.parse(jsonString);
    return { valid: true, data };
  } catch (error) {
    return { valid: false, error: (error as Error).message };
  }
}

export function escapeHTML(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

export function detectInfiniteLoop(): {
  threshold: number;
  check: (iterationCount: number) => boolean;
} {
  const threshold = 10000;

  return {
    threshold,
    check: (iterationCount: number) => {
      if (iterationCount > threshold) {
        console.error(`Possible infinite loop detected: ${iterationCount} iterations`);
        return true;
      }
      return false;
    }
  };
}