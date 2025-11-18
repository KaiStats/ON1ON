/*
 * ON1ON Vegas Market Intelligence Database
 * Proprietary and Confidential
 *
 * CHANGE LOG:
 * v1.0 (2024-11-12): Initial dataset, 47 data points
 *   - Menu pricing benchmarks (tacos, burritos, quesadillas, drinks, sides)
 *   - Event data (Life is Beautiful, First Friday)
 *   - Operational benchmarks (efficient/average/struggling tiers)
 *   - Clark County compliance requirements
 *   - Geography zones and location multipliers
 *   - Seasonal adjustment factors
 *
 * v1.1 (TBD): Add customer feedback data
 *   - Customer satisfaction scores by location
 *   - Popular menu item combinations
 *   - Peak demand patterns
 *
 * v1.2 (TBD): Expand event database to 40+ events
 *   - EDC Week, Punk Rock Bowling, NFR
 *   - Raiders/Golden Knights game days
 *   - Monthly recurring events
 *
 * This database represents proprietary market research and
 * operational intelligence. Do not share publicly.
 *
 * DO NOT DISTRIBUTE
 */

export const VEGAS_MARKET_INTELLIGENCE = {

  metadata: {
    lastUpdated: "2024-11-12",
    version: "1.0",
    dataPoints: 47,
    sources: ["10+ years operator experience", "industry research", "vendor networks"],
    coverage: "Las Vegas Metropolitan Area, Clark County, NV"
  },

  pricing: {
    tacos: {
      budget: 3.50,      // Food court trucks
      standard: 4.50,    // Street vendors
      premium: 6.00,     // Festival pricing
      gourmet: 8.50      // Specialty/fusion
    },

    burritos: {
      budget: 7.50,
      standard: 10.50,
      premium: 13.50,
      gourmet: 17.00
    },

    quesadillas: {
      budget: 5.00,
      standard: 7.00,
      premium: 9.50,
      gourmet: 12.00
    },

    drinks: {
      soda: 2.50,
      water: 2.00,
      specialtyDrink: 5.50,
      alcoholicBeverage: 8.00
    },

    sides: {
      chips: 2.00,
      guacamole: 3.50,
      rice: 2.50,
      beans: 2.50
    }
  },

  events: {
    lifeIsBeautiful: {
      name: "Life is Beautiful Festival",
      dates: "September 20-22, 2025",
      applicationFee: 500,
      vendorSpots: 45,
      avgDailySales: 4200,
      avgTotalRevenue: 12600, // 3 days
      costs: {
        permit: 500,
        insurance: 150,
        supplies: 2000
      },
      netProfit: 9950,
      notes: "Premium pricing accepted. High foot traffic. Bring extra staff.",
      bestSellers: ["tacos", "specialty drinks", "quick grab items"],
      timing: "Applications open June 1. Decisions by July 15."
    },

    firstFriday: {
      name: "First Friday Arts District",
      frequency: "Monthly",
      applicationFee: 0,
      avgEventSales: 850,
      costs: {
        permit: 50,
        parking: 20
      },
      netProfit: 600,
      notes: "Good for brand building. Younger crowd. Lower prices work.",
      bestSellers: ["fusion items", "vegetarian options"]
    }
  },

  operations: {
    benchmarks: {
      efficientTruck: {
        serviceTimeSeconds: 90,
        ordersPerHour: 40,
        dailyRevenue: 1200,
        dailyTransactions: 95,
        avgTicket: 12.63
      },

      averageTruck: {
        serviceTimeSeconds: 150,
        ordersPerHour: 24,
        dailyRevenue: 700,
        dailyTransactions: 58,
        avgTicket: 12.07
      },

      strugglingTruck: {
        serviceTimeSeconds: 240,
        ordersPerHour: 15,
        dailyRevenue: 400,
        dailyTransactions: 35,
        avgTicket: 11.43
      }
    },

    peakHours: {
      lunch: [11, 12, 13, 14],
      dinner: [17, 18, 19, 20],
      lateNight: [22, 23, 24, 1]
    },

    locationMultipliers: {
      stripTouristArea: 2.1,
      downtownArtsDistrict: 1.4,
      suburbanParking: 0.8,
      officeDistrict: 1.2,
      residentialArea: 0.7,
      eventVenue: 2.8
    }
  },

  compliance: {
    clarkCounty: {
      healthPermit: {
        cost: 450,
        renewal: "Annual",
        processingTime: "14-21 days"
      },

      businessLicense: {
        cost: 350,
        renewal: "Annual"
      },

      insurance: {
        minimumLiability: 2000000,
        typicalAnnualCost: 4800,
        providers: ["Farmers", "Progressive", "State Farm"]
      },

      commissary: {
        required: true,
        typicalMonthlyCost: 600,
        setupFee: 200
      },

      vehicleInspection: {
        cost: 125,
        frequency: "Annual"
      },

      foodHandlerCard: {
        costPerPerson: 25,
        renewal: "3 years"
      }
    }
  },

  geography: {
    highValueZones: [
      {
        name: "Las Vegas Strip",
        avgDailySales: 1800,
        difficulty: "Very High - permits limited",
        competition: "Extreme"
      },
      {
        name: "Downtown Arts District",
        avgDailySales: 950,
        difficulty: "Medium - first come first serve",
        competition: "Moderate"
      },
      {
        name: "Henderson Events Center",
        avgDailySales: 1200,
        difficulty: "Low - event based",
        competition: "Low"
      }
    ]
  },

  seasonality: {
    peak: {
      months: ["September", "October", "November", "March", "April", "May"],
      multiplier: 1.3,
      notes: "Festival season + good weather"
    },

    moderate: {
      months: ["January", "February", "December"],
      multiplier: 1.0,
      notes: "Standard business"
    },

    slow: {
      months: ["June", "July", "August"],
      multiplier: 0.7,
      notes: "Extreme heat. Focus on indoor events."
    }
  }
};

// Helper functions to query market intelligence data

export function getMarketPrice(item, tier = 'standard') {
  const itemData = VEGAS_MARKET_INTELLIGENCE.pricing[item];
  if (!itemData) return null;
  return itemData[tier] || itemData.standard || null;
}

export function getEventData(eventName) {
  const eventKey = Object.keys(VEGAS_MARKET_INTELLIGENCE.events)
    .find(key => key.toLowerCase().includes(eventName.toLowerCase()));
  return VEGAS_MARKET_INTELLIGENCE.events[eventKey] || null;
}

export function getComplianceCost(item) {
  return VEGAS_MARKET_INTELLIGENCE.compliance.clarkCounty[item] || null;
}

export function calculateSeasonalAdjustment(month) {
  const seasons = VEGAS_MARKET_INTELLIGENCE.seasonality;
  for (const [season, data] of Object.entries(seasons)) {
    if (data.months.includes(month)) {
      return data.multiplier;
    }
  }
  return 1.0;
}

export function getLocationIntel(location) {
  return VEGAS_MARKET_INTELLIGENCE.geography[location] || null;
}

export function getOperationalBenchmark(metric) {
  return VEGAS_MARKET_INTELLIGENCE.operations[metric] || null;
}

export function getAllEventNames() {
  return Object.keys(VEGAS_MARKET_INTELLIGENCE.events);
}

export function getAllLocations() {
  return VEGAS_MARKET_INTELLIGENCE.geography.highValueZones || [];
}

export function getMetadata() {
  return VEGAS_MARKET_INTELLIGENCE.metadata;
}

export function findSimilarPricing(itemType, targetPrice) {
  const allItems = Object.entries(VEGAS_MARKET_INTELLIGENCE.pricing);
  return allItems
    .filter(([_, prices]) => {
      const standardPrice = prices.standard;
      return Math.abs(standardPrice - targetPrice) <= 3;
    })
    .map(([name, prices]) => ({ name, ...prices }));
}

export function calculateAnnualComplianceCost() {
  let total = 0;
  const compliance = VEGAS_MARKET_INTELLIGENCE.compliance.clarkCounty;

  Object.values(compliance).forEach(item => {
    if (item.renewal === 'Annual') {
      total += item.cost || 0;
    }
    if (item.typicalAnnualCost) {
      total += item.typicalAnnualCost;
    }
  });

  return total;
}

export function exportBackup() {
  return JSON.stringify(VEGAS_MARKET_INTELLIGENCE, null, 2);
}

export function getVersionInfo() {
  return {
    version: VEGAS_MARKET_INTELLIGENCE.metadata.version,
    lastUpdated: VEGAS_MARKET_INTELLIGENCE.metadata.lastUpdated,
    dataPoints: VEGAS_MARKET_INTELLIGENCE.metadata.dataPoints,
    sources: VEGAS_MARKET_INTELLIGENCE.metadata.sources,
  };
}
