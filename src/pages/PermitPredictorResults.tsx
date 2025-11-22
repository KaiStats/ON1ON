import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Target,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  TrendingUp,
  AlertCircle,
  Mail,
  RefreshCw,
  Zap,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Download,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import CircularProgress from '../components/CircularProgress';
import enhanceRecommendations from '../services/ai/permitRecommendations';

interface Feedback {
  type: 'positive' | 'warning' | 'negative';
  factor: string;
  message: string;
  impact: string;
}

interface Recommendation {
  priority: 'critical' | 'high' | 'medium' | 'low';
  issue: string;
  cost: string;
  timeframe: string;
  impact: string;
}

interface PredictionResult {
  id: string;
  prediction_id: string;
  approval_score: number;
  status: string;
  status_message: string;
  color: string;
  confidence: number;
  feedback: Feedback[];
  recommendations: Recommendation[];
  quick_fixes: Recommendation[];
  estimated_time_to_ready: string;
  created_at: string;
  ai_enhanced_text?: string;
  ai_model?: string;
  ai_tokens_used?: number;
}

interface PermitPredictorResultsProps {
  predictionId: string;
  onNavigateToDashboard?: () => void;
  onNavigateToPermitPredictor?: () => void;
}

const PermitPredictorResults: React.FC<PermitPredictorResultsProps> = ({
  predictionId,
  onNavigateToDashboard,
  onNavigateToPermitPredictor
}) => {
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedRec, setExpandedRec] = useState<number | null>(null);
  const [aiEnhancement, setAiEnhancement] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const { user, profile } = useAuth();

  useEffect(() => {
    const fetchResults = async () => {
      if (!user || !predictionId) {
        if (onNavigateToDashboard) onNavigateToDashboard();
        return;
      }

      try {
        const { data, error: dbError } = await supabase
          .from('permit_predictions')
          .select('*')
          .eq('prediction_id', predictionId)
          .eq('user_id', user.id)
          .maybeSingle();

        if (dbError) throw dbError;
        if (!data) {
          if (onNavigateToDashboard) onNavigateToDashboard();
          return;
        }

        setResult(data);

        if (data.ai_enhanced_text) {
          setAiEnhancement(data.ai_enhanced_text);
        } else {
          generateAiEnhancement(data);
        }
      } catch (err) {
        console.error('Error fetching results:', err);
        setError('Failed to load results');
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [predictionId, user, navigate]);

  const generateAiEnhancement = async (predictionData: PredictionResult) => {
    setAiLoading(true);
    try {
      const enhancement = await enhanceRecommendations(
        {
          score: predictionData.approval_score,
          status: predictionData.status,
          recommendations: predictionData.recommendations,
          feedback: predictionData.feedback,
        },
        { truckName: profile?.truck_name || 'Your Truck' }
      );

      if (enhancement.success && enhancement.enhancedText) {
        setAiEnhancement(enhancement.enhancedText);

        await supabase
          .from('permit_predictions')
          .update({
            ai_enhanced_text: enhancement.enhancedText,
            ai_model: enhancement.model,
            ai_tokens_used: enhancement.tokensUsed,
            ai_generated_at: new Date().toISOString(),
          })
          .eq('id', predictionData.id);
      }
    } catch (err) {
      console.error('AI enhancement error:', err);
    } finally {
      setAiLoading(false);
    }
  };

  const getRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your results...</p>
        </div>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Results Not Found</h2>
          <p className="text-gray-600 mb-6">{error || 'Could not load prediction results'}</p>
          <button
            onClick={onNavigateToPermitPredictor}
            className="bg-[#00D9FF]/100 text-white px-6 py-3 rounded-lg font-semibold hover:bg-orange-600"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const criticalCount = result.recommendations.filter((r) => r.priority === 'critical').length;
  const quickFixCount = result.quick_fixes.length;

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-500 text-white';
      case 'high':
        return 'bg-[#00D9FF]/100 text-white';
      case 'medium':
        return 'bg-yellow-500 text-white';
      case 'low':
        return 'bg-gray-400 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const getFeedbackBgColor = (type: string) => {
    switch (type) {
      case 'positive':
        return 'bg-green-50 border-green-200';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200';
      case 'negative':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const getStatusEmoji = () => {
    if (result.approval_score >= 80) return '✅';
    if (result.approval_score >= 60) return '📊';
    return '⚠️';
  };

  const shortId = result.prediction_id.slice(-6).toUpperCase();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onNavigateToDashboard}
            className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Dashboard
          </button>
          <div className="flex items-center space-x-3">
            <span className="bg-gray-200 text-gray-700 px-3 py-1 rounded-full text-sm font-semibold">
              #{shortId}
            </span>
            <span className="text-sm text-gray-500">{getRelativeTime(result.created_at)}</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 text-center">
          <div className="mb-6">
            <CircularProgress
              score={result.approval_score}
              color={result.color as 'green' | 'yellow' | 'red'}
              size={220}
              strokeWidth={16}
            />
          </div>

          <div className="mb-4">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {getStatusEmoji()} {result.status_message}
            </h1>
            <p className="text-gray-600 text-lg">
              {result.confidence}% Confidence • Based on Clark County requirements
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center justify-center mb-2">
                <AlertCircle className="w-6 h-6 text-red-500 mr-2" />
                <span className="text-3xl font-bold text-gray-900">{criticalCount}</span>
              </div>
              <p className="text-sm text-gray-600">Critical Fixes Needed</p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center justify-center mb-2">
                <Clock className="w-6 h-6 text-blue-500 mr-2" />
                <span className="text-xl font-bold text-gray-900">
                  {result.estimated_time_to_ready}
                </span>
              </div>
              <p className="text-sm text-gray-600">Until Ready to Apply</p>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center justify-center mb-2">
                <Zap className="w-6 h-6 text-green-500 mr-2" />
                <span className="text-3xl font-bold text-gray-900">{quickFixCount}</span>
              </div>
              <p className="text-sm text-gray-600">Can Fix Today</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl shadow-xl p-8 mb-8 border-2 border-blue-100">
          <div className="flex items-center mb-4">
            <div className="bg-blue-500 rounded-full p-3 mr-4">
              <Target className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Your Strategic Path Forward</h2>
              <p className="text-gray-600">Personalized guidance from our AI consultant</p>
            </div>
          </div>

          {aiLoading ? (
            <div className="space-y-3">
              <div className="flex items-center space-x-3 mb-4">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
                <p className="text-gray-600 italic">AI consultant analyzing your situation...</p>
              </div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded animate-pulse w-full"></div>
                <div className="h-4 bg-gray-200 rounded animate-pulse w-5/6"></div>
                <div className="h-4 bg-gray-200 rounded animate-pulse w-full"></div>
                <div className="h-4 bg-gray-200 rounded animate-pulse w-4/5"></div>
                <div className="h-4 bg-gray-200 rounded animate-pulse w-full mt-4"></div>
                <div className="h-4 bg-gray-200 rounded animate-pulse w-5/6"></div>
                <div className="h-4 bg-gray-200 rounded animate-pulse w-full"></div>
              </div>
            </div>
          ) : aiEnhancement ? (
            <div className="prose max-w-none">
              <div className="text-gray-800 text-lg leading-relaxed whitespace-pre-line">
                {aiEnhancement}
              </div>
              <div className="mt-6 flex items-center justify-end">
                <span className="text-xs text-gray-500 bg-white px-3 py-1 rounded-full border border-gray-200">
                  Powered by Claude 3.5 Sonnet
                </span>
              </div>
            </div>
          ) : (
            <p className="text-gray-600 italic">AI enhancement unavailable</p>
          )}
        </div>

        {result.quick_fixes && result.quick_fixes.length > 0 && (
          <div className="bg-gradient-to-r from-[#0a0a0a]0 to-orange-600 rounded-2xl shadow-xl p-8 mb-8 text-white">
            <div className="flex items-center mb-4">
              <Zap className="w-8 h-8 mr-3" />
              <div>
                <h2 className="text-2xl font-bold">Start Here: Quick Wins</h2>
                <p className="text-white/90">Fix these today to boost your score</p>
              </div>
            </div>
            <div className="space-y-3 mt-6">
              {result.quick_fixes.map((fix, index) => (
                <div
                  key={index}
                  className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-lg">{fix.issue}</h3>
                    <span className="text-sm font-bold bg-white/20 px-3 py-1 rounded-full">
                      {fix.impact}
                    </span>
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-white/90">
                    <span>⏱️ Takes: {fix.timeframe}</span>
                    <span>💰 Cost: {fix.cost}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="flex items-center mb-6">
            <Target className="w-7 h-7 text-orange-500 mr-3" />
            <h2 className="text-2xl font-bold text-gray-900">What's Working / What's Not</h2>
          </div>
          <div className="space-y-3">
            {result.feedback.map((item, index) => (
              <div
                key={index}
                className={`${getFeedbackBgColor(item.type)} border-2 rounded-lg p-4 transition-all hover:shadow-md`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <span className="font-bold text-gray-900 text-lg mr-3">{item.factor}</span>
                      <span
                        className={`text-sm font-bold px-3 py-1 rounded-full ${
                          item.type === 'positive'
                            ? 'bg-green-500 text-white'
                            : item.type === 'warning'
                            ? 'bg-yellow-500 text-white'
                            : 'bg-red-500 text-white'
                        }`}
                      >
                        {item.impact}
                      </span>
                    </div>
                    <p className="text-gray-700">{item.message}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {result.recommendations && result.recommendations.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Your Action Plan</h2>
            <p className="text-gray-600 mb-6">Fix these to improve your approval odds</p>
            <div className="space-y-4">
              {result.recommendations.map((rec, index) => (
                <div
                  key={index}
                  className="border-2 border-gray-200 rounded-lg overflow-hidden hover:border-orange-300 transition-all"
                >
                  <button
                    onClick={() => setExpandedRec(expandedRec === index ? null : index)}
                    className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <span className={`text-xs font-bold px-3 py-1 rounded ${getPriorityColor(rec.priority)}`}>
                        {rec.priority.toUpperCase()}
                      </span>
                      <h3 className="font-bold text-gray-900 text-left">{rec.issue}</h3>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-sm font-bold text-green-600">{rec.impact}</span>
                      {expandedRec === index ? (
                        <ChevronUp className="w-5 h-5 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-gray-400" />
                      )}
                    </div>
                  </button>
                  {expandedRec === index && (
                    <div className="p-6 bg-gray-50 border-t-2 border-gray-200">
                      <div className="space-y-4">
                        <div className="bg-orange-100 border-l-4 border-orange-500 p-4 rounded">
                          <h4 className="font-bold text-gray-900 mb-2">The Fix</h4>
                          <p className="text-gray-700 mb-3">{rec.issue}</p>
                          <div className="flex flex-wrap gap-4 text-sm">
                            <div className="flex items-center">
                              <span className="font-semibold text-gray-900 mr-2">💰 Cost:</span>
                              <span className="text-gray-700">{rec.cost}</span>
                            </div>
                            <div className="flex items-center">
                              <span className="font-semibold text-gray-900 mr-2">⏱️ Time:</span>
                              <span className="text-gray-700">{rec.timeframe}</span>
                            </div>
                            <div className="flex items-center">
                              <span className="font-semibold text-gray-900 mr-2">📈 Impact:</span>
                              <span className="text-green-600 font-bold">{rec.impact}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl shadow-xl p-8 mb-8 text-white">
          <div className="flex items-center mb-6">
            <BarChart3 className="w-8 h-8 mr-3" />
            <h2 className="text-2xl font-bold">How You Compare</h2>
          </div>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold">Your Score</span>
                <span className="font-bold text-xl">{result.approval_score}%</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-3">
                <div
                  className="bg-white h-3 rounded-full transition-all duration-1000"
                  style={{ width: `${result.approval_score}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold">Vegas Average</span>
                <span className="font-bold text-xl">68%</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-3">
                <div className="bg-white/70 h-3 rounded-full w-[68%]" />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold">Top Performers</span>
                <span className="font-bold text-xl">85%+</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-3">
                <div className="bg-white/50 h-3 rounded-full w-[85%]" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Ready to Apply?</h2>
          {result.approval_score >= 80 ? (
            <div className="bg-green-50 border-2 border-green-200 rounded-lg p-6">
              <p className="text-lg font-semibold text-gray-900 mb-2">
                ✅ You're ready! Submit your application now.
              </p>
              <p className="text-gray-600 mb-4">Estimated approval: 80%+</p>
              <button className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-lg transition flex items-center space-x-2">
                <Download className="w-5 h-5" />
                <span>Download Application Checklist</span>
              </button>
            </div>
          ) : result.approval_score >= 60 ? (
            <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-6">
              <p className="text-lg font-semibold text-gray-900 mb-2">
                ⚠️ Fix 2-3 items to strengthen your application
              </p>
              <p className="text-gray-600 mb-4">
                Priority: {result.recommendations.slice(0, 3).map((r) => r.issue).join(', ')}
              </p>
              <button className="bg-[#00D9FF]/100 hover:bg-orange-600 text-white font-bold py-3 px-6 rounded-lg transition">
                Get Custom Implementation Plan - $147
              </button>
            </div>
          ) : (
            <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6">
              <p className="text-lg font-semibold text-gray-900 mb-2">
                ❌ Hold off on applying - fix critical issues first
              </p>
              <p className="text-gray-600 mb-1">Time needed: {result.estimated_time_to_ready}</p>
              <p className="text-gray-600 mb-4">Critical issues to address: {criticalCount}</p>
              <button className="bg-[#00D9FF]/100 hover:bg-orange-600 text-white font-bold py-3 px-6 rounded-lg transition">
                Get Step-by-Step Guidance - $147
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <button className="flex-1 bg-[#00D9FF]/100 hover:bg-orange-600 text-white font-bold py-4 px-6 rounded-lg transition flex items-center justify-center space-x-2">
            <Mail className="w-5 h-5" />
            <span>Email Me This Report</span>
          </button>
          <button
            onClick={onNavigateToPermitPredictor}
            className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-4 px-6 rounded-lg transition flex items-center justify-center space-x-2"
          >
            <RefreshCw className="w-5 h-5" />
            <span>Check Another Scenario</span>
          </button>
        </div>

        <div className="mt-8 bg-gradient-to-r from-gray-800 to-gray-900 rounded-2xl p-8 text-center text-white">
          <h3 className="text-2xl font-bold mb-2">Need Expert Help?</h3>
          <p className="text-gray-300 mb-4">
            Get personalized 1-on-1 guidance to maximize your approval odds
          </p>
          <button className="bg-[#00D9FF]/100 hover:bg-orange-600 text-white font-bold py-3 px-8 rounded-lg transition">
            Get Implementation Help - $147
          </button>
        </div>
      </div>
    </div>
  );
};

export default PermitPredictorResults;
