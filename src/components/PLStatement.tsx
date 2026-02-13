import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { generatePL, savePLStatement, exportPLToPDF, exportPLToCSV, PLStatement } from '@/lib/financial/plGenerator';
import { Download, FileText, Table, RefreshCw, TrendingUp, TrendingDown } from 'lucide-react';

export function PLStatementComponent() {
  const { user } = useAuth();
  const [statement, setStatement] = useState<PLStatement | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [period, setPeriod] = useState<'month' | 'quarter' | 'year' | 'custom'>('month');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    // Set default dates based on period
    const today = new Date();
    const end = today.toISOString().split('T')[0];
    let start: string;

    switch (period) {
      case 'month':
        start = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
        break;
      case 'quarter':
        const quarter = Math.floor(today.getMonth() / 3);
        start = new Date(today.getFullYear(), quarter * 3, 1).toISOString().split('T')[0];
        break;
      case 'year':
        start = new Date(today.getFullYear(), 0, 1).toISOString().split('T')[0];
        break;
      default:
        return;
    }

    setStartDate(start);
    setEndDate(end);
  }, [period]);

  async function handleGenerate() {
    if (!user || !startDate || !endDate) return;

    setIsLoading(true);

    try {
      const pl = await generatePL(user.id, startDate, endDate);
      setStatement(pl);
      await savePLStatement(user.id, pl);
    } catch (error) {
      console.error('P&L generation error:', error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Profit & Loss Statement</h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Period</label>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as any)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="month">This Month</option>
              <option value="quarter">This Quarter</option>
              <option value="year">This Year</option>
              <option value="custom">Custom</option>
            </select>
          </div>

          {period === 'custom' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </>
          )}

          <div className="flex items-end">
            <button
              onClick={handleGenerate}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" />
                  <span>Generate P&L</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* P&L Statement Display */}
      {statement && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Financial Summary</h3>
              <p className="text-sm text-gray-600">
                {new Date(statement.period.start).toLocaleDateString()} - {new Date(statement.period.end).toLocaleDateString()}
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => exportPLToPDF(statement, user?.user_metadata?.business_name || 'My Business')}
                className="flex items-center gap-2 px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
              >
                <Download className="w-4 h-4" />
                PDF
              </button>
              <button
                onClick={() => exportPLToCSV(statement)}
                className="flex items-center gap-2 px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
              >
                <Table className="w-4 h-4" />
                CSV
              </button>
            </div>
          </div>

          {/* Revenue */}
          <div className="border-b border-gray-200 pb-4 mb-4">
            <div className="flex justify-between items-center font-semibold text-lg text-gray-900">
              <span>Total Revenue</span>
              <span className="text-green-600">${statement.revenue.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          </div>

          {/* COGS */}
          <div className="border-b border-gray-200 pb-4 mb-4">
            <div className="font-semibold text-gray-900 mb-2">Cost of Goods Sold</div>
            <div className="space-y-1 pl-4">
              <div className="flex justify-between text-gray-700">
                <span>Food Costs</span>
                <span>${statement.cogs.food.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Beverages</span>
                <span>${statement.cogs.beverages.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Supplies</span>
                <span>${statement.cogs.supplies.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between font-semibold text-gray-900 mt-2 pt-2 border-t border-gray-200">
                <span>Total COGS</span>
                <span className="text-red-600">${statement.cogs.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>

          {/* Gross Profit */}
          <div className="border-b border-gray-200 pb-4 mb-4 bg-blue-50 -mx-6 px-6 py-3">
            <div className="flex justify-between items-center font-bold text-lg">
              <span className="flex items-center gap-2">
                Gross Profit
                {statement.grossMargin >= 50 ? (
                  <TrendingUp className="w-5 h-5 text-green-600" />
                ) : (
                  <TrendingDown className="w-5 h-5 text-yellow-600" />
                )}
              </span>
              <div className="text-right">
                <div className={statement.grossProfit >= 0 ? 'text-green-600' : 'text-red-600'}>
                  ${statement.grossProfit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <div className="text-sm font-normal text-gray-600">
                  {statement.grossMargin.toFixed(1)}% margin
                </div>
              </div>
            </div>
          </div>

          {/* Operating Expenses */}
          <div className="border-b border-gray-200 pb-4 mb-4">
            <div className="font-semibold text-gray-900 mb-2">Operating Expenses</div>
            <div className="space-y-1 pl-4">
              <div className="flex justify-between text-gray-700">
                <span>Fuel</span>
                <span>${statement.operatingExpenses.fuel.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Permits & Licenses</span>
                <span>${statement.operatingExpenses.permits.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Insurance</span>
                <span>${statement.operatingExpenses.insurance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Maintenance</span>
                <span>${statement.operatingExpenses.maintenance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Marketing</span>
                <span>${statement.operatingExpenses.marketing.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Utilities</span>
                <span>${statement.operatingExpenses.utilities.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Other</span>
                <span>${statement.operatingExpenses.other.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between font-semibold text-gray-900 mt-2 pt-2 border-t border-gray-200">
                <span>Total Operating Expenses</span>
                <span className="text-red-600">${statement.operatingExpenses.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>

          {/* EBITDA */}
          <div className="border-b border-gray-200 pb-4 mb-4">
            <div className="flex justify-between items-center font-semibold text-lg">
              <span>EBITDA</span>
              <div className="text-right">
                <div className={statement.ebitda >= 0 ? 'text-green-600' : 'text-red-600'}>
                  ${statement.ebitda.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <div className="text-sm font-normal text-gray-600">
                  {statement.ebitdaMargin.toFixed(1)}% margin
                </div>
              </div>
            </div>
          </div>

          {/* Debt Service */}
          <div className="border-b border-gray-200 pb-4 mb-4">
            <div className="flex justify-between text-gray-900">
              <span>Debt Service (Loan Payments)</span>
              <span className="text-red-600">${statement.debtService.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          </div>

          {/* Net Income */}
          <div className="bg-blue-50 -mx-6 px-6 py-4 rounded-b-lg">
            <div className="flex justify-between items-center">
              <span className="text-xl font-bold text-gray-900">Net Income</span>
              <div className="text-right">
                <div className={`text-2xl font-bold ${statement.netIncome >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ${statement.netIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <div className="text-sm text-gray-600">
                  {statement.netMargin.toFixed(1)}% net margin
                </div>
              </div>
            </div>
          </div>

          {/* Insights */}
          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h4 className="font-semibold text-gray-900 mb-2">Key Insights</h4>
            <ul className="space-y-1 text-sm text-gray-700">
              {statement.grossMargin < 50 && (
                <li>⚠️ Gross margin is below 50% - consider reviewing food costs or increasing prices</li>
              )}
              {statement.ebitdaMargin < 15 && (
                <li>⚠️ EBITDA margin is low - look for opportunities to reduce operating expenses</li>
              )}
              {statement.netIncome < 0 && (
                <li>🔴 Net income is negative - urgent review needed with your lender</li>
              )}
              {statement.netMargin > 15 && (
                <li>✅ Strong net margin - you're operating efficiently!</li>
              )}
            </ul>
          </div>
        </div>
      )}

      {!statement && !isLoading && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-12 text-center">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No P&L Statement Generated</h3>
          <p className="text-gray-600 mb-4">
            Select a period and click "Generate P&L" to create your financial statement.
          </p>
        </div>
      )}
    </div>
  );
}
