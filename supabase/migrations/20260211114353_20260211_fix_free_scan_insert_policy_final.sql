/*
  # Fix Free Scan Insert Policy - Final Fix

  1. Issues
    - Old RLS policies may be conflicting
    - Need to completely rebuild policies for free_scans table
    - Rate limit function may not be accessible to anon users

  2. Solution
    - Drop all existing policies
    - Create single INSERT policy that allows anyone
    - Create single SELECT policy that allows anyone
    - Simplify logic to not rely on complex functions
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Anyone can create free scan" ON free_scans;
DROP POLICY IF EXISTS "Users can read own scans by email" ON free_scans;
DROP POLICY IF EXISTS "Anyone can read public scan results" ON free_scans;

-- Enable RLS
ALTER TABLE free_scans ENABLE ROW LEVEL SECURITY;

-- Allow everyone to insert (public free scan submission)
CREATE POLICY "free_scans_insert_policy"
  ON free_scans
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Allow everyone to read (public results viewing)
CREATE POLICY "free_scans_select_policy"
  ON free_scans
  FOR SELECT
  TO anon, authenticated
  USING (true);
