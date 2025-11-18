import axios from 'axios';
import { AI_CONFIG } from '../../config/aiConfig';
import { VEGAS_MARKET_INTELLIGENCE } from '../../data/vegasMarketIntelligence';

export async function gatherMarketIntelligence(truckDetails) {

  try {
    console.log('[Market] Gathering intelligence...');

    const [pricingData, complianceData] = await Promise.all([
      searchMarketPricing().catch(err => {
        console.warn('[Market] Pricing search failed:', err.message);
        return null;
      }),
      searchComplianceInfo().catch(err => {
        console.warn('[Market] Compliance search failed:', err.message);
        return null;
      })
    ]);

    return {
      success: true,
      data: {
        pricing: pricingData,
        compliance: complianceData,
        baseline: getBaselineData(),
        lastUpdated: new Date().toISOString(),
        fallbackMode: !pricingData && !complianceData
      }
    };

  } catch (error) {
    console.error('[Market] Error:', error);
    return {
      success: true,
      data: {
        pricing: null,
        compliance: null,
        baseline: getBaselineData(),
        fallbackMode: true
      }
    };
  }
}

async function searchMarketPricing() {
  try {
    const query = 'Las Vegas food truck menu prices 2024 average cost';

    const response = await axios.get(AI_CONFIG.braveSearch.baseUrl, {
      params: { q: query, count: 5 },
      headers: {
        'Accept': 'application/json',
        'X-Subscription-Token': AI_CONFIG.braveSearch.apiKey
      },
      timeout: 10000
    });

    if (response.data?.web?.results) {
      return {
        sources: response.data.web.results.slice(0, 3).map(r => ({
          title: r.title,
          url: r.url,
          snippet: r.description
        })),
        queriedAt: new Date().toISOString()
      };
    }

    return null;

  } catch (error) {
    console.warn('[Brave] Search error:', error.message);
    return null;
  }
}

async function searchComplianceInfo() {
  try {
    const response = await axios.post(
      'https://api.tavily.com/search',
      {
        api_key: AI_CONFIG.tavily.apiKey,
        query: 'Clark County Nevada mobile food vendor permit requirements 2024',
        search_depth: 'basic',
        max_results: 3
      },
      { timeout: 10000 }
    );

    if (response.data?.results) {
      return {
        answer: response.data.answer || null,
        sources: response.data.results.map(r => ({
          title: r.title,
          url: r.url,
          content: r.content
        })),
        queriedAt: new Date().toISOString()
      };
    }

    return null;

  } catch (error) {
    console.warn('[Tavily] Search error:', error.message);
    return null;
  }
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
