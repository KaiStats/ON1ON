/**
 * Data Source Integration Service
 *
 * Manages connections to external data sources:
 * - Bank accounts (Plaid)
 * - Point of Sale systems (Square, Toast, Clover)
 * - GPS/Location data
 * - Loan servicer APIs
 * - Weather APIs
 * - External event data
 */

import { supabase } from '../supabase';

export type DataSourceType = 'bank' | 'pos' | 'gps' | 'loan' | 'weather' | 'external' | 'social';

export interface DataSourceStatus {
  id: string;
  user_id: string;
  source_name: DataSourceType;
  is_connected: boolean;
  last_sync_at: string | null;
  sync_frequency_hours: number;
  connection_health: 'HEALTHY' | 'DEGRADED' | 'FAILED';
  error_message: string | null;
  data_points_collected: number;
  created_at: string;
  updated_at: string;
}

export interface BusinessMetrics {
  user_id: string;
  recorded_hour: string;
  hourly_revenue: number;
  transaction_count: number;
  avg_transaction_value: number;
  current_balance: number;
  location_lat: number | null;
  location_lng: number | null;
  hours_worked: number;
  weather_condition: string | null;
  temperature: number | null;
}

/**
 * Get data source connection status for a user
 */
export async function getDataSourceStatus(userId: string): Promise<DataSourceStatus[]> {
  const { data, error } = await supabase
    .from('data_source_status')
    .select('*')
    .eq('user_id', userId)
    .order('source_name');

  if (error) throw error;
  return data || [];
}

/**
 * Update data source connection status
 */
export async function updateDataSourceStatus(
  userId: string,
  sourceName: DataSourceType,
  updates: Partial<DataSourceStatus>
): Promise<void> {
  const { error } = await supabase
    .from('data_source_status')
    .upsert({
      user_id: userId,
      source_name: sourceName,
      ...updates,
      updated_at: new Date().toISOString()
    }, {
      onConflict: 'user_id,source_name'
    });

  if (error) throw error;
}

/**
 * Record hourly business metrics
 */
export async function recordBusinessMetrics(metrics: BusinessMetrics): Promise<void> {
  const { error } = await supabase
    .from('business_metrics_hourly')
    .insert(metrics);

  if (error) throw error;
}

/**
 * Initialize data sources for new user
 */
export async function initializeDataSources(userId: string): Promise<void> {
  const sources: DataSourceType[] = ['bank', 'pos', 'gps', 'loan', 'weather', 'external'];

  const records = sources.map(source => ({
    user_id: userId,
    source_name: source,
    is_connected: false,
    sync_frequency_hours: 1,
    connection_health: 'HEALTHY' as const,
    data_points_collected: 0
  }));

  const { error } = await supabase
    .from('data_source_status')
    .insert(records);

  if (error && !error.message.includes('duplicate')) {
    throw error;
  }
}

/**
 * Connect to Plaid (Bank Account)
 * This is a placeholder - actual implementation would use Plaid SDK
 */
export async function connectBankAccount(userId: string, plaidAccessToken: string): Promise<void> {
  // Placeholder for Plaid integration
  // In production, this would:
  // 1. Exchange public token for access token
  // 2. Fetch account balance and transactions
  // 3. Store encrypted access token
  // 4. Set up webhook for real-time updates

  await updateDataSourceStatus(userId, 'bank', {
    is_connected: true,
    last_sync_at: new Date().toISOString(),
    connection_health: 'HEALTHY'
  });
}

/**
 * Connect to POS System (Square, Toast, Clover)
 * This is a placeholder - actual implementation would use POS APIs
 */
export async function connectPOSSystem(
  userId: string,
  posProvider: 'square' | 'toast' | 'clover',
  apiKey: string
): Promise<void> {
  // Placeholder for POS integration
  // In production, this would:
  // 1. Validate API key
  // 2. Fetch transaction history
  // 3. Store encrypted API key
  // 4. Set up webhook for real-time sales data

  await updateDataSourceStatus(userId, 'pos', {
    is_connected: true,
    last_sync_at: new Date().toISOString(),
    connection_health: 'HEALTHY'
  });
}

/**
 * Enable GPS tracking
 * Uses browser geolocation API
 */
export async function enableGPSTracking(userId: string): Promise<void> {
  if (!navigator.geolocation) {
    throw new Error('Geolocation not supported');
  }

  await updateDataSourceStatus(userId, 'gps', {
    is_connected: true,
    last_sync_at: new Date().toISOString(),
    connection_health: 'HEALTHY'
  });
}

/**
 * Record current GPS location
 */
export async function recordLocation(userId: string): Promise<void> {
  if (!navigator.geolocation) return;

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const currentHour = new Date();
      currentHour.setMinutes(0, 0, 0);

      await supabase
        .from('business_metrics_hourly')
        .upsert({
          user_id: userId,
          recorded_hour: currentHour.toISOString(),
          location_lat: position.coords.latitude,
          location_lng: position.coords.longitude,
          hours_worked: 1
        }, {
          onConflict: 'user_id,recorded_hour'
        });
    },
    (error) => {
      console.error('Geolocation error:', error);
    }
  );
}

/**
 * Fetch weather data
 * Uses OpenWeatherMap or similar API
 */
export async function fetchWeatherData(lat: number, lng: number): Promise<{
  condition: string;
  temperature: number;
}> {
  // Placeholder for weather API
  // In production, would call OpenWeatherMap or similar

  return {
    condition: 'Clear',
    temperature: 75
  };
}

/**
 * Sync data from all connected sources
 */
export async function syncAllDataSources(userId: string): Promise<void> {
  const sources = await getDataSourceStatus(userId);

  for (const source of sources) {
    if (!source.is_connected) continue;

    try {
      switch (source.source_name) {
        case 'bank':
          // Sync bank data
          break;
        case 'pos':
          // Sync POS data
          break;
        case 'gps':
          await recordLocation(userId);
          break;
        case 'weather':
          // Fetch weather data
          break;
      }

      await updateDataSourceStatus(userId, source.source_name, {
        last_sync_at: new Date().toISOString(),
        connection_health: 'HEALTHY',
        data_points_collected: source.data_points_collected + 1
      });
    } catch (error) {
      console.error(`Error syncing ${source.source_name}:`, error);
      await updateDataSourceStatus(userId, source.source_name, {
        connection_health: 'FAILED',
        error_message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
}

/**
 * Get data collection completeness score
 */
export async function getDataCompletenessScore(userId: string): Promise<{
  score: number;
  connectedSources: number;
  totalSources: number;
  missingCritical: string[];
}> {
  const sources = await getDataSourceStatus(userId);
  const connectedSources = sources.filter(s => s.is_connected).length;
  const totalSources = sources.length;

  // Critical sources for risk assessment
  const criticalSources = ['bank', 'pos', 'gps'];
  const missingCritical = criticalSources.filter(name =>
    !sources.find(s => s.source_name === name && s.is_connected)
  );

  const score = (connectedSources / totalSources) * 100;

  return {
    score,
    connectedSources,
    totalSources,
    missingCritical
  };
}
