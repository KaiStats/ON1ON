/*
 * ON1ON Vegas Market Intelligence Database
 * Copyright (c) 2024 ON1ON Platform
 * Proprietary and Confidential
 *
 * This database represents 10+ years of operational experience
 * plus ongoing market research. Treat as trade secret.
 *
 * CHANGELOG:
 * v1.0 (2024-11-12): Initial dataset, 47 data points
 * v1.1 (TBD): Add customer feedback integration
 * v1.2 (TBD): Machine learning pattern detection
 */

export const VEGAS_MARKET_INTELLIGENCE = {

  metadata: {
    version: "1.0",
    lastUpdated: "2024-11-12",
    totalDataPoints: 47,
    confidenceLevel: "High - Based on operator experience + research",
    sources: [
      "10+ years Vegas food truck operations",
      "Clark County regulatory database",
      "Vendor network intelligence",
      "Customer transaction analysis"
    ]
  },

  // MENU PRICING BENCHMARKS
  pricing: {
    tacos: {
      budget: 3.50,      // Food court level
      standard: 4.50,    // Street vendor average
      premium: 6.00,     // Festival pricing
      gourmet: 8.50,     // Specialty/fusion
      notes: "Vegas average is $4.50. Premium locations support $6+"
    },

    burritos: {
      budget: 7.50,
      standard: 10.50,
      premium: 13.50,
      gourmet: 17.00,
      notes: "Standard burritos $10-11. Add $2-3 for 'loaded' versions"
    },

    quesadillas: {
      budget: 5.00,
      standard: 7.00,
      premium: 9.50,
      gourmet: 12.00
    },

    tortas: {
      standard: 9.00,
      premium: 12.00,
      gourmet: 15.00
    },

    nachos: {
      small: 6.00,
      large: 10.00,
      loaded: 13.00
    },

    drinks: {
      soda: 2.50,
      water: 2.00,
      jarritos: 3.00,
      horchata: 4.00,
      specialtyDrink: 5.50,
      alcoholicBeverage: 8.00
    },

    sides: {
      chips: 2.00,
      chipsAndSalsa: 3.50,
      guacamole: 4.00,
      rice: 2.50,
      beans: 2.50,
      elote: 5.00
    },

    combos: {
      taco2Pack: 8.50,
      taco3Pack: 12.00,
      mealDeal: 14.00, // Main + side + drink
      notes: "Combos increase average ticket 35-40%"
    }
  },

  // VEGAS EVENTS DATABASE
  events: {
    lifeIsBeautiful: {
      name: "Life is Beautiful Festival",
      category: "Music Festival",
      dates: "September 20-22, 2025",
      location: "Downtown Las Vegas",
      applicationDeadline: "July 15, 2025",
      applicationFee: 500,
      vendorSpots: 45,
      attendance: 175000,

      economics: {
        avgDailySales: 4200,
        totalRevenue: 12600, // 3 days
        costs: {
          applicationFee: 500,
          extraStaffing: 600,
          extraInventory: 2000,
          insurance: 150,
          other: 100
        },
        totalCosts: 3350,
        netProfit: 9250
      },

      insights: {
        bestSellers: ["quick items", "premium tacos", "specialty drinks"],
        pricingStrategy: "Premium accepted - tourists don't price shop",
        staffing: "Need 3-4 people minimum",
        timing: "Lunch rush 11-2, dinner 5-9, late night 10-midnight",
        competition: "Very high - only 45 spots for 200+ applicants"
      },

      applicationRequirements: [
        "$2M insurance required",
        "Past festival experience preferred",
        "Menu must show variety",
        "Photos of truck setup required",
        "Letters of recommendation help"
      ]
    },

    firstFriday: {
      name: "First Friday Arts District",
      category: "Monthly Street Festival",
      frequency: "First Friday of every month",
      location: "Downtown Arts District",
      applicationDeadline: "Rolling",
      applicationFee: 0,

      economics: {
        avgEventSales: 850,
        costs: {
          permit: 50,
          parking: 20
        },
        netProfit: 600
      },

      insights: {
        bestSellers: ["fusion items", "vegetarian options", "small plates"],
        pricingStrategy: "Mid-range - local crowd is price conscious",
        staffing: "2 people sufficient",
        timing: "Peak 6-10pm",
        competition: "Low - spaces usually available"
      }
    },

    edcWeek: {
      name: "EDC Week",
      category: "Music Festival Week",
      dates: "May 16-22, 2025",
      economics: { avgDailySales: 2800, netProfit: 5500 },
      insights: { bestSellers: ["late night food", "quick energy items"] }
    }
  },

  // OPERATIONAL BENCHMARKS
  operations: {
    serviceSpeed: {
      excellent: {
        secondsPerOrder: 90,
        ordersPerHour: 40,
        description: "Optimized layout, experienced staff"
      },
      average: {
        secondsPerOrder: 150,
        ordersPerHour: 24,
        description: "Typical truck operations"
      },
      poor: {
        secondsPerOrder: 240,
        ordersPerHour: 15,
        description: "Inefficient layout or untrained staff"
      }
    },

    revenueByEfficiency: {
      excellent: {
        dailyRevenue: 1200,
        dailyTransactions: 95,
        avgTicket: 12.63
      },
      average: {
        dailyRevenue: 700,
        dailyTransactions: 58,
        avgTicket: 12.07
      },
      poor: {
        dailyRevenue: 400,
        dailyTransactions: 35,
        avgTicket: 11.43
      }
    },

    peakHours: {
      breakfast: { hours: [7, 8, 9], potential: "Low in Vegas" },
      lunch: { hours: [11, 12, 13, 14], potential: "High" },
      dinner: { hours: [17, 18, 19, 20], potential: "Very High" },
      lateNight: { hours: [22, 23, 24, 1], potential: "High near Strip/Downtown" }
    },

    staffingEfficiency: {
      solo: { maxOrdersPerHour: 15, suitable: "Slow locations only" },
      twoPersons: { maxOrdersPerHour: 25, suitable: "Most operations" },
      threePersons: { maxOrdersPerHour: 40, suitable: "Busy events" },
      fourPlus: { maxOrdersPerHour: 60, suitable: "Major festivals" }
    }
  },

  // LOCATION INTELLIGENCE
  locations: {
    stripTouristArea: {
      avgDailySales: 1800,
      difficulty: "Very High - limited permits",
      competition: "Extreme",
      priceMultiplier: 2.1,
      notes: "Tourists don't price-shop but permits are nearly impossible"
    },

    downtownArtsDistrict: {
      avgDailySales: 950,
      difficulty: "Medium - first come first serve",
      competition: "Moderate",
      priceMultiplier: 1.4,
      notes: "Great for building local following"
    },

    hendersonEventsCenter: {
      avgDailySales: 1200,
      difficulty: "Low - event based",
      competition: "Low",
      priceMultiplier: 1.3,
      notes: "Consistent income, family-friendly crowd"
    },

    suburbanResidential: {
      avgDailySales: 450,
      difficulty: "Low",
      competition: "Low",
      priceMultiplier: 0.7,
      notes: "Steady but limited volume"
    },

    officeDistricts: {
      avgDailySales: 800,
      difficulty: "Medium",
      competition: "High",
      priceMultiplier: 1.2,
      notes: "Lunch only, weekdays only"
    }
  },

  // COMPLIANCE & REGULATORY
  compliance: {
    clarkCounty: {
      healthPermit: {
        initialCost: 450,
        renewalCost: 450,
        frequency: "Annual",
        processingTime: "14-21 business days",
        requirements: [
          "Food handler certification for all staff",
          "Commissary agreement required",
          "Vehicle inspection passed"
        ]
      },

      businessLicense: {
        cost: 350,
        renewal: "Annual",
        processingTime: "3-5 business days"
      },

      insurance: {
        minimumLiability: 2000000,
        typicalAnnualCost: 4800,
        recommendedProviders: ["Farmers", "Progressive Commercial", "State Farm"],
        notes: "Many events require $2M minimum, some want $3M"
      },

      commissary: {
        required: true,
        typicalMonthlyCost: 600,
        setupFee: 200,
        notes: "Must use approved commissary for food prep and storage"
      },

      vehicleInspection: {
        cost: 125,
        frequency: "Annual",
        includes: ["Fire suppression", "Plumbing", "Ventilation"]
      },

      foodHandlerCard: {
        costPerPerson: 25,
        renewal: "3 years",
        onlineOption: true,
        processingTime: "Same day online"
      },

      totalStartupCosts: {
        minimum: 6300,
        realistic: 8500,
        breakdown: [
          "Health permit: $450",
          "Business license: $350",
          "Insurance (first year): $4800",
          "Commissary setup: $200",
          "Vehicle inspection: $125",
          "Food handler cards (2 people): $50",
          "Buffer for delays/issues: $2525"
        ]
      }
    }
  },

  // SEASONALITY
  seasonality: {
    peak: {
      months: ["September", "October", "November", "March", "April", "May"],
      revenueMultiplier: 1.3,
      reasons: "Festival season + ideal weather",
      strategy: "Max out events, premium pricing"
    },

    moderate: {
      months: ["January", "February", "December"],
      revenueMultiplier: 1.0,
      reasons: "Standard business, some tourism",
      strategy: "Focus on regulars, maintain consistency"
    },

    slow: {
      months: ["June", "July", "August"],
      revenueMultiplier: 0.7,
      reasons: "Extreme heat (110°F+), locals stay inside",
      strategy: "Target indoor events, late-night spots, consider break/maintenance"
    }
  },

  // COMPETITIVE INTELLIGENCE
  competitorTypes: {
    established: {
      count: "50-75 in Vegas",
      avgAge: "5+ years",
      strengths: ["Brand recognition", "Event connections", "Efficient operations"],
      weaknesses: ["Complacent", "Outdated menus", "Not tech-savvy"]
    },

    newEntrants: {
      count: "20-30 per year",
      avgAge: "0-2 years",
      strengths: ["Enthusiasm", "Modern marketing", "Trendy menus"],
      weaknesses: ["Poor cash flow management", "Permit struggles", "No event access"]
    },

    failureRate: {
      yearOne: 0.35,
      yearTwo: 0.25,
      yearThree: 0.15,
      commonReasons: [
        "Underestimated costs",
        "Poor location strategy",
        "Didn't understand permits",
        "Weak marketing"
      ]
    }
  }
};

// ==========================================
// HELPER FUNCTIONS
// ==========================================

export function getMarketPrice(item, tier = 'standard') {
  const itemData = VEGAS_MARKET_INTELLIGENCE.pricing[item];
  if (!itemData) return null;

  if (typeof itemData[tier] === 'number') {
    return itemData[tier];
  }

  return itemData[tier] || itemData.standard || null;
}

export function getEventData(eventName) {
  const normalizedName = eventName.toLowerCase().replace(/\s+/g, '');
  const eventKey = Object.keys(VEGAS_MARKET_INTELLIGENCE.events)
    .find(key => key.toLowerCase().includes(normalizedName));

  return VEGAS_MARKET_INTELLIGENCE.events[eventKey] || null;
}

export function getComplianceCost(item) {
  return VEGAS_MARKET_INTELLIGENCE.compliance.clarkCounty[item] || null;
}

export function calculateSeasonalMultiplier(month) {
  const monthName = new Date(2024, month - 1).toLocaleString('default', { month: 'long' });

  for (const [season, data] of Object.entries(VEGAS_MARKET_INTELLIGENCE.seasonality)) {
    if (data.months.includes(monthName)) {
      return data.revenueMultiplier;
    }
  }

  return 1.0;
}

export function estimateEfficiencyLevel(serviceTime) {
  const benchmarks = VEGAS_MARKET_INTELLIGENCE.operations.serviceSpeed;

  if (serviceTime <= benchmarks.excellent.secondsPerOrder) return 'excellent';
  if (serviceTime <= benchmarks.average.secondsPerOrder) return 'average';
  return 'poor';
}

export function getLocationMultiplier(locationType) {
  const location = VEGAS_MARKET_INTELLIGENCE.locations[locationType];
  return location ? location.priceMultiplier : 1.0;
}

export function exportForBackup() {
  return {
    ...VEGAS_MARKET_INTELLIGENCE,
    exportedAt: new Date().toISOString(),
    version: VEGAS_MARKET_INTELLIGENCE.metadata.version
  };
}

export function getMethodologyDescription() {
  return {
    title: "How ON1ON's Market Intelligence Works",
    description: `Our analysis combines ${VEGAS_MARKET_INTELLIGENCE.metadata.totalDataPoints} data points from ${VEGAS_MARKET_INTELLIGENCE.metadata.sources.join(', ')}.`,
    confidence: VEGAS_MARKET_INTELLIGENCE.metadata.confidenceLevel,
    lastUpdated: VEGAS_MARKET_INTELLIGENCE.metadata.lastUpdated
  };
}
