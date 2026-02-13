/*
  # Update Pricing to Beta Launch Tiers

  1. Changes
    - Update tier names: Weekend Warrior → Starter, Busy Operator → Pro, Power Player → Enterprise, Autopilot Empire → Autopilot
    - Update pricing: $97→$47, $297→$147, $697→$397, $997→$697
    - Update descriptions to match new positioning
    - Update is_popular flag to Pro tier
  
  2. Security
    - No RLS changes needed
*/

-- Update Weekend Warrior → Starter
UPDATE pricing_tiers
SET 
  name = 'Starter',
  price_monthly = '47',
  price_yearly = '470',
  description = 'Test The Waters',
  updated_at = now()
WHERE name = 'Weekend Warrior';

-- Update Busy Operator → Pro
UPDATE pricing_tiers
SET 
  name = 'Pro',
  price_monthly = '147',
  price_yearly = '1470',
  description = 'Revenue Optimizer',
  is_popular = true,
  updated_at = now()
WHERE name = 'Busy Operator';

-- Update Power Player → Enterprise
UPDATE pricing_tiers
SET 
  name = 'Enterprise',
  price_monthly = '397',
  price_yearly = '3970',
  description = 'Multi-Truck Command Center',
  is_popular = false,
  updated_at = now()
WHERE name = 'Power Player';

-- Update Autopilot Empire → Autopilot
UPDATE pricing_tiers
SET 
  name = 'Autopilot',
  price_monthly = '697',
  price_yearly = '6970',
  description = 'AI Does Everything',
  updated_at = now()
WHERE name = 'Autopilot Empire';
