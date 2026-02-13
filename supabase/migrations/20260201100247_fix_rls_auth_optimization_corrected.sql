/*
  # Fix RLS Auth Function Optimization - Corrected
  
  1. Performance Improvements
    - Optimize RLS policies by wrapping auth functions in SELECT
    - Prevents re-evaluation of auth functions for each row
    
  2. Policies Fixed
    - data_source_status: System and users can manage data source status
    - free_scans: Users can read own scans by email (using correct column name 'email')
    - outcome_tracking: System and users can manage outcome tracking
    - user_action_plans: Service role can insert action plans
    - intervention_experiments: System can manage experiments
*/

-- Fix data_source_status policy
DROP POLICY IF EXISTS "System and users can manage data source status" ON public.data_source_status;
CREATE POLICY "System and users can manage data source status"
  ON public.data_source_status
  FOR ALL
  TO authenticated
  USING (
    (SELECT auth.jwt()->>'role' = 'service_role') OR
    user_id = (SELECT auth.uid())
  )
  WITH CHECK (
    (SELECT auth.jwt()->>'role' = 'service_role') OR
    user_id = (SELECT auth.uid())
  );

-- Fix free_scans policy (using correct column name 'email')
DROP POLICY IF EXISTS "Users can read own scans by email" ON public.free_scans;
CREATE POLICY "Users can read own scans by email"
  ON public.free_scans
  FOR SELECT
  TO authenticated
  USING (
    email = (SELECT auth.jwt()->>'email')
  );

-- Fix outcome_tracking policy
DROP POLICY IF EXISTS "System and users can manage outcome tracking" ON public.outcome_tracking;
CREATE POLICY "System and users can manage outcome tracking"
  ON public.outcome_tracking
  FOR ALL
  TO authenticated
  USING (
    (SELECT auth.jwt()->>'role' = 'service_role') OR
    user_id = (SELECT auth.uid())
  )
  WITH CHECK (
    (SELECT auth.jwt()->>'role' = 'service_role') OR
    user_id = (SELECT auth.uid())
  );

-- Fix user_action_plans policy
DROP POLICY IF EXISTS "Service role can insert action plans" ON public.user_action_plans;
CREATE POLICY "Service role can insert action plans"
  ON public.user_action_plans
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.jwt()->>'role' = 'service_role')
  );

-- Fix intervention_experiments policy
DROP POLICY IF EXISTS "System can manage experiments" ON public.intervention_experiments;
CREATE POLICY "System can manage experiments"
  ON public.intervention_experiments
  FOR ALL
  TO authenticated
  USING (
    (SELECT auth.jwt()->>'role' = 'service_role')
  )
  WITH CHECK (
    (SELECT auth.jwt()->>'role' = 'service_role')
  );