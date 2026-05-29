import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Target,
  TrendingUp,
  CheckCircle,
  Clock,
  DollarSign,
  Plus,
  ChevronDown,
  ChevronUp,
  Award,
  BarChart3,
  ArrowRight,
  Sparkles,
  Calculator,
} from 'lucide-react';

interface Outcome {
  id: string;
  recommendation: string;
  predictedGain: number;
  actualGain: number;
  date: string;
  category: string;
}

interface TrackedRecommendation {
  id: string;
  title: string;
  status: 'implemented' | 'in_progress' | 'pending';
  implementedDate: string | null;
  predictedImpact: number;
  actualImpact: number | null;
}

interface Goal {
  id: string;
  title: string;
  target: number;
  current: number;
  unit: string;
  deadline: string;
}

const successRateData = [
  { month: 'Jan', rate: 62 },
  { month: 'Feb', rate: 68 },
  { month: 'Mar', rate: 71 },
  { month: 'Apr', rate: 75 },
  { month: 'May', rate: 79 },
  { month: 'Jun', rate: 83 },
];

const outcomes: Outcome[] = [
  { id: '1', recommendation: 'Add combo meals', predictedGain: 450, actualGain: 520, date: '2025-06-01', category: 'Menu' },
  { id: '2', recommendation: 'Relocate to Arts District Wed', predictedGain: 300, actualGain: 280, date: '2025-05-28', category: 'Location' },
  { id: '3', recommendation: 'Raise taco price $1', predictedGain: 200, actualGain: 190, date: '2025-05-20', category: 'Pricing' },
  { id: '4', recommendation: 'Add vegetarian option', predictedGain: 350, actualGain: 410, date: '2025-05-15', category: 'Menu' },
  { id: '5', recommendation: 'Evening shift at Strip', predictedGain: 500, actualGain: 480, date: '2025-05-10', category: 'Schedule' },
];

const recommendations: TrackedRecommendation[] = [
  { id: '1', title: 'Launch catering menu', status: 'implemented', implementedDate: '2025-06-10', predictedImpact: 800, actualImpact: 920 },
  { id: '2', title: 'Social media promo Fridays', status: 'implemented', implementedDate: '2025-06-05', predictedImpact: 250, actualImpact: 310 },
  { id: '3', title: 'Partner with hotel concierge', status: 'in_progress', implementedDate: null, predictedImpact: 600, actualImpact: null },
  { id: '4', title: 'Add breakfast menu', status: 'pending', implementedDate: null, predictedImpact: 450, actualImpact: null },
  { id: '5', title: 'Loyalty punch card system', status: 'pending', implementedDate: null, predictedImpact: 300, actualImpact: null },
];

const goals: Goal[] = [
  { id: '1', title: 'Monthly Revenue', target: 15000, current: 12800, unit: '$', deadline: '2025-07-31' },
  { id: '2', title: 'Avg Ticket Size', target: 18, current: 15.50, unit: '$', deadline: '2025-08-15' },
  { id: '3', title: 'Weekly Customers', target: 500, current: 420, unit: '', deadline: '2025-07-15' },
];

export default function TrackResultsPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ recommendation: '', predicted: '', actual: '', category: 'Menu' });
  const [expandedCard, setExpandedCard] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 max-w-md text-center">
            <Target className="w-16 h-16 text-orange-400 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Sign In Required</h1>
            <p className="text-gray-600 mb-6">Track your results and measure the impact of AI recommendations.</p>
            <button onClick={() => navigate('/login')} className="px-6 py-3 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors">
              Sign In
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const totalSaved = outcomes.reduce((sum, o) => sum + o.actualGain, 0);
  const avgAccuracy = outcomes.length > 0
    ? Math.round(outcomes.reduce((sum, o) => sum + (Math.min(o.actualGain, o.predictedGain) / Math.max(o.actualGain, o.predictedGain) * 100), 0) / outcomes.length)
    : 0;
  const implementedCount = recommendations.filter((r) => r.status === 'implemented').length;

  const statusIcon = (status: string) => {
    if (status === 'implemented') return <CheckCircle className="w-4 h-4 text-green-500" />;
    if (status === 'in_progress') return <Clock className="w-4 h-4 text-amber-500" />;
    return <Clock className="w-4 h-4 text-gray-400" />;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowForm(false);
    setFormData({ recommendation: '', predicted: '', actual: '', category: 'Menu' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Track Results</h1>
            <p className="text-gray-500 mt-1">Measure outcomes, track recommendations, and set goals</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Record Outcome
          </button>
        </div>

        {/* Record Outcome Form */}
        {showForm && (
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Record Actual vs. Predicted Outcome</h3>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm text-gray-600 mb-1">Recommendation</label>
                <input
                  type="text"
                  value={formData.recommendation}
                  onChange={(e) => setFormData({ ...formData, recommendation: e.target.value })}
                  placeholder="e.g., Add combo meals"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Predicted Weekly Gain ($)</label>
                <input
                  type="number"
                  value={formData.predicted}
                  onChange={(e) => setFormData({ ...formData, predicted: e.target.value })}
                  placeholder="450"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Actual Weekly Gain ($)</label>
                <input
                  type="number"
                  value={formData.actual}
                  onChange={(e) => setFormData({ ...formData, actual: e.target.value })}
                  placeholder="520"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option>Menu</option>
                  <option>Pricing</option>
                  <option>Location</option>
                  <option>Schedule</option>
                  <option>Marketing</option>
                </select>
              </div>
              <div className="flex items-end">
                <button type="submit" className="px-6 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors">
                  Save Outcome
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <Calculator className="w-5 h-5 text-green-500" />
              <span className="text-sm text-gray-500">Total $ Saved</span>
            </div>
            <p className="text-2xl font-bold text-green-600">${totalSaved.toLocaleString()}/wk</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-5 h-5 text-orange-500" />
              <span className="text-sm text-gray-500">Prediction Accuracy</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{avgAccuracy}%</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-5 h-5 text-blue-500" />
              <span className="text-sm text-gray-500">Implemented</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{implementedCount}/{recommendations.length}</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-5 h-5 text-amber-500" />
              <span className="text-sm text-gray-500">Annual Savings Est.</span>
            </div>
            <p className="text-2xl font-bold text-amber-600">${(totalSaved * 52).toLocaleString()}</p>
          </div>
        </div>

        {/* Success Rate Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-orange-500" />
            Success Rate Over Time
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={successRateData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} />
              <YAxis stroke="#9ca3af" fontSize={12} domain={[50, 100]} tickFormatter={(v) => `${v}%`} />
              <Tooltip  />
              <Line type="monotone" dataKey="rate" stroke="#f97316" strokeWidth={2} dot={{ fill: '#f97316', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Before/After Comparison Cards */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-orange-500" />
            Before / After Comparisons
          </h2>
          <div className="space-y-3">
            {outcomes.map((o) => (
              <div
                key={o.id}
                className="border border-gray-100 rounded-lg overflow-hidden"
              >
                <button
                  className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
                  onClick={() => setExpandedCard(expandedCard === o.id ? null : o.id)}
                >
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-0.5 bg-orange-50 text-orange-700 text-xs rounded-full font-medium">{o.category}</span>
                    <span className="font-medium text-gray-900">{o.recommendation}</span>
                  </div>
                  {expandedCard === o.id ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                </button>
                {expandedCard === o.id && (
                  <div className="px-4 pb-4 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-gray-50 pt-4">
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">Predicted</p>
                      <p className="text-lg font-bold text-gray-700">+${o.predictedGain}/wk</p>
                    </div>
                    <div className="flex items-center justify-center">
                      <ArrowRight className="w-5 h-5 text-orange-400" />
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">Actual</p>
                      <p className="text-lg font-bold text-green-600">+${o.actualGain}/wk</p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Recommendations Tracker */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-orange-500" />
            Implemented Recommendations
          </h2>
          <div className="space-y-3">
            {recommendations.map((rec) => (
              <div key={rec.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <div className="flex items-center gap-3">
                  {statusIcon(rec.status)}
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{rec.title}</p>
                    <p className="text-xs text-gray-400">
                      {rec.implementedDate ? `Implemented ${rec.implementedDate}` : rec.status === 'in_progress' ? 'In progress' : 'Pending'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-600">Predicted: +${rec.predictedImpact}/wk</p>
                  {rec.actualImpact !== null && (
                    <p className="text-xs text-green-600 font-medium">Actual: +${rec.actualImpact}/wk</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Goal Setting & Progress */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-orange-500" />
            Goals & Progress
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {goals.map((goal) => {
              const progress = Math.min(100, Math.round((goal.current / goal.target) * 100));
              return (
                <div key={goal.id} className="border border-gray-100 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">{goal.title}</h4>
                  <div className="flex items-baseline gap-1 mb-2">
                    <span className="text-2xl font-bold text-gray-900">{goal.unit}{goal.current.toLocaleString()}</span>
                    <span className="text-sm text-gray-400">/ {goal.unit}{goal.target.toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2 mb-2">
                    <div
                      className={`h-2 rounded-full transition-all ${progress >= 80 ? 'bg-green-500' : progress >= 50 ? 'bg-amber-500' : 'bg-orange-500'}`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>{progress}% complete</span>
                    <span>Due: {goal.deadline}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
