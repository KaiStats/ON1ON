/**
 * Data Ingestion Framework
 *
 * Modular system for fetching and normalizing data from external sources.
 * Each data source implements a standard interface, making it easy to
 * add new APIs or swap providers without changing the core logic.
 */

import type {
  DataSourceType,
  DataSourceConfig,
  EventsData,
  MajorEvent,
  RecurringEvent,
  ClimateData,
  PricingData
} from '../../types/city';

// =====================================================
// BASE INTERFACES
// =====================================================

export interface DataSource<T = any> {
  type: DataSourceType;
  provider: string;
  isConfigured: () => boolean;
  fetch: (params: FetchParams) => Promise<T>;
  normalize: (rawData: any) => T;
  validate: (data: T) => ValidationResult;
}

export interface FetchParams {
  cityName: string;
  state: string;
  country?: string;
  startDate?: Date;
  endDate?: Date;
  [key: string]: any;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  confidence: number; // 0-1
}

export interface DataIngestionResult<T> {
  success: boolean;
  data?: T;
  errors: string[];
  source: string;
  fetchedAt: Date;
  confidence: number;
}

// =====================================================
// EVENTS DATA SOURCES
// =====================================================

/**
 * Base Events Data Source
 */
export abstract class EventsDataSource implements DataSource<EventsData> {
  type: DataSourceType = 'events';
  abstract provider: string;

  abstract isConfigured(): boolean;
  abstract fetch(params: FetchParams): Promise<EventsData>;

  normalize(rawData: any): EventsData {
    return {
      major_events: rawData.major_events || [],
      recurring_events: rawData.recurring_events || [],
      event_density_score: rawData.event_density_score || 50,
      peak_event_months: rawData.peak_event_months || []
    };
  }

  validate(data: EventsData): ValidationResult {
    const errors: string[] = [];

    if (!Array.isArray(data.major_events)) {
      errors.push('major_events must be an array');
    }

    if (!Array.isArray(data.recurring_events)) {
      errors.push('recurring_events must be an array');
    }

    if (data.event_density_score < 0 || data.event_density_score > 100) {
      errors.push('event_density_score must be between 0 and 100');
    }

    return {
      valid: errors.length === 0,
      errors,
      confidence: errors.length === 0 ? 0.8 : 0.4
    };
  }
}

/**
 * Eventbrite API Implementation
 */
export class EventbriteDataSource extends EventsDataSource {
  provider = 'eventbrite';

  isConfigured(): boolean {
    // Eventbrite integration disabled - use edge function instead
    return false;
  }

  async fetch(params: FetchParams): Promise<EventsData> {
    throw new Error('Eventbrite integration should be implemented via edge function');

    const searchQuery = `${params.cityName}, ${params.state}`;
    const url = `https://www.eventbriteapi.com/v3/events/search/?location.address=${encodeURIComponent(searchQuery)}&expand=venue`;

    try {
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      });

      if (!response.ok) {
        throw new Error(`Eventbrite API error: ${response.status}`);
      }

      const rawData = await response.json();
      return this.normalizeEventbriteData(rawData);
    } catch (error) {
      console.error('Eventbrite fetch error:', error);
      throw error;
    }
  }

  private normalizeEventbriteData(rawData: any): EventsData {
    const events = rawData.events || [];

    const majorEvents: MajorEvent[] = events
      .filter((e: any) => e.capacity > 1000)
      .map((e: any) => ({
        name: e.name.text,
        type: this.categorizeEvent(e.category?.name || 'Other'),
        typical_attendance: e.capacity || 0,
        typical_dates: this.formatDate(e.start.local),
        food_truck_friendly: true,
        expected_revenue_multiplier: 1.5,
        permit_required: false
      }));

    return {
      major_events: majorEvents,
      recurring_events: [],
      event_density_score: Math.min(events.length * 2, 100),
      peak_event_months: this.identifyPeakMonths(events)
    };
  }

  private categorizeEvent(category: string): string {
    const mapping: Record<string, string> = {
      'Music': 'concert',
      'Food & Drink': 'festival',
      'Business': 'conference',
      'Sports & Fitness': 'sports'
    };
    return mapping[category] || 'other';
  }

  private formatDate(isoDate: string): string {
    const date = new Date(isoDate);
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  }

  private identifyPeakMonths(events: any[]): string[] {
    const monthCounts: Record<string, number> = {};

    events.forEach(e => {
      const month = new Date(e.start.local).toLocaleDateString('en-US', { month: 'long' });
      monthCounts[month] = (monthCounts[month] || 0) + 1;
    });

    return Object.entries(monthCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([month]) => month);
  }
}

/**
 * Web Scraping / AI-Based Events Discovery
 */
export class WebSearchEventsSource extends EventsDataSource {
  provider = 'web_search';

  isConfigured(): boolean {
    // Web search integration disabled - use edge function instead
    return false;
  }

  async fetch(params: FetchParams): Promise<EventsData> {
    // This would use Tavily or Brave Search to find event information
    // For now, return empty data
    return {
      major_events: [],
      recurring_events: [],
      event_density_score: 50,
      peak_event_months: []
    };
  }
}

// =====================================================
// WEATHER / CLIMATE DATA SOURCES
// =====================================================

export abstract class ClimateDataSource implements DataSource<ClimateData> {
  type: DataSourceType = 'weather';
  abstract provider: string;

  abstract isConfigured(): boolean;
  abstract fetch(params: FetchParams): Promise<ClimateData>;

  normalize(rawData: any): ClimateData {
    return rawData;
  }

  validate(data: ClimateData): ValidationResult {
    const errors: string[] = [];

    if (!data.climate_zone) {
      errors.push('climate_zone is required');
    }

    return {
      valid: errors.length === 0,
      errors,
      confidence: 0.9
    };
  }
}

/**
 * OpenWeather API Implementation
 */
export class OpenWeatherClimateSource extends ClimateDataSource {
  provider = 'openweather';

  isConfigured(): boolean {
    // OpenWeather integration disabled - use edge function instead
    return false;
  }

  async fetch(params: FetchParams): Promise<ClimateData> {
    throw new Error('OpenWeather integration should be implemented via edge function');

    const query = `${params.cityName}, ${params.state}, ${params.country || 'US'}`;
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(query)}&appid=${apiKey}&units=imperial`;

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`OpenWeather API error: ${response.status}`);
      }

      const rawData = await response.json();
      return this.normalizeOpenWeatherData(rawData);
    } catch (error) {
      console.error('OpenWeather fetch error:', error);
      throw error;
    }
  }

  private normalizeOpenWeatherData(rawData: any): ClimateData {
    return {
      climate_zone: this.determineClimateZone(rawData.coord.lat),
      average_temperatures: {},
      precipitation: {},
      extreme_weather_concerns: [],
      best_weather_months: []
    };
  }

  private determineClimateZone(latitude: number): string {
    if (Math.abs(latitude) < 23.5) return 'tropical';
    if (Math.abs(latitude) < 35) return 'subtropical';
    if (Math.abs(latitude) < 50) return 'temperate';
    return 'continental';
  }
}

// =====================================================
// PRICING DATA SOURCES
// =====================================================

export abstract class PricingDataSource implements DataSource<PricingData> {
  type: DataSourceType = 'economic';
  abstract provider: string;

  abstract isConfigured(): boolean;
  abstract fetch(params: FetchParams): Promise<PricingData>;

  normalize(rawData: any): PricingData {
    return rawData;
  }

  validate(data: PricingData): ValidationResult {
    const errors: string[] = [];

    if (!Array.isArray(data.menu_items)) {
      errors.push('menu_items must be an array');
    }

    if (data.average_ticket <= 0) {
      errors.push('average_ticket must be positive');
    }

    return {
      valid: errors.length === 0,
      errors,
      confidence: 0.6
    };
  }
}

/**
 * Web Search for Competitive Pricing
 */
export class WebSearchPricingSource extends PricingDataSource {
  provider = 'web_search_pricing';

  isConfigured(): boolean {
    // Tavily integration disabled - use edge function instead
    return false;
  }

  async fetch(params: FetchParams): Promise<PricingData> {
    // Use Tavily to search for "food truck prices in [city]"
    // Parse results and extract pricing information
    // For now, return default structure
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
}

// =====================================================
// DATA INGESTION ORCHESTRATOR
// =====================================================

export class DataIngestionOrchestrator {
  private sources: Map<DataSourceType, DataSource[]> = new Map();

  registerSource(source: DataSource): void {
    const existing = this.sources.get(source.type) || [];
    existing.push(source);
    this.sources.set(source.type, existing);
  }

  async ingest<T>(
    type: DataSourceType,
    params: FetchParams,
    preferredProvider?: string
  ): Promise<DataIngestionResult<T>> {
    const sources = this.sources.get(type) || [];

    if (sources.length === 0) {
      return {
        success: false,
        errors: [`No data sources registered for type: ${type}`],
        source: 'none',
        fetchedAt: new Date(),
        confidence: 0
      };
    }

    let targetSource: DataSource | undefined;

    if (preferredProvider) {
      targetSource = sources.find(s => s.provider === preferredProvider);
    }

    if (!targetSource) {
      targetSource = sources.find(s => s.isConfigured());
    }

    if (!targetSource) {
      return {
        success: false,
        errors: [`No configured data sources available for type: ${type}`],
        source: 'none',
        fetchedAt: new Date(),
        confidence: 0
      };
    }

    try {
      const data = await targetSource.fetch(params);
      const validation = targetSource.validate(data);

      return {
        success: validation.valid,
        data: data as T,
        errors: validation.errors,
        source: targetSource.provider,
        fetchedAt: new Date(),
        confidence: validation.confidence
      };
    } catch (error) {
      return {
        success: false,
        errors: [error instanceof Error ? error.message : 'Unknown error'],
        source: targetSource.provider,
        fetchedAt: new Date(),
        confidence: 0
      };
    }
  }

  getAvailableSources(type: DataSourceType): string[] {
    const sources = this.sources.get(type) || [];
    return sources.filter(s => s.isConfigured()).map(s => s.provider);
  }
}

// =====================================================
// DEFAULT ORCHESTRATOR INSTANCE
// =====================================================

export function createDefaultOrchestrator(): DataIngestionOrchestrator {
  const orchestrator = new DataIngestionOrchestrator();

  // Register all available data sources
  orchestrator.registerSource(new EventbriteDataSource());
  orchestrator.registerSource(new WebSearchEventsSource());
  orchestrator.registerSource(new OpenWeatherClimateSource());
  orchestrator.registerSource(new WebSearchPricingSource());

  return orchestrator;
}
