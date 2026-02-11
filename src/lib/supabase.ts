import { createClient } from '@supabase/supabase-js'
import type { Database } from '../types/database'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Log environment variables status for debugging (hide actual keys)
console.log('[Supabase Client] Environment Check:', {
  urlSet: !!supabaseUrl,
  urlPrefix: supabaseUrl?.substring(0, 20),
  keySet: !!supabaseAnonKey,
  keyPrefix: supabaseAnonKey?.substring(0, 20),
});

if (!supabaseUrl || !supabaseAnonKey) {
  const error = 'CONFIGURATION ERROR: Missing Supabase environment variables. ' +
    `URL: ${supabaseUrl ? 'SET' : 'MISSING'}, Key: ${supabaseAnonKey ? 'SET' : 'MISSING'}. ` +
    'If you see this in production, environment variables are not configured in Netlify.';

  console.error(error);
  throw new Error(error);
}

const url = supabaseUrl
const key = supabaseAnonKey

export const supabase = createClient<Database>(url, key, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    storage: typeof window !== 'undefined' ? window.localStorage : undefined,
  },
  global: {
    headers: {
      'x-application-name': 'ON1ON-Food-Truck-App',
    },
  },
})

export type {
  Database,
  UserProfile,
  DemoBooking,
  PricingExperiment,
  Subscription,
  RevenueScan,
  AIAlert,
  AIOpportunity,
  PermitPrediction
} from '../types/database'

export type UserPurchase = {
  id: string
  user_id: string
  product_type: string
  amount: number
  created_at: string
}