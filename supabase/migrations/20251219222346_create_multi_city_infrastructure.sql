/*
  # Multi-City Expansion Infrastructure

  ## Overview
  This migration creates the foundational infrastructure for multi-city expansion,
  enabling the platform to support food truck operations in any city worldwide.

  ## 1. New Tables

    ### `cities`
    Core city registry with metadata for all supported markets

    ### `city_market_intelligence`
    Standardized market data per city (replaces hardcoded Vegas data)

    ### `city_data_sources`
    External API configurations and credentials per city

    ### `city_onboarding_tasks`
    Automated checklist for launching new cities

  ## 2. Schema Updates

    Update `user_profiles` and `revenue_scans` with city tracking

  ## 3. Seed Data

    Initial data for Las Vegas (existing market)

  ## 4. Security

    Enable RLS on all new tables with appropriate policies

  ## 5. Indexes

    Performance indexes for common queries
*/

-- =====================================================
-- 1. CREATE CITIES TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS cities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  state text NOT NULL,
  country text NOT NULL DEFAULT 'US',
  timezone text NOT NULL DEFAULT 'America/Los_Angeles',
  is_active boolean NOT NULL DEFAULT false,
  launch_date date,
  population integer,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(name, state, country)
);

-- =====================================================
-- 2. CREATE CITY MARKET INTELLIGENCE TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS city_market_intelligence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id uuid NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  category text NOT NULL CHECK (category IN ('pricing', 'events', 'compliance', 'locations', 'seasonality', 'climate', 'demographics')),
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  data_source text,
  confidence_score numeric(3, 2) DEFAULT 0.5 CHECK (confidence_score >= 0 AND confidence_score <= 1),
  version text DEFAULT '1.0',
  valid_from date DEFAULT CURRENT_DATE,
  valid_until date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(city_id, category, version)
);

-- =====================================================
-- 3. CREATE CITY DATA SOURCES TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS city_data_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id uuid NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  source_type text NOT NULL CHECK (source_type IN ('events', 'permits', 'weather', 'traffic', 'demographics', 'economic')),
  provider text NOT NULL,
  endpoint_url text,
  config jsonb DEFAULT '{}'::jsonb,
  is_active boolean DEFAULT true,
  last_sync_at timestamptz,
  sync_frequency interval DEFAULT '1 day'::interval,
  error_count integer DEFAULT 0,
  last_error text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- =====================================================
-- 4. CREATE CITY ONBOARDING TASKS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS city_onboarding_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id uuid NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  task_type text NOT NULL CHECK (task_type IN ('data_collection', 'api_integration', 'validation', 'testing', 'launch')),
  task_name text NOT NULL,
  description text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'failed', 'blocked')),
  assigned_to uuid REFERENCES user_profiles(id) ON DELETE SET NULL,
  priority integer DEFAULT 3 CHECK (priority >= 1 AND priority <= 5),
  automated boolean DEFAULT false,
  metadata jsonb DEFAULT '{}'::jsonb,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- =====================================================
-- 5. UPDATE EXISTING TABLES
-- =====================================================

-- Add city_id to user_profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'city_id'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN city_id uuid REFERENCES cities(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Add location_details to user_profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'location_details'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN location_details jsonb DEFAULT '{}'::jsonb;
  END IF;
END $$;

-- Add city_id to revenue_scans
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'revenue_scans' AND column_name = 'city_id'
  ) THEN
    ALTER TABLE revenue_scans ADD COLUMN city_id uuid REFERENCES cities(id) ON DELETE SET NULL;
  END IF;
END $$;

-- =====================================================
-- 6. SEED DATA - LAS VEGAS
-- =====================================================

-- Insert Las Vegas as first city
INSERT INTO cities (
  id,
  name,
  state,
  country,
  timezone,
  is_active,
  launch_date,
  population,
  metadata
) VALUES (
  '00000000-0000-0000-0000-000000000001'::uuid,
  'Las Vegas',
  'NV',
  'US',
  'America/Los_Angeles',
  true,
  '2024-01-01',
  2250000,
  jsonb_build_object(
    'metro_area', 'Las Vegas Metropolitan Area',
    'county', 'Clark County',
    'region', 'Southwest',
    'known_for', ARRAY['Tourism', 'Events', 'Entertainment'],
    'food_truck_friendly', true,
    'primary_language', 'en'
  )
) ON CONFLICT (name, state, country) DO NOTHING;

-- Set default city_id for existing users
UPDATE user_profiles
SET city_id = '00000000-0000-0000-0000-000000000001'::uuid
WHERE city_id IS NULL;

-- Set default city_id for existing revenue scans
UPDATE revenue_scans
SET city_id = '00000000-0000-0000-0000-000000000001'::uuid
WHERE city_id IS NULL;

-- =====================================================
-- 7. INDEXES FOR PERFORMANCE
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_cities_is_active ON cities(is_active);
CREATE INDEX IF NOT EXISTS idx_cities_country_state ON cities(country, state);

CREATE INDEX IF NOT EXISTS idx_city_market_intelligence_city_id ON city_market_intelligence(city_id);
CREATE INDEX IF NOT EXISTS idx_city_market_intelligence_category ON city_market_intelligence(city_id, category);
CREATE INDEX IF NOT EXISTS idx_city_market_intelligence_valid_dates ON city_market_intelligence(city_id, valid_from, valid_until);

CREATE INDEX IF NOT EXISTS idx_city_data_sources_city_id ON city_data_sources(city_id);
CREATE INDEX IF NOT EXISTS idx_city_data_sources_active ON city_data_sources(city_id, is_active);
CREATE INDEX IF NOT EXISTS idx_city_data_sources_sync ON city_data_sources(last_sync_at) WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_city_onboarding_tasks_city_status ON city_onboarding_tasks(city_id, status);
CREATE INDEX IF NOT EXISTS idx_city_onboarding_tasks_assigned ON city_onboarding_tasks(assigned_to) WHERE assigned_to IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_user_profiles_city_id ON user_profiles(city_id);
CREATE INDEX IF NOT EXISTS idx_revenue_scans_city_id ON revenue_scans(city_id);

-- =====================================================
-- 8. ROW LEVEL SECURITY (RLS)
-- =====================================================

ALTER TABLE cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE city_market_intelligence ENABLE ROW LEVEL SECURITY;
ALTER TABLE city_data_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE city_onboarding_tasks ENABLE ROW LEVEL SECURITY;

-- Cities: Anyone can read active cities
CREATE POLICY "Anyone can read active cities"
  ON cities FOR SELECT
  TO authenticated, anon
  USING (is_active = true);

-- City Market Intelligence: Anyone can read
CREATE POLICY "Users can read market intelligence"
  ON city_market_intelligence FOR SELECT
  TO authenticated, anon
  USING (true);

-- City Data Sources: Authenticated users can read
CREATE POLICY "Authenticated users can read data sources"
  ON city_data_sources FOR SELECT
  TO authenticated
  USING (true);

-- City Onboarding Tasks: Authenticated users can read their assigned tasks
CREATE POLICY "Users can view assigned tasks"
  ON city_onboarding_tasks FOR SELECT
  TO authenticated
  USING (assigned_to = auth.uid() OR assigned_to IS NULL);

CREATE POLICY "Users can update assigned tasks"
  ON city_onboarding_tasks FOR UPDATE
  TO authenticated
  USING (assigned_to = auth.uid())
  WITH CHECK (assigned_to = auth.uid());

-- =====================================================
-- 9. HELPER FUNCTIONS
-- =====================================================

-- Function to get current market intelligence for a city
CREATE OR REPLACE FUNCTION get_city_market_data(
  p_city_id uuid,
  p_category text DEFAULT NULL
)
RETURNS TABLE (
  category text,
  data jsonb,
  confidence_score numeric,
  version text
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    cmi.category,
    cmi.data,
    cmi.confidence_score,
    cmi.version
  FROM city_market_intelligence cmi
  WHERE cmi.city_id = p_city_id
    AND (p_category IS NULL OR cmi.category = p_category)
    AND (cmi.valid_from IS NULL OR cmi.valid_from <= CURRENT_DATE)
    AND (cmi.valid_until IS NULL OR cmi.valid_until >= CURRENT_DATE)
  ORDER BY cmi.updated_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to mark city as ready for launch
CREATE OR REPLACE FUNCTION mark_city_ready(p_city_id uuid)
RETURNS boolean AS $$
DECLARE
  incomplete_tasks integer;
BEGIN
  SELECT COUNT(*) INTO incomplete_tasks
  FROM city_onboarding_tasks
  WHERE city_id = p_city_id
    AND priority <= 2
    AND status != 'completed';

  IF incomplete_tasks = 0 THEN
    UPDATE cities
    SET is_active = true,
        launch_date = CURRENT_DATE,
        updated_at = now()
    WHERE id = p_city_id;
    RETURN true;
  ELSE
    RETURN false;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update updated_at timestamp automatically
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
DROP TRIGGER IF EXISTS update_cities_updated_at ON cities;
CREATE TRIGGER update_cities_updated_at BEFORE UPDATE ON cities
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_city_market_intelligence_updated_at ON city_market_intelligence;
CREATE TRIGGER update_city_market_intelligence_updated_at BEFORE UPDATE ON city_market_intelligence
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_city_data_sources_updated_at ON city_data_sources;
CREATE TRIGGER update_city_data_sources_updated_at BEFORE UPDATE ON city_data_sources
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_city_onboarding_tasks_updated_at ON city_onboarding_tasks;
CREATE TRIGGER update_city_onboarding_tasks_updated_at BEFORE UPDATE ON city_onboarding_tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();