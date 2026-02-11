/*
  # Financial Reporting & P&L System

  1. New Tables
    - `pl_statements` - Generated P&L statements
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `period_start` (date)
      - `period_end` (date)
      - `total_revenue` (numeric)
      - `cogs_total` (numeric)
      - `gross_profit` (numeric)
      - `gross_margin` (numeric)
      - `opex_total` (numeric)
      - `ebitda` (numeric)
      - `debt_service` (numeric)
      - `net_income` (numeric)
      - `net_margin` (numeric)
      - `breakdown` (jsonb)
      - `created_at` (timestamptz)

    - `expense_categories` - Category definitions
      - `id` (uuid, primary key)
      - `name` (text)
      - `type` (text: cogs, opex, debt)
      - `keywords` (text[])
      - `created_at` (timestamptz)

    - `cash_flow_forecasts` - Projected cash flows
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `forecast_date` (date)
      - `projected_revenue` (numeric)
      - `projected_expenses` (numeric)
      - `scheduled_payments` (numeric)
      - `net_cash_flow` (numeric)
      - `cumulative_cash` (numeric)
      - `confidence` (text)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Users can only access their own reports

  3. Indexes
    - Optimize for report generation queries
*/

-- Expense Categories table (predefined categories)
CREATE TABLE IF NOT EXISTS expense_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  category_type TEXT NOT NULL CHECK (category_type IN ('cogs', 'opex', 'debt', 'other')),
  subcategory TEXT,
  keywords TEXT[] DEFAULT ARRAY[]::TEXT[],
  plaid_categories TEXT[] DEFAULT ARRAY[]::TEXT[],
  is_default BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- P&L Statements table
CREATE TABLE IF NOT EXISTS pl_statements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  
  -- Revenue
  total_revenue NUMERIC(12, 2) DEFAULT 0,
  revenue_by_source JSONB DEFAULT '{}',
  
  -- Cost of Goods Sold
  cogs_total NUMERIC(12, 2) DEFAULT 0,
  cogs_food NUMERIC(12, 2) DEFAULT 0,
  cogs_beverages NUMERIC(12, 2) DEFAULT 0,
  cogs_supplies NUMERIC(12, 2) DEFAULT 0,
  
  -- Gross Profit
  gross_profit NUMERIC(12, 2) DEFAULT 0,
  gross_margin NUMERIC(5, 2) DEFAULT 0,
  
  -- Operating Expenses
  opex_total NUMERIC(12, 2) DEFAULT 0,
  opex_fuel NUMERIC(12, 2) DEFAULT 0,
  opex_permits NUMERIC(12, 2) DEFAULT 0,
  opex_insurance NUMERIC(12, 2) DEFAULT 0,
  opex_maintenance NUMERIC(12, 2) DEFAULT 0,
  opex_marketing NUMERIC(12, 2) DEFAULT 0,
  opex_utilities NUMERIC(12, 2) DEFAULT 0,
  opex_other NUMERIC(12, 2) DEFAULT 0,
  
  -- EBITDA
  ebitda NUMERIC(12, 2) DEFAULT 0,
  ebitda_margin NUMERIC(5, 2) DEFAULT 0,
  
  -- Debt Service
  debt_service NUMERIC(12, 2) DEFAULT 0,
  
  -- Net Income
  net_income NUMERIC(12, 2) DEFAULT 0,
  net_margin NUMERIC(5, 2) DEFAULT 0,
  
  -- Detailed breakdown
  breakdown JSONB DEFAULT '{}',
  notes TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Cash Flow Forecasts table
CREATE TABLE IF NOT EXISTS cash_flow_forecasts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  forecast_date DATE NOT NULL,
  
  -- Projections
  projected_revenue NUMERIC(10, 2) DEFAULT 0,
  projected_expenses NUMERIC(10, 2) DEFAULT 0,
  scheduled_payments NUMERIC(10, 2) DEFAULT 0,
  
  -- Net flow
  net_cash_flow NUMERIC(10, 2) DEFAULT 0,
  cumulative_cash NUMERIC(12, 2) DEFAULT 0,
  
  -- Metadata
  confidence TEXT CHECK (confidence IN ('high', 'medium', 'low')),
  day_of_week INT,
  has_events BOOLEAN DEFAULT false,
  weather_factor NUMERIC(3, 2) DEFAULT 1.0,
  
  -- Details
  payments_due JSONB DEFAULT '[]',
  notes TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, forecast_date)
);

-- Insert default expense categories
INSERT INTO expense_categories (name, category_type, subcategory, keywords, plaid_categories) VALUES
  ('Food Costs', 'cogs', 'food', ARRAY['restaurant depot', 'sysco', 'costco', 'food', 'grocery', 'meat', 'produce'], ARRAY['Food and Drink', 'Groceries']),
  ('Beverages', 'cogs', 'beverages', ARRAY['beverage', 'drink', 'soda', 'water', 'juice'], ARRAY['Food and Drink']),
  ('Supplies', 'cogs', 'supplies', ARRAY['supplies', 'packaging', 'container', 'napkin', 'utensil'], ARRAY['Shops']),
  ('Fuel', 'opex', 'fuel', ARRAY['shell', 'chevron', 'gas', 'fuel', 'petro', 'exxon', 'bp'], ARRAY['Gas Stations']),
  ('Permits & Licenses', 'opex', 'permits', ARRAY['city of', 'permit', 'license', 'health dept', 'dmv'], ARRAY['Government and Non-Profit']),
  ('Insurance', 'opex', 'insurance', ARRAY['insurance', 'policy', 'premium'], ARRAY['Insurance']),
  ('Maintenance', 'opex', 'maintenance', ARRAY['maintenance', 'repair', 'mechanic', 'parts', 'service'], ARRAY['Automotive', 'Service']),
  ('Marketing', 'opex', 'marketing', ARRAY['marketing', 'advertising', 'facebook', 'instagram', 'social'], ARRAY['Advertising']),
  ('Utilities', 'opex', 'utilities', ARRAY['phone', 'internet', 'cellular', 'verizon', 'att', 't-mobile'], ARRAY['Telecommunications']),
  ('Loan Payment', 'debt', 'loan', ARRAY['loan', 'payment', 'financing', 'installment'], ARRAY['Loan Payments'])
ON CONFLICT (name) DO NOTHING;

-- RLS Policies
ALTER TABLE expense_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE pl_statements ENABLE ROW LEVEL SECURITY;
ALTER TABLE cash_flow_forecasts ENABLE ROW LEVEL SECURITY;

-- Expense categories are public (read-only for users)
CREATE POLICY "Anyone can view expense categories"
  ON expense_categories FOR SELECT
  TO authenticated
  USING (true);

-- P&L statements
CREATE POLICY "Users can view own P&L statements"
  ON pl_statements FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own P&L statements"
  ON pl_statements FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Cash flow forecasts
CREATE POLICY "Users can view own cash flow forecasts"
  ON cash_flow_forecasts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own cash flow forecasts"
  ON cash_flow_forecasts FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Service role policies
CREATE POLICY "Service role can manage expense categories"
  ON expense_categories FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role can manage P&L statements"
  ON pl_statements FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role can manage cash flow forecasts"
  ON cash_flow_forecasts FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_pl_statements_user ON pl_statements(user_id);
CREATE INDEX IF NOT EXISTS idx_pl_statements_period ON pl_statements(period_start, period_end);
CREATE INDEX IF NOT EXISTS idx_cash_flow_forecasts_user_date ON cash_flow_forecasts(user_id, forecast_date);
CREATE INDEX IF NOT EXISTS idx_expense_categories_type ON expense_categories(category_type);

-- Trigger for P&L updated_at
DROP TRIGGER IF EXISTS update_pl_statements_updated_at ON pl_statements;
CREATE TRIGGER update_pl_statements_updated_at
  BEFORE UPDATE ON pl_statements
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to categorize bank transaction
CREATE OR REPLACE FUNCTION categorize_bank_transaction(
  p_transaction_name TEXT,
  p_plaid_categories TEXT[]
)
RETURNS TEXT AS $$
DECLARE
  v_category TEXT;
  v_keyword TEXT;
BEGIN
  -- Try to match by keywords
  FOR v_category, v_keyword IN
    SELECT name, unnest(keywords)
    FROM expense_categories
  LOOP
    IF LOWER(p_transaction_name) LIKE '%' || LOWER(v_keyword) || '%' THEN
      RETURN v_category;
    END IF;
  END LOOP;
  
  -- Try to match by Plaid categories
  IF p_plaid_categories IS NOT NULL THEN
    FOR v_category IN
      SELECT name
      FROM expense_categories
      WHERE plaid_categories && p_plaid_categories
      LIMIT 1
    LOOP
      RETURN v_category;
    END LOOP;
  END IF;
  
  -- Default category
  RETURN 'Other';
END;
$$ LANGUAGE plpgsql IMMUTABLE;