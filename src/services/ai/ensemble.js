import analyzePhotos from './visionAnalysis';
import gatherMarketIntelligence from './marketIntelligence';
import generateReport from './reportGeneration';
import { VEGAS_MARKET_INTELLIGENCE } from '../../data/vegasMarketIntelligence';

export async function runEnsembleAnalysis(photoUrls, userProfile) {

  const startTime = Date.now();
  const analysisId = generateAnalysisId();

  console.log('[Ensemble] Starting analysis:', analysisId);

  try {
    // STEP 1: Vision Analysis with Claude (30-40 seconds)
    console.log('[Ensemble] Step 1/4: Vision analysis...');
    const visionResult = await analyzePhotos(
      photoUrls.menu,
      photoUrls.interior,
      photoUrls.exterior
    );

    if (!visionResult.success) {
      throw new Error('Vision analysis failed: ' + visionResult.error);
    }

    // STEP 2: Market Intelligence (5-10 seconds)
    console.log('[Ensemble] Step 2/4: Market intelligence...');
    const marketResult = await gatherMarketIntelligence(userProfile);

    // STEP 3: Financial Calculations (instant)
    console.log('[Ensemble] Step 3/4: Financial modeling...');
    const financialAnalysis = calculateFinancials(
      visionResult.analysis,
      marketResult.data,
      userProfile
    );

    // STEP 4: Report Generation with GPT-4 (10-15 seconds)
    console.log('[Ensemble] Step 4/4: Generating report...');
    const reportResult = await generateReport(
      visionResult,
      marketResult.data
    );

    // STEP 5: Compile Results
    const elapsedTime = Date.now() - startTime;
    console.log(`[Ensemble] Complete in ${Math.round(elapsedTime / 1000)}s`);

    return {
      success: true,
      analysisId,
      data: {
        leaks: visionResult.analysis.leaks,
        summary: {
          ...visionResult.analysis.summary,
          ...financialAnalysis.summary
        },
        observations: visionResult.analysis.observations,
        executiveSummary: reportResult.report,

        methodology: {
          visionModel: 'Claude 3.5 Sonnet',
          visionConfidence: visionResult.confidence,
          marketIntelligence: marketResult.data.fallbackMode ?
            'ON1ON Proprietary Database' :
            'Live Web Search + ON1ON Database',
          financialModel: 'ON1ON Proprietary Model v' + VEGAS_MARKET_INTELLIGENCE.metadata.version,
          reportGeneration: 'GPT-4',
          dataPoints: VEGAS_MARKET_INTELLIGENCE.metadata.totalDataPoints,
          analysisDate: new Date().toISOString()
        },

        performance: {
          totalTimeSeconds: Math.round(elapsedTime / 1000),
          visionTokens: visionResult.tokensUsed,
          reportTokens: reportResult.tokensUsed
        },

        sources: compileSources(marketResult.data)
      }
    };

  } catch (error) {
    console.error('[Ensemble] Error:', error);

    return {
      success: false,
      analysisId,
      error: {
        message: error.message,
        timestamp: new Date().toISOString(),
        elapsedTime: Date.now() - startTime
      }
    };
  }
}

function calculateFinancials(visionAnalysis, marketData, userProfile) {
  const baseline = marketData.baseline;

  let totalAnnualLoss = visionAnalysis.summary.totalAnnualLoss || 0;

  const leaksWithCappedLoss = visionAnalysis.leaks.map(leak => {
    let cappedLoss = leak.annualLoss;

    if (cappedLoss > 4000) cappedLoss = 4000;
    if (cappedLoss < 800) cappedLoss = 800;

    return {
      ...leak,
      annualLoss: cappedLoss
    };
  });

  totalAnnualLoss = leaksWithCappedLoss.reduce((sum, leak) => sum + leak.annualLoss, 0);

  if (totalAnnualLoss > 15000) {
    const scaleFactor = 15000 / totalAnnualLoss;
    leaksWithCappedLoss.forEach(leak => {
      leak.annualLoss = Math.round(leak.annualLoss * scaleFactor);
    });
    totalAnnualLoss = 15000;
  }

  if (totalAnnualLoss < 5000 && leaksWithCappedLoss.length > 0) {
    const scaleFactor = 5000 / totalAnnualLoss;
    leaksWithCappedLoss.forEach(leak => {
      leak.annualLoss = Math.round(Math.min(4000, leak.annualLoss * scaleFactor));
    });
    totalAnnualLoss = leaksWithCappedLoss.reduce((sum, leak) => sum + leak.annualLoss, 0);
  }

  visionAnalysis.leaks = leaksWithCappedLoss;
  visionAnalysis.summary.totalAnnualLoss = totalAnnualLoss;

  const currentEstimate = baseline.operations.avgDailyRevenue *
    (visionAnalysis.summary.efficiencyScore / 100);

  const optimizedEstimate = baseline.operations.avgDailyRevenue * 1.15;

  const annualImpact = Math.min(totalAnnualLoss, (optimizedEstimate - currentEstimate) * 250);

  const totalFixCost = visionAnalysis.leaks.reduce((sum, leak) => {
    const cost = parseFixCost(leak.costToFix);
    return sum + cost;
  }, 0);

  const paybackDays = totalFixCost > 0 ?
    Math.ceil(totalFixCost / (annualImpact / 250)) : 0;

  return {
    summary: {
      currentDailyRevenue: Math.round(currentEstimate),
      optimizedDailyRevenue: Math.round(optimizedEstimate),
      totalAnnualLoss: totalAnnualLoss,
      annualImpact: Math.round(annualImpact),
      totalFixCost: totalFixCost,
      paybackPeriod: paybackDays,
      roi: totalFixCost > 0 ? Math.round((annualImpact / totalFixCost) * 100) : 999,
      efficiencyScore: visionAnalysis.summary.efficiencyScore
    }
  };
}

function parseFixCost(costString) {
  if (!costString || costString.toLowerCase().includes('free')) return 0;

  const numbers = costString.match(/\d+/g);
  if (!numbers) return 0;

  if (numbers.length > 1) {
    return (parseInt(numbers[0]) + parseInt(numbers[1])) / 2;
  }

  return parseInt(numbers[0]);
}

function compileSources(marketData) {
  const sources = [];

  sources.push({
    type: 'proprietary',
    name: 'ON1ON Vegas Market Database',
    version: VEGAS_MARKET_INTELLIGENCE.metadata.version,
    dataPoints: VEGAS_MARKET_INTELLIGENCE.metadata.totalDataPoints,
    lastUpdated: VEGAS_MARKET_INTELLIGENCE.metadata.lastUpdated
  });

  if (marketData.pricing?.sources) {
    marketData.pricing.sources.forEach(source => {
      sources.push({
        type: 'web',
        name: source.title,
        url: source.url,
        queriedAt: marketData.pricing.queriedAt
      });
    });
  }

  if (marketData.compliance?.sources) {
    marketData.compliance.sources.forEach(source => {
      sources.push({
        type: 'regulatory',
        name: source.title,
        url: source.url,
        queriedAt: marketData.compliance.queriedAt
      });
    });
  }

  return sources;
}

function generateAnalysisId() {
  return 'analysis_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

export default runEnsembleAnalysis;
