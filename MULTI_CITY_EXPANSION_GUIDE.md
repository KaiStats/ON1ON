# Multi-City Expansion System

## Overview

This document describes the multi-city expansion infrastructure built for ON1ON, enabling the platform to support food truck operations in any city worldwide with minimal manual configuration.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Key Components](#key-components)
3. [Four Pillars of Expansion](#four-pillars)
4. [Adding a New City](#adding-a-new-city)
5. [Data Standards](#data-standards)
6. [API Integration](#api-integration)
7. [Automated Onboarding](#automated-onboarding)
8. [Migration from Vegas-Only](#migration-from-vegas-only)

---

## Architecture Overview

The multi-city expansion system is built on four key principles:

### 1. **Modular Data Ingestion**
External APIs can be easily swapped or added for different municipalities. Each data source implements a standard interface.

### 2. **Configurable AI Models**
AI logic is based on general principles that can be trained with new city-specific data, rather than being hard-coded for Vegas.

### 3. **Standardized Data Formats**
All city data is normalized into consistent internal formats, making integration seamless.

### 4. **Automated Onboarding**
The system automates data collection, API integration, and validation for new cities.

---

## Key Components

### Database Schema

#### **`cities` table**
Central registry of all supported markets.

```sql
CREATE TABLE cities (
  id uuid PRIMARY KEY,
  name text NOT NULL,
  state text NOT NULL,
  country text NOT NULL DEFAULT 'US',
  timezone text NOT NULL,
  is_active boolean DEFAULT false,
  launch_date date,
  population integer,
  metadata jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
```

#### **`city_market_intelligence` table**
Standardized market data for each city (replaces hardcoded Vegas data).

```sql
CREATE TABLE city_market_intelligence (
  id uuid PRIMARY KEY,
  city_id uuid REFERENCES cities(id),
  category text CHECK (category IN (
    'pricing', 'events', 'compliance',
    'locations', 'seasonality', 'climate', 'demographics'
  )),
  data jsonb NOT NULL,
  data_source text,
  confidence_score numeric(3,2) DEFAULT 0.5,
  version text DEFAULT '1.0',
  valid_from date DEFAULT CURRENT_DATE,
  valid_until date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
```

#### **`city_data_sources` table**
External API configurations per city.

```sql
CREATE TABLE city_data_sources (
  id uuid PRIMARY KEY,
  city_id uuid REFERENCES cities(id),
  source_type text CHECK (source_type IN (
    'events', 'permits', 'weather', 'traffic', 'demographics', 'economic'
  )),
  provider text NOT NULL,
  endpoint_url text,
  config jsonb DEFAULT '{}',
  is_active boolean DEFAULT true,
  last_sync_at timestamptz,
  sync_frequency interval DEFAULT '1 day',
  error_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);
```

#### **`city_onboarding_tasks` table**
Automated checklist for launching new cities.

```sql
CREATE TABLE city_onboarding_tasks (
  id uuid PRIMARY KEY,
  city_id uuid REFERENCES cities(id),
  task_type text CHECK (task_type IN (
    'data_collection', 'api_integration', 'validation', 'testing', 'launch'
  )),
  task_name text NOT NULL,
  description text,
  status text DEFAULT 'pending',
  assigned_to uuid REFERENCES user_profiles(id),
  priority integer CHECK (priority BETWEEN 1 AND 5),
  automated boolean DEFAULT false,
  metadata jsonb DEFAULT '{}',
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);
```

### TypeScript Services

#### **City Service** (`src/lib/city/cityService.ts`)
Central service for managing city data and configurations.

```typescript
import { getCityConfiguration, getActiveCities } from './lib/city/cityService';

// Get all active cities
const cities = await getActiveCities();

// Get complete city configuration
const config = await getCityConfiguration(cityId);
```

#### **Data Ingestion** (`src/lib/city/dataIngestion.ts`)
Modular system for fetching data from external sources.

```typescript
import { createDefaultOrchestrator } from './lib/city/dataIngestion';

const orchestrator = createDefaultOrchestrator();

// Fetch events data
const result = await orchestrator.ingest('events', {
  cityName: 'Austin',
  state: 'TX',
  country: 'US'
});
```

#### **City-Aware Rules Engine** (`src/lib/city/cityAwareRulesEngine.ts`)
Refactored rules engine that works with any city.

```typescript
import { createCityEngine } from './lib/city/cityAwareRulesEngine';

// Create engine for specific city
const engine = await createCityEngine(cityId);

// Calculate revenue with city-specific data
const revenue = engine.calculateExpectedRevenue({
  menuCategory: 'tacos',
  serviceSpeed: 'average',
  location: 'downtown',
  date: new Date()
});
```

#### **City Onboarding** (`src/lib/city/cityOnboarding.ts`)
Automated onboarding workflows.

```typescript
import { startCityOnboarding } from './lib/city/cityOnboarding';

// Start onboarding for new city
const city = await startCityOnboarding('Austin', 'TX', 'US');
```

---

## Four Pillars

### 1. Modular Data Ingestion

Each data source implements the `DataSource` interface:

```typescript
interface DataSource<T> {
  type: DataSourceType;
  provider: string;
  isConfigured: () => boolean;
  fetch: (params: FetchParams) => Promise<T>;
  normalize: (rawData: any) => T;
  validate: (data: T) => ValidationResult;
}
```

**Benefits:**
- Easy to add new API providers
- Swap providers without changing core logic
- Consistent error handling and validation

**Example: Adding Eventbrite for Events**

```typescript
export class EventbriteDataSource extends EventsDataSource {
  provider = 'eventbrite';

  isConfigured(): boolean {
    return !!import.meta.env.VITE_EVENTBRITE_API_KEY;
  }

  async fetch(params: FetchParams): Promise<EventsData> {
    // Fetch from Eventbrite API
  }
}

// Register with orchestrator
orchestrator.registerSource(new EventbriteDataSource());
```

### 2. Configurable AI Models

AI prompts and analysis use dynamic city data:

**Before (Vegas-specific):**
```typescript
const prompt = `Vegas food truck analysis...
Vegas Market Pricing: tacos $4.50...
Clark County compliance: $2,400/year`;
```

**After (City-agnostic):**
```typescript
const config = await getCityConfiguration(cityId);
const prompt = `${config.city.name} food truck analysis...
${config.city.name} Market Pricing: tacos $${config.pricing.menu_items[0].standard_price}...
${config.city.metadata.county} compliance: $${config.compliance.total_annual_cost}/year`;
```

### 3. Standardized Data Formats

All market intelligence follows consistent schemas:

```typescript
// Pricing Data
interface PricingData {
  menu_items: MenuItemPricing[];
  pricing_tiers: PricingTier[];
  average_ticket: number;
  currency: string;
}

// Events Data
interface EventsData {
  major_events: MajorEvent[];
  recurring_events: RecurringEvent[];
  event_density_score: number;
  peak_event_months: string[];
}

// Compliance Data
interface ComplianceData {
  health_permit: PermitInfo;
  business_license: PermitInfo;
  mobile_food_vendor_permit: PermitInfo;
  additional_permits: PermitInfo[];
  total_annual_cost: number;
}
```

### 4. Automated Onboarding

The system includes 15+ automated tasks:

#### **Phase 1: Data Collection (Critical)**
- Research demographics and population ✓ Automated
- Identify major annual events ✓ Automated
- Research permits and compliance (Manual)
- Map geographic zones (Manual)
- Analyze climate patterns ✓ Automated
- Research competitive pricing ✓ Automated

#### **Phase 2: API Integration**
- Configure event data sources (Manual)
- Configure weather API ✓ Automated

#### **Phase 3: Validation**
- Validate pricing accuracy (Manual)
- Validate event calendar (Manual)
- Validate compliance requirements (Manual)

#### **Phase 4: Testing**
- Test AI analysis ✓ Automated
- Beta test with local operators (Manual)

#### **Phase 5: Launch**
- Prepare marketing materials (Manual)
- Go-live checklist review (Manual)

---

## Adding a New City

### Quick Start (5 minutes)

```typescript
import { startCityOnboarding, CityOnboardingOrchestrator } from './lib/city/cityOnboarding';

// 1. Create city and initialize onboarding
const city = await startCityOnboarding('Austin', 'TX', 'US');

// 2. Run automated tasks
const orchestrator = new CityOnboardingOrchestrator(city.id);
const result = await orchestrator.runAutomatedTasks();

console.log(`Completed: ${result.completed}, Failed: ${result.failed}`);

// 3. Check progress
const progress = await orchestrator.getProgress();
console.log(`${progress.completion_percentage}% complete`);

// 4. Check if ready for launch
const readiness = await orchestrator.isReadyForLaunch();
if (readiness.ready) {
  console.log('Ready to launch!');
} else {
  console.log('Blockers:', readiness.blockers);
}
```

### Manual Configuration

For tasks that can't be automated, use the database:

```sql
-- Add pricing data
INSERT INTO city_market_intelligence (city_id, category, data) VALUES (
  'city-uuid',
  'pricing',
  '{
    "menu_items": [
      {"category": "tacos", "standard_price": 4.50},
      {"category": "burritos", "standard_price": 10.50}
    ],
    "average_ticket": 12.00,
    "currency": "USD"
  }'::jsonb
);

-- Add major events
INSERT INTO city_market_intelligence (city_id, category, data) VALUES (
  'city-uuid',
  'events',
  '{
    "major_events": [
      {
        "name": "SXSW",
        "type": "festival",
        "typical_attendance": 400000,
        "typical_dates": "Mid-March",
        "food_truck_friendly": true,
        "expected_revenue_multiplier": 2.5,
        "permit_required": true
      }
    ],
    "peak_event_months": ["March", "October"]
  }'::jsonb
);

-- Add compliance requirements
INSERT INTO city_market_intelligence (city_id, category, data) VALUES (
  'city-uuid',
  'compliance',
  '{
    "health_permit": {
      "name": "Health Permit",
      "required": true,
      "cost": 500,
      "renewal_period": "annual",
      "issuing_authority": "Travis County Health Department"
    },
    "total_annual_cost": 2000
  }'::jsonb
);
```

---

## Data Standards

### Pricing Data Structure

```json
{
  "menu_items": [
    {
      "category": "tacos",
      "item_name": "Street Taco",
      "standard_price": 4.50,
      "premium_price": 6.00,
      "budget_price": 3.50
    }
  ],
  "pricing_tiers": [
    {
      "tier_name": "standard",
      "multiplier": 1.0,
      "description": "Market average"
    }
  ],
  "average_ticket": 12.00,
  "currency": "USD",
  "last_updated": "2024-12-19"
}
```

### Events Data Structure

```json
{
  "major_events": [
    {
      "name": "SXSW",
      "type": "festival",
      "typical_attendance": 400000,
      "typical_dates": "Mid-March",
      "food_truck_friendly": true,
      "expected_revenue_multiplier": 2.5,
      "permit_required": true,
      "notes": "Requires special event permit"
    }
  ],
  "recurring_events": [
    {
      "name": "Food Truck Friday",
      "frequency": "weekly",
      "typical_day": "Every Friday",
      "typical_attendance": 5000,
      "food_truck_opportunity": true
    }
  ],
  "event_density_score": 85,
  "peak_event_months": ["March", "October"]
}
```

### Locations Data Structure

```json
{
  "zones": [
    {
      "zone_name": "Downtown",
      "zone_type": "business",
      "revenue_multiplier": 1.8,
      "foot_traffic_level": "very high",
      "parking_availability": "Limited, metered",
      "restrictions": "No parking during rush hour",
      "best_times": ["Lunch (11am-2pm)", "Happy Hour (4pm-7pm)"]
    }
  ],
  "best_zones": ["Downtown", "University District"],
  "restricted_zones": ["Residential Areas"],
  "parking_regulations": "Check city mobile food vendor ordinance"
}
```

---

## API Integration

### Supported Data Sources

#### Events
- **Eventbrite**: Major events, festivals, conferences
- **Meetup**: Community events, recurring gatherings
- **Web Search (Tavily/Brave)**: General event discovery

#### Weather/Climate
- **OpenWeather**: Temperature, precipitation, climate patterns
- **Weather.com**: Extended forecasts and historical data

#### Demographics
- **Census Bureau API**: Population, income, demographics
- **City Data APIs**: Local statistics

#### Economic
- **Web Search**: Pricing research, market analysis
- **Yelp API**: Restaurant pricing, ratings

### Adding a New Data Source

1. **Implement the interface:**

```typescript
export class YelpPricingSource extends PricingDataSource {
  provider = 'yelp';

  isConfigured(): boolean {
    return !!import.meta.env.VITE_YELP_API_KEY;
  }

  async fetch(params: FetchParams): Promise<PricingData> {
    // Implementation
  }
}
```

2. **Register with orchestrator:**

```typescript
orchestrator.registerSource(new YelpPricingSource());
```

3. **Configure in database:**

```sql
INSERT INTO city_data_sources (city_id, source_type, provider, config) VALUES (
  'city-uuid',
  'economic',
  'yelp',
  '{"api_key_env_var": "VITE_YELP_API_KEY"}'::jsonb
);
```

---

## Automated Onboarding

### Task Automation

Each automated task has a script:

```typescript
const ONBOARDING_TASKS: TaskTemplate[] = [
  {
    task_type: 'data_collection',
    task_name: 'Identify major annual events',
    automated: true,
    automation_script: 'collectEvents'
  }
];
```

Scripts are executed by the orchestrator:

```typescript
switch (script) {
  case 'collectEvents':
    await this.collectEvents(city, orchestrator);
    break;
  case 'collectClimate':
    await this.collectClimate(city, orchestrator);
    break;
}
```

### Progress Tracking

```typescript
const progress = await orchestrator.getProgress();

// Output:
{
  city: { name: "Austin", state: "TX", ... },
  tasks_total: 15,
  tasks_completed: 8,
  tasks_in_progress: 2,
  tasks_failed: 0,
  completion_percentage: 53,
  estimated_launch_date: "2024-12-25",
  blockers: []
}
```

---

## Migration from Vegas-Only

### Phase 1: Database Migration ✅ COMPLETE

- Created multi-city tables
- Added city tracking to user_profiles
- Added city tracking to revenue_scans
- Seeded Las Vegas as first city
- Set all existing users to Vegas

### Phase 2: Code Refactoring (IN PROGRESS)

#### Files to Update:

**High Priority:**
1. `src/lib/vegasRulesEngine.ts` → Use `cityAwareRulesEngine.ts`
2. `src/lib/revenueAnalysis.ts` → Load city-specific data
3. `src/lib/hybridAnalyzer.ts` → Support multi-city
4. `src/data/vegasMarketIntelligence.js` → Migrate to database
5. `supabase/functions/ai-revenue-analysis/` → Use dynamic city data

**Medium Priority:**
6. `src/lib/integrations/events.ts` → Use data ingestion framework
7. `src/pages/Onboarding.tsx` → Add city selection
8. All UI components → Remove "Vegas" references

### Migration Script Example:

```typescript
// Migrate Vegas data to database
import { VEGAS_MARKET_DATA } from './src/lib/vegasRulesEngine';
import { upsertMarketData } from './src/lib/city/cityService';

const VEGAS_CITY_ID = '00000000-0000-0000-0000-000000000001';

// Migrate pricing
await upsertMarketData(VEGAS_CITY_ID, 'pricing', {
  menu_items: VEGAS_MARKET_DATA.pricing.items,
  average_ticket: VEGAS_MARKET_DATA.pricing.avgTicket,
  // ... rest of data
});

// Migrate events
await upsertMarketData(VEGAS_CITY_ID, 'events', {
  major_events: VEGAS_MARKET_DATA.events.major,
  // ... rest of data
});
```

---

## Best Practices

### 1. Always Load City Configuration

```typescript
// ✅ Good
const engine = await createCityEngine(cityId);
const revenue = engine.calculateExpectedRevenue({...});

// ❌ Bad - will throw error
const engine = new CityAwareRulesEngine(cityId);
const revenue = engine.calculateExpectedRevenue({...}); // ERROR!
```

### 2. Use Helper Functions

```typescript
// ✅ Good - automatic city detection
const engine = await createEngineForUser(userId);

// ❌ Bad - manual city lookup
const profile = await getProfile(userId);
const engine = await createCityEngine(profile.city_id);
```

### 3. Validate Data Quality

```typescript
const result = await orchestrator.ingest('events', params);

if (result.confidence < 0.7) {
  console.warn('Low confidence data - manual review needed');
}

if (!result.success) {
  console.error('Data ingestion failed:', result.errors);
}
```

### 4. Handle Missing Data Gracefully

```typescript
const config = await getCityConfiguration(cityId);

// Use defaults if data missing
const avgTicket = config.pricing?.average_ticket || 12.00;
```

---

## Performance Considerations

### Caching

City configurations should be cached:

```typescript
const configCache = new Map<string, CityConfiguration>();

async function getCachedConfig(cityId: string) {
  if (!configCache.has(cityId)) {
    const config = await getCityConfiguration(cityId);
    configCache.set(cityId, config);
  }
  return configCache.get(cityId)!;
}
```

### Indexes

All critical queries have indexes:

```sql
CREATE INDEX idx_city_market_intelligence_category
  ON city_market_intelligence(city_id, category);

CREATE INDEX idx_user_profiles_city_id
  ON user_profiles(city_id);
```

### Data Refresh

Set appropriate sync frequencies:

```sql
UPDATE city_data_sources
SET sync_frequency = '1 day'
WHERE source_type = 'events';

UPDATE city_data_sources
SET sync_frequency = '7 days'
WHERE source_type = 'weather';
```

---

## Roadmap

### Q1 2025: Foundation
- ✅ Database schema
- ✅ TypeScript types and services
- ✅ Data ingestion framework
- ✅ City-aware rules engine
- ✅ Automated onboarding

### Q2 2025: Refactoring
- 🔄 Migrate Vegas data to database
- 🔄 Update AI prompts for multi-city
- 🔄 Add city selection to onboarding
- 🔄 Update UI to be city-agnostic

### Q3 2025: Second City
- Launch Austin, TX as second market
- Validate onboarding automation
- Refine data collection processes

### Q4 2025: Scale
- Launch 3-5 additional cities
- Build city marketplace/directory
- Implement city-specific marketing

---

## Support

For questions or issues:
- Review this guide
- Check `/src/types/city.ts` for type definitions
- Reference example code in `/src/lib/city/`
- Consult database schema in migration file

---

## Conclusion

The multi-city expansion system provides a solid foundation for scaling ON1ON to any city in the world. With modular data ingestion, standardized formats, configurable AI, and automated onboarding, adding a new city now takes days instead of months.

**Key Achievement**: Transformed a Vegas-specific platform into a city-agnostic system that can support any market with minimal manual configuration.
