/*
  # Fix Chat Inquiries RLS Policy

  1. Changes
    - Drop and recreate the INSERT policy for chat_inquiries
    - Ensure both anonymous (anon) and authenticated users can insert
    - Add explicit GRANT permissions for anon role
    - Simplify policy conditions for better compatibility

  2. Security
    - Maintains data security while allowing public submissions
    - Users can submit inquiries without authentication
    - Read access remains restricted to authenticated users
*/

-- Drop existing INSERT policy if it exists
DROP POLICY IF EXISTS "Anyone can create chat inquiries" ON chat_inquiries;

-- Grant necessary permissions to anon role
GRANT USAGE ON SCHEMA public TO anon;
GRANT INSERT ON chat_inquiries TO anon;
GRANT INSERT ON chat_inquiries TO authenticated;

-- Create new INSERT policy with explicit permissions
CREATE POLICY "Allow public chat inquiry submissions"
  ON chat_inquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    -- Allow if all required fields are provided
    name IS NOT NULL AND 
    email IS NOT NULL AND 
    message IS NOT NULL
  );

-- Ensure SELECT policy exists for authenticated users
DROP POLICY IF EXISTS "Users can view own inquiries by email" ON chat_inquiries;

CREATE POLICY "Authenticated users can view own inquiries"
  ON chat_inquiries
  FOR SELECT
  TO authenticated
  USING (
    email = (SELECT email FROM auth.users WHERE id = auth.uid())
  );
