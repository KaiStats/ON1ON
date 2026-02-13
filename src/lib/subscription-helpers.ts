import { supabase } from './supabase'

export type SubscriptionTier = 'weekend_warrior' | 'busy_operator' | 'power_player'
export type SubscriptionStatus = 'active' | 'trialing' | 'past_due' | 'canceled' | 'incomplete' | 'incomplete_expired' | 'unpaid' | 'paused' | 'not_started'

export interface SubscriptionLimits {
  scansPerMonth: number
  pricingExperimentsPerMonth: number
  permitPredictions: boolean
  advancedFeatures: boolean
  apiAccess: boolean
  smsAlerts: boolean
  weeklyReports: boolean
  prioritySupport: boolean
  unlimitedScans: boolean
}

export const SUBSCRIPTION_LIMITS: Record<SubscriptionTier, SubscriptionLimits> = {
  weekend_warrior: {
    scansPerMonth: 25,
    pricingExperimentsPerMonth: 3,
    permitPredictions: false,
    advancedFeatures: false,
    apiAccess: false,
    smsAlerts: false,
    weeklyReports: false,
    prioritySupport: false,
    unlimitedScans: false,
  },
  busy_operator: {
    scansPerMonth: 150,
    pricingExperimentsPerMonth: 10,
    permitPredictions: true,
    advancedFeatures: true,
    apiAccess: false,
    smsAlerts: true,
    weeklyReports: true,
    prioritySupport: true,
    unlimitedScans: false,
  },
  power_player: {
    scansPerMonth: 999999,
    pricingExperimentsPerMonth: 999999,
    permitPredictions: true,
    advancedFeatures: true,
    apiAccess: true,
    smsAlerts: true,
    weeklyReports: true,
    prioritySupport: true,
    unlimitedScans: true,
  },
}

export function getTierFromPriceId(priceId: string): SubscriptionTier | null {
  if (priceId === 'price_1ScFYMCsDPaGs8pl6WCBovDb' || priceId === 'price_1ScHjrCsDPaGs8plf0CSTHFX') {
    return 'weekend_warrior'
  }
  if (priceId === 'price_1ScFa1CsDPaGs8plnkPJ03vG' || priceId === 'price_1ScHhmCsDPaGs8plSZfo7zJJ') {
    return 'busy_operator'
  }
  if (priceId === 'price_1ScFc3CsDPaGs8plmxA4LS6g' || priceId === 'price_1ScHg8CsDPaGs8plaF6xBeBU') {
    return 'power_player'
  }

  return null
}

export function getSubscriptionLimits(tier: SubscriptionTier): SubscriptionLimits {
  return SUBSCRIPTION_LIMITS[tier]
}

export async function getUserSubscriptionTier(userId: string): Promise<SubscriptionTier | null> {
  try {
    const { data: customerData } = await supabase
      .from('stripe_customers')
      .select('customer_id')
      .eq('user_id', userId)
      .is('deleted_at', null)
      .maybeSingle()

    if (!customerData) return null

    const { data: subData } = await supabase
      .from('stripe_subscriptions')
      .select('price_id, status')
      .eq('customer_id', customerData.customer_id)
      .is('deleted_at', null)
      .maybeSingle()

    if (!subData || !subData.price_id) return null

    if (subData.status !== 'active' && subData.status !== 'trialing') {
      return null
    }

    return getTierFromPriceId(subData.price_id)
  } catch (error) {
    console.error('Error getting user subscription tier:', error)
    return null
  }
}

export async function checkFeatureAccess(
  userId: string,
  feature: keyof SubscriptionLimits
): Promise<boolean> {
  const tier = await getUserSubscriptionTier(userId)

  if (!tier) return false

  const limits = getSubscriptionLimits(tier)

  if (typeof limits[feature] === 'boolean') {
    return limits[feature] as boolean
  }

  return true
}

export async function getRemainingScans(userId: string, tier: SubscriptionTier): Promise<number> {
  const limits = getSubscriptionLimits(tier)

  if (limits.unlimitedScans) {
    return 999999
  }

  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)

  const { count } = await supabase
    .from('revenue_scans')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .gte('created_at', startOfMonth.toISOString())

  const used = count || 0
  return Math.max(0, limits.scansPerMonth - used)
}

export async function canCreateScan(userId: string): Promise<{ allowed: boolean; reason?: string }> {
  const tier = await getUserSubscriptionTier(userId)

  if (!tier) {
    return {
      allowed: false,
      reason: 'No active subscription. Please subscribe to create scans.',
    }
  }

  const remaining = await getRemainingScans(userId, tier)

  if (remaining <= 0) {
    return {
      allowed: false,
      reason: `Monthly scan limit reached. Upgrade to ${tier === 'weekend_warrior' ? 'Busy Operator' : 'Power Player'} for more scans.`,
    }
  }

  return { allowed: true }
}

export async function createCustomerPortalSession(returnUrl: string): Promise<string | null> {
  try {
    const { data: sessionData } = await supabase.auth.getSession()

    if (!sessionData.session) {
      throw new Error('No active session')
    }

    const response = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/customer-portal`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionData.session.access_token}`,
        },
        body: JSON.stringify({ return_url: returnUrl }),
      }
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Failed to create portal session')
    }

    const { url } = await response.json()
    return url
  } catch (error) {
    console.error('Error creating customer portal session:', error)
    return null
  }
}

export function formatSubscriptionPrice(tier: SubscriptionTier, interval: 'month' | 'year'): string {
  const prices = {
    weekend_warrior: { month: 97, year: 970 },
    busy_operator: { month: 297, year: 2970 },
    power_player: { month: 697, year: 6970 },
  }

  const price = prices[tier][interval]

  if (interval === 'year') {
    const monthly = price / 12
    return `$${price}/year ($${Math.round(monthly)}/mo)`
  }

  return `$${price}/month`
}

export function getSubscriptionBenefits(tier: SubscriptionTier): string[] {
  const benefits = {
    weekend_warrior: [
      '25 revenue scans per month',
      'Basic permit monitoring',
      'Email alerts',
      '3 pricing experiments per month',
      'Community support',
    ],
    busy_operator: [
      '150 revenue scans per month',
      'Advanced permit predictions',
      'SMS + Email alerts',
      '10 pricing experiments per month',
      'Weekly AI reports',
      'Zapier integration',
      'Priority support (2-hour response)',
    ],
    power_player: [
      'UNLIMITED revenue scans',
      'White-label dashboard',
      'Unlimited pricing experiments',
      'API access + webhooks',
      'Multi-user (10 seats)',
      'Dedicated success manager',
      'Custom integrations',
      '99.9% uptime SLA',
    ],
  }

  return benefits[tier]
}
