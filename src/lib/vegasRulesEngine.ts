/*
 * Vegas Food Truck Rules Engine
 *
 * Hard-coded economics and rules for instant baseline analysis.
 * Reduces AI dependency and provides consistent, fast results.
 */

export const VEGAS_MARKET_DATA = {
  // Revenue Benchmarks
  averageTicket: 12.50,
  averageDailySales: 700,
  averageMonthlyRevenue: 15400, // 22 operating days
  efficientDailySales: 1200,
  strugglingDailySales: 400,

  // Market Pricing (Vegas standards)
  pricing: {
    tacos: { min: 3.00, avg: 3.75, premium: 5.00, gourmet: 8.50 },
    burritos: { min: 7.50, avg: 10.50, premium: 13.50, gourmet: 17.00 },
    quesadillas: { min: 5.00, avg: 7.00, premium: 9.50, gourmet: 12.00 },
    drinks: { soda: 2.50, water: 2.00, specialty: 5.50, alcohol: 8.00 },
    sides: { chips: 2.00, guac: 3.50, rice: 2.50, beans: 2.50 },
  },

  // Operational Benchmarks
  operations: {
    efficientServiceTime: 90, // seconds
    averageServiceTime: 150,
    slowServiceTime: 240,
    ordersPerHourEfficient: 40,
    ordersPerHourAverage: 24,
    ordersPerHourSlow: 15,
  },

  // Seasonal Multipliers
  seasonalMultipliers: {
    peak: 1.3, // Sep-Nov, Mar-May (festival season)
    moderate: 1.0, // Jan-Feb, Dec
    slow: 0.7, // Jun-Aug (extreme heat)
  },

  // Location Multipliers
  locationMultipliers: {
    stripTourist: 2.1,
    downtownArts: 1.4,
    officeDistrict: 1.2,
    suburban: 0.8,
    residential: 0.7,
    eventVenue: 2.8,
  },

  // Event Economics
  events: {
    lifeIsBeautiful: {
      avgDailySales: 4200,
      applicationFee: 500,
      totalCosts: 2650,
      netProfit: 9950,
      days: 3,
    },
    firstFriday: {
      avgEventSales: 850,
      costs: 70,
      netProfit: 600,
      monthly: true,
    },
  },

  // Compliance Costs (Annual)
  compliance: {
    healthPermit: 450,
    businessLicense: 350,
    insurance: 4800,
    commissary: 7200, // $600/month
    vehicleInspection: 125,
    foodHandlerCards: 75, // 3 staff
    total: 13000,
    monthly: 1083,
  },

  // Common Revenue Leaks (based on industry data)
  commonLeaks: {
    underpricing: {
      avgLossPerItem: 1.50,
      avgTransactionsDay: 40,
      annualImpact: 13200, // $1.50 * 40 * 22 * 12
    },
    slowService: {
      lostCustomersPerDay: 10,
      avgTicket: 12.50,
      annualImpact: 3300, // 10 * $12.50 * 22 * 12
    },
    noUpsells: {
      missedUpsellRate: 0.3, // 30% could buy more
      avgUpsellValue: 3.50,
      annualImpact: 3465, // 40 * 0.3 * $3.50 * 22 * 12
    },
    poorSignage: {
      lostWalkUpCustomers: 5,
      avgTicket: 12.50,
      annualImpact: 1650,
    },
    missedEvents: {
      eventsPerYear: 12,
      avgNetPerEvent: 600,
      annualImpact: 7200,
    },
  },
};

export interface RuleBasedLeak {
  category: 'menu' | 'operations' | 'branding' | 'location' | 'events';
  issue: string;
  annualLoss: number;
  explanation: string;
  fix: string;
  costToFix: string;
  timeToFix: string;
  difficulty: string;
  priority: string;
  confidence: number; // 0-1
}

export interface QuickAnalysis {
  totalAnnualLoss: number;
  efficiencyScore: number;
  leaks: RuleBasedLeak[];
  benchmarks: {
    currentRevenue: number;
    targetRevenue: number;
    industryAverage: number;
  };
  quickWins: RuleBasedLeak[];
  seasonalNote: string;
}

/**
 * Get current season based on month
 */
export function getCurrentSeason(): { season: string; multiplier: number } {
  const month = new Date().getMonth() + 1; // 1-12

  // Peak: Sep-Nov (9-11), Mar-May (3-5)
  if ([3, 4, 5, 9, 10, 11].includes(month)) {
    return { season: 'peak', multiplier: VEGAS_MARKET_DATA.seasonalMultipliers.peak };
  }

  // Slow: Jun-Aug (6-8)
  if ([6, 7, 8].includes(month)) {
    return { season: 'slow', multiplier: VEGAS_MARKET_DATA.seasonalMultipliers.slow };
  }

  // Moderate: Jan, Feb, Dec
  return { season: 'moderate', multiplier: VEGAS_MARKET_DATA.seasonalMultipliers.moderate };
}

/**
 * Calculate expected revenue based on truck characteristics
 */
export function calculateExpectedRevenue(
  serviceSpeed: 'fast' | 'average' | 'slow',
  location: keyof typeof VEGAS_MARKET_DATA.locationMultipliers = 'suburban'
): number {
  const { multiplier: seasonalMultiplier } = getCurrentSeason();
  const locationMultiplier = VEGAS_MARKET_DATA.locationMultipliers[location];

  let baseRevenue = VEGAS_MARKET_DATA.averageDailySales;

  if (serviceSpeed === 'fast') {
    baseRevenue = VEGAS_MARKET_DATA.efficientDailySales;
  } else if (serviceSpeed === 'slow') {
    baseRevenue = VEGAS_MARKET_DATA.strugglingDailySales;
  }

  // Monthly revenue: daily * 22 operating days * seasonal * location
  return Math.round(baseRevenue * 22 * seasonalMultiplier * locationMultiplier);
}

/**
 * Detect pricing issues from menu data
 */
export function detectPricingLeaks(menuItems: Array<{
  name: string;
  price: number;
  category?: string;
}>): RuleBasedLeak[] {
  const leaks: RuleBasedLeak[] = [];
  let totalUnderpricing = 0;
  let itemsUnderpriced = 0;

  menuItems.forEach(item => {
    const itemLower = item.name.toLowerCase();
    let marketPrice = VEGAS_MARKET_DATA.pricing.tacos.avg;
    let category = 'tacos';

    // Detect category
    if (itemLower.includes('burrito')) {
      marketPrice = VEGAS_MARKET_DATA.pricing.burritos.avg;
      category = 'burritos';
    } else if (itemLower.includes('quesadilla')) {
      marketPrice = VEGAS_MARKET_DATA.pricing.quesadillas.avg;
      category = 'quesadillas';
    } else if (itemLower.includes('drink') || itemLower.includes('soda')) {
      marketPrice = VEGAS_MARKET_DATA.pricing.drinks.specialty;
      category = 'drinks';
    }

    const priceDiff = marketPrice - item.price;

    if (priceDiff > 1.00) {
      totalUnderpricing += priceDiff;
      itemsUnderpriced++;
    }
  });

  if (itemsUnderpriced > 0) {
    const avgGap = totalUnderpricing / itemsUnderpriced;
    const annualLoss = Math.round(avgGap * 40 * 22 * 12); // 40 orders/day

    leaks.push({
      category: 'menu',
      issue: `${itemsUnderpriced} Menu Items Underpriced`,
      annualLoss,
      explanation: `Your prices are $${avgGap.toFixed(2)} below Vegas market average. At 40 daily transactions, this costs you significant revenue.`,
      fix: `Increase prices on ${itemsUnderpriced} items to match Vegas standards ($${avgGap.toFixed(2)} average increase)`,
      costToFix: 'Free',
      timeToFix: '1 day',
      difficulty: 'easy',
      priority: 'high',
      confidence: 0.9,
    });
  }

  return leaks;
}

/**
 * Generate rule-based analysis instantly (no AI required)
 */
export function generateQuickAnalysis(
  menuItems?: Array<{ name: string; price: number }>,
  estimatedDailySales?: number,
  hasSignage: boolean = true,
  participatesInEvents: boolean = false
): QuickAnalysis {
  const leaks: RuleBasedLeak[] = [];
  const { season, multiplier } = getCurrentSeason();

  // 1. Pricing leaks (if menu provided)
  if (menuItems && menuItems.length > 0) {
    const pricingLeaks = detectPricingLeaks(menuItems);
    leaks.push(...pricingLeaks);
  } else {
    // Assume typical underpricing
    leaks.push({
      category: 'menu',
      issue: 'Menu Pricing Below Market',
      annualLoss: 8400,
      explanation: 'Vegas market data shows trucks typically underprice by $1-2 per item. With 40 daily orders, this adds up quickly.',
      fix: 'Review menu against Vegas pricing standards: tacos $4.50+, burritos $10.50+',
      costToFix: 'Free',
      timeToFix: '1 day',
      difficulty: 'easy',
      priority: 'high',
      confidence: 0.7,
    });
  }

  // 2. No upsell strategy
  leaks.push({
    category: 'menu',
    issue: 'Missing Upsell Strategy',
    annualLoss: 3465,
    explanation: '30% of customers would buy add-ons if offered. Combo meals and "make it a meal" prompts drive $3.50 average upsells.',
    fix: 'Create combo meals and train staff to suggest drinks/sides with every order',
    costToFix: '$50-100',
    timeToFix: '3 days',
    difficulty: 'easy',
    priority: 'high',
    confidence: 0.85,
  });

  // 3. Operational efficiency
  const currentRevenue = estimatedDailySales
    ? estimatedDailySales * 22
    : VEGAS_MARKET_DATA.averageMonthlyRevenue;

  const targetRevenue = VEGAS_MARKET_DATA.efficientDailySales * 22 * multiplier;
  const efficiencyGap = Math.max(0, targetRevenue - currentRevenue);

  if (efficiencyGap > 1000) {
    const annualGap = efficiencyGap * 12;
    leaks.push({
      category: 'operations',
      issue: 'Slow Service Workflow',
      annualLoss: Math.round(annualGap * 0.3), // 30% of gap is service speed
      explanation: 'Efficient Vegas trucks serve 40 orders/hour. Slow service means lost customers during peak hours (11am-2pm, 5-8pm).',
      fix: 'Reorganize prep stations, pre-prep ingredients, optimize menu for speed',
      costToFix: 'Free-$200',
      timeToFix: '1 week',
      difficulty: 'medium',
      priority: 'high',
      confidence: 0.8,
    });
  }

  // 4. Signage issues
  if (!hasSignage) {
    leaks.push({
      category: 'branding',
      issue: 'Weak Exterior Signage',
      annualLoss: 1650,
      explanation: 'Strong signage increases walk-up traffic by 15-20%. Vegas trucks lose 5+ customers daily from poor visibility.',
      fix: 'Add bold menu board with prices, upgrade truck wrap/signage, add A-frame sign',
      costToFix: '$200-800',
      timeToFix: '1 week',
      difficulty: 'medium',
      priority: 'medium',
      confidence: 0.75,
    });
  }

  // 5. Missing events
  if (!participatesInEvents) {
    leaks.push({
      category: 'events',
      issue: 'Not Targeting Vegas Events',
      annualLoss: 7200,
      explanation: 'Vegas has 12+ high-profit events yearly. First Friday alone nets $600/month. Life is Beautiful: $9,950 in 3 days.',
      fix: 'Apply to First Friday (monthly), Life is Beautiful (Sep), Downtown Summerlin events',
      costToFix: '$0-500',
      timeToFix: '1 week',
      difficulty: 'easy',
      priority: 'high',
      confidence: 0.9,
    });
  }

  // 6. No social media presence
  leaks.push({
    category: 'branding',
    issue: 'No Social Media Strategy',
    annualLoss: 2400,
    explanation: 'Vegas food trucks with active Instagram get 20-30% more catering inquiries. Catering jobs average $800 profit.',
    fix: 'Post daily location/specials on Instagram, engage with local food influencers',
    costToFix: 'Free',
    timeToFix: '1 day',
    difficulty: 'easy',
    priority: 'medium',
    confidence: 0.7,
  });

  // 7. No loyalty program
  leaks.push({
    category: 'operations',
    issue: 'No Customer Loyalty Program',
    annualLoss: 1800,
    explanation: 'Repeat customers spend 30% more. Simple punch cards increase return visits by 40%. Low-cost, high ROI.',
    fix: 'Start punch card system: buy 9, get 10th free. Costs pennies, drives repeat business',
    costToFix: '$25',
    timeToFix: '1 day',
    difficulty: 'easy',
    priority: 'medium',
    confidence: 0.8,
  });

  // Calculate totals
  const totalAnnualLoss = leaks.reduce((sum, leak) => sum + leak.annualLoss, 0);
  const targetAnnualRevenue = targetRevenue * 12;
  const currentAnnualRevenue = currentRevenue * 12;
  const efficiencyScore = Math.round((currentAnnualRevenue / targetAnnualRevenue) * 100);

  // Identify quick wins (free or cheap, easy fixes)
  const quickWins = leaks.filter(leak =>
    (leak.costToFix === 'Free' || leak.costToFix.includes('$0') || leak.costToFix.includes('$25')) &&
    leak.difficulty === 'easy'
  );

  // Seasonal note
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentMonth = monthNames[new Date().getMonth()];

  let seasonalNote = '';
  if (season === 'peak') {
    seasonalNote = `${currentMonth} is PEAK season in Vegas (${multiplier}x multiplier). Festival season - implement fixes NOW for maximum impact.`;
  } else if (season === 'slow') {
    seasonalNote = `${currentMonth} is slow season (${multiplier}x multiplier). Use this time to optimize operations before peak season returns.`;
  } else {
    seasonalNote = `${currentMonth} is moderate season. Good time to implement changes before peak season (Mar-May, Sep-Nov).`;
  }

  return {
    totalAnnualLoss,
    efficiencyScore,
    leaks,
    benchmarks: {
      currentRevenue: currentAnnualRevenue,
      targetRevenue: targetAnnualRevenue,
      industryAverage: VEGAS_MARKET_DATA.averageMonthlyRevenue * 12,
    },
    quickWins,
    seasonalNote,
  };
}

/**
 * Calculate efficiency score based on revenue
 */
export function calculateEfficiencyScore(
  currentMonthlyRevenue: number,
  location: keyof typeof VEGAS_MARKET_DATA.locationMultipliers = 'suburban'
): number {
  const { multiplier } = getCurrentSeason();
  const locationMultiplier = VEGAS_MARKET_DATA.locationMultipliers[location];
  const targetRevenue = VEGAS_MARKET_DATA.efficientDailySales * 22 * multiplier * locationMultiplier;

  return Math.min(100, Math.round((currentMonthlyRevenue / targetRevenue) * 100));
}

/**
 * Get compliance cost breakdown
 */
export function getComplianceCosts(): typeof VEGAS_MARKET_DATA.compliance {
  return VEGAS_MARKET_DATA.compliance;
}

/**
 * Get event opportunities
 */
export function getEventOpportunities() {
  return VEGAS_MARKET_DATA.events;
}

/**
 * Validate if price is within market range
 */
export function isPriceOptimal(item: string, price: number): {
  optimal: boolean;
  marketAvg: number;
  suggestion: string;
} {
  const itemLower = item.toLowerCase();
  let marketAvg = VEGAS_MARKET_DATA.pricing.tacos.avg;
  let category = 'taco';

  if (itemLower.includes('burrito')) {
    marketAvg = VEGAS_MARKET_DATA.pricing.burritos.avg;
    category = 'burrito';
  } else if (itemLower.includes('quesadilla')) {
    marketAvg = VEGAS_MARKET_DATA.pricing.quesadillas.avg;
    category = 'quesadilla';
  }

  const diff = marketAvg - price;
  const optimal = Math.abs(diff) < 1.00;

  let suggestion = '';
  if (diff > 1.00) {
    suggestion = `Increase to $${marketAvg.toFixed(2)} (Vegas standard for ${category}s)`;
  } else if (diff < -1.00) {
    suggestion = `Price is above market avg. Consider if premium quality justifies it.`;
  } else {
    suggestion = 'Price is optimal for Vegas market';
  }

  return { optimal, marketAvg, suggestion };
}
