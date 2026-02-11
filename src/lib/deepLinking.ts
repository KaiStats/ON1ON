interface DeepLinkRoute {
  path: string;
  params?: Record<string, string>;
  state?: any;
}

class DeepLinkingService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = window.location.origin;
  }

  generateLink(route: DeepLinkRoute): string {
    const url = new URL(route.path, this.baseUrl);

    if (route.params) {
      Object.entries(route.params).forEach(([key, value]) => {
        url.searchParams.set(key, value);
      });
    }

    return url.toString();
  }

  parseLink(url: string): DeepLinkRoute {
    const urlObj = new URL(url);
    const params: Record<string, string> = {};

    urlObj.searchParams.forEach((value, key) => {
      params[key] = value;
    });

    return {
      path: urlObj.pathname,
      params: Object.keys(params).length > 0 ? params : undefined
    };
  }

  createReportLink(reportId: string): string {
    return this.generateLink({
      path: '/my-reports',
      params: { id: reportId }
    });
  }

  createAIAdvisorLink(section?: string): string {
    return this.generateLink({
      path: '/ai-advisor',
      params: section ? { section } : undefined
    });
  }

  createSettingsLink(tab?: string): string {
    return this.generateLink({
      path: '/settings',
      params: tab ? { tab } : undefined
    });
  }

  createBookingLink(bookingId: string): string {
    return this.generateLink({
      path: '/booking',
      params: { id: bookingId }
    });
  }

  createAlertLink(alertId: string): string {
    return this.generateLink({
      path: '/dashboard',
      params: { alert: alertId }
    });
  }

  createShareableReportLink(reportId: string, token: string): string {
    return this.generateLink({
      path: '/shared/report',
      params: { id: reportId, token }
    });
  }

  copyToClipboard(link: string): Promise<void> {
    return navigator.clipboard.writeText(link);
  }

  async share(title: string, url: string): Promise<void> {
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          url
        });
      } catch (error) {
        if (error instanceof Error && error.name !== 'AbortError') {
          throw error;
        }
      }
    } else {
      await this.copyToClipboard(url);
    }
  }

  navigateToLink(url: string, navigate: (path: string, options?: any) => void): void {
    const link = this.parseLink(url);

    if (link.params) {
      navigate(link.path, { state: { params: link.params } });
    } else {
      navigate(link.path);
    }
  }
}

export const deepLinking = new DeepLinkingService();
