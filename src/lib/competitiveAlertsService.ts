import { supabase } from './supabase';
import { createNotification } from './notificationService';

export interface MarketPriceData {
  city: string;
  item_category: string;
  item_name: string;
  average_price: number;
  price_range_low: number;
  price_range_high: number;
  sample_size: number;
  trend: 'increasing' | 'stable' | 'decreasing';
  week_over_week_change: number;
}

export interface CompetitorMovement {
  city: string;
  competitor_name: string;
  action_type: 'price_increase' | 'price_decrease' | 'new_item' | 'promotion' | 'event' | 'menu_change';
  item_name: string;
  old_value?: number;
  new_value?: number;
  change_amount?: number;
  change_percentage?: number;
  detected_at: string;
}

export interface CompetitiveAlert {
  alert_id: string;
  alert_type: string;
  priority: number;
  title: string;
  message: string;
  action_text: string;
  action_context: string;
  impact_monthly: number;
  impact_annual: number;
  status: string;
  data: any;
  created_at: string;
}

export async function generateCompetitiveAlertsForUser(
  userId: string,
  city: string = 'Las Vegas'
): Promise<void> {
  try {
    const { error } = await supabase.rpc('generate_competitive_alerts', {
      p_user_id: userId,
      p_city: city
    });

    if (error) throw error;

    const { data: newAlerts } = await supabase.rpc('get_user_competitive_alerts', {
      p_user_id: userId
    });

    if (newAlerts && newAlerts.length > 0) {
      const topAlert = newAlerts[0];
      await createNotification({
        userId,
        notificationType: 'both',
        triggerType: 'opportunity',
        priority: topAlert.priority,
        subject: `🚨 URGENT: ${topAlert.title}`,
        message: `${topAlert.message}\n\n${topAlert.action_text} - ${topAlert.action_context}\n\nImpact: +$${topAlert.impact_monthly}/month`
      });
    }
  } catch (error) {
    console.error('Error generating competitive alerts:', error);
  }
}

export async function trackCompetitorMovement(movement: Omit<CompetitorMovement, 'detected_at'>): Promise<void> {
  try {
    const { error } = await supabase
      .from('competitor_movements')
      .insert({
        ...movement,
        detected_at: new Date().toISOString()
      });

    if (error) throw error;
  } catch (error) {
    console.error('Error tracking competitor movement:', error);
    throw error;
  }
}

export async function updateMarketPrices(priceData: MarketPriceData): Promise<void> {
  try {
    const { error } = await supabase
      .from('market_price_tracking')
      .insert({
        ...priceData,
        tracked_at: new Date().toISOString()
      });

    if (error) throw error;
  } catch (error) {
    console.error('Error updating market prices:', error);
    throw error;
  }
}

export async function getMarketPrices(
  city: string,
  itemCategory?: string
): Promise<MarketPriceData[]> {
  try {
    let query = supabase
      .from('market_price_tracking')
      .select('*')
      .eq('city', city)
      .order('tracked_at', { ascending: false });

    if (itemCategory) {
      query = query.eq('item_category', itemCategory);
    }

    const { data, error } = await query;

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('Error getting market prices:', error);
    return [];
  }
}

export async function getRecentCompetitorMovements(
  city: string,
  days: number = 7
): Promise<CompetitorMovement[]> {
  try {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const { data, error } = await supabase
      .from('competitor_movements')
      .select('*')
      .eq('city', city)
      .gte('detected_at', cutoffDate.toISOString())
      .order('detected_at', { ascending: false });

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('Error getting competitor movements:', error);
    return [];
  }
}

export async function actOnAlert(userId: string, alertId: string): Promise<void> {
  try {
    const { error } = await supabase.rpc('act_on_competitive_alert', {
      p_user_id: userId,
      p_alert_id: alertId
    });

    if (error) throw error;

    await createNotification({
      userId,
      notificationType: 'email',
      triggerType: 'opportunity',
      priority: 3,
      subject: 'Action Taken: Competitive Alert',
      message: 'You\'ve successfully acted on a competitive intelligence alert. Your pricing strategy has been updated to capture this market opportunity.'
    });
  } catch (error) {
    console.error('Error acting on alert:', error);
    throw error;
  }
}

export async function dismissAlert(userId: string, alertId: string): Promise<void> {
  try {
    const { error } = await supabase.rpc('dismiss_competitive_alert', {
      p_user_id: userId,
      p_alert_id: alertId
    });

    if (error) throw error;
  } catch (error) {
    console.error('Error dismissing alert:', error);
    throw error;
  }
}

export async function getAlertImpactSummary(userId: string): Promise<{
  totalAlertsGenerated: number;
  totalActedOn: number;
  totalMonthlyImpact: number;
  totalAnnualImpact: number;
  conversionRate: number;
}> {
  try {
    const { data, error } = await supabase
      .from('competitive_alerts')
      .select('status, impact_monthly, impact_annual')
      .eq('user_id', userId);

    if (error) throw error;

    if (!data || data.length === 0) {
      return {
        totalAlertsGenerated: 0,
        totalActedOn: 0,
        totalMonthlyImpact: 0,
        totalAnnualImpact: 0,
        conversionRate: 0
      };
    }

    const totalAlertsGenerated = data.length;
    const actedOnAlerts = data.filter(a => a.status === 'acted_on');
    const totalActedOn = actedOnAlerts.length;
    const totalMonthlyImpact = actedOnAlerts.reduce((sum, a) => sum + a.impact_monthly, 0);
    const totalAnnualImpact = actedOnAlerts.reduce((sum, a) => sum + a.impact_annual, 0);
    const conversionRate = totalAlertsGenerated > 0 ? (totalActedOn / totalAlertsGenerated) * 100 : 0;

    return {
      totalAlertsGenerated,
      totalActedOn,
      totalMonthlyImpact,
      totalAnnualImpact,
      conversionRate
    };
  } catch (error) {
    console.error('Error getting alert impact summary:', error);
    return {
      totalAlertsGenerated: 0,
      totalActedOn: 0,
      totalMonthlyImpact: 0,
      totalAnnualImpact: 0,
      conversionRate: 0
    };
  }
}

export const alertTemplates = {
  priceIncrease: {
    title: (count: number, price: number) =>
      `${count} trucks near you raised taco prices to $${price.toFixed(2)} this week`,
    message: (count: number, city: string, price: number) =>
      `Market analysis shows ${count} competitors in ${city} raised their taco prices to an average of $${price.toFixed(2)} in the past week. This indicates strong market acceptance and willingness to pay higher prices.`,
    actionText: 'Raise yours too',
    actionContext: 'no customer pushback expected',
    calculateImpact: (currentPrice: number, newPrice: number, volume: number) => {
      const monthlyIncrease = (newPrice - currentPrice) * volume;
      return {
        monthly: Math.round(monthlyIncrease),
        annual: Math.round(monthlyIncrease * 12)
      };
    }
  },

  newCompetitorItem: {
    title: (itemName: string, count: number) =>
      `${count} competitors added "${itemName}" - high demand item`,
    message: (itemName: string, count: number, avgPrice: number) =>
      `${count} nearby competitors recently added "${itemName}" to their menu at an average price of $${avgPrice.toFixed(2)}. This signals validated market demand for this item.`,
    actionText: 'Add to your menu',
    actionContext: 'proven demand',
    calculateImpact: (price: number, estimatedDailyVolume: number) => {
      const monthly = Math.round(price * estimatedDailyVolume * 30);
      return {
        monthly,
        annual: monthly * 12
      };
    }
  },

  marketTrendShift: {
    title: (trend: string, percentage: number) =>
      `Market prices ${trend} ${percentage}% this month`,
    message: (trend: string, percentage: number, itemName: string) =>
      `Market analysis shows ${itemName} prices have ${trend} by ${percentage}% across all competitors this month. This represents a significant market shift that requires immediate action.`,
    actionText: (trend: string) => trend === 'increased' ? 'Adjust prices up' : 'Monitor closely',
    actionContext: (trend: string) => trend === 'increased' ? 'market has already shifted' : 'evaluate impact',
    calculateImpact: (currentRevenue: number, percentage: number) => {
      const monthly = Math.round(currentRevenue * (percentage / 100));
      return {
        monthly,
        annual: monthly * 12
      };
    }
  }
};

export async function simulateMarketActivity(city: string = 'Las Vegas'): Promise<void> {
  const competitors = [
    'Tacos El Gordo',
    'Distrito Mexican Kitchen',
    'Hussongs Cantina',
    'Los Tacos',
    'El Dorado Cantina',
    'Javier\'s'
  ];

  const items = [
    { name: 'Street Taco', oldPrice: 4.50, newPrice: 5.50 },
    { name: 'Premium Taco', oldPrice: 6.00, newPrice: 7.00 },
    { name: 'Horchata', oldPrice: 3.50, newPrice: 4.50 }
  ];

  for (let i = 0; i < 3; i++) {
    const competitor = competitors[Math.floor(Math.random() * competitors.length)];
    const item = items[Math.floor(Math.random() * items.length)];

    await trackCompetitorMovement({
      city,
      competitor_name: competitor,
      action_type: 'price_increase',
      item_name: item.name,
      old_value: item.oldPrice,
      new_value: item.newPrice,
      change_amount: item.newPrice - item.oldPrice,
      change_percentage: ((item.newPrice - item.oldPrice) / item.oldPrice) * 100
    });

    await new Promise(resolve => setTimeout(resolve, 100));
  }

  console.log('Simulated market activity complete');
}
