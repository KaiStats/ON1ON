import { supabase } from '../supabase';

export interface UserEvent {
  eventName: string;
  eventCategory: string;
  eventProperties?: Record<string, any>;
  sessionId?: string;
}

export interface SessionData {
  deviceType?: string;
  browser?: string;
  os?: string;
  referrer?: string;
}

export class MetricsService {
  private sessionId: string | null = null;
  private sessionStartTime: number | null = null;
  private pageViews = 0;
  private eventsCount = 0;

  constructor() {
    this.initSession();
  }

  private initSession(): void {
    this.sessionId = this.generateSessionId();
    this.sessionStartTime = Date.now();
    this.pageViews = 0;
    this.eventsCount = 0;

    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', () => this.endSession());
    }
  }

  private generateSessionId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  async trackEvent(event: UserEvent): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) return;

      const { error } = await supabase.from('user_events').insert({
        user_id: user.id,
        event_name: event.eventName,
        event_category: event.eventCategory,
        event_properties: event.eventProperties || {},
        session_id: this.sessionId
      });

      if (error) throw error;

      this.eventsCount++;
    } catch (error) {
      console.error('Failed to track event:', error);
    }
  }

  async startSession(data?: SessionData): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) return;

      const { error } = await supabase.from('user_sessions').insert({
        id: this.sessionId,
        user_id: user.id,
        device_type: data?.deviceType || this.getDeviceType(),
        browser: data?.browser || this.getBrowser(),
        os: data?.os || this.getOS(),
        referrer: data?.referrer || document.referrer
      });

      if (error) throw error;
    } catch (error) {
      console.error('Failed to start session:', error);
    }
  }

  async endSession(): Promise<void> {
    try {
      if (!this.sessionId || !this.sessionStartTime) return;

      const duration = Math.floor((Date.now() - this.sessionStartTime) / 1000);

      const { error } = await supabase
        .from('user_sessions')
        .update({
          ended_at: new Date().toISOString(),
          duration_seconds: duration,
          page_views: this.pageViews,
          events_count: this.eventsCount
        })
        .eq('id', this.sessionId);

      if (error) throw error;
    } catch (error) {
      console.error('Failed to end session:', error);
    }
  }

  trackPageView(): void {
    this.pageViews++;
  }

  async trackFeatureUsage(featureName: string): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) return;

      const { data: existing } = await supabase
        .from('feature_adoption')
        .select('usage_count')
        .eq('user_id', user.id)
        .eq('feature_name', featureName)
        .single();

      if (existing) {
        await supabase
          .from('feature_adoption')
          .update({
            last_used_at: new Date().toISOString(),
            usage_count: existing.usage_count + 1
          })
          .eq('user_id', user.id)
          .eq('feature_name', featureName);
      } else {
        await supabase.from('feature_adoption').insert({
          user_id: user.id,
          feature_name: featureName
        });
      }

      await this.trackEvent({
        eventName: 'feature_used',
        eventCategory: 'engagement',
        eventProperties: { feature: featureName }
      });
    } catch (error) {
      console.error('Failed to track feature usage:', error);
    }
  }

  async trackOnboardingComplete(): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) return;

      await supabase.from('user_metrics').upsert({
        user_id: user.id,
        onboarding_completed: true,
        onboarding_completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });

      await this.trackEvent({
        eventName: 'onboarding_completed',
        eventCategory: 'activation'
      });
    } catch (error) {
      console.error('Failed to track onboarding completion:', error);
    }
  }

  async trackInvite(): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) return;

      await supabase.from('user_metrics').upsert({
        user_id: user.id,
        invited_others_first_week: true,
        updated_at: new Date().toISOString()
      });

      await this.trackEvent({
        eventName: 'invited_user',
        eventCategory: 'activation'
      });
    } catch (error) {
      console.error('Failed to track invite:', error);
    }
  }

  async submitNPS(score: number, feedback?: string): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) return;

      if (score < 0 || score > 10) {
        throw new Error('NPS score must be between 0 and 10');
      }

      await supabase.from('nps_responses').insert({
        user_id: user.id,
        score,
        feedback
      });

      await this.trackEvent({
        eventName: 'nps_submitted',
        eventCategory: 'feedback',
        eventProperties: { score, hasFeedback: !!feedback }
      });
    } catch (error) {
      console.error('Failed to submit NPS:', error);
      throw error;
    }
  }

  private getDeviceType(): string {
    const ua = navigator.userAgent;
    if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
      return 'tablet';
    }
    if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(ua)) {
      return 'mobile';
    }
    return 'desktop';
  }

  private getBrowser(): string {
    const ua = navigator.userAgent;
    if (ua.includes('Firefox')) return 'Firefox';
    if (ua.includes('Chrome')) return 'Chrome';
    if (ua.includes('Safari')) return 'Safari';
    if (ua.includes('Edge')) return 'Edge';
    if (ua.includes('Opera') || ua.includes('OPR')) return 'Opera';
    return 'Unknown';
  }

  private getOS(): string {
    const ua = navigator.userAgent;
    if (ua.includes('Win')) return 'Windows';
    if (ua.includes('Mac')) return 'macOS';
    if (ua.includes('Linux')) return 'Linux';
    if (ua.includes('Android')) return 'Android';
    if (ua.includes('iOS') || ua.includes('iPhone') || ua.includes('iPad')) return 'iOS';
    return 'Unknown';
  }
}

export const metricsService = new MetricsService();

export async function trackSystemMetric(
  metricName: string,
  metricValue: number,
  metricUnit?: string,
  metadata?: Record<string, any>
): Promise<void> {
  try {
    await supabase.from('system_metrics').insert({
      metric_name: metricName,
      metric_value: metricValue,
      metric_unit: metricUnit,
      metadata: metadata || {}
    });
  } catch (error) {
    console.error('Failed to track system metric:', error);
  }
}
