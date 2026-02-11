/*
  # Lender Portal & Communication System

  1. New Tables
    - `lenders` - Lender organization information
      - `id` (uuid, primary key)
      - `name` (text)
      - `contact_email` (text)
      - `contact_phone` (text)
      - `logo_url` (text)
      - `created_at` (timestamptz)

    - `lender_users` - Lender portal user accounts
      - `id` (uuid, primary key)
      - `lender_id` (uuid, references lenders)
      - `user_id` (uuid, references auth.users)
      - `role` (text: admin, analyst, viewer)
      - `created_at` (timestamptz)

    - `lender_operator_assignments` - Link operators to lenders
      - `id` (uuid, primary key)
      - `lender_id` (uuid, references lenders)
      - `operator_id` (uuid, references auth.users)
      - `loan_amount` (numeric)
      - `monthly_payment` (numeric)
      - `payment_due_day` (int)
      - `loan_start_date` (date)
      - `loan_term_months` (int)
      - `status` (text: active, paid_off, defaulted)
      - `created_at` (timestamptz)

    - `lender_alerts` - Alerts sent to lenders
      - `id` (uuid, primary key)
      - `lender_id` (uuid, references lenders)
      - `operator_id` (uuid, references auth.users)
      - `alert_type` (text)
      - `risk_score` (int)
      - `urgency` (text)
      - `message` (text)
      - `read_at` (timestamptz)
      - `actioned_at` (timestamptz)
      - `action_taken` (text)
      - `sent_at` (timestamptz)
      - `created_at` (timestamptz)

    - `lender_communications` - Two-way messages
      - `id` (uuid, primary key)
      - `lender_id` (uuid, references lenders)
      - `operator_id` (uuid, references auth.users)
      - `sender_type` (text: lender, operator)
      - `message` (text)
      - `read_at` (timestamptz)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Lenders can only see their assigned operators
    - Operators can only see their lender info

  3. Indexes
    - Optimize for lender dashboard queries
*/

-- Lenders table
CREATE TABLE IF NOT EXISTS lenders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  contact_email TEXT NOT NULL UNIQUE,
  contact_phone TEXT,
  logo_url TEXT,
  webhook_url TEXT,
  api_key TEXT,
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Lender Users table
CREATE TABLE IF NOT EXISTS lender_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lender_id UUID NOT NULL REFERENCES lenders(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'viewer' CHECK (role IN ('admin', 'analyst', 'viewer')),
  permissions JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(lender_id, user_id)
);

-- Lender-Operator Assignments table
CREATE TABLE IF NOT EXISTS lender_operator_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lender_id UUID NOT NULL REFERENCES lenders(id) ON DELETE CASCADE,
  operator_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  loan_amount NUMERIC(12, 2),
  monthly_payment NUMERIC(10, 2),
  payment_due_day INT,
  loan_start_date DATE,
  loan_term_months INT,
  interest_rate NUMERIC(5, 2),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'paid_off', 'defaulted', 'restructured')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(lender_id, operator_id)
);

-- Lender Alerts table
CREATE TABLE IF NOT EXISTS lender_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lender_id UUID NOT NULL REFERENCES lenders(id) ON DELETE CASCADE,
  operator_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL CHECK (alert_type IN ('risk_increase', 'missed_payment', 'default_warning', 'intervention_needed', 'success_story')),
  risk_score INT,
  urgency TEXT CHECK (urgency IN ('immediate', 'urgent', 'moderate', 'low')),
  message TEXT NOT NULL,
  details JSONB,
  read_at TIMESTAMPTZ,
  actioned_at TIMESTAMPTZ,
  action_taken TEXT,
  sent_via TEXT[] DEFAULT ARRAY['email'],
  sent_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Lender Communications table
CREATE TABLE IF NOT EXISTS lender_communications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lender_id UUID NOT NULL REFERENCES lenders(id) ON DELETE CASCADE,
  operator_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sender_type TEXT NOT NULL CHECK (sender_type IN ('lender', 'operator', 'system')),
  sender_id UUID REFERENCES auth.users(id),
  subject TEXT,
  message TEXT NOT NULL,
  attachments JSONB,
  read_at TIMESTAMPTZ,
  replied_to UUID REFERENCES lender_communications(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE lenders ENABLE ROW LEVEL SECURITY;
ALTER TABLE lender_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE lender_operator_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE lender_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE lender_communications ENABLE ROW LEVEL SECURITY;

-- Lenders policies (lender users can view their lender)
CREATE POLICY "Lender users can view their lender"
  ON lenders FOR SELECT
  TO authenticated
  USING (
    id IN (SELECT lender_id FROM lender_users WHERE user_id = auth.uid())
  );

-- Lender users policies
CREATE POLICY "Lender users can view their assignments"
  ON lender_users FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR lender_id IN (
    SELECT lender_id FROM lender_users WHERE user_id = auth.uid() AND role = 'admin'
  ));

-- Lender-operator assignments
CREATE POLICY "Lenders can view their operators"
  ON lender_operator_assignments FOR SELECT
  TO authenticated
  USING (
    lender_id IN (SELECT lender_id FROM lender_users WHERE user_id = auth.uid())
    OR operator_id = auth.uid()
  );

CREATE POLICY "Operators can view their lender assignment"
  ON lender_operator_assignments FOR SELECT
  TO authenticated
  USING (operator_id = auth.uid());

-- Lender alerts
CREATE POLICY "Lenders can view their alerts"
  ON lender_alerts FOR SELECT
  TO authenticated
  USING (
    lender_id IN (SELECT lender_id FROM lender_users WHERE user_id = auth.uid())
  );

CREATE POLICY "Lenders can update their alerts"
  ON lender_alerts FOR UPDATE
  TO authenticated
  USING (
    lender_id IN (SELECT lender_id FROM lender_users WHERE user_id = auth.uid())
  )
  WITH CHECK (
    lender_id IN (SELECT lender_id FROM lender_users WHERE user_id = auth.uid())
  );

CREATE POLICY "Operators can view alerts about them"
  ON lender_alerts FOR SELECT
  TO authenticated
  USING (operator_id = auth.uid());

-- Communications
CREATE POLICY "Lenders can view their communications"
  ON lender_communications FOR SELECT
  TO authenticated
  USING (
    lender_id IN (SELECT lender_id FROM lender_users WHERE user_id = auth.uid())
    OR operator_id = auth.uid()
  );

CREATE POLICY "Users can send communications"
  ON lender_communications FOR INSERT
  TO authenticated
  WITH CHECK (
    (sender_type = 'lender' AND lender_id IN (SELECT lender_id FROM lender_users WHERE user_id = auth.uid()))
    OR (sender_type = 'operator' AND operator_id = auth.uid())
  );

-- Service role policies
CREATE POLICY "Service role can manage all lender data"
  ON lenders FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role can manage assignments"
  ON lender_operator_assignments FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role can manage alerts"
  ON lender_alerts FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role can manage communications"
  ON lender_communications FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_lender_users_lender ON lender_users(lender_id);
CREATE INDEX IF NOT EXISTS idx_lender_users_user ON lender_users(user_id);
CREATE INDEX IF NOT EXISTS idx_lender_assignments_lender ON lender_operator_assignments(lender_id);
CREATE INDEX IF NOT EXISTS idx_lender_assignments_operator ON lender_operator_assignments(operator_id);
CREATE INDEX IF NOT EXISTS idx_lender_assignments_status ON lender_operator_assignments(status);
CREATE INDEX IF NOT EXISTS idx_lender_alerts_lender ON lender_alerts(lender_id);
CREATE INDEX IF NOT EXISTS idx_lender_alerts_operator ON lender_alerts(operator_id);
CREATE INDEX IF NOT EXISTS idx_lender_alerts_unread ON lender_alerts(read_at) WHERE read_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_lender_alerts_urgency ON lender_alerts(urgency);
CREATE INDEX IF NOT EXISTS idx_lender_comms_lender_operator ON lender_communications(lender_id, operator_id);
CREATE INDEX IF NOT EXISTS idx_lender_comms_created ON lender_communications(created_at DESC);

-- Triggers
DROP TRIGGER IF EXISTS update_lenders_updated_at ON lenders;
CREATE TRIGGER update_lenders_updated_at
  BEFORE UPDATE ON lenders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_lender_assignments_updated_at ON lender_operator_assignments;
CREATE TRIGGER update_lender_assignments_updated_at
  BEFORE UPDATE ON lender_operator_assignments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();