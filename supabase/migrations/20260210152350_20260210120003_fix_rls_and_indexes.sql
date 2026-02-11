/*
  # Fix Critical RLS Security Issues

  1. Remove overly permissive RLS policies
  2. Add missing foreign key indexes for performance
*/

DROP POLICY IF EXISTS "System and users can manage data source status" ON public.data_source_status;
DROP POLICY IF EXISTS "System and users can manage models" ON public.ml_models;
DROP POLICY IF EXISTS "System and users can view feature importance" ON public.ml_feature_importance;

CREATE INDEX IF NOT EXISTS idx_revenue_scans_user_id ON public.revenue_scans(user_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON public.user_profiles(email);
CREATE INDEX IF NOT EXISTS idx_data_source_status_user_id ON public.data_source_status(user_id);
