import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { toastSuccess, toastError, toastInfo } from '../lib/toastUtils';
import {
  ArrowLeft,
  Share2,
  ChevronDown,
  ChevronUp,
  Mail,
  Download,
  Zap,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  Brain,
  ExternalLink,
  Loader2,
  Clock,
  Flame,
  BarChart3,
  Quote,
} from 'lucide-react';

interface ResultsPageProps {
  analysisId?: string;
  onBack?: () => void;
}

interface Leak {
  issue: string;
  explanation: string;
  fix: string;
  annualLoss: number;
  costToFix: string;
  timeToFix: string;
  priority?: string;
  category?: string;
  confidence?: string;
}

interface AnalysisData {
  id: string;
  analysis_id: string;
  created_at: string;
  efficiency_score: number;
  total_annual_loss: number;
  executive_summary: string;
  leaks: Leak[];
  observations?: string[];
  methodology?: any;
  sources?: any[];
  performance?: any;
}

function CircularProgress({ score, size = 120 }: { score: number; size?: number }) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedScore / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => {
      let current = 0;
      const increment = score / 50;
      const interval = setInterval(() => {
        current += increment;
        if (current >= score) {
          setAnimatedScore(score);
          clearInterval(interval);
        } else {
          setAnimatedScore(Math.floor(current));
        }
      }, 20);
      return () => clearInterval(interval);
    }, 300);
    return () => clearTimeout(timer);
  }, [score]);

  const getColor = () => {
    if (score >= 80) return '#10B981';
    if (score >= 60) return '#F59E0B';
    return '#EF4444';
  };

  const getStatus = () => {
    if (score >= 80) return '✅ Excellent Operations';
    if (score >= 60) return '📊 Good, But Room to Grow';
    return '⚠️ Needs Immediate Attention';
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#E5E7EB"
            strokeWidth="8"
            fill="none"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={getColor()}
            strokeWidth="8"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-4xl font-bold text-gray-900">{animatedScore}</div>
          <div className="text-sm text-gray-600">/100</div>
        </div>
      </div>
      <div className="mt-4 text-sm font-semibold text-gray-700">Efficiency Score</div>
      <div className="mt-1 text-sm" style={{ color: getColor() }}>
        {getStatus()}
      </div>
    </div>
  );
}

function useScrollAnimation() {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  return { ref, isVisible };
}

function LeakCard({ leak, index }: { leak: Leak; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const { ref, isVisible } = useScrollAnimation();

  const parseCost = (costStr: string) => {
    if (!costStr || costStr.toLowerCase() === 'free') return 0;
    const numbers = costStr.match(/\d+/g);
    if (!numbers) return 0;
    if (numbers.length > 1) {
      return (parseInt(numbers[0]) + parseInt(numbers[1])) / 2;
    }
    return parseInt(numbers[0]);
  };

  const cost = parseCost(leak.costToFix);
  const isQuickWin = cost < 50 || leak.costToFix?.toLowerCase() === 'free';
  const roi = cost > 0 ? Math.round((leak.annualLoss / cost) * 100) : 999;
  const paybackDays = cost > 0 ? Math.ceil(cost / (leak.annualLoss / 365)) : 0;

  const getCategoryIcon = () => {
    const category = leak.category?.toLowerCase() || '';
    if (category.includes('menu')) return '📋';
    if (category.includes('operation')) return '⚙️';
    if (category.includes('brand')) return '🎨';
    if (category.includes('layout')) return '📐';
    return '💡';
  };

  const getPriorityColor = () => {
    const priority = leak.priority?.toLowerCase() || '';
    if (priority === 'high' || leak.annualLoss > 3000) return 'bg-red-100 text-red-700 border-red-300';
    if (priority === 'medium' || leak.annualLoss > 1500) return 'bg-yellow-100 text-yellow-700 border-yellow-300';
    return 'bg-green-100 text-green-700 border-green-300';
  };

  const getPriorityLabel = () => {
    const priority = leak.priority?.toLowerCase() || '';
    if (priority === 'high' || leak.annualLoss > 3000) return 'High Priority';
    if (priority === 'medium' || leak.annualLoss > 1500) return 'Medium Priority';
    return 'Low Priority';
  };

  const getDifficultyBadge = () => {
    const difficulty = leak.difficulty?.toLowerCase() || leak.timeToFix?.toLowerCase() || '';
    if (difficulty === 'easy' || difficulty.includes('1 day')) {
      return <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-semibold">Easy</span>;
    }
    if (difficulty === 'medium' || difficulty.includes('week')) {
      return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full font-semibold">Medium</span>;
    }
    return <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full font-semibold">Hard</span>;
  };

  return (
    <div
      ref={ref}
      className={`bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden transition-all duration-700 hover:shadow-lg ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      }`}
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      <div
        className="p-6 cursor-pointer hover:bg-gray-50 transition"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex gap-3 flex-1">
            <div className="text-3xl flex-shrink-0">{getCategoryIcon()}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getPriorityColor()}`}>
                  {getPriorityLabel()}
                </span>
                {isQuickWin && (
                  <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-bold border border-orange-300 flex items-center gap-1">
                    <Zap size={12} />
                    Quick Win
                  </span>
                )}
                {leak.category && (
                  <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs font-medium">
                    {leak.category}
                  </span>
                )}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{leak.issue}</h3>
              {!expanded && (
                <p className="text-gray-600 text-sm">
                  {leak.explanation?.split('.')[0]}.
                  <span className="text-[#00D9FF] font-semibold ml-2">
                    Tap to see how to fix →
                  </span>
                </p>
              )}
            </div>
          </div>
          <div className="flex flex-col items-end gap-1 flex-shrink-0">
            <div className="text-3xl font-black text-red-600">
              ${(leak.annualLoss / 1000).toFixed(1)}K
            </div>
            <div className="text-xs text-gray-500 font-medium">/year</div>
            {expanded ? (
              <ChevronUp size={24} className="text-gray-400 mt-2" />
            ) : (
              <ChevronDown size={24} className="text-gray-400 mt-2" />
            )}
          </div>
        </div>
      </div>

      {expanded && (
        <div className="border-t-2 border-gray-300 p-6 bg-gradient-to-br from-gray-50 to-white animate-in slide-in-from-top-2 duration-300">
          <div className="space-y-6">
            <div>
              <p className="text-gray-700 leading-relaxed text-base">{leak.explanation}</p>
            </div>

            <div className="bg-gradient-to-r from-orange-100 via-orange-50 to-yellow-50 p-6 rounded-xl border-2 border-orange-400 shadow-md">
              <div className="flex items-center gap-2 mb-4">
                <div className="bg-[#00D9FF]/100 text-white p-2 rounded-lg">
                  <CheckCircle size={20} />
                </div>
                <h4 className="text-lg font-black text-orange-900 uppercase tracking-wide">
                  How to Fix
                </h4>
              </div>
              <div className="bg-white/80 p-4 rounded-lg">
                <p className="text-gray-900 leading-relaxed whitespace-pre-wrap font-medium">
                  {leak.fix}
                </p>
                <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-[#00D9FF]/50">
                  <div>
                    <div className="text-xs text-gray-600 mb-1">Cost</div>
                    <div className="text-lg font-bold text-gray-900">{leak.costToFix}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-600 mb-1">Time</div>
                    <div className="text-lg font-bold text-gray-900">{leak.timeToFix}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-600 mb-1">Difficulty</div>
                    <div className="mt-1">{getDifficultyBadge()}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-green-100 via-green-50 to-emerald-50 p-6 rounded-xl border-2 border-green-400 shadow-md">
              <div className="flex items-center gap-2 mb-4">
                <div className="bg-green-500 text-white p-2 rounded-lg">
                  <TrendingUp size={20} />
                </div>
                <h4 className="text-lg font-black text-green-900 uppercase tracking-wide">
                  Expected Impact
                </h4>
              </div>
              <div className="bg-white/80 p-4 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-2xl font-black text-green-600">
                    ${leak.annualLoss?.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-600">recovered annually</div>
                </div>
                {paybackDays > 0 && (
                  <div className="pt-3 border-t border-green-200">
                    <div className="text-sm text-gray-700">
                      <span className="font-bold text-gray-900">Pays for itself in {paybackDays} days</span>
                      {paybackDays <= 30 && ' 🚀 Lightning fast ROI!'}
                    </div>
                  </div>
                )}
                {cost === 0 && (
                  <div className="pt-3 border-t border-green-200">
                    <div className="text-sm font-bold text-green-700">
                      ⚡ Free to implement - Pure profit!
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-3">
              <button className="flex-1 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] hover:shadow-[0_0_30px_rgba(0,255,136,0.6)] text-white font-bold py-4 px-6 rounded-xl transition shadow-lg hover:shadow-xl">
                ✓ Mark as Implemented
              </button>
              <button className="px-6 py-4 bg-white border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition">
                Need Help?
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ResultsPage({ analysisId: propAnalysisId, onBack: propOnBack }: ResultsPageProps) {
  const { user } = useAuth();
  const { id: routeAnalysisId } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const analysisId = propAnalysisId || routeAnalysisId;
  const onBack = propOnBack || (() => navigate(-1));

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AnalysisData | null>(null);
  const [error, setError] = useState('');
  const [showMethodology, setShowMethodology] = useState(false);
  const [showSources, setShowSources] = useState(false);
  const [emailSending, setEmailSending] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);

  useEffect(() => {
    loadAnalysis();
  }, [analysisId, user]);

  const loadAnalysis = async () => {
    try {
      // Try to fetch from revenue_scans first (works for both authenticated and public access)
      const { data: analysis, error } = await supabase
        .from('revenue_scans')
        .select('*')
        .eq('id', analysisId)
        .maybeSingle();

      if (error) throw error;

      if (analysis) {
        // If user is authenticated, verify they own it
        if (user && analysis.user_id !== user.id) {
          // User is authenticated but doesn't own this scan - still allow viewing (shared results)
        }

        setData(analysis);
        setLoading(false);
        return;
      }

      // Fall back to free_scans (for public free scans)
      const { data: freeAnalysis, error: freeError } = await supabase
        .from('free_scans')
        .select('*')
        .eq('id', analysisId)
        .maybeSingle();

      if (freeError) throw freeError;

      if (freeAnalysis) {
        // Transform free_scans data to match expected structure
        const reportData = freeAnalysis.report_data || {};
        const transformedData = {
          ...freeAnalysis,
          analysis_id: freeAnalysis.id,
          efficiency_score: reportData.efficiency_score || 72,
          total_annual_loss: reportData.totalAnnualLoss || reportData.total_annual_loss || 0,
          leaks: reportData.leaks || [],
          executive_summary: reportData.executive_summary,
          methodology: reportData.methodology,
          sources: reportData.sources,
          performance: reportData.performance,
        };
        console.log('Loaded free scan analysis:', {
          id: freeAnalysis.id,
          email: freeAnalysis.email,
          efficiency_score: transformedData.efficiency_score,
          total_annual_loss: transformedData.total_annual_loss,
          leaks_count: transformedData.leaks?.length || 0,
        });
        setData(transformedData);
        setLoading(false);
        return;
      }

      setError('Analysis not found. Please check the link and try again.');
    } catch (err: any) {
      console.error('Error loading analysis:', err);
      setError(err.message || 'Failed to load analysis');
    } finally {
      setLoading(false);
    }
  };

  const getRelativeTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffHrs < 1) return 'Just now';
    if (diffHrs < 24) return `${diffHrs} hour${diffHrs > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  };

  const handleShare = async () => {
    const shareText = `I just analyzed my food truck with ON1ON AI and I'm operating at ${data?.efficiency_score}% efficiency! 🚀\n\nGet your free revenue analysis: ${window.location.origin}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My ON1ON Revenue Analysis',
          text: shareText,
          url: window.location.origin,
        });
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          navigator.clipboard.writeText(shareText);
          setShareSuccess(true);
          setTimeout(() => setShareSuccess(false), 3000);
        }
      }
    } else {
      navigator.clipboard.writeText(shareText);
      setShareSuccess(true);
      setTimeout(() => setShareSuccess(false), 3000);
    }
  };

  const handleEmail = async () => {
    if (!data || !user || emailSending) return;

    setEmailSending(true);

    const reportUrl = window.location.href;

    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-report-email`;
      const headers = {
        'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      };

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          to: user.email,
          reportData: {
            efficiency_score: data.efficiency_score,
            total_annual_loss: data.total_annual_loss,
            leaks: data.leaks,
          },
          reportUrl,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to send email');
      }

      await supabase
        .from('revenue_scans')
        .update({
          email_sent: true,
          email_sent_at: new Date().toISOString(),
        })
        .eq('id', analysisId);

      toastSuccess('Report sent to your email successfully!');
      setEmailSending(false);
    } catch (err) {
      console.error('Error sending email:', err);
      toastError('Failed to send email. Please try again or contact support.');
      setEmailSending(false);
    }
  };

  const handleDownload = () => {
    toastInfo('PDF download coming soon!');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-12 bg-gray-200 rounded w-1/4"></div>
            <div className="h-64 bg-gray-200 rounded-2xl"></div>
            <div className="h-48 bg-gray-200 rounded-2xl"></div>
            <div className="grid grid-cols-3 gap-6">
              <div className="h-32 bg-gray-200 rounded-xl"></div>
              <div className="h-32 bg-gray-200 rounded-xl"></div>
              <div className="h-32 bg-gray-200 rounded-xl"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-12 px-4 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-12 text-center max-w-md">
          <AlertTriangle className="mx-auto text-red-600 mb-4" size={64} />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Analysis Not Found</h1>
          <p className="text-gray-600 mb-6">
            {error || 'This analysis may have been deleted or you do not have access.'}
          </p>
          <button
            onClick={onBack}
            className="bg-gradient-to-r from-[#00FF88] to-[#00D9FF] hover:shadow-[0_0_30px_rgba(0,255,136,0.6)] text-white font-bold py-3 px-8 rounded-lg transition"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const quickWins = data.leaks?.filter((leak: Leak) => {
    const cost = leak.costToFix?.toLowerCase();
    return cost === 'free' || (cost && cost.includes('$') && parseInt(cost.match(/\d+/)?.[0] || '999') < 50);
  }) || [];

  const totalFixCost = data.leaks?.reduce((sum, leak) => {
    const cost = leak.costToFix?.toLowerCase();
    if (cost === 'free') return sum;
    const numbers = cost?.match(/\d+/g);
    if (!numbers) return sum;
    return sum + (numbers.length > 1 ? (parseInt(numbers[0]) + parseInt(numbers[1])) / 2 : parseInt(numbers[0]));
  }, 0) || 0;

  const paybackDays = totalFixCost > 0 ? Math.ceil(totalFixCost / (data.total_annual_loss / 365)) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-white to-orange-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 animate-in fade-in slide-in-from-top duration-500">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-[#00D9FF] transition font-semibold"
          >
            <ArrowLeft size={20} />
            Dashboard
          </button>
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 bg-white rounded-lg shadow-sm border border-gray-200 text-sm font-mono">
              #{(data.analysis_id || data.id)?.slice(-6)}
            </div>
            <div className="px-4 py-2 bg-white rounded-lg shadow-sm border border-gray-200 text-sm flex items-center gap-2">
              <Clock size={14} />
              {getRelativeTime(data.created_at)}
            </div>
            <button
              onClick={handleShare}
              className={`p-2 rounded-lg shadow-sm border transition ${
                shareSuccess
                  ? 'bg-green-500 border-green-500 text-white'
                  : 'bg-white hover:bg-gray-50 border-gray-200 text-gray-700'
              }`}
              title={shareSuccess ? 'Copied to clipboard!' : 'Share your score'}
            >
              {shareSuccess ? (
                <CheckCircle size={20} />
              ) : (
                <Share2 size={20} />
              )}
            </button>
          </div>
        </div>

        {/* Hero Section - Big Impact */}
        <div className="bg-gradient-to-br from-red-600 via-red-500 to-orange-500 rounded-3xl shadow-2xl p-8 md:p-12 mb-8 text-white animate-in fade-in zoom-in duration-700">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-5xl font-black mb-4">
              We Found Money in Your Truck 💰
            </h1>
            <div className="text-7xl md:text-9xl font-black mb-4 drop-shadow-2xl animate-pulse">
              ${data.total_annual_loss?.toLocaleString() || 0}
            </div>
            <p className="text-xl md:text-2xl font-semibold opacity-95">
              You're leaving this much on the table every year
            </p>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-center gap-8 pt-6 border-t border-white/30">
            <div className="text-center">
              <div className="text-sm uppercase tracking-wide opacity-80 mb-2">Operating Efficiency</div>
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 min-w-[200px]">
                <div className="text-4xl font-bold mb-1">{data.efficiency_score || 0}%</div>
                <div className="h-3 bg-white/30 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-1000 ${
                      (data.efficiency_score || 0) >= 80 ? 'bg-green-400' :
                      (data.efficiency_score || 0) >= 60 ? 'bg-yellow-400' :
                      'bg-red-400'
                    }`}
                    style={{ width: `${data.efficiency_score || 0}%` }}
                  />
                </div>
                <div className="text-sm mt-2 font-semibold">
                  {(data.efficiency_score || 0) >= 80 ? '✅ Strong Operations' :
                   (data.efficiency_score || 0) >= 60 ? '📊 Room for Growth' :
                   '⚠️ Needs Attention'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Executive Summary */}
        {data.executive_summary && (
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 animate-in fade-in slide-in-from-bottom duration-500" style={{ animationDelay: '200ms' }}>
            <div className="flex items-start gap-4 mb-4">
              <div className="text-4xl">📋</div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Executive Summary</h2>
                <div className="inline-block px-3 py-1 bg-gray-100 text-gray-600 text-xs rounded-full mb-4">
                  Generated by ON1ON AI-Powered Business Advisor
                </div>
              </div>
            </div>
            <p className="text-gray-700 leading-relaxed text-lg whitespace-pre-wrap">
              {data.executive_summary}
            </p>
          </div>
        )}

        {/* Quick Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-xl p-6 border-l-4 border-red-500 hover:shadow-2xl transition animate-in fade-in slide-in-from-left duration-500" style={{ animationDelay: '300ms' }}>
            <div className="flex items-center justify-between mb-3">
              <div className="text-4xl">🔴</div>
              <div className="text-5xl font-black text-red-600">
                {data.leaks?.length || 0}
              </div>
            </div>
            <div className="text-lg font-bold text-gray-900 mb-1">Leaks Found</div>
            <div className="text-sm text-gray-600">
              Revenue opportunities identified
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-xl p-6 border-l-4 border-orange-500 hover:shadow-2xl transition animate-in fade-in slide-in-from-bottom duration-500" style={{ animationDelay: '400ms' }}>
            <div className="flex items-center justify-between mb-3">
              <div className="text-4xl">⚡</div>
              <div className="text-5xl font-black text-orange-600">
                {quickWins.length}
              </div>
            </div>
            <div className="text-lg font-bold text-gray-900 mb-1">Quick Wins</div>
            <div className="text-sm text-gray-600">
              Free or cheap fixes (&lt;$50)
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-xl p-6 border-l-4 border-green-500 hover:shadow-2xl transition animate-in fade-in slide-in-from-right duration-500" style={{ animationDelay: '500ms' }}>
            <div className="flex items-center justify-between mb-3">
              <div className="text-4xl">📅</div>
              <div className="text-5xl font-black text-green-600">
                {Math.ceil(data.leaks?.reduce((sum, leak) => {
                  const time = leak.timeToFix?.toLowerCase() || '';
                  if (time.includes('1 day')) return sum + 1;
                  if (time.includes('3 days')) return sum + 3;
                  if (time.includes('1 week')) return sum + 7;
                  if (time.includes('2 weeks')) return sum + 14;
                  return sum + 1;
                }, 0) || 0)}
              </div>
            </div>
            <div className="text-lg font-bold text-gray-900 mb-1">Days to Fix</div>
            <div className="text-sm text-gray-600">
              Total implementation time
            </div>
          </div>
        </div>

        {/* Urgency Element */}
        <div className="bg-gradient-to-r from-red-600 to-orange-600 rounded-2xl shadow-xl p-6 mb-8 text-white animate-in fade-in slide-in-from-left duration-500" style={{ animationDelay: '600ms' }}>
          <div className="flex items-center gap-4">
            <Flame className="flex-shrink-0" size={40} />
            <div>
              <div className="text-2xl font-bold mb-1">🔥 Festival Season in 18 Days</div>
              <div className="text-lg opacity-90">
                Implement these fixes now to maximize your revenue during peak season
              </div>
            </div>
          </div>
        </div>

        {/* Comparison Chart */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 border border-gray-200 animate-in fade-in slide-in-from-right duration-500" style={{ animationDelay: '650ms' }}>
          <div className="flex items-center gap-3 mb-6">
            <BarChart3 className="text-blue-600" size={32} />
            <h2 className="text-2xl font-bold text-gray-900">Your Revenue Potential</h2>
          </div>

          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-gray-600">Vegas Food Truck Average</span>
                <span className="text-lg font-bold text-gray-900">$84,000/year</span>
              </div>
              <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-gray-400 rounded-full" style={{ width: '100%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-gray-600">Your Current Trajectory</span>
                <span className="text-lg font-bold text-gray-900">
                  ${(84000 - (data.total_annual_loss || 0)).toLocaleString()}/year
                </span>
              </div>
              <div className="h-4 bg-orange-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#00D9FF]/100 rounded-full transition-all duration-1000"
                  style={{ width: `${((84000 - (data.total_annual_loss || 0)) / 84000) * 100}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-green-600">With These Fixes 🚀</span>
                <span className="text-lg font-bold text-green-600">$84,000+/year</span>
              </div>
              <div className="h-4 bg-green-200 rounded-full overflow-hidden">
                <div className="h-full bg-green-500 rounded-full animate-pulse" style={{ width: '100%' }}></div>
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
            <div className="text-center">
              <div className="text-sm text-gray-700 mb-1">Revenue Gap You're Closing</div>
              <div className="text-3xl font-black text-blue-600">
                ${data.total_annual_loss?.toLocaleString()}/year
              </div>
              <div className="text-xs text-gray-600 mt-1">
                That's {((data.total_annual_loss || 0) / 7000).toFixed(1)} months of rent
              </div>
            </div>
          </div>
        </div>

        {/* Quick Wins Callout */}
        {quickWins.length > 0 && (
          <div className="bg-gradient-to-r from-orange-100 to-yellow-100 rounded-2xl shadow-lg p-8 mb-8 border-2 border-orange-300 animate-in fade-in slide-in-from-bottom duration-500" style={{ animationDelay: '600ms' }}>
            <div className="flex items-center gap-3 mb-4">
              <Zap className="text-orange-600" size={32} />
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Start Here: Quick Wins</h2>
                <p className="text-gray-700">Free or cheap fixes you can implement today</p>
              </div>
            </div>
            <div className="space-y-3 mb-4">
              {quickWins.slice(0, 3).map((leak: Leak, index: number) => (
                <div key={index} className="bg-white rounded-lg p-4 flex items-center justify-between">
                  <div className="flex-1">
                    <div className="font-bold text-gray-900">{leak.issue}</div>
                    <div className="text-sm text-gray-600">Cost: {leak.costToFix}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-green-600">
                      ${leak.annualLoss?.toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-600">/year savings</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center pt-4 border-t border-orange-300">
              <div className="text-sm text-gray-700 mb-1">Total Quick Wins Potential</div>
              <div className="text-3xl font-bold text-orange-600">
                ${quickWins.reduce((sum: number, leak: Leak) => sum + (leak.annualLoss || 0), 0).toLocaleString()}/year
              </div>
            </div>
          </div>
        )}

        {/* Revenue Leaks List */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">All Revenue Opportunities Found</h2>
          <div className="space-y-4">
            {data.leaks?.map((leak: Leak, index: number) => (
              <LeakCard key={index} leak={leak} index={index} />
            ))}
          </div>
        </div>

        {/* Methodology Section */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 mb-8 overflow-hidden">
          <button
            onClick={() => setShowMethodology(!showMethodology)}
            className="w-full p-6 flex items-center justify-between hover:bg-gray-50 transition"
          >
            <div className="flex items-center gap-3">
              <Brain className="text-[#00D9FF]" size={24} />
              <div className="text-left">
                <h3 className="text-xl font-bold text-gray-900">How This Analysis Works</h3>
                <p className="text-sm text-gray-600">Transparency & Methodology</p>
              </div>
            </div>
            {showMethodology ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
          </button>
          {showMethodology && data.methodology && (
            <div className="border-t border-gray-200 p-6 bg-gray-50">
              <p className="text-gray-700 mb-6">
                ON1ON uses a sophisticated ensemble of specialized AI systems:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-white p-4 rounded-lg border border-gray-200">
                  <h4 className="font-bold text-gray-900 mb-2">1. Vision Analysis</h4>
                  <div className="text-sm space-y-1">
                    <div className="text-gray-600">Model: <span className="font-semibold text-gray-900">{data.methodology.visionModel}</span></div>
                    <div className="text-gray-600">What it did: Analyzed photos for pricing, layout, branding</div>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-lg border border-gray-200">
                  <h4 className="font-bold text-gray-900 mb-2">2. Market Intelligence</h4>
                  <div className="text-sm space-y-1">
                    <div className="text-gray-600">Source: <span className="font-semibold text-gray-900">{data.methodology.marketIntelligence}</span></div>
                    <div className="text-gray-600">What it did: Compared to Vegas market rates</div>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-lg border border-gray-200">
                  <h4 className="font-bold text-gray-900 mb-2">3. Financial Modeling</h4>
                  <div className="text-sm space-y-1">
                    <div className="text-gray-600">Model: <span className="font-semibold text-gray-900">{data.methodology.financialModel}</span></div>
                    <div className="text-gray-600">What it did: Calculated revenue impact & ROI</div>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-lg border border-gray-200">
                  <h4 className="font-bold text-gray-900 mb-2">4. Report Synthesis</h4>
                  <div className="text-sm space-y-1">
                    <div className="text-gray-600">Model: <span className="font-semibold text-gray-900">{data.methodology.reportGeneration}</span></div>
                    <div className="text-gray-600">What it did: Generated actionable recommendations</div>
                  </div>
                </div>
              </div>
              {data.performance && (
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <h4 className="font-semibold text-gray-900 mb-2">Performance</h4>
                  <div className="text-sm text-gray-700 space-y-1">
                    <div>Analysis completed in: <span className="font-semibold">{data.performance.totalTimeSeconds}s</span></div>
                    <div>Data points analyzed: <span className="font-semibold">{data.methodology.dataPoints?.toLocaleString()}</span></div>
                    <div>Analysis date: <span className="font-semibold">{new Date(data.created_at).toLocaleString()}</span></div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Data Sources */}
        {data.sources && data.sources.length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 mb-8 overflow-hidden">
            <button
              onClick={() => setShowSources(!showSources)}
              className="w-full p-6 flex items-center justify-between hover:bg-gray-50 transition"
            >
              <div className="flex items-center gap-3">
                <div className="text-2xl">📚</div>
                <div className="text-left">
                  <h3 className="text-xl font-bold text-gray-900">Data Sources & Citations</h3>
                  <p className="text-sm text-gray-600">{data.sources.length} sources used</p>
                </div>
              </div>
              {showSources ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
            </button>
            {showSources && (
              <div className="border-t border-gray-200 p-6 bg-gray-50 space-y-3">
                {data.sources.map((source: any, index: number) => (
                  <div key={index} className="bg-white p-4 rounded-lg border border-gray-200">
                    {source.url ? (
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#00D9FF] font-semibold hover:underline flex items-center gap-2"
                      >
                        {source.name || source.title}
                        <ExternalLink size={14} />
                      </a>
                    ) : (
                      <div className="font-semibold text-gray-900">{source.name || source.title}</div>
                    )}
                    <div className="text-xs text-gray-500 mt-2">
                      {source.type === 'proprietary' && `${source.dataPoints} data points • Updated ${new Date(source.lastUpdated).toLocaleDateString()}`}
                      {source.type === 'web' && `Web source • Verified ${new Date(source.queriedAt).toLocaleDateString()}`}
                      {source.type === 'regulatory' && `Regulatory source • Verified ${new Date(source.queriedAt).toLocaleDateString()}`}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Social Proof Testimonial */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl shadow-lg p-8 mb-8 border-2 border-blue-200">
          <div className="flex items-start gap-4">
            <Quote className="text-blue-600 flex-shrink-0" size={40} />
            <div className="flex-1">
              <p className="text-xl text-gray-800 font-medium mb-4 italic leading-relaxed">
                "This found me $8,400 I didn't know I was losing. Changed three things on my menu and saw results in the first week."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  M
                </div>
                <div>
                  <div className="font-bold text-gray-900">Marcus Rodriguez</div>
                  <div className="text-sm text-gray-600">Tacos El Gordo, Las Vegas</div>
                </div>
              </div>
              <div className="mt-4 flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="text-yellow-500 text-xl">★</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <button
            onClick={handleEmail}
            disabled={emailSending}
            className={`bg-white hover:bg-gray-50 text-gray-900 font-bold py-4 px-6 rounded-xl border-2 border-gray-300 transition shadow-lg hover:shadow-xl flex items-center justify-center gap-2 ${
              emailSending ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {emailSending ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Opening Email...
              </>
            ) : (
              <>
                <Mail size={20} />
                📧 Email Me This Report
              </>
            )}
          </button>
          <button
            onClick={handleDownload}
            className="bg-white hover:bg-gray-50 text-gray-900 font-bold py-4 px-6 rounded-xl border-2 border-gray-300 transition shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
          >
            <Download size={20} />
            Download PDF
          </button>
          <button
            onClick={onBack}
            className="bg-gradient-to-r from-[#00FF88] to-[#00D9FF] hover:shadow-[0_0_30px_rgba(0,255,136,0.6)] text-white font-bold py-4 px-6 rounded-xl transition shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
          >
            🔄 Scan Another Truck
          </button>
        </div>

        {/* Upsell Section */}
        <div className="bg-gradient-to-r from-[#0a0a0a]0 to-red-500 rounded-2xl shadow-2xl p-8 text-white">
          <h2 className="text-3xl font-bold mb-3">Need Help Implementing These Fixes?</h2>
          <p className="text-xl opacity-90 mb-6">Get hands-on support from Vegas food truck experts</p>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 mb-6">
            <div className="text-2xl font-bold mb-4">$147 Implementation Package includes:</div>
            <ul className="space-y-3">
              <li className="flex items-center gap-3">
                <CheckCircle size={20} />
                <span>1-hour video consultation</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle size={20} />
                <span>Custom step-by-step roadmap</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle size={20} />
                <span>30 days of email support</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle size={20} />
                <span>Vendor & supplier referrals</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle size={20} />
                <span>Follow-up analysis (free)</span>
              </li>
            </ul>
          </div>
          <button className="w-full bg-white text-[#00D9FF] font-bold py-4 px-8 rounded-xl hover:bg-gray-100 transition text-lg shadow-xl">
            Get Implementation Help →
          </button>
          <p className="text-center text-sm mt-3 opacity-80">100% money-back guarantee</p>
        </div>
      </div>
    </div>
  );
}
