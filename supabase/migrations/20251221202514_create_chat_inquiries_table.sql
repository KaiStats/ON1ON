/*
  # Create Chat Inquiries Table

  1. New Tables
    - `chat_inquiries`
      - `id` (uuid, primary key)
      - `name` (text, required) - Customer name
      - `email` (text, required) - Customer email
      - `phone` (text, optional) - Customer phone number
      - `message` (text, required) - Inquiry message
      - `status` (text) - Inquiry status (new, in_progress, resolved)
      - `created_at` (timestamptz) - When inquiry was created
      - `resolved_at` (timestamptz, optional) - When inquiry was resolved
      - `notes` (text, optional) - Internal notes

  2. Security
    - Enable RLS on `chat_inquiries` table
    - Add policy for anonymous users to create inquiries
    - Add policy for authenticated users to view their own inquiries
    - Admin users can view all inquiries (future feature)
*/

CREATE TABLE IF NOT EXISTS chat_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  message text NOT NULL,
  status text DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'resolved')),
  created_at timestamptz DEFAULT now(),
  resolved_at timestamptz,
  notes text
);

-- Enable RLS
ALTER TABLE chat_inquiries ENABLE ROW LEVEL SECURITY;

-- Allow anyone to create inquiries (for anonymous chat)
CREATE POLICY "Anyone can create chat inquiries"
  ON chat_inquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Users can view their own inquiries by email
CREATE POLICY "Users can view own inquiries by email"
  ON chat_inquiries
  FOR SELECT
  TO authenticated
  USING (
    email = (SELECT email FROM auth.users WHERE id = auth.uid())
  );

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_chat_inquiries_email ON chat_inquiries(email);
CREATE INDEX IF NOT EXISTS idx_chat_inquiries_status ON chat_inquiries(status);
CREATE INDEX IF NOT EXISTS idx_chat_inquiries_created_at ON chat_inquiries(created_at DESC);
