/*
  # Fix RLS Performance and Function Security Issues
  
  1. Performance Optimizations
    - Fix free_scans RLS policy to use subquery for auth.uid()
    - Update function search paths to be immutable
    
  2. Security
    - Ensure function search paths are secure
    - Optimize RLS policy evaluation
*/

-- Fix RLS policy on free_scans to use subquery (performance optimization)
DROP POLICY IF EXISTS "Users can read own scans by email" ON free_scans;
CREATE POLICY "Users can read own scans by email"
  ON free_scans FOR SELECT
  TO authenticated
  USING (email = (SELECT email FROM user_profiles WHERE id = (SELECT auth.uid())));

-- Fix function search path for the specific overload that needs it
ALTER FUNCTION aggregate_location_performance(p_user_id uuid, p_latitude numeric, p_longitude numeric, p_radius_meters numeric) 
  SET search_path = pg_catalog, public;
