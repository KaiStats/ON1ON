export const testUsers = {
  standard: {
    email: 'test-standard@on1on.test',
    password: 'TestPassword123!',
    truckName: 'Test Food Truck',
  },
  premium: {
    email: 'test-premium@on1on.test',
    password: 'PremiumPassword123!',
    truckName: 'Premium Food Truck',
  },
  admin: {
    email: 'test-admin@on1on.test',
    password: 'AdminPassword123!',
    truckName: 'Admin Food Truck',
  },
  newUser: {
    email: `new-${Date.now()}@on1on.test`,
    password: 'NewPassword123!',
    truckName: 'New Food Truck',
  },
};

export const testTruckData = {
  basic: {
    name: 'Taco Paradise',
    cuisine: 'Mexican',
    description: 'Authentic Mexican street tacos',
    phone: '555-0100',
    email: 'contact@tacoparadise.com',
  },
  advanced: {
    name: 'Gourmet Burgers',
    cuisine: 'American',
    description: 'Premium burgers with artisan ingredients',
    phone: '555-0101',
    email: 'info@gourmetburgers.com',
    website: 'https://gourmetburgers.com',
    socialMedia: {
      instagram: '@gourmetburgers',
      facebook: 'gourmetburgers',
      twitter: '@gburgers',
    },
  },
  minimal: {
    name: 'Quick Bites',
    cuisine: 'Fast Food',
    description: 'Quick and delicious food',
  },
};

export const testLocationData = {
  lasVegas: {
    city: 'Las Vegas',
    state: 'NV',
    latitude: 36.1699,
    longitude: -115.1398,
    coordinates: {
      lat: 36.1699,
      lng: -115.1398,
    },
  },
  downtownVegas: {
    address: '301 Fremont St, Las Vegas, NV 89101',
    name: 'Fremont Street Experience',
    latitude: 36.1699,
    longitude: -115.1429,
  },
  theStrip: {
    address: '3799 S Las Vegas Blvd, Las Vegas, NV 89109',
    name: 'Bellagio',
    latitude: 36.1129,
    longitude: -115.1767,
  },
  testLocation1: {
    address: '123 Test St, Las Vegas, NV 89101',
    name: 'Test Location 1',
    latitude: 36.1500,
    longitude: -115.1500,
    expectedRevenue: 1500,
    footTraffic: 'High',
    competition: 'Medium',
  },
  testLocation2: {
    address: '456 Demo Ave, Las Vegas, NV 89102',
    name: 'Test Location 2',
    latitude: 36.1600,
    longitude: -115.1600,
    expectedRevenue: 2000,
    footTraffic: 'Very High',
    competition: 'Low',
  },
};

export const testSubscriptionData = {
  starter: {
    tier: 'Start Free',
    price: 0,
    monthlyScans: 5,
    features: [
      'Basic violation scanning',
      'Email alerts',
      'Mobile access',
      '5 scans per month',
    ],
  },
  pro: {
    tier: 'Premium Autopilot',
    price: 297,
    monthlyScans: 50,
    features: [
      'Unlimited violation scanning',
      'Real-time SMS alerts',
      'Priority support',
      'Advanced analytics',
      'Revenue optimization',
    ],
  },
  enterprise: {
    tier: 'Enterprise',
    price: 997,
    monthlyScans: -1,
    features: [
      'Everything in Premium',
      'Multi-location management',
      'Dedicated account manager',
      'Custom integrations',
      'White-label options',
    ],
  },
};

export const testAlertData = {
  highPriority: {
    type: 'revenue_opportunity',
    priority: 'high',
    title: 'High Revenue Opportunity',
    message: 'Prime location available near Las Vegas Convention Center',
    estimatedRevenue: 3000,
    location: testLocationData.testLocation2,
  },
  mediumPriority: {
    type: 'permit_expiration',
    priority: 'medium',
    title: 'Permit Expiring Soon',
    message: 'Your health permit expires in 7 days',
    expirationDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  lowPriority: {
    type: 'weather_update',
    priority: 'low',
    title: 'Weather Update',
    message: 'Clear skies expected this weekend',
    temperature: 75,
    conditions: 'Sunny',
  },
  emergency: {
    type: 'health_violation',
    priority: 'emergency',
    title: 'Critical Health Violation',
    message: 'Immediate action required: temperature control issue detected',
    requiresImmediateAction: true,
  },
};

export const testWeatherData = {
  sunny: {
    temperature: 75,
    conditions: 'Sunny',
    humidity: 30,
    windSpeed: 5,
    forecast: 'Clear',
  },
  rainy: {
    temperature: 60,
    conditions: 'Rainy',
    humidity: 80,
    windSpeed: 15,
    forecast: 'Rain expected',
  },
  extreme: {
    temperature: 110,
    conditions: 'Extreme Heat',
    humidity: 15,
    windSpeed: 20,
    forecast: 'Heat advisory in effect',
  },
};

export const testEventData = {
  convention: {
    name: 'CES Convention',
    venue: 'Las Vegas Convention Center',
    date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    expectedAttendance: 150000,
    category: 'Technology',
  },
  concert: {
    name: 'Music Festival',
    venue: 'T-Mobile Arena',
    date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    expectedAttendance: 20000,
    category: 'Entertainment',
  },
  sports: {
    name: 'Raiders Game',
    venue: 'Allegiant Stadium',
    date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    expectedAttendance: 65000,
    category: 'Sports',
  },
};

export const testViolationData = {
  minor: {
    type: 'Minor Violation',
    severity: 'low',
    description: 'Hand washing sink not properly stocked',
    points: 2,
    fine: 50,
    correctiveAction: 'Ensure hand washing supplies are always available',
  },
  moderate: {
    type: 'Moderate Violation',
    severity: 'medium',
    description: 'Food not held at proper temperature',
    points: 4,
    fine: 200,
    correctiveAction: 'Maintain proper hot holding temperatures (135°F or above)',
  },
  critical: {
    type: 'Critical Violation',
    severity: 'high',
    description: 'Cross-contamination between raw and cooked foods',
    points: 8,
    fine: 500,
    correctiveAction: 'Separate raw and cooked foods, sanitize all surfaces',
  },
  permit: {
    type: 'Permit Violation',
    severity: 'high',
    description: 'Operating without valid health permit',
    points: 10,
    fine: 1000,
    correctiveAction: 'Cease operations until valid permit obtained',
  },
};

export const testRevenueData = {
  daily: {
    date: new Date().toISOString().split('T')[0],
    revenue: 1200,
    transactions: 45,
    averageTransaction: 26.67,
    location: testLocationData.testLocation1.name,
  },
  weekly: {
    startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    totalRevenue: 8400,
    totalTransactions: 315,
    averageDaily: 1200,
    bestDay: 'Saturday',
    bestDayRevenue: 2100,
  },
  monthly: {
    month: 'January',
    year: 2024,
    totalRevenue: 36000,
    totalTransactions: 1350,
    averageDaily: 1200,
    growth: 15.5,
    projectedNextMonth: 41580,
  },
};

export const testReportData = {
  basic: {
    type: 'violation_scan',
    generatedAt: new Date().toISOString(),
    violations: [testViolationData.minor, testViolationData.moderate],
    totalPoints: 6,
    totalFines: 250,
    status: 'Review Required',
  },
  comprehensive: {
    type: 'comprehensive_analysis',
    generatedAt: new Date().toISOString(),
    violations: [
      testViolationData.minor,
      testViolationData.moderate,
      testViolationData.critical,
    ],
    revenue: testRevenueData.monthly,
    locations: [testLocationData.testLocation1, testLocationData.testLocation2],
    recommendations: [
      'Focus on prime locations during peak hours',
      'Address critical violations immediately',
      'Consider expanding to high-traffic areas',
    ],
    overallScore: 78,
    status: 'Good',
  },
};

export const testFormData = {
  validSignup: {
    email: 'newuser@example.com',
    password: 'ValidPassword123!',
    confirmPassword: 'ValidPassword123!',
    truckName: 'New Food Truck',
    acceptTerms: true,
  },
  invalidSignup: {
    email: 'invalid-email',
    password: 'weak',
    confirmPassword: 'different',
    truckName: '',
    acceptTerms: false,
  },
  validLogin: {
    email: testUsers.standard.email,
    password: testUsers.standard.password,
  },
  invalidLogin: {
    email: 'wrong@example.com',
    password: 'wrongpassword',
  },
  passwordReset: {
    email: testUsers.standard.email,
    newPassword: 'NewPassword123!',
    confirmNewPassword: 'NewPassword123!',
  },
};

export const mockAPIResponses = {
  locationRecommendations: {
    success: true,
    data: [
      {
        ...testLocationData.testLocation2,
        score: 95,
        reason: 'High foot traffic, low competition',
      },
      {
        ...testLocationData.testLocation1,
        score: 85,
        reason: 'Moderate foot traffic, medium competition',
      },
    ],
  },
  weatherData: {
    success: true,
    data: testWeatherData.sunny,
  },
  eventData: {
    success: true,
    data: [testEventData.convention, testEventData.concert, testEventData.sports],
  },
  violationScan: {
    success: true,
    data: testReportData.basic,
  },
  subscriptionStatus: {
    success: true,
    data: {
      tier: testSubscriptionData.pro.tier,
      status: 'active',
      nextBillingDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      scansRemaining: 42,
    },
  },
  revenueAnalysis: {
    success: true,
    data: testRevenueData.monthly,
  },
};

export const stripeTestCards = {
  success: '4242424242424242',
  decline: '4000000000000002',
  insufficientFunds: '4000000000009995',
  expired: '4000000000000069',
  incorrectCVC: '4000000000000127',
  processingError: '4000000000000119',
  fraudulent: '4100000000000019',
};

export const testTimestamps = {
  now: new Date(),
  yesterday: new Date(Date.now() - 24 * 60 * 60 * 1000),
  lastWeek: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
  lastMonth: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
  nextWeek: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  nextMonth: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
};

export const errorMessages = {
  auth: {
    invalidCredentials: 'Invalid email or password',
    emailRequired: 'Email is required',
    passwordRequired: 'Password is required',
    weakPassword: 'Password must be at least 8 characters',
    emailInUse: 'Email already in use',
    userNotFound: 'User not found',
  },
  form: {
    required: 'This field is required',
    invalidEmail: 'Please enter a valid email address',
    passwordMismatch: 'Passwords do not match',
    invalidPhone: 'Please enter a valid phone number',
  },
  api: {
    networkError: 'Network error. Please try again.',
    timeout: 'Request timed out',
    serverError: 'Server error. Please try again later.',
    unauthorized: 'You are not authorized to perform this action',
  },
};
