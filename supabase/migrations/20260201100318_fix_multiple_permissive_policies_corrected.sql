/*
  # Fix Multiple Permissive Policies - Corrected
  
  1. Security Improvements
    - Consolidate multiple permissive policies into single restrictive approach
    - Use more restrictive policies instead of multiple permissive ones
    
  2. Tables Fixed
    - intervention_experiments: Consolidate view policies
*/

-- Drop existing policies
DROP POLICY IF EXISTS "System can manage experiments" ON public.intervention_experiments;
DROP POLICY IF EXISTS "Users can view active experiments" ON public.intervention_experiments;

-- Create consolidated restrictive policy for SELECT
CREATE POLICY "Users can view experiments"
  ON public.intervention_experiments
  AS RESTRICTIVE
  FOR SELECT
  TO authenticated
  USING (
    (SELECT auth.jwt()->>'role' = 'service_role') OR
    (status = 'active')
  );

-- Recreate system management policy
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