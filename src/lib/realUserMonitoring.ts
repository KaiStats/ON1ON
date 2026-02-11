/**
 * Real User Monitoring (RUM) System
 *
 * Tracks actual user performance metrics and sends to analytics
 * Measures: LCP, FID, CLS, TTFB, custom business metrics
 */

import { supabase } from './supabase';

export interface PerformanceMetric {
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  delta?: number;
  id?: string;
  navigationType?: string;
}

export interface CustomMetric {
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  metadata?: Record<string, unknown>;
}

class RealUserMonitoring {
  private metrics: Map<string, CustomMetric> = new Map();
  private userId: string | null = null;
  private sessionId: string;
  private pageLoadTime: number;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.pageLoadTime = performance.now();
    this.initializeWebVitals();
    this.initializePerformanceObserver();
    this.trackNavigationTiming();
  }

  /**
   * Set user ID for tracking
   */
  public setUserId(userId: string): void {
    this.userId = userId;
  }

  /**
   * Start tracking a custom metric
   */
  public startMetric(name: string, metadata?: Record<string, unknown>): void {
    const startTime = performance.now();
    performance.mark(`${name}-start`);

    this.metrics.set(name, {
      name,
      startTime,
      metadata,
    });
  }

  /**
   * End tracking a custom metric
   */
  public endMetric(name: string): number | null {
    const metric = this.metrics.get(name);
    if (!metric) {
      console.warn(`Metric ${name} not found`);
      return null;
    }

    const endTime = performance.now();
    const duration = endTime - metric.startTime;

    performance.mark(`${name}-end`);
    performance.measure(name, `${name}-start`, `${name}-end`);

    metric.endTime = endTime;
    metric.duration = duration;

    this.reportCustomMetric({
      name,
      value: duration,
      rating: this.getRating(name, duration),
      delta: duration,
    });

    this.metrics.delete(name);
    return duration;
  }

  /**
   * Track a specific user action
   */
  public trackAction(action: string, metadata?: Record<string, unknown>): void {
    this.reportCustomMetric({
      name: `action:${action}`,
      value: performance.now() - this.pageLoadTime,
      rating: 'good',
      ...metadata as Record<string, unknown>,
    });
  }

  /**
   * Track API call performance
   */
  public async trackAPICall<T>(
    endpoint: string,
    apiCall: () => Promise<T>
  ): Promise<T> {
    const metricName = `api:${endpoint}`;
    this.startMetric(metricName, { endpoint });

    try {
      const result = await apiCall();
      this.endMetric(metricName);
      return result;
    } catch (error) {
      this.endMetric(metricName);
      this.reportError(endpoint, error as Error);
      throw error;
    }
  }

  /**
   * Initialize Web Vitals tracking (LCP, FID, CLS, TTFB)
   */
  private initializeWebVitals(): void {
    if (!('PerformanceObserver' in window)) {
      return;
    }

    try {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'largest-contentful-paint') {
            this.reportMetric({
              name: 'LCP',
              value: entry.startTime,
              rating: this.getLCPRating(entry.startTime),
            });
          }
        }
      });

      observer.observe({ type: 'largest-contentful-paint', buffered: true });
    } catch (error) {
      console.error('Failed to initialize Web Vitals:', error);
    }

    this.trackCLS();
    this.trackFID();
    this.trackTTFB();
  }

  /**
   * Track Cumulative Layout Shift (CLS)
   */
  private trackCLS(): void {
    if (!('PerformanceObserver' in window)) {
      return;
    }

    let clsValue = 0;

    try {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if ('hadRecentInput' in entry && !(entry as {hadRecentInput?: boolean}).hadRecentInput) {
            clsValue += (entry as {value: number}).value;
            this.reportMetric({
              name: 'CLS',
              value: clsValue,
              rating: this.getCLSRating(clsValue),
            });
          }
        }
      });

      observer.observe({ type: 'layout-shift', buffered: true });
    } catch (error) {
      console.error('Failed to track CLS:', error);
    }
  }

  /**
   * Track First Input Delay (FID)
   */
  private trackFID(): void {
    if (!('PerformanceObserver' in window)) {
      return;
    }

    try {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const fidValue = (entry as {processingStart: number}).processingStart - entry.startTime;
          this.reportMetric({
            name: 'FID',
            value: fidValue,
            rating: this.getFIDRating(fidValue),
          });
        }
      });

      observer.observe({ type: 'first-input', buffered: true });
    } catch (error) {
      console.error('Failed to track FID:', error);
    }
  }

  /**
   * Track Time to First Byte (TTFB)
   */
  private trackTTFB(): void {
    const navigationTiming = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    if (!navigationTiming) {
      return;
    }

    const ttfb = navigationTiming.responseStart - navigationTiming.requestStart;
    this.reportMetric({
      name: 'TTFB',
      value: ttfb,
      rating: this.getTTFBRating(ttfb),
    });
  }

  /**
   * Track navigation timing
   */
  private trackNavigationTiming(): void {
    window.addEventListener('load', () => {
      setTimeout(() => {
        const navigationTiming = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        if (!navigationTiming) {
          return;
        }

        this.reportMetric({
          name: 'DOM_CONTENT_LOADED',
          value: navigationTiming.domContentLoadedEventEnd - navigationTiming.fetchStart,
          rating: 'good',
        });

        this.reportMetric({
          name: 'LOAD_COMPLETE',
          value: navigationTiming.loadEventEnd - navigationTiming.fetchStart,
          rating: 'good',
        });
      }, 0);
    });
  }

  /**
   * Initialize Performance Observer for resource timing
   */
  private initializePerformanceObserver(): void {
    if (!('PerformanceObserver' in window)) {
      return;
    }

    try {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'resource') {
            const resourceTiming = entry as PerformanceResourceTiming;

            if (resourceTiming.duration > 1000) {
              this.reportMetric({
                name: 'SLOW_RESOURCE',
                value: resourceTiming.duration,
                rating: 'poor',
                metadata: {
                  url: resourceTiming.name,
                  type: resourceTiming.initiatorType,
                },
              } as PerformanceMetric);
            }
          }
        }
      });

      observer.observe({ entryTypes: ['resource'] });
    } catch (error) {
      console.error('Failed to initialize PerformanceObserver:', error);
    }
  }

  /**
   * Report metric to analytics/monitoring service
   */
  private reportMetric(metric: PerformanceMetric): void {
    console.log('[RUM]', metric.name, `${metric.value.toFixed(2)}ms`, `(${metric.rating})`);

    if (import.meta.env.MODE === 'production') {
      this.sendToAnalytics(metric);
    }
  }

  /**
   * Report custom metric
   */
  private reportCustomMetric(metric: Record<string, unknown>): void {
    console.log('[RUM Custom]', metric);

    if (import.meta.env.MODE === 'production') {
      this.sendToAnalytics(metric);
    }
  }

  /**
   * Report error
   */
  private reportError(context: string, error: Error): void {
    console.error('[RUM Error]', context, error);

    if (import.meta.env.MODE === 'production') {
      this.sendToAnalytics({
        name: 'ERROR',
        context,
        message: error.message,
        stack: error.stack,
      });
    }
  }

  /**
   * Send metrics to analytics service
   */
  private async sendToAnalytics(data: Record<string, unknown> | PerformanceMetric): Promise<void> {
    try {
      await supabase.from('performance_metrics').insert({
        session_id: this.sessionId,
        user_id: this.userId,
        metric_name: 'name' in data ? data.name : 'unknown',
        metric_value: 'value' in data ? data.value : null,
        metadata: data,
        created_at: new Date().toISOString(),
      });
    } catch (error) {
      console.warn('Failed to send RUM data:', error);
    }
  }

  /**
   * Generate session ID
   */
  private generateSessionId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Rating helpers
   */
  private getLCPRating(value: number): 'good' | 'needs-improvement' | 'poor' {
    if (value <= 2500) return 'good';
    if (value <= 4000) return 'needs-improvement';
    return 'poor';
  }

  private getCLSRating(value: number): 'good' | 'needs-improvement' | 'poor' {
    if (value <= 0.1) return 'good';
    if (value <= 0.25) return 'needs-improvement';
    return 'poor';
  }

  private getFIDRating(value: number): 'good' | 'needs-improvement' | 'poor' {
    if (value <= 100) return 'good';
    if (value <= 300) return 'needs-improvement';
    return 'poor';
  }

  private getTTFBRating(value: number): 'good' | 'needs-improvement' | 'poor' {
    if (value <= 800) return 'good';
    if (value <= 1800) return 'needs-improvement';
    return 'poor';
  }

  private getRating(name: string, value: number): 'good' | 'needs-improvement' | 'poor' {
    if (name.startsWith('api:')) {
      if (value <= 500) return 'good';
      if (value <= 1000) return 'needs-improvement';
      return 'poor';
    }

    if (value <= 1000) return 'good';
    if (value <= 3000) return 'needs-improvement';
    return 'poor';
  }
}

export const rum = new RealUserMonitoring();

export default rum;
