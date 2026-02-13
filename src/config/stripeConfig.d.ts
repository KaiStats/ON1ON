export interface StripePrice {
  id: string;
  type: 'subscription' | 'one_time';
  interval?: 'month' | 'year';
  amount: number;
}

export const STRIPE_PRICES: {
  starter_monthly: StripePrice;
  starter_annual: StripePrice;
  pro_monthly: StripePrice;
  pro_annual: StripePrice;
  enterprise_monthly: StripePrice;
  enterprise_annual: StripePrice;
};

export interface SubscriptionPriceOption {
  priceId: string;
  name: string;
  price: number;
  interval: string;
  monthlyEquivalent?: number;
}

export interface SubscriptionTier {
  monthly: SubscriptionPriceOption;
  annual: SubscriptionPriceOption;
}

export const SUBSCRIPTION_PRICES: {
  starter: SubscriptionTier;
  pro: SubscriptionTier;
  enterprise: SubscriptionTier;
  autopilot: SubscriptionTier;
};

export const STRIPE_CONFIG: {
  publishableKey: string;
};

export function getStripePrice(priceId: string): StripePrice | undefined;
