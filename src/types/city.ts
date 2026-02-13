/**
 * Multi-City Expansion Types
 *
 * Standardized type definitions for city-agnostic operations
 */

export interface City {
  id: string;
  name: string;
  state: string;
  country: string;
  timezone: string;
  is_active: boolean;
  launch_date: string | null;
  population: number | null;
  metadata: CityMetadata;
  created_at: string;
  updated_at: string;
}

export interface CityMetadata {
  metro_area?: string;
  county?: string;
  region?: string;
  known_for?: string[];
  food_truck_friendly?: boolean;
  primary_language?: string;
  currency?: string;
  [key: string]: any;
}

// =====================================================
// MARKET INTELLIGENCE TYPES
// =====================================================

export interface CityMarketIntelligence {
  id: string;
  city_id: string;
  category: MarketDataCategory;
  data: MarketData;
  data_source: string | null;
  confidence_score: number;
  version: string;
  valid_from: string;
  valid_until: string | null;
  created_at: string;
  updated_at: string;
}

export type MarketDataCategory =
  | 'pricing'
  | 'events'
  | 'compliance'
  | 'locations'
  | 'seasonality'
  | 'climate'
  | 'demographics';

export type MarketData =
  | PricingData
  | EventsData
  | ComplianceData
  | LocationsData
  | SeasonalityData
  | ClimateData
  | DemographicsData;

// =====================================================
// PRICING DATA (Standardized Menu Item Pricing)
// =====================================================

export interface PricingData {
  menu_items: MenuItemPricing[];
  pricing_tiers: PricingTier[];
  average_ticket: number;
  currency: string;
  last_updated: string;
}

export interface MenuItemPricing {
  category: string; // 'tacos', 'burritos', 'drinks', etc.
  item_name: string;
  standard_price: number;
  premium_price: number;
  budget_price: number;
  notes?: string;
}

export interface PricingTier {
  tier_name: string; // 'budget', 'standard', 'premium', 'luxury'
  multiplier: number;
  description: string;
}

// =====================================================
// EVENTS DATA (Standardized Event Information)
// =====================================================

export interface EventsData {
  major_events: MajorEvent[];
  recurring_events: RecurringEvent[];
  event_density_score: number; // 0-100
  peak_event_months: string[];
}

export interface MajorEvent {
  name: string;
  type: string; // 'festival', 'conference', 'sports', 'concert', etc.
  typical_attendance: number;
  typical_dates: string; // "March 15-17" or "Early June"
  food_truck_friendly: boolean;
  expected_revenue_multiplier: number;
  permit_required: boolean;
  notes?: string;
}

export interface RecurringEvent {
  name: string;
  frequency: string; // 'weekly', 'monthly', 'seasonal'
  typical_day: string; // 'First Friday', 'Every Saturday'
  typical_attendance: number;
  food_truck_opportunity: boolean;
  notes?: string;
}

// =====================================================
// COMPLIANCE DATA (Permits, Licenses, Regulations)
// =====================================================

export interface ComplianceData {
  health_permit: PermitInfo;
  business_license: PermitInfo;
  mobile_food_vendor_permit: PermitInfo;
  additional_permits: PermitInfo[];
  total_annual_cost: number;
  renewal_frequency: string;
  jurisdiction: string;
  inspection_frequency: string;
  notes?: string;
}

export interface PermitInfo {
  name: string;
  required: boolean;
  cost: number;
  renewal_period: string; // 'annual', 'monthly', 'one-time'
  issuing_authority: string;
  application_url?: string;
  processing_time?: string;
}

// =====================================================
// LOCATIONS DATA (Geographic Zones)
// =====================================================

export interface LocationsData {
  zones: GeographicZone[];
  best_zones: string[];
  restricted_zones: string[];
  parking_regulations: string;
}

export interface GeographicZone {
  zone_name: string;
  zone_type: string; // 'tourist', 'business', 'residential', 'arts', 'entertainment'
  revenue_multiplier: number;
  foot_traffic_level: string; // 'low', 'medium', 'high', 'very high'
  parking_availability: string;
  restrictions?: string;
  best_times?: string[];
  notes?: string;
}

// =====================================================
// SEASONALITY DATA (Seasonal Patterns)
// =====================================================

export interface SeasonalityData {
  seasons: SeasonInfo[];
  peak_months: string[];
  slow_months: string[];
  shoulder_months: string[];
}

export interface SeasonInfo {
  season_name: string; // 'spring', 'summer', 'fall', 'winter'
  months: string[];
  revenue_multiplier: number;
  characteristics: string[];
  recommendations?: string[];
}

// =====================================================
// CLIMATE DATA (Weather Patterns)
// =====================================================

export interface ClimateData {
  climate_zone: string;
  average_temperatures: MonthlyData;
  precipitation: MonthlyData;
  extreme_weather_concerns: string[];
  best_weather_months: string[];
  weather_impact_notes?: string;
}

export interface MonthlyData {
  [month: string]: number;
}

// =====================================================
// DEMOGRAPHICS DATA (Population & Economics)
// =====================================================

export interface DemographicsData {
  population: number;
  median_income: number;
  tourist_volume_annual: number;
  food_scene_rating: number; // 0-10
  food_truck_saturation: number; // trucks per 100k people
  target_customer_segments: CustomerSegment[];
}

export interface CustomerSegment {
  segment_name: string;
  percentage_of_market: number;
  avg_spending: number;
  preferences: string[];
}

// =====================================================
// DATA SOURCES (API Integrations)
// =====================================================

export interface CityDataSource {
  id: string;
  city_id: string;
  source_type: DataSourceType;
  provider: string;
  endpoint_url: string | null;
  config: DataSourceConfig;
  is_active: boolean;
  last_sync_at: string | null;
  sync_frequency: string;
  error_count: number;
  last_error: string | null;
  created_at: string;
  updated_at: string;
}

export type DataSourceType =
  | 'events'
  | 'permits'
  | 'weather'
  | 'traffic'
  | 'demographics'
  | 'economic';

export interface DataSourceConfig {
  api_key?: string;
  api_key_env_var?: string; // Reference to env variable
  rate_limit?: number;
  timeout?: number;
  custom_headers?: Record<string, string>;
  query_params?: Record<string, string>;
  [key: string]: any;
}

// =====================================================
// ONBOARDING TASKS
// =====================================================

export interface CityOnboardingTask {
  id: string;
  city_id: string;
  task_type: TaskType;
  task_name: string;
  description: string | null;
  status: TaskStatus;
  assigned_to: string | null;
  priority: number; // 1-5
  automated: boolean;
  metadata: TaskMetadata;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export type TaskType =
  | 'data_collection'
  | 'api_integration'
  | 'validation'
  | 'testing'
  | 'launch';

export type TaskStatus =
  | 'pending'
  | 'in_progress'
  | 'completed'
  | 'failed'
  | 'blocked';

export interface TaskMetadata {
  estimated_hours?: number;
  dependencies?: string[]; // Task IDs
  automation_script?: string;
  validation_criteria?: string[];
  notes?: string;
  [key: string]: any;
}

// =====================================================
// CITY CONFIGURATION (Complete City Setup)
// =====================================================

export interface CityConfiguration {
  city: City;
  pricing: PricingData;
  events: EventsData;
  compliance: ComplianceData;
  locations: LocationsData;
  seasonality: SeasonalityData;
  climate: ClimateData;
  demographics: DemographicsData;
  data_sources: CityDataSource[];
}

// =====================================================
// HELPER TYPES
// =====================================================

export interface MarketDataQuery {
  city_id: string;
  category?: MarketDataCategory;
  version?: string;
}

export interface MarketDataUpdate {
  city_id: string;
  category: MarketDataCategory;
  data: MarketData;
  data_source?: string;
  confidence_score?: number;
  valid_from?: string;
  valid_until?: string;
}

export interface CityExpansionProgress {
  city: City;
  tasks_total: number;
  tasks_completed: number;
  tasks_in_progress: number;
  tasks_failed: number;
  completion_percentage: number;
  estimated_launch_date: string | null;
  blockers: string[];
}
