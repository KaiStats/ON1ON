/*
  # Competitive Intelligence Alert System

  1. New Tables
    - `market_price_tracking`
      - `id` (uuid, primary key)
      - `city` (text) - Las Vegas, Austin, etc.
      - `item_category` (text) - tacos, burgers, drinks, etc.
      - `item_name` (text) - Specific item
      - `average_price` (numeric) - Current market average
      - `price_range_low` (numeric) - Lowest price in market
      - `price_range_high` (numeric) - Highest price in market
      - `sample_size` (integer) - Number of competitors tracked
      - `trend` (text) - increasing|stable|decreasing
      - `week_over_week_change` (numeric) - % change
      - `tracked_at` (timestamptz) - When data was collected
      - `created_at` (timestamptz)

    - `competitor_movements`
      - `id` (uuid, primary key)
      - `city` (text)
      - `competitor_name` (text)
      - `action_type` (text) - price_increase|price_decrease|new_item|promotion|event
      - `item_name` (text)
      - `old_value` (numeric)
      - `new_value` (numeric)
      - `change_amount` (numeric)
      - `change_percentage` (numeric)
      - `detected_at` (timestamptz)
      - `created_at` (timestamptz)

    - `competitive_alerts`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `alert_type` (text) - price_movement|competitor_action|market_trend|opportunity
      - `priority` (integer) - 1-5 (5 = urgent)
      - `title` (text) - "3 trucks near you raised taco prices"
      - `message` (text) - Full alert message
      - `action_text` (text) - "Raise yours too"
      - `action_context` (text) - "no customer pushback expected"
      - `impact_monthly` (integer) - Expected revenue impact
      - `impact_annual` (integer) - Annual impact
      - `status` (text) - new|viewed|acted_on|dismissed|expired
      - `expires_at` (timestamptz) - When alert is no longer relevant
      - `data` (jsonb) - Additional context
      - `viewed_at` (timestamptz)
      - `acted_on_at` (timestamptz)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - market_price_tracking: Public read
    - competitor_movements: Public read
    - competitive_alerts: Users see only their own

  3. Indexes
    - Performance indexes on user_id, status, priority
    - Compound indexes for filtering
*/

-- Create market_price_tracking table
CREATE TABLE IF NOT EXISTS market_price_tracking (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city text NOT NULL,
  item_category text NOT NULL,
  item_name text NOT NULL,
  average_price numeric(10, 2) NOT NULL,
  price_range_low numeric(10, 2) NOT NULL,
  price_range_high numeric(10, 2) NOT NULL,
  sample_size integer NOT NULL DEFAULT 0,
  trend text NOT NULL DEFAULT 'stable' CHECK (trend IN ('increasing', 'stable', 'decreasing')),
  week_over_week_change numeric(5, 2) DEFAULT 0,
  tracked_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create competitor_movements table
CREATE TABLE IF NOT EXISTS competitor_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city text NOT NULL,
  competitor_name text NOT NULL,
  action_type text NOT NULL CHECK (action_type IN ('price_increase', 'price_decrease', 'new_item', 'promotion', 'event', 'menu_change')),
  item_name text NOT NULL,
  old_value numeric(10, 2),
  new_value numeric(10, 2),
  change_amount numeric(10, 2),
  change_percentage numeric(5, 2),
  detected_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create competitive_alerts table
CREATE TABLE IF NOT EXISTS competitive_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  alert_type text NOT NULL CHECK (alert_type IN ('price_movement', 'competitor_action', 'market_trend', 'opportunity', 'threat')),
  priority integer NOT NULL DEFAULT 3 CHECK (priority BETWEEN 1 AND 5),
  title text NOT NULL,
  message text NOT NULL,
  action_text text,
  action_context text,
  impact_monthly integer NOT NULL DEFAULT 0,
  impact_annual integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'viewed', 'acted_on', 'dismissed', 'expired')),
  expires_at timestamptz,
  data jsonb DEFAULT '{}'::jsonb,
  viewed_at timestamptz,
  acted_on_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE market_price_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE competitor_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE competitive_alerts ENABLE ROW LEVEL SECURITY;

-- Policies for market_price_tracking (public read)
CREATE POLICY "Anyone can view market prices"
  ON market_price_tracking
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Service role can manage market prices"
  ON market_price_tracking
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Policies for competitor_movements (public read)
CREATE POLICY "Anyone can view competitor movements"
  ON competitor_movements
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Service role can manage competitor movements"
  ON competitor_movements
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Policies for competitive_alerts
CREATE POLICY "Users can view own alerts"
  ON competitive_alerts
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own alerts"
  ON competitive_alerts
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role can manage alerts"
  ON competitive_alerts
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_market_price_city_item
  ON market_price_tracking(city, item_category, item_name);

CREATE INDEX IF NOT EXISTS idx_market_price_tracked_at
  ON market_price_tracking(tracked_at DESC);

CREATE INDEX IF NOT EXISTS idx_competitor_movements_city
  ON competitor_movements(city, detected_at DESC);

CREATE INDEX IF NOT EXISTS idx_competitor_movements_action
  ON competitor_movements(action_type, detected_at DESC);

CREATE INDEX IF NOT EXISTS idx_competitive_alerts_user_id
  ON competitive_alerts(user_id);

CREATE INDEX IF NOT EXISTS idx_competitive_alerts_status
  ON competitive_alerts(status, priority DESC);

CREATE INDEX IF NOT EXISTS idx_competitive_alerts_user_status
  ON competitive_alerts(user_id, status, priority DESC);

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_competitive_alerts_updated_at
  BEFORE UPDATE ON competitive_alerts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Seed sample market data for Las Vegas
INSERT INTO market_price_tracking (city, item_category, item_name, average_price, price_range_low, price_range_high, sample_size, trend, week_over_week_change) VALUES
('Las Vegas', 'tacos', 'Street Taco', 5.25, 4.00, 6.50, 18, 'increasing', 8.5),
('Las Vegas', 'tacos', 'Premium Taco', 6.75, 5.50, 8.00, 15, 'increasing', 12.3),
('Las Vegas', 'drinks', 'Soda', 3.50, 2.50, 4.50, 22, 'stable', 0),
('Las Vegas', 'drinks', 'Horchata', 4.25, 3.50, 5.00, 12, 'increasing', 6.2),
('Las Vegas', 'burgers', 'Classic Burger', 9.50, 8.00, 12.00, 14, 'increasing', 5.5),
('Las Vegas', 'sides', 'Chips & Salsa', 4.00, 3.00, 5.50, 16, 'stable', 0)
ON CONFLICT DO NOTHING;

-- Seed sample competitor movements
INSERT INTO competitor_movements (city, competitor_name, action_type, item_name, old_value, new_value, change_amount, change_percentage, detected_at) VALUES
('Las Vegas', 'Tacos El Gordo', 'price_increase', 'Street Taco', 4.50, 5.50, 1.00, 22.2, now() - interval '2 days'),
('Las Vegas', 'Distrito Mexican Kitchen', 'price_increase', 'Street Taco', 5.00, 5.75, 0.75, 15.0, now() - interval '3 days'),
('Las Vegas', 'Hussongs Cantina', 'price_increase', 'Street Taco', 4.75, 5.50, 0.75, 15.8, now() - interval '4 days'),
('Las Vegas', 'Tacos El Gordo', 'new_item', 'Horchata Latte', 0, 5.50, 5.50, 0, now() - interval '5 days'),
('Las Vegas', 'Los Tacos', 'price_increase', 'Premium Taco', 6.00, 7.00, 1.00, 16.7, now() - interval '1 day')
ON CONFLICT DO NOTHING;

-- Function to generate competitive alerts for a user
CREATE OR REPLACE FUNCTION generate_competitive_alerts(p_user_id uuid, p_city text)
RETURNS void AS $$
DECLARE
  v_recent_price_increases integer;
  v_avg_new_price numeric;
BEGIN
  -- Count recent taco price increases
  SELECT COUNT(*), AVG(new_value)
  INTO v_recent_price_increases, v_avg_new_price
  FROM competitor_movements
  WHERE city = p_city
    AND action_type = 'price_increase'
    AND item_name LIKE '%Taco%'
    AND detected_at > now() - interval '7 days';

  -- Generate alert if 3+ competitors raised prices
  IF v_recent_price_increases >= 3 THEN
    INSERT INTO competitive_alerts (
      user_id,
      alert_type,
      priority,
      title,
      message,
      action_text,
      action_context,
      impact_monthly,
      impact_annual,
      status,
      expires_at,
      data
    ) VALUES (
      p_user_id,
      'price_movement',
      5,
      v_recent_price_increases || ' trucks near you raised taco prices to $' || ROUND(v_avg_new_price, 2) || ' this week',
      'Market analysis shows ' || v_recent_price_increases || ' competitors in ' || p_city || ' raised their taco prices to an average of $' || ROUND(v_avg_new_price, 2) || ' in the past week. This indicates strong market acceptance and willingness to pay higher prices.',
      'Raise yours too',
      'no customer pushback expected',
      770,
      9240,
      'new',
      now() + interval '7 days',
      jsonb_build_object(
        'competitors', v_recent_price_increases,
        'average_price', v_avg_new_price,
        'current_market_trend', 'increasing',
        'confidence_score', 92
      )
    )
    ON CONFLICT DO NOTHING;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get active alerts for user
CREATE OR REPLACE FUNCTION get_user_competitive_alerts(p_user_id uuid)
RETURNS TABLE(
  alert_id uuid,
  alert_type text,
  priority integer,
  title text,
  message text,
  action_text text,
  action_context text,
  impact_monthly integer,
  impact_annual integer,
  status text,
  data jsonb,
  created_at timestamptz
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    ca.id,
    ca.alert_type,
    ca.priority,
    ca.title,
    ca.message,
    ca.action_text,
    ca.action_context,
    ca.impact_monthly,
    ca.impact_annual,
    ca.status,
    ca.data,
    ca.created_at
  FROM competitive_alerts ca
  WHERE ca.user_id = p_user_id
    AND ca.status IN ('new', 'viewed')
    AND (ca.expires_at IS NULL OR ca.expires_at > now())
  ORDER BY ca.priority DESC, ca.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to mark alert as acted on
CREATE OR REPLACE FUNCTION act_on_competitive_alert(p_user_id uuid, p_alert_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE competitive_alerts
  SET 
    status = 'acted_on',
    acted_on_at = now(),
    updated_at = now()
  WHERE id = p_alert_id
    AND user_id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to dismiss alert
CREATE OR REPLACE FUNCTION dismiss_competitive_alert(p_user_id uuid, p_alert_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE competitive_alerts
  SET 
    status = 'dismissed',
    updated_at = now()
  WHERE id = p_alert_id
    AND user_id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;