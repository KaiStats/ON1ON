import { loadStripe, Stripe } from '@stripe/stripe-js'
import { validateSupabaseEnv } from './envValidation'

const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY

let stripePromise: Promise<Stripe | null> | null = null

export const getStripe = () => {
  if (!stripePublishableKey) {
    console.warn('Stripe publishable key not configured. Payment features will be disabled.')
    return null
  }

  if (!stripePromise) {
    stripePromise = loadStripe(stripePublishableKey)
  }

  return stripePromise
}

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

export class PaymentError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public originalError?: string
  ) {
    super(message)
    this.name = 'PaymentError'
  }
}

export async function createCheckoutSession(
  request: CheckoutSessionRequest,
  token: string,
  retryCount = 0
): Promise<CheckoutSessionResponse> {
  try {
    const envStatus = validateSupabaseEnv();
    if (!envStatus.supabaseUrl) {
      throw new PaymentError(
        'Payment service configuration error',
        500,
        'Supabase URL not configured'
      );
    }

    const response = await fetch(`${envStatus.supabaseUrl}/functions/v1/stripe-checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(request),
    })

    if (!response.ok) {
      let errorData = { error: 'Unknown error' };
      try {
        const contentType = response.headers.get('content-type');
        if (contentType?.includes('application/json')) {
          errorData = await response.json();
        }
      } catch {
        console.error('Failed to parse error response');
      }

      if (response.status >= 500 && retryCount < 3) {
        await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
        return createCheckoutSession(request, token, retryCount + 1);
      }

      const userMessage = getUserFriendlyPaymentError(response.status, errorData.error);
      throw new PaymentError(userMessage, response.status, errorData.error);
    }

    let result: CheckoutSessionResponse;
    try {
      const contentType = response.headers.get('content-type');
      if (!contentType?.includes('application/json')) {
        throw new Error('Invalid response format from payment service');
      }
      result = await response.json();
    } catch {
      throw new PaymentError(
        'Failed to process payment response. Please try again.',
        500,
        'INVALID_RESPONSE'
      );
    }

    return result;
  } catch (error) {
    if (error instanceof PaymentError) {
      throw error;
    }

    if (error instanceof TypeError) {
      throw new PaymentError(
        'Unable to connect to payment service. Please check your internet connection and try again.',
        0,
        'NETWORK_ERROR'
      );
    }

    throw new PaymentError(
      'An unexpected error occurred. Please try again or contact support.',
      500,
      error instanceof Error ? error.message : 'UNKNOWN_ERROR'
    );
  }
}

function getUserFriendlyPaymentError(status: number, error: string): string {
  const errorMap: Record<number, string> = {
    400: 'Invalid payment information. Please check your details and try again.',
    401: 'Your session has expired. Please refresh the page and try again.',
    402: 'Payment failed. Please try a different payment method.',
    403: 'Payment declined. Please contact your bank or try a different card.',
    429: 'Too many requests. Please wait a moment and try again.',
    500: 'Payment service is temporarily unavailable. Please try again in a few minutes.',
    503: 'Payment service is under maintenance. Please try again shortly.',
  }

  return errorMap[status] || 'Payment processing failed. Please try again or contact support@on1on.live'
}