import { useState, useEffect, memo, useMemo, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import {
  TrendingUp,
  CheckCircle,
  DollarSign,
  Calendar,
  Target,
  Zap,
  Plus
} from 'lucide-react';

interface ImplementedRecommendation {
  id: string;
  recommendation_type: string;
  recommendation_title: string;
  expected_monthly_impact: number;
  implemented_date: string;
  baseline_revenue: number;
  validation_status: 'pending' | 'validating' | 'validated' | 'failed';
  notes?: string;
  created_at: string;
}

function SuccessTracker() {
  const { user } = useAuth();
  const [implementations, setImplementations] = useState<ImplementedRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalIncrease, setTotalIncrease] = useState(0);
  const [, setShowAddForm] = useState(false);

  useEffect(() => {
    if (user) {
      loadImplementations();
    }
  }, [user]);

  const loadImplementations = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('implemented_recommendations')
        .select('*')
        .eq('user_id', user.id)
        .order('implemented_date', { ascending: false });

      if (error) throw error;

      setImplementations(data || []);
      calculateTotalIncrease(data || []);
    } catch (error) {
      // Error loading implementations - silent fail
    } finally {
      setLoading(false);
    }
  };

  const calculateTotalIncrease = useCallback((impls: ImplementedRecommendation[]) => {
    const total = impls.reduce((sum, impl) => {
      const daysSince = Math.floor(
        (new Date().getTime() - new Date(impl.implemented_date).getTime()) / (1000 * 60 * 60 * 24)
      );
      const monthlyImpact = impl.expected_monthly_impact;
      const prorated = daysSince > 30 ? monthlyImpact : (monthlyImpact / 30) * daysSince;
      return sum + prorated;
    }, 0);

    setTotalIncrease(Math.round(total));
  }, []);

  const getTypeColor = (type: string) => {
    const colors: { [key: string]: string } = {
      pricing: 'from-[#00FF88] to-[#00D9FF]',
      event: 'from-[#FFD60A] to-[#FFA500]',
      location: 'from-[#00D9FF] to-[#00FF88]',
      operations: 'from-[#FF6B9D] to-[#FF006E]',
      menu: 'from-[#B968F0] to-[#FF006E]',
      upselling: 'from-[#00FF88] to-[#FFD60A]',
      service_speed: 'from-[#00D9FF] to-[#B968F0]'
    };
    return colors[type] || 'from-gray-500 to-gray-600';
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'pricing': return <DollarSign size={20} />;
      case 'event': return <Calendar size={20} />;
      case 'location': return <Target size={20} />;
      case 'operations': return <Zap size={20} />;
      default: return <CheckCircle size={20} />;
    }
  };

  const getValidationBadge = (status: string) => {
    const badges = {
      pending: { text: 'Tracking', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40' },
      validating: { text: 'Validating', color: 'bg-blue-500/20 text-blue-400 border-blue-500/40' },
      validated: { text: 'Validated', color: 'bg-[#00FF88]/20 text-[#00FF88] border-[#00FF88]/40' },
      failed: { text: 'Needs Review', color: 'bg-red-500/20 text-red-400 border-red-500/40' }
    };
    return badges[status as keyof typeof badges] || badges.pending;
  };

  const getDaysSince = (date: string) => {
    return Math.floor(
      (new Date().getTime() - new Date(date).getTime()) / (1000 * 60 * 60 * 24)
    );
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-6 border-2 border-[#00FF88]/30">
        <div className="text-center text-gray-400">Loading your success metrics...</div>
      </div>
    );
  }

  if (implementations.length === 0) {
    return (
      <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-8 border-2 border-[#00D9FF]/30 text-center">
        <div className="bg-[#00D9FF]/10 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
          <Target size={40} className="text-[#00D9FF]" />
        </div>
        <h3 className="text-2xl font-bold text-white mb-2">Start Tracking Your Success</h3>
        <p className="text-gray-400 mb-6 max-w-md mx-auto">
          Mark recommendations as implemented to track how much revenue you're generating with ON1ON
        </p>
        <button
          onClick={() => setShowAddForm(true)}
          className="px-6 py-3 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold rounded-lg hover:shadow-[0_0_30px_rgba(0,255,136,0.5)] transition"
        >
          Mark First Win
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Success Header */}
      <div className="bg-gradient-to-br from-[#00FF88]/20 via-[#00D9FF]/20 to-[#00FF88]/20 rounded-2xl p-8 border-2 border-[#00FF88] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[#00FF88]/30 to-transparent rounded-full blur-3xl"></div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-gradient-to-r from-[#00FF88] to-[#00D9FF] rounded-xl p-3">
              <TrendingUp size={32} className="text-black" />
            </div>
            <div>
              <h2 className="text-3xl font-black text-white">Your Success Story</h2>
              <p className="text-gray-300">Revenue increased since using ON1ON</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div className="bg-[#0a0a0a]/50 backdrop-blur-sm rounded-xl p-5 border border-[#00FF88]/30">
              <div className="text-gray-400 text-sm mb-1">Total Revenue Increase</div>
              <div className="text-4xl font-black bg-gradient-to-r from-[#00FF88] to-[#00D9FF] bg-clip-text text-transparent">
                +${totalIncrease.toLocaleString()}
              </div>
              <div className="text-[#00FF88] text-xs mt-1">Since you started</div>
            </div>

            <div className="bg-[#0a0a0a]/50 backdrop-blur-sm rounded-xl p-5 border border-[#00D9FF]/30">
              <div className="text-gray-400 text-sm mb-1">Recommendations Implemented</div>
              <div className="text-4xl font-black text-white">{implementations.length}</div>
              <div className="text-gray-400 text-xs mt-1">
                {implementations.filter(i => i.validation_status === 'validated').length} validated
              </div>
            </div>

            <div className="bg-[#0a0a0a]/50 backdrop-blur-sm rounded-xl p-5 border border-[#FFD60A]/30">
              <div className="text-gray-400 text-sm mb-1">Monthly Run Rate</div>
              <div className="text-4xl font-black text-white">
                +${Math.round(implementations.reduce((sum, i) => sum + i.expected_monthly_impact, 0)).toLocaleString()}
              </div>
              <div className="text-[#FFD60A] text-xs mt-1">Ongoing monthly gain</div>
            </div>
          </div>
        </div>
      </div>

      {/* Implementations List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-white">Implementation Timeline</h3>
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-[#00D9FF]/20 text-[#00D9FF] font-semibold rounded-lg hover:bg-[#00D9FF]/30 transition"
          >
            <Plus size={16} />
            Add Implementation
          </button>
        </div>

        {implementations.map((impl) => {
          const daysSince = getDaysSince(impl.implemented_date);
          const badge = getValidationBadge(impl.validation_status);

          return (
            <div
              key={impl.id}
              className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl border-2 border-gray-700 hover:border-[#00FF88]/50 transition p-5"
            >
              <div className="flex items-start gap-4">
                <div className={`bg-gradient-to-r ${getTypeColor(impl.recommendation_type)} rounded-lg p-3 flex-shrink-0`}>
                  {getTypeIcon(impl.recommendation_type)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <h4 className="text-white font-bold text-lg mb-1">{impl.recommendation_title}</h4>
                      <div className="flex items-center gap-3 text-sm text-gray-400">
                        <span className="flex items-center gap-1">
                          <Calendar size={14} />
                          {new Date(impl.implemented_date).toLocaleDateString()}
                        </span>
                        <span>{daysSince} days ago</span>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${badge.color}`}>
                      {badge.text}
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4 mt-4">
                    <div className="bg-[#0a0a0a]/50 rounded-lg p-3 border border-gray-700">
                      <div className="text-gray-500 text-xs mb-1">Expected Impact</div>
                      <div className="text-[#00FF88] font-bold">
                        +${impl.expected_monthly_impact.toLocaleString()}/mo
                      </div>
                    </div>

                    <div className="bg-[#0a0a0a]/50 rounded-lg p-3 border border-gray-700">
                      <div className="text-gray-500 text-xs mb-1">Gained So Far</div>
                      <div className="text-[#00D9FF] font-bold">
                        +${Math.round(daysSince > 30 ? impl.expected_monthly_impact : (impl.expected_monthly_impact / 30) * daysSince).toLocaleString()}
                      </div>
                    </div>

                    <div className="bg-[#0a0a0a]/50 rounded-lg p-3 border border-gray-700">
                      <div className="text-gray-500 text-xs mb-1">Annual Projection</div>
                      <div className="text-[#FFD60A] font-bold">
                        +${(impl.expected_monthly_impact * 12).toLocaleString()}/yr
                      </div>
                    </div>
                  </div>

                  {impl.notes && (
                    <div className="mt-3 p-3 bg-[#0a0a0a]/30 rounded-lg border border-gray-700">
                      <div className="text-gray-400 text-sm">{impl.notes}</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ROI Summary */}
      <div className="bg-gradient-to-r from-[#1a1a2e] to-[#0f0f1e] rounded-xl p-6 border-2 border-[#00D9FF]/50">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-white mb-2">Your ON1ON ROI</h3>
            <p className="text-gray-400 text-sm">
              With ON1ON Pro at $129/month, you've already gained <span className="text-[#00FF88] font-bold">${totalIncrease.toLocaleString()}</span>
            </p>
          </div>
          <div className="text-right">
            <div className="text-gray-400 text-sm mb-1">Return on Investment</div>
            <div className="text-4xl font-black bg-gradient-to-r from-[#00FF88] to-[#00D9FF] bg-clip-text text-transparent">
              {totalIncrease > 129 ? `${Math.round((totalIncrease / 129) * 100)}%` : 'Growing'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default memo(SuccessTracker);
