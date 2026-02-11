/*
  # Fix Security and Performance Issues
  
  1. Missing Indexes
    - Add foreign key index on `demo_bookings.user_id`
  
  2. RLS Performance Optimization
    - Fix all policies to use `(select auth.uid())` instead of `auth.uid()`
    - Affects tables:
      - ground_truth_outcomes
      - ab_test_results
      - demo_bookings
      - pricing_experiments
      - ai_revenue_alerts
  
  3. Duplicate Index Cleanup
    - Drop duplicate indexes, keeping the most descriptive names:
      - ab_test_results: Keep idx_ab_test_results_experiment_id
      - ground_truth_outcomes: Keep idx_ground_truth_outcomes_user_id
      - permit_predictions: Keep idx_permit_predictions_user_id
      - si_alerts: Keep idx_si_alerts_alert_date and idx_si_alerts_user_id
      - si_monitoring_data: Keep idx_si_monitoring_data_source_id
      - si_opportunities: Keep idx_si_opportunities_user_id
      - si_predictions: Keep idx_si_predictions_user_id
  
  4. Function Security
    - Fix search_path for update_ai_alerts_updated_at function
  
  5. Security
    - All changes maintain existing RLS security while improving performance
*/

-- =====================================================
-- 1. ADD MISSING FOREIGN KEY INDEX
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_demo_bookings_user_id 
ON public.demo_bookings(user_id);

-- =====================================================
-- 2. DROP DUPLICATE INDEXES
-- =====================================================

-- ab_test_results: Drop idx_ab_results_experiment (keeping idx_ab_test_results_experiment_id)
DROP INDEX IF EXISTS public.idx_ab_results_experiment;

-- ground_truth_outcomes: Drop idx_ground_truth_user (keeping idx_ground_truth_outcomes_user_id)
DROP INDEX IF EXISTS public.idx_ground_truth_user;

-- permit_predictions: Drop permit_predictions_user_id_idx (keeping idx_permit_predictions_user_id)
DROP INDEX IF EXISTS public.permit_predictions_user_id_idx;

-- si_alerts: Drop old naming conventions
DROP INDEX IF EXISTS public.idx_alerts_alert_date;
DROP INDEX IF EXISTS public.idx_alerts_user_id;

-- si_monitoring_data: Drop idx_monitoring_data_source_id (keeping idx_si_monitoring_data_source_id)
DROP INDEX IF EXISTS public.idx_monitoring_data_source_id;

-- si_opportunities: Drop idx_opportunities_user_id (keeping idx_si_opportunities_user_id)
DROP INDEX IF EXISTS public.idx_opportunities_user_id;

-- si_predictions: Drop idx_predictions_user_id (keeping idx_si_predictions_user_id)
DROP INDEX IF EXISTS public.idx_predictions_user_id;

-- =====================================================
-- 3. FIX RLS POLICIES FOR PERFORMANCE
-- =====================================================

-- ground_truth_outcomes
DROP POLICY IF EXISTS "Users can insert own outcomes" ON public.ground_truth_outcomes;
CREATE POLICY "Users can insert own outcomes"
  ON public.ground_truth_outcomes
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can view own outcomes" ON public.ground_truth_outcomes;
CREATE POLICY "Users can view own outcomes"
  ON public.ground_truth_outcomes
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- ab_test_results
DROP POLICY IF EXISTS "Users can view own test results" ON public.ab_test_results;
CREATE POLICY "Users can view own test results"
  ON public.ab_test_results
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- demo_bookings
DROP POLICY IF EXISTS "Users can view their own demo booking" ON public.demo_bookings;
CREATE POLICY "Users can view their own demo booking"
  ON public.demo_bookings
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- pricing_experiments
DROP POLICY IF EXISTS "Users can delete own pricing experiments" ON public.pricing_experiments;
CREATE POLICY "Users can delete own pricing experiments"
  ON public.pricing_experiments
  FOR DELETE
  TO authenticated
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can insert own pricing experiments" ON public.pricing_experiments;
CREATE POLICY "Users can insert own pricing experiments"
  ON public.pricing_experiments
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can update own pricing experiments" ON public.pricing_experiments;
CREATE POLICY "Users can update own pricing experiments"
  ON public.pricing_experiments
  FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can view own pricing experiments" ON public.pricing_experiments;
CREATE POLICY "Users can view own pricing experiments"
  ON public.pricing_experiments
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- ai_revenue_alerts
DROP POLICY IF EXISTS "Authenticated users can insert alerts" ON public.ai_revenue_alerts;
CREATE POLICY "Authenticated users can insert alerts"
  ON public.ai_revenue_alerts
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) IS NOT NULL);

DROP POLICY IF EXISTS "Users can delete own alerts" ON public.ai_revenue_alerts;
CREATE POLICY "Users can delete own alerts"
  ON public.ai_revenue_alerts
  FOR DELETE
  TO authenticated
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can read own alerts" ON public.ai_revenue_alerts;
CREATE POLICY "Users can read own alerts"
  ON public.ai_revenue_alerts
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can update own alerts" ON public.ai_revenue_alerts;
CREATE POLICY "Users can update own alerts"
  ON public.ai_revenue_alerts
  FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

-- =====================================================
-- 4. FIX FUNCTION SEARCH PATH SECURITY
-- =====================================================

DROP FUNCTION IF EXISTS public.update_ai_alerts_updated_at() CASCADE;

CREATE OR REPLACE FUNCTION public.update_ai_alerts_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Recreate the trigger
DROP TRIGGER IF EXISTS update_ai_alerts_timestamp ON public.ai_revenue_alerts;
CREATE TRIGGER update_ai_alerts_timestamp
  BEFORE UPDATE ON public.ai_revenue_alerts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_ai_alerts_updated_at();
