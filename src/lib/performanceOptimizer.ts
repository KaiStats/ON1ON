export const performanceOptimizer = {
  preloadCriticalAssets() {
    const criticalAssets = [
      '/assets/vendor-react',
      '/assets/vendor-supabase',
      '/assets/index',
    ];

    criticalAssets.forEach((asset) => {
      const link = document.createElement('link');
      link.rel = 'modulepreload';
      link.href = asset;
      document.head.appendChild(link);
    });
  },

  enableResourceHints() {
    const apiDomain = import.meta.env.VITE_SUPABASE_URL;
    if (apiDomain) {
      const preconnect = document.createElement('link');
      preconnect.rel = 'preconnect';
      preconnect.href = new URL(apiDomain).origin;
      preconnect.crossOrigin = 'anonymous';
      document.head.appendChild(preconnect);

      const dnsPrefetch = document.createElement('link');
      dnsPrefetch.rel = 'dns-prefetch';
      dnsPrefetch.href = new URL(apiDomain).origin;
      document.head.appendChild(dnsPrefetch);
    }
  },

  deferNonCriticalCSS() {
    const links = document.querySelectorAll('link[rel="stylesheet"][data-defer]');
    links.forEach((link) => {
      const htmlLink = link as HTMLLinkElement;
      htmlLink.media = 'print';
      htmlLink.onload = () => {
        htmlLink.media = 'all';
      };
    });
  },

  lazyLoadImages() {
    if ('loading' in HTMLImageElement.prototype) {
      const images = document.querySelectorAll('img[data-src]');
      images.forEach((img) => {
        const htmlImg = img as HTMLImageElement;
        htmlImg.src = htmlImg.dataset.src || '';
        htmlImg.removeAttribute('data-src');
      });
    } else {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/lazysizes@5.3.2/lazysizes.min.js';
      script.async = true;
      document.body.appendChild(script);
    }
  },

  setupServiceWorker() {
    if ('serviceWorker' in navigator && import.meta.env.PROD) {
      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('/sw.js')
          .then((registration) => {
            console.log('SW registered:', registration);
          })
          .catch((error) => {
            console.log('SW registration failed:', error);
          });
      });
    }
  },

  optimizeThirdPartyScripts() {
    const scripts = document.querySelectorAll('script[data-async]');
    scripts.forEach((script) => {
      const htmlScript = script as HTMLScriptElement;
      htmlScript.async = true;
      htmlScript.defer = true;
    });
  },

  prefetchCriticalRoutes() {
    const criticalRoutes = ['/dashboard', '/pricing', '/signup'];

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const link = entry.target as HTMLAnchorElement;
            const href = link.getAttribute('href');
            if (href && criticalRoutes.includes(href)) {
              const prefetchLink = document.createElement('link');
              prefetchLink.rel = 'prefetch';
              prefetchLink.href = href;
              document.head.appendChild(prefetchLink);
              observer.unobserve(link);
            }
          }
        });
      });

      document.querySelectorAll('a[href]').forEach((link) => {
        observer.observe(link);
      });
    }
  },

  enableResourceCompression() {
    if ('CompressionStream' in window) {
      console.log('Compression API available');
    }
  },

  monitorLongTasks() {
    if ('PerformanceObserver' in window) {
      try {
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.duration > 50) {
              console.warn('Long task detected:', {
                duration: entry.duration,
                startTime: entry.startTime,
                name: entry.name,
              });
            }
          }
        });
        observer.observe({ entryTypes: ['longtask'] });
      } catch (e) {
        console.log('Long task monitoring not supported');
      }
    }
  },

  optimizeRAF() {
    let rafId: number | null = null;
    let lastTime = 0;
    const fps = 60;
    const interval = 1000 / fps;

    return (callback: () => void) => {
      const now = performance.now();
      const delta = now - lastTime;

      if (delta >= interval) {
        lastTime = now - (delta % interval);
        callback();
      }

      if (rafId) {
        cancelAnimationFrame(rafId);
      }
      rafId = requestAnimationFrame(() => this.optimizeRAF()(callback));
    };
  },

  setupCriticalCSSInline() {
    const criticalCSS = `
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { font-family: system-ui, -apple-system, sans-serif; }
      .loading { display: flex; align-items: center; justify-content: center; min-height: 100vh; }
    `;

    const style = document.createElement('style');
    style.textContent = criticalCSS;
    document.head.insertBefore(style, document.head.firstChild);
  },

  init() {
    this.setupCriticalCSSInline();
    this.enableResourceHints();
    this.preloadCriticalAssets();
    this.setupServiceWorker();
    this.lazyLoadImages();
    this.prefetchCriticalRoutes();
    this.optimizeThirdPartyScripts();
    this.monitorLongTasks();

    if (import.meta.env.DEV) {
      console.log('🏎️ Performance optimizer initialized');
    }
  },
};

export const reportWebVitals = (onPerfEntry?: (metric: any) => void) => {
  if (onPerfEntry && onPerfEntry instanceof Function) {
    import('./webVitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
      getCLS(onPerfEntry);
      getFID(onPerfEntry);
      getFCP(onPerfEntry);
      getLCP(onPerfEntry);
      getTTFB(onPerfEntry);
    });
  }
};

export const measureComponentPerformance = (componentName: string, renderTime: number) => {
  if (import.meta.env.DEV && renderTime > 16) {
    console.warn(`⚠️ ${componentName} render exceeded 16ms:`, renderTime.toFixed(2), 'ms');
  }
};
