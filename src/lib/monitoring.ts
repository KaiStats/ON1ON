/**
 * Monitoring & Analytics Integration
 *
 * Centralized monitoring hooks for:
 * - Error tracking
 * - Performance monitoring
 * - User analytics
 * - Business metrics
 */

interface ErrorReport {
  message: string;
  stack?: string;
  componentStack?: string;
  userId?: string;
  url: string;
  userAgent: string;
  timestamp: string;
}

interface PerformanceMetric {
  name: string;
  value: number;
  unit: 'ms' | 'bytes' | 'count';
  tags?: Record<string, string>;
}

interface AnalyticsEvent {
  name: string;
  properties?: Record<string, any>;
  userId?: string;
  timestamp: string;
}

class MonitoringService {
  private isDevelopment = import.meta.env.MODE === 'development';
  private isInitialized = false;

  /**
   * Initialize monitoring services
   * Call this once in main.tsx
   */
  public init() {
    if (this.isInitialized) return;

    this.setupErrorListeners();
    this.setupPerformanceObserver();
    this.isInitialized = true;

    if (this.isDevelopment) {
      console.log('📊 Monitoring initialized (development mode)');
    }
  }

  /**
   * Setup global error listeners
   */
  private setupErrorListeners() {
    // Unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.captureError(new Error(event.reason), {
        type: 'unhandled_rejection',
        url: window.location.href,
      });
    });

    // Global errors
    window.addEventListener('error', (event) => {
      this.captureError(event.error, {
        type: 'global_error',
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
      });
    });
  }

  /**
   * Setup performance observer
   */
  private setupPerformanceObserver() {
    if ('PerformanceObserver' in window) {
      try {
        // Observe long tasks (> 50ms)
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.duration > 50) {
              this.capturePerformance({
                name: 'long_task',
                value: entry.duration,
                unit: 'ms',
                tags: {
                  type: entry.entryType,
                  name: entry.name,
                },
              });
            }
          }
        });

        observer.observe({ entryTypes: ['longtask', 'measure', 'navigation'] });
      } catch (err) {
        console.warn('Performance observer not available:', err);
      }
    }
  }

  /**
   * Capture and report an error
   */
  public captureError(error: Error, context?: Record<string, any>) {
    const report: ErrorReport = {
      message: error.message,
      stack: error.stack,
      url: window.location.href,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString(),
      ...context,
    };

    if (this.isDevelopment) {
      console.error('🚨 Error captured:', report);
    } else {
      // TODO: Send to error tracking service (Sentry, Rollbar, etc.)
      this.sendToErrorService(report);
    }
  }

  /**
   * Capture performance metric
   */
  public capturePerformance(metric: PerformanceMetric) {
    if (this.isDevelopment) {
      console.log('⚡ Performance metric:', metric);
    } else {
      // TODO: Send to performance monitoring (DataDog, New Relic, etc.)
      this.sendToPerformanceService(metric);
    }
  }

  /**
   * Track analytics event
   */
  public trackEvent(name: string, properties?: Record<string, any>) {
    const event: AnalyticsEvent = {
      name,
      properties,
      timestamp: new Date().toISOString(),
    };

    if (this.isDevelopment) {
      console.log('📈 Event tracked:', event);
    } else {
      // TODO: Send to analytics service (Mixpanel, Amplitude, etc.)
      this.sendToAnalyticsService(event);
    }
  }

  /**
   * Track page view
   */
  public trackPageView(path: string, title?: string) {
    this.trackEvent('page_view', {
      path,
      title: title || document.title,
      referrer: document.referrer,
    });
  }

  /**
   * Track user action
   */
  public trackAction(action: string, details?: Record<string, any>) {
    this.trackEvent('user_action', {
      action,
      ...details,
    });
  }

  /**
   * Track business metric
   */
  public trackBusinessMetric(metric: string, value: number, unit?: string) {
    this.trackEvent('business_metric', {
      metric,
      value,
      unit,
    });
  }

  /**
   * Send error to monitoring service
   */
  private sendToErrorService(report: ErrorReport) {
    // Example: Sentry
    // Sentry.captureException(report);

    // Example: Custom endpoint
    fetch('/api/log-error', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(report),
    }).catch(err => console.error('Failed to send error report:', err));
  }

  /**
   * Send performance metric to monitoring service
   */
  private sendToPerformanceService(metric: PerformanceMetric) {
    // Example: DataDog
    // DD_RUM.addTiming(metric.name, metric.value);

    // Example: Custom endpoint
    fetch('/api/log-performance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(metric),
    }).catch(err => console.error('Failed to send performance metric:', err));
  }

  /**
   * Send analytics event to service
   */
  private sendToAnalyticsService(event: AnalyticsEvent) {
    // Example: Mixpanel
    // mixpanel.track(event.name, event.properties);

    // Example: Google Analytics
    // gtag('event', event.name, event.properties);

    // Example: Custom endpoint
    fetch('/api/log-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    }).catch(err => console.error('Failed to send analytics event:', err));
  }
}

// Singleton instance
export const monitoring = new MonitoringService();

// Convenience functions
export const captureError = (error: Error, context?: Record<string, any>) =>
  monitoring.captureError(error, context);

export const capturePerformance = (metric: PerformanceMetric) =>
  monitoring.capturePerformance(metric);

export const trackEvent = (name: string, properties?: Record<string, any>) =>
  monitoring.trackEvent(name, properties);

export const trackPageView = (path: string, title?: string) =>
  monitoring.trackPageView(path, title);

export const trackAction = (action: string, details?: Record<string, any>) =>
  monitoring.trackAction(action, details);

export const trackBusinessMetric = (metric: string, value: number, unit?: string) =>
  monitoring.trackBusinessMetric(metric, value, unit);
