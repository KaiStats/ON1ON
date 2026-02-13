import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'
import { getProductByPriceId } from '../stripe-config'

interface SubscriptionData {
  id?: string
  customer_id: string
  subscription_id: string | null
  status: string
  subscription_status?: string
  price_id: string | null
  current_period_start: number | null
  current_period_end: number | null
  cancel_at_period_end: boolean | null
  payment_method_brand: string | null
  payment_method_last4: string | null
  tier?: string
  billing_period?: string
  user_id?: string
  stripe_subscription_id?: string
  stripe_customer_id?: string
  created_at?: string
  updated_at?: string
}

interface UsageData {
  id: string
  user_id: string
  subscription_id: string
  month_year: string
  audits_used: number
  audits_limit: number | null
  permits_used: number
  permits_limit: number | null
  created_at: string
  updated_at: string
}

export function useSubscription() {
  const { user } = useAuth()
  const [subscription, setSubscription] = useState<SubscriptionData | null>(null)
  const [usage, setUsage] = useState<UsageData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) {
      setSubscription(null)
      setLoading(false)
      return
    }

    const fetchSubscription = async () => {
      try {
        setLoading(true)
        setError(null)

        const { data: customerData, error: customerError } = await supabase
          .from('stripe_customers')
          .select('customer_id')
          .eq('user_id', user.id)
          .is('deleted_at', null)
          .maybeSingle()

        if (customerError) {
          throw customerError
        }

        if (!customerData) {
          setSubscription(null)
          setLoading(false)
          return
        }

        const { data: subData, error: subError } = await supabase
          .from('subscriptions')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle()

        if (subError) {
          throw subError
        }

        setSubscription(subData as any)

        if (subData) {
          const currentMonthYear = new Date().toISOString().slice(0, 7)
          const { data: usageData } = await supabase
            .from('subscription_usage')
            .select('*')
            .eq('user_id', user.id)
            .eq('month_year', currentMonthYear)
            .maybeSingle()

          setUsage(usageData as any)
        }
      } catch (err) {
        console.error('Error fetching subscription:', err)
        setError(err instanceof Error ? err.message : 'Failed to fetch subscription')
      } finally {
        setLoading(false)
      }
    }

    fetchSubscription()
  }, [user])

  const getActivePlan = () => {
    if (!subscription || !subscription.price_id) {
      return null
    }

    const product = getProductByPriceId(subscription.price_id)
    return product ? product.name : 'Unknown Plan'
  }

  const isActive = () => {
    return subscription?.status === 'active' ||
           subscription?.status === 'trialing'
  }

  return {
    subscription,
    usage,
    loading,
    error,
    getActivePlan,
    isActive,
  }
}