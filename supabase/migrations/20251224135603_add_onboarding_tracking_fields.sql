/*
  # Add Onboarding Tracking to User Profiles

  1. New Columns
    - `has_uploaded_photos` (boolean) - Tracks if user has uploaded menu photos
    - `has_connected_data` (boolean) - Tracks if user has connected sales/POS data
    - `has_set_goals` (boolean) - Tracks if user has set revenue goals
    - `onboarding_complete` (boolean) - Tracks if user has completed all onboarding steps
    - `last_login_at` (timestamp) - Tracks user's last login time
    - `onboarding_completed_at` (timestamp) - Tracks when onboarding was completed

  2. Changes
    - Add new columns to user_profiles table
    - Set default values for existing users
    - Add index for faster onboarding status queries

  3. Notes
    - New users will default to all false values
    - Existing users with revenue_scans will be marked as onboarding_complete = true
*/

-- Add onboarding tracking columns to user_profiles
DO $$
BEGIN
  -- has_uploaded_photos column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'has_uploaded_photos'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN has_uploaded_photos boolean DEFAULT false;
  END IF;

  -- has_connected_data column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'has_connected_data'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN has_connected_data boolean DEFAULT false;
  END IF;

  -- has_set_goals column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'has_set_goals'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN has_set_goals boolean DEFAULT false;
  END IF;

  -- onboarding_complete column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'onboarding_complete'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN onboarding_complete boolean DEFAULT false;
  END IF;

  -- last_login_at column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'last_login_at'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN last_login_at timestamptz;
  END IF;

  -- onboarding_completed_at column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'onboarding_completed_at'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN onboarding_completed_at timestamptz;
  END IF;
END $$;

-- Mark existing users with revenue_scans as having completed onboarding
UPDATE user_profiles up
SET
  has_uploaded_photos = true,
  has_connected_data = true,
  has_set_goals = true,
  onboarding_complete = true,
  onboarding_completed_at = COALESCE(up.created_at, now())
WHERE EXISTS (
  SELECT 1 FROM revenue_scans rs
  WHERE rs.user_id = up.id
  AND rs.scan_status = 'completed'
)
AND onboarding_complete = false;

-- Add index for faster onboarding status queries
CREATE INDEX IF NOT EXISTS idx_user_profiles_onboarding_complete
ON user_profiles(onboarding_complete)
WHERE onboarding_complete = false;

-- Add index for last_login_at for analytics
CREATE INDEX IF NOT EXISTS idx_user_profiles_last_login_at
ON user_profiles(last_login_at DESC);