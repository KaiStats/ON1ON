import { loadStripe } from '@stripe/stripe-js'

const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY

if (!stripePublishableKey) {
  throw new Error('Missing Stripe publishable key')
}

export const stripe = loadStripe(stripePublishableKey)

export interface CheckoutSessionRequest {
  price_id: string
  success_url: string
  cancel_url: string
  mode: 'payment' | 'subscription'
}

export interface CheckoutSessionResponse {
  sessionId: string
  url: string
}

export async function createCheckoutSession(
  request: CheckoutSessionRequest,
  token: string
): Promise<CheckoutSessionResponse> {
  const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/stripe-checkout`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(request),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to create checkout session')
  }

  return response.json()
}