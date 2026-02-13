/*
  # Fix Chat Inquiries - Use Service Role Pattern
  
  1. Changes
    - Drop existing policies
    - Create service_role policy for full access (matches demo_bookings pattern)
    - Create authenticated user SELECT policy
  
  2. Security
    - Service role (via edge functions or direct API) can insert
    - Authenticated users can view their own inquiries
    - Follows same pattern as demo_bookings table
*/

-- Drop all existing policies
DROP POLICY IF EXISTS "chat_inquiries_insert_policy" ON chat_inquiries;
DROP POLICY IF EXISTS "chat_inquiries_select_policy" ON chat_inquiries;
DROP POLICY IF EXISTS "Enable insert for anon and authenticated users" ON chat_inquiries;
DROP POLICY IF EXISTS "Authenticated users can view own inquiries" ON chat_inquiries;

-- Create service role policy for full access (webhooks, edge functions, etc.)
CREATE POLICY "Service role can manage chat inquiries"
  ON chat_inquiries FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Allow authenticated users to view their own inquiries
CREATE POLICY "Users can view their own chat inquiries"
  ON chat_inquiries FOR SELECT
  TO authenticated
  USING (email = (SELECT email FROM auth.users WHERE id = auth.uid()));
