/*
  # Fix Foreign Key Indexes - Batch 4
  
  1. Performance Improvements
    - Add indexes for foreign keys in nps_responses
    - Add indexes for foreign keys in outcome_tracking
    - Add indexes for foreign keys in page_transitions
    - Add indexes for foreign keys in performance_metrics
    - Add indexes for foreign keys in permit_predictions
    - Add indexes for foreign keys in prediction_outcomes
    - Add indexes for foreign keys in pricing_experiments
    - Add indexes for foreign keys in pricing_features
    - Add indexes for foreign keys in referral_codes
    - Add indexes for foreign keys in referral_payouts
    - Add indexes for foreign keys in referrals
    - Add indexes for foreign keys in revenue_impact_tracking
    - Add indexes for foreign keys in revenue_predictions
*/

-- nps_responses indexes
CREATE INDEX IF NOT EXISTS idx_nps_responses_user_id 
  ON public.nps_responses(user_id);

-- outcome_tracking indexes
CREATE INDEX IF NOT EXISTS idx_outcome_tracking_prediction_id 
  ON public.outcome_tracking(prediction_id);
CREATE INDEX IF NOT EXISTS idx_outcome_tracking_snapshot_id 
  ON public.outcome_tracking(snapshot_id);
CREATE INDEX IF NOT EXISTS idx_outcome_tracking_user_id 
  ON public.outcome_tracking(user_id);

-- page_transitions indexes
CREATE INDEX IF NOT EXISTS idx_page_transitions_user_id 
  ON public.page_transitions(user_id);

-- performance_metrics indexes
CREATE INDEX IF NOT EXISTS idx_performance_metrics_user_id 
  ON public.performance_metrics(user_id);

-- permit_predictions indexes
CREATE INDEX IF NOT EXISTS idx_permit_predictions_subscription_id 
  ON public.permit_predictions(subscription_id);
CREATE INDEX IF NOT EXISTS idx_permit_predictions_user_id 
  ON public.permit_predictions(user_id);

-- prediction_outcomes indexes
CREATE INDEX IF NOT EXISTS idx_prediction_outcomes_user_id 
  ON public.prediction_outcomes(user_id);

-- pricing_experiments indexes
CREATE INDEX IF NOT EXISTS idx_pricing_experiments_user_id 
  ON public.pricing_experiments(user_id);

-- pricing_features indexes
CREATE INDEX IF NOT EXISTS idx_pricing_features_tier_id 
  ON public.pricing_features(tier_id);

-- referral_codes indexes
CREATE INDEX IF NOT EXISTS idx_referral_codes_user_id 
  ON public.referral_codes(user_id);

-- referral_payouts indexes
CREATE INDEX IF NOT EXISTS idx_referral_payouts_referral_id 
  ON public.referral_payouts(referral_id);
CREATE INDEX IF NOT EXISTS idx_referral_payouts_referrer_id 
  ON public.referral_payouts(referrer_id);

-- referrals indexes
CREATE INDEX IF NOT EXISTS idx_referrals_referred_id 
  ON public.referrals(referred_id);
CREATE INDEX IF NOT EXISTS idx_referrals_referrer_id 
  ON public.referrals(referrer_id);

-- revenue_impact_tracking indexes
CREATE INDEX IF NOT EXISTS idx_revenue_impact_tracking_user_id 
  ON public.revenue_impact_tracking(user_id);

-- revenue_predictions indexes
CREATE INDEX IF NOT EXISTS idx_revenue_predictions_user_id 
  ON public.revenue_predictions(user_id);
