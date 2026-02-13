/*
  # Referral Program System

  1. New Tables
    - `referral_codes`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references user_profiles) - The referring user
      - `code` (text, unique) - The unique referral code
      - `created_at` (timestamptz)
      - `is_active` (boolean) - Whether the code can still be used

    - `referrals`
      - `id` (uuid, primary key)
      - `referrer_id` (uuid, references user_profiles) - User who made the referral
      - `referred_id` (uuid, references user_profiles) - User who was referred
      - `referral_code` (text) - Code used for the referral
      - `status` (text) - Status: pending, active, paid, cancelled
      - `bonus_amount` (integer) - Bonus amount in cents ($500 = 50000)
      - `paid_at` (timestamptz) - When the bonus was paid
      - `created_at` (timestamptz)
      - `converted_at` (timestamptz) - When referred user completed signup/first payment

    - `referral_payouts`
      - `id` (uuid, primary key)
      - `referrer_id` (uuid, references user_profiles)
      - `referral_id` (uuid, references referrals)
      - `amount` (integer) - Amount in cents
      - `status` (text) - Status: pending, processing, completed, failed
      - `payment_method` (text) - How they want to be paid
      - `payment_details` (jsonb) - Payment details (email, account, etc)
      - `processed_at` (timestamptz)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Users can view their own referral data
    - Users can create referral codes for themselves
    - Only authenticated users can access referral system
*/

-- Create referral_codes table
CREATE TABLE IF NOT EXISTS referral_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  code text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now(),
  is_active boolean DEFAULT true,
  total_referrals integer DEFAULT 0,
  successful_referrals integer DEFAULT 0
);

-- Create referrals table
CREATE TABLE IF NOT EXISTS referrals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  referred_id uuid REFERENCES user_profiles(id) ON DELETE SET NULL,
  referral_code text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'paid', 'cancelled')),
  bonus_amount integer DEFAULT 50000,
  paid_at timestamptz,
  created_at timestamptz DEFAULT now(),
  converted_at timestamptz,
  referred_email text
);

-- Create referral_payouts table
CREATE TABLE IF NOT EXISTS referral_payouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  referral_id uuid NOT NULL REFERENCES referrals(id) ON DELETE CASCADE,
  amount integer NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  payment_method text DEFAULT 'stripe',
  payment_details jsonb DEFAULT '{}',
  processed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  notes text
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_referral_codes_user_id ON referral_codes(user_id);
CREATE INDEX IF NOT EXISTS idx_referral_codes_code ON referral_codes(code) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_referrals_referrer_id ON referrals(referrer_id);
CREATE INDEX IF NOT EXISTS idx_referrals_referred_id ON referrals(referred_id);
CREATE INDEX IF NOT EXISTS idx_referrals_code ON referrals(referral_code);
CREATE INDEX IF NOT EXISTS idx_referrals_status ON referrals(status);
CREATE INDEX IF NOT EXISTS idx_referral_payouts_referrer_id ON referral_payouts(referrer_id);
CREATE INDEX IF NOT EXISTS idx_referral_payouts_status ON referral_payouts(status);

-- Enable RLS
ALTER TABLE referral_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE referral_payouts ENABLE ROW LEVEL SECURITY;

-- RLS Policies for referral_codes

-- Users can view their own referral codes
CREATE POLICY "Users can view own referral codes"
  ON referral_codes FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Users can create their own referral codes
CREATE POLICY "Users can create own referral codes"
  ON referral_codes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own referral codes
CREATE POLICY "Users can update own referral codes"
  ON referral_codes FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for referrals

-- Users can view referrals where they are the referrer
CREATE POLICY "Users can view referrals they made"
  ON referrals FOR SELECT
  TO authenticated
  USING (auth.uid() = referrer_id);

-- Users can view referrals where they were referred
CREATE POLICY "Users can view referrals about them"
  ON referrals FOR SELECT
  TO authenticated
  USING (auth.uid() = referred_id);

-- System can create referrals (when someone signs up with a code)
CREATE POLICY "Authenticated users can create referrals"
  ON referrals FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- RLS Policies for referral_payouts

-- Users can view their own payouts
CREATE POLICY "Users can view own payouts"
  ON referral_payouts FOR SELECT
  TO authenticated
  USING (auth.uid() = referrer_id);

-- Users can request payouts for their referrals
CREATE POLICY "Users can create payout requests"
  ON referral_payouts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = referrer_id);

-- Function to generate unique referral code
CREATE OR REPLACE FUNCTION generate_referral_code(user_email text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  base_code text;
  final_code text;
  code_exists boolean;
  attempt integer := 0;
BEGIN
  -- Extract first part of email and make it uppercase
  base_code := UPPER(LEFT(SPLIT_PART(user_email, '@', 1), 8));

  -- Remove special characters and ensure alphanumeric
  base_code := REGEXP_REPLACE(base_code, '[^A-Z0-9]', '', 'g');

  -- Ensure we have at least 3 characters
  IF LENGTH(base_code) < 3 THEN
    base_code := base_code || 'REF';
  END IF;

  -- Try to find a unique code
  LOOP
    IF attempt = 0 THEN
      final_code := base_code;
    ELSE
      final_code := base_code || attempt::text;
    END IF;

    -- Check if code exists
    SELECT EXISTS(SELECT 1 FROM referral_codes WHERE code = final_code) INTO code_exists;

    EXIT WHEN NOT code_exists OR attempt > 100;

    attempt := attempt + 1;
  END LOOP;

  -- If we couldn't find a unique code after 100 attempts, use UUID
  IF code_exists THEN
    final_code := UPPER(REPLACE(gen_random_uuid()::text, '-', ''));
    final_code := LEFT(final_code, 12);
  END IF;

  RETURN final_code;
END;
$$;

-- Function to create referral code for new user
CREATE OR REPLACE FUNCTION create_referral_code_for_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_code text;
BEGIN
  -- Generate unique code based on email
  new_code := generate_referral_code(NEW.email);

  -- Create referral code
  INSERT INTO referral_codes (user_id, code)
  VALUES (NEW.id, new_code)
  ON CONFLICT (code) DO NOTHING;

  RETURN NEW;
END;
$$;

-- Trigger to auto-create referral code when user profile is created
DROP TRIGGER IF EXISTS create_referral_code_trigger ON user_profiles;
CREATE TRIGGER create_referral_code_trigger
  AFTER INSERT ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION create_referral_code_for_user();

-- Function to update referral stats
CREATE OR REPLACE FUNCTION update_referral_stats()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Update referral code stats
  UPDATE referral_codes
  SET
    total_referrals = (
      SELECT COUNT(*) FROM referrals
      WHERE referral_code = NEW.referral_code
    ),
    successful_referrals = (
      SELECT COUNT(*) FROM referrals
      WHERE referral_code = NEW.referral_code
      AND status IN ('active', 'paid')
    )
  WHERE code = NEW.referral_code;

  RETURN NEW;
END;
$$;

-- Trigger to update stats when referral status changes
DROP TRIGGER IF EXISTS update_referral_stats_trigger ON referrals;
CREATE TRIGGER update_referral_stats_trigger
  AFTER INSERT OR UPDATE ON referrals
  FOR EACH ROW
  EXECUTE FUNCTION update_referral_stats();