/**
 * ON1ON Proprietary Vegas Food Truck Market Intelligence
 * Subset for Edge Function use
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
      budget: 3.50,
      standard: 4.50,
      premium: 6.00,
      gourmet: 8.50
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
      avgTotalRevenue: 12600,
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

export function getMarketPrice(item: string, tier: string = 'standard'): number | null {
  const itemData = (VEGAS_MARKET_INTELLIGENCE.pricing as any)[item];
  if (!itemData) return null;
  return itemData[tier] || itemData.standard || null;
}

export function getEventData(eventKey: string) {
  return (VEGAS_MARKET_INTELLIGENCE.events as any)[eventKey] || null;
}

export function getComplianceCost(item: string) {
  return (VEGAS_MARKET_INTELLIGENCE.compliance.clarkCounty as any)[item] || null;
}

export function calculateSeasonalAdjustment(month: string): number {
  const seasons = VEGAS_MARKET_INTELLIGENCE.seasonality;
  for (const [_, data] of Object.entries(seasons)) {
    if (data.months.includes(month)) {
      return data.multiplier;
    }
  }
  return 1.0;
}

export function getOperationalBenchmark(level: 'efficientTruck' | 'averageTruck' | 'strugglingTruck') {
  return VEGAS_MARKET_INTELLIGENCE.operations.benchmarks[level];
}

export function buildPricingContext(): string {
  const pricing = VEGAS_MARKET_INTELLIGENCE.pricing;
  return `
Vegas Market Pricing Standards (ON1ON Proprietary Data):
- Tacos: Budget $${pricing.tacos.budget} | Standard $${pricing.tacos.standard} | Premium $${pricing.tacos.premium} | Gourmet $${pricing.tacos.gourmet}
- Burritos: Budget $${pricing.burritos.budget} | Standard $${pricing.burritos.standard} | Premium $${pricing.burritos.premium} | Gourmet $${pricing.burritos.gourmet}
- Quesadillas: Budget $${pricing.quesadillas.budget} | Standard $${pricing.quesadillas.standard} | Premium $${pricing.quesadillas.premium} | Gourmet $${pricing.quesadillas.gourmet}
- Drinks: Soda $${pricing.drinks.soda} | Water $${pricing.drinks.water} | Specialty $${pricing.drinks.specialtyDrink} | Alcohol $${pricing.drinks.alcoholicBeverage}
- Sides: Chips $${pricing.sides.chips} | Guacamole $${pricing.sides.guacamole} | Rice $${pricing.sides.rice} | Beans $${pricing.sides.beans}

Operational Benchmarks:
- Efficient Truck: ${getOperationalBenchmark('efficientTruck').dailyRevenue}/day, ${getOperationalBenchmark('efficientTruck').ordersPerHour} orders/hr
- Average Truck: ${getOperationalBenchmark('averageTruck').dailyRevenue}/day, ${getOperationalBenchmark('averageTruck').ordersPerHour} orders/hr
- Struggling Truck: ${getOperationalBenchmark('strugglingTruck').dailyRevenue}/day, ${getOperationalBenchmark('strugglingTruck').ordersPerHour} orders/hr
`;
}

export function calculateAnnualComplianceCost(): number {
  let total = 0;
  const compliance = VEGAS_MARKET_INTELLIGENCE.compliance.clarkCounty;

  Object.values(compliance).forEach((item: any) => {
    if (item.renewal === 'Annual') {
      total += item.cost || 0;
    }
    if (item.typicalAnnualCost) {
      total += item.typicalAnnualCost;
    }
  });

  return total;
}
