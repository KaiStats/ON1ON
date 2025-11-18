import { VisionAnalysis, MarketData, FinancialModel } from './types';

const VEGAS_MARKET_DATA = {
  avgEventRevenue: 3500,
  avgCateringRevenue: 4200,
  avgFoodTruckRevenue: 2800,
  seasonalMultipliers: {
    spring: 1.2,
    summer: 1.4,
    fall: 1.3,
    winter: 0.9,
  },
  utilizationRates: {
    optimal: 0.85,
    good: 0.65,
    average: 0.45,
    poor: 0.25,
  },
};

export class FinancialEngine {
  calculateRevenueLeak(
    visionAnalysis: VisionAnalysis,
    marketData: MarketData,
    userData: { currentRevenue?: number; businessType: string }
  ): FinancialModel {
    const totalAssetValue = visionAnalysis.itemsDetected.reduce(
      (sum, item) => sum + item.estimatedValue,
      0
    );

    const potentialRevenue = this.calculatePotentialRevenue(
      totalAssetValue,
      marketData,
      userData.businessType
    );

    const currentRevenue = userData.currentRevenue || this.estimateCurrentRevenue(totalAssetValue);

    const revenueLeak = Math.max(0, potentialRevenue - currentRevenue);
    const leakPercentage = currentRevenue > 0 ? (revenueLeak / potentialRevenue) * 100 : 0;

    const opportunities = this.identifyOpportunities(
      visionAnalysis,
      marketData,
      currentRevenue,
      potentialRevenue
    );

    const dataQuality = this.calculateDataQuality(visionAnalysis, marketData, userData);

    return {
      currentRevenue,
      potentialRevenue,
      revenueLeak,
      leakPercentage,
      opportunities,
      dataQuality,
    };
  }

  private calculatePotentialRevenue(
    assetValue: number,
    marketData: MarketData,
    businessType: string
  ): number {
    const baseRate = this.getBaseRate(marketData, businessType);
    const utilizationRate = VEGAS_MARKET_DATA.utilizationRates.good;
    const seasonalAvg = 1.2;

    const eventsPerMonth = Math.floor((assetValue / 10000) * 8);
    const monthlyPotential = eventsPerMonth * baseRate * utilizationRate * seasonalAvg;

    return Math.round(monthlyPotential);
  }

  private getBaseRate(marketData: MarketData, businessType: string): number {
    const typeMap: { [key: string]: keyof typeof marketData.averageRates } = {
      'food truck': 'foodTrucks',
      'catering': 'cateringServices',
      'event vendor': 'eventVendors',
    };

    const key = typeMap[businessType.toLowerCase()] || 'foodTrucks';
    return marketData.averageRates[key] || VEGAS_MARKET_DATA.avgEventRevenue;
  }

  private estimateCurrentRevenue(assetValue: number): number {
    return Math.round(assetValue * 0.15);
  }

  private identifyOpportunities(
    visionAnalysis: VisionAnalysis,
    marketData: MarketData,
    currentRevenue: number,
    potentialRevenue: number
  ): Array<{
    category: string;
    currentValue: number;
    potentialValue: number;
    gap: number;
    recommendation: string;
  }> {
    const opportunities = [];

    const equipmentValue = visionAnalysis.itemsDetected
      .filter((item) => item.category.toLowerCase().includes('equipment'))
      .reduce((sum, item) => sum + item.estimatedValue, 0);

    if (equipmentValue > 5000) {
      const equipmentPotential = equipmentValue * 0.4;
      opportunities.push({
        category: 'Equipment Utilization',
        currentValue: Math.round(currentRevenue * 0.3),
        potentialValue: Math.round(equipmentPotential),
        gap: Math.round(equipmentPotential - currentRevenue * 0.3),
        recommendation: 'Increase event bookings to maximize equipment ROI',
      });
    }

    const premiumMargin = marketData.competitorPricing.high - marketData.competitorPricing.median;
    if (premiumMargin > 1000) {
      opportunities.push({
        category: 'Premium Pricing',
        currentValue: Math.round(currentRevenue),
        potentialValue: Math.round(currentRevenue * 1.35),
        gap: Math.round(currentRevenue * 0.35),
        recommendation: 'Target high-end events and corporate clients',
      });
    }

    const seasonalOpportunity = potentialRevenue * 0.2;
    opportunities.push({
      category: 'Seasonal Optimization',
      currentValue: Math.round(currentRevenue * 0.7),
      potentialValue: Math.round(currentRevenue * 0.9),
      gap: Math.round(currentRevenue * 0.2),
      recommendation: 'Focus marketing during peak spring/summer seasons',
    });

    return opportunities;
  }

  private calculateDataQuality(
    visionAnalysis: VisionAnalysis,
    marketData: MarketData,
    userData: { currentRevenue?: number }
  ): number {
    const visionQuality = visionAnalysis.overallConfidence;
    const marketQuality = marketData.sourceQuality;
    const userDataQuality = userData.currentRevenue ? 1.0 : 0.5;

    return (visionQuality * 0.4 + marketQuality * 0.4 + userDataQuality * 0.2);
  }
}
