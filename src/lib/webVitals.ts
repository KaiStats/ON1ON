// Web Vitals monitoring for Core Web Vitals

export interface WebVitalsMetric {
  name: 'FCP' | 'LCP' | 'FID' | 'CLS' | 'TTFB' | 'INP';
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  delta: number;
  id: string;
}

type ReportCallback = (metric: WebVitalsMetric) => void;

const thresholds = {
  FCP: { good: 1800, poor: 3000 },
  LCP: { good: 2500, poor: 4000 },
  FID: { good: 100, poor: 300 },
  CLS: { good: 0.1, poor: 0.25 },
  TTFB: { good: 800, poor: 1800 },
  INP: { good: 200, poor: 500 }
};

function getRating(name: WebVitalsMetric['name'], value: number): WebVitalsMetric['rating'] {
  const threshold = thresholds[name];
  if (value <= threshold.good) return 'good';
  if (value <= threshold.poor) return 'needs-improvement';
  return 'poor';
}

export function reportWebVitals(onReport: ReportCallback) {
  if (typeof window === 'undefined') return;

  // First Contentful Paint
  const observeFCP = () => {
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.name === 'first-contentful-paint') {
          const metric: WebVitalsMetric = {
            name: 'FCP',
            value: entry.startTime,
            rating: getRating('FCP', entry.startTime),
            delta: entry.startTime,
            id: `fcp-${Date.now()}`
          };
          onReport(metric);
          observer.disconnect();
        }
      }
    });
    observer.observe({ entryTypes: ['paint'] });
  };

  // Largest Contentful Paint
  const observeLCP = () => {
    let lcpValue = 0;
    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const lastEntry = entries[entries.length - 1] as any;
      lcpValue = lastEntry.renderTime || lastEntry.loadTime;
    });

    observer.observe({ entryTypes: ['largest-contentful-paint'] });

    const reportLCP = () => {
      if (lcpValue) {
        const metric: WebVitalsMetric = {
          name: 'LCP',
          value: lcpValue,
          rating: getRating('LCP', lcpValue),
          delta: lcpValue,
          id: `lcp-${Date.now()}`
        };
        onReport(metric);
      }
      observer.disconnect();
    };

    ['visibilitychange', 'pagehide'].forEach((type) => {
      addEventListener(type, reportLCP, { capture: true, once: true });
    });
  };

  // First Input Delay
  const observeFID = () => {
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const fidEntry = entry as any;
        const metric: WebVitalsMetric = {
          name: 'FID',
          value: fidEntry.processingStart - fidEntry.startTime,
          rating: getRating('FID', fidEntry.processingStart - fidEntry.startTime),
          delta: fidEntry.processingStart - fidEntry.startTime,
          id: `fid-${Date.now()}`
        };
        onReport(metric);
        observer.disconnect();
      }
    });
    observer.observe({ entryTypes: ['first-input'] });
  };

  // Cumulative Layout Shift
  const observeCLS = () => {
    let clsValue = 0;
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const layoutShift = entry as any;
        if (!layoutShift.hadRecentInput) {
          clsValue += layoutShift.value;
        }
      }
    });

    observer.observe({ entryTypes: ['layout-shift'] });

    const reportCLS = () => {
      const metric: WebVitalsMetric = {
        name: 'CLS',
        value: clsValue,
        rating: getRating('CLS', clsValue),
        delta: clsValue,
        id: `cls-${Date.now()}`
      };
      onReport(metric);
      observer.disconnect();
    };

    ['visibilitychange', 'pagehide'].forEach((type) => {
      addEventListener(type, reportCLS, { capture: true, once: true });
    });
  };

  // Time to First Byte
  const observeTTFB = () => {
    const navEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    if (navEntry) {
      const ttfb = navEntry.responseStart - navEntry.requestStart;
      const metric: WebVitalsMetric = {
        name: 'TTFB',
        value: ttfb,
        rating: getRating('TTFB', ttfb),
        delta: ttfb,
        id: `ttfb-${Date.now()}`
      };
      onReport(metric);
    }
  };

  // Initialize observers
  try {
    if ('PerformanceObserver' in window) {
      observeFCP();
      observeLCP();
      observeFID();
      observeCLS();
    }
    observeTTFB();
  } catch (error) {
    console.debug('Web Vitals monitoring error:', error);
  }
}

export function logWebVitals() {
  reportWebVitals((metric) => {
    const color = metric.rating === 'good' ? '🟢' : metric.rating === 'needs-improvement' ? '🟡' : '🔴';
    console.log(`${color} ${metric.name}: ${Math.round(metric.value)}ms (${metric.rating})`);
  });
}
