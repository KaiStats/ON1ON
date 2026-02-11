export interface SampleReport {
  id: string
  title: string
  revenue_analysis: any
  permit_recommendations: any
  market_intelligence: any
  created_at: string
  status: 'completed'
}

export interface SampleMetrics {
  currentRevenue: number
  potentialRevenue: number
  missedOpportunities: number
  competitorCount: number
}

export const generateSampleReport = (truckName: string): SampleReport => {
  const now = new Date().toISOString()

  return {
    id: `sample-${Date.now()}`,
    title: `${truckName} Revenue Analysis`,
    status: 'completed',
    created_at: now,
    revenue_analysis: {
      current_monthly_revenue: 8500,
      potential_monthly_revenue: 12750,
      revenue_gap: 4250,
      gap_percentage: 50,
      pricing_opportunities: [
        {
          item: 'Signature Tacos',
          current_price: 8.99,
          market_average: 10.99,
          recommended_price: 10.49,
          potential_monthly_increase: 800
        },
        {
          item: 'Premium Burrito Bowl',
          current_price: 11.99,
          market_average: 13.99,
          recommended_price: 12.99,
          potential_monthly_increase: 600
        },
        {
          item: 'Craft Beverage Combo',
          current_price: 3.99,
          market_average: 5.49,
          recommended_price: 4.99,
          potential_monthly_increase: 450
        }
      ],
      location_opportunities: [
        {
          name: 'Downtown Arts District',
          current_frequency: 'Never',
          recommended_frequency: '2x per week',
          estimated_weekly_revenue: 1200,
          peak_hours: '11:30 AM - 2:00 PM, 5:00 PM - 8:00 PM'
        },
        {
          name: 'Tech Campus Area',
          current_frequency: 'Once per week',
          recommended_frequency: '3x per week',
          estimated_weekly_revenue: 1500,
          peak_hours: '11:00 AM - 1:30 PM'
        }
      ],
      menu_insights: {
        top_performers: ['Signature Tacos', 'Premium Burrito Bowl'],
        underpriced_items: ['Craft Beverage Combo', 'Loaded Nachos'],
        seasonal_opportunities: ['Holiday Special Bundle', 'Summer Fresh Salad Bowl']
      }
    },
    permit_recommendations: [
      {
        location: 'Downtown Arts District',
        type: 'Special Event Permit',
        estimated_cost: 150,
        processing_time: '2-3 weeks',
        priority: 'high',
        potential_revenue: 4800
      },
      {
        location: 'Tech Campus Area',
        type: 'Extended Hours Permit',
        estimated_cost: 200,
        processing_time: '1-2 weeks',
        priority: 'high',
        potential_revenue: 2400
      }
    ],
    market_intelligence: {
      competitor_analysis: {
        total_competitors: 8,
        your_ranking: 4,
        price_position: 'Below average',
        quality_score: 8.5
      },
      trending_items: [
        'Gourmet Vegan Options',
        'Local Craft Beer Pairings',
        'Artisan Desserts'
      ],
      seasonal_trends: {
        current_season: 'Spring',
        high_demand_items: ['Fresh Salads', 'Light Wraps', 'Cold Beverages'],
        recommended_additions: ['Spring Greens Bowl', 'Strawberry Lemonade']
      }
    }
  }
}

export const generateSampleMetrics = (): SampleMetrics => {
  return {
    currentRevenue: 8500,
    potentialRevenue: 12750,
    missedOpportunities: 4250,
    competitorCount: 8
  }
}

export const getSampleActionItems = () => [
  {
    id: '1',
    title: 'Update Menu Pricing',
    description: 'Increase Signature Tacos from $8.99 to $10.49',
    impact: 'high',
    effort: 'low',
    potential_revenue: 800,
    timeframe: 'This week',
    status: 'pending'
  },
  {
    id: '2',
    title: 'Apply for Downtown Arts District Permit',
    description: 'Special Event Permit for Friday evening service',
    impact: 'high',
    effort: 'medium',
    potential_revenue: 4800,
    timeframe: '2-3 weeks',
    status: 'pending'
  },
  {
    id: '3',
    title: 'Add Craft Beverage Pairing',
    description: 'Partner with local brewery for signature drink combo',
    impact: 'medium',
    effort: 'medium',
    potential_revenue: 450,
    timeframe: 'Next month',
    status: 'pending'
  },
  {
    id: '4',
    title: 'Optimize Tech Campus Schedule',
    description: 'Increase visits from 1x to 3x per week',
    impact: 'high',
    effort: 'low',
    potential_revenue: 2400,
    timeframe: 'This week',
    status: 'pending'
  }
]

export const getSampleWin = () => ({
  title: 'Quick Win Identified!',
  description: 'Based on competitor analysis, you can increase your Signature Tacos price by $1.50 without losing customers.',
  action: 'Update Menu Pricing',
  potential_monthly_revenue: 800,
  effort: 'Low - Update your menu board today',
  timeframe: 'Implement this week'
})
