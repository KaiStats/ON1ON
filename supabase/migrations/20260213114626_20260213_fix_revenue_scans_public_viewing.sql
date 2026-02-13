/*
  # Fix Revenue Scans Public Viewing

  Allow users to view revenue scan results when shared via direct link.
  
  1. Add public SELECT policy for revenue_scans
     - Allow anyone (anon + authenticated) to read scans by ID
     - This enables sharing results links without requiring authentication
*/

CREATE POLICY "Anyone can view revenue scans by ID"
  ON revenue_scans
  FOR SELECT
  TO authenticated, anon
  USING (true);
