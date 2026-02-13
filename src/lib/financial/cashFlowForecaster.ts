import { supabase } from '@/lib/supabase';

export interface CashFlowDay {
  date: string;
  projectedRevenue: number;
  projectedExpenses: number;
  scheduledPayments: number;
  netCashFlow: number;
  cumulativeCash: number;
  paymentsDue: ScheduledPayment[];
  confidence: 'high' | 'medium' | 'low';
  dayOfWeek: number;
  hasEvents: boolean;
  weatherFactor: number;
}

interface ScheduledPayment {
  id: string;
  description: string;
  amount: number;
  category: string;
}

export async function forecastCashFlow(
  userId: string,
  days: number = 30
): Promise<CashFlowDay[]> {
  const forecast: CashFlowDay[] = [];

  // Get current cash position
  const { data: currentMetrics } = await supabase
    .from('business_metrics_hourly' as any)
    .select('cash_on_hand')
    .eq('user_id', userId)
    .order('recorded_at', { ascending: false })
    .limit(1)
    .single();

  let cumulativeCash = (currentMetrics as any)?.cash_on_hand || 0;

  // Get historical daily revenue (last 30 days)
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const { data: historicalRevenue } = await supabase
    .from('revenue_scans' as any)
    .select('daily_revenue, scan_date')
    .eq('user_id', userId)
    .gte('scan_date', thirtyDaysAgo.toISOString().split('T')[0])
    .order('scan_date', { ascending: false });

  const avgDailyRevenue = historicalRevenue && historicalRevenue.length > 0
    ? (historicalRevenue as any).reduce((sum: number, r: any) => sum + parseFloat(r.daily_revenue || '0'), 0) / historicalRevenue.length
    : 500; // Default estimate

  // Get historical daily expenses (last 30 days)
  const { data: historicalExpenses } = await supabase
    .from('bank_transactions' as any)
    .select('amount, date')
    .eq('user_id', userId)
    .gte('date', thirtyDaysAgo.toISOString().split('T')[0])
    .order('date', { ascending: false });

  const avgDailyExpenses = historicalExpenses && historicalExpenses.length > 0
    ? (historicalExpenses as any).reduce((sum: number, e: any) => sum + parseFloat(e.amount || '0'), 0) / 30
    : 200; // Default estimate

  // Get scheduled payments
  const endDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  const { data: upcomingPayments } = await supabase
    .from('scheduled_payments' as any)
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'pending')
    .gte('due_date', new Date().toISOString().split('T')[0])
    .lte('due_date', endDate.toISOString().split('T')[0])
    .order('due_date', { ascending: true });

  // Forecast each day
  for (let i = 0; i < days; i++) {
    const date = new Date(Date.now() + i * 24 * 60 * 60 * 1000);
    const dateStr = date.toISOString().split('T')[0];
    const dayOfWeek = date.getDay();

    // Adjust revenue by day of week
    // Weekend (Fri-Sun) typically 30% higher, Monday 20% lower
    let revenueMultiplier = 1.0;
    if (dayOfWeek === 5 || dayOfWeek === 6 || dayOfWeek === 0) {
      revenueMultiplier = 1.3; // Weekend boost
    } else if (dayOfWeek === 1) {
      revenueMultiplier = 0.8; // Monday slower
    }

    const projectedRevenue = avgDailyRevenue * revenueMultiplier;
    const projectedExpenses = avgDailyExpenses;

    // Check for payments due
    const paymentsDue: ScheduledPayment[] = ((upcomingPayments as any) || [])
      .filter((p: any) => p.due_date === dateStr)
      .map((p: any) => ({
        id: p.id,
        description: p.description,
        amount: parseFloat(p.amount),
        category: p.category,
      }));

    const scheduledPayments = paymentsDue.reduce((sum, p) => sum + p.amount, 0);

    const netCashFlow = projectedRevenue - projectedExpenses - scheduledPayments;
    cumulativeCash += netCashFlow;

    // Determine confidence based on how far out we're projecting
    let confidence: 'high' | 'medium' | 'low';
    if (i < 7) {
      confidence = 'high';
    } else if (i < 14) {
      confidence = 'medium';
    } else {
      confidence = 'low';
    }

    forecast.push({
      date: dateStr,
      projectedRevenue,
      projectedExpenses,
      scheduledPayments,
      netCashFlow,
      cumulativeCash,
      paymentsDue,
      confidence,
      dayOfWeek,
      hasEvents: false,
      weatherFactor: 1.0,
    });
  }

  return forecast;
}

export async function saveCashFlowForecast(userId: string, forecast: CashFlowDay[]): Promise<void> {
  const records = forecast.map(day => ({
    user_id: userId,
    forecast_date: day.date,
    projected_revenue: day.projectedRevenue,
    projected_expenses: day.projectedExpenses,
    scheduled_payments: day.scheduledPayments,
    net_cash_flow: day.netCashFlow,
    cumulative_cash: day.cumulativeCash,
    confidence: day.confidence,
    day_of_week: day.dayOfWeek,
    has_events: day.hasEvents,
    weather_factor: day.weatherFactor,
    payments_due: JSON.stringify(day.paymentsDue),
  }));

  // Upsert forecast records
  await (supabase.from('cash_flow_forecasts' as any) as any).upsert(records, {
    onConflict: 'user_id,forecast_date',
  });
}

export async function getScheduledPayments(userId: string) {
  const { data } = await supabase
    .from('scheduled_payments' as any)
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'pending')
    .order('due_date', { ascending: true });

  return data || [];
}

export async function addScheduledPayment(
  userId: string,
  description: string,
  amount: number,
  dueDate: string,
  frequency: string,
  category: string
) {
  await (supabase.from('scheduled_payments' as any) as any).insert({
    user_id: userId,
    description,
    amount,
    due_date: dueDate,
    frequency,
    category,
    status: 'pending',
  });
}

export async function markPaymentPaid(paymentId: string) {
  await (supabase
    .from('scheduled_payments' as any) as any)
    .update({ status: 'paid' } as any)
    .eq('id', paymentId);
}
