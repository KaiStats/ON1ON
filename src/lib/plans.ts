import type { PlanConfig } from '../types/entities';

export const PLANS: PlanConfig[] = [
  {
    id: 'starter',
    name: 'Starter',
    tagline: 'Perfect for weekend warriors testing the waters',
    monthly_price: 47,
    annual_price_monthly: 39,
    scans_per_month: 10,
    features: [
      'Up to 10 revenue scans/month',
      'Competitor monitoring',
      'Quick wins recommendations',
      'Location AI (basic zones)',
      'Menu Analyzer',
      'Pricing AI',
      'Email support',
    ],
    stripe_price_monthly: import.meta.env.VITE_STRIPE_PRICE_STARTER_MONTHLY || '',
    stripe_price_annual: import.meta.env.VITE_STRIPE_PRICE_STARTER_ANNUAL || '',
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'Best value for full-time operators',
    monthly_price: 147,
    annual_price_monthly: 122,
    scans_per_month: 'unlimited',
    features: [
      'Unlimited revenue scans',
      'Advanced competitor alerts',
      'Success tracking dashboard',
      'Weekly insight reports',
      'Business Analytics dashboard',
      'Location AI with real-time intel',
      'Priority email & chat support',
    ],
    stripe_price_monthly: import.meta.env.VITE_STRIPE_PRICE_PRO_MONTHLY || '',
    stripe_price_annual: import.meta.env.VITE_STRIPE_PRICE_PRO_ANNUAL || '',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    tagline: 'Scale to multiple locations',
    monthly_price: 397,
    annual_price_monthly: 330,
    scans_per_month: 'unlimited',
    features: [
      'Everything in Pro',
      'Predictive revenue modeling',
      'Up to 5 locations',
      'Monthly strategy calls',
      'Custom reporting',
      'API access',
      'Dedicated account manager',
    ],
    stripe_price_monthly: import.meta.env.VITE_STRIPE_PRICE_ENTERPRISE_MONTHLY || '',
    stripe_price_annual: import.meta.env.VITE_STRIPE_PRICE_ENTERPRISE_ANNUAL || '',
  },
  {
    id: 'autopilot',
    name: 'Autopilot',
    tagline: 'Your business runs itself',
    monthly_price: 697,
    annual_price_monthly: 580,
    scans_per_month: 'unlimited',
    features: [
      'Everything in Enterprise',
      'Dedicated success manager',
      '24/7 priority support',
      'Unlimited locations',
      'Custom AI model training',
      'White-glove onboarding',
      'Quarterly business reviews',
    ],
    stripe_price_monthly: import.meta.env.VITE_STRIPE_PRICE_AUTOPILOT_ANNUAL || '',
    stripe_price_annual: import.meta.env.VITE_STRIPE_PRICE_AUTOPILOT_ANNUAL || '',
  },
];

export function getPlanById(id: string): PlanConfig | undefined {
  return PLANS.find(p => p.id === id);
}

export function canAccessFeature(userPlan: string | undefined, requiredPlan: string): boolean {
  const planOrder = ['starter', 'pro', 'enterprise', 'autopilot'];
  const userIdx = planOrder.indexOf(userPlan || '');
  const reqIdx = planOrder.indexOf(requiredPlan);
  if (userIdx === -1 || reqIdx === -1) return false;
  return userIdx >= reqIdx;
}
