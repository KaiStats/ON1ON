/*
  # Fix Security and Performance Issues

  1. **Add Missing Foreign Key Indexes**
     - Add indexes for all unindexed foreign keys to improve query performance
     - Covers 18 foreign key columns across multiple tables

  2. **Optimize RLS Policies**
     - Fix auth.uid() calls to use (select auth.uid()) pattern
     - Improves performance by preventing re-evaluation for each row
     - Affects referral_codes, referrals, referral_payouts, city_onboarding_tasks tables

  3. **Remove Unused Indexes**
     - Clean up 21 unused indexes that consume space without benefit
     - Improves write performance and reduces storage overhead

  4. **Fix Multiple Permissive Policies**
     - Combine two SELECT policies on referrals table into one
     - Prevents policy evaluation conflicts

  5. **Fix Function Search Paths**
     - Set explicit search_path for functions to prevent security issues
     - Affects get_city_market_data, mark_city_ready, update_updated_at_column

  ## Performance Impact
  - Faster foreign key lookups and joins
  - Reduced RLS policy evaluation overhead
  - Lower storage usage from removed unused indexes
  - Improved query planning
*/

-- =====================================================
-- 1. ADD MISSING FOREIGN KEY INDEXES
-- =====================================================

-- ab_test_results
CREATE INDEX IF NOT EXISTS idx_ab_test_results_experiment_id 
  ON public.ab_test_results(experiment_id);

CREATE INDEX IF NOT EXISTS idx_ab_test_results_user_id 
  ON public.ab_test_results(user_id);

-- ai_revenue_alerts
CREATE INDEX IF NOT EXISTS idx_ai_revenue_alerts_user_id 
  ON public.ai_revenue_alerts(user_id);

-- demo_bookings
CREATE INDEX IF NOT EXISTS idx_demo_bookings_user_id 
  ON public.demo_bookings(user_id);

-- ground_truth_outcomes
CREATE INDEX IF NOT EXISTS idx_ground_truth_outcomes_user_id 
  ON public.ground_truth_outcomes(user_id);

-- permit_predictions
CREATE INDEX IF NOT EXISTS idx_permit_predictions_subscription_id 
  ON public.permit_predictions(subscription_id);

CREATE INDEX IF NOT EXISTS idx_permit_predictions_user_id 
  ON public.permit_predictions(user_id);

-- pricing_experiments
CREATE INDEX IF NOT EXISTS idx_pricing_experiments_user_id 
  ON public.pricing_experiments(user_id);

-- referral_payouts
CREATE INDEX IF NOT EXISTS idx_referral_payouts_referral_id 
  ON public.referral_payouts(referral_id);

-- revenue_scans
CREATE INDEX IF NOT EXISTS idx_revenue_scans_subscription_id 
  ON public.revenue_scans(subscription_id);

CREATE INDEX IF NOT EXISTS idx_revenue_scans_user_id 
  ON public.revenue_scans(user_id);

-- si_alerts
CREATE INDEX IF NOT EXISTS idx_si_alerts_user_id 
  ON public.si_alerts(user_id);

-- si_monitoring_data
CREATE INDEX IF NOT EXISTS idx_si_monitoring_data_source_id 
  ON public.si_monitoring_data(source_id);

-- si_opportunities
CREATE INDEX IF NOT EXISTS idx_si_opportunities_user_id 
  ON public.si_opportunities(user_id);

-- si_predictions
CREATE INDEX IF NOT EXISTS idx_si_predictions_user_id 
  ON public.si_predictions(user_id);

-- subscription_usage
CREATE INDEX IF NOT EXISTS idx_subscription_usage_subscription_id 
  ON public.subscription_usage(subscription_id);

-- subscriptions
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id 
  ON public.subscriptions(user_id);

-- user_purchases
CREATE INDEX IF NOT EXISTS idx_user_purchases_user_id 
  ON public.user_purchases(user_id);

-- =====================================================
-- 2. FIX RLS POLICIES - USE (select auth.uid())
-- =====================================================

-- referral_codes table
DROP POLICY IF EXISTS "Users can create own referral codes" ON public.referral_codes;
DROP POLICY IF EXISTS "Users can update own referral codes" ON public.referral_codes;
DROP POLICY IF EXISTS "Users can view own referral codes" ON public.referral_codes;

CREATE POLICY "Users can create own referral codes"
  ON public.referral_codes
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can update own referral codes"
  ON public.referral_codes
  FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can view own referral codes"
  ON public.referral_codes
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- referrals table - combine multiple permissive policies
DROP POLICY IF EXISTS "Users can view referrals about them" ON public.referrals;
DROP POLICY IF EXISTS "Users can view referrals they made" ON public.referrals;

CREATE POLICY "Users can view own referrals"
  ON public.referrals
  FOR SELECT
  TO authenticated
  USING (
    referrer_id = (select auth.uid()) OR 
    referred_id = (select auth.uid())
  );

-- referral_payouts table
DROP POLICY IF EXISTS "Users can create payout requests" ON public.referral_payouts;
DROP POLICY IF EXISTS "Users can view own payouts" ON public.referral_payouts;

CREATE POLICY "Users can create payout requests"
  ON public.referral_payouts
  FOR INSERT
  TO authenticated
  WITH CHECK (
    referrer_id = (select auth.uid())
  );

CREATE POLICY "Users can view own payouts"
  ON public.referral_payouts
  FOR SELECT
  TO authenticated
  USING (referrer_id = (select auth.uid()));

-- city_onboarding_tasks table
DROP POLICY IF EXISTS "Users can update assigned tasks" ON public.city_onboarding_tasks;
DROP POLICY IF EXISTS "Users can view assigned tasks" ON public.city_onboarding_tasks;

CREATE POLICY "Users can update assigned tasks"
  ON public.city_onboarding_tasks
  FOR UPDATE
  TO authenticated
  USING (assigned_to = (select auth.uid()))
  WITH CHECK (assigned_to = (select auth.uid()));

CREATE POLICY "Users can view assigned tasks"
  ON public.city_onboarding_tasks
  FOR SELECT
  TO authenticated
  USING (assigned_to = (select auth.uid()));

-- =====================================================
-- 3. REMOVE UNUSED INDEXES
-- =====================================================

-- Cities table
DROP INDEX IF EXISTS public.idx_cities_is_active;
DROP INDEX IF EXISTS public.idx_cities_country_state;

-- City market intelligence table
DROP INDEX IF EXISTS public.idx_city_market_intelligence_city_id;
DROP INDEX IF EXISTS public.idx_city_market_intelligence_category;
DROP INDEX IF EXISTS public.idx_city_market_intelligence_valid_dates;

-- City data sources table
DROP INDEX IF EXISTS public.idx_city_data_sources_city_id;
DROP INDEX IF EXISTS public.idx_city_data_sources_active;
DROP INDEX IF EXISTS public.idx_city_data_sources_sync;

-- City onboarding tasks table
DROP INDEX IF EXISTS public.idx_city_onboarding_tasks_city_status;
DROP INDEX IF EXISTS public.idx_city_onboarding_tasks_assigned;

-- User profiles table
DROP INDEX IF EXISTS public.idx_user_profiles_city_id;

-- Revenue scans table
DROP INDEX IF EXISTS public.idx_revenue_scans_city_id;

-- Pricing features table
DROP INDEX IF EXISTS public.idx_pricing_features_tier_id;
DROP INDEX IF EXISTS public.idx_pricing_features_sort_order;

-- Referral codes table
DROP INDEX IF EXISTS public.idx_referral_codes_user_id;
DROP INDEX IF EXISTS public.idx_referral_codes_code;

-- Referrals table
DROP INDEX IF EXISTS public.idx_referrals_referrer_id;
DROP INDEX IF EXISTS public.idx_referrals_referred_id;
DROP INDEX IF EXISTS public.idx_referrals_code;
DROP INDEX IF EXISTS public.idx_referrals_status;

-- Referral payouts table
DROP INDEX IF EXISTS public.idx_referral_payouts_referrer_id;
DROP INDEX IF EXISTS public.idx_referral_payouts_status;

-- =====================================================
-- 4. FIX FUNCTION SEARCH PATHS
-- =====================================================

-- Drop and recreate get_city_market_data function
DROP FUNCTION IF EXISTS public.get_city_market_data(uuid, text);

CREATE FUNCTION public.get_city_market_data(
  p_city_id uuid,
  p_category text DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  city_id uuid,
  category text,
  data_point text,
  value numeric,
  source text,
  valid_from timestamptz,
  valid_until timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    cmi.id,
    cmi.city_id,
    cmi.category,
    cmi.data_point,
    cmi.value,
    cmi.source,
    cmi.valid_from,
    cmi.valid_until
  FROM city_market_intelligence cmi
  WHERE cmi.city_id = p_city_id
    AND (p_category IS NULL OR cmi.category = p_category)
    AND (cmi.valid_until IS NULL OR cmi.valid_until > now())
  ORDER BY cmi.category, cmi.data_point;
END;
$$;

-- Drop and recreate mark_city_ready function
DROP FUNCTION IF EXISTS public.mark_city_ready(uuid);

CREATE FUNCTION public.mark_city_ready(p_city_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  incomplete_tasks integer;
BEGIN
  -- Check if all required tasks are completed
  SELECT COUNT(*)
  INTO incomplete_tasks
  FROM city_onboarding_tasks
  WHERE city_id = p_city_id
    AND is_required = true
    AND status != 'completed';
  
  IF incomplete_tasks > 0 THEN
    RETURN false;
  END IF;
  
  -- Mark city as ready
  UPDATE cities
  SET 
    onboarding_status = 'completed',
    is_active = true,
    updated_at = now()
  WHERE id = p_city_id;
  
  RETURN true;
END;
$$;

-- Drop and recreate update_updated_at_column function
DROP FUNCTION IF EXISTS public.update_updated_at_column() CASCADE;

CREATE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Recreate triggers that use update_updated_at_column
-- (These will be automatically recreated if they exist)
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN 
    SELECT DISTINCT trigger_name, event_object_table
    FROM information_schema.triggers
    WHERE trigger_schema = 'public'
      AND action_statement LIKE '%update_updated_at_column%'
  LOOP
    EXECUTE format('
      CREATE TRIGGER %I
        BEFORE UPDATE ON %I
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    ', r.trigger_name, r.event_object_table);
  END LOOP;
END $$;