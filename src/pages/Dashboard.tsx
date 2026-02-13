import { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ROUTES } from '../lib/routes';
import { supabase } from '../lib/supabase';
import { dbOptimizer } from '../lib/databaseOptimizer';
import { toastSuccess, toastError, toastInfo } from '../lib/toastUtils';
import OnboardingDashboard from '../components/OnboardingDashboard';
import PhotoUploadModal from '../components/PhotoUploadModal';
import RevenueDataModal from '../components/RevenueDataModal';
import RevenueImpactCalculator from '../components/RevenueImpactCalculator';
import SuccessTracker from '../components/SuccessTracker';
import QuickWins from '../components/QuickWins';
import CompetitiveAlert from '../components/CompetitiveAlert';
import AutopilotDashboard from '../components/AutopilotDashboard';
import {
  DollarSign,
  Target,
  Clipboard,
  FileBarChart,
  Settings,
  LogOut,
  TrendingUp,
  AlertCircle,
  MapPin,
  Calendar,
  Zap,
  BarChart3,
  Play,
  ChevronRight,
  Sparkles,
  Gift,
  Calculator,
  BookOpen,
  TrendingDown,
  Lightbulb,
  Upload,
  Shield,
} from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const { profile, signOut, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [isNewUser, setIsNewUser] = useState(false);
  const [scans, setScans] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [stats, setStats] = useState({
    monthlyRevenue: 0,
    potentialLoss: 0,
    activeRecommendations: 0,
    roiFromON1ON: 0,
  });
  const [showCalculator, setShowCalculator] = useState(false);
  const [alertsCount, setAlertsCount] = useState({ total: 0, new: 0, highPriority: 0 });
  const [showSuccessTracker, setShowSuccessTracker] = useState(false);
  const [showPhotoUpload, setShowPhotoUpload] = useState(false);
  const [showRevenueData, setShowRevenueData] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  useEffect(() => {
    if (profile?.id) {
      loadAlertsData();
    }
  }, [profile?.id]);

  const loadAlertsData = useCallback(async () => {
    if (!profile?.id) return;

    try {
      const { data, error } = await dbOptimizer.optimizedSelect(
        'ai_revenue_alerts',
        ['*'],
        { user_id: profile.id },
        {
          orderBy: { column: 'created_at', ascending: false },
          cache: true,
          cacheTTL: 60000, // Cache for 1 minute
        }
      );

      if (error) throw error;

      if (data) {
        setAlerts(data);
        setAlertsCount({
          total: data.length,
          new: data.filter(a => a.status === 'new').length,
          highPriority: data.filter(a => a.priority >= 4 && a.status !== 'acted_on').length
        });
      }
    } catch (error) {
      console.error('Error loading alerts:', error);
      toastError('Unable to load alerts. Please refresh.');
    }
  }, [profile?.id]);

  const loadDashboardData = useCallback(async () => {
    try {
      const { data: scansData, error } = await dbOptimizer.optimizedSelect(
        'revenue_scans',
        ['scan_results', 'created_at'],
        { scan_status: 'completed' },
        {
          orderBy: { column: 'created_at', ascending: false },
          limit: 10,
          cache: true,
          cacheTTL: 120000, // Cache for 2 minutes
        }
      );

      if (error) throw error;

      if (scansData && scansData.length > 0) {
        setScans(scansData);
        const latestScan = scansData[0].scan_results as any;
        const totalLoss = scansData.reduce((sum: number, scan: any) => {
          const results = scan.scan_results as any;
          return sum + (results?.total_annual_loss || 0);
        }, 0);

        setStats({
          monthlyRevenue: profile?.monthly_revenue || 0,
          potentialLoss: latestScan?.total_annual_loss || 0,
          activeRecommendations: latestScan?.leaks?.length || 0,
          roiFromON1ON: totalLoss * 0.65,
        });
        setIsNewUser(false);
      } else {
        setIsNewUser(true);
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toastError('Failed to load dashboard data. Please refresh the page or contact support if the issue persists.');
      setIsNewUser(true);
    } finally {
      setLoading(false);
    }
  }, [profile?.monthly_revenue]);

  const handleLogout = useCallback(async () => {
    await signOut();
  }, [signOut]);

  const handleAuthenticatedNavigation = useCallback((path: string) => {
    if (!user) {
      navigate(ROUTES.LOGIN);
      return;
    }
    navigate(path);
  }, [user, navigate]);

  const handleApplyRecommendation = useCallback(async (leak: { item: string; currentPrice: number; suggestedPrice: number; monthlyGain: number }) => {
    if (!profile?.id) return;

    try {
      const { error } = await supabase
        .from('success_tracking')
        .insert({
          user_id: profile.id,
          action_type: 'recommendation_applied',
          action_title: `Applied: ${leak.item}`,
          action_description: leak.currentPrice > 0
            ? `Pricing update from $${leak.currentPrice} to $${leak.suggestedPrice}`
            : `Strategy implementation for ${leak.item}`,
          estimated_monthly_impact: leak.monthlyGain,
          status: 'in_progress',
        });

      if (error) throw error;

      const message = leak.currentPrice > 0
        ? `Applied: ${leak.item}\n\nUpdate your pricing from $${leak.currentPrice} to $${leak.suggestedPrice} to capture an additional $${leak.monthlyGain}/month.\n\nThis recommendation has been saved to your action items.`
        : `Applied: ${leak.item}\n\nImplement this strategy to capture an additional $${leak.monthlyGain}/month.\n\nThis recommendation has been saved to your action items.`;

      toastSuccess(message);
      loadDashboardData();
    } catch (error) {
      toastError('Failed to save recommendation. Please try again.');
    }
  }, [profile?.id, loadDashboardData]);

  // Derive revenue leaks from real scan data
  const revenueLeaks = useMemo(() => {
    if (!scans || scans.length === 0) return [];

    const latestScan = scans[0].scan_results as any;
    if (!latestScan?.leaks) return [];

    return latestScan.leaks.slice(0, 3).map((leak: any) => ({
      item: leak.item_name || leak.item || 'Unknown',
      currentPrice: leak.current_price || 0,
      suggestedPrice: leak.suggested_price || 0,
      monthlyGain: leak.monthly_impact || leak.monthlyGain || 0,
    }));
  }, [scans]);

  // Empty array for opportunities - will be connected to events API later
  const upcomingOpportunities: any[] = [];

  // Derive insights from real AI alerts
  const recentInsights = useMemo(() => {
    if (!alerts || alerts.length === 0) return [];

    return alerts.slice(0, 3).map(alert => {
      const createdDate = new Date(alert.created_at);
      const now = new Date();
      const diffDays = Math.floor((now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24));

      let dateStr = '';
      if (diffDays === 0) dateStr = 'Today';
      else if (diffDays === 1) dateStr = 'Yesterday';
      else if (diffDays < 7) dateStr = `${diffDays} days ago`;
      else if (diffDays < 14) dateStr = '1 week ago';
      else dateStr = `${Math.floor(diffDays / 7)} weeks ago`;

      return {
        type: alert.alert_type || 'info',
        insight: alert.message || '',
        date: dateStr,
        confidence: alert.confidence_score || 0,
      };
    });
  }, [alerts]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] flex items-center justify-center">
        <div className="text-xl text-gray-300">Loading dashboard...</div>
      </div>
    );
  }

  // Show onboarding if new user OR no scans exist
  if (isNewUser || (scans && scans.length === 0)) {
    return (
      <>
        <OnboardingDashboard
          userName={profile?.truck_name || 'there'}
          onStartUpload={() => setShowPhotoUpload(true)}
          onConnectData={() => setShowRevenueData(true)}
          onSetGoals={() => navigate(ROUTES.SETTINGS)}
          onSkip={() => {
            // Don't bypass onboarding if no data exists
            if (scans && scans.length === 0) {
              toastInfo('Complete your first revenue scan to access your dashboard. This takes less than 2 minutes!');
              navigate(ROUTES.MY_REPORTS);
            } else {
              setIsNewUser(false);
            }
          }}
        />
        <PhotoUploadModal
          isOpen={showPhotoUpload}
          onClose={() => setShowPhotoUpload(false)}
          onComplete={() => {
            setShowPhotoUpload(false);
            toastSuccess('Photos uploaded successfully! Now connect your sales data to continue.');
            setShowRevenueData(true);
          }}
        />
        <RevenueDataModal
          isOpen={showRevenueData}
          onClose={() => setShowRevenueData(false)}
          onComplete={() => {
            setShowRevenueData(false);
            toastSuccess('Revenue data saved! You can now set your goals or skip to your dashboard.');
            loadDashboardData();
          }}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a]">
      <PhotoUploadModal
        isOpen={showPhotoUpload}
        onClose={() => setShowPhotoUpload(false)}
        onComplete={() => {
          setShowPhotoUpload(false);
          toastSuccess('Photos updated successfully!');
          loadDashboardData();
        }}
      />
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl border border-[#00D9FF]/30 p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white">
                Welcome back, {profile?.truck_name}!
              </h1>
              <p className="text-gray-400 mt-1">Here's your business overview</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleAuthenticatedNavigation(ROUTES.SETTINGS)}
                className="p-3 min-w-[48px] min-h-[48px] flex items-center justify-center text-gray-400 hover:text-[#00D9FF] hover:bg-[#00D9FF]/10 rounded-lg transition focus:outline-none focus:ring-2 focus:ring-[#00D9FF] focus:ring-offset-2 focus:ring-offset-[#0a0a0a] active:scale-95"
                aria-label="Account settings"
              >
                <Settings size={24} />
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-3 min-h-[48px] text-gray-400 hover:text-[#00FF88] hover:bg-[#00FF88]/10 rounded-lg transition focus:outline-none focus:ring-2 focus:ring-[#00FF88] focus:ring-offset-2 focus:ring-offset-[#0a0a0a] active:scale-95"
                aria-label="Logout from dashboard"
              >
                <LogOut size={20} />
                <span className="font-semibold hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* Autopilot Section */}
        <div className="mb-8">
          <AutopilotDashboard />
        </div>

        {/* Competitive Alert Section */}
        <div className="mb-8">
          <CompetitiveAlert onActedOn={loadDashboardData} />
        </div>

        {/* Quick Wins Section */}
        <div className="mb-8">
          <QuickWins onComplete={loadDashboardData} />
        </div>

        {/* Success Tracker Section */}
        {showSuccessTracker && (
          <div className="mb-8">
            <SuccessTracker />
            <div className="flex justify-center mt-4">
              <button
                onClick={() => setShowSuccessTracker(false)}
                className="px-6 py-2 text-gray-400 hover:text-white transition text-sm"
              >
                Hide Success Tracker
              </button>
            </div>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl p-6 border border-[#00FF88]/30">
            <div className="flex items-center gap-2 text-[#00FF88] mb-2">
              <DollarSign size={20} />
              <span className="text-sm font-semibold">Monthly Revenue</span>
            </div>
            <div className="text-3xl font-bold text-white">
              ${stats.monthlyRevenue.toLocaleString()}
            </div>
            <div className="text-xs text-gray-500 mt-1">Last 30 days</div>
          </div>

          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl p-6 border border-red-500/30">
            <div className="flex items-center gap-2 text-red-400 mb-2">
              <AlertCircle size={20} />
              <span className="text-sm font-semibold">Potential Lost Revenue</span>
            </div>
            <div className="text-3xl font-bold text-white">
              ${stats.potentialLoss.toLocaleString()}
            </div>
            <div className="text-xs text-gray-500 mt-1">Annually</div>
          </div>

          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl p-6 border border-[#00D9FF]/30">
            <div className="flex items-center gap-2 text-[#00D9FF] mb-2">
              <Target size={20} />
              <span className="text-sm font-semibold">Active Recommendations</span>
            </div>
            <div className="text-3xl font-bold text-white">
              {stats.activeRecommendations}
            </div>
            <div className="text-xs text-gray-500 mt-1">Revenue opportunities</div>
          </div>

          <div
            className="bg-gradient-to-br from-[#00FF88]/20 to-[#00D9FF]/20 rounded-xl p-6 border-2 border-[#00FF88] cursor-pointer hover:shadow-[0_0_20px_rgba(0,255,136,0.3)] transition"
            onClick={() => setShowSuccessTracker(!showSuccessTracker)}
          >
            <div className="flex items-center gap-2 text-[#00FF88] mb-2">
              <TrendingUp size={20} />
              <span className="text-sm font-semibold">Track Your Success</span>
            </div>
            <div className="text-3xl font-bold text-white">
              ${stats.roiFromON1ON.toLocaleString()}
            </div>
            <div className="text-xs text-[#00FF88] mt-1 flex items-center gap-1">
              {showSuccessTracker ? 'Hide tracker' : 'Click to see your wins'}
              <ChevronRight size={14} className={showSuccessTracker ? 'rotate-90' : ''} />
            </div>
          </div>
        </div>

        {/* Revenue Leaks Widget */}
        <div className="bg-[#1a1a2e] rounded-xl p-6 border border-[#00D9FF]/30 mb-8">
          <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
            <AlertCircle size={24} className="text-red-400" />
            Revenue Leaks Detected
          </h2>
          {revenueLeaks.length > 0 ? (
            <div className="space-y-4">
              {revenueLeaks.map((leak, idx) => (
                <div
                  key={idx}
                  className="bg-[#0a0a0a] rounded-lg p-4 border border-[#00D9FF]/20 hover:border-[#00FF88]/50 transition"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold text-white">{leak.item}</h3>
                    <span className="text-[#00FF88] font-bold">
                      +${leak.monthlyGain}/mo
                    </span>
                  </div>
                  {leak.currentPrice > 0 && (
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-gray-400">
                        Current: ${leak.currentPrice}
                      </span>
                      <ChevronRight size={16} className="text-gray-600" />
                      <span className="text-[#00D9FF]">
                        Suggested: ${leak.suggestedPrice}
                      </span>
                    </div>
                  )}
                  <button
                    onClick={() => handleApplyRecommendation(leak)}
                    className="mt-3 px-4 py-3 min-h-[44px] bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black text-sm font-bold rounded-lg hover:shadow-[0_0_20px_rgba(0,255,136,0.5)] transition focus:outline-none focus:ring-2 focus:ring-[#00FF88] focus:ring-offset-2 focus:ring-offset-[#0a0a0a] active:scale-95"
                    aria-label={`Apply recommendation for ${leak.item}`}
                  >
                    Apply Recommendation
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <TrendingDown className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 mb-4">
                No revenue leaks detected yet
              </p>
              <button
                onClick={() => handleAuthenticatedNavigation(ROUTES.MY_REPORTS)}
                className="px-6 py-3 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold rounded-lg hover:shadow-[0_0_20px_rgba(0,255,136,0.5)] transition"
              >
                Run Revenue Analysis
              </button>
            </div>
          )}
        </div>

        {/* Location Insights & Opportunities */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Upcoming Opportunities */}
          <div className="bg-[#1a1a2e] rounded-xl p-6 border border-[#00D9FF]/30">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <Calendar size={24} className="text-[#00D9FF]" />
              Upcoming Opportunities
            </h2>
            {upcomingOpportunities.length > 0 ? (
              <div className="space-y-4">
                {upcomingOpportunities.map((opp, idx) => (
                  <div
                    key={idx}
                    className="bg-[#0a0a0a] rounded-lg p-4 border border-[#00D9FF]/20"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-bold text-white">{opp.event}</h3>
                        <p className="text-sm text-gray-400">{opp.date}</p>
                      </div>
                      <span
                        className={`px-2 py-1 rounded text-xs font-bold ${
                          opp.permitStatus === 'approved'
                            ? 'bg-[#00FF88]/20 text-[#00FF88]'
                            : 'bg-yellow-500/20 text-yellow-400'
                        }`}
                      >
                        {opp.permitStatus.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[#00FF88] text-sm font-semibold">
                      <DollarSign size={16} />
                      <span>${opp.potential} potential revenue</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 mb-2">
                  No upcoming events yet
                </p>
                <p className="text-sm text-gray-500">
                  We'll notify you when we find opportunities in your area
                </p>
              </div>
            )}
          </div>

          {/* Recent Insights */}
          <div className="bg-[#1a1a2e] rounded-xl p-6 border border-[#00D9FF]/30">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <Zap size={24} className="text-[#FFC233]" />
              Recent Insights
            </h2>
            {recentInsights.length > 0 ? (
              <div className="space-y-4">
                {recentInsights.map((insight, idx) => (
                  <div
                    key={idx}
                    className="bg-[#0a0a0a] rounded-lg p-4 border border-[#00D9FF]/20"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`p-2 rounded-lg ${
                          insight.type === 'revenue'
                            ? 'bg-[#00FF88]/20'
                            : insight.type === 'location'
                            ? 'bg-[#00D9FF]/20'
                            : 'bg-red-500/20'
                        }`}
                      >
                        {insight.type === 'revenue' && (
                          <DollarSign size={20} className="text-[#00FF88]" />
                        )}
                        {insight.type === 'location' && (
                          <MapPin size={20} className="text-[#00D9FF]" />
                        )}
                        {insight.type === 'permit' && (
                          <Clipboard size={20} className="text-red-400" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-white text-sm mb-1">{insight.insight}</p>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-500">{insight.date}</span>
                          <span className="text-[#00FF88]">
                            {insight.confidence}% confidence
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Lightbulb className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 mb-2">
                  No insights yet
                </p>
                <p className="text-sm text-gray-500">
                  Our AI will analyze your data and provide actionable insights
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Revenue Impact Calculator */}
        {showCalculator ? (
          <div className="mb-8">
            <RevenueImpactCalculator
              currentMonthlyRevenue={stats.monthlyRevenue}
              truckData={{ location: 'Las Vegas', operatingDays: 22 }}
            />
            <div className="flex justify-center mt-6">
              <button
                onClick={() => setShowCalculator(false)}
                className="px-6 py-3 bg-[#1a1a2e] text-white font-semibold rounded-lg hover:bg-[#2a2a3e] transition border border-[#00D9FF]/30"
              >
                Hide Calculator
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-gradient-to-br from-[#00FF88]/10 via-[#00D9FF]/10 to-[#FF006E]/10 rounded-2xl p-8 border-2 border-[#00FF88]/50 relative overflow-hidden mb-8">
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[#00FF88]/20 to-transparent rounded-full blur-3xl"></div>
            <div className="relative z-10">
              <div className="text-center mb-6">
                <div className="bg-gradient-to-r from-[#00FF88] to-[#00D9FF] rounded-full p-4 w-20 h-20 flex items-center justify-center mx-auto mb-4">
                  <Calculator size={40} className="text-black" />
                </div>
                <h2 className="text-3xl font-black bg-gradient-to-r from-[#00FF88] to-[#00D9FF] bg-clip-text text-transparent mb-2">
                  See How Much Revenue You're Leaving on the Table
                </h2>
                <p className="text-gray-300 text-lg mb-6">
                  Our AI has identified 5-7 opportunities to increase your revenue by $2,000-$5,000/month
                </p>
                <button
                  onClick={() => setShowCalculator(true)}
                  className="px-8 py-4 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-black text-lg rounded-lg hover:shadow-[0_0_30px_rgba(0,255,136,0.6)] transition transform hover:scale-105 min-h-[56px]"
                >
                  Calculate My Revenue Potential
                </button>
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="bg-[#0a0a0a]/80 backdrop-blur-sm rounded-xl p-5 border border-[#00FF88]/30 text-center">
                  <DollarSign size={24} className="text-[#00FF88] mx-auto mb-2" />
                  <p className="text-white font-bold mb-1">Pricing Gaps</p>
                  <p className="text-[#00FF88] text-xl font-black">+$770-$1,800/mo</p>
                </div>
                <div className="bg-[#0a0a0a]/80 backdrop-blur-sm rounded-xl p-5 border border-[#FFD60A]/30 text-center">
                  <Calendar size={24} className="text-[#FFD60A] mx-auto mb-2" />
                  <p className="text-white font-bold mb-1">Event Revenue</p>
                  <p className="text-[#FFD60A] text-xl font-black">+$600-$3,300/mo</p>
                </div>
                <div className="bg-[#0a0a0a]/80 backdrop-blur-sm rounded-xl p-5 border border-[#00D9FF]/30 text-center">
                  <Zap size={24} className="text-[#00D9FF] mx-auto mb-2" />
                  <p className="text-white font-bold mb-1">Operations</p>
                  <p className="text-[#00D9FF] text-xl font-black">+$880-$1,200/mo</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* AI-Powered Business Advisor - Featured */}
        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-8 border-2 border-[#00D9FF]/50 relative overflow-hidden mb-8">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[#00D9FF]/10 to-transparent rounded-full blur-3xl"></div>
          <div className="relative z-10">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-r from-[#00FF88] to-[#00D9FF] rounded-xl p-3">
                  <Sparkles size={32} className="text-black" />
                </div>
                <div>
                  <h2 className="text-3xl font-black bg-gradient-to-r from-[#00FF88] to-[#00D9FF] bg-clip-text text-transparent">
                    AI-Powered Business Advisor
                  </h2>
                  <p className="text-gray-300 mt-1">
                    {alertsCount.total > 0
                      ? `${alertsCount.new} new alert${alertsCount.new !== 1 ? 's' : ''} • ${alertsCount.highPriority} high priority`
                      : 'Smart opportunities to grow your revenue'
                    }
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleAuthenticatedNavigation(ROUTES.AI_ADVISOR)}
                className="px-6 py-3 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold rounded-lg hover:shadow-[0_0_30px_rgba(0,255,136,0.5)] transition transform hover:scale-105 flex items-center gap-2 min-h-[48px]"
              >
                View All Alerts
                <ChevronRight size={20} />
              </button>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="bg-[#0a0a0a]/80 backdrop-blur-sm rounded-xl p-5 border border-[#00FF88]/30">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign size={20} className="text-[#00FF88]" />
                  <span className="text-sm text-gray-400">Pricing Opportunity</span>
                </div>
                <p className="text-white font-bold mb-1">Menu Items Underpriced</p>
                <p className="text-[#00FF88] text-2xl font-black">+$770/mo</p>
                <p className="text-gray-500 text-xs mt-1">Based on Vegas market rates</p>
              </div>

              <div className="bg-[#0a0a0a]/80 backdrop-blur-sm rounded-xl p-5 border border-[#FFD60A]/30">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar size={20} className="text-[#FFD60A]" />
                  <span className="text-sm text-gray-400">Event Opportunity</span>
                </div>
                <p className="text-white font-bold mb-1">First Friday Arts District</p>
                <p className="text-[#FFD60A] text-2xl font-black">+$600/mo</p>
                <p className="text-gray-500 text-xs mt-1">FREE to apply • Monthly event</p>
              </div>

              <div className="bg-[#0a0a0a]/80 backdrop-blur-sm rounded-xl p-5 border border-[#00D9FF]/30">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin size={20} className="text-[#00D9FF]" />
                  <span className="text-sm text-gray-400">Location Alert</span>
                </div>
                <p className="text-white font-bold mb-1">Optimize Peak Hours</p>
                <p className="text-[#00D9FF] text-2xl font-black">+$1,200/mo</p>
                <p className="text-gray-500 text-xs mt-1">Target 11am-2pm, 5pm-8pm</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl p-6 border border-[#00FF88]/30">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">Quick Actions</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              onClick={() => handleAuthenticatedNavigation(ROUTES.AI_ADVISOR)}
              className="flex flex-col items-center gap-3 p-6 bg-gradient-to-br from-[#00FF88]/20 to-[#00D9FF]/20 rounded-lg border-2 border-[#00FF88]/50 hover:border-[#00FF88] hover:shadow-[0_0_20px_rgba(0,255,136,0.3)] transition"
            >
              <Sparkles size={32} className="text-[#00FF88]" />
              <span className="font-bold text-white">AI Advisor</span>
            </button>

            <button
              onClick={() => setShowPhotoUpload(true)}
              className="flex flex-col items-center gap-3 p-6 bg-[#0a0a0a] rounded-lg border border-[#00D9FF]/30 hover:border-[#00FF88]/50 hover:bg-[#00FF88]/5 transition"
            >
              <Upload size={32} className="text-[#00D9FF]" />
              <span className="font-bold text-white">Upload Photos</span>
            </button>

            <button
              onClick={() => handleAuthenticatedNavigation(ROUTES.MY_REPORTS)}
              className="flex flex-col items-center gap-3 p-6 bg-[#0a0a0a] rounded-lg border border-[#00D9FF]/30 hover:border-[#00FF88]/50 hover:bg-[#00FF88]/5 transition"
            >
              <Play size={32} className="text-[#00D9FF]" />
              <span className="font-bold text-white">Run New Analysis</span>
            </button>

            <button
              onClick={() => handleAuthenticatedNavigation(ROUTES.MY_REPORTS)}
              className="flex flex-col items-center gap-3 p-6 bg-[#0a0a0a] rounded-lg border border-[#00D9FF]/30 hover:border-[#00FF88]/50 hover:bg-[#00FF88]/5 transition"
            >
              <FileBarChart size={32} className="text-[#FF6B9D]" />
              <span className="font-bold text-white">View Full Reports</span>
            </button>

            <button
              onClick={() => handleAuthenticatedNavigation(ROUTES.ANALYTICS)}
              className="flex flex-col items-center gap-3 p-6 bg-[#0a0a0a] rounded-lg border border-[#00D9FF]/30 hover:border-[#00FF88]/50 hover:bg-[#00FF88]/5 transition"
            >
              <BarChart3 size={32} className="text-[#FFC233]" />
              <span className="font-bold text-white">View Analytics</span>
            </button>

            <button
              onClick={() => handleAuthenticatedNavigation(ROUTES.REFERRALS)}
              className="flex flex-col items-center gap-3 p-6 bg-[#0a0a0a] rounded-lg border border-[#FFD700]/30 hover:border-[#00FF88]/50 hover:bg-[#00FF88]/5 transition relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-[#FFD700]/10 to-[#FFA500]/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <Gift size={32} className="text-[#FFD700] relative z-10" />
              <span className="font-bold text-white relative z-10">Referrals</span>
              <span className="text-xs text-[#FFD700] font-semibold relative z-10">Earn $500/referral</span>
            </button>

            <button
              onClick={() => handleAuthenticatedNavigation(ROUTES.VIOLATION_DATABASE)}
              className="flex flex-col items-center gap-3 p-6 bg-[#0a0a0a] rounded-lg border border-[#00D9FF]/30 hover:border-[#00FF88]/50 hover:bg-[#00FF88]/5 transition"
            >
              <BookOpen size={32} className="text-[#00D9FF]" />
              <span className="font-bold text-white">Violation Reference</span>
              <span className="text-xs text-gray-400">LV Food Truck Codes</span>
            </button>

            <button
              onClick={() => handleAuthenticatedNavigation(ROUTES.COMPLIANCE_TOOLKIT)}
              className="flex flex-col items-center gap-3 p-6 bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-lg border-2 border-green-500/50 hover:border-green-400 hover:shadow-[0_0_20px_rgba(34,197,94,0.3)] transition"
            >
              <Shield size={32} className="text-green-400" />
              <span className="font-bold text-white">Compliance Toolkit</span>
              <span className="text-xs text-green-300">AI Violation Scanner</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
