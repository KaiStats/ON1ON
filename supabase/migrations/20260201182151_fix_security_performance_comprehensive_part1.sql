/*
  # Comprehensive Security and Performance Fixes - Part 1
  
  1. Foreign Key Indexes
    - Add missing indexes on lender_communications foreign keys
  
  2. RLS Policy Optimization (Part 1)
    - Fix Plaid integration tables RLS policies
    - Fix bank tables RLS policies
    - Fix lender portal tables RLS policies
*/

-- Add missing foreign key indexes
CREATE INDEX IF NOT EXISTS idx_lender_communications_replied_to 
  ON public.lender_communications(replied_to);

CREATE INDEX IF NOT EXISTS idx_lender_communications_sender_id 
  ON public.lender_communications(sender_id);

-- Fix Plaid Items RLS Policies
DROP POLICY IF EXISTS "Users can insert own plaid items" ON public.plaid_items;
DROP POLICY IF EXISTS "Users can update own plaid items" ON public.plaid_items;
DROP POLICY IF EXISTS "Users can view own plaid items" ON public.plaid_items;

CREATE POLICY "Users can insert own plaid items"
  ON public.plaid_items FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can update own plaid items"
  ON public.plaid_items FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can view own plaid items"
  ON public.plaid_items FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- Fix Bank Accounts RLS Policies
DROP POLICY IF EXISTS "Users can view own bank accounts" ON public.bank_accounts;

CREATE POLICY "Users can view own bank accounts"
  ON public.bank_accounts FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- Fix Bank Transactions RLS Policies
DROP POLICY IF EXISTS "Users can view own bank transactions" ON public.bank_transactions;

CREATE POLICY "Users can view own bank transactions"
  ON public.bank_transactions FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- Fix Lender Alerts RLS Policies
DROP POLICY IF EXISTS "Lenders can update their alerts" ON public.lender_alerts;
DROP POLICY IF EXISTS "Lenders can view their alerts" ON public.lender_alerts;
DROP POLICY IF EXISTS "Operators can view alerts about them" ON public.lender_alerts;
DROP POLICY IF EXISTS "Operators can view own alerts" ON public.lender_alerts;

CREATE POLICY "Lenders can update their alerts"
  ON public.lender_alerts FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.lender_users
      WHERE lender_users.user_id = (select auth.uid())
      AND lender_users.lender_id = lender_alerts.lender_id
    )
  );

CREATE POLICY "Lenders can view their alerts"
  ON public.lender_alerts FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.lender_users
      WHERE lender_users.user_id = (select auth.uid())
      AND lender_users.lender_id = lender_alerts.lender_id
    )
  );

CREATE POLICY "Operators can view own alerts"
  ON public.lender_alerts FOR SELECT
  TO authenticated
  USING (operator_id = (select auth.uid()));

-- Fix Lenders RLS Policies
DROP POLICY IF EXISTS "Lender users can view their lender" ON public.lenders;

CREATE POLICY "Lender users can view their lender"
  ON public.lenders FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.lender_users
      WHERE lender_users.user_id = (select auth.uid())
      AND lender_users.lender_id = lenders.id
    )
  );

-- Fix Lender Users RLS Policies
DROP POLICY IF EXISTS "Lender users can view their assignments" ON public.lender_users;

CREATE POLICY "Lender users can view their assignments"
  ON public.lender_users FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- Fix Lender Operator Assignments RLS Policies
DROP POLICY IF EXISTS "Lenders can view their operators" ON public.lender_operator_assignments;
DROP POLICY IF EXISTS "Operators can view their lender assignment" ON public.lender_operator_assignments;

CREATE POLICY "Lenders can view their operators"
  ON public.lender_operator_assignments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.lender_users
      WHERE lender_users.user_id = (select auth.uid())
      AND lender_users.lender_id = lender_operator_assignments.lender_id
    )
  );

CREATE POLICY "Operators can view their lender assignment"
  ON public.lender_operator_assignments FOR SELECT
  TO authenticated
  USING (operator_id = (select auth.uid()));

-- Fix Lender Communications RLS Policies
DROP POLICY IF EXISTS "Lenders can view their communications" ON public.lender_communications;
DROP POLICY IF EXISTS "Operators can send communications" ON public.lender_communications;
DROP POLICY IF EXISTS "Operators can view own communications" ON public.lender_communications;
DROP POLICY IF EXISTS "Users can send communications" ON public.lender_communications;

CREATE POLICY "Lenders can view their communications"
  ON public.lender_communications FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.lender_users
      WHERE lender_users.user_id = (select auth.uid())
      AND lender_users.lender_id = lender_communications.lender_id
    )
  );

CREATE POLICY "Operators can view own communications"
  ON public.lender_communications FOR SELECT
  TO authenticated
  USING (
    operator_id = (select auth.uid()) OR sender_id = (select auth.uid())
  );

CREATE POLICY "Operators can send communications"
  ON public.lender_communications FOR INSERT
  TO authenticated
  WITH CHECK (sender_id = (select auth.uid()));