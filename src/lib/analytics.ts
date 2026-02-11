interface AnalyticsEvent {
  event: string;
  category: string;
  action: string;
  label?: string;
  value?: number;
  metadata?: Record<string, any>;
}

class Analytics {
  private static instance: Analytics;
  private scrollDepthTracked: Set<number> = new Set();
  private pageLoadTime: number = Date.now();
  private isInitialized: boolean = false;

  private constructor() {
    this.initScrollTracking();
    this.initVisibilityTracking();
  }

  static getInstance(): Analytics {
    if (!Analytics.instance) {
      Analytics.instance = new Analytics();
    }
    return Analytics.instance;
  }

  init() {
    if (this.isInitialized) return;
    this.isInitialized = true;
    this.trackPageView();
    this.trackTimeOnPage();
  }

  private trackPageView() {
    this.sendEvent({
      event: 'page_view',
      category: 'engagement',
      action: 'page_view',
      label: window.location.pathname,
      metadata: {
        referrer: document.referrer,
        timestamp: new Date().toISOString(),
        url: window.location.href,
      },
    });
  }

  private initScrollTracking() {
    let ticking = false;
    const depths = [25, 50, 75, 90, 100];

    const trackScroll = () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrolled = window.scrollY;
      const percentage = Math.round((scrolled / scrollHeight) * 100);

      depths.forEach((depth) => {
        if (percentage >= depth && !this.scrollDepthTracked.has(depth)) {
          this.scrollDepthTracked.add(depth);
          this.sendEvent({
            event: 'scroll_depth',
            category: 'engagement',
            action: 'scroll',
            label: `${depth}%`,
            value: depth,
          });
        }
      });

      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(trackScroll);
        ticking = true;
      }
    });
  }

  private initVisibilityTracking() {
    let startTime = Date.now();

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        const timeSpent = Math.round((Date.now() - startTime) / 1000);
        this.sendEvent({
          event: 'time_on_page',
          category: 'engagement',
          action: 'visibility_hidden',
          label: window.location.pathname,
          value: timeSpent,
        });
      } else {
        startTime = Date.now();
      }
    });
  }

  private trackTimeOnPage() {
    window.addEventListener('beforeunload', () => {
      const timeSpent = Math.round((Date.now() - this.pageLoadTime) / 1000);
      this.sendEvent({
        event: 'session_duration',
        category: 'engagement',
        action: 'page_exit',
        label: window.location.pathname,
        value: timeSpent,
      });
    });
  }

  trackButtonClick(buttonName: string, location: string, metadata?: Record<string, any>) {
    this.sendEvent({
      event: 'button_click',
      category: 'interaction',
      action: 'click',
      label: `${buttonName} - ${location}`,
      metadata: {
        button: buttonName,
        location,
        ...metadata,
      },
    });
  }

  trackFormStart(formName: string) {
    this.sendEvent({
      event: 'form_start',
      category: 'conversion',
      action: 'form_start',
      label: formName,
    });
  }

  trackFormSubmit(formName: string, success: boolean, metadata?: Record<string, any>) {
    this.sendEvent({
      event: success ? 'form_submit_success' : 'form_submit_error',
      category: 'conversion',
      action: 'form_submit',
      label: formName,
      metadata: {
        success,
        ...metadata,
      },
    });
  }

  trackFormFieldError(formName: string, fieldName: string, errorMessage: string) {
    this.sendEvent({
      event: 'form_field_error',
      category: 'validation',
      action: 'field_error',
      label: `${formName} - ${fieldName}`,
      metadata: {
        formName,
        fieldName,
        errorMessage,
      },
    });
  }

  trackCTAClick(ctaName: string, ctaLocation: string) {
    this.sendEvent({
      event: 'cta_click',
      category: 'conversion',
      action: 'cta_click',
      label: `${ctaName} - ${ctaLocation}`,
      metadata: {
        ctaName,
        ctaLocation,
        timestamp: new Date().toISOString(),
      },
    });
  }

  trackVideoPlay(videoName: string) {
    this.sendEvent({
      event: 'video_play',
      category: 'engagement',
      action: 'video_play',
      label: videoName,
    });
  }

  trackFAQOpen(question: string) {
    this.sendEvent({
      event: 'faq_open',
      category: 'engagement',
      action: 'faq_expand',
      label: question,
    });
  }

  trackPricingTierView(tierName: string) {
    this.sendEvent({
      event: 'pricing_tier_view',
      category: 'conversion',
      action: 'tier_view',
      label: tierName,
    });
  }

  trackCalculatorInteraction(calculatorType: string, values: Record<string, any>) {
    this.sendEvent({
      event: 'calculator_interaction',
      category: 'engagement',
      action: 'calculator_use',
      label: calculatorType,
      metadata: values,
    });
  }

  trackExitIntent(location: string) {
    this.sendEvent({
      event: 'exit_intent',
      category: 'engagement',
      action: 'exit_intent_trigger',
      label: location,
    });
  }

  trackEmailCapture(source: string, success: boolean) {
    this.sendEvent({
      event: 'email_capture',
      category: 'conversion',
      action: success ? 'email_captured' : 'email_capture_failed',
      label: source,
      metadata: {
        source,
        success,
      },
    });
  }

  trackDemoBooking(step: string, metadata?: Record<string, any>) {
    this.sendEvent({
      event: 'demo_booking',
      category: 'conversion',
      action: step,
      label: 'demo_booking_flow',
      metadata,
    });
  }

  trackScanStart(source: string) {
    this.sendEvent({
      event: 'scan_start',
      category: 'conversion',
      action: 'scan_initiated',
      label: source,
    });
  }

  trackScanComplete(scanId: string, results: Record<string, any>) {
    this.sendEvent({
      event: 'scan_complete',
      category: 'conversion',
      action: 'scan_finished',
      label: scanId,
      metadata: results,
    });
  }

  trackConversionFunnel(funnelStep: string, funnelName: string, metadata?: Record<string, any>) {
    this.sendEvent({
      event: 'funnel_step',
      category: 'conversion',
      action: funnelStep,
      label: funnelName,
      metadata: {
        step: funnelStep,
        funnel: funnelName,
        ...metadata,
      },
    });
  }

  private sendEvent(event: AnalyticsEvent) {
    console.log('[Analytics]', event);

    if (typeof window !== 'undefined') {
      if ((window as any).gtag) {
        (window as any).gtag('event', event.action, {
          event_category: event.category,
          event_label: event.label,
          value: event.value,
          ...event.metadata,
        });
      }

      if ((window as any).fbq) {
        (window as any).fbq('trackCustom', event.event, event.metadata);
      }

      if ((window as any).dataLayer) {
        (window as any).dataLayer.push({
          event: event.event,
          ...event.metadata,
        });
      }

      window.localStorage.setItem(
        'analytics_last_event',
        JSON.stringify({
          ...event,
          timestamp: new Date().toISOString(),
        })
      );
    }
  }
}

export const analytics = Analytics.getInstance();

export const trackButtonClick = (buttonName: string, location: string, metadata?: Record<string, any>) =>
  analytics.trackButtonClick(buttonName, location, metadata);

export const trackFormStart = (formName: string) => analytics.trackFormStart(formName);

export const trackFormSubmit = (formName: string, success: boolean, metadata?: Record<string, any>) =>
  analytics.trackFormSubmit(formName, success, metadata);

export const trackCTAClick = (ctaName: string, ctaLocation: string) => analytics.trackCTAClick(ctaName, ctaLocation);

export const trackFAQOpen = (question: string) => analytics.trackFAQOpen(question);

export const trackPricingTierView = (tierName: string) => analytics.trackPricingTierView(tierName);

export const trackCalculatorInteraction = (calculatorType: string, values: Record<string, any>) =>
  analytics.trackCalculatorInteraction(calculatorType, values);

export const trackExitIntent = (location: string) => analytics.trackExitIntent(location);

export const trackEmailCapture = (source: string, success: boolean) => analytics.trackEmailCapture(source, success);

export const trackDemoBooking = (step: string, metadata?: Record<string, any>) =>
  analytics.trackDemoBooking(step, metadata);

export const trackScanStart = (source: string) => analytics.trackScanStart(source);

export const trackScanComplete = (scanId: string, results: Record<string, any>) =>
  analytics.trackScanComplete(scanId, results);

export const trackConversionFunnel = (funnelStep: string, funnelName: string, metadata?: Record<string, any>) =>
  analytics.trackConversionFunnel(funnelStep, funnelName, metadata);
