/*
  # Critical Security and Performance Fixes - Part 4
  
  ## Changes
  1. Fix multiple permissive policies on lender_alerts
  2. Fix multiple permissive policies on lender_communications
  3. Fix multiple permissive policies on lender_operator_assignments
*/

-- Fix lender_alerts: Combine two SELECT policies into one
DROP POLICY IF EXISTS "Lenders can view their alerts" ON public.lender_alerts;
DROP POLICY IF EXISTS "Operators can view own alerts" ON public.lender_alerts;

CREATE POLICY "Authorized users can view alerts"
  ON public.lender_alerts
  FOR SELECT
  TO authenticated
  USING (
    lender_id = (SELECT auth.uid())
    OR
    operator_id IN (
      SELECT operator_id
      FROM lender_operator_assignments
      WHERE operator_id = (SELECT auth.uid())
    )
  );

-- Fix lender_communications: Combine two SELECT policies into one
DROP POLICY IF EXISTS "Lenders can view their communications" ON public.lender_communications;
DROP POLICY IF EXISTS "Operators can view own communications" ON public.lender_communications;

CREATE POLICY "Authorized users can view communications"
  ON public.lender_communications
  FOR SELECT
  TO authenticated
  USING (
    lender_id = (SELECT auth.uid())
    OR
    operator_id = (SELECT auth.uid())
    OR
    sender_id = (SELECT auth.uid())
  );

-- Fix lender_operator_assignments: Combine two SELECT policies into one
DROP POLICY IF EXISTS "Lenders can view their operators" ON public.lender_operator_assignments;
DROP POLICY IF EXISTS "Operators can view their lender assignment" ON public.lender_operator_assignments;

CREATE POLICY "Authorized users can view assignments"
  ON public.lender_operator_assignments
  FOR SELECT
  TO authenticated
  USING (
    lender_id = (SELECT auth.uid())
    OR
    operator_id = (SELECT auth.uid())
  );