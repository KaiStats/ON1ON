/**
 * City Service
 *
 * Central service for managing city data and configurations.
 * Provides city-agnostic operations that work across all markets.
 */

import { supabase } from '../supabase';
import type {
  City,
  CityConfiguration,
  CityMarketIntelligence,
  MarketDataCategory,
  MarketData,
  CityDataSource,
  CityOnboardingTask
} from '../../types/city';

// Constants
export const VEGAS_CITY_ID = '00000000-0000-0000-0000-000000000001';

/**
 * Get all active cities
 */
export async function getActiveCities(): Promise<City[]> {
  const { data, error } = await supabase
    .from('cities')
    .select('*')
    .eq('is_active', true)
    .order('name');

  if (error) throw error;
  return data || [];
}

/**
 * Get city by ID
 */
export async function getCityById(cityId: string): Promise<City | null> {
  const { data, error } = await supabase
    .from('cities')
    .select('*')
    .eq('id', cityId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

/**
 * Get city by name
 */
export async function getCityByName(
  name: string,
  state: string,
  country: string = 'US'
): Promise<City | null> {
  const { data, error } = await supabase
    .from('cities')
    .select('*')
    .eq('name', name)
    .eq('state', state)
    .eq('country', country)
    .maybeSingle();

  if (error) throw error;
  return data;
}

/**
 * Get complete city configuration (city + all market intelligence)
 */
export async function getCityConfiguration(
  cityId: string
): Promise<CityConfiguration | null> {
  const city = await getCityById(cityId);
  if (!city) return null;

  const [pricing, events, compliance, locations, seasonality, climate, demographics, dataSources] =
    await Promise.all([
      getMarketData<'pricing'>(cityId, 'pricing'),
      getMarketData<'events'>(cityId, 'events'),
      getMarketData<'compliance'>(cityId, 'compliance'),
      getMarketData<'locations'>(cityId, 'locations'),
      getMarketData<'seasonality'>(cityId, 'seasonality'),
      getMarketData<'climate'>(cityId, 'climate'),
      getMarketData<'demographics'>(cityId, 'demographics'),
      getCityDataSources(cityId)
    ]);

  return {
    city,
    pricing: pricing?.data || getDefaultPricingData(),
    events: events?.data || getDefaultEventsData(),
    compliance: compliance?.data || getDefaultComplianceData(),
    locations: locations?.data || getDefaultLocationsData(),
    seasonality: seasonality?.data || getDefaultSeasonalityData(),
    climate: climate?.data || getDefaultClimateData(),
    demographics: demographics?.data || getDefaultDemographicsData(),
    data_sources: dataSources
  };
}

/**
 * Get market intelligence data for a specific category
 */
export async function getMarketData<T extends MarketDataCategory>(
  cityId: string,
  category: T
): Promise<CityMarketIntelligence | null> {
  const { data, error } = await supabase
    .from('city_market_intelligence')
    .select('*')
    .eq('city_id', cityId)
    .eq('category', category)
    .lte('valid_from', new Date().toISOString().split('T')[0])
    .or(`valid_until.is.null,valid_until.gte.${new Date().toISOString().split('T')[0]}`)
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data;
}

/**
 * Update or create market intelligence data
 */
export async function upsertMarketData(
  cityId: string,
  category: MarketDataCategory,
  data: MarketData,
  metadata: {
    data_source?: string;
    confidence_score?: number;
    version?: string;
    valid_from?: string;
    valid_until?: string;
  } = {}
): Promise<CityMarketIntelligence> {
  const record = {
    city_id: cityId,
    category,
    data,
    data_source: metadata.data_source || 'manual_entry',
    confidence_score: metadata.confidence_score || 0.5,
    version: metadata.version || '1.0',
    valid_from: metadata.valid_from || new Date().toISOString().split('T')[0],
    valid_until: metadata.valid_until || null
  };

  const { data: result, error } = await supabase
    .from('city_market_intelligence')
    .upsert(record, {
      onConflict: 'city_id,category,version'
    })
    .select()
    .single();

  if (error) throw error;
  return result;
}

/**
 * Get data sources configured for a city
 */
export async function getCityDataSources(cityId: string): Promise<CityDataSource[]> {
  const { data, error } = await supabase
    .from('city_data_sources')
    .select('*')
    .eq('city_id', cityId)
    .order('source_type');

  if (error) throw error;
  return data || [];
}

/**
 * Get onboarding tasks for a city
 */
export async function getCityOnboardingTasks(
  cityId: string,
  status?: string
): Promise<CityOnboardingTask[]> {
  let query = supabase
    .from('city_onboarding_tasks')
    .select('*')
    .eq('city_id', cityId);

  if (status) {
    query = query.eq('status', status);
  }

  const { data, error } = await query.order('priority', { ascending: false });

  if (error) throw error;
  return data || [];
}

/**
 * Get user's city (from their profile)
 */
export async function getUserCity(userId: string): Promise<City | null> {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('city_id')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw error;
  if (!data?.city_id) return null;

  return getCityById(data.city_id);
}

/**
 * Update user's city
 */
export async function updateUserCity(
  userId: string,
  cityId: string
): Promise<void> {
  const { error } = await supabase
    .from('user_profiles')
    .update({ city_id: cityId })
    .eq('id', userId);

  if (error) throw error;
}

// =====================================================
// DEFAULT DATA GENERATORS (for new cities)
// =====================================================

function getDefaultPricingData(): any {
  return {
    menu_items: [],
    pricing_tiers: [
      { tier_name: 'budget', multiplier: 0.8, description: 'Economy pricing' },
      { tier_name: 'standard', multiplier: 1.0, description: 'Market average' },
      { tier_name: 'premium', multiplier: 1.3, description: 'Premium positioning' }
    ],
    average_ticket: 12.0,
    currency: 'USD',
    last_updated: new Date().toISOString()
  };
}

function getDefaultEventsData(): any {
  return {
    major_events: [],
    recurring_events: [],
    event_density_score: 50,
    peak_event_months: []
  };
}

function getDefaultComplianceData(): any {
  return {
    health_permit: {
      name: 'Health Permit',
      required: true,
      cost: 500,
      renewal_period: 'annual',
      issuing_authority: 'Local Health Department'
    },
    business_license: {
      name: 'Business License',
      required: true,
      cost: 200,
      renewal_period: 'annual',
      issuing_authority: 'City Clerk'
    },
    mobile_food_vendor_permit: {
      name: 'Mobile Food Vendor Permit',
      required: true,
      cost: 300,
      renewal_period: 'annual',
      issuing_authority: 'City Business Licensing'
    },
    additional_permits: [],
    total_annual_cost: 1000,
    renewal_frequency: 'annual',
    jurisdiction: 'TBD',
    inspection_frequency: 'quarterly'
  };
}

function getDefaultLocationsData(): any {
  return {
    zones: [],
    best_zones: [],
    restricted_zones: [],
    parking_regulations: 'Check local regulations'
  };
}

function getDefaultSeasonalityData(): any {
  return {
    seasons: [
      {
        season_name: 'spring',
        months: ['March', 'April', 'May'],
        revenue_multiplier: 1.0,
        characteristics: []
      },
      {
        season_name: 'summer',
        months: ['June', 'July', 'August'],
        revenue_multiplier: 1.0,
        characteristics: []
      },
      {
        season_name: 'fall',
        months: ['September', 'October', 'November'],
        revenue_multiplier: 1.0,
        characteristics: []
      },
      {
        season_name: 'winter',
        months: ['December', 'January', 'February'],
        revenue_multiplier: 1.0,
        characteristics: []
      }
    ],
    peak_months: [],
    slow_months: [],
    shoulder_months: []
  };
}

function getDefaultClimateData(): any {
  return {
    climate_zone: 'temperate',
    average_temperatures: {},
    precipitation: {},
    extreme_weather_concerns: [],
    best_weather_months: []
  };
}

function getDefaultDemographicsData(): any {
  return {
    population: 0,
    median_income: 0,
    tourist_volume_annual: 0,
    food_scene_rating: 5,
    food_truck_saturation: 0,
    target_customer_segments: []
  };
}

/**
 * Check if a city has complete market intelligence data
 */
export async function isCityDataComplete(cityId: string): Promise<{
  complete: boolean;
  missing: MarketDataCategory[];
}> {
  const requiredCategories: MarketDataCategory[] = [
    'pricing',
    'events',
    'compliance',
    'locations',
    'seasonality'
  ];

  const missing: MarketDataCategory[] = [];

  for (const category of requiredCategories) {
    const data = await getMarketData(cityId, category);
    if (!data) {
      missing.push(category);
    }
  }

  return {
    complete: missing.length === 0,
    missing
  };
}
