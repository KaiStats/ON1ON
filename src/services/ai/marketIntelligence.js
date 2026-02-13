import { VEGAS_MARKET_INTELLIGENCE } from '../../data/vegasMarketIntelligence';

export async function gatherMarketIntelligence(truckDetails) {
  console.log('[Market] Loading baseline intelligence...');
  console.log('[Market] ℹ️ Real-time market data searches moved to Edge Functions');

  return {
    success: true,
    data: {
      pricing: null,
      compliance: null,
      baseline: getBaselineData(),
      lastUpdated: new Date().toISOString(),
      fallbackMode: true
    }
  };
}

function getBaselineData() {
  return {
    pricing: {
      tacos: VEGAS_MARKET_INTELLIGENCE.pricing.tacos,
      burritos: VEGAS_MARKET_INTELLIGENCE.pricing.burritos,
      drinks: VEGAS_MARKET_INTELLIGENCE.pricing.drinks
    },
    operations: {
      avgDailyRevenue: VEGAS_MARKET_INTELLIGENCE.operations.revenueByEfficiency.average.dailyRevenue,
      avgTicket: VEGAS_MARKET_INTELLIGENCE.operations.revenueByEfficiency.average.avgTicket
    },
    compliance: {
      healthPermit: VEGAS_MARKET_INTELLIGENCE.compliance.clarkCounty.healthPermit.initialCost,
      insurance: VEGAS_MARKET_INTELLIGENCE.compliance.clarkCounty.insurance.minimumLiability
    },
    source: 'ON1ON Proprietary Database v' + VEGAS_MARKET_INTELLIGENCE.metadata.version
  };
}

export default gatherMarketIntelligence;
