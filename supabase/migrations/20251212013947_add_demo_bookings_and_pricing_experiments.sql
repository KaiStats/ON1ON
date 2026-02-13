/*
  # Add Demo Bookings and Pricing Experiments Tables

  ## Overview
  Adding two tables to support demo booking tracking and pricing experimentation.

  ## New Tables
  
  ### `demo_bookings`
  Tracks demo appointments scheduled through Calendly integration
  - `id` (uuid, primary key) - Unique booking ID
  - `email` (text) - Attendee email
  - `full_name` (text) - Attendee name
  - `truck_name` (text) - Food truck name
  - `phone` (text) - Contact phone
  - `demo_date` (timestamptz) - Scheduled demo time
  - `calendly_event_id` (text) - Calendly event reference
  - `status` (text) - Booking status (scheduled, completed, no_show, converted)
  - `notes` (text) - Demo notes
  - `converted_to_customer` (boolean) - Whether they became a customer
  - `user_id` (uuid) - If they signed up, links to user
  - `created_at` (timestamptz)

  ### `pricing_experiments`
  Tracks menu item pricing A/B tests
  - `id` (uuid, primary key)
  - `user_id` (uuid) - User running the experiment
  - `item_name` (text) - Menu item being tested
  - `old_price` (numeric) - Original price
  - `new_price` (numeric) - Test price
  - `start_date` (date) - Experiment start
  - `end_date` (date) - Experiment end
  - `revenue_impact` (numeric) - Measured impact
  - `units_sold_old` (integer) - Sales at old price
  - `units_sold_new` (integer) - Sales at new price
  - `status` (text) - active, completed, cancelled
  - `notes` (text) - Experiment notes
  - `created_at` (timestamptz)

  ## Security
  - Enable RLS on both tables
  - demo_bookings: No RLS (public signup tracking)
  - pricing_experiments: Users can only access their own experiments

  ## Important Notes
  - demo_bookings doesn't require authentication (pre-signup)
  - pricing_experiments tied to user_id for privacy
*/

-- Create demo_bookings table
CREATE TABLE IF NOT EXISTS demo_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  full_name text NOT NULL,
  truck_name text,
  phone text,
  demo_date timestamptz,
  calendly_event_id text UNIQUE,
  status text CHECK (status IN ('scheduled', 'completed', 'no_show', 'converted', 'cancelled')) DEFAULT 'scheduled',
  notes text,
  converted_to_customer boolean DEFAULT false,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create pricing_experiments table
CREATE TABLE IF NOT EXISTS pricing_experiments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  item_name text NOT NULL,
  old_price numeric(10,2),
  new_price numeric(10,2),
  start_date date,
  end_date date,
  revenue_impact numeric(10,2),
  units_sold_old integer DEFAULT 0,
  units_sold_new integer DEFAULT 0,
  status text CHECK (status IN ('active', 'completed', 'cancelled')) DEFAULT 'active',
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE demo_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE pricing_experiments ENABLE ROW LEVEL SECURITY;

-- Demo bookings policies (allow service role full access for webhook processing)
CREATE POLICY "Service role can manage demo bookings"
  ON demo_bookings FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can view their own demo booking"
  ON demo_bookings FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR email = (SELECT email FROM auth.users WHERE id = auth.uid()));

-- Pricing experiments policies
CREATE POLICY "Users can view own pricing experiments"
  ON pricing_experiments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own pricing experiments"
  ON pricing_experiments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own pricing experiments"
  ON pricing_experiments FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own pricing experiments"
  ON pricing_experiments FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_demo_bookings_email ON demo_bookings(email);
CREATE INDEX IF NOT EXISTS idx_demo_bookings_demo_date ON demo_bookings(demo_date DESC);
CREATE INDEX IF NOT EXISTS idx_demo_bookings_status ON demo_bookings(status);
CREATE INDEX IF NOT EXISTS idx_demo_bookings_calendly_event_id ON demo_bookings(calendly_event_id);
CREATE INDEX IF NOT EXISTS idx_pricing_experiments_user_id ON pricing_experiments(user_id);
CREATE INDEX IF NOT EXISTS idx_pricing_experiments_status ON pricing_experiments(status);
CREATE INDEX IF NOT EXISTS idx_pricing_experiments_dates ON pricing_experiments(start_date, end_date);

-- Triggers for updated_at
CREATE TRIGGER update_demo_bookings_updated_at
  BEFORE UPDATE ON demo_bookings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_pricing_experiments_updated_at
  BEFORE UPDATE ON pricing_experiments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
