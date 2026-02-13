/*
  # UI Preferences & Achievements Extension

  ## Overview
  Extends user_preferences table with UI customization fields and adds achievement tracking.

  ## Changes

  ### `user_preferences` table extensions
  Add UI customization fields to existing preferences:
  - `theme` (text) - Theme mode: 'light', 'dark', 'auto'
  - `high_contrast` (boolean) - High contrast mode for accessibility
  - `font_size` (text) - Font size: 'small', 'medium', 'large', 'x-large'
  - `reduced_motion` (boolean) - Reduce animations for accessibility
  - `language` (text) - UI language preference
  - `dashboard_layout` (jsonb) - Customizable dashboard configuration
  - `color_blind_mode` (text) - Color palette adjustments
  - `sidebar_collapsed` (boolean) - Remember sidebar state

  ### `user_achievements` table (new)
  Track user achievements and milestones for celebration animations.
  
  ### `page_transitions` table (new)
  Track page navigation for smooth transitions and analytics.

  ## Security
  - Reuse existing RLS policies on user_preferences
  - Add RLS policies for new tables
  - Users can only access their own data

  ## Performance
  - Add indexes on new columns where needed
  - Optimize achievement queries
*/

-- Add UI preference columns to existing user_preferences table
DO $$
BEGIN
  -- Theme preference
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_preferences' AND column_name = 'theme'
  ) THEN
    ALTER TABLE user_preferences ADD COLUMN theme text NOT NULL DEFAULT 'auto' CHECK (theme IN ('light', 'dark', 'auto'));
  END IF;

  -- High contrast mode
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_preferences' AND column_name = 'high_contrast'
  ) THEN
    ALTER TABLE user_preferences ADD COLUMN high_contrast boolean NOT NULL DEFAULT false;
  END IF;

  -- Font size
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_preferences' AND column_name = 'font_size'
  ) THEN
    ALTER TABLE user_preferences ADD COLUMN font_size text NOT NULL DEFAULT 'medium' CHECK (font_size IN ('small', 'medium', 'large', 'x-large'));
  END IF;

  -- Reduced motion
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_preferences' AND column_name = 'reduced_motion'
  ) THEN
    ALTER TABLE user_preferences ADD COLUMN reduced_motion boolean NOT NULL DEFAULT false;
  END IF;

  -- Language
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_preferences' AND column_name = 'language'
  ) THEN
    ALTER TABLE user_preferences ADD COLUMN language text NOT NULL DEFAULT 'en';
  END IF;

  -- Dashboard layout
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_preferences' AND column_name = 'dashboard_layout'
  ) THEN
    ALTER TABLE user_preferences ADD COLUMN dashboard_layout jsonb NOT NULL DEFAULT '{
      "widgets": ["analytics", "recent_scans", "quick_actions"],
      "order": [0, 1, 2]
    }'::jsonb;
  END IF;

  -- Color blind mode
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_preferences' AND column_name = 'color_blind_mode'
  ) THEN
    ALTER TABLE user_preferences ADD COLUMN color_blind_mode text NOT NULL DEFAULT 'none' CHECK (color_blind_mode IN ('none', 'protanopia', 'deuteranopia', 'tritanopia'));
  END IF;

  -- Sidebar collapsed state
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_preferences' AND column_name = 'sidebar_collapsed'
  ) THEN
    ALTER TABLE user_preferences ADD COLUMN sidebar_collapsed boolean NOT NULL DEFAULT false;
  END IF;
END $$;

-- Create user_achievements table
CREATE TABLE IF NOT EXISTS user_achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  achievement_type text NOT NULL,
  achievement_name text NOT NULL,
  achievement_description text NOT NULL,
  icon text NOT NULL DEFAULT 'trophy',
  celebrated boolean NOT NULL DEFAULT false,
  earned_at timestamptz DEFAULT now() NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE(user_id, achievement_type)
);

-- Create page_transitions table
CREATE TABLE IF NOT EXISTS page_transitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  from_page text NOT NULL,
  to_page text NOT NULL,
  duration_ms integer NOT NULL CHECK (duration_ms >= 0),
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Enable Row Level Security
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE page_transitions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_achievements
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'user_achievements' AND policyname = 'Users can view own achievements'
  ) THEN
    CREATE POLICY "Users can view own achievements"
      ON user_achievements FOR SELECT
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'user_achievements' AND policyname = 'Users can insert own achievements'
  ) THEN
    CREATE POLICY "Users can insert own achievements"
      ON user_achievements FOR INSERT
      TO authenticated
      WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'user_achievements' AND policyname = 'Users can update own achievements'
  ) THEN
    CREATE POLICY "Users can update own achievements"
      ON user_achievements FOR UPDATE
      TO authenticated
      USING (auth.uid() = user_id)
      WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- RLS Policies for page_transitions
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'page_transitions' AND policyname = 'Users can view own transitions'
  ) THEN
    CREATE POLICY "Users can view own transitions"
      ON page_transitions FOR SELECT
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'page_transitions' AND policyname = 'Anyone can insert page transitions'
  ) THEN
    CREATE POLICY "Anyone can insert page transitions"
      ON page_transitions FOR INSERT
      TO anon, authenticated
      WITH CHECK (true);
  END IF;
END $$;

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_user_achievements_user_id ON user_achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_user_achievements_composite ON user_achievements(user_id, achievement_type);
CREATE INDEX IF NOT EXISTS idx_user_achievements_celebrated ON user_achievements(user_id, celebrated) WHERE celebrated = false;
CREATE INDEX IF NOT EXISTS idx_page_transitions_user_id ON page_transitions(user_id);
CREATE INDEX IF NOT EXISTS idx_page_transitions_created_at ON page_transitions(created_at DESC);