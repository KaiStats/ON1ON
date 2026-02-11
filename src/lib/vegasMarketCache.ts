/**
 * Vegas Market Intelligence Caching Layer
 *
 * Optimizes market data access with O(1) lookups and smart caching
 * Reduces redundant calculations and API calls
 */

import { VEGAS_MARKET_DATA } from './vegasRulesEngine';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

class VegasMarketCache {
  private cache: Map<string, CacheEntry<any>>;
  private pricingIndex: Map<string, any>;
  private eventIndex: Map<string, any>;
  private initialized: boolean = false;

  constructor() {
    this.cache = new Map();
    this.pricingIndex = new Map();
    this.eventIndex = new Map();
    this.initializeIndexes();
  }

  private initializeIndexes(): void {
    if (this.initialized) return;

    // Build pricing index for O(1) lookups
    Object.entries(VEGAS_MARKET_DATA.pricing).forEach(([category, tiers]) => {
      if (typeof tiers === 'object') {
        Object.entries(tiers).forEach(([tier, price]) => {
          const key = `${category}-${tier}`;
          this.pricingIndex.set(key, price);
        });
      }
    });

    // Build event index for O(1) lookups
    Object.entries(VEGAS_MARKET_DATA.events).forEach(([eventName, eventData]) => {
      this.eventIndex.set(eventName.toLowerCase(), eventData);
    });

    this.initialized = true;
  }

  /**
   * Get market price with O(1) lookup instead of O(n) iteration
   */
  getMarketPrice(item: string, tier: 'min' | 'avg' | 'premium' | 'gourmet' = 'avg'): number {
    const key = `${item.toLowerCase()}-${tier}`;
    return this.pricingIndex.get(key) || 0;
  }

  /**
   * Get event data with O(1) lookup
   */
  getEventData(eventName: string): any {
    return this.eventIndex.get(eventName.toLowerCase());
  }

  /**
   * Calculate seasonal multiplier with caching
   */
  getSeasonalMultiplier(month: number): number {
    const cacheKey = `seasonal-${month}`;
    const cached = this.get<number>(cacheKey);
    if (cached !== null) return cached;

    let multiplier: number;
    if ([9, 10, 11, 3, 4, 5].includes(month)) {
      multiplier = VEGAS_MARKET_DATA.seasonalMultipliers.peak;
    } else if ([6, 7, 8].includes(month)) {
      multiplier = VEGAS_MARKET_DATA.seasonalMultipliers.slow;
    } else {
      multiplier = VEGAS_MARKET_DATA.seasonalMultipliers.moderate;
    }

    this.set(cacheKey, multiplier, 86400000); // Cache for 24 hours
    return multiplier;
  }

  /**
   * Get location multiplier with caching
   */
  getLocationMultiplier(locationType: string): number {
    const cacheKey = `location-${locationType}`;
    const cached = this.get<number>(cacheKey);
    if (cached !== null) return cached;

    const multiplier = (VEGAS_MARKET_DATA.locationMultipliers as any)[locationType] || 1.0;
    this.set(cacheKey, multiplier, 86400000); // Cache for 24 hours
    return multiplier;
  }

  /**
   * Calculate projected daily revenue with all multipliers
   */
  calculateProjectedRevenue(
    baseRevenue: number,
    month: number,
    locationType?: string
  ): number {
    const cacheKey = `revenue-${baseRevenue}-${month}-${locationType}`;
    const cached = this.get<number>(cacheKey);
    if (cached !== null) return cached;

    let projected = baseRevenue;
    projected *= this.getSeasonalMultiplier(month);
    if (locationType) {
      projected *= this.getLocationMultiplier(locationType);
    }

    this.set(cacheKey, projected, 3600000); // Cache for 1 hour
    return Math.round(projected);
  }

  /**
   * Get compliance costs summary
   */
  getComplianceCosts(): typeof VEGAS_MARKET_DATA.compliance {
    const cacheKey = 'compliance-costs';
    const cached = this.get<typeof VEGAS_MARKET_DATA.compliance>(cacheKey);
    if (cached !== null) return cached;

    const costs = VEGAS_MARKET_DATA.compliance;
    this.set(cacheKey, costs, 2592000000); // Cache for 30 days
    return costs;
  }

  /**
   * Get common revenue leaks
   */
  getRevenueLeaks(): typeof VEGAS_MARKET_DATA.commonLeaks {
    const cacheKey = 'revenue-leaks';
    const cached = this.get<typeof VEGAS_MARKET_DATA.commonLeaks>(cacheKey);
    if (cached !== null) return cached;

    const leaks = VEGAS_MARKET_DATA.commonLeaks;
    this.set(cacheKey, leaks, 86400000); // Cache for 24 hours
    return leaks;
  }

  /**
   * Build prompt context string (cached)
   */
  buildPricingContext(): string {
    const cacheKey = 'pricing-context';
    const cached = this.get<string>(cacheKey);
    if (cached !== null) return cached;

    const context = `Vegas Market Standards:
- Tacos: $${VEGAS_MARKET_DATA.pricing.tacos.min}-${VEGAS_MARKET_DATA.pricing.tacos.gourmet}
- Burritos: $${VEGAS_MARKET_DATA.pricing.burritos.min}-${VEGAS_MARKET_DATA.pricing.burritos.gourmet}
- Daily Sales: Efficient=$${VEGAS_MARKET_DATA.efficientDailySales}, Avg=$${VEGAS_MARKET_DATA.averageDailySales}
- Service Time: ${VEGAS_MARKET_DATA.operations.efficientServiceTime}s (efficient) to ${VEGAS_MARKET_DATA.operations.slowServiceTime}s (slow)
- Annual Compliance: $${VEGAS_MARKET_DATA.compliance.total}`;

    this.set(cacheKey, context, 604800000); // Cache for 7 days
    return context;
  }

  /**
   * Generic cache getter
   */
  private get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    const now = Date.now();
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }

    return entry.data as T;
  }

  /**
   * Generic cache setter
   */
  private set<T>(key: string, data: T, ttl: number): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  }

  /**
   * Clear entire cache
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Clear expired entries
   */
  clearExpired(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * Get cache statistics
   */
  getStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
    };
  }
}

// Singleton instance
export const vegasMarketCache = new VegasMarketCache();

// Auto-cleanup expired entries every 5 minutes
if (typeof window !== 'undefined') {
  setInterval(() => {
    vegasMarketCache.clearExpired();
  }, 300000);
}

export default vegasMarketCache;
