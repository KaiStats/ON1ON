/*
  # Synthetic Intelligence Learning Core

  This migration creates the foundation for the self-improving AI system that learns from actual outcomes and continuously optimizes predictions.

  ## 1. New Tables
  
  ### `ground_truth_outcomes`
  Stores actual outcomes vs predictions for learning
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key to auth.users)
  - `prediction_type` (text) - Type of prediction made
  - `predicted_value` (jsonb) - What was predicted
  - `actual_value` (jsonb) - What actually happened
  - `prediction_date` (timestamp) - When prediction was made
  - `outcome_date` (timestamp) - When outcome was measured
  - `accuracy_score` (decimal) - How accurate the prediction was
  - `location_data` (jsonb) - Geographic context
  - `context_data` (jsonb) - Additional context (weather, events, etc)
  - `created_at` (timestamp)

  ### `si_learning_log`
  Tracks nightly learning cycles and improvements
  - `id` (uuid, primary key)
  - `learning_cycle_date` (date, unique) - Date of learning cycle
  - `outcomes_processed` (int) - Number of outcomes analyzed
  - `accuracy_improvement` (decimal) - Measured accuracy gain
  - `revenue_impact` (decimal) - Estimated revenue impact
  - `new_patterns_discovered` (jsonb) - Patterns identified
  - `model_updates` (jsonb) - Changes made to models
  - `confidence_score` (decimal) - System confidence level
  - `created_at` (timestamp)

  ### `spot_score_multipliers`
  Dynamic, self-updating location multipliers based on learning
  - `id` (uuid, primary key)
  - `zone_name` (text) - Vegas zone/area name
  - `base_multiplier` (decimal) - Starting multiplier value
  - `current_multiplier` (decimal) - AI-adjusted multiplier
  - `time_of_day` (text) - Time segment
  - `day_of_week` (int) - Day 0-6
  - `sample_size` (int) - Number of data points
  - `confidence` (decimal) - Confidence in multiplier
  - `last_updated` (timestamp)
  - `version` (int) - Multiplier version number

  ### `ab_experiments`
  A/B testing framework for trying new algorithms
  - `id` (uuid, primary key)
  - `experiment_name` (text, unique) - Experiment identifier
  - `variant_config` (jsonb) - New algorithm config
  - `control_config` (jsonb) - Current algorithm config
  - `traffic_allocation` (decimal) - % of users in test (default 5%)
  - `start_date` (timestamp)
  - `end_date` (timestamp)
  - `status` (text) - active | completed | promoted | failed
  - `results` (jsonb) - Experiment results
  - `winner` (text) - variant | control | inconclusive
  - `created_at` (timestamp)

  ### `ab_test_results`
  Individual user outcomes from A/B tests
  - `id` (uuid, primary key)
  - `experiment_id` (uuid, foreign key to ab_experiments)
  - `user_id` (uuid, foreign key to auth.users)
  - `variant` (text) - control | variant
  - `recommendation_data` (jsonb) - What was recommended
  - `user_action` (text) - followed | ignored | modified
  - `revenue_outcome` (decimal) - Actual revenue result
  - `outcome_date` (timestamp)
  - `created_at` (timestamp)

  ## 2. Security
  - Row-level security enabled on all new tables
  - Users can view their own outcomes and test results
  - All users can view learning logs, multipliers, and experiments (read-only)
  - Restrictive policies ensure data isolation

  ## 3. Performance
  - Indexes on user_id, prediction_type, dates for fast queries
  - Zone-based indexing for location lookups
  - Experiment status indexing for active test retrieval

  ## 4. Initial Data
  - Seeded Vegas spot multipliers with 10 high-confidence zones
  - Includes time-of-day and day-of-week variations
  - Based on Las Vegas market intelligence data
*/

-- 1. Ground Truth Outcomes (The Learning Data)
CREATE TABLE IF NOT EXISTS ground_truth_outcomes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  prediction_type TEXT NOT NULL,
  predicted_value JSONB NOT NULL,
  actual_value JSONB,
  prediction_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  outcome_date TIMESTAMP WITH TIME ZONE,
  accuracy_score DECIMAL,
  location_data JSONB,
  context_data JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. SI Learning Log (Track Intelligence Gains)
CREATE TABLE IF NOT EXISTS si_learning_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  learning_cycle_date DATE NOT NULL UNIQUE,
  outcomes_processed INT DEFAULT 0,
  accuracy_improvement DECIMAL,
  revenue_impact DECIMAL,
  new_patterns_discovered JSONB,
  model_updates JSONB,
  confidence_score DECIMAL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Dynamic SpotScore Multipliers (Self-Updating)
CREATE TABLE IF NOT EXISTS spot_score_multipliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  zone_name TEXT NOT NULL,
  base_multiplier DECIMAL NOT NULL,
  current_multiplier DECIMAL NOT NULL,
  time_of_day TEXT,
  day_of_week INT,
  sample_size INT DEFAULT 0,
  confidence DECIMAL DEFAULT 0.5,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  version INT DEFAULT 1,
  UNIQUE(zone_name, time_of_day, day_of_week)
);

-- 4. A/B Test Experiments
CREATE TABLE IF NOT EXISTS ab_experiments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  experiment_name TEXT NOT NULL UNIQUE,
  variant_config JSONB NOT NULL,
  control_config JSONB NOT NULL,
  traffic_allocation DECIMAL DEFAULT 0.05,
  start_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  end_date TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'active',
  results JSONB,
  winner TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. A/B Test Results (Individual User Outcomes)
CREATE TABLE IF NOT EXISTS ab_test_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  experiment_id UUID REFERENCES ab_experiments(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  variant TEXT NOT NULL,
  recommendation_data JSONB NOT NULL,
  user_action TEXT,
  revenue_outcome DECIMAL,
  outcome_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_ground_truth_user ON ground_truth_outcomes(user_id);
CREATE INDEX IF NOT EXISTS idx_ground_truth_type ON ground_truth_outcomes(prediction_type);
CREATE INDEX IF NOT EXISTS idx_ground_truth_dates ON ground_truth_outcomes(prediction_date, outcome_date);
CREATE INDEX IF NOT EXISTS idx_spot_multipliers_zone ON spot_score_multipliers(zone_name);
CREATE INDEX IF NOT EXISTS idx_ab_experiments_status ON ab_experiments(status);
CREATE INDEX IF NOT EXISTS idx_ab_results_experiment ON ab_test_results(experiment_id);

-- Row Level Security
ALTER TABLE ground_truth_outcomes ENABLE ROW LEVEL SECURITY;
ALTER TABLE si_learning_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE spot_score_multipliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE ab_experiments ENABLE ROW LEVEL SECURITY;
ALTER TABLE ab_test_results ENABLE ROW LEVEL SECURITY;

-- Policies (users can see their own data, SI system can see all)
CREATE POLICY "Users can view own outcomes" ON ground_truth_outcomes
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own outcomes" ON ground_truth_outcomes
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "All users can view learning log" ON si_learning_log
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "All users can view multipliers" ON spot_score_multipliers
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "All users can view experiments" ON ab_experiments
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Users can view own test results" ON ab_test_results
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- Seed initial Vegas spot multipliers
INSERT INTO spot_score_multipliers (zone_name, base_multiplier, current_multiplier, time_of_day, day_of_week, confidence) VALUES
  ('strip', 2.8, 2.8, 'dinner', NULL, 0.8),
  ('strip', 2.5, 2.5, 'lunch', NULL, 0.8),
  ('downtown', 1.8, 1.8, 'dinner', NULL, 0.7),
  ('downtown', 1.5, 1.5, 'lunch', NULL, 0.7),
  ('arts_district', 2.2, 2.2, 'dinner', 5, 0.9),
  ('arts_district', 2.0, 2.0, 'dinner', 6, 0.9),
  ('fremont', 2.1, 2.1, 'late_night', NULL, 0.75),
  ('university_district', 1.6, 1.6, 'lunch', NULL, 0.8),
  ('summerlin', 1.4, 1.4, 'dinner', NULL, 0.7),
  ('henderson', 1.3, 1.3, 'lunch', NULL, 0.7)
ON CONFLICT (zone_name, time_of_day, day_of_week) DO NOTHING;