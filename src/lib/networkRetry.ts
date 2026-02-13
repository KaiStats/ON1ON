interface RetryConfig {
  maxAttempts?: number;
  delayMs?: number;
  exponentialBackoff?: boolean;
  onRetry?: (attempt: number, error: Error) => void;
  shouldRetry?: (error: Error) => boolean;
}

export async function withRetry<T>(
  fn: () => Promise<T>,
  config: RetryConfig = {}
): Promise<T> {
  const {
    maxAttempts = 3,
    delayMs = 1000,
    exponentialBackoff = true,
    onRetry,
    shouldRetry = (error: Error) => {
      if (error.message.includes('network') || error.message.includes('timeout')) {
        return true;
      }
      if ('status' in error) {
        const status = (error as any).status;
        return status === 408 || status === 429 || status >= 500;
      }
      return false;
    }
  } = config;

  let lastError: Error;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      if (attempt === maxAttempts || !shouldRetry(lastError)) {
        throw lastError;
      }

      onRetry?.(attempt, lastError);

      const delay = exponentialBackoff
        ? delayMs * Math.pow(2, attempt - 1)
        : delayMs;

      await sleep(delay);
    }
  }

  throw lastError!;
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export class NetworkError extends Error {
  status?: number;
  statusText?: string;

  constructor(message: string, status?: number, statusText?: string) {
    super(message);
    this.name = 'NetworkError';
    this.status = status;
    this.statusText = statusText;
  }
}

export async function fetchWithRetry(
  url: string,
  options?: RequestInit,
  retryConfig?: RetryConfig
): Promise<Response> {
  return withRetry(async () => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new NetworkError(
          `HTTP ${response.status}: ${response.statusText}`,
          response.status,
          response.statusText
        );
      }

      return response;
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof Error && error.name === 'AbortError') {
        throw new NetworkError('Request timeout', 408, 'Timeout');
      }

      throw error;
    }
  }, retryConfig);
}

export function isNetworkError(error: unknown): boolean {
  if (error instanceof NetworkError) return true;
  if (error instanceof Error) {
    return (
      error.message.includes('network') ||
      error.message.includes('timeout') ||
      error.message.includes('fetch') ||
      error.name === 'NetworkError' ||
      error.name === 'AbortError'
    );
  }
  return false;
}

export function getRetryableStatusCodes(): number[] {
  return [408, 429, 500, 502, 503, 504];
}

export async function retryableSupabaseQuery<T>(
  queryFn: () => Promise<T>,
  retryConfig?: RetryConfig
): Promise<T> {
  return withRetry(queryFn, {
    maxAttempts: 3,
    delayMs: 1000,
    exponentialBackoff: true,
    ...retryConfig,
    shouldRetry: (error: Error) => {
      if (error.message.includes('Failed to fetch')) return true;
      if (error.message.includes('network')) return true;
      if (error.message.includes('timeout')) return true;
      return false;
    }
  });
}

export class RetryQueue {
  private queue: Array<{
    id: string;
    fn: () => Promise<any>;
    retries: number;
    maxRetries: number;
  }> = [];
  private processing = false;

  async add(
    id: string,
    fn: () => Promise<any>,
    maxRetries = 3
  ): Promise<void> {
    this.queue.push({ id, fn, retries: 0, maxRetries });
    if (!this.processing) {
      await this.process();
    }
  }

  private async process(): Promise<void> {
    if (this.processing || this.queue.length === 0) return;

    this.processing = true;

    while (this.queue.length > 0) {
      const item = this.queue[0];

      try {
        await item.fn();
        this.queue.shift();
      } catch (error) {
        item.retries++;

        if (item.retries >= item.maxRetries) {
          console.error(`Failed after ${item.maxRetries} retries:`, error);
          this.queue.shift();
        } else {
          const delay = 1000 * Math.pow(2, item.retries);
          await sleep(delay);
        }
      }
    }

    this.processing = false;
  }

  getQueueLength(): number {
    return this.queue.length;
  }

  clear(): void {
    this.queue = [];
  }
}
