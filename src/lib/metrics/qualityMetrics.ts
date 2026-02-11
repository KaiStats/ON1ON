import { supabase } from '../supabase';
import { trackSystemMetric } from './metricsService';

export interface QualityMetrics {
  crashFreeRate: number;
  avgPageLoadTime: number;
  apiErrorRate: number;
  supportTicketVolume: number;
  npsScore: number;
}

export async function getQualityMetrics(
  startDate?: Date,
  endDate?: Date
): Promise<QualityMetrics> {
  try {
    let query = supabase.from('system_metrics').select('*');

    if (startDate) {
      query = query.gte('recorded_at', startDate.toISOString());
    }
    if (endDate) {
      query = query.lte('recorded_at', endDate.toISOString());
    }

    const { data: metrics } = await query;

    const crashFreeMetrics = metrics?.filter(m => m.metric_name === 'crash_free_sessions') || [];
    const pageLoadMetrics = metrics?.filter(m => m.metric_name === 'page_load_time') || [];
    const apiErrorMetrics = metrics?.filter(m => m.metric_name === 'api_error_rate') || [];
    const supportMetrics = metrics?.filter(m => m.metric_name === 'support_tickets') || [];

    const crashFreeRate = crashFreeMetrics.length > 0
      ? crashFreeMetrics.reduce((sum, m) => sum + parseFloat(m.metric_value.toString()), 0) / crashFreeMetrics.length
      : 100;

    const avgPageLoadTime = pageLoadMetrics.length > 0
      ? pageLoadMetrics.reduce((sum, m) => sum + parseFloat(m.metric_value.toString()), 0) / pageLoadMetrics.length
      : 0;

    const apiErrorRate = apiErrorMetrics.length > 0
      ? apiErrorMetrics.reduce((sum, m) => sum + parseFloat(m.metric_value.toString()), 0) / apiErrorMetrics.length
      : 0;

    const supportTicketVolume = supportMetrics.length > 0
      ? supportMetrics.reduce((sum, m) => sum + parseFloat(m.metric_value.toString()), 0)
      : 0;

    const npsScore = await calculateNPSScore(startDate, endDate);

    return {
      crashFreeRate,
      avgPageLoadTime,
      apiErrorRate,
      supportTicketVolume,
      npsScore
    };
  } catch (error) {
    console.error('Failed to get quality metrics:', error);
    throw error;
  }
}

export async function calculateNPSScore(
  startDate?: Date,
  endDate?: Date
): Promise<number> {
  try {
    let query = supabase.from('nps_responses').select('score');

    if (startDate) {
      query = query.gte('created_at', startDate.toISOString());
    }
    if (endDate) {
      query = query.lte('created_at', endDate.toISOString());
    }

    const { data: responses } = await query;

    if (!responses || responses.length === 0) return 0;

    const promoters = responses.filter(r => r.score >= 9).length;
    const detractors = responses.filter(r => r.score <= 6).length;
    const total = responses.length;

    const nps = ((promoters - detractors) / total) * 100;

    return Math.round(nps);
  } catch (error) {
    console.error('Failed to calculate NPS score:', error);
    return 0;
  }
}

export async function trackPageLoad(loadTime: number): Promise<void> {
  await trackSystemMetric('page_load_time', loadTime, 'ms', {
    url: window.location.href,
    timestamp: new Date().toISOString()
  });
}

export async function trackAPIError(endpoint: string, statusCode: number, errorMessage: string): Promise<void> {
  await trackSystemMetric('api_error', 1, 'count', {
    endpoint,
    statusCode,
    errorMessage,
    timestamp: new Date().toISOString()
  });
}

export async function trackCrash(error: Error, componentStack?: string): Promise<void> {
  await trackSystemMetric('app_crash', 1, 'count', {
    errorMessage: error.message,
    errorStack: error.stack,
    componentStack,
    timestamp: new Date().toISOString()
  });
}

export async function calculateCrashFreeRate(days: number = 7): Promise<number> {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const [crashesResult, sessionsResult] = await Promise.all([
      supabase
        .from('system_metrics')
        .select('metric_value', { count: 'exact' })
        .eq('metric_name', 'app_crash')
        .gte('recorded_at', startDate.toISOString()),

      supabase
        .from('user_sessions')
        .select('id', { count: 'exact' })
        .gte('started_at', startDate.toISOString())
    ]);

    const crashes = crashesResult.count || 0;
    const sessions = sessionsResult.count || 0;

    if (sessions === 0) return 100;

    const crashFreeRate = ((sessions - crashes) / sessions) * 100;

    await trackSystemMetric('crash_free_sessions', crashFreeRate, 'percentage');

    return Math.round(crashFreeRate * 100) / 100;
  } catch (error) {
    console.error('Failed to calculate crash-free rate:', error);
    return 0;
  }
}

export async function calculateAPIErrorRate(days: number = 7): Promise<number> {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data: errors } = await supabase
      .from('system_metrics')
      .select('*')
      .eq('metric_name', 'api_error')
      .gte('recorded_at', startDate.toISOString());

    const { data: events } = await supabase
      .from('user_events')
      .select('id', { count: 'exact' })
      .gte('created_at', startDate.toISOString());

    const totalErrors = errors?.length || 0;
    const totalEvents = events?.length || 1;

    const errorRate = (totalErrors / totalEvents) * 100;

    await trackSystemMetric('api_error_rate', errorRate, 'percentage');

    return Math.round(errorRate * 1000) / 1000;
  } catch (error) {
    console.error('Failed to calculate API error rate:', error);
    return 0;
  }
}

export function measurePerformance(): void {
  if (typeof window === 'undefined' || !window.performance) return;

  window.addEventListener('load', () => {
    setTimeout(() => {
      const perfData = window.performance.timing;
      const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;

      if (pageLoadTime > 0) {
        trackPageLoad(pageLoadTime);
      }

      const navigation = window.performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      if (navigation) {
        trackSystemMetric('dns_lookup_time', navigation.domainLookupEnd - navigation.domainLookupStart, 'ms');
        trackSystemMetric('tcp_connect_time', navigation.connectEnd - navigation.connectStart, 'ms');
        trackSystemMetric('server_response_time', navigation.responseStart - navigation.requestStart, 'ms');
        trackSystemMetric('dom_load_time', navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart, 'ms');
      }
    }, 0);
  });
}

export interface PerformanceMetrics {
  pageLoadTime: number;
  dnsLookupTime: number;
  tcpConnectTime: number;
  serverResponseTime: number;
  domLoadTime: number;
}

export function getPerformanceMetrics(): PerformanceMetrics | null {
  if (typeof window === 'undefined' || !window.performance) return null;

  const perfData = window.performance.timing;
  const navigation = window.performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;

  if (!navigation) {
    return {
      pageLoadTime: perfData.loadEventEnd - perfData.navigationStart,
      dnsLookupTime: perfData.domainLookupEnd - perfData.domainLookupStart,
      tcpConnectTime: perfData.connectEnd - perfData.connectStart,
      serverResponseTime: perfData.responseStart - perfData.requestStart,
      domLoadTime: perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart
    };
  }

  return {
    pageLoadTime: navigation.loadEventEnd - navigation.fetchStart,
    dnsLookupTime: navigation.domainLookupEnd - navigation.domainLookupStart,
    tcpConnectTime: navigation.connectEnd - navigation.connectStart,
    serverResponseTime: navigation.responseStart - navigation.requestStart,
    domLoadTime: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart
  };
}
