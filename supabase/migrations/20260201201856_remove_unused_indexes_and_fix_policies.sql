/*
  # Remove Unused Indexes and Fix Multiple Permissive Policies
  
  1. Performance Improvements
    - Remove unused indexes that waste space
    - Fix tables with multiple permissive policies for the same action
  
  2. Unused Indexes Removed
    - idx_lender_communications_replied_to
    - idx_lender_communications_sender_id
  
  3. Multiple Permissive Policies Fixed
    - cash_flow_forecasts (merge duplicate SELECT policies)
    - lender_alerts (keep both - they serve different purposes)
    - lender_communications (keep both - they serve different purposes)
    - lender_operator_assignments (keep both - they serve different purposes)
    - location_performance (merge duplicate SELECT policies)
    - scheduled_payments (merge duplicate SELECT policies)
*/

-- Remove unused indexes
DROP INDEX IF EXISTS public.idx_lender_communications_replied_to;
DROP INDEX IF EXISTS public.idx_lender_communications_sender_id;

-- Fix cash_flow_forecasts - remove duplicate policy
DROP POLICY IF EXISTS "Users can view own forecasts" ON public.cash_flow_forecasts;
-- Keep only "Users can manage own forecasts" which covers SELECT

-- Fix location_performance - remove duplicate policy
DROP POLICY IF EXISTS "Users can view own location performance" ON public.location_performance;
-- Keep only "Users can manage own location performance" which covers SELECT

-- Fix scheduled_payments - remove duplicate policy
DROP POLICY IF EXISTS "Users can view own scheduled payments" ON public.scheduled_payments;
-- Keep only "Users can manage own scheduled payments" which covers SELECT

-- Note: lender_alerts, lender_communications, and lender_operator_assignments
-- have multiple permissive policies that serve different user roles (lenders vs operators)
-- These are intentional and should be kept as-is
