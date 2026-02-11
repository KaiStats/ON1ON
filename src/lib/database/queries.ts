import { supabase } from '../supabase';
import type { MenuItem, OperatingHours, ItemSale, WeatherData, EventData, Finding, Recommendation } from '../../types/revenue';

export interface UserProfile {
  id: string;
  email: string;
  truck_name: string;
  phone_number: string | null;
  created_at: string;
  updated_at: string;
}

export interface FoodTruckData {
  id: string;
  user_id: string;
  truck_name: string;
  permit_number: string | null;
  primary_location: string | null;
  menu_items: MenuItem[];
  operating_hours: OperatingHours[];
  created_at: string;
  updated_at: string;
}

export interface RevenueData {
  id: string;
  user_id: string;
  date: string;
  location: string;
  total_revenue: number;
  items_sold: ItemSale[];
  weather_data: WeatherData | null;
  event_data: EventData[];
  created_at: string;
}

export interface AIAnalysis {
  id: string;
  user_id: string;
  analysis_type: string;
  findings: Finding[];
  recommendations: Recommendation[];
  potential_revenue: number;
  confidence_score: number;
  created_at: string;
}

export interface DemoRequest {
  id: string;
  email: string;
  phone: string | null;
  truck_name: string | null;
  preferred_date: string | null;
  status: string;
  created_at: string;
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      console.error('Error fetching user profile:', error);
      return null;
    }

    return data as UserProfile;
  } catch (error) {
    console.error('Exception in getUserProfile:', error);
    return null;
  }
}

export async function updateUserProfile(
  userId: string,
  data: Partial<UserProfile>
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('user_profiles')
      .update({
        ...data,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    if (error) {
      console.error('Error updating user profile:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Exception in updateUserProfile:', error);
    return false;
  }
}

export async function getSubscription(userId: string): Promise<any | null> {
  try {
    const { data, error } = await supabase
      .from('stripe_user_subscriptions')
      .select('*')
      .eq('customer_id', userId)
      .maybeSingle();

    if (error) {
      console.error('Error fetching subscription:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Exception in getSubscription:', error);
    return null;
  }
}

export async function updateSubscription(
  customerId: string,
  data: any
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('stripe_user_subscriptions')
      .upsert({
        customer_id: customerId,
        ...data,
      });

    if (error) {
      console.error('Error updating subscription:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Exception in updateSubscription:', error);
    return false;
  }
}

export async function getFoodTruckData(userId: string): Promise<FoodTruckData | null> {
  try {
    const { data, error } = await supabase
      .from('food_truck_data')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.error('Error fetching food truck data:', error);
      return null;
    }

    return data as FoodTruckData;
  } catch (error) {
    console.error('Exception in getFoodTruckData:', error);
    return null;
  }
}

export async function createOrUpdateFoodTruckData(
  userId: string,
  data: Partial<FoodTruckData>
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('food_truck_data')
      .upsert({
        user_id: userId,
        ...data,
        updated_at: new Date().toISOString(),
      });

    if (error) {
      console.error('Error upserting food truck data:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Exception in createOrUpdateFoodTruckData:', error);
    return false;
  }
}

export async function createAnalysis(
  userId: string,
  analysisData: Omit<AIAnalysis, 'id' | 'user_id' | 'created_at'>
): Promise<string | null> {
  try {
    const { data, error } = await supabase
      .from('ai_analyses')
      .insert({
        user_id: userId,
        ...analysisData,
      })
      .select('id')
      .single();

    if (error) {
      console.error('Error creating analysis:', error);
      return null;
    }

    return data.id;
  } catch (error) {
    console.error('Exception in createAnalysis:', error);
    return null;
  }
}

export async function getRecentAnalyses(
  userId: string,
  limit: number = 10
): Promise<AIAnalysis[]> {
  try {
    const { data, error } = await supabase
      .from('ai_analyses')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('Error fetching recent analyses:', error);
      return [];
    }

    return data as AIAnalysis[];
  } catch (error) {
    console.error('Exception in getRecentAnalyses:', error);
    return [];
  }
}

export async function getAnalysisByType(
  userId: string,
  analysisType: string,
  limit: number = 5
): Promise<AIAnalysis[]> {
  try {
    const { data, error } = await supabase
      .from('ai_analyses')
      .select('*')
      .eq('user_id', userId)
      .eq('analysis_type', analysisType)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('Error fetching analyses by type:', error);
      return [];
    }

    return data as AIAnalysis[];
  } catch (error) {
    console.error('Exception in getAnalysisByType:', error);
    return [];
  }
}

export async function insertRevenueData(
  userId: string,
  revenueData: Omit<RevenueData, 'id' | 'user_id' | 'created_at'>
): Promise<string | null> {
  try {
    const { data, error } = await supabase
      .from('revenue_data')
      .insert({
        user_id: userId,
        ...revenueData,
      })
      .select('id')
      .single();

    if (error) {
      console.error('Error inserting revenue data:', error);
      return null;
    }

    return data.id;
  } catch (error) {
    console.error('Exception in insertRevenueData:', error);
    return null;
  }
}

export async function getRevenueData(
  userId: string,
  startDate?: string,
  endDate?: string
): Promise<RevenueData[]> {
  try {
    let query = supabase
      .from('revenue_data')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (startDate) {
      query = query.gte('date', startDate);
    }

    if (endDate) {
      query = query.lte('date', endDate);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching revenue data:', error);
      return [];
    }

    return data as RevenueData[];
  } catch (error) {
    console.error('Exception in getRevenueData:', error);
    return [];
  }
}

export async function createDemoRequest(
  requestData: Omit<DemoRequest, 'id' | 'status' | 'created_at'>
): Promise<string | null> {
  try {
    const { data, error } = await supabase
      .from('demo_requests')
      .insert({
        ...requestData,
        status: 'pending',
      })
      .select('id')
      .single();

    if (error) {
      console.error('Error creating demo request:', error);
      return null;
    }

    return data.id;
  } catch (error) {
    console.error('Exception in createDemoRequest:', error);
    return null;
  }
}

export interface DemoBooking {
  id?: string;
  email: string;
  full_name: string;
  truck_name?: string | null;
  phone?: string | null;
  demo_date?: string | null;
  calendly_event_id?: string | null;
  status?: 'scheduled' | 'completed' | 'no_show' | 'converted' | 'cancelled';
  notes?: string | null;
  converted_to_customer?: boolean;
  user_id?: string | null;
  created_at?: string;
  updated_at?: string;
}

export async function createDemoBooking(
  bookingData: Omit<DemoBooking, 'id' | 'created_at' | 'updated_at'>
): Promise<string | null> {
  try {
    const { data, error } = await supabase
      .from('demo_bookings')
      .insert({
        ...bookingData,
        status: bookingData.status || 'scheduled',
        converted_to_customer: bookingData.converted_to_customer || false,
      })
      .select('id')
      .single();

    if (error) {
      console.error('Error creating demo booking:', error);
      return null;
    }

    return data.id;
  } catch (error) {
    console.error('Exception in createDemoBooking:', error);
    return null;
  }
}

export async function getRevenueScans(
  userId: string,
  limit: number = 10
): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from('revenue_scans')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('Error fetching revenue scans:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Exception in getRevenueScans:', error);
    return [];
  }
}

export async function createRevenueScan(
  scanData: any
): Promise<string | null> {
  try {
    const { data, error } = await supabase
      .from('revenue_scans')
      .insert(scanData)
      .select('id')
      .single();

    if (error) {
      console.error('Error creating revenue scan:', error);
      return null;
    }

    return data.id;
  } catch (error) {
    console.error('Exception in createRevenueScan:', error);
    return null;
  }
}

export async function updateRevenueScan(
  scanId: string,
  updateData: any
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('revenue_scans')
      .update(updateData)
      .eq('id', scanId);

    if (error) {
      console.error('Error updating revenue scan:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Exception in updateRevenueScan:', error);
    return false;
  }
}

export async function getMarketIntelligence(
  category: string
): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from('market_intelligence_cache')
      .select('*')
      .eq('category', category)
      .order('cached_at', { ascending: false })
      .limit(1);

    if (error) {
      console.error('Error fetching market intelligence:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Exception in getMarketIntelligence:', error);
    return [];
  }
}

export async function cacheMarketIntelligence(
  category: string,
  dataPoints: any
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('market_intelligence_cache')
      .insert({
        category,
        data_points: dataPoints,
        cached_at: new Date().toISOString(),
      });

    if (error) {
      console.error('Error caching market intelligence:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Exception in cacheMarketIntelligence:', error);
    return false;
  }
}
