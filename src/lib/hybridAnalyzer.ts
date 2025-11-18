/*
 * Hybrid Analyzer: Rules Engine + AI Enhancement
 *
 * Strategy:
 * 1. Rules engine generates instant baseline (0 cost, 0 latency)
 * 2. AI enhances with photo-specific insights (reduced tokens)
 * 3. Merge results for best of both worlds
 *
 * Benefits:
 * - Instant results while AI processes
 * - 60% cost reduction (rules handle basics)
 * - Consistent quality baseline
 * - AI focuses on photo-specific insights only
 */

import {
  generateQuickAnalysis,
  calculateEfficiencyScore,
  getCurrentSeason,
  VEGAS_MARKET_DATA,
  type RuleBasedLeak,
  type QuickAnalysis,
} from './vegasRulesEngine';

export interface HybridAnalysisResult {
  instant: QuickAnalysis; // Available immediately
  enhanced?: EnhancedAnalysis; // Available after AI processing
  strategy: 'rules-only' | 'rules-plus-ai';
  processingTime: {
    rules: number;
    ai?: number;
  };
}

export interface EnhancedAnalysis {
  photoInsights: string[]; // Specific observations from photos
  customLeaks: RuleBasedLeak[]; // Photo-specific leaks not in rules
  confidence: number;
}

/**
 * Generate instant rule-based analysis
 * Returns immediately with baseline findings
 */
export function generateInstantAnalysis(
  menuItems?: Array<{ name: string; price: number }>,
  estimatedDailySales?: number
): QuickAnalysis {
  const startTime = performance.now();

  const analysis = generateQuickAnalysis(
    menuItems,
    estimatedDailySales,
    true, // has signage (assume yes for now)
    false // participates in events (assume no)
  );

  const endTime = performance.now();
  console.log(`Rules engine analysis: ${(endTime - startTime).toFixed(2)}ms`);

  return analysis;
}

/**
 * Prepare optimized AI prompt using rule-based baseline
 * AI only needs to identify photo-specific issues
 */
export function prepareAIEnhancementPrompt(baseline: QuickAnalysis): string {
  const { season, multiplier } = getCurrentSeason();

  return `Vegas food truck photo analysis. Add photo-specific insights only.

BASELINE (already identified): ${baseline.leaks.length} leaks, $${baseline.totalAnnualLoss.toLocaleString()} total
Season: ${season} (${multiplier}x)

Focus ONLY on what you see in photos:
- Specific menu items with prices (vs $${VEGAS_MARKET_DATA.pricing.tacos.avg} taco avg, $${VEGAS_MARKET_DATA.pricing.burritos.avg} burrito avg)
- Actual equipment/workflow visible
- Real signage quality
- Specific branding issues

JSON (photo-specific findings only):
{
  "photoInsights": ["observation 1", "observation 2"],
  "customLeaks": [
    {
      "category": "menu|operations|branding",
      "issue": "5 words",
      "annualLoss": 800-4000,
      "explanation": "2 sentences",
      "fix": "specific fix",
      "costToFix": "$X",
      "timeToFix": "1 day|3 days|1 week",
      "difficulty": "easy|medium|hard",
      "priority": "high|medium|low"
    }
  ]
}

0-3 custom leaks. Only if photos show issues not covered by baseline.`;
}

/**
 * Merge rule-based and AI-enhanced results
 */
export function mergeAnalysisResults(
  baseline: QuickAnalysis,
  enhancement?: EnhancedAnalysis
): QuickAnalysis {
  if (!enhancement) {
    return baseline;
  }

  // Combine leaks, avoiding duplicates
  const allLeaks = [...baseline.leaks];

  enhancement.customLeaks.forEach(customLeak => {
    // Check if similar leak already exists
    const isDuplicate = baseline.leaks.some(
      baseLeak =>
        baseLeak.category === customLeak.category &&
        baseLeak.issue.toLowerCase().includes(customLeak.issue.toLowerCase().split(' ')[0])
    );

    if (!isDuplicate) {
      allLeaks.push(customLeak);
    }
  });

  // Recalculate total
  const totalAnnualLoss = allLeaks.reduce((sum, leak) => sum + leak.annualLoss, 0);

  return {
    ...baseline,
    leaks: allLeaks.slice(0, 7), // Keep best 7
    totalAnnualLoss,
    quickWins: allLeaks.filter(
      leak =>
        (leak.costToFix === 'Free' || leak.costToFix.includes('$0-') || parseInt(leak.costToFix) < 100) &&
        leak.difficulty === 'easy'
    ),
  };
}

/**
 * Calculate cost savings from using hybrid approach
 */
export function calculateCostSavings(): {
  aiOnly: number;
  hybrid: number;
  savings: number;
  savingsPercent: number;
} {
  const aiOnlyCost = 0.056; // Full AI analysis cost
  const rulesEngineCost = 0.0; // Free
  const aiEnhancementCost = 0.02; // Smaller prompt, focused AI call
  const hybridCost = rulesEngineCost + aiEnhancementCost;

  const savings = aiOnlyCost - hybridCost;
  const savingsPercent = (savings / aiOnlyCost) * 100;

  return {
    aiOnly: aiOnlyCost,
    hybrid: hybridCost,
    savings,
    savingsPercent,
  };
}

/**
 * Determine if AI enhancement is needed
 */
export function shouldUseAIEnhancement(
  hasPhotos: boolean,
  userRequestedDetailed: boolean = false
): boolean {
  // Use AI if:
  // 1. User has photos and wants detailed analysis
  // 2. User explicitly requested it
  // Otherwise, rules engine is sufficient

  return hasPhotos && userRequestedDetailed;
}

/**
 * Get instant preview while AI processes
 */
export function getInstantPreview(
  menuItems?: Array<{ name: string; price: number }>
): {
  estimatedLoss: string;
  topIssues: string[];
  confidence: string;
} {
  const analysis = generateInstantAnalysis(menuItems);

  const topIssues = analysis.leaks
    .sort((a, b) => b.annualLoss - a.annualLoss)
    .slice(0, 3)
    .map(leak => leak.issue);

  return {
    estimatedLoss: `$${Math.round(analysis.totalAnnualLoss / 1000)}K-$${Math.round((analysis.totalAnnualLoss * 1.2) / 1000)}K`,
    topIssues,
    confidence: 'High (based on Vegas market data)',
  };
}

/**
 * Format rule-based analysis for display
 */
export function formatForDisplay(analysis: QuickAnalysis) {
  const { season } = getCurrentSeason();

  return {
    summary: {
      totalLoss: analysis.totalAnnualLoss,
      efficiency: analysis.efficiencyScore,
      leaksFound: analysis.leaks.length,
      quickWins: analysis.quickWins.length,
      season,
    },
    leaks: analysis.leaks.map(leak => ({
      category: leak.category,
      issue: leak.issue,
      annualLoss: leak.annualLoss,
      monthlyLoss: Math.round(leak.annualLoss / 12),
      explanation: leak.explanation,
      fix: leak.fix,
      implementation: {
        cost: leak.costToFix,
        time: leak.timeToFix,
        difficulty: leak.difficulty,
      },
      priority: leak.priority,
      roi: Math.round(leak.annualLoss / (parseInt(leak.costToFix) || 1)),
    })),
    quickWins: analysis.quickWins.map(leak => ({
      issue: leak.issue,
      savings: leak.annualLoss,
      cost: leak.costToFix,
      time: leak.timeToFix,
    })),
    seasonalInsight: analysis.seasonalNote,
    benchmarks: analysis.benchmarks,
  };
}
