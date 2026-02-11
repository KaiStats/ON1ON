export type SubscriptionTier = 'free' | 'starter' | 'pro' | 'enterprise' | 'autopilot' | 'autopilot_elite' | 'vip_concierge';

export interface TierFeatures {
  name: string;
  displayName: string;
  badge?: string;
  price: number;
  annualPrice: number;
  currency: string;
  features: {
    // Core Features
    revenue_scans_per_month: number | 'unlimited';
    competitor_monitoring: boolean;
    market_intelligence: boolean;

    // Analysis Features
    manual_recommendations: boolean;
    advanced_competitor_alerts: boolean;
    quick_wins_dashboard: boolean;
    success_tracking: boolean;

    // Autopilot Features
    autopilot_enabled: boolean;
    autopilot_locations: number | 'unlimited';
    daily_sms_recommendations: boolean;
    ai_powered_recommendations: boolean;
    weather_optimization: boolean;
    auto_apply_events: boolean;
    learning_algorithm: boolean;
    weekly_revenue_reports: boolean;
    performance_tracking: boolean;
    predictive_modeling: boolean;
    cross_location_learning: boolean;

    // Premium Features
    dedicated_strategist: boolean;
    custom_ai_training: boolean;
    board_level_reporting: boolean;
    strategic_planning: boolean;
    early_feature_access: boolean;
    product_roadmap_influence: boolean;

    // Support
    support_level: 'email' | 'priority_email' | 'priority_phone' | 'dedicated' | 'white_glove' | 'vip';
    response_time: string;
    strategy_calls: string;

    // Add-ons Available
    multi_location_available: boolean;
    white_glove_onboarding_available: boolean;
    custom_features_available: boolean;
  };
  limits: {
    revenue_scans: number | null;
    competitor_alerts: number | null;
    quick_wins: number | null;
    success_tracking_goals: number | null;
    locations: number | null;
  };
  expectedRevenue: {
    min: number;
    max: number;
    description: string;
  };
  roi: {
    min: number;
    max: number;
  };
}

export const SUBSCRIPTION_TIERS: Record<SubscriptionTier, TierFeatures> = {
  free: {
    name: 'free',
    displayName: 'Free Trial',
    price: 0,
    annualPrice: 0,
    currency: 'USD',
    features: {
      revenue_scans_per_month: 1,
      competitor_monitoring: false,
      market_intelligence: false,
      manual_recommendations: false,
      advanced_competitor_alerts: false,
      quick_wins_dashboard: false,
      success_tracking: false,
      autopilot_enabled: false,
      autopilot_locations: 0,
      daily_sms_recommendations: false,
      ai_powered_recommendations: false,
      weather_optimization: false,
      auto_apply_events: false,
      learning_algorithm: false,
      weekly_revenue_reports: false,
      performance_tracking: false,
      predictive_modeling: false,
      cross_location_learning: false,
      dedicated_strategist: false,
      custom_ai_training: false,
      board_level_reporting: false,
      strategic_planning: false,
      early_feature_access: false,
      product_roadmap_influence: false,
      support_level: 'email',
      response_time: '48 hours',
      strategy_calls: 'None',
      multi_location_available: false,
      white_glove_onboarding_available: false,
      custom_features_available: false,
    },
    limits: {
      revenue_scans: 1,
      competitor_alerts: 0,
      quick_wins: 0,
      success_tracking_goals: 0,
      locations: 1,
    },
    expectedRevenue: {
      min: 0,
      max: 5000,
      description: 'Test drive revenue intelligence',
    },
    roi: {
      min: 0,
      max: 0,
    },
  },

  starter: {
    name: 'starter',
    displayName: 'Starter',
    badge: 'The Weekend Warrior',
    price: 47,
    annualPrice: 470,
    currency: 'USD',
    features: {
      revenue_scans_per_month: 10,
      competitor_monitoring: true,
      market_intelligence: true,
      manual_recommendations: true,
      advanced_competitor_alerts: false,
      quick_wins_dashboard: true,
      success_tracking: false,
      autopilot_enabled: false,
      autopilot_locations: 0,
      daily_sms_recommendations: false,
      ai_powered_recommendations: false,
      weather_optimization: false,
      auto_apply_events: false,
      learning_algorithm: false,
      weekly_revenue_reports: false,
      performance_tracking: false,
      predictive_modeling: false,
      cross_location_learning: false,
      dedicated_strategist: false,
      custom_ai_training: false,
      board_level_reporting: false,
      strategic_planning: false,
      early_feature_access: false,
      product_roadmap_influence: false,
      support_level: 'email',
      response_time: '24 hours',
      strategy_calls: 'None',
      multi_location_available: false,
      white_glove_onboarding_available: false,
      custom_features_available: false,
    },
    limits: {
      revenue_scans: 10,
      competitor_alerts: 20,
      quick_wins: null,
      success_tracking_goals: 0,
      locations: 1,
    },
    expectedRevenue: {
      min: 150,
      max: 150,
      description: 'Part-time operator making $2,000-4,000/month',
    },
    roi: {
      min: 3.2,
      max: 3.2,
    },
  },

  pro: {
    name: 'pro',
    displayName: 'Pro',
    badge: 'Most Popular',
    price: 147,
    annualPrice: 1470,
    currency: 'USD',
    features: {
      revenue_scans_per_month: 'unlimited',
      competitor_monitoring: true,
      market_intelligence: true,
      manual_recommendations: true,
      advanced_competitor_alerts: true,
      quick_wins_dashboard: true,
      success_tracking: true,
      autopilot_enabled: false,
      autopilot_locations: 0,
      daily_sms_recommendations: false,
      ai_powered_recommendations: false,
      weather_optimization: false,
      auto_apply_events: false,
      learning_algorithm: false,
      weekly_revenue_reports: true,
      performance_tracking: true,
      predictive_modeling: false,
      cross_location_learning: false,
      dedicated_strategist: false,
      custom_ai_training: false,
      board_level_reporting: false,
      strategic_planning: false,
      early_feature_access: false,
      product_roadmap_influence: false,
      support_level: 'priority_email',
      response_time: '6 hours',
      strategy_calls: 'None',
      multi_location_available: false,
      white_glove_onboarding_available: false,
      custom_features_available: false,
    },
    limits: {
      revenue_scans: null,
      competitor_alerts: null,
      quick_wins: null,
      success_tracking_goals: 20,
      locations: 1,
    },
    expectedRevenue: {
      min: 950,
      max: 950,
      description: 'Full-time solo operator making $4,000-8,000/month',
    },
    roi: {
      min: 6.5,
      max: 6.5,
    },
  },

  enterprise: {
    name: 'enterprise',
    displayName: 'Enterprise',
    badge: 'The Power Player',
    price: 397,
    annualPrice: 3970,
    currency: 'USD',
    features: {
      revenue_scans_per_month: 'unlimited',
      competitor_monitoring: true,
      market_intelligence: true,
      manual_recommendations: true,
      advanced_competitor_alerts: true,
      quick_wins_dashboard: true,
      success_tracking: true,
      autopilot_enabled: false,
      autopilot_locations: 0,
      daily_sms_recommendations: false,
      ai_powered_recommendations: false,
      weather_optimization: false,
      auto_apply_events: false,
      learning_algorithm: false,
      weekly_revenue_reports: true,
      performance_tracking: true,
      predictive_modeling: true,
      cross_location_learning: true,
      dedicated_strategist: false,
      custom_ai_training: false,
      board_level_reporting: false,
      strategic_planning: false,
      early_feature_access: false,
      product_roadmap_influence: false,
      support_level: 'priority_phone',
      response_time: '2 hours',
      strategy_calls: 'Monthly',
      multi_location_available: true,
      white_glove_onboarding_available: true,
      custom_features_available: false,
    },
    limits: {
      revenue_scans: null,
      competitor_alerts: null,
      quick_wins: null,
      success_tracking_goals: null,
      locations: 5,
    },
    expectedRevenue: {
      min: 3100,
      max: 3100,
      description: 'Multi-truck operation ready to dominate',
    },
    roi: {
      min: 7.8,
      max: 7.8,
    },
  },

  autopilot: {
    name: 'autopilot',
    displayName: 'Autopilot',
    badge: 'Premium Tier',
    price: 697,
    annualPrice: 6970,
    currency: 'USD',
    features: {
      revenue_scans_per_month: 'unlimited',
      competitor_monitoring: true,
      market_intelligence: true,
      manual_recommendations: true,
      advanced_competitor_alerts: true,
      quick_wins_dashboard: true,
      success_tracking: true,
      autopilot_enabled: true,
      autopilot_locations: 1,
      daily_sms_recommendations: true,
      ai_powered_recommendations: true,
      weather_optimization: true,
      auto_apply_events: true,
      learning_algorithm: true,
      weekly_revenue_reports: true,
      performance_tracking: true,
      predictive_modeling: true,
      cross_location_learning: false,
      dedicated_strategist: false,
      custom_ai_training: false,
      board_level_reporting: false,
      strategic_planning: false,
      early_feature_access: false,
      product_roadmap_influence: false,
      support_level: 'priority_phone',
      response_time: '1 hour',
      strategy_calls: 'Monthly',
      multi_location_available: true,
      white_glove_onboarding_available: true,
      custom_features_available: false,
    },
    limits: {
      revenue_scans: null,
      competitor_alerts: null,
      quick_wins: null,
      success_tracking_goals: null,
      locations: 1,
    },
    expectedRevenue: {
      min: 6300,
      max: 6300,
      description: 'Serious operator ready for hands-free growth',
    },
    roi: {
      min: 9.0,
      max: 9.0,
    },
  },

  autopilot_elite: {
    name: 'autopilot_elite',
    displayName: 'Autopilot Elite',
    badge: 'Premium',
    price: 2997,
    annualPrice: 28771,
    currency: 'USD',
    features: {
      revenue_scans_per_month: 'unlimited',
      competitor_monitoring: true,
      market_intelligence: true,
      manual_recommendations: true,
      advanced_competitor_alerts: true,
      quick_wins_dashboard: true,
      success_tracking: true,
      autopilot_enabled: true,
      autopilot_locations: 10,
      daily_sms_recommendations: true,
      ai_powered_recommendations: true,
      weather_optimization: true,
      auto_apply_events: true,
      learning_algorithm: true,
      weekly_revenue_reports: true,
      performance_tracking: true,
      predictive_modeling: true,
      cross_location_learning: true,
      dedicated_strategist: false,
      custom_ai_training: false,
      board_level_reporting: false,
      strategic_planning: false,
      early_feature_access: false,
      product_roadmap_influence: false,
      support_level: 'dedicated',
      response_time: '30 minutes',
      strategy_calls: 'Bi-weekly',
      multi_location_available: true,
      white_glove_onboarding_available: true,
      custom_features_available: false,
    },
    limits: {
      revenue_scans: null,
      competitor_alerts: null,
      quick_wins: null,
      success_tracking_goals: null,
      locations: 10,
    },
    expectedRevenue: {
      min: 300000,
      max: 500000,
      description: 'Multi-location autopilot empire',
    },
    roi: {
      min: 100,
      max: 167,
    },
  },

  vip_concierge: {
    name: 'vip_concierge',
    displayName: 'VIP Concierge',
    badge: 'Ultra-Premium',
    price: 4997,
    annualPrice: 47971,
    currency: 'USD',
    features: {
      revenue_scans_per_month: 'unlimited',
      competitor_monitoring: true,
      market_intelligence: true,
      manual_recommendations: true,
      advanced_competitor_alerts: true,
      quick_wins_dashboard: true,
      success_tracking: true,
      autopilot_enabled: true,
      autopilot_locations: 'unlimited',
      daily_sms_recommendations: true,
      ai_powered_recommendations: true,
      weather_optimization: true,
      auto_apply_events: true,
      learning_algorithm: true,
      weekly_revenue_reports: true,
      performance_tracking: true,
      predictive_modeling: true,
      cross_location_learning: true,
      dedicated_strategist: true,
      custom_ai_training: true,
      board_level_reporting: true,
      strategic_planning: true,
      early_feature_access: true,
      product_roadmap_influence: true,
      support_level: 'vip',
      response_time: '15 minutes',
      strategy_calls: 'Weekly',
      multi_location_available: true,
      white_glove_onboarding_available: true,
      custom_features_available: true,
    },
    limits: {
      revenue_scans: null,
      competitor_alerts: null,
      quick_wins: null,
      success_tracking_goals: null,
      locations: null,
    },
    expectedRevenue: {
      min: 500000,
      max: 1000000,
      description: 'Personal revenue strategist',
    },
    roi: {
      min: 100,
      max: 200,
    },
  },
};

export interface AddOn {
  id: string;
  name: string;
  displayName: string;
  description: string;
  price: number;
  priceType: 'one_time' | 'monthly' | 'per_location';
  availableForTiers: SubscriptionTier[];
  expectedValue: number;
  roi: number;
}

export const ADD_ONS: Record<string, AddOn> = {
  extra_location: {
    id: 'extra_location',
    name: 'extra_location',
    displayName: 'Extra Location',
    description: 'Add full Autopilot for an additional location. Includes separate SMS briefs, location-specific AI learning, and cross-location insights.',
    price: 497,
    priceType: 'per_location',
    availableForTiers: ['autopilot', 'autopilot_elite'],
    expectedValue: 150000,
    roi: 302,
  },

  white_glove_onboarding: {
    id: 'white_glove_onboarding',
    name: 'white_glove_onboarding',
    displayName: 'White-Glove Onboarding',
    description: '3-hour strategy session, custom playbook development, historical data analysis, competitor deep-dive, first month optimization, and 30-day Slack support.',
    price: 2500,
    priceType: 'one_time',
    availableForTiers: ['autopilot', 'autopilot_elite', 'vip_concierge'],
    expectedValue: 50000,
    roi: 20,
  },

  dedicated_strategist: {
    id: 'dedicated_strategist',
    name: 'dedicated_strategist',
    displayName: 'Dedicated Revenue Strategist',
    description: 'Personal strategist (not shared), weekly 1-on-1 calls, direct phone/text line, custom analysis on demand, and strategic planning partner.',
    price: 2997,
    priceType: 'monthly',
    availableForTiers: ['autopilot_elite'],
    expectedValue: 75000,
    roi: 25,
  },

  custom_ai_training: {
    id: 'custom_ai_training',
    name: 'custom_ai_training',
    displayName: 'Custom AI Training',
    description: 'AI trained specifically on YOUR data: your menu, prices, locations, history, competitor set, and market dynamics. Includes ongoing refinement for 90 days.',
    price: 4997,
    priceType: 'one_time',
    availableForTiers: ['vip_concierge'],
    expectedValue: 30000,
    roi: 6,
  },

  market_expansion_analysis: {
    id: 'market_expansion_analysis',
    name: 'market_expansion_analysis',
    displayName: 'Market Expansion Analysis',
    description: 'Full analysis of 10 potential markets with revenue projections, competitive landscape, permit/regulatory research, recommended entry strategy, ROI modeling, and 90-day launch plan.',
    price: 9997,
    priceType: 'one_time',
    availableForTiers: ['autopilot_elite', 'vip_concierge'],
    expectedValue: 500000,
    roi: 50,
  },
};

export function canAccessFeature(
  userTier: SubscriptionTier,
  feature: keyof TierFeatures['features']
): boolean {
  return SUBSCRIPTION_TIERS[userTier].features[feature] === true ||
         SUBSCRIPTION_TIERS[userTier].features[feature] === 'unlimited';
}

export function getRemainingLimit(
  userTier: SubscriptionTier,
  limitType: keyof TierFeatures['limits'],
  currentUsage: number
): number | null {
  const limit = SUBSCRIPTION_TIERS[userTier].limits[limitType];

  if (limit === null) return null; // Unlimited

  return Math.max(0, limit - currentUsage);
}

export function shouldShowUpgradePrompt(
  userTier: SubscriptionTier,
  limitType: keyof TierFeatures['limits'],
  currentUsage: number
): boolean {
  const limit = SUBSCRIPTION_TIERS[userTier].limits[limitType];

  if (limit === null) return false; // Unlimited, no upgrade needed

  // Show upgrade prompt when user hits 80% of limit
  return currentUsage >= limit * 0.8;
}

export function calculateMissedRevenue(
  userTier: SubscriptionTier,
  targetTier: SubscriptionTier,
  daysOnCurrentTier: number
): number {
  const currentRevenue = SUBSCRIPTION_TIERS[userTier].expectedRevenue.max;
  const targetRevenue = SUBSCRIPTION_TIERS[targetTier].expectedRevenue.max;

  const dailyDifference = (targetRevenue - currentRevenue) / 30;

  return Math.round(dailyDifference * daysOnCurrentTier);
}

export function getUpgradeROI(
  userTier: SubscriptionTier,
  targetTier: SubscriptionTier,
  currentRevenue?: number
): {
  upgradeCost: number;
  expectedExtraRevenue: number;
  netGain: number;
  roi: number;
} {
  const currentPrice = SUBSCRIPTION_TIERS[userTier].price;
  const targetPrice = SUBSCRIPTION_TIERS[targetTier].price;
  const upgradeCost = targetPrice - currentPrice;

  let expectedExtraRevenue;

  if (currentRevenue) {
    // Use actual revenue data if available
    const percentageIncrease = targetTier === 'autopilot' ? 0.175 : 0.1; // 17.5% for autopilot, 10% for others
    const dailyRevenue = currentRevenue / 30;
    expectedExtraRevenue = Math.round(dailyRevenue * percentageIncrease * 30);
  } else {
    // Use tier averages
    const currentMax = SUBSCRIPTION_TIERS[userTier].expectedRevenue.max;
    const targetAvg = (SUBSCRIPTION_TIERS[targetTier].expectedRevenue.min +
                       SUBSCRIPTION_TIERS[targetTier].expectedRevenue.max) / 2;
    expectedExtraRevenue = Math.round(targetAvg - currentMax);
  }

  const netGain = expectedExtraRevenue - upgradeCost;
  const roi = Math.round((netGain / upgradeCost) * 100);

  return {
    upgradeCost,
    expectedExtraRevenue,
    netGain,
    roi,
  };
}

export const UPGRADE_MESSAGES = {
  starter_to_pro: {
    title: "You're leaving $50,000/month on the table",
    subtitle: "Pro users make 2x more with unlimited scans and advanced alerts",
    cta: "Upgrade to Pro",
  },
  pro_to_enterprise: {
    title: "Ready to scale to multiple locations?",
    subtitle: "Enterprise users manage 2-5 locations from one dashboard and make $100K-200K extra per month",
    cta: "Upgrade to Enterprise",
  },
  enterprise_to_autopilot: {
    title: "Stop executing manually. Let Autopilot do it for you.",
    subtitle: "Get a text every morning with 3 exact actions. Make $150K-250K extra per month.",
    cta: "Enable Autopilot",
  },
  pro_to_autopilot: {
    title: "You're missing $150,000/month by executing manually",
    subtitle: "Wake up to a text. Take 5-min action. Make $5K-8K extra per day. Every single day.",
    cta: "Enable Autopilot",
  },
  autopilot_to_elite: {
    title: "Scale Autopilot to all your locations",
    subtitle: "Autopilot Elite users make $300K-500K extra per month with multi-location automation",
    cta: "Upgrade to Autopilot Elite",
  },
  elite_to_vip: {
    title: "Join the top 1% with VIP Concierge",
    subtitle: "Get a dedicated revenue strategist and make $500K-$1M extra per month",
    cta: "Apply for VIP Concierge",
  },
};

export function getUpgradeMessage(currentTier: SubscriptionTier): typeof UPGRADE_MESSAGES[keyof typeof UPGRADE_MESSAGES] | null {
  if (currentTier === 'free') {
    return UPGRADE_MESSAGES.starter_to_pro;
  }
  if (currentTier === 'starter') {
    return UPGRADE_MESSAGES.starter_to_pro;
  }
  if (currentTier === 'pro') {
    return UPGRADE_MESSAGES.pro_to_autopilot;
  }
  if (currentTier === 'enterprise') {
    return UPGRADE_MESSAGES.enterprise_to_autopilot;
  }
  if (currentTier === 'autopilot') {
    return UPGRADE_MESSAGES.autopilot_to_elite;
  }
  if (currentTier === 'autopilot_elite') {
    return UPGRADE_MESSAGES.elite_to_vip;
  }

  return null;
}
