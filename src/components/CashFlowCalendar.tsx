import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { forecastCashFlow, saveCashFlowForecast, CashFlowDay } from '@/lib/financial/cashFlowForecaster';
import { RefreshCw, DollarSign, TrendingUp, TrendingDown, AlertCircle, CheckCircle } from 'lucide-react';

export function CashFlowCalendar() {
  const { user } = useAuth();
  const [forecast, setForecast] = useState<CashFlowDay[]>([]);
  const [selectedDay, setSelectedDay] = useState<CashFlowDay | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [forecastDays, setForecastDays] = useState(30);

  useEffect(() => {
    loadForecast();
  }, [user, forecastDays]);

  async function loadForecast() {
    if (!user) return;

    setIsLoading(true);
    try {
      const data = await forecastCashFlow(user.id, forecastDays);
      setForecast(data);
      await saveCashFlowForecast(user.id, data);
    } catch (error) {
      console.error('Failed to load forecast:', error);
    } finally {
      setIsLoading(false);
    }
  }

  function getColor(day: CashFlowDay): string {
    if (day.cumulativeCash < 0) return 'bg-red-100 border-red-500 text-red-900';
    if (day.cumulativeCash < 1000) return 'bg-yellow-100 border-yellow-500 text-yellow-900';
    if (day.cumulativeCash < 3000) return 'bg-blue-100 border-blue-500 text-blue-900';
    return 'bg-green-100 border-green-500 text-green-900';
  }

  function getStatusIcon(day: CashFlowDay) {
    if (day.cumulativeCash < 0) return <AlertCircle className="w-4 h-4 text-red-600" />;
    if (day.cumulativeCash < 1000) return <TrendingDown className="w-4 h-4 text-yellow-600" />;
    if (day.cumulativeCash < 3000) return <TrendingUp className="w-4 h-4 text-blue-600" />;
    return <CheckCircle className="w-4 h-4 text-green-600" />;
  }

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Group forecast into weeks
  const weeks: CashFlowDay[][] = [];
  let currentWeek: CashFlowDay[] = [];

  // Fill in the start of the first week
  const firstDay = forecast.length > 0 ? new Date(forecast[0].date) : new Date();
  const firstDayOfWeek = firstDay.getDay();

  for (let i = 0; i < firstDayOfWeek; i++) {
    currentWeek.push(null as any);
  }

  forecast.forEach((day, index) => {
    currentWeek.push(day);

    if (currentWeek.length === 7 || index === forecast.length - 1) {
      weeks.push([...currentWeek]);
      currentWeek = [];
    }
  });

  // Fill in the end of the last week
  if (currentWeek.length > 0 && currentWeek.length < 7) {
    while (currentWeek.length < 7) {
      currentWeek.push(null as any);
    }
    weeks.push(currentWeek);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Cash Flow Forecast</h2>
            <p className="text-sm text-gray-600">30-day projection based on your historical performance</p>
          </div>

          <div className="flex items-center gap-4">
            <select
              value={forecastDays}
              onChange={(e) => setForecastDays(parseInt(e.target.value))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value={14}>14 Days</option>
              <option value={30}>30 Days</option>
              <option value={60}>60 Days</option>
              <option value={90}>90 Days</option>
            </select>

            <button
              onClick={loadForecast}
              disabled={isLoading}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Summary Stats */}
        {forecast.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-sm font-medium text-gray-600 mb-1">Projected Revenue</div>
              <div className="text-2xl font-bold text-gray-900">
                ${forecast.reduce((sum, day) => sum + day.projectedRevenue, 0).toLocaleString()}
              </div>
            </div>

            <div className="bg-red-50 p-4 rounded-lg">
              <div className="text-sm font-medium text-gray-600 mb-1">Projected Expenses</div>
              <div className="text-2xl font-bold text-gray-900">
                ${forecast.reduce((sum, day) => sum + day.projectedExpenses + day.scheduledPayments, 0).toLocaleString()}
              </div>
            </div>

            <div className={`p-4 rounded-lg ${forecast[forecast.length - 1]?.cumulativeCash >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
              <div className="text-sm font-medium text-gray-600 mb-1">Ending Cash</div>
              <div className="text-2xl font-bold text-gray-900">
                ${forecast[forecast.length - 1]?.cumulativeCash.toLocaleString()}
              </div>
            </div>

            <div className="bg-yellow-50 p-4 rounded-lg">
              <div className="text-sm font-medium text-gray-600 mb-1">Days Below $1K</div>
              <div className="text-2xl font-bold text-gray-900">
                {forecast.filter(day => day.cumulativeCash < 1000 && day.cumulativeCash >= 0).length}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Calendar */}
      {isLoading ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <RefreshCw className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Generating forecast...</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="mb-4">
            {/* Day headers */}
            <div className="grid grid-cols-7 gap-2 mb-2">
              {dayNames.map(day => (
                <div key={day} className="text-center font-semibold text-sm text-gray-600 py-2">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar grid */}
            <div className="space-y-2">
              {weeks.map((week, weekIndex) => (
                <div key={weekIndex} className="grid grid-cols-7 gap-2">
                  {week.map((day, dayIndex) => (
                    <div key={`${weekIndex}-${dayIndex}`}>
                      {day ? (
                        <div
                          className={`
                            p-3 border-2 rounded-lg cursor-pointer transition-all hover:scale-105
                            ${getColor(day)}
                            ${selectedDay?.date === day.date ? 'ring-2 ring-blue-500' : ''}
                          `}
                          onClick={() => setSelectedDay(day)}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <div className="text-sm font-semibold">
                              {new Date(day.date).getDate()}
                            </div>
                            {getStatusIcon(day)}
                          </div>
                          <div className="text-xs font-bold">
                            ${Math.round(day.cumulativeCash).toLocaleString()}
                          </div>
                          {day.paymentsDue.length > 0 && (
                            <div className="text-xs font-bold text-red-600 mt-1">
                              💳 {day.paymentsDue.length}
                            </div>
                          )}
                          {day.confidence === 'low' && (
                            <div className="text-xs text-gray-500 mt-1">~</div>
                          )}
                        </div>
                      ) : (
                        <div className="p-3 bg-gray-50 rounded-lg"></div>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div className="border-t border-gray-200 pt-4 mt-4">
            <h4 className="font-semibold text-sm text-gray-900 mb-2">Cash Position</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-red-100 border border-red-500"></div>
                <span>Negative (Urgent)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-yellow-100 border border-yellow-500"></div>
                <span>&lt;$1K (Warning)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-blue-100 border border-blue-500"></div>
                <span>$1K-$3K (Caution)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-green-100 border border-green-500"></div>
                <span>$3K+ (Healthy)</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Selected Day Details */}
      {selectedDay && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="font-bold text-lg mb-2 text-gray-900">
            {new Date(selectedDay.date).toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div>
              <p className="text-sm text-gray-600">Projected Revenue</p>
              <p className="font-bold text-green-600 text-lg">
                +${selectedDay.projectedRevenue.toFixed(0)}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Projected Expenses</p>
              <p className="font-bold text-red-600 text-lg">
                -${selectedDay.projectedExpenses.toFixed(0)}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Net Cash Flow</p>
              <p className={`font-bold text-lg ${selectedDay.netCashFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {selectedDay.netCashFlow >= 0 ? '+' : ''}${selectedDay.netCashFlow.toFixed(0)}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Ending Cash</p>
              <p className="font-bold text-blue-600 text-lg">
                ${selectedDay.cumulativeCash.toFixed(0)}
              </p>
            </div>
          </div>

          {selectedDay.paymentsDue.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <p className="font-semibold text-red-800 mb-2 flex items-center gap-2">
                <DollarSign className="w-4 h-4" />
                Payments Due: ${selectedDay.scheduledPayments.toFixed(0)}
              </p>
              <div className="space-y-1">
                {selectedDay.paymentsDue.map(payment => (
                  <div key={payment.id} className="text-sm text-red-700 flex justify-between">
                    <span>• {payment.description}</span>
                    <span className="font-semibold">${payment.amount.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between text-xs text-gray-500 border-t border-gray-200 pt-3">
            <span>Confidence: {selectedDay.confidence.toUpperCase()}</span>
            <span>Day of Week: {dayNames[selectedDay.dayOfWeek]}</span>
          </div>

          {selectedDay.cumulativeCash < 0 && (
            <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="font-semibold text-red-800 mb-2">⚠️ Cash Shortfall Alert</p>
              <p className="text-sm text-red-700">
                Your projected cash will be negative on this day. Consider:
              </p>
              <ul className="mt-2 space-y-1 text-sm text-red-700 list-disc list-inside">
                <li>Working additional events or shifts before this date</li>
                <li>Contacting your lender about payment extension options</li>
                <li>Delaying non-essential expenses</li>
              </ul>
            </div>
          )}
        </div>
      )}

      {forecast.length === 0 && !isLoading && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-12 text-center">
          <DollarSign className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Forecast Available</h3>
          <p className="text-gray-600">
            We need some historical data to generate an accurate forecast.
          </p>
        </div>
      )}
    </div>
  );
}
