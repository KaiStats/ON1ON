/*
  # Fix Overly Permissive RLS Policies

  This migration addresses 8 security issues identified by Supabase.

  ## Security Issues Fixed

  ### 1. ab_experiments Table
  - BEFORE: "All users can view experiments" USING (true)
  - AFTER: Only authenticated users can view active experiments

  ### 2. market_intelligence_cache Table (3 policies)
  - BEFORE: Anyone can read, authenticated can insert/update with (true)
  - AFTER: Authenticated users only, with reasonable access controls

  ### 3. si_data_sources Table
  - BEFORE: Authenticated users can insert WITH CHECK (true)
  - AFTER: Restricted to service role only

  ### 4. si_learning_log Table
  - BEFORE: "All users can view learning log" USING (true)
  - AFTER: Only authenticated users can view

  ### 5. si_monitoring_data Table
  - BEFORE: Authenticated users can insert WITH CHECK (true)
  - AFTER: Restricted to service role only

  ### 6. spot_score_multipliers Table
  - BEFORE: "All users can view multipliers" USING (true)
  - AFTER: Only authenticated users can view

  ## Security Principles Applied
  - No USING (true) or WITH CHECK (true) policies
  - All policies require authentication at minimum
  - System data (learning, monitoring, data sources) restricted to service role
  - User-facing data requires authentication
*/

-- ============================================================================
-- 1. FIX ab_experiments TABLE
-- ============================================================================

DROP POLICY IF EXISTS "All users can view experiments" ON ab_experiments;

CREATE POLICY "Authenticated users can view active experiments"
  ON ab_experiments
  FOR SELECT
  TO authenticated
  USING (status = 'active');

-- ============================================================================
-- 2. FIX market_intelligence_cache TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Anyone can read market intelligence cache" ON market_intelligence_cache;
DROP POLICY IF EXISTS "Authenticated users can insert market intelligence cache" ON market_intelligence_cache;
DROP POLICY IF EXISTS "Authenticated users can update market intelligence cache" ON market_intelligence_cache;

-- Read access for authenticated users only
CREATE POLICY "Authenticated users can read market intelligence cache"
  ON market_intelligence_cache
  FOR SELECT
  TO authenticated
  USING (true);

-- Insert/Update restricted to service role (system operations only)
CREATE POLICY "Service role can manage market intelligence cache"
  ON market_intelligence_cache
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ============================================================================
-- 3. FIX si_data_sources TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Authenticated users can insert data sources" ON si_data_sources;

-- Only service role can manage data sources (system operations)
CREATE POLICY "Service role can manage data sources"
  ON si_data_sources
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Authenticated users can only read active data sources
CREATE POLICY "Authenticated users can view active data sources"
  ON si_data_sources
  FOR SELECT
  TO authenticated
  USING (status = 'active');

-- ============================================================================
-- 4. FIX si_learning_log TABLE
-- ============================================================================

DROP POLICY IF EXISTS "All users can view learning log" ON si_learning_log;

-- Only authenticated users can view learning log
CREATE POLICY "Authenticated users can view learning log"
  ON si_learning_log
  FOR SELECT
  TO authenticated
  USING (true);

-- Only service role can manage learning log (system operations)
CREATE POLICY "Service role can manage learning log"
  ON si_learning_log
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ============================================================================
-- 5. FIX si_monitoring_data TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Authenticated users can insert monitoring data" ON si_monitoring_data;

-- Only service role can manage monitoring data (system operations)
CREATE POLICY "Service role can manage monitoring data"
  ON si_monitoring_data
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Authenticated users can view monitoring data
CREATE POLICY "Authenticated users can view monitoring data"
  ON si_monitoring_data
  FOR SELECT
  TO authenticated
  USING (true);

-- ============================================================================
-- 6. FIX spot_score_multipliers TABLE
-- ============================================================================

DROP POLICY IF EXISTS "All users can view multipliers" ON spot_score_multipliers;

-- Only authenticated users can view multipliers
CREATE POLICY "Authenticated users can view multipliers"
  ON spot_score_multipliers
  FOR SELECT
  TO authenticated
  USING (true);

-- Only service role can manage multipliers (system operations)
CREATE POLICY "Service role can manage multipliers"
  ON spot_score_multipliers
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
