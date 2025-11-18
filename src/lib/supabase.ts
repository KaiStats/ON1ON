import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables. Auth features will not work.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type UserProfile = {
  id: string;
  email: string;
  truck_name: string;
  phone_number: string | null;
  created_at: string;
  updated_at: string;
};

export type UserPurchase = {
  id: string;
  user_id: string;
  product_name: string;
  purchased_at: string;
  price: number;
};
