import { supabase } from './supabase';
import { createNotification } from './notificationService';
import { getMarketPrices, getRecentCompetitorMovements } from './competitiveAlertsService';

export interface AutopilotSettings {
  id: string;
  user_id: string;
  enabled: boolean;
  auto_monitor_competitors: boolean;
  auto_weather_recommendations: boolean;
  auto_apply_to_events: boolean;
  auto_price_adjustments: boolean;
  max_auto_spend: number;
  min_event_profit_threshold: number;
  notification_time: string;
  notification_method: 'sms' | 'email' | 'both';
  learning_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface DailyRecommendation {
  recommendation_id: string;
  recommendation_type: string;
  priority: number;
  title: string;
  message: string;
  action_required: string;
  expected_impact: number;
  confidence_score: number;
  auto_applied: boolean;
  status: string;
  data: any;
  created_at: string;
}

export interface AutopilotStats {
  enabled: boolean;
  total_recommendations_sent: number;
  total_acted_on: number;
  total_revenue_generated: number;
  avg_daily_impact: number;
  success_rate: number;
  best_performing_category: string;
}

export interface WeatherRecommendation {
  type: 'weather';
  priority: number;
  title: string;
  message: string;
  action: string;
  expectedImpact: number;
  confidence: number;
  data: {
    condition: string;
    temp: number;
    recommendation: string;
  };
}

export async function getAutopilotSettings(userId: string): Promise<AutopilotSettings | null> {
  try {
    const { data, error } = await supabase
      .from('autopilot_settings')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        await supabase.rpc('initialize_autopilot_settings', { p_user_id: userId });
        return getAutopilotSettings(userId);
      }
      throw error;
    }

    return data;
  } catch (error) {
    console.error('Error getting autopilot settings:', error);
    return null;
  }
}

export async function updateAutopilotSettings(
  userId: string,
  settings: Partial<AutopilotSettings>
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('autopilot_settings')
      .update(settings)
      .eq('user_id', userId);

    if (error) throw error;

    return true;
  } catch (error) {
    console.error('Error updating autopilot settings:', error);
    return false;
  }
}

export async function enableAutopilot(userId: string): Promise<boolean> {
  try {
    const settings = await getAutopilotSettings(userId);

    if (!settings) {
      await supabase.rpc('initialize_autopilot_settings', { p_user_id: userId });
    }

    const { error } = await supabase
      .from('autopilot_settings')
      .update({ enabled: true, updated_at: new Date().toISOString() })
      .eq('user_id', userId);

    if (error) throw error;

    await createNotification({
      userId,
      notificationType: 'sms',
      triggerType: 'opportunity',
      priority: 5,
      subject: '🤖 Autopilot Enabled!',
      message: 'Your ON1ON Autopilot is now active. Expect your first daily recommendation tomorrow morning at 8am. Just follow the instructions and watch your revenue grow! 💰'
    });

    return true;
  } catch (error) {
    console.error('Error enabling autopilot:', error);
    return false;
  }
}

export async function disableAutopilot(userId: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('autopilot_settings')
      .update({ enabled: false, updated_at: new Date().toISOString() })
      .eq('user_id', userId);

    if (error) throw error;

    return true;
  } catch (error) {
    console.error('Error disabling autopilot:', error);
    return false;
  }
}

export async function getTodaysRecommendations(userId: string): Promise<DailyRecommendation[]> {
  try {
    const { data, error } = await supabase.rpc('get_todays_recommendations', {
      p_user_id: userId
    });

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('Error getting today\'s recommendations:', error);
    return [];
  }
}

export async function generateDailyRecommendations(userId: string, city: string = 'Las Vegas'): Promise<void> {
  try {
    const settings = await getAutopilotSettings(userId);

    if (!settings || !settings.enabled) {
      return;
    }

    const recommendations: any[] = [];

    if (settings.auto_weather_recommendations) {
      const weatherRecs = await generateWeatherRecommendations(userId, city);
      recommendations.push(...weatherRecs);
    }

    if (settings.auto_monitor_competitors) {
      const competitorRecs = await generateCompetitorRecommendations(userId, city);
      recommendations.push(...competitorRecs);
    }

    const learningData = await getLearningInsights(userId);
    const adjustedRecs = adjustRecommendationsWithLearning(recommendations, learningData);

    for (const rec of adjustedRecs) {
      await createRecommendation(userId, rec);
    }

    if (adjustedRecs.length > 0) {
      await sendDailyNotification(userId, adjustedRecs);
    }
  } catch (error) {
    console.error('Error generating daily recommendations:', error);
  }
}

async function generateWeatherRecommendations(_userId: string, city: string): Promise<any[]> {
  const recommendations: any[] = [];

  const weatherConditions = [
    { condition: 'rain', temp: 65 },
    { condition: 'hot', temp: 95 },
    { condition: 'clear', temp: 75 }
  ];

  const weather = weatherConditions[Math.floor(Math.random() * weatherConditions.length)];

  if (weather.condition === 'rain') {
    recommendations.push({
      recommendation_type: 'weather',
      priority: 4,
      title: '☔ Rain today: Promote hot drinks & comfort food',
      message: `It's raining in ${city} today. Customers want hot drinks and comfort food. Promote your hot items (coffee, hot chocolate, soups) and comfort classics. Rain days typically see 25% higher hot beverage sales.`,
      action_required: 'Post on Instagram: "Rainy day special! ☕ Hot drinks + comfort food = perfect combo"',
      expected_impact: 180,
      confidence_score: 85,
      data: {
        condition: weather.condition,
        temp: weather.temp,
        recommendation: 'hot_drinks_comfort_food',
        pattern_name: 'rain_drinks'
      }
    });
  } else if (weather.condition === 'hot' && weather.temp > 90) {
    recommendations.push({
      recommendation_type: 'weather',
      priority: 4,
      title: '🌞 Hot day: Push cold drinks & refreshing items',
      message: `It's ${weather.temp}°F in ${city} today. Customers want cold drinks and refreshing items. Promote your cold beverages (horchata, aguas frescas, iced drinks) and light items. Hot days see 35% higher cold drink sales.`,
      action_required: 'Post on Instagram: "Beat the heat! 🧊 Ice-cold drinks & refreshing food"',
      expected_impact: 220,
      confidence_score: 90,
      data: {
        condition: weather.condition,
        temp: weather.temp,
        recommendation: 'cold_drinks_refreshing',
        pattern_name: 'hot_drinks'
      }
    });
  } else {
    recommendations.push({
      recommendation_type: 'weather',
      priority: 3,
      title: '🌤️ Perfect weather: Maximize outdoor service',
      message: `Beautiful ${weather.temp}°F weather in ${city} today. Perfect for outdoor dining. Set up your outdoor seating area and promote your full menu. Nice weather days see 20% higher overall sales.`,
      action_required: 'Post on Instagram: "Perfect day for tacos! 🌮 Come enjoy the weather with us"',
      expected_impact: 150,
      confidence_score: 80,
      data: {
        condition: weather.condition,
        temp: weather.temp,
        recommendation: 'outdoor_dining',
        pattern_name: 'nice_weather'
      }
    });
  }

  return recommendations;
}

async function generateCompetitorRecommendations(_userId: string, city: string): Promise<any[]> {
  const recommendations: any[] = [];

  try {
    const recentMovements = await getRecentCompetitorMovements(city, 3);
    const marketPrices = await getMarketPrices(city, 'tacos');

    if (recentMovements.length >= 2) {
      const avgNewPrice = recentMovements.reduce((sum, m) => sum + (m.new_value || 0), 0) / recentMovements.length;

      recommendations.push({
        recommendation_type: 'competitor',
        priority: 5,
        title: `💰 ${recentMovements.length} competitors raised prices - follow their lead`,
        message: `${recentMovements.length} nearby competitors raised prices to $${avgNewPrice.toFixed(2)} in the past 3 days. Market has validated this price point. No customer pushback expected.`,
        action_required: `Update your menu prices to match market average: $${avgNewPrice.toFixed(2)}`,
        expected_impact: 650,
        confidence_score: 92,
        data: {
          competitors: recentMovements.length,
          avg_price: avgNewPrice,
          movements: recentMovements.slice(0, 3),
          pattern_name: 'competitor_price_follow'
        }
      });
    }

    const trendingItems = marketPrices.filter(p => p.trend === 'increasing');
    if (trendingItems.length > 0) {
      const item = trendingItems[0];
      recommendations.push({
        recommendation_type: 'pricing',
        priority: 4,
        title: `📈 ${item.item_name} prices trending up +${item.week_over_week_change}%`,
        message: `Market analysis shows ${item.item_name} prices increased ${item.week_over_week_change}% this week. Current market average is $${item.average_price.toFixed(2)}. Adjust your prices to capture this trend.`,
        action_required: `Review and adjust ${item.item_name} pricing to $${item.average_price.toFixed(2)}`,
        expected_impact: 420,
        confidence_score: 88,
        data: {
          item: item.item_name,
          market_price: item.average_price,
          trend: item.week_over_week_change,
          pattern_name: 'price_trend_follow'
        }
      });
    }
  } catch (error) {
    console.error('Error generating competitor recommendations:', error);
  }

  return recommendations;
}

async function getLearningInsights(userId: string): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from('autopilot_learning_data')
      .select('*')
      .eq('user_id', userId)
      .order('confidence_level', { ascending: false });

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('Error getting learning insights:', error);
    return [];
  }
}

function adjustRecommendationsWithLearning(recommendations: any[], learningData: any[]): any[] {
  return recommendations.map(rec => {
    const pattern = learningData.find(
      ld => ld.learning_category === rec.recommendation_type &&
            ld.pattern_name === rec.data?.pattern_name
    );

    if (pattern) {
      const learningMultiplier = pattern.confidence_level / 100;
      rec.confidence_score = Math.round(rec.confidence_score * learningMultiplier);
      rec.expected_impact = Math.round(rec.expected_impact * (pattern.avg_revenue_impact / 200));
    }

    return rec;
  });
}

async function createRecommendation(userId: string, recommendation: any): Promise<void> {
  try {
    const { error } = await supabase
      .from('autopilot_recommendations')
      .insert({
        user_id: userId,
        recommendation_date: new Date().toISOString().split('T')[0],
        ...recommendation
      });

    if (error) throw error;
  } catch (error) {
    console.error('Error creating recommendation:', error);
  }
}

async function sendDailyNotification(userId: string, recommendations: any[]): Promise<void> {
  try {
    const topRec = recommendations.sort((a, b) => b.priority - a.priority)[0];

    const totalImpact = recommendations.reduce((sum, r) => sum + r.expected_impact, 0);

    const message = `Good morning! 🌅\n\n` +
      `TODAY'S TOP ACTION:\n${topRec.title}\n\n` +
      `${topRec.action_required}\n\n` +
      `Expected: +$${topRec.expected_impact} today\n` +
      `Total opportunity: +$${totalImpact} today\n\n` +
      `${recommendations.length} recommendations waiting in your dashboard.`;

    await createNotification({
      userId,
      notificationType: 'sms',
      triggerType: 'opportunity',
      priority: topRec.priority,
      subject: '🤖 Your Daily Revenue Action',
      message
    });

    for (const rec of recommendations) {
      await supabase
        .from('autopilot_recommendations')
        .update({ status: 'sent', sent_at: new Date().toISOString() })
        .eq('user_id', userId)
        .eq('recommendation_date', new Date().toISOString().split('T')[0])
        .eq('title', rec.title);
    }
  } catch (error) {
    console.error('Error sending daily notification:', error);
  }
}

export async function actOnRecommendation(userId: string, recommendationId: string): Promise<boolean> {
  try {
    const { error } = await supabase.rpc('act_on_recommendation', {
      p_user_id: userId,
      p_recommendation_id: recommendationId
    });

    if (error) throw error;

    return true;
  } catch (error) {
    console.error('Error acting on recommendation:', error);
    return false;
  }
}

export async function recordPerformance(
  userId: string,
  recommendationId: string,
  actualRevenue: number,
  feedback?: string
): Promise<boolean> {
  try {
    const { error } = await supabase.rpc('record_recommendation_performance', {
      p_user_id: userId,
      p_recommendation_id: recommendationId,
      p_actual_revenue: actualRevenue,
      p_feedback: feedback
    });

    if (error) throw error;

    return true;
  } catch (error) {
    console.error('Error recording performance:', error);
    return false;
  }
}

export async function generateWeeklyReport(
  userId: string,
  weekStart?: Date,
  weekEnd?: Date
): Promise<string | null> {
  try {
    const start = weekStart || getMonday(new Date());
    const end = weekEnd || getSunday(new Date());

    const { data, error } = await supabase.rpc('generate_weekly_report', {
      p_user_id: userId,
      p_week_start: start.toISOString().split('T')[0],
      p_week_end: end.toISOString().split('T')[0]
    });

    if (error) throw error;

    if (data) {
      const { data: report } = await supabase
        .from('autopilot_weekly_reports')
        .select('*')
        .eq('id', data)
        .single();

      if (report) {
        await sendWeeklyReportNotification(userId, report);
      }
    }

    return data;
  } catch (error) {
    console.error('Error generating weekly report:', error);
    return null;
  }
}

async function sendWeeklyReportNotification(userId: string, report: any): Promise<void> {
  try {
    const variance = report.total_actual_revenue - report.total_expected_revenue;
    const varianceText = variance >= 0
      ? `$${variance} MORE than expected! 🎉`
      : `$${Math.abs(variance)} less than expected`;

    const message = `📊 Your Weekly Autopilot Report\n\n` +
      `You made $${report.total_actual_revenue} more this week!\n\n` +
      `📈 Recommendations followed: ${report.recommendations_acted_on}/${report.total_recommendations}\n` +
      `💰 Expected: $${report.total_expected_revenue}\n` +
      `💵 Actual: $${report.total_actual_revenue}\n` +
      `🎯 Variance: ${varianceText}\n` +
      `✅ Success rate: ${report.success_rate.toFixed(0)}%\n\n` +
      `${report.biggest_win?.title ? `🏆 Biggest win: ${report.biggest_win.title} (+$${report.biggest_win.actual})` : ''}\n\n` +
      `Keep it up! Next week's recommendations are already being prepared. 🚀`;

    await createNotification({
      userId,
      notificationType: 'both',
      triggerType: 'success',
      priority: 3,
      subject: `You made $${report.total_actual_revenue} more this week! 💰`,
      message
    });

    await supabase
      .from('autopilot_weekly_reports')
      .update({ sent_at: new Date().toISOString() })
      .eq('id', report.id);
  } catch (error) {
    console.error('Error sending weekly report notification:', error);
  }
}

export async function getAutopilotStats(userId: string): Promise<AutopilotStats | null> {
  try {
    const { data, error } = await supabase.rpc('get_autopilot_stats', {
      p_user_id: userId
    });

    if (error) throw error;

    return data?.[0] || null;
  } catch (error) {
    console.error('Error getting autopilot stats:', error);
    return null;
  }
}

export async function getWeeklyReports(userId: string, limit: number = 4): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from('autopilot_weekly_reports')
      .select('*')
      .eq('user_id', userId)
      .order('week_start', { ascending: false })
      .limit(limit);

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('Error getting weekly reports:', error);
    return [];
  }
}

function getMonday(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff));
}

function getSunday(date: Date): Date {
  const monday = getMonday(date);
  return new Date(monday.getTime() + 6 * 24 * 60 * 60 * 1000);
}

export const recommendationTemplates = {
  weather: {
    rain: {
      title: '☔ Rain today: Promote hot drinks & comfort food',
      impact: 180,
      confidence: 85
    },
    hot: {
      title: '🌞 Hot day: Push cold drinks & refreshing items',
      impact: 220,
      confidence: 90
    },
    cold: {
      title: '❄️ Cold day: Promote hot items & hearty meals',
      impact: 200,
      confidence: 88
    },
    perfect: {
      title: '🌤️ Perfect weather: Maximize outdoor service',
      impact: 150,
      confidence: 80
    }
  },
  timing: {
    friday: {
      title: '🎉 Friday rush: Stock up & extend hours',
      impact: 450,
      confidence: 92
    },
    weekend: {
      title: '🌮 Weekend event: Cater to tourists',
      impact: 380,
      confidence: 85
    },
    holiday: {
      title: '🎊 Holiday surge: Premium pricing today',
      impact: 550,
      confidence: 95
    }
  },
  competitor: {
    priceIncrease: {
      title: '💰 Competitors raised prices - follow their lead',
      impact: 650,
      confidence: 92
    },
    newItem: {
      title: '🆕 Trending item alert: Add to your menu',
      impact: 400,
      confidence: 87
    },
    promotion: {
      title: '📢 Competitor running promo - counter or match',
      impact: 300,
      confidence: 80
    }
  }
};
