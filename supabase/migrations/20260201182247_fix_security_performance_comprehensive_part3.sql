/*
  # Comprehensive Security and Performance Fixes - Part 3
  
  1. Remove Duplicate Indexes
    - Drop duplicate indexes on ai_revenue_alerts
    - Drop duplicate indexes on subscriptions
  
  2. Remove Unused Indexes (Batch 1 - Critical tables)
    - Drop unused indexes on plaid_items, bank_accounts, bank_transactions
    - Drop unused indexes on lender tables
    - Drop unused indexes on location tables
    - Drop unused indexes on financial tables
*/

-- Remove Duplicate Indexes
DROP INDEX IF EXISTS public.idx_alerts_user_unread;
DROP INDEX IF EXISTS public.idx_subscriptions_user_active;

-- Remove Unused Indexes - Plaid/Banking Tables
DROP INDEX IF EXISTS public.idx_plaid_items_user_id;
DROP INDEX IF EXISTS public.idx_plaid_items_status;
DROP INDEX IF EXISTS public.idx_bank_accounts_user_id;
DROP INDEX IF EXISTS public.idx_bank_accounts_plaid_item;
DROP INDEX IF EXISTS public.idx_bank_transactions_user_date;
DROP INDEX IF EXISTS public.idx_bank_transactions_category;
DROP INDEX IF EXISTS public.idx_bank_transactions_plaid_item;
DROP INDEX IF EXISTS public.idx_bank_transactions_pending;

-- Remove Unused Indexes - Lender Portal Tables
DROP INDEX IF EXISTS public.idx_lender_users_lender;
DROP INDEX IF EXISTS public.idx_lender_users_user;
DROP INDEX IF EXISTS public.idx_lender_assignments_lender;
DROP INDEX IF EXISTS public.idx_lender_assignments_operator;
DROP INDEX IF EXISTS public.idx_lender_assignments_status;
DROP INDEX IF EXISTS public.idx_lender_alerts_lender;
DROP INDEX IF EXISTS public.idx_lender_alerts_operator;
DROP INDEX IF EXISTS public.idx_lender_alerts_unread;
DROP INDEX IF EXISTS public.idx_lender_alerts_urgency;
DROP INDEX IF EXISTS public.idx_lender_alerts_urgent;
DROP INDEX IF EXISTS public.idx_lender_comms_lender_operator;
DROP INDEX IF EXISTS public.idx_lender_comms_created;
DROP INDEX IF EXISTS public.idx_lender_communications_operator;
DROP INDEX IF EXISTS public.idx_lender_communications_lender;
DROP INDEX IF EXISTS public.idx_lender_communications_unread;

-- Remove Unused Indexes - Location Tables
DROP INDEX IF EXISTS public.idx_location_history_user_time;
DROP INDEX IF EXISTS public.idx_location_history_coordinates;
DROP INDEX IF EXISTS public.idx_location_performance_user;
DROP INDEX IF EXISTS public.idx_location_performance_revenue;

-- Remove Unused Indexes - Financial Tables
DROP INDEX IF EXISTS public.idx_scheduled_payments_user_date;
DROP INDEX IF EXISTS public.idx_scheduled_payments_status;
DROP INDEX IF EXISTS public.idx_cash_flow_forecasts_user_date;
DROP INDEX IF EXISTS public.idx_cash_flow_forecasts_date;
DROP INDEX IF EXISTS public.idx_pl_statements_user_period;
DROP INDEX IF EXISTS public.idx_pl_statements_type;
DROP INDEX IF EXISTS public.idx_pl_statements_user;
DROP INDEX IF EXISTS public.idx_pl_statements_period;
DROP INDEX IF EXISTS public.idx_expense_categories_type;