/*
  # Update Beta Pricing Tiers

  1. Changes
    - Update pricing tiers with new beta pricing
    - Starter: $297 → $97 (save $200/mo)
    - Pro: $597 → $297 (save $300/mo)
    - Enterprise: $997 → $697 (save $300/mo)
    - Add Autopilot tier: $997/mo

  2. Notes
    - This is beta pricing to make the product more accessible
    - Existing Stripe price IDs remain unchanged
    - Annual pricing updated proportionally
*/

-- Update Starter tier pricing
UPDATE pricing_tiers
SET
  price_monthly = 97,
  price_yearly = 970,
  updated_at = now()
WHERE name = 'Starter';

-- Update Pro tier pricing
UPDATE pricing_tiers
SET
  price_monthly = 297,
  price_yearly = 2970,
  updated_at = now()
WHERE name = 'Pro';

-- Update Enterprise tier pricing
UPDATE pricing_tiers
SET
  price_monthly = 697,
  price_yearly = 6970,
  updated_at = now()
WHERE name = 'Enterprise';

-- Add Autopilot tier if it doesn't exist
DO $$
BEGIN
  -- First, try to add the unique constraint if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'pricing_tiers_name_key'
  ) THEN
    ALTER TABLE pricing_tiers ADD CONSTRAINT pricing_tiers_name_key UNIQUE (name);
  END IF;

  -- Insert or update Autopilot tier
  INSERT INTO pricing_tiers (name, price_monthly, price_yearly, stripe_monthly_price_id, stripe_yearly_price_id, description, is_popular, sort_order)
  VALUES
    ('Autopilot', 997, 9970, 'price_autopilot_monthly', 'price_autopilot_yearly', 'AI Does The Work', false, 4)
  ON CONFLICT (name) DO UPDATE
  SET
    price_monthly = 997,
    price_yearly = 9970,
    updated_at = now();
END $$;
