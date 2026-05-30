export interface Scan {
  id: string;
  user_id: string | null;
  email: string;
  photos: string[];
  efficiency_score: number;
  total_opportunity: number;
  revenue_leaks: RevenueLeak[];
  quick_wins: QuickWin[];
  compliance_risks: ComplianceRisk[];
  action_plan: ActionPlanItem[];
  created_at: string;
  status: 'pending' | 'analyzing' | 'complete' | 'error';
}

export interface RevenueLeak {
  category: string;
  description: string;
  estimated_loss: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface QuickWin {
  title: string;
  description: string;
  estimated_gain: number;
  effort: 'low' | 'medium' | 'high';
  timeframe: string;
}

export interface ComplianceRisk {
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  regulation: string;
  fix_cost?: number;
}

export interface ActionPlanItem {
  step: number;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  estimated_impact: number;
  timeframe: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  plan: 'starter' | 'pro' | 'enterprise' | 'autopilot';
  status: 'active' | 'canceled' | 'past_due' | 'trialing';
  stripe_subscription_id: string | null;
  current_period_start: string;
  current_period_end: string;
  scans_used: number;
  scans_limit: number;
  created_at: string;
}

export interface UserProfile {
  id: string;
  email: string;
  truck_name: string;
  phone_number: string | null;
  onboarding_stage: 'new' | 'scanning' | 'subscribed' | 'active';
  referral_code: string | null;
  referred_by: string | null;
  operating_city: string;
  truck_type: string | null;
  years_operating: number | null;
  created_at: string;
  updated_at: string;
}

export interface UserPreferences {
  id: string;
  user_id: string;
  sms_notifications: boolean;
  email_notifications: boolean;
  event_alerts: boolean;
  pricing_alerts: boolean;
  permit_reminders: boolean;
  weekly_reports: boolean;
}

export interface UserPurchase {
  id: string;
  user_id: string;
  product_id: string;
  amount: number;
  currency: string;
  status: 'completed' | 'refunded' | 'pending';
  created_at: string;
}

export interface StripeCustomer {
  id: string;
  user_id: string;
  stripe_customer_id: string;
  email: string;
  created_at: string;
}

export interface StripeOrder {
  id: string;
  user_id: string;
  stripe_payment_intent_id: string;
  amount: number;
  currency: string;
  status: string;
  created_at: string;
}

export interface PermitPredictionEntity {
  id: string;
  user_id: string | null;
  business_name: string;
  business_type: string;
  approval_probability: number;
  key_drivers: PermitDriver[];
  risk_factors: RiskFactor[];
  fix_checklist: FixItem[];
  created_at: string;
}

export interface PermitDriver {
  factor: string;
  impact: 'positive' | 'negative' | 'neutral';
  weight: number;
  description: string;
}

export interface RiskFactor {
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  mitigation: string;
}

export interface FixItem {
  title: string;
  description: string;
  estimated_cost: number;
  estimated_time: string;
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
}

export interface GroundTruthOutcome {
  id: string;
  scan_id: string;
  user_id: string;
  predicted_value: number;
  actual_value: number;
  outcome_type: string;
  recorded_at: string;
}

export interface SiLearningLog {
  id: string;
  cycle_date: string;
  improvements: string[];
  accuracy_before: number;
  accuracy_after: number;
  models_updated: string[];
  created_at: string;
}

export interface SpotScoreMultiplier {
  id: string;
  zone: string;
  day_of_week: number;
  hour: number;
  multiplier: number;
  confidence: number;
  updated_at: string;
}

export interface PredictionModel {
  id: string;
  model_type: string;
  version: string;
  accuracy: number;
  features: string[];
  training_date: string;
  status: 'active' | 'training' | 'deprecated';
}

export interface DefaultPrediction {
  id: string;
  user_id: string | null;
  monthly_revenue: number;
  monthly_expenses: number;
  total_debt: number;
  cash_reserves: number;
  revenue_trend: 'growing' | 'stable' | 'declining';
  equipment_age_years: number;
  probability_30_day: number;
  probability_60_day: number;
  probability_90_day: number;
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  recovery_actions: RecoveryAction[];
  created_at: string;
}

export interface RecoveryAction {
  title: string;
  description: string;
  impact: 'low' | 'medium' | 'high';
  timeframe: string;
  category: string;
}

export interface CompetitorSnapshot {
  id: string;
  zone: string;
  competitor_name: string;
  truck_type: string;
  price_range: string;
  strengths: string[];
  weaknesses: string[];
  captured_at: string;
}

export interface EventRSVP {
  id: string;
  user_id: string;
  event_id: string;
  event_name: string;
  event_date: string;
  status: 'interested' | 'confirmed' | 'attended' | 'skipped';
  created_at: string;
}

export interface SMSAlert {
  id: string;
  user_id: string;
  phone_number: string;
  message: string;
  alert_type: string;
  status: 'sent' | 'delivered' | 'failed';
  sent_at: string;
}

export interface ABTestResult {
  id: string;
  experiment_name: string;
  variant: string;
  metric: string;
  value: number;
  sample_size: number;
  confidence: number;
  created_at: string;
}

export interface GDPRDeletionLog {
  id: string;
  user_id: string;
  data_types_deleted: string[];
  requested_at: string;
  completed_at: string;
  status: 'pending' | 'processing' | 'completed';
}

export interface CityConfig {
  id: string;
  city_name: string;
  state: string;
  timezone: string;
  regulations: Record<string, unknown>;
  zones: ZoneConfig[];
  active: boolean;
}

export interface ZoneConfig {
  name: string;
  center: [number, number];
  radius_km: number;
  zone_type: string;
}

export interface UserCity {
  id: string;
  user_id: string;
  city_id: string;
  primary: boolean;
  created_at: string;
}

export interface PredictionAccuracy {
  id: string;
  prediction_type: string;
  total_predictions: number;
  correct_predictions: number;
  accuracy_rate: number;
  period: string;
  updated_at: string;
}

export interface VegasZone {
  id: string;
  name: string;
  description: string;
  center: [number, number];
  score: number;
  foot_traffic: 'low' | 'medium' | 'high' | 'very_high';
  best_hours: string;
  avg_daily_revenue: number;
  competition_level: 'low' | 'medium' | 'high';
  permit_difficulty: 'easy' | 'moderate' | 'hard';
}

export interface VegasEvent {
  id: string;
  name: string;
  date: string;
  end_date: string;
  location: string;
  zone: string;
  expected_attendance: number;
  opportunity_score: number;
  category: string;
  revenue_potential: number;
  description: string;
}

export interface MenuAnalysis {
  id: string;
  user_id: string;
  items: ExtractedMenuItem[];
  total_items: number;
  avg_price: number;
  pricing_analysis: PricingAnalysis;
  categories: CategoryAnalysis[];
  optimization_strategy: string[];
  quality_flags: string[];
  created_at: string;
}

export interface ExtractedMenuItem {
  name: string;
  price: number;
  category: string;
  market_comparison: 'underpriced' | 'fair' | 'overpriced';
  suggested_price: number;
  notes: string;
}

export interface PricingAnalysis {
  overall_assessment: string;
  avg_margin_estimate: number;
  price_vs_market: 'below' | 'at' | 'above';
  recommendations: string[];
}

export interface CategoryAnalysis {
  category: string;
  item_count: number;
  avg_price: number;
  market_avg: number;
  status: 'underrepresented' | 'good' | 'oversaturated';
}

export interface BusinessAnalyticsData {
  revenue_trend: { date: string; revenue: number }[];
  kpis: {
    total_scans: number;
    total_opportunities: number;
    avg_efficiency_score: number;
    compliance_risk_count: number;
  };
  menu_performance: {
    top_items: { name: string; revenue: number }[];
    underperformers: { name: string; revenue: number }[];
  };
}

export type SubscriptionPlan = 'starter' | 'pro' | 'enterprise' | 'autopilot';

export interface PlanConfig {
  id: SubscriptionPlan;
  name: string;
  tagline: string;
  monthly_price: number;
  annual_price_monthly: number;
  scans_per_month: number | 'unlimited';
  features: string[];
  stripe_price_monthly: string;
  stripe_price_annual: string;
}
