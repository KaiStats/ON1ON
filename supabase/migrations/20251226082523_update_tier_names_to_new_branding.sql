/*
  # Update Tier Names to New Branding
  
  1. Changes
    - Starter → Weekend Warrior
    - Pro → Busy Operator  
    - Enterprise → Power Player
    - Autopilot → Autopilot Empire
    
  2. Notes
    - Pricing remains the same as per previous migration
    - This updates the tier names to match new marketing strategy
*/

-- Update tier names
UPDATE pricing_tiers
SET 
  name = 'Weekend Warrior',
  updated_at = now()
WHERE name = 'Starter';

UPDATE pricing_tiers
SET 
  name = 'Busy Operator',
  updated_at = now()
WHERE name = 'Pro';

UPDATE pricing_tiers
SET 
  name = 'Power Player',
  updated_at = now()
WHERE name = 'Enterprise';

UPDATE pricing_tiers
SET 
  name = 'Autopilot Empire',
  updated_at = now()
WHERE name = 'Autopilot';
