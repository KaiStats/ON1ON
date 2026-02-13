import { useEffect, useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Clock, Target } from 'lucide-react';
import { getPredictionStats, calculateSystemROI, getCalibrationCurve, PredictionStats } from '../lib/predictionAccuracyService';

export default function PredictionAccuracyDashboard() {
  const [stats, setStats] = useState<PredictionStats | null>(null);
  const [roi, setROI] = useState<any>(null);
  const [calibration, setCalibration] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    try {
      const [statsData, roiData, calibrationData] = await Promise.all([
        getPredictionStats(90),
        calculateSystemROI(12),
        getCalibrationCurve()
      ]);

      setStats(statsData);
      setROI(roiData);
      setCalibration(calibrationData);
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading prediction accuracy data...</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
          <p className="text-gray-600">No prediction data available yet.</p>
          <p className="text-sm text-gray-500 mt-2">
            Data will appear once predictions have been made and verified.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Early Warning System Performance
          </h1>
          <p className="text-lg text-gray-600">
            Real-time accuracy metrics and intervention effectiveness tracking
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Last 90 days • {stats.totalPredictions} predictions • {stats.totalInterventions} interventions
          </p>
        </div>

        {/* Top Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <MetricCard
            title="Prediction Accuracy"
            value={`${(stats.accuracy * 100).toFixed(1)}%`}
            subtitle="Of flagged operators, % that actually defaulted"
            trend={stats.accuracyTrend}
            target={90}
            currentValue={stats.accuracy * 100}
            icon={Target}
            color="blue"
          />

          <MetricCard
            title="Intervention Success Rate"
            value={`${(stats.interventionSuccess * 100).toFixed(1)}%`}
            subtitle="Flagged operators who avoided default"
            trend={stats.interventionTrend}
            target={75}
            currentValue={stats.interventionSuccess * 100}
            icon={CheckCircle}
            color="green"
          />

          <MetricCard
            title="Early Warning Lead Time"
            value={`${Math.round(stats.avgLeadTime)} days`}
            subtitle="Average advance notice before default"
            trend={stats.leadTimeTrend}
            target={60}
            currentValue={stats.avgLeadTime}
            icon={Clock}
            color="purple"
          />
        </div>

        {/* ROI Card */}
        {roi && (
          <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg shadow-lg p-8 mb-8 text-white">
            <h2 className="text-2xl font-bold mb-4">System ROI (Last 12 Months)</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div>
                <div className="text-3xl font-bold">{roi.trucksSaved}</div>
                <div className="text-blue-200 text-sm">Defaults Prevented</div>
              </div>
              <div>
                <div className="text-3xl font-bold">${(roi.costAvoidance / 1000000).toFixed(1)}M</div>
                <div className="text-blue-200 text-sm">Cost Avoidance</div>
              </div>
              <div>
                <div className="text-3xl font-bold">${(roi.revenueRecovered / 1000000).toFixed(1)}M</div>
                <div className="text-blue-200 text-sm">Revenue Recovered</div>
              </div>
              <div>
                <div className="text-3xl font-bold">{roi.roi.toFixed(0)}x</div>
                <div className="text-blue-200 text-sm">Return on Investment</div>
              </div>
            </div>
          </div>
        )}

        {/* Confusion Matrix */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold mb-4">Prediction Matrix (Last 90 Days)</h2>
          <p className="text-gray-600 mb-6">
            Shows exactly how accurate our predictions are across all scenarios
          </p>

          <ConfusionMatrix matrix={stats.confusionMatrix} />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-green-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-green-700">{stats.confusionMatrix.truePositives}</div>
              <div className="text-sm text-green-600">True Positives</div>
              <div className="text-xs text-gray-500 mt-1">Predicted default, they defaulted</div>
            </div>
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-blue-700">{stats.confusionMatrix.trueNegatives}</div>
              <div className="text-sm text-blue-600">True Negatives</div>
              <div className="text-xs text-gray-500 mt-1">Predicted safe, stayed safe</div>
            </div>
            <div className="bg-yellow-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-yellow-700">{stats.confusionMatrix.falsePositives}</div>
              <div className="text-sm text-yellow-600">False Positives</div>
              <div className="text-xs text-gray-500 mt-1">Predicted default, didn't default</div>
            </div>
            <div className="bg-red-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-red-700">{stats.confusionMatrix.falseNegatives}</div>
              <div className="text-sm text-red-600">False Negatives</div>
              <div className="text-xs text-gray-500 mt-1">Predicted safe, actually defaulted</div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t">
            <div>
              <div className="text-sm text-gray-500">Precision</div>
              <div className="text-xl font-bold">{(stats.confusionMatrix.precision * 100).toFixed(1)}%</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Recall</div>
              <div className="text-xl font-bold">{(stats.confusionMatrix.recall * 100).toFixed(1)}%</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">F1 Score</div>
              <div className="text-xl font-bold">{(stats.confusionMatrix.f1Score * 100).toFixed(1)}%</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">False Alarm Rate</div>
              <div className="text-xl font-bold">{(stats.confusionMatrix.falseAlarmRate * 100).toFixed(1)}%</div>
            </div>
          </div>
        </div>

        {/* Calibration Curve */}
        {calibration && calibration.bins.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <h2 className="text-2xl font-bold mb-4">Calibration Curve</h2>
            <p className="text-gray-600 mb-6">
              Shows how well predicted risk scores match actual default rates
            </p>

            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={calibration.bins}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="predicted_rate" label={{ value: 'Predicted Risk Score', position: 'insideBottom', offset: -5 }} />
                <YAxis label={{ value: 'Actual Default Rate (%)', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="actual_rate" stroke="#3b82f6" strokeWidth={2} name="Actual" />
                <Line type="monotone" dataKey="predicted_rate" stroke="#10b981" strokeWidth={2} strokeDasharray="5 5" name="Perfect Calibration" />
              </LineChart>
            </ResponsiveContainer>

            <div className="mt-4 flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <div className="text-sm text-gray-600">Calibration Error</div>
                <div className="text-2xl font-bold">{calibration.calibrationError.toFixed(2)}%</div>
              </div>
              <div className="text-sm text-gray-500">
                {calibration.calibrationError < 5
                  ? '✓ Excellent calibration (< 5% error)'
                  : calibration.calibrationError < 10
                  ? '○ Good calibration (< 10% error)'
                  : '⚠ Needs improvement (> 10% error)'}
              </div>
            </div>
          </div>
        )}

        {/* Accuracy Trend */}
        {stats.accuracyHistory.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <h2 className="text-2xl font-bold mb-4">Accuracy Improvement Over Time</h2>
            <p className="text-gray-600 mb-6">
              System gets smarter every month as it learns from real outcomes
            </p>

            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={stats.accuracyHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis domain={[0, 100]} label={{ value: 'Percentage', angle: -90, position: 'insideLeft' }} />
                <Tooltip formatter={(value: any) => `${value.toFixed(1)}%`} />
                <Legend />
                <Line type="monotone" dataKey={(d) => d.accuracy * 100} stroke="#3b82f6" strokeWidth={2} name="Accuracy" />
                <Line type="monotone" dataKey={(d) => d.precision * 100} stroke="#10b981" strokeWidth={2} name="Precision" />
                <Line type="monotone" dataKey={(d) => d.recall * 100} stroke="#f59e0b" strokeWidth={2} name="Recall" />
                <Line type="monotone" dataKey={(d) => d.intervention_success * 100} stroke="#8b5cf6" strokeWidth={2} name="Intervention Success" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Recent Successes */}
        {stats.recentSaves.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-4">Recent Success Stories</h2>
            <p className="text-gray-600 mb-6">
              Real examples of operators who avoided default through early intervention
            </p>

            <div className="space-y-4">
              {stats.recentSaves.map((save) => (
                <CaseStudyCard key={save.id} caseStudy={save} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface MetricCardProps {
  title: string;
  value: string;
  subtitle: string;
  trend: number;
  target: number;
  currentValue: number;
  icon: any;
  color: 'blue' | 'green' | 'purple';
}

function MetricCard({ title, value, subtitle, trend, target, currentValue, icon: Icon, color }: MetricCardProps) {
  const colorClasses = {
    blue: 'bg-blue-600 text-blue-600 bg-blue-50',
    green: 'bg-green-600 text-green-600 bg-green-50',
    purple: 'bg-purple-600 text-purple-600 bg-purple-50'
  };

  const metTarget = currentValue >= target;

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center mb-2">
            <div className={`p-2 rounded-lg ${colorClasses[color].split(' ')[2]} mr-3`}>
              <Icon className={`h-5 w-5 ${colorClasses[color].split(' ')[1]}`} />
            </div>
            <h3 className="text-sm font-medium text-gray-500">{title}</h3>
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-1">{value}</div>
          <p className="text-sm text-gray-500">{subtitle}</p>

          {/* Target indicator */}
          <div className="mt-3 flex items-center">
            <div className="flex-1">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>Target: {target}{title.includes('Lead Time') ? '+ days' : '%'}</span>
                <span className={metTarget ? 'text-green-600 font-medium' : 'text-yellow-600'}>
                  {metTarget ? '✓ Target met' : '○ Improving'}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all ${
                    metTarget ? 'bg-green-500' : 'bg-yellow-500'
                  }`}
                  style={{ width: `${Math.min(100, (currentValue / target) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Trend */}
        {trend !== 0 && (
          <div className={`flex items-center ml-4 ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {trend > 0 ? (
              <TrendingUp className="h-5 w-5 mr-1" />
            ) : (
              <TrendingDown className="h-5 w-5 mr-1" />
            )}
            <span className="text-sm font-medium">
              {Math.abs(trend * 100).toFixed(1)}%
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function ConfusionMatrix({ matrix }: { matrix: any }) {
  const total = matrix.truePositives + matrix.trueNegatives + matrix.falsePositives + matrix.falseNegatives;

  return (
    <div className="grid grid-cols-2 gap-4 max-w-2xl mx-auto">
      <div className="text-center">
        <div className="text-sm font-medium text-gray-500 mb-2">Predicted: Will Default</div>
      </div>
      <div className="text-center">
        <div className="text-sm font-medium text-gray-500 mb-2">Predicted: Will Stay Safe</div>
      </div>

      {/* Actually defaulted row */}
      <div className="bg-green-100 border-2 border-green-500 rounded-lg p-6 text-center">
        <div className="text-4xl font-bold text-green-700">{matrix.truePositives}</div>
        <div className="text-sm text-green-600 mt-2">True Positive</div>
        <div className="text-xs text-gray-500 mt-1">
          {((matrix.truePositives / total) * 100).toFixed(1)}% of all predictions
        </div>
      </div>
      <div className="bg-red-100 border-2 border-red-500 rounded-lg p-6 text-center">
        <div className="text-4xl font-bold text-red-700">{matrix.falseNegatives}</div>
        <div className="text-sm text-red-600 mt-2">False Negative</div>
        <div className="text-xs text-gray-500 mt-1">
          {((matrix.falseNegatives / total) * 100).toFixed(1)}% of all predictions
        </div>
      </div>

      {/* Stayed safe row */}
      <div className="bg-yellow-100 border-2 border-yellow-500 rounded-lg p-6 text-center">
        <div className="text-4xl font-bold text-yellow-700">{matrix.falsePositives}</div>
        <div className="text-sm text-yellow-600 mt-2">False Positive</div>
        <div className="text-xs text-gray-500 mt-1">
          {((matrix.falsePositives / total) * 100).toFixed(1)}% of all predictions
        </div>
      </div>
      <div className="bg-blue-100 border-2 border-blue-500 rounded-lg p-6 text-center">
        <div className="text-4xl font-bold text-blue-700">{matrix.trueNegatives}</div>
        <div className="text-sm text-blue-600 mt-2">True Negative</div>
        <div className="text-xs text-gray-500 mt-1">
          {((matrix.trueNegatives / total) * 100).toFixed(1)}% of all predictions
        </div>
      </div>

      <div className="col-span-2 text-center text-xs text-gray-500 mt-2">
        <div className="font-medium">Actual Outcome</div>
        <div className="mt-1">Top row: Actually defaulted • Bottom row: Stayed safe</div>
      </div>
    </div>
  );
}

function CaseStudyCard({ caseStudy }: { caseStudy: any }) {
  const flaggedDate = new Date(caseStudy.flaggedDate);
  const outcomeDate = new Date(caseStudy.outcomeDate);

  return (
    <div className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{caseStudy.truckName}</h3>
          <div className="flex items-center mt-1 text-sm text-gray-500">
            <span>Flagged: {flaggedDate.toLocaleDateString()}</span>
            <span className="mx-2">•</span>
            <span className="font-medium text-orange-600">Risk Score: {caseStudy.riskScore}/100</span>
            <span className="mx-2">•</span>
            <span className="text-blue-600">{caseStudy.leadTimeDays} days lead time</span>
          </div>
        </div>
        <div className="text-right">
          <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
            <CheckCircle className="h-4 w-4 mr-1" />
            Default Prevented
          </div>
        </div>
      </div>

      <p className="text-gray-700 mb-4">{caseStudy.story}</p>

      <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200">
        <div>
          <div className="text-sm text-gray-500">Actions Completed</div>
          <div className="text-xl font-bold text-gray-900">{caseStudy.actionsCompleted}</div>
        </div>
        <div>
          <div className="text-sm text-gray-500">Revenue Gained/Week</div>
          <div className="text-xl font-bold text-green-600">+${caseStudy.revenueGained.toLocaleString()}</div>
        </div>
        <div>
          <div className="text-sm text-gray-500">Total Value Saved</div>
          <div className="text-xl font-bold text-blue-600">${(caseStudy.savedAmount / 1000).toFixed(0)}K</div>
        </div>
      </div>
    </div>
  );
}
