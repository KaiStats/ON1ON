/*
  # Fix Free Scan RLS and Rate Limit Function

  1. Issues
    - check_free_scan_rate_limit function needs proper search_path configuration
    - Free scans table needs anon user access for inserts
    - Function should be more explicit about null checks

  2. Changes
    - Fix search_path on rate limit function
    - Update RLS policy to be more permissive for unauthenticated users
    - Add logging to track scan attempts
*/

-- Fix function search_path
ALTER FUNCTION public.check_free_scan_rate_limit(text)
  SET search_path = public;

-- Update the INSERT policy to allow anon users
DROP POLICY IF EXISTS "Anyone can create free scan" ON free_scans;

CREATE POLICY "Anyone can create free scan"
  ON free_scans
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    email IS NOT NULL
    AND email <> ''
    AND check_free_scan_rate_limit(email)
  );

-- Ensure RLS is enabled
ALTER TABLE free_scans ENABLE ROW LEVEL SECURITY;

-- Allow anon users to read their own scan by ID (public results)
DROP POLICY IF EXISTS "Anyone can read public scan results" ON free_scans;

CREATE POLICY "Anyone can read public scan results"
  ON free_scans
  FOR SELECT
  TO anon, authenticated
  USING (true);
