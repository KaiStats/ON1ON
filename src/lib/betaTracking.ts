import { supabase } from './supabase';

interface BetaFeatureTrackingParams {
  featureName: string;
  action: string;
  success?: boolean;
  durationMs?: number;
  metadata?: Record<string, unknown>;
}

interface BetaFeedbackParams {
  feedbackType: 'feature_request' | 'improvement' | 'praise' | 'complaint' | 'general';
  title: string;
  description: string;
  category?: string;
  pageUrl?: string;
  screenshotUrl?: string;
}

interface BetaBugReportParams {
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  stepsToReproduce?: string[];
  expectedBehavior?: string;
  actualBehavior?: string;
  pageUrl?: string;
  errorStack?: string;
}

interface SessionTrackingParams {
  sessionId: string;
  pagesVisited?: string[];
  featuresUsed?: string[];
  errorsEncountered?: number;
  satisfactionRating?: number;
  exitSurvey?: Record<string, unknown>;
}

class BetaTracking {
  private sessionId: string;
  private startTime: number;
  private pagesVisited: Set<string>;
  private featuresUsed: Set<string>;
  private errorsCount: number;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.startTime = Date.now();
    this.pagesVisited = new Set();
    this.featuresUsed = new Set();
    this.errorsCount = 0;

    this.trackPageView(window.location.pathname);
    this.setupErrorTracking();
    this.setupBeforeUnload();
  }

  private generateSessionId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private setupErrorTracking(): void {
    window.addEventListener('error', (event) => {
      this.errorsCount++;
      this.trackBugReport({
        title: `Uncaught Error: ${event.message}`,
        description: `Error occurred in ${event.filename} at line ${event.lineno}:${event.colno}`,
        severity: 'medium',
        pageUrl: window.location.href,
        errorStack: event.error?.stack,
      });
    });

    window.addEventListener('unhandledrejection', (event) => {
      this.errorsCount++;
      this.trackBugReport({
        title: 'Unhandled Promise Rejection',
        description: event.reason?.message || String(event.reason),
        severity: 'medium',
        pageUrl: window.location.href,
        errorStack: event.reason?.stack,
      });
    });
  }

  private setupBeforeUnload(): void {
    window.addEventListener('beforeunload', () => {
      this.endSession();
    });
  }

  trackPageView(path: string): void {
    this.pagesVisited.add(path);
  }

  async trackFeature(params: BetaFeatureTrackingParams): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    this.featuresUsed.add(params.featureName);

    try {
      const { error } = await supabase.from('beta_feature_tracking').insert({
        user_id: user.id,
        feature_name: params.featureName,
        action: params.action,
        success: params.success ?? true,
        duration_ms: params.durationMs,
        metadata: params.metadata || {},
        session_id: this.sessionId,
      });

      if (error) throw error;
    } catch (error) {
      console.error('Failed to track feature:', error);
    }
  }

  async submitFeedback(params: BetaFeedbackParams): Promise<boolean> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    try {
      const { error } = await supabase.from('beta_feedback').insert({
        user_id: user.id,
        feedback_type: params.feedbackType,
        title: params.title,
        description: params.description,
        category: params.category,
        page_url: params.pageUrl || window.location.href,
        user_agent: navigator.userAgent,
        screenshot_url: params.screenshotUrl,
      });

      if (error) throw error;

      await supabase
        .from('beta_testers')
        .update({
          total_feedback_submitted: supabase.raw('total_feedback_submitted + 1'),
          last_active_at: new Date().toISOString()
        })
        .eq('user_id', user.id);

      return true;
    } catch (error) {
      console.error('Failed to submit feedback:', error);
      return false;
    }
  }

  async trackBugReport(params: BetaBugReportParams): Promise<boolean> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    try {
      const { error } = await supabase.from('beta_bug_reports').insert({
        user_id: user.id,
        title: params.title,
        description: params.description,
        severity: params.severity,
        steps_to_reproduce: params.stepsToReproduce || [],
        expected_behavior: params.expectedBehavior,
        actual_behavior: params.actualBehavior,
        browser: this.getBrowserInfo(),
        os: this.getOSInfo(),
        device_type: this.getDeviceType(),
        page_url: params.pageUrl || window.location.href,
        error_stack: params.errorStack,
      });

      if (error) throw error;

      await supabase
        .from('beta_testers')
        .update({
          total_bugs_reported: supabase.raw('total_bugs_reported + 1'),
          last_active_at: new Date().toISOString()
        })
        .eq('user_id', user.id);

      return true;
    } catch (error) {
      console.error('Failed to track bug report:', error);
      return false;
    }
  }

  async endSession(params?: SessionTrackingParams): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const durationSeconds = Math.floor((Date.now() - this.startTime) / 1000);

    try {
      await supabase.from('beta_session_analytics').insert({
        user_id: user.id,
        session_id: this.sessionId,
        started_at: new Date(this.startTime).toISOString(),
        ended_at: new Date().toISOString(),
        duration_seconds: durationSeconds,
        pages_visited: Array.from(this.pagesVisited),
        features_used: Array.from(this.featuresUsed),
        errors_encountered: this.errorsCount,
        satisfaction_rating: params?.satisfactionRating,
        exit_survey: params?.exitSurvey || {},
        browser: this.getBrowserInfo(),
        os: this.getOSInfo(),
        device_type: this.getDeviceType(),
        viewport_width: window.innerWidth,
        viewport_height: window.innerHeight,
        connection_type: (navigator as any).connection?.effectiveType || 'unknown',
      });

      await supabase
        .from('beta_testers')
        .update({
          total_sessions: supabase.raw('total_sessions + 1'),
          last_active_at: new Date().toISOString()
        })
        .eq('user_id', user.id);
    } catch (error) {
      console.error('Failed to end session:', error);
    }
  }

  private getBrowserInfo(): string {
    const ua = navigator.userAgent;
    if (ua.includes('Chrome')) return 'Chrome';
    if (ua.includes('Firefox')) return 'Firefox';
    if (ua.includes('Safari')) return 'Safari';
    if (ua.includes('Edge')) return 'Edge';
    return 'Unknown';
  }

  private getOSInfo(): string {
    const ua = navigator.userAgent;
    if (ua.includes('Win')) return 'Windows';
    if (ua.includes('Mac')) return 'MacOS';
    if (ua.includes('Linux')) return 'Linux';
    if (ua.includes('Android')) return 'Android';
    if (ua.includes('iOS')) return 'iOS';
    return 'Unknown';
  }

  private getDeviceType(): string {
    const width = window.innerWidth;
    if (width < 768) return 'mobile';
    if (width < 1024) return 'tablet';
    return 'desktop';
  }
}

export const betaTracking = new BetaTracking();

export async function getBetaProgramStats() {
  try {
    const { data, error } = await supabase.rpc('get_beta_program_stats');
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Failed to get beta program stats:', error);
    return null;
  }
}

export async function updateBetaTesterSatisfaction(
  satisfactionScore: number,
  wouldRecommend: boolean
): Promise<boolean> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  try {
    const { error } = await supabase
      .from('beta_testers')
      .update({
        satisfaction_score: satisfactionScore,
        would_recommend: wouldRecommend,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', user.id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Failed to update satisfaction:', error);
    return false;
  }
}
