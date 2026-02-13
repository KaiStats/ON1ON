/*
  # Comprehensive Security & Performance Fixes - Part 3
  
  Optimize RLS policies - user_permits, compliance_scans, scan_violations, compliance_checklists
*/

-- =====================================================
-- OPTIMIZE RLS POLICIES - Replace auth.uid() with (SELECT auth.uid())
-- =====================================================

-- user_permits table
DROP POLICY IF EXISTS "Users can delete their own permits" ON public.user_permits;
DROP POLICY IF EXISTS "Users can insert their own permits" ON public.user_permits;
DROP POLICY IF EXISTS "Users can update their own permits" ON public.user_permits;
DROP POLICY IF EXISTS "Users can view their own permits" ON public.user_permits;

CREATE POLICY "Users can delete their own permits"
  ON public.user_permits FOR DELETE
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can insert their own permits"
  ON public.user_permits FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can update their own permits"
  ON public.user_permits FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can view their own permits"
  ON public.user_permits FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- compliance_scans table
DROP POLICY IF EXISTS "Users can delete their own scans" ON public.compliance_scans;
DROP POLICY IF EXISTS "Users can insert their own scans" ON public.compliance_scans;
DROP POLICY IF EXISTS "Users can update their own scans" ON public.compliance_scans;
DROP POLICY IF EXISTS "Users can view their own scans" ON public.compliance_scans;

CREATE POLICY "Users can delete their own scans"
  ON public.compliance_scans FOR DELETE
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can insert their own scans"
  ON public.compliance_scans FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can update their own scans"
  ON public.compliance_scans FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can view their own scans"
  ON public.compliance_scans FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- scan_violations table
DROP POLICY IF EXISTS "Users can insert violations to their scans" ON public.scan_violations;
DROP POLICY IF EXISTS "Users can update violations in their scans" ON public.scan_violations;
DROP POLICY IF EXISTS "Users can view violations from their scans" ON public.scan_violations;

CREATE POLICY "Users can insert violations to their scans"
  ON public.scan_violations FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.compliance_scans
      WHERE id = scan_violations.scan_id
      AND user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Users can update violations in their scans"
  ON public.scan_violations FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.compliance_scans
      WHERE id = scan_violations.scan_id
      AND user_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.compliance_scans
      WHERE id = scan_violations.scan_id
      AND user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Users can view violations from their scans"
  ON public.scan_violations FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.compliance_scans
      WHERE id = scan_violations.scan_id
      AND user_id = (SELECT auth.uid())
    )
  );

-- compliance_checklists table
DROP POLICY IF EXISTS "Users can delete their own checklists" ON public.compliance_checklists;
DROP POLICY IF EXISTS "Users can insert their own checklists" ON public.compliance_checklists;
DROP POLICY IF EXISTS "Users can update their own checklists" ON public.compliance_checklists;
DROP POLICY IF EXISTS "Users can view their own checklists" ON public.compliance_checklists;

CREATE POLICY "Users can delete their own checklists"
  ON public.compliance_checklists FOR DELETE
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can insert their own checklists"
  ON public.compliance_checklists FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can update their own checklists"
  ON public.compliance_checklists FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can view their own checklists"
  ON public.compliance_checklists FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));
