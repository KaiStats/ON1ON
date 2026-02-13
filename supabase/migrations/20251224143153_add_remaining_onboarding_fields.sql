/*
  # Add Remaining Onboarding Optimization Fields

  1. New Columns for user_profiles
    - `has_sample_data` (boolean) - Tracks if user has sample data generated
    - `sample_data_generated_at` (timestamptz) - When sample data was created
    - `onboarding_completed` (boolean) - Full onboarding flow completion
    - `tutorial_completed` (boolean) - Interactive tutorial completion
    - `first_win_completed` (boolean) - First win experience completion
    - `tutorial_skipped` (boolean) - Whether user skipped tutorial
    - `onboarding_started_at` (timestamptz) - When onboarding began

  2. Notes
    - onboarding_completed_at already exists, skipping
*/

-- Add has_sample_data
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'has_sample_data'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN has_sample_data BOOLEAN DEFAULT FALSE;
  END IF;
END $$;

-- Add sample_data_generated_at
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'sample_data_generated_at'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN sample_data_generated_at TIMESTAMPTZ;
  END IF;
END $$;

-- Add onboarding_completed
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'onboarding_completed'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN onboarding_completed BOOLEAN DEFAULT FALSE;
  END IF;
END $$;

-- Add tutorial_completed
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'tutorial_completed'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN tutorial_completed BOOLEAN DEFAULT FALSE;
  END IF;
END $$;

-- Add first_win_completed
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'first_win_completed'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN first_win_completed BOOLEAN DEFAULT FALSE;
  END IF;
END $$;

-- Add tutorial_skipped
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'tutorial_skipped'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN tutorial_skipped BOOLEAN DEFAULT FALSE;
  END IF;
END $$;

-- Add onboarding_started_at
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'onboarding_started_at'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN onboarding_started_at TIMESTAMPTZ;
  END IF;
END $$;

-- Create indexes for analytics queries
CREATE INDEX IF NOT EXISTS idx_user_profiles_onboarding_completed 
  ON user_profiles(onboarding_completed) 
  WHERE onboarding_completed = true;

CREATE INDEX IF NOT EXISTS idx_user_profiles_tutorial_completed 
  ON user_profiles(tutorial_completed) 
  WHERE tutorial_completed = true;

CREATE INDEX IF NOT EXISTS idx_user_profiles_has_sample_data 
  ON user_profiles(has_sample_data) 
  WHERE has_sample_data = true;

-- Add helpful comments
COMMENT ON COLUMN user_profiles.has_sample_data IS 'True if sample revenue data has been generated for demo purposes';
COMMENT ON COLUMN user_profiles.sample_data_generated_at IS 'Timestamp when sample data was created';
COMMENT ON COLUMN user_profiles.onboarding_completed IS 'True when user has completed the full onboarding flow';
COMMENT ON COLUMN user_profiles.tutorial_completed IS 'True when user has completed the interactive tutorial';
COMMENT ON COLUMN user_profiles.first_win_completed IS 'True when user has seen the first win experience';
COMMENT ON COLUMN user_profiles.tutorial_skipped IS 'True if user skipped the tutorial';
COMMENT ON COLUMN user_profiles.onboarding_started_at IS 'When the user began onboarding';
