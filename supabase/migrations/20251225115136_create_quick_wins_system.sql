/*
  # Quick Wins System

  1. New Tables
    - `quick_wins`
      - `id` (uuid, primary key)
      - `title` (text) - e.g., "Raise taco price $0.50"
      - `description` (text) - Full explanation
      - `category` (text) - pricing|upsell|event|marketing
      - `time_to_implement` (text) - "< 1 hour", "5 minutes", etc.
      - `expected_monthly_revenue` (integer) - Expected $ per month
      - `difficulty` (text) - easy|medium|hard
      - `action_items` (jsonb) - Array of specific steps
      - `is_active` (boolean) - Show in quick wins section
      - `display_order` (integer) - Sort order
      - `created_at` (timestamptz)

    - `user_quick_wins`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `quick_win_id` (uuid, foreign key)
      - `status` (pending|in_progress|completed|abandoned)
      - `started_at` (timestamptz)
      - `completed_at` (timestamptz)
      - `actual_monthly_revenue` (integer) - Real impact
      - `notes` (text) - User notes
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - quick_wins: Public read, admin write
    - user_quick_wins: Users can only access their own

  3. Indexes
    - Performance indexes on user_id, quick_win_id, status
*/

-- Create quick_wins table
CREATE TABLE IF NOT EXISTS quick_wins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL CHECK (category IN ('pricing', 'upsell', 'event', 'marketing', 'operations')),
  time_to_implement text NOT NULL DEFAULT '< 1 hour',
  expected_monthly_revenue integer NOT NULL DEFAULT 0,
  difficulty text NOT NULL DEFAULT 'easy' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  action_items jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  icon text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create user_quick_wins table
CREATE TABLE IF NOT EXISTS user_quick_wins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  quick_win_id uuid NOT NULL REFERENCES quick_wins(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'abandoned')),
  started_at timestamptz,
  completed_at timestamptz,
  actual_monthly_revenue integer,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, quick_win_id)
);

-- Enable RLS
ALTER TABLE quick_wins ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_quick_wins ENABLE ROW LEVEL SECURITY;

-- Policies for quick_wins (public read)
CREATE POLICY "Anyone can view active quick wins"
  ON quick_wins
  FOR SELECT
  USING (is_active = true);

CREATE POLICY "Service role can manage quick wins"
  ON quick_wins
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Policies for user_quick_wins
CREATE POLICY "Users can view own quick wins"
  ON user_quick_wins
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own quick wins"
  ON user_quick_wins
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own quick wins"
  ON user_quick_wins
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own quick wins"
  ON user_quick_wins
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_quick_wins_active
  ON quick_wins(is_active, display_order);

CREATE INDEX IF NOT EXISTS idx_user_quick_wins_user_id
  ON user_quick_wins(user_id);

CREATE INDEX IF NOT EXISTS idx_user_quick_wins_status
  ON user_quick_wins(status);

CREATE INDEX IF NOT EXISTS idx_user_quick_wins_user_status
  ON user_quick_wins(user_id, status);

-- Trigger to update updated_at
CREATE TRIGGER update_user_quick_wins_updated_at
  BEFORE UPDATE ON user_quick_wins
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Seed initial quick wins
INSERT INTO quick_wins (title, description, category, time_to_implement, expected_monthly_revenue, difficulty, action_items, display_order, icon) VALUES
(
  'Raise taco price $0.50',
  'Increase your taco price from $4.00 to $4.50. Market analysis shows competitors charge $4.50-$5.00. With 220 tacos sold per month, this simple menu update generates $110/month with zero customer pushback.',
  'pricing',
  '5 minutes',
  330,
  'easy',
  '[
    "Print new menu board with $4.50 price",
    "Update POS system pricing",
    "Brief staff on new pricing",
    "Monitor sales for 1 week to confirm no drop"
  ]'::jsonb,
  1,
  'dollar-sign'
),
(
  'Add "Would you like a drink?" to script',
  'Train staff to ask every customer "Would you like a drink with that?" This simple upsell converts 35% of customers at $3.50 average drink price. With 220 customers/month, this adds $270/month in pure profit.',
  'upsell',
  '30 minutes',
  770,
  'easy',
  '[
    "Print reminder cards for register",
    "Role-play script with staff (15 min training)",
    "Track drink attachment rate daily",
    "Reward staff for high attachment rates"
  ]'::jsonb,
  2,
  'message-square'
),
(
  'Apply to First Friday (FREE event)',
  'First Friday on Fremont Street is FREE to participate and draws 10,000+ people monthly. Average vendors make $600-$1,200 per event. Application takes 15 minutes online.',
  'event',
  '45 minutes',
  600,
  'easy',
  '[
    "Visit FirstFridayLasVegas.org",
    "Complete vendor application (15 min)",
    "Upload required documents (health permit, business license)",
    "Mark calendar for first Friday of next month",
    "Prep extra inventory for event day"
  ]'::jsonb,
  3,
  'calendar'
)
ON CONFLICT (id) DO NOTHING;

-- Function to get user's quick wins with status
CREATE OR REPLACE FUNCTION get_user_quick_wins(p_user_id uuid)
RETURNS TABLE(
  quick_win_id uuid,
  title text,
  description text,
  category text,
  time_to_implement text,
  expected_monthly_revenue integer,
  difficulty text,
  action_items jsonb,
  icon text,
  status text,
  started_at timestamptz,
  completed_at timestamptz,
  actual_monthly_revenue integer,
  notes text
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    qw.id,
    qw.title,
    qw.description,
    qw.category,
    qw.time_to_implement,
    qw.expected_monthly_revenue,
    qw.difficulty,
    qw.action_items,
    qw.icon,
    COALESCE(uqw.status, 'pending') as status,
    uqw.started_at,
    uqw.completed_at,
    uqw.actual_monthly_revenue,
    uqw.notes
  FROM quick_wins qw
  LEFT JOIN user_quick_wins uqw ON uqw.quick_win_id = qw.id AND uqw.user_id = p_user_id
  WHERE qw.is_active = true
  ORDER BY qw.display_order;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to calculate total quick wins impact
CREATE OR REPLACE FUNCTION calculate_quick_wins_impact(p_user_id uuid)
RETURNS TABLE(
  total_potential integer,
  total_completed integer,
  total_in_progress integer,
  completion_rate numeric
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COALESCE(SUM(qw.expected_monthly_revenue), 0)::integer as total_potential,
    COALESCE(SUM(CASE WHEN uqw.status = 'completed' THEN qw.expected_monthly_revenue ELSE 0 END), 0)::integer as total_completed,
    COALESCE(SUM(CASE WHEN uqw.status = 'in_progress' THEN qw.expected_monthly_revenue ELSE 0 END), 0)::integer as total_in_progress,
    ROUND(
      100.0 * COUNT(*) FILTER (WHERE uqw.status = 'completed') /
      NULLIF(COUNT(*), 0),
      1
    ) as completion_rate
  FROM quick_wins qw
  LEFT JOIN user_quick_wins uqw ON uqw.quick_win_id = qw.id AND uqw.user_id = p_user_id
  WHERE qw.is_active = true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;