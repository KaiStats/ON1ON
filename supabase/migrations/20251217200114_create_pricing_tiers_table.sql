/*
  # Create Pricing Tiers and Features System

  1. New Tables
    - `pricing_tiers`
      - `id` (uuid, primary key)
      - `name` (text) - Starter, Pro, Enterprise
      - `price_monthly` (numeric) - Monthly price
      - `price_yearly` (numeric) - Yearly price
      - `stripe_monthly_price_id` (text) - Stripe price ID for monthly
      - `stripe_yearly_price_id` (text) - Stripe price ID for yearly
      - `description` (text) - Brief tier description
      - `is_popular` (boolean) - Flag for highlighting popular tier
      - `sort_order` (integer) - Display order
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `pricing_features`
      - `id` (uuid, primary key)
      - `tier_id` (uuid, foreign key to pricing_tiers)
      - `feature_text` (text) - Feature description
      - `is_included` (boolean) - Whether feature is included
      - `sort_order` (integer) - Display order within tier
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on both tables
    - Allow public read access (for pricing page)
    - Restrict write access to authenticated admin users

  3. Initial Data
    - Populate with current tier structure
    - Add feature sets for each tier
*/

-- Create pricing_tiers table
CREATE TABLE IF NOT EXISTS pricing_tiers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  price_monthly numeric NOT NULL,
  price_yearly numeric NOT NULL,
  stripe_monthly_price_id text NOT NULL,
  stripe_yearly_price_id text NOT NULL,
  description text NOT NULL,
  is_popular boolean DEFAULT false,
  sort_order integer NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create pricing_features table
CREATE TABLE IF NOT EXISTS pricing_features (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tier_id uuid NOT NULL REFERENCES pricing_tiers(id) ON DELETE CASCADE,
  feature_text text NOT NULL,
  is_included boolean DEFAULT true,
  sort_order integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_pricing_tiers_sort_order ON pricing_tiers(sort_order);
CREATE INDEX IF NOT EXISTS idx_pricing_features_tier_id ON pricing_features(tier_id);
CREATE INDEX IF NOT EXISTS idx_pricing_features_sort_order ON pricing_features(tier_id, sort_order);

-- Enable RLS
ALTER TABLE pricing_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE pricing_features ENABLE ROW LEVEL SECURITY;

-- Public read access for pricing information
CREATE POLICY "Public can view pricing tiers"
  ON pricing_tiers FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public can view pricing features"
  ON pricing_features FOR SELECT
  TO public
  USING (true);

-- Insert initial pricing tiers
INSERT INTO pricing_tiers (name, price_monthly, price_yearly, stripe_monthly_price_id, stripe_yearly_price_id, description, is_popular, sort_order)
VALUES
  ('Starter', 297, 2970, 'price_1ScFYMCsDPaGs8pl6WCBovDb', 'price_1ScHjrCsDPaGs8plf0CSTHFX', 'Growth Launcher', false, 1),
  ('Pro', 597, 5970, 'price_1ScFa1CsDPaGs8plnkPJ03vG', 'price_1ScHhmCsDPaGs8plSZfo7zJJ', 'Revenue Accelerator', true, 2),
  ('Enterprise', 997, 9970, 'price_1ScFc3CsDPaGs8plmxA4LS6g', 'price_1ScHg8CsDPaGs8plaF6xBeBU', 'Revenue Domination', false, 3)
ON CONFLICT DO NOTHING;

-- Insert features for Starter tier
INSERT INTO pricing_features (tier_id, feature_text, is_included, sort_order)
SELECT id, 'AI-Powered Revenue Scan', true, 1 FROM pricing_tiers WHERE name = 'Starter'
UNION ALL
SELECT id, 'Health Permit Predictions', true, 2 FROM pricing_tiers WHERE name = 'Starter'
UNION ALL
SELECT id, 'Basic Market Intelligence', true, 3 FROM pricing_tiers WHERE name = 'Starter'
UNION ALL
SELECT id, 'Monthly Performance Reports', true, 4 FROM pricing_tiers WHERE name = 'Starter'
UNION ALL
SELECT id, 'Email Support', true, 5 FROM pricing_tiers WHERE name = 'Starter'
UNION ALL
SELECT id, '1 Location', true, 6 FROM pricing_tiers WHERE name = 'Starter';

-- Insert features for Pro tier
INSERT INTO pricing_features (tier_id, feature_text, is_included, sort_order)
SELECT id, 'Everything in Starter', true, 1 FROM pricing_tiers WHERE name = 'Pro'
UNION ALL
SELECT id, 'Advanced Market Intelligence', true, 2 FROM pricing_tiers WHERE name = 'Pro'
UNION ALL
SELECT id, 'Competitor Analysis', true, 3 FROM pricing_tiers WHERE name = 'Pro'
UNION ALL
SELECT id, 'Weekly Performance Reports', true, 4 FROM pricing_tiers WHERE name = 'Pro'
UNION ALL
SELECT id, 'Priority Support', true, 5 FROM pricing_tiers WHERE name = 'Pro'
UNION ALL
SELECT id, 'Up to 3 Locations', true, 6 FROM pricing_tiers WHERE name = 'Pro'
UNION ALL
SELECT id, 'Custom Recommendations', true, 7 FROM pricing_tiers WHERE name = 'Pro';

-- Insert features for Enterprise tier
INSERT INTO pricing_features (tier_id, feature_text, is_included, sort_order)
SELECT id, 'Everything in Pro', true, 1 FROM pricing_tiers WHERE name = 'Enterprise'
UNION ALL
SELECT id, 'Dedicated Account Manager', true, 2 FROM pricing_tiers WHERE name = 'Enterprise'
UNION ALL
SELECT id, 'Real-Time Alerts & Monitoring', true, 3 FROM pricing_tiers WHERE name = 'Enterprise'
UNION ALL
SELECT id, 'Daily Performance Reports', true, 4 FROM pricing_tiers WHERE name = 'Enterprise'
UNION ALL
SELECT id, '24/7 Priority Support', true, 5 FROM pricing_tiers WHERE name = 'Enterprise'
UNION ALL
SELECT id, 'Unlimited Locations', true, 6 FROM pricing_tiers WHERE name = 'Enterprise'
UNION ALL
SELECT id, 'White-Label Reports', true, 7 FROM pricing_tiers WHERE name = 'Enterprise'
UNION ALL
SELECT id, 'API Access', true, 8 FROM pricing_tiers WHERE name = 'Enterprise';