/*
  # Add Missing Foreign Key Indexes for Performance

  1. Performance Optimization
    - Add indexes on all foreign key columns that were missing them
    - Improves query performance for joins and foreign key lookups
    - Ensures optimal database performance for related data queries

  2. Tables Affected
    - `city_data_sources` - index on city_id
    - `city_onboarding_tasks` - indexes on assigned_to and city_id
    - `notification_queue` - index on alert_id
    - `nps_responses` - index on user_id
    - `page_transitions` - index on user_id
    - `pricing_features` - index on tier_id
    - `referral_codes` - index on user_id
    - `referral_payouts` - index on referrer_id
    - `referrals` - index on referred_id

  3. Impact
    - Faster JOIN operations
    - Improved foreign key constraint checking
    - Better query planning by PostgreSQL optimizer
*/

-- Add index on city_data_sources.city_id
CREATE INDEX IF NOT EXISTS idx_city_data_sources_city_id 
ON city_data_sources(city_id);

-- Add indexes on city_onboarding_tasks
CREATE INDEX IF NOT EXISTS idx_city_onboarding_tasks_assigned_to 
ON city_onboarding_tasks(assigned_to);

CREATE INDEX IF NOT EXISTS idx_city_onboarding_tasks_city_id 
ON city_onboarding_tasks(city_id);

-- Add index on notification_queue.alert_id
CREATE INDEX IF NOT EXISTS idx_notification_queue_alert_id 
ON notification_queue(alert_id);

-- Add index on nps_responses.user_id
CREATE INDEX IF NOT EXISTS idx_nps_responses_user_id 
ON nps_responses(user_id);

-- Add index on page_transitions.user_id
CREATE INDEX IF NOT EXISTS idx_page_transitions_user_id 
ON page_transitions(user_id);

-- Add index on pricing_features.tier_id
CREATE INDEX IF NOT EXISTS idx_pricing_features_tier_id 
ON pricing_features(tier_id);

-- Add index on referral_codes.user_id
CREATE INDEX IF NOT EXISTS idx_referral_codes_user_id 
ON referral_codes(user_id);

-- Add index on referral_payouts.referrer_id
CREATE INDEX IF NOT EXISTS idx_referral_payouts_referrer_id 
ON referral_payouts(referrer_id);

-- Add index on referrals.referred_id
CREATE INDEX IF NOT EXISTS idx_referrals_referred_id 
ON referrals(referred_id);