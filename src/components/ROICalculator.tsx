import { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

interface ROICalculatorProps {
  onNavigateToSignUp?: () => void;
}

// Format number with commas
const formatNumber = (num: number): string => {
  return num.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

export default function ROICalculator({ onNavigateToSignUp }: ROICalculatorProps) {
  const navigate = useNavigate();
  const [currentRevenue, setCurrentRevenue] = useState(15000);
  const [fuelCost, setFuelCost] = useState(800);
  const [planningHours, setPlanningHours] = useState(10);
  const [showResults, setShowResults] = useState(false);

  const handleCalculate = useCallback(() => {
    setShowResults(true);
    // Smooth scroll to results
    setTimeout(() => {
      document.getElementById('roi-results')?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest'
      });
    }, 100);
  }, []);

  const handleApplyNow = useCallback(() => {
    if (onNavigateToSignUp) {
      onNavigateToSignUp();
    } else {
      navigate('/signup');
    }
  }, [onNavigateToSignUp, navigate]);

  // Memoize calculations - only recalculate when inputs change
  const calculations = useMemo(() => {
    // Realistic calculations based on 60-day operator results
    const revenueIncrease = currentRevenue * 0.11; // 11% increase (conservative, proven)
    const fuelSavings = fuelCost * 0.20; // 20% fuel savings (realistic)
    const timeSavedMonthly = planningHours * 3; // ~75% time saved
    const timeSavedValue = timeSavedMonthly * 75; // $75/hour value

    const totalBenefit = revenueIncrease + fuelSavings + timeSavedValue;
    const planCost = 297; // Busy Operator plan
    const roi = ((totalBenefit - planCost) / planCost * 100).toFixed(0);

    return {
      revenueIncrease,
      fuelSavings,
      timeSavedMonthly,
      timeSavedValue,
      totalBenefit,
      roi,
    };
  }, [currentRevenue, fuelCost, planningHours]);

  const { revenueIncrease, fuelSavings, timeSavedMonthly, timeSavedValue, totalBenefit, roi } = calculations;

  return (
    <section className="py-20 px-4 bg-gradient-to-b from-orange-50 via-orange-100 to-orange-50">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-4xl sm:text-5xl font-black text-gray-900 mb-4">
          Calculate Your Potential Profit Increase
        </h2>
        <p className="text-xl text-gray-600 mb-12">
          See realistic projections for YOUR truck after 60 days
        </p>

        <div className="bg-white rounded-2xl shadow-2xl p-8 sm:p-12">
          {/* Input Section */}
          <div className="space-y-8 mb-8">
            <div>
              <label className="block text-left font-semibold text-gray-800 mb-3 text-lg">
                Current Monthly Revenue
              </label>
              <input
                type="number"
                value={currentRevenue}
                onChange={(e) => setCurrentRevenue(Number(e.target.value))}
                min="0"
                step="1000"
                className="w-full px-6 py-4 text-lg sm:text-xl border-2 border-gray-300 rounded-xl focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200 transition-all"
                placeholder="15000"
              />
            </div>

            <div>
              <label className="block text-left font-semibold text-gray-800 mb-3 text-lg">
                Average Fuel Cost/Month
              </label>
              <input
                type="number"
                value={fuelCost}
                onChange={(e) => setFuelCost(Number(e.target.value))}
                min="0"
                step="100"
                className="w-full px-6 py-4 text-lg sm:text-xl border-2 border-gray-300 rounded-xl focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200 transition-all"
                placeholder="800"
              />
            </div>

            <div>
              <label className="block text-left font-semibold text-gray-800 mb-3 text-lg">
                Hours Spent Planning Routes/Week
              </label>
              <input
                type="number"
                value={planningHours}
                onChange={(e) => setPlanningHours(Number(e.target.value))}
                min="0"
                step="1"
                className="w-full px-6 py-4 text-lg sm:text-xl border-2 border-gray-300 rounded-xl focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200 transition-all"
                placeholder="10"
              />
            </div>

            <button
              onClick={handleCalculate}
              className="w-full bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-700 hover:to-orange-600 text-white font-bold py-5 px-8 rounded-xl text-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              Calculate My ROI
            </button>
          </div>

          {/* Results Section */}
          {showResults && (
            <div id="roi-results" className="pt-8 border-t-2 border-gray-200 animate-fadeIn">
              <h3 className="text-2xl font-black text-gray-900 mb-8">
                Your Projected Results with ON1ON
              </h3>

              {/* Highlight Card - Additional Revenue */}
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 border-2 border-orange-500 rounded-xl p-6 mb-4">
                <div className="text-sm text-gray-600 mb-2">Additional Monthly Revenue</div>
                <div className="text-4xl sm:text-5xl font-black text-orange-600 mb-2">
                  ${formatNumber(revenueIncrease)}
                </div>
                <div className="text-sm text-gray-500">From better location intelligence</div>
              </div>

              {/* Fuel Savings */}
              <div className="bg-gray-50 rounded-xl p-6 mb-4">
                <div className="text-sm text-gray-600 mb-2">Monthly Fuel Savings</div>
                <div className="text-3xl sm:text-4xl font-black text-orange-600 mb-2">
                  ${fuelSavings.toFixed(0)}
                </div>
                <div className="text-sm text-gray-500">From optimized routing</div>
              </div>

              {/* Time Saved */}
              <div className="bg-gray-50 rounded-xl p-6 mb-6">
                <div className="text-sm text-gray-600 mb-2">Time Saved per Month</div>
                <div className="text-3xl sm:text-4xl font-black text-orange-600 mb-2">
                  {timeSavedMonthly.toFixed(0)} hours
                </div>
                <div className="text-sm text-gray-500">
                  Worth ${timeSavedValue.toFixed(0)} at $75/hr
                </div>
              </div>

              {/* Total Benefit */}
              <div className="bg-gradient-to-br from-orange-600 to-orange-500 text-white rounded-2xl p-8 text-center mb-6 shadow-xl">
                <div className="text-sm opacity-90 mb-2">Total Monthly Benefit</div>
                <div className="text-5xl sm:text-6xl font-black mb-3">
                  ${formatNumber(totalBenefit)}
                </div>
                <div className="text-sm opacity-90">
                  ROI: {roi}% on $147/month
                </div>
              </div>

              {/* CTA Button */}
              <button
                onClick={handleApplyNow}
                className="w-full bg-gradient-to-r from-gray-900 to-gray-800 hover:from-black hover:to-gray-900 text-white font-bold py-5 px-8 rounded-xl text-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                Apply Now to Lock This In →
              </button>

              <p className="text-sm text-gray-500 mt-4">
                Based on realistic 60-day results from actual Vegas food truck operators
              </p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
      `}</style>
    </section>
  );
}
