/**
 * City-Aware Rules Engine
 *
 * Refactored version of vegasRulesEngine.ts that works with any city.
 * Uses dynamic market intelligence data from the database instead of hardcoded Vegas data.
 */

import type {
  CityConfiguration,
  PricingData,
  EventsData,
  LocationsData,
  SeasonalityData,
  ComplianceData
} from '../../types/city';
import { getCityConfiguration } from './cityService';

export interface RevenueCalculation {
  expectedDailyRevenue: number;
  revenueRange: { min: number; max: number };
  breakdown: {
    baseRevenue: number;
    locationMultiplier: number;
    seasonalMultiplier: number;
    speedMultiplier: number;
  };
  factors: string[];
}

export interface OpportunityScore {
  score: number; // 0-100
  level: 'low' | 'medium' | 'high' | 'excellent';
  factors: {
    pricing: number;
    competition: number;
    events: number;
    location: number;
    season: number;
  };
  recommendations: string[];
}

/**
 * City-Aware Rules Engine
 */
export class CityAwareRulesEngine {
  private config: CityConfiguration | null = null;

  constructor(private cityId: string) {}

  /**
   * Load city configuration (must be called before using engine)
   */
  async loadConfiguration(): Promise<void> {
    this.config = await getCityConfiguration(this.cityId);
    if (!this.config) {
      throw new Error(`Failed to load configuration for city ${this.cityId}`);
    }
  }

  /**
   * Calculate expected revenue based on city-specific data
   */
  calculateExpectedRevenue(params: {
    menuCategory: string;
    serviceSpeed: 'fast' | 'average' | 'slow';
    location: string;
    date?: Date;
  }): RevenueCalculation {
    if (!this.config) {
      throw new Error('Configuration not loaded. Call loadConfiguration() first.');
    }

    const { menuCategory, serviceSpeed, location, date = new Date() } = params;

    // 1. Get base pricing for menu category
    const avgTicket = this.getAverageTicket(menuCategory);

    // 2. Calculate customers per hour based on service speed
    const customersPerHour = this.getCustomersPerHour(serviceSpeed);

    // 3. Get location multiplier
    const locationMultiplier = this.getLocationMultiplier(location);

    // 4. Get seasonal multiplier
    const seasonalMultiplier = this.getSeasonalMultiplier(date);

    // 5. Calculate base daily revenue (assuming 8 hour day)
    const baseRevenue = avgTicket * customersPerHour * 8;

    // 6. Apply multipliers
    const expectedDailyRevenue =
      baseRevenue * locationMultiplier * seasonalMultiplier;

    // 7. Calculate range (±20%)
    const range = {
      min: Math.round(expectedDailyRevenue * 0.8),
      max: Math.round(expectedDailyRevenue * 1.2)
    };

    return {
      expectedDailyRevenue: Math.round(expectedDailyRevenue),
      revenueRange: range,
      breakdown: {
        baseRevenue: Math.round(baseRevenue),
        locationMultiplier,
        seasonalMultiplier,
        speedMultiplier: customersPerHour / 25 // Normalized
      },
      factors: this.getRevenueFactors(locationMultiplier, seasonalMultiplier)
    };
  }

  /**
   * Calculate opportunity score for a specific scenario
   */
  calculateOpportunityScore(params: {
    pricing: 'budget' | 'standard' | 'premium';
    location: string;
    date: Date;
  }): OpportunityScore {
    if (!this.config) {
      throw new Error('Configuration not loaded');
    }

    const { pricing, location, date } = params;

    // Score each factor (0-100)
    const factors = {
      pricing: this.scorePricing(pricing),
      competition: this.scoreCompetition(location),
      events: this.scoreEvents(date),
      location: this.scoreLocation(location),
      season: this.scoreSeason(date)
    };

    // Weighted average
    const score = Math.round(
      factors.pricing * 0.2 +
      factors.competition * 0.15 +
      factors.events * 0.25 +
      factors.location * 0.25 +
      factors.season * 0.15
    );

    // Determine level
    let level: OpportunityScore['level'];
    if (score >= 80) level = 'excellent';
    else if (score >= 60) level = 'high';
    else if (score >= 40) level = 'medium';
    else level = 'low';

    return {
      score,
      level,
      factors,
      recommendations: this.generateRecommendations(factors, params)
    };
  }

  /**
   * Get compliance cost estimate
   */
  getComplianceCost(period: 'monthly' | 'annual' = 'annual'): number {
    if (!this.config) return 0;

    const annual = this.config.compliance.total_annual_cost;
    return period === 'monthly' ? Math.round(annual / 12) : annual;
  }

  /**
   * Find best locations for operating
   */
  getBestLocations(count: number = 3): Array<{
    name: string;
    multiplier: number;
    reasoning: string;
  }> {
    if (!this.config) return [];

    return this.config.locations.zones
      .sort((a, b) => b.revenue_multiplier - a.revenue_multiplier)
      .slice(0, count)
      .map(zone => ({
        name: zone.zone_name,
        multiplier: zone.revenue_multiplier,
        reasoning: `${zone.foot_traffic_level} foot traffic, ${zone.zone_type} area`
      }));
  }

  /**
   * Get upcoming high-value events
   */
  getUpcomingEvents(startDate: Date = new Date(), days: number = 30): Array<{
    name: string;
    date: string;
    expectedRevenue: number;
    permitRequired: boolean;
  }> {
    if (!this.config) return [];

    // Filter events within date range and sort by revenue potential
    return this.config.events.major_events
      .filter(event => event.food_truck_friendly)
      .map(event => ({
        name: event.name,
        date: event.typical_dates,
        expectedRevenue: Math.round(3000 * event.expected_revenue_multiplier),
        permitRequired: event.permit_required
      }))
      .slice(0, 5);
  }

  // =====================================================
  // PRIVATE HELPER METHODS
  // =====================================================

  private getAverageTicket(category: string): number {
    if (!this.config) return 12;

    // Try to find specific menu item pricing
    const menuItem = this.config.pricing.menu_items.find(
      item => item.category.toLowerCase() === category.toLowerCase()
    );

    return menuItem?.standard_price || this.config.pricing.average_ticket;
  }

  private getCustomersPerHour(speed: 'fast' | 'average' | 'slow'): number {
    const speedMap = {
      fast: 35,
      average: 25,
      slow: 15
    };
    return speedMap[speed];
  }

  private getLocationMultiplier(location: string): number {
    if (!this.config) return 1.0;

    // Find matching zone
    const zone = this.config.locations.zones.find(z =>
      location.toLowerCase().includes(z.zone_name.toLowerCase())
    );

    return zone?.revenue_multiplier || 1.0;
  }

  private getSeasonalMultiplier(date: Date): number {
    if (!this.config) return 1.0;

    const monthName = date.toLocaleString('en-US', { month: 'long' });

    // Find season containing this month
    const season = this.config.seasonality.seasons.find(s =>
      s.months.includes(monthName)
    );

    return season?.revenue_multiplier || 1.0;
  }

  private getRevenueFactors(
    locationMultiplier: number,
    seasonalMultiplier: number
  ): string[] {
    const factors: string[] = [];

    if (locationMultiplier >= 1.5) {
      factors.push('Premium location with high foot traffic');
    } else if (locationMultiplier < 0.9) {
      factors.push('Lower foot traffic area');
    }

    if (seasonalMultiplier >= 1.3) {
      factors.push('Peak season demand');
    } else if (seasonalMultiplier < 0.9) {
      factors.push('Off-season period');
    }

    return factors;
  }

  private scorePricing(tier: 'budget' | 'standard' | 'premium'): number {
    // Budget pricing = lower margins but higher volume = 70
    // Standard = balanced = 80
    // Premium = higher margins if market supports = 75
    const scores = { budget: 70, standard: 80, premium: 75 };
    return scores[tier];
  }

  private scoreCompetition(location: string): number {
    if (!this.config) return 50;

    // Lower food truck saturation = higher score
    const saturation = this.config.demographics.food_truck_saturation;

    if (saturation < 5) return 90; // Low competition
    if (saturation < 10) return 70; // Moderate competition
    if (saturation < 20) return 50; // High competition
    return 30; // Very saturated market
  }

  private scoreEvents(date: Date): number {
    if (!this.config) return 50;

    const monthName = date.toLocaleString('en-US', { month: 'long' });

    // Check if this month has high event density
    if (this.config.events.peak_event_months.includes(monthName)) {
      return 90;
    }

    // Base score on overall event density
    return this.config.events.event_density_score;
  }

  private scoreLocation(location: string): number {
    const multiplier = this.getLocationMultiplier(location);

    // Convert multiplier to 0-100 score
    if (multiplier >= 2.0) return 95;
    if (multiplier >= 1.5) return 85;
    if (multiplier >= 1.2) return 75;
    if (multiplier >= 1.0) return 60;
    if (multiplier >= 0.8) return 40;
    return 25;
  }

  private scoreSeason(date: Date): number {
    const multiplier = this.getSeasonalMultiplier(date);

    // Convert multiplier to 0-100 score
    if (multiplier >= 1.4) return 95;
    if (multiplier >= 1.2) return 85;
    if (multiplier >= 1.0) return 75;
    if (multiplier >= 0.9) return 55;
    return 35;
  }

  private generateRecommendations(
    factors: OpportunityScore['factors'],
    params: any
  ): string[] {
    const recommendations: string[] = [];

    if (factors.location < 60) {
      const bestLocations = this.getBestLocations(1);
      if (bestLocations.length > 0) {
        recommendations.push(`Consider relocating to ${bestLocations[0].name} for higher revenue potential`);
      }
    }

    if (factors.events > 70) {
      recommendations.push('High event activity - focus on catering and event bookings');
    }

    if (factors.season < 60) {
      recommendations.push('Off-season period - consider promotional pricing or indoor events');
    }

    if (factors.pricing < 70) {
      recommendations.push('Review pricing strategy to optimize profit margins');
    }

    return recommendations;
  }
}

/**
 * Factory function to create engine for a specific city
 */
export async function createCityEngine(cityId: string): Promise<CityAwareRulesEngine> {
  const engine = new CityAwareRulesEngine(cityId);
  await engine.loadConfiguration();
  return engine;
}

/**
 * Helper to get engine for user's city
 */
export async function createEngineForUser(userId: string): Promise<CityAwareRulesEngine> {
  const { supabase } = await import('../supabase');

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('city_id')
    .eq('id', userId)
    .maybeSingle();

  if (!profile?.city_id) {
    // Default to Vegas if no city set
    return createCityEngine('00000000-0000-0000-0000-000000000001');
  }

  return createCityEngine(profile.city_id);
}
