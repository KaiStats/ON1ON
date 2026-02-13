/**
 * Error Monitoring Service - Fully Integrated with Sentry
 *
 * Production-ready error tracking with smart sampling, context enrichment,
 * and performance monitoring.
 */

import * as Sentry from '@sentry/react';

interface ErrorContext {
  user_id?: string;
  page?: string;
  action?: string;
  metadata?: Record<string, any>;
}

interface ErrorReport {
  message: string;
  stack?: string;
  timestamp: string;
  context?: ErrorContext;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

class ErrorMonitoringService {
  private isProduction: boolean;
  private sentryEnabled: boolean;
  private errorCount: Map<string, number> = new Map();
  private lastErrorTime: Map<string, number> = new Map();
  private readonly ERROR_THROTTLE_MS = 60000; // 1 minute
  private readonly MAX_ERRORS_PER_MINUTE = 10;

  constructor() {
    this.isProduction = import.meta.env.PROD;
    this.sentryEnabled = !!import.meta.env.VITE_SENTRY_DSN;
  }

  /**
   * Initialize error monitoring services
   */
  initialize() {
    // Set up global error handler with throttling
    window.addEventListener('error', (event) => {
      this.captureError(event.error, {
        severity: 'high',
        context: {
          page: window.location.pathname,
          action: 'global_error_handler'
        },
      });
    });

    // Set up unhandled promise rejection handler
    window.addEventListener('unhandledrejection', (event) => {
      this.captureError(new Error(event.reason), {
        severity: 'high',
        context: {
          page: window.location.pathname,
          action: 'unhandled_promise_rejection'
        },
      });
    });

    // Set up performance monitoring
    this.initializePerformanceMonitoring();

    if (!this.isProduction) {
      console.log('[Error Monitoring] Initialized with Sentry integration');
    }
  }

  /**
   * Initialize performance monitoring
   */
  private initializePerformanceMonitoring() {
    if ('PerformanceObserver' in window && this.sentryEnabled) {
      try {
        // Monitor Long Tasks (> 50ms)
        const longTaskObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.duration > 100) { // Only report tasks over 100ms
              this.addBreadcrumb(
                `Long task detected: ${entry.duration.toFixed(2)}ms`,
                'performance',
                { duration: entry.duration, startTime: entry.startTime }
              );
            }
          }
        });
        longTaskObserver.observe({ entryTypes: ['longtask'] });

        // Monitor Layout Shifts
        const clsObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if ((entry as any).hadRecentInput) continue;
            const clsValue = (entry as any).value;
            if (clsValue > 0.1) { // Significant layout shift
              this.addBreadcrumb(
                `Layout shift detected: ${clsValue.toFixed(4)}`,
                'performance',
                { value: clsValue }
              );
            }
          }
        });
        clsObserver.observe({ entryTypes: ['layout-shift'] });
      } catch (err) {
        // Performance API not fully supported
      }
    }
  }

  /**
   * Throttle errors to prevent overwhelming Sentry
   */
  private shouldThrottleError(errorKey: string): boolean {
    const now = Date.now();
    const lastTime = this.lastErrorTime.get(errorKey) || 0;
    const count = this.errorCount.get(errorKey) || 0;

    // Reset counter if more than throttle period has passed
    if (now - lastTime > this.ERROR_THROTTLE_MS) {
      this.errorCount.set(errorKey, 1);
      this.lastErrorTime.set(errorKey, now);
      return false;
    }

    // Check if we've exceeded the limit
    if (count >= this.MAX_ERRORS_PER_MINUTE) {
      return true;
    }

    this.errorCount.set(errorKey, count + 1);
    return false;
  }

  /**
   * Capture and report an error
   */
  captureError(
    error: Error | string,
    options: {
      severity?: 'low' | 'medium' | 'high' | 'critical';
      context?: ErrorContext;
    } = {}
  ) {
    const errorMessage = typeof error === 'string' ? error : error.message;
    const errorKey = `${errorMessage}:${options.context?.page || 'unknown'}`;

    // Throttle duplicate errors
    if (this.shouldThrottleError(errorKey)) {
      if (!this.isProduction) {
        console.warn('[Error Monitoring] Throttled duplicate error:', errorMessage);
      }
      return;
    }

    const errorReport: ErrorReport = {
      message: errorMessage,
      stack: typeof error === 'object' ? error.stack : undefined,
      timestamp: new Date().toISOString(),
      context: options.context,
      severity: options.severity || 'medium',
    };

    // Log to console in development
    if (!this.isProduction) {
      console.error('[Error Monitoring]', errorReport);
    }

    // Send to Sentry with enhanced context
    if (this.sentryEnabled) {
      Sentry.captureException(error, {
        level: this.mapSeverityToSentryLevel(options.severity || 'medium'),
        tags: {
          page: options.context?.page,
          action: options.context?.action,
          environment: import.meta.env.MODE,
        },
        extra: {
          ...options.context?.metadata,
          timestamp: errorReport.timestamp,
        },
      });
    }

    // Log critical and high severity errors to server
    if (options.severity === 'critical' || options.severity === 'high') {
      this.logToServer(errorReport);
    }
  }

  /**
   * Map severity to Sentry level
   */
  private mapSeverityToSentryLevel(severity: string): Sentry.SeverityLevel {
    const map: Record<string, Sentry.SeverityLevel> = {
      low: 'info',
      medium: 'warning',
      high: 'error',
      critical: 'fatal',
    };
    return map[severity] || 'error';
  }

  /**
   * Log error to server for persistent storage
   */
  private async logToServer(errorReport: ErrorReport) {
    try {
      await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/log-error`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(errorReport),
      }).catch(() => {
        // Silently fail to prevent error loops
      });
    } catch {
      // Silently fail to prevent error loops
    }
  }

  /**
   * Set user context for error tracking
   */
  setUserContext(userId: string, email?: string, metadata?: Record<string, any>) {
    if (this.sentryEnabled) {
      Sentry.setUser({
        id: userId,
        email,
        ...metadata
      });
    }

    // Store in localStorage for persistence across sessions
    localStorage.setItem('userId', userId);

    if (!this.isProduction) {
      console.log('[Error Monitoring] User context set:', { userId, email });
    }
  }

  /**
   * Clear user context (e.g., on logout)
   */
  clearUserContext() {
    if (this.sentryEnabled) {
      Sentry.setUser(null);
    }

    localStorage.removeItem('userId');

    if (!this.isProduction) {
      console.log('[Error Monitoring] User context cleared');
    }
  }

  /**
   * Capture a message (non-error event)
   */
  captureMessage(message: string, severity: 'info' | 'warning' | 'error' = 'info') {
    if (!this.isProduction) {
      console.log(`[${severity.toUpperCase()}]`, message);
    }

    if (this.sentryEnabled) {
      Sentry.captureMessage(message, severity);
    }
  }

  /**
   * Add breadcrumb for context
   */
  addBreadcrumb(message: string, category: string, data?: Record<string, any>) {
    if (this.sentryEnabled) {
      Sentry.addBreadcrumb({
        message,
        category,
        data,
        level: 'info',
        timestamp: Date.now() / 1000,
      });
    }

    if (!this.isProduction) {
      console.log(`[Breadcrumb] ${category}: ${message}`, data);
    }
  }

  /**
   * Start a performance span
   */
  startSpan(name: string, operation: string) {
    if (this.sentryEnabled && this.isProduction) {
      return Sentry.startSpan({ name, op: operation }, (span) => span);
    }
    return null;
  }

  /**
   * Track API call performance
   */
  trackAPICall(endpoint: string, method: string, duration: number, status: number) {
    this.addBreadcrumb(
      `API ${method} ${endpoint} - ${status} (${duration}ms)`,
      'http',
      { endpoint, method, duration, status }
    );

    // Alert on slow API calls
    if (duration > 5000) {
      this.captureMessage(
        `Slow API call detected: ${method} ${endpoint} took ${duration}ms`,
        'warning'
      );
    }
  }
}

// Export singleton instance
export const errorMonitoring = new ErrorMonitoringService();

// Export convenience functions
export const captureError = (error: Error | string, context?: ErrorContext) => {
  errorMonitoring.captureError(error, { context });
};

export const setUserContext = (userId: string, email?: string) => {
  errorMonitoring.setUserContext(userId, email);
};

export const clearUserContext = () => {
  errorMonitoring.clearUserContext();
};

export const captureMessage = (message: string, severity?: 'info' | 'warning' | 'error') => {
  errorMonitoring.captureMessage(message, severity);
};

export const addBreadcrumb = (message: string, category: string, data?: Record<string, any>) => {
  errorMonitoring.addBreadcrumb(message, category, data);
};
