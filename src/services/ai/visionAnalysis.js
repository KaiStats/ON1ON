import { AI_CONFIG } from '../../config/aiConfig';
import { VEGAS_MARKET_INTELLIGENCE, getMarketPrice } from '../../data/vegasMarketIntelligence';

export async function analyzePhotos(menuPhotoUrl, interiorPhotoUrl, exteriorPhotoUrl) {

  try {
    console.warn('[Vision] ⚠️ Client-side AI analysis is disabled for security');
    console.log('[Vision] ℹ️ Please use the Revenue Auditor through the Edge Function API');
    console.log('[Vision] Using demonstration analysis...');

    const demoAnalysis = generateDemoAnalysis();

    return {
      success: true,
      analysis: demoAnalysis,
      model: 'Demo Mode',
      tokensUsed: 0,
      confidence: 0.75,
      isDemoMode: true
    };

  } catch (error) {
    console.error('[Vision] Error:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

function generateDemoAnalysis() {
  const marketContext = prepareMarketContext();

  return {
    observations: {
      menu: {
        itemsSeen: ["Demo menu items", "Standard pricing visible"],
        pricesSeen: ["$3-5 range for tacos", "$8-10 for burritos"],
        concerns: ["Sample analysis - use Edge Function for real analysis"]
      },
      interior: {
        equipmentSeen: ["Standard food truck equipment"],
        layoutIssues: ["Sample layout analysis"],
        positives: ["Demo mode active"]
      },
      exterior: {
        brandingElements: ["Demo branding"],
        customerFlow: "Sample flow analysis",
        issues: ["Please use production API for real analysis"]
      }
    },
    leaks: [
      {
        category: "menu",
        issue: "Demo Analysis Active",
        annualLoss: 2000,
        explanation: "This is demonstration data. Real revenue leak analysis requires using the Edge Function API with proper API keys configured server-side.",
        fix: "Configure the Revenue Auditor Edge Function with API keys to enable real analysis.",
        costToFix: "Free",
        timeToFix: "Configuration only",
        difficulty: "Easy",
        priority: "High"
      },
      {
        category: "operations",
        issue: "Sample Finding",
        annualLoss: 1500,
        explanation: "This is a sample revenue leak finding for demonstration purposes.",
        fix: "Use the production Edge Function for actual analysis.",
        costToFix: "Free",
        timeToFix: "N/A",
        difficulty: "Easy",
        priority: "Medium"
      }
    ],
    summary: {
      totalAnnualLoss: 3500,
      efficiencyScore: 70,
      quickWins: 2,
      majorProblems: 0
    }
  };
}

function prepareMarketContext() {
  return {
    tacoPrice: getMarketPrice('tacos', 'standard'),
    burritoPrice: getMarketPrice('burritos', 'standard'),
    drinkPrice: getMarketPrice('drinks', 'soda'),
    avgDailyRevenue: VEGAS_MARKET_INTELLIGENCE.operations.revenueByEfficiency.average.dailyRevenue,
    serviceTimeTarget: VEGAS_MARKET_INTELLIGENCE.operations.serviceSpeed.average.secondsPerOrder
  };
}

export default analyzePhotos;
