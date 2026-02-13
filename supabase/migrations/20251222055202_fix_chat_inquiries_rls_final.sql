/*
  # Fix Chat Inquiries RLS - Final Solution
  
  1. Changes
    - Temporarily disable RLS to clean state
    - Drop all existing policies
    - Recreate policies with explicit role grants
    - Re-enable RLS
  
  2. Security
    - Allow anon and authenticated users to INSERT
    - Authenticated users can SELECT their own records
*/

-- Disable RLS temporarily
ALTER TABLE chat_inquiries DISABLE ROW LEVEL SECURITY;

-- Drop all existing policies
DROP POLICY IF EXISTS "Enable insert for anon and authenticated users" ON chat_inquiries;
DROP POLICY IF EXISTS "Authenticated users can view own inquiries" ON chat_inquiries;
DROP POLICY IF EXISTS "Anyone can create chat inquiries" ON chat_inquiries;
DROP POLICY IF EXISTS "Allow public chat inquiry submissions" ON chat_inquiries;
DROP POLICY IF EXISTS "Users can view own inquiries by email" ON chat_inquiries;

-- Re-enable RLS
ALTER TABLE chat_inquiries ENABLE ROW LEVEL SECURITY;

-- Create INSERT policy for public submissions
CREATE POLICY "chat_inquiries_insert_policy"
  ON chat_inquiries
  FOR INSERT
  WITH CHECK (true);

-- Create SELECT policy for authenticated users
CREATE POLICY "chat_inquiries_select_policy"
  ON chat_inquiries
  FOR SELECT
  TO authenticated
  USING (email = (SELECT email FROM auth.users WHERE id = auth.uid()));
