import { useState, useEffect } from 'react';
import { TrendingDown, Zap, Database, DollarSign } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface CostMetrics {
  monthlySpend: number;
  cachedSavings: number;
  savingsPercentage: number;
  totalOperations: number;
  cacheHitRate: number;
  projectedCost: number;
  tierLimit: number;
}

export default function AICostMonitor() {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<CostMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadMetrics();
    }
  }, [user]);

  const loadMetrics = async () => {
    try {
      const { data, error } = await supabase
        .rpc('get_ai_cost_analytics', { p_user_id: user!.id });

      if (error) throw error;

      // Get user's tier limit
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('subscription_tier')
        .eq('user_id', user!.id)
        .single();

      const tierLimits: Record<string, number> = {
        free: 2,
        starter: 10,
        pro: 50,
        enterprise: 200,
        autopilot: 500,
      };

      setMetrics({
        monthlySpend: data?.monthly_spend || 0,
        cachedSavings: data?.cached_savings || 0,
        savingsPercentage: data?.savings_percentage || 0,
        totalOperations: data?.total_operations || 0,
        cacheHitRate: data?.cache_hit_rate || 0,
        projectedCost: data?.projected_cost || 0,
        tierLimit: tierLimits[profile?.subscription_tier || 'free'],
      });
    } catch (error) {
      console.error('Error loading AI cost metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !metrics) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            <div className="h-16 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  const usagePercentage = (metrics.monthlySpend / metrics.tierLimit) * 100;
  const isApproachingLimit = usagePercentage > 80;

  return (
    <div className="space-y-4">
      {/* Main Stats */}
      <div className="bg-gradient-to-br from-[#00D9FF]/10 to-[#7B61FF]/10 rounded-lg shadow-lg p-6 border border-[#00D9FF]/20">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-[#00D9FF]" />
          AI Cost Optimization
        </h3>

        <div className="grid grid-cols-2 gap-4">
          {/* Monthly Spend */}
          <div>
            <div className="text-sm text-gray-600 mb-1">This Month</div>
            <div className="text-2xl font-bold text-gray-900">
              ${metrics.monthlySpend.toFixed(2)}
            </div>
            <div className="text-xs text-gray-500">
              of ${metrics.tierLimit} limit
            </div>
          </div>

          {/* Savings */}
          <div>
            <div className="text-sm text-gray-600 mb-1 flex items-center gap-1">
              <TrendingDown className="w-4 h-4 text-green-600" />
              Saved via Cache
            </div>
            <div className="text-2xl font-bold text-green-600">
              ${metrics.cachedSavings.toFixed(2)}
            </div>
            <div className="text-xs text-gray-500">
              {metrics.savingsPercentage.toFixed(0)}% cache hit rate
            </div>
          </div>
        </div>

        {/* Usage Bar */}
        <div className="mt-4">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-600">Usage</span>
            <span className={`font-medium ${isApproachingLimit ? 'text-amber-600' : 'text-gray-900'}`}>
              {usagePercentage.toFixed(0)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${
                usagePercentage > 90
                  ? 'bg-red-600'
                  : usagePercentage > 80
                  ? 'bg-amber-500'
                  : 'bg-green-600'
              }`}
              style={{ width: `${Math.min(usagePercentage, 100)}%` }}
            ></div>
          </div>
          {isApproachingLimit && (
            <p className="text-xs text-amber-600 mt-1">
              You're using {usagePercentage.toFixed(0)}% of your monthly AI budget
            </p>
          )}
        </div>
      </div>

      {/* Detailed Stats */}
      <div className="grid grid-cols-2 gap-4">
        {/* Operations */}
        <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <Database className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-gray-600">Operations</span>
          </div>
          <div className="text-xl font-bold text-gray-900">
            {metrics.totalOperations}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {metrics.cacheHitRate.toFixed(0)}% from cache
          </div>
        </div>

        {/* Projected Cost */}
        <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-4 h-4 text-green-600" />
            <span className="text-sm font-medium text-gray-600">Projected</span>
          </div>
          <div className="text-xl font-bold text-gray-900">
            ${metrics.projectedCost.toFixed(2)}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            End of month estimate
          </div>
        </div>
      </div>

      {/* Cost Breakdown */}
      <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
        <h4 className="text-sm font-semibold text-gray-900 mb-3">
          How We Save You Money
        </h4>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Without optimization:</span>
            <span className="font-medium text-gray-400 line-through">
              ${(metrics.monthlySpend / (1 - metrics.savingsPercentage / 100)).toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Cache savings:</span>
            <span className="font-medium text-green-600">
              -${metrics.cachedSavings.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between pt-2 border-t border-gray-200">
            <span className="text-gray-900 font-medium">Your actual cost:</span>
            <span className="font-bold text-[#00D9FF]">
              ${metrics.monthlySpend.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Optimization Tips */}
      {metrics.cacheHitRate < 30 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-blue-900 mb-2">
            💡 Optimization Tip
          </h4>
          <p className="text-sm text-blue-800">
            Your cache hit rate is {metrics.cacheHitRate.toFixed(0)}%. Analyzing similar content
            multiple times costs more. Wait 24 hours between scans of the same menu to save money.
          </p>
        </div>
      )}

      {usagePercentage > 90 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-amber-900 mb-2">
            ⚠️ Approaching Limit
          </h4>
          <p className="text-sm text-amber-800">
            You've used {usagePercentage.toFixed(0)}% of your AI budget. Consider upgrading
            to continue using AI features this month.
          </p>
        </div>
      )}
    </div>
  );
}
