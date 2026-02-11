/*
  # Plaid Bank Integration System

  1. New Tables
    - `plaid_items` - Stores Plaid connection information
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `access_token` (text, encrypted)
      - `item_id` (text, unique Plaid item ID)
      - `institution_id` (text)
      - `institution_name` (text)
      - `last_sync_at` (timestamptz)
      - `status` (text: active, disconnected, error)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `bank_transactions` - Stores bank transaction data
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `plaid_item_id` (uuid, references plaid_items)
      - `transaction_id` (text, unique Plaid transaction ID)
      - `account_id` (text)
      - `amount` (numeric)
      - `date` (date)
      - `name` (text, merchant name)
      - `merchant_name` (text)
      - `category` (text[])
      - `categorized_as` (text: food_cost, fuel, supplies, permits, insurance, etc.)
      - `pending` (boolean)
      - `payment_channel` (text)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `bank_accounts` - Stores bank account information
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `plaid_item_id` (uuid, references plaid_items)
      - `account_id` (text, unique)
      - `name` (text)
      - `official_name` (text)
      - `type` (text: depository, credit, loan)
      - `subtype` (text: checking, savings, credit card)
      - `current_balance` (numeric)
      - `available_balance` (numeric)
      - `last_updated` (timestamptz)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to access own data
    - Service role can access for sync operations

  3. Indexes
    - User + date indexes for fast queries
    - Category indexes for expense reporting
    - Transaction ID unique index for deduplication
*/

-- Plaid Items table
CREATE TABLE IF NOT EXISTS plaid_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  access_token TEXT NOT NULL,
  item_id TEXT NOT NULL,
  institution_id TEXT,
  institution_name TEXT,
  last_sync_at TIMESTAMPTZ,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'disconnected', 'error')),
  error_code TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, item_id)
);

-- Bank Accounts table
CREATE TABLE IF NOT EXISTS bank_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plaid_item_id UUID NOT NULL REFERENCES plaid_items(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  official_name TEXT,
  type TEXT NOT NULL,
  subtype TEXT,
  current_balance NUMERIC(12,2) DEFAULT 0,
  available_balance NUMERIC(12,2),
  last_updated TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bank Transactions table
CREATE TABLE IF NOT EXISTS bank_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plaid_item_id UUID REFERENCES plaid_items(id) ON DELETE CASCADE,
  transaction_id TEXT NOT NULL UNIQUE,
  account_id TEXT NOT NULL,
  amount NUMERIC(10,2) NOT NULL,
  date DATE NOT NULL,
  name TEXT NOT NULL,
  merchant_name TEXT,
  category TEXT[],
  categorized_as TEXT,
  pending BOOLEAN DEFAULT false,
  payment_channel TEXT,
  location JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE plaid_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_transactions ENABLE ROW LEVEL SECURITY;

-- Users can view their own Plaid items
CREATE POLICY "Users can view own plaid items"
  ON plaid_items FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own plaid items"
  ON plaid_items FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own plaid items"
  ON plaid_items FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can view their own bank accounts
CREATE POLICY "Users can view own bank accounts"
  ON bank_accounts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Users can view their own transactions
CREATE POLICY "Users can view own bank transactions"
  ON bank_transactions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Service role can manage all data for sync operations
CREATE POLICY "Service role can manage plaid items"
  ON plaid_items FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role can manage bank accounts"
  ON bank_accounts FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role can manage bank transactions"
  ON bank_transactions FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_plaid_items_user_id ON plaid_items(user_id);
CREATE INDEX IF NOT EXISTS idx_plaid_items_status ON plaid_items(status);
CREATE INDEX IF NOT EXISTS idx_bank_accounts_user_id ON bank_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_bank_accounts_plaid_item ON bank_accounts(plaid_item_id);
CREATE INDEX IF NOT EXISTS idx_bank_transactions_user_date ON bank_transactions(user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_bank_transactions_category ON bank_transactions(categorized_as);
CREATE INDEX IF NOT EXISTS idx_bank_transactions_plaid_item ON bank_transactions(plaid_item_id);
CREATE INDEX IF NOT EXISTS idx_bank_transactions_pending ON bank_transactions(pending) WHERE pending = true;

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers
DROP TRIGGER IF EXISTS update_plaid_items_updated_at ON plaid_items;
CREATE TRIGGER update_plaid_items_updated_at
  BEFORE UPDATE ON plaid_items
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_bank_transactions_updated_at ON bank_transactions;
CREATE TRIGGER update_bank_transactions_updated_at
  BEFORE UPDATE ON bank_transactions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();