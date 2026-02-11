import { supabase } from './supabase';
import { Alert } from '../components/RevenueAlert';

export async function generateDemoAlerts(userId: string, truckName?: string): Promise<void> {
  const truck = truckName || 'Your Truck';

  const demoAlerts: Omit<Alert, 'id' | 'created_at'>[] = [
    {
      user_id: userId,
      alert_type: 'pricing',
      title: 'Carnitas Tacos Underpriced',
      description: `Your carnitas tacos are $2 below competitor average. Based on analysis of 47 nearby trucks, competitors charge $12-14 for similar items. You're currently charging $10. Recommended action: Test $12 price point. Conservative estimate: +$8,200/month revenue with minimal customer loss (<5%). This is one of the easiest revenue gains available.`,
      impact_amount: 8200,
      priority: 5,
      status: 'new',
      action_url: '/pricing-experiments',
    },
    {
      user_id: userId,
      alert_type: 'location',
      title: 'High-Traffic Location Available',
      description: `Arts District corner spot (Main & 3rd) has 3x your current foot traffic. Available Tuesday-Thursday lunch hours (11am-2pm). Current permit holder leaves at 1:30pm. Historical data shows $800-1,200 in lunch sales for this exact location. Your current location averages $400. Net gain potential: $2,400/week.`,
      impact_amount: 9600,
      priority: 4,
      status: 'new',
    },
    {
      user_id: userId,
      alert_type: 'permit',
      title: 'Health Permit Renewal Due Soon',
      description: `Your health permit expires in 18 days (December 28). Renewal typically takes 5-7 business days to process. Late renewal results in mandatory shutdown + $2,500 fine from Clark County Health District. Action required: Schedule renewal inspection now to avoid revenue loss. Visit SNHD.org or call (702) 759-1000.`,
      impact_amount: 2500,
      priority: 5,
      status: 'new',
    },
    {
      user_id: userId,
      alert_type: 'event',
      title: 'Life is Beautiful Festival Vendor Opportunity',
      description: `Life is Beautiful festival (Sept 22-24, 2025) is accepting food vendor applications. Based on 2024 data: 200,000+ attendees, average food vendor revenue $15-20K for the 3-day event. Application deadline: July 15. Vendor fee: $2,500. Historical ROI: 6-8x for food trucks. Apply now at LifeIsBeautiful.com/vendors.`,
      impact_amount: 17500,
      priority: 4,
      status: 'new',
      action_url: 'https://lifeisbeautiful.com',
    },
    {
      user_id: userId,
      alert_type: 'violation',
      title: 'Parking Restriction Risk This Weekend',
      description: `Your frequent spot (Fremont & 6th) requires a special event permit on weekends due to the Fremont Street Experience expansion. Weekend operations without permit = $800 citation + mandatory tow ($350). Solution: Move 2 blocks east to 8th Street (no restrictions) or obtain weekend permit at Vegas.gov for $50.`,
      impact_amount: 1150,
      priority: 3,
      status: 'new',
    },
    {
      user_id: userId,
      alert_type: 'weather',
      title: 'Optimal Weather Window This Week',
      description: `Perfect food truck weather predicted Wednesday-Friday: 72-75°F, no precipitation, low humidity. Historical data shows 40% higher sales on days like this vs. average. Recommend: Stock up 30% extra inventory, extend hours by 1-2 hours to capture peak demand. Target locations: outdoor shopping areas and parks.`,
      impact_amount: 1800,
      priority: 3,
      status: 'new',
    },
    {
      user_id: userId,
      alert_type: 'menu',
      title: 'Trending Item Opportunity: Birria',
      description: `Birria (Mexican beef stew) items trending +340% in Vegas area searches over past 3 months. Only 12% of local trucks offering it. Add "Birria Tacos" or "Birria Quesadilla" to menu at $13-15 price point. Estimated demand: 25-40 orders per day based on search volume and competition density. Monthly revenue potential: $11,000+.`,
      impact_amount: 11000,
      priority: 4,
      status: 'new',
    },
    {
      user_id: userId,
      alert_type: 'competition',
      title: 'Competitor Gap: Breakfast Hours',
      description: `Analysis of 23 nearby trucks shows only 3 operate breakfast hours (6-9am). Office district near you has 8,000+ workers, with 40% buying breakfast within 2 blocks of work. Conservative estimate: 30 customers/morning at $8 avg = $240/day. Cost: Earlier start time + breakfast-specific inventory. Monthly net gain: $5,000+.`,
      impact_amount: 5000,
      priority: 3,
      status: 'new',
    },
  ];

  try {
    const { error } = await supabase
      .from('ai_revenue_alerts')
      .insert(demoAlerts);

    if (error) throw error;

    console.log('✅ Demo alerts generated successfully');
  } catch (error) {
    console.error('Error generating demo alerts:', error);
    throw error;
  }
}

export async function clearDemoAlerts(userId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('ai_revenue_alerts')
      .delete()
      .eq('user_id', userId);

    if (error) throw error;

    console.log('✅ Demo alerts cleared successfully');
  } catch (error) {
    console.error('Error clearing demo alerts:', error);
    throw error;
  }
}
