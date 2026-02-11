interface PerformanceMetric {
  name: string;
  value: number;
  timestamp: number;
  category: 'page-load' | 'navigation' | 'api' | 'database' | 'render' | 'upload';
  target: number;
  status: 'good' | 'needs-improvement' | 'poor';
}

interface PerformanceBudget {
  metric: string;
  target: number;
  warning: number;
  critical: number;
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private maxMetrics = 1000;
  private observers: PerformanceObserver[] = [];

  private budgets: PerformanceBudget[] = [
    { metric: 'initial-load', target: 2000, warning: 3000, critical: 5000 },
    { metric: 'navigation', target: 300, warning: 500, critical: 1000 },
    { metric: 'search', target: 500, warning: 750, critical: 1500 },
    { metric: 'form-submit', target: 1000, warning: 1500, critical: 3000 },
    { metric: 'api-response', target: 400, warning: 800, critical: 2000 },
    { metric: 'database-query', target: 200, warning: 400, critical: 1000 }
  ];

  constructor() {
    this.initializeObservers();
    this.trackPageLoad();
  }

  private initializeObservers(): void {
    if (typeof window === 'undefined' || !window.PerformanceObserver) {
      return;
    }

    try {
      const navObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'navigation') {
            const navEntry = entry as PerformanceNavigationTiming;
            this.recordMetric({
              name: 'page-load',
              value: navEntry.loadEventEnd - navEntry.fetchStart,
              category: 'page-load',
              target: 2000
            });

            this.recordMetric({
              name: 'dom-interactive',
              value: navEntry.domInteractive - navEntry.fetchStart,
              category: 'page-load',
              target: 1500
            });

            this.recordMetric({
              name: 'first-contentful-paint',
              value: navEntry.domContentLoadedEventEnd - navEntry.fetchStart,
              category: 'page-load',
              target: 1000
            });
          }
        }
      });

      navObserver.observe({ entryTypes: ['navigation'] });
      this.observers.push(navObserver);

      const resourceObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const resource = entry as PerformanceResourceTiming;
          if (resource.initiatorType === 'fetch' || resource.initiatorType === 'xmlhttprequest') {
            this.recordMetric({
              name: `api-${resource.name.split('/').pop() || 'unknown'}`,
              value: resource.responseEnd - resource.fetchStart,
              category: 'api',
              target: 400
            });
          }
        }
      });

      resourceObserver.observe({ entryTypes: ['resource'] });
      this.observers.push(resourceObserver);
    } catch (error) {
      console.debug('Performance observers not supported:', error);
    }
  }

  private trackPageLoad(): void {
    if (typeof window === 'undefined') return;

    window.addEventListener('load', () => {
      const perfData = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      if (perfData) {
        const loadTime = perfData.loadEventEnd - perfData.fetchStart;
        this.recordMetric({
          name: 'initial-load',
          value: loadTime,
          category: 'page-load',
          target: 2000
        });
      }
    });
  }

  recordMetric(metric: Omit<PerformanceMetric, 'timestamp' | 'status'>): void {
    const status = this.getStatus(metric.value, metric.target);

    const fullMetric: PerformanceMetric = {
      ...metric,
      timestamp: Date.now(),
      status
    };

    this.metrics.push(fullMetric);

    if (this.metrics.length > this.maxMetrics) {
      this.metrics.shift();
    }

    if (status === 'poor') {
      console.warn(`⚠️ Performance issue: ${metric.name} took ${metric.value}ms (target: ${metric.target}ms)`);
    }
  }

  private getStatus(value: number, target: number): 'good' | 'needs-improvement' | 'poor' {
    if (value <= target) return 'good';
    if (value <= target * 1.5) return 'needs-improvement';
    return 'poor';
  }

  startMeasure(name: string): () => void {
    const startTime = performance.now();
    return () => {
      const duration = performance.now() - startTime;
      return duration;
    };
  }

  async measureAsync<T>(
    name: string,
    category: PerformanceMetric['category'],
    target: number,
    fn: () => Promise<T>
  ): Promise<T> {
    const start = performance.now();
    try {
      const result = await fn();
      const duration = performance.now() - start;
      this.recordMetric({ name, value: duration, category, target });
      return result;
    } catch (error) {
      const duration = performance.now() - start;
      this.recordMetric({
        name: `${name}-error`,
        value: duration,
        category,
        target
      });
      throw error;
    }
  }

  measureSync<T>(
    name: string,
    category: PerformanceMetric['category'],
    target: number,
    fn: () => T
  ): T {
    const start = performance.now();
    try {
      const result = fn();
      const duration = performance.now() - start;
      this.recordMetric({ name, value: duration, category, target });
      return result;
    } catch (error) {
      const duration = performance.now() - start;
      this.recordMetric({
        name: `${name}-error`,
        value: duration,
        category,
        target
      });
      throw error;
    }
  }

  getMetrics(category?: PerformanceMetric['category']): PerformanceMetric[] {
    if (category) {
      return this.metrics.filter(m => m.category === category);
    }
    return [...this.metrics];
  }

  getAverageMetric(name: string): number {
    const filtered = this.metrics.filter(m => m.name === name);
    if (filtered.length === 0) return 0;
    const sum = filtered.reduce((acc, m) => acc + m.value, 0);
    return sum / filtered.length;
  }

  getPercentile(name: string, percentile: number): number {
    const filtered = this.metrics.filter(m => m.name === name).map(m => m.value).sort((a, b) => a - b);
    if (filtered.length === 0) return 0;
    const index = Math.ceil((percentile / 100) * filtered.length) - 1;
    return filtered[index] || 0;
  }

  getSummary(): {
    total: number;
    good: number;
    needsImprovement: number;
    poor: number;
    byCategory: Record<string, { count: number; avgDuration: number }>;
  } {
    const summary = {
      total: this.metrics.length,
      good: this.metrics.filter(m => m.status === 'good').length,
      needsImprovement: this.metrics.filter(m => m.status === 'needs-improvement').length,
      poor: this.metrics.filter(m => m.status === 'poor').length,
      byCategory: {} as Record<string, { count: number; avgDuration: number }>
    };

    for (const category of ['page-load', 'navigation', 'api', 'database', 'render', 'upload'] as const) {
      const categoryMetrics = this.metrics.filter(m => m.category === category);
      if (categoryMetrics.length > 0) {
        const avgDuration = categoryMetrics.reduce((sum, m) => sum + m.value, 0) / categoryMetrics.length;
        summary.byCategory[category] = {
          count: categoryMetrics.length,
          avgDuration: Math.round(avgDuration)
        };
      }
    }

    return summary;
  }

  checkBudgets(): Array<{ metric: string; value: number; budget: number; status: 'ok' | 'warning' | 'critical' }> {
    const results = [];

    for (const budget of this.budgets) {
      const avg = this.getAverageMetric(budget.metric);
      const p95 = this.getPercentile(budget.metric, 95);
      const value = Math.max(avg, p95);

      let status: 'ok' | 'warning' | 'critical' = 'ok';
      if (value >= budget.critical) {
        status = 'critical';
      } else if (value >= budget.warning) {
        status = 'warning';
      }

      results.push({
        metric: budget.metric,
        value: Math.round(value),
        budget: budget.target,
        status
      });
    }

    return results;
  }

  clear(): void {
    this.metrics = [];
  }

  disconnect(): void {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
  }
}

export const performanceMonitor = new PerformanceMonitor();

export function withPerformanceTracking<T>(
  name: string,
  category: PerformanceMetric['category'],
  target: number
) {
  return function (
    _target: any,
    _propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      return performanceMonitor.measureAsync(
        name,
        category,
        target,
        () => originalMethod.apply(this, args)
      );
    };

    return descriptor;
  };
}
