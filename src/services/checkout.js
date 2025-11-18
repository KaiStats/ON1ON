import { loadStripe } from '@stripe/stripe-js';
import { STRIPE_CONFIG, PRODUCT_PRICES } from '../config/stripeConfig';
import { supabase } from '../lib/supabase';

let stripePromise = null;

const getStripe = () => {
  if (!stripePromise) {
    stripePromise = loadStripe(STRIPE_CONFIG.publishableKey);
  }
  return stripePromise;
};

export async function initiateCheckout(productKey, userId, userEmail) {
  try {
    const product = PRODUCT_PRICES[productKey];

    if (!product || !product.priceId) {
      throw new Error('Invalid product or price ID not configured');
    }

    console.log('[Checkout] Initiating checkout for:', productKey);

    const stripe = await getStripe();

    if (!stripe) {
      throw new Error('Stripe failed to load');
    }

    const { data, error } = await supabase.functions.invoke('create-checkout', {
      body: {
        priceId: product.priceId,
        userId,
        userEmail,
        productKey,
        productName: product.name,
        successUrl: `${window.location.origin}/dashboard?payment=success&product=${productKey}`,
        cancelUrl: `${window.location.origin}/pricing?payment=cancelled`,
      },
    });

    if (error) {
      console.error('[Checkout] Error creating session:', error);
      throw error;
    }

    if (!data?.sessionId) {
      throw new Error('No session ID returned from checkout');
    }

    console.log('[Checkout] Redirecting to Stripe...');

    const { error: stripeError } = await stripe.redirectToCheckout({
      sessionId: data.sessionId,
    });

    if (stripeError) {
      throw stripeError;
    }

  } catch (error) {
    console.error('[Checkout] Error:', error);
    throw error;
  }
}

export async function checkProductOwnership(userId, productKey) {
  try {
    const { data, error } = await supabase
      .from('purchases')
      .select('product_key')
      .eq('user_id', userId)
      .eq('product_key', productKey)
      .eq('status', 'completed')
      .maybeSingle();

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    return !!data;
  } catch (error) {
    console.error('[Checkout] Error checking ownership:', error);
    return false;
  }
}

export async function getUserPurchases(userId) {
  try {
    const { data, error } = await supabase
      .from('purchases')
      .select('product_key, product_name, amount, status, created_at')
      .eq('user_id', userId)
      .eq('status', 'completed')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('[Checkout] Error fetching purchases:', error);
    return [];
  }
}

export default {
  initiateCheckout,
  checkProductOwnership,
  getUserPurchases,
};
