import { supabase } from './supabase';
import type {
  Scan, DefaultPrediction, MenuAnalysis, BusinessAnalyticsData,
  VegasZone, VegasEvent, PermitPredictionEntity, GroundTruthOutcome,
  PredictionAccuracy, CompetitorSnapshot, EventRSVP
} from '../types/entities';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';

async function invokeFunction<T>(name: string, body: Record<string, unknown>): Promise<T> {
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token;

  const res = await fetch(`${SUPABASE_URL}/functions/v1/${name}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`API Error (${name}): ${error}`);
  }

  return res.json();
}

// ── Core Revenue Functions ──

export async function runFreeScan(photos: File[], email: string): Promise<Scan> {
  const photoUrls: string[] = [];
  for (const photo of photos) {
    const fileName = `scans/${Date.now()}-${photo.name}`;
    const { error } = await supabase.storage.from('scan-photos').upload(fileName, photo);
    if (error) throw error;
    const { data: { publicUrl } } = supabase.storage.from('scan-photos').getPublicUrl(fileName);
    photoUrls.push(publicUrl);
  }
  return invokeFunction<Scan>('ai-free-scan', { photos: photoUrls, email });
}

export async function scanChatbot(scanId: string, message: string) {
  return invokeFunction<{ response: string }>('scan-chatbot', { scan_id: scanId, message });
}

export async function analyzeMenu(photo: File | string): Promise<MenuAnalysis> {
  let photoUrl = typeof photo === 'string' ? photo : '';
  if (typeof photo !== 'string') {
    const fileName = `menus/${Date.now()}-${photo.name}`;
    const { error } = await supabase.storage.from('menu-photos').upload(fileName, photo);
    if (error) throw error;
    const { data: { publicUrl } } = supabase.storage.from('menu-photos').getPublicUrl(fileName);
    photoUrl = publicUrl;
  }
  return invokeFunction<MenuAnalysis>('analyze-menu', { photo_url: photoUrl });
}

export async function analyzePermitApproval(fields: Record<string, unknown>): Promise<PermitPredictionEntity> {
  return invokeFunction<PermitPredictionEntity>('analyze-permit-approval', fields);
}

export async function getRevenueForecast(userId: string) {
  return invokeFunction<{ forecast_7d: number[]; forecast_30d: number[] }>('get-revenue-forecast', { user_id: userId });
}

export async function getBenchmarks(userId: string) {
  return invokeFunction<{ percentile: number; ranking: string; metrics: Record<string, number> }>('get-benchmarks', { user_id: userId });
}

export async function getBusinessAnalytics(userId: string, filters?: { dateRange?: string; location?: string }): Promise<BusinessAnalyticsData> {
  return invokeFunction<BusinessAnalyticsData>('get-business-analytics', { user_id: userId, ...filters });
}

export async function getCompetitorAnalysis(zone: string): Promise<CompetitorSnapshot[]> {
  return invokeFunction<CompetitorSnapshot[]>('get-competitor-analysis', { zone });
}

export async function getLVEvents(filters?: { zone?: string; category?: string }): Promise<VegasEvent[]> {
  return invokeFunction<VegasEvent[]>('get-lv-events', filters || {});
}

export async function predictDefault(inputs: {
  monthly_revenue: number;
  monthly_expenses: number;
  total_debt: number;
  cash_reserves: number;
  revenue_trend: string;
  equipment_age_years: number;
}): Promise<DefaultPrediction> {
  return invokeFunction<DefaultPrediction>('predict-default', inputs);
}

export async function exportScans(userId: string, format: 'csv' | 'pdf') {
  return invokeFunction<{ url: string }>('export-scans', { user_id: userId, format });
}

export async function submitGroundTruth(data: Partial<GroundTruthOutcome>) {
  return invokeFunction<{ success: boolean }>('submit-ground-truth', data);
}

export async function generateOnboardingPath(userId: string) {
  return invokeFunction<{ steps: { title: string; description: string; completed: boolean }[] }>('generate-onboarding-path', { user_id: userId });
}

// ── Stripe Functions ──

export async function createCheckout(priceId: string, mode: 'subscription' | 'payment' = 'subscription') {
  return invokeFunction<{ url: string; sessionId: string }>('create-checkout', {
    price_id: priceId,
    success_url: `${window.location.origin}/Dashboard?checkout=success`,
    cancel_url: `${window.location.origin}/Pricing`,
    mode,
  });
}

// ── Communication Functions ──

export async function sendSmsAlert(userId: string, message: string, alertType: string) {
  return invokeFunction<{ success: boolean }>('send-sms-alert', { user_id: userId, message, alert_type: alertType });
}

// ── AI / ML Functions ──

export async function getAccuracyDashboard(): Promise<PredictionAccuracy[]> {
  return invokeFunction<PredictionAccuracy[]>('get-accuracy-dashboard', {});
}

export async function analyzeScanPatterns(userId: string) {
  return invokeFunction<{ patterns: string[]; insights: string[] }>('analyze-scan-patterns', { user_id: userId });
}

// ── Location Functions ──

export function getVegasZones(): VegasZone[] {
  return [
    { id: 'strip', name: 'The Strip', description: 'Las Vegas Boulevard corridor — highest foot traffic, tourist-heavy', center: [36.1147, -115.1728], score: 92, foot_traffic: 'very_high', best_hours: '11AM–2AM', avg_daily_revenue: 2800, competition_level: 'high', permit_difficulty: 'hard' },
    { id: 'dtlv', name: 'Downtown (DTLV)', description: 'Fremont Street & Arts District — revitalized urban core', center: [36.1699, -115.1398], score: 85, foot_traffic: 'high', best_hours: '11AM–11PM', avg_daily_revenue: 2100, competition_level: 'medium', permit_difficulty: 'moderate' },
    { id: 'summerlin', name: 'Summerlin', description: 'Affluent master-planned community — family-oriented crowds', center: [36.1672, -115.3280], score: 78, foot_traffic: 'medium', best_hours: '11AM–8PM', avg_daily_revenue: 1600, competition_level: 'low', permit_difficulty: 'easy' },
    { id: 'henderson', name: 'Henderson', description: 'Suburban hub with growing food scene & business parks', center: [36.0395, -114.9817], score: 74, foot_traffic: 'medium', best_hours: '11AM–7PM', avg_daily_revenue: 1400, competition_level: 'low', permit_difficulty: 'easy' },
    { id: 'unlv-medical', name: 'UNLV / Medical District', description: 'University + hospital campuses — consistent weekday traffic', center: [36.1083, -115.1391], score: 81, foot_traffic: 'high', best_hours: '10AM–3PM', avg_daily_revenue: 1800, competition_level: 'medium', permit_difficulty: 'moderate' },
    { id: 'airport', name: 'Airport / Convention', description: 'Harry Reid Airport & Convention Center — event-driven surges', center: [36.0840, -115.1522], score: 76, foot_traffic: 'medium', best_hours: '6AM–10PM', avg_daily_revenue: 1500, competition_level: 'medium', permit_difficulty: 'hard' },
  ];
}

export function getUpcomingEvents(): VegasEvent[] {
  const now = new Date();
  return [
    { id: 'e1', name: 'Las Vegas Grand Prix Weekend', date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7).toISOString(), end_date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 9).toISOString(), location: 'Las Vegas Strip', zone: 'strip', expected_attendance: 170000, opportunity_score: 98, category: 'Motorsport', revenue_potential: 8500, description: 'F1 race weekend with massive foot traffic along the Strip' },
    { id: 'e2', name: 'First Friday Arts District', date: new Date(now.getFullYear(), now.getMonth() + 1, 1).toISOString(), end_date: new Date(now.getFullYear(), now.getMonth() + 1, 1).toISOString(), location: 'Arts District', zone: 'dtlv', expected_attendance: 25000, opportunity_score: 85, category: 'Arts & Culture', revenue_potential: 3200, description: 'Monthly arts festival in downtown Arts District' },
    { id: 'e3', name: 'Raiders Home Game', date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 14).toISOString(), end_date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 14).toISOString(), location: 'Allegiant Stadium', zone: 'strip', expected_attendance: 65000, opportunity_score: 91, category: 'Sports', revenue_potential: 5500, description: 'NFL game with pre/post-game tailgating crowds' },
    { id: 'e4', name: 'CES 2026', date: new Date(now.getFullYear(), 0, 7).toISOString(), end_date: new Date(now.getFullYear(), 0, 10).toISOString(), location: 'Convention Center', zone: 'airport', expected_attendance: 130000, opportunity_score: 94, category: 'Convention', revenue_potential: 7200, description: 'World\'s largest consumer electronics show' },
    { id: 'e5', name: 'Summerlin Farmers Market', date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3).toISOString(), end_date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3).toISOString(), location: 'Downtown Summerlin', zone: 'summerlin', expected_attendance: 5000, opportunity_score: 72, category: 'Market', revenue_potential: 1800, description: 'Weekly farmers market with food truck friendly atmosphere' },
    { id: 'e6', name: 'UNLV Homecoming Weekend', date: new Date(now.getFullYear(), 9, 18).toISOString(), end_date: new Date(now.getFullYear(), 9, 19).toISOString(), location: 'UNLV Campus', zone: 'unlv-medical', expected_attendance: 35000, opportunity_score: 82, category: 'University', revenue_potential: 4100, description: 'Annual homecoming festivities with tailgating and campus events' },
  ];
}

// ── Event RSVP ──

export async function rsvpEvent(eventId: string, eventName: string, eventDate: string): Promise<EventRSVP> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Not authenticated');
  const rsvp: EventRSVP = {
    id: crypto.randomUUID(),
    user_id: session.user.id,
    event_id: eventId,
    event_name: eventName,
    event_date: eventDate,
    status: 'confirmed',
    created_at: new Date().toISOString(),
  };
  return rsvp;
}

// ── Admin Functions ──

export async function getCohortHealth() {
  return invokeFunction<{ cohorts: { name: string; health: number; users: number }[] }>('get-cohort-health', {});
}

export async function getUnitEconomics() {
  return invokeFunction<{ segments: { name: string; ltv: number; cac: number; margin: number }[] }>('get-unit-economics', {});
}
