interface PerformanceMetric {
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  timestamp: number;
}

class PerformanceTracker {
  private metrics: Map<string, PerformanceMetric> = new Map();
  private observers: PerformanceObserver[] = [];

  constructor() {
    if (typeof window === 'undefined') return;
    this.initializeObservers();
  }

  private initializeObservers() {
    try {
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1] as PerformanceEntry & { renderTime?: number; loadTime?: number };
        const value = lastEntry.renderTime || lastEntry.loadTime || 0;

        this.recordMetric('LCP', value, this.getLCPRating(value));
      });
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
      this.observers.push(lcpObserver);
    } catch {}

    try {
      const fidObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          const value = entry.processingStart - entry.startTime;
          this.recordMetric('FID', value, this.getFIDRating(value));
        });
      });
      fidObserver.observe({ entryTypes: ['first-input'] });
      this.observers.push(fidObserver);
    } catch {}

    try {
      const clsObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        let clsValue = 0;
        entries.forEach((entry: any) => {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
          }
        });
        this.recordMetric('CLS', clsValue, this.getCLSRating(clsValue));
      });
      clsObserver.observe({ entryTypes: ['layout-shift'] });
      this.observers.push(clsObserver);
    } catch {}

    if ('PerformanceNavigationTiming' in window) {
      window.addEventListener('load', () => {
        setTimeout(() => {
          const perfData = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
          if (perfData) {
            const ttfb = perfData.responseStart - perfData.requestStart;
            this.recordMetric('TTFB', ttfb, this.getTTFBRating(ttfb));

            const fcp = performance.getEntriesByName('first-contentful-paint')[0];
            if (fcp) {
              this.recordMetric('FCP', fcp.startTime, this.getFCPRating(fcp.startTime));
            }
          }
        }, 0);
      });
    }
  }

  private getLCPRating(value: number): 'good' | 'needs-improvement' | 'poor' {
    if (value <= 2500) return 'good';
    if (value <= 4000) return 'needs-improvement';
    return 'poor';
  }

  private getFIDRating(value: number): 'good' | 'needs-improvement' | 'poor' {
    if (value <= 100) return 'good';
    if (value <= 300) return 'needs-improvement';
    return 'poor';
  }

  private getCLSRating(value: number): 'good' | 'needs-improvement' | 'poor' {
    if (value <= 0.1) return 'good';
    if (value <= 0.25) return 'needs-improvement';
    return 'poor';
  }

  private getTTFBRating(value: number): 'good' | 'needs-improvement' | 'poor' {
    if (value <= 800) return 'good';
    if (value <= 1800) return 'needs-improvement';
    return 'poor';
  }

  private getFCPRating(value: number): 'good' | 'needs-improvement' | 'poor' {
    if (value <= 1800) return 'good';
    if (value <= 3000) return 'needs-improvement';
    return 'poor';
  }

  private recordMetric(name: string, value: number, rating: 'good' | 'needs-improvement' | 'poor') {
    const metric: PerformanceMetric = {
      name,
      value,
      rating,
      timestamp: Date.now(),
    };

    this.metrics.set(name, metric);

    if (import.meta.env.PROD) {
      this.sendMetricToAnalytics(metric);
    }
  }

  private async sendMetricToAnalytics(metric: PerformanceMetric) {
    try {
      if (navigator.sendBeacon) {
        const data = JSON.stringify({
          metric: metric.name,
          value: metric.value,
          rating: metric.rating,
          url: window.location.href,
          userAgent: navigator.userAgent,
        });

        navigator.sendBeacon('/api/analytics/performance', data);
      }
    } catch (error) {
      console.error('Failed to send performance metric:', error);
    }
  }

  public getMetric(name: string): PerformanceMetric | undefined {
    return this.metrics.get(name);
  }

  public getAllMetrics(): PerformanceMetric[] {
    return Array.from(this.metrics.values());
  }

  public getScore(): number {
    const metrics = this.getAllMetrics();
    if (metrics.length === 0) return 0;

    const scores = metrics.map(m => {
      if (m.rating === 'good') return 100;
      if (m.rating === 'needs-improvement') return 50;
      return 0;
    });

    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  }

  public cleanup() {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
    this.metrics.clear();
  }
}

export const performanceTracker = new PerformanceTracker();

export function measureRenderTime(componentName: string): () => void {
  const startTime = performance.now();

  return () => {
    const endTime = performance.now();
    const duration = endTime - startTime;

    if (duration > 16.67) {
      console.warn(`[Performance] ${componentName} took ${duration.toFixed(2)}ms to render (>16.67ms)`);
    }

    if (import.meta.env.DEV) {
      console.log(`[Performance] ${componentName}: ${duration.toFixed(2)}ms`);
    }
  };
}

export function measureAsyncOperation<T>(
  operationName: string,
  operation: () => Promise<T>
): Promise<T> {
  const startTime = performance.now();

  return operation().then(result => {
    const endTime = performance.now();
    const duration = endTime - startTime;

    if (import.meta.env.DEV) {
      console.log(`[Performance] ${operationName}: ${duration.toFixed(2)}ms`);
    }

    return result;
  });
}

export function trackComponentMount(componentName: string) {
  return () => {
    console.log(`[Lifecycle] ${componentName} mounted`);
  };
}

export function trackComponentUnmount(componentName: string) {
  return () => {
    console.log(`[Lifecycle] ${componentName} unmounted`);
  };
}
