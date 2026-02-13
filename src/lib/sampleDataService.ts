import { supabase } from './supabase';

interface SampleRevenueData {
  location: string;
  revenue: number;
  date: string;
  event_type: string;
  weather: string;
  foot_traffic: string;
}

export async function generateSampleData(userId: string, truckName: string) {
  try {
    const sampleRevenue: SampleRevenueData[] = [
      {
        location: 'Fremont Street',
        revenue: 2400,
        date: new Date(Date.now() - 86400000 * 1).toISOString(),
        event_type: 'Concert',
        weather: 'Clear',
        foot_traffic: 'High'
      },
      {
        location: 'Arts District',
        revenue: 1850,
        date: new Date(Date.now() - 86400000 * 2).toISOString(),
        event_type: 'First Friday',
        weather: 'Clear',
        foot_traffic: 'Very High'
      },
      {
        location: 'Container Park',
        revenue: 1200,
        date: new Date(Date.now() - 86400000 * 3).toISOString(),
        event_type: 'Regular Day',
        weather: 'Clear',
        foot_traffic: 'Medium'
      },
      {
        location: 'Downtown Summerlin',
        revenue: 1650,
        date: new Date(Date.now() - 86400000 * 4).toISOString(),
        event_type: 'Farmers Market',
        weather: 'Clear',
        foot_traffic: 'High'
      },
      {
        location: 'The Strip',
        revenue: 800,
        date: new Date(Date.now() - 86400000 * 5).toISOString(),
        event_type: 'Regular Day',
        weather: 'Hot',
        foot_traffic: 'Low'
      }
    ];

    const sampleScan = {
      user_id: userId,
      truck_name: truckName,
      location: 'Fremont Street',
      monthly_revenue: 25000,
      competitors_nearby: 12,
      foot_traffic_score: 85,
      pricing_recommendations: {
        current_avg_price: 8.50,
        recommended_avg_price: 9.75,
        estimated_increase: 847
      },
      top_opportunities: [
        {
          type: 'pricing',
          title: 'Raise Taco Prices',
          impact: '+$847/month',
          description: 'Your tacos are priced 15% below market average'
        },
        {
          type: 'location',
          title: 'Target Fremont Street Events',
          impact: '+$2,100/month',
          description: 'Events drive 3x normal revenue but you only hit 40% of them'
        },
        {
          type: 'timing',
          title: 'Extend Evening Hours',
          impact: '+$1,200/month',
          description: 'Late night crowd (9-11 PM) is underserved'
        }
      ],
      analysis_data: {
        sample_data: true,
        generated_at: new Date().toISOString()
      },
      created_at: new Date().toISOString()
    };

    const { error: scanError } = await supabase
      .from('revenue_scans')
      .insert(sampleScan);

    if (scanError) {
      console.error('Error inserting sample scan:', scanError);
      return false;
    }

    const { error: profileError } = await supabase
      .from('user_profiles')
      .update({
        has_sample_data: true,
        sample_data_generated_at: new Date().toISOString(),
        onboarding_completed: true
      } as any)
      .eq('id', userId);

    if (profileError) {
      console.error('Error updating profile with sample data flag:', profileError);
    }

    return true;
  } catch (error) {
    console.error('Error generating sample data:', error);
    return false;
  }
}

export async function clearSampleData(userId: string) {
  try {
    const { error: deleteError } = await supabase
      .from('revenue_scans')
      .delete()
      .eq('user_id', userId)
      .eq('analysis_data->sample_data', true);

    if (deleteError) {
      console.error('Error clearing sample data:', deleteError);
      return false;
    }

    const { error: updateError } = await supabase
      .from('user_profiles')
      .update({
        has_sample_data: false,
        sample_data_generated_at: null
      } as any)
      .eq('id', userId);

    if (updateError) {
      console.error('Error updating profile:', updateError);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error clearing sample data:', error);
    return false;
  }
}

export async function hasSampleData(userId: string): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('has_sample_data')
      .eq('id', userId)
      .single();

    if (error) {
      console.error('Error checking sample data:', error);
      return false;
    }

    return data?.has_sample_data || false;
  } catch (error) {
    console.error('Error checking sample data:', error);
    return false;
  }
}
