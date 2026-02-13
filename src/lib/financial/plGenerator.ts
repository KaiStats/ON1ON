import { supabase } from '@/lib/supabase';

export interface PLStatement {
  period: {
    start: string;
    end: string;
  };
  revenue: {
    total: number;
    bySource: {
      pos: number;
      cash: number;
      catering: number;
    };
  };
  cogs: {
    total: number;
    food: number;
    beverages: number;
    supplies: number;
  };
  grossProfit: number;
  grossMargin: number;
  operatingExpenses: {
    total: number;
    fuel: number;
    permits: number;
    insurance: number;
    maintenance: number;
    marketing: number;
    utilities: number;
    other: number;
  };
  ebitda: number;
  ebitdaMargin: number;
  debtService: number;
  netIncome: number;
  netMargin: number;
}

function sumByCategory(transactions: any[], category: string): number {
  return transactions
    .filter(t => t.categorized_as === category)
    .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
}

export async function generatePL(
  userId: string,
  startDate: string,
  endDate: string
): Promise<PLStatement> {
  // Get revenue (from revenue_scans and manual entries)
  const { data: revenueData, error: revenueError } = await supabase
    .from('revenue_scans' as any)
    .select('daily_revenue, revenue_source')
    .eq('user_id', userId)
    .gte('scan_date', startDate)
    .lte('scan_date', endDate);

  if (revenueError) {
    console.error('Revenue fetch error:', revenueError);
  }

  const totalRevenue = (revenueData as any)?.reduce((sum: number, r: any) => sum + parseFloat(r.daily_revenue || 0), 0) || 0;

  // Get expenses (from bank transactions)
  const { data: expenses, error: expenseError } = await supabase
    .from('bank_transactions' as any)
    .select('amount, categorized_as, category')
    .eq('user_id', userId)
    .gte('date', startDate)
    .lte('date', endDate);

  if (expenseError) {
    console.error('Expense fetch error:', expenseError);
  }

  const transactions = (expenses as any) || [];

  // Calculate COGS (Cost of Goods Sold)
  const cogs = {
    food: sumByCategory(transactions, 'Food Costs'),
    beverages: sumByCategory(transactions, 'Beverages'),
    supplies: sumByCategory(transactions, 'Supplies'),
    total: 0,
  };
  cogs.total = cogs.food + cogs.beverages + cogs.supplies;

  // Calculate Operating Expenses
  const opex = {
    fuel: sumByCategory(transactions, 'Fuel'),
    permits: sumByCategory(transactions, 'Permits & Licenses'),
    insurance: sumByCategory(transactions, 'Insurance'),
    maintenance: sumByCategory(transactions, 'Maintenance'),
    marketing: sumByCategory(transactions, 'Marketing'),
    utilities: sumByCategory(transactions, 'Utilities'),
    other: transactions
      .filter(t => !['Food Costs', 'Beverages', 'Supplies', 'Fuel', 'Permits & Licenses', 'Insurance', 'Maintenance', 'Marketing', 'Utilities', 'Loan Payment'].includes(t.categorized_as || ''))
      .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0),
    total: 0,
  };
  opex.total = opex.fuel + opex.permits + opex.insurance + opex.maintenance + opex.marketing + opex.utilities + opex.other;

  // Calculate profitability metrics
  const grossProfit = totalRevenue - cogs.total;
  const grossMargin = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;

  const ebitda = grossProfit - opex.total;
  const ebitdaMargin = totalRevenue > 0 ? (ebitda / totalRevenue) * 100 : 0;

  const debtService = sumByCategory(transactions, 'Loan Payment');
  const netIncome = ebitda - debtService;
  const netMargin = totalRevenue > 0 ? (netIncome / totalRevenue) * 100 : 0;

  return {
    period: { start: startDate, end: endDate },
    revenue: {
      total: totalRevenue,
      bySource: {
        pos: totalRevenue,
        cash: 0,
        catering: 0,
      }
    },
    cogs,
    grossProfit,
    grossMargin,
    operatingExpenses: opex,
    ebitda,
    ebitdaMargin,
    debtService,
    netIncome,
    netMargin,
  };
}

export async function savePLStatement(userId: string, statement: PLStatement): Promise<void> {
  await supabase.from('pl_statements').insert({
    user_id: userId,
    period_start: statement.period.start,
    period_end: statement.period.end,
    total_revenue: statement.revenue.total,
    cogs_total: statement.cogs.total,
    cogs_food: statement.cogs.food,
    cogs_beverages: statement.cogs.beverages,
    cogs_supplies: statement.cogs.supplies,
    gross_profit: statement.grossProfit,
    gross_margin: statement.grossMargin,
    opex_total: statement.operatingExpenses.total,
    opex_fuel: statement.operatingExpenses.fuel,
    opex_permits: statement.operatingExpenses.permits,
    opex_insurance: statement.operatingExpenses.insurance,
    opex_maintenance: statement.operatingExpenses.maintenance,
    opex_marketing: statement.operatingExpenses.marketing,
    opex_utilities: statement.operatingExpenses.utilities,
    opex_other: statement.operatingExpenses.other,
    ebitda: statement.ebitda,
    ebitda_margin: statement.ebitdaMargin,
    debt_service: statement.debtService,
    net_income: statement.netIncome,
    net_margin: statement.netMargin,
  });
}

export function exportPLToPDF(statement: PLStatement, businessName: string): void {
  // Simple implementation - in production, use jsPDF or similar
  const content = `
PROFIT & LOSS STATEMENT
${businessName}
${new Date(statement.period.start).toLocaleDateString()} - ${new Date(statement.period.end).toLocaleDateString()}

REVENUE
Total Revenue                           $${statement.revenue.total.toLocaleString()}

COST OF GOODS SOLD
  Food Costs                            $${statement.cogs.food.toLocaleString()}
  Beverages                             $${statement.cogs.beverages.toLocaleString()}
  Supplies                              $${statement.cogs.supplies.toLocaleString()}
  Total COGS                            $${statement.cogs.total.toLocaleString()}

GROSS PROFIT                            $${statement.grossProfit.toLocaleString()} (${statement.grossMargin.toFixed(1)}%)

OPERATING EXPENSES
  Fuel                                  $${statement.operatingExpenses.fuel.toLocaleString()}
  Permits & Licenses                    $${statement.operatingExpenses.permits.toLocaleString()}
  Insurance                             $${statement.operatingExpenses.insurance.toLocaleString()}
  Maintenance                           $${statement.operatingExpenses.maintenance.toLocaleString()}
  Marketing                             $${statement.operatingExpenses.marketing.toLocaleString()}
  Utilities                             $${statement.operatingExpenses.utilities.toLocaleString()}
  Other                                 $${statement.operatingExpenses.other.toLocaleString()}
  Total Operating Expenses              $${statement.operatingExpenses.total.toLocaleString()}

EBITDA                                  $${statement.ebitda.toLocaleString()} (${statement.ebitdaMargin.toFixed(1)}%)

DEBT SERVICE
  Loan Payments                         $${statement.debtService.toLocaleString()}

NET INCOME                              $${statement.netIncome.toLocaleString()} (${statement.netMargin.toFixed(1)}%)
`;

  // Create downloadable text file
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `PL_Statement_${statement.period.start}_to_${statement.period.end}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportPLToCSV(statement: PLStatement): void {
  const csv = `Category,Subcategory,Amount
Revenue,Total Revenue,${statement.revenue.total}
COGS,Food Costs,${statement.cogs.food}
COGS,Beverages,${statement.cogs.beverages}
COGS,Supplies,${statement.cogs.supplies}
COGS,Total,${statement.cogs.total}
Gross Profit,,${statement.grossProfit}
Operating Expenses,Fuel,${statement.operatingExpenses.fuel}
Operating Expenses,Permits,${statement.operatingExpenses.permits}
Operating Expenses,Insurance,${statement.operatingExpenses.insurance}
Operating Expenses,Maintenance,${statement.operatingExpenses.maintenance}
Operating Expenses,Marketing,${statement.operatingExpenses.marketing}
Operating Expenses,Utilities,${statement.operatingExpenses.utilities}
Operating Expenses,Other,${statement.operatingExpenses.other}
Operating Expenses,Total,${statement.operatingExpenses.total}
EBITDA,,${statement.ebitda}
Debt Service,,${statement.debtService}
Net Income,,${statement.netIncome}`;

  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `PL_Statement_${statement.period.start}_to_${statement.period.end}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
