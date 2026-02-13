import { useState, useEffect, memo, useMemo, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import {
  DollarSign,
  MessageSquare,
  Calendar,
  Clock,
  CheckCircle,
  Circle,
  Zap,
  TrendingUp,
  ChevronRight,
  Loader2
} from 'lucide-react';
import Modal from './Modal';

interface QuickWin {
  quick_win_id: string;
  title: string;
  description: string;
  category: string;
  time_to_implement: string;
  expected_monthly_revenue: number;
  difficulty: string;
  action_items: string[];
  icon: string;
  status: 'pending' | 'in_progress' | 'completed' | 'abandoned';
  started_at?: string;
  completed_at?: string;
  actual_monthly_revenue?: number;
}

interface QuickWinsProps {
  onComplete?: () => void;
}

function QuickWins({ onComplete }: QuickWinsProps) {
  const { user } = useAuth();
  const [quickWins, setQuickWins] = useState<QuickWin[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedWin, setSelectedWin] = useState<QuickWin | null>(null);
  const [implementing, setImplementing] = useState(false);

  useEffect(() => {
    if (user) {
      loadQuickWins();
    }
  }, [user]);

  const loadQuickWins = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase.rpc('get_user_quick_wins', {
        p_user_id: user.id
      });

      if (error) throw error;

      setQuickWins(data || []);
    } catch (error) {
      // Error loading quick wins - silent fail
    } finally {
      setLoading(false);
    }
  };

  const toggleQuickWin = useCallback(async (quickWinId: string, currentStatus: string) => {
    if (!user) return;

    try {
      const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
      const now = new Date().toISOString();

      const { error } = await supabase
        .from('user_quick_wins')
        .upsert({
          user_id: user.id,
          quick_win_id: quickWinId,
          status: newStatus,
          started_at: newStatus === 'completed' ? now : null,
          completed_at: newStatus === 'completed' ? now : null,
          updated_at: now
        }, { onConflict: 'user_id,quick_win_id' });

      if (error) throw error;

      await loadQuickWins();

      if (onComplete) {
        onComplete();
      }
    } catch (error) {
      // Error toggling quick win - silent fail
    }
  }, [user, onComplete]);

  const handleImplementAll = async () => {
    if (!user || implementing) return;

    setImplementing(true);

    try {
      const now = new Date().toISOString();
      const pendingWins = quickWins.filter(qw => qw.status === 'pending');

      for (const win of pendingWins) {
        await supabase
          .from('user_quick_wins')
          .upsert({
            user_id: user.id,
            quick_win_id: win.quick_win_id,
            status: 'in_progress',
            started_at: now,
            updated_at: now
          }, { onConflict: 'user_id,quick_win_id' });
      }

      await loadQuickWins();

      if (pendingWins.length > 0) {
        setSelectedWin(pendingWins[0]);
      }
    } catch (error) {
      // Error implementing all - silent fail
    } finally {
      setImplementing(false);
    }
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'dollar-sign':
        return <DollarSign size={24} />;
      case 'message-square':
        return <MessageSquare size={24} />;
      case 'calendar':
        return <Calendar size={24} />;
      default:
        return <Zap size={24} />;
    }
  };

  const totalPotential = useMemo(() => quickWins.reduce((sum, qw) => sum + qw.expected_monthly_revenue, 0), [quickWins]);
  const totalCompleted = useMemo(() => quickWins
    .filter(qw => qw.status === 'completed')
    .reduce((sum, qw) => sum + qw.expected_monthly_revenue, 0), [quickWins]);
  const completedCount = useMemo(() => quickWins.filter(qw => qw.status === 'completed').length, [quickWins]);
  const allCompleted = useMemo(() => quickWins.length > 0 && completedCount === quickWins.length, [quickWins.length, completedCount]);

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-8 border-2 border-[#FFD60A]/30 text-center">
        <Loader2 size={32} className="animate-spin text-[#FFD60A] mx-auto" />
        <p className="text-gray-400 mt-4">Loading quick wins...</p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-gradient-to-br from-[#FFD60A]/20 via-[#00FF88]/20 to-[#00D9FF]/20 rounded-2xl p-6 sm:p-8 border-2 border-[#FFD60A] relative overflow-hidden">
        {/* Pulsing glow effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#FFD60A]/0 via-[#FFD60A]/10 to-[#FFD60A]/0 animate-pulse" />

        <div className="relative z-10">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-[#FFD60A] to-[#FFA500] rounded-xl p-3">
                <Zap size={32} className="text-black" />
              </div>
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-white mb-1">
                  QUICK WINS
                </h2>
                <p className="text-gray-300 text-sm sm:text-base">
                  Less than 1 hour each • ${totalPotential.toLocaleString()}/month total
                </p>
              </div>
            </div>

            {allCompleted && (
              <div className="bg-[#00FF88] rounded-full px-4 py-2 flex items-center gap-2">
                <CheckCircle size={20} className="text-black" />
                <span className="text-black font-bold text-sm">ALL DONE!</span>
              </div>
            )}
          </div>

          {/* Progress Bar */}
          {quickWins.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-white">
                  {completedCount} of {quickWins.length} completed
                </span>
                <span className="text-sm font-bold text-[#00FF88]">
                  ${totalCompleted.toLocaleString()} / ${totalPotential.toLocaleString()}/mo
                </span>
              </div>
              <div className="h-3 bg-black/50 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#00FF88] to-[#00D9FF] transition-all duration-500"
                  style={{ width: `${quickWins.length > 0 ? (completedCount / quickWins.length) * 100 : 0}%` }}
                />
              </div>
            </div>
          )}

          {/* Quick Wins List */}
          <div className="space-y-3 mb-6">
            {quickWins.map((win) => (
              <div
                key={win.quick_win_id}
                className={`bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl p-4 border-2 transition-all cursor-pointer ${
                  win.status === 'completed'
                    ? 'border-[#00FF88] opacity-75'
                    : 'border-gray-700 hover:border-[#FFD60A]'
                }`}
                onClick={() => setSelectedWin(win)}
              >
                <div className="flex items-start gap-4">
                  {/* Checkbox */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleQuickWin(win.quick_win_id, win.status);
                    }}
                    className="flex-shrink-0 mt-1 focus:outline-none focus:ring-2 focus:ring-[#FFD60A] focus:ring-offset-2 focus:ring-offset-[#0a0a0a] rounded active:scale-95"
                    role="checkbox"
                    aria-checked={win.status === 'completed'}
                    aria-label={win.status === 'completed' ? `Mark "${win.title}" as incomplete` : `Mark "${win.title}" as complete`}
                  >
                    {win.status === 'completed' ? (
                      <CheckCircle size={24} className="text-[#00FF88]" aria-hidden="true" />
                    ) : (
                      <Circle size={24} className="text-gray-500 hover:text-[#FFD60A]" aria-hidden="true" />
                    )}
                  </button>

                  {/* Icon */}
                  <div className={`flex-shrink-0 rounded-lg p-2 ${
                    win.status === 'completed'
                      ? 'bg-[#00FF88]/20'
                      : 'bg-gradient-to-r from-[#FFD60A]/20 to-[#FFA500]/20'
                  }`}>
                    <div className={win.status === 'completed' ? 'text-[#00FF88]' : 'text-[#FFD60A]'}>
                      {getIcon(win.icon)}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className={`font-bold text-base sm:text-lg ${
                        win.status === 'completed' ? 'text-gray-400 line-through' : 'text-white'
                      }`}>
                        {win.title}
                      </h3>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-[#00FF88] font-black text-lg sm:text-xl whitespace-nowrap">
                          +${win.expected_monthly_revenue}/mo
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs sm:text-sm text-gray-400 mb-2">
                      <div className="flex items-center gap-1">
                        <Clock size={14} />
                        <span>{win.time_to_implement}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <TrendingUp size={14} />
                        <span className="capitalize">{win.difficulty}</span>
                      </div>
                    </div>

                    <p className="text-sm text-gray-300 line-clamp-2">
                      {win.description}
                    </p>
                  </div>

                  {/* Arrow */}
                  <ChevronRight size={20} className="text-gray-500 flex-shrink-0 mt-1" />
                </div>
              </div>
            ))}
          </div>

          {/* CTA Button */}
          {!allCompleted && (
            <button
              onClick={handleImplementAll}
              disabled={implementing}
              className="w-full bg-gradient-to-r from-[#FFD60A] to-[#FFA500] text-black py-4 px-6 rounded-xl font-black text-lg sm:text-xl hover:shadow-[0_0_40px_rgba(255,214,10,0.6)] transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 focus:outline-none focus:ring-2 focus:ring-[#FFD60A] focus:ring-offset-2 focus:ring-offset-[#0a0a0a] active:scale-95"
              aria-label={implementing ? 'Starting quick wins implementation' : `Implement ${quickWins.filter(qw => qw.status === 'pending').length} quick wins now`}
              aria-busy={implementing}
            >
              {implementing ? (
                <>
                  <Loader2 size={24} className="animate-spin" aria-hidden="true" />
                  Starting...
                </>
              ) : (
                <>
                  <Zap size={24} aria-hidden="true" />
                  Implement These {quickWins.filter(qw => qw.status === 'pending').length} Now
                  <TrendingUp size={24} aria-hidden="true" />
                </>
              )}
            </button>
          )}

          {allCompleted && (
            <div className="bg-gradient-to-r from-[#00FF88]/20 to-[#00D9FF]/20 rounded-xl p-6 border border-[#00FF88] text-center">
              <CheckCircle size={48} className="text-[#00FF88] mx-auto mb-3" />
              <h3 className="text-2xl font-black text-white mb-2">
                All Quick Wins Complete!
              </h3>
              <p className="text-gray-300 mb-4">
                You've captured ${totalCompleted.toLocaleString()}/month in new revenue.
              </p>
              <div className="text-sm text-gray-400">
                Check your Success Tracker to see the real-time impact on your business.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Detail Modal */}
      {selectedWin && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedWin(null)}
          title={selectedWin.title}
        >
          <div className="space-y-6">
            {/* Header Stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-[#0a0a0a] rounded-lg p-3 border border-[#00FF88]/30 text-center">
                <div className="text-2xl font-black text-[#00FF88]">
                  +${selectedWin.expected_monthly_revenue}
                </div>
                <div className="text-xs text-gray-400">per month</div>
              </div>
              <div className="bg-[#0a0a0a] rounded-lg p-3 border border-[#FFD60A]/30 text-center">
                <div className="text-2xl font-black text-[#FFD60A]">
                  {selectedWin.time_to_implement}
                </div>
                <div className="text-xs text-gray-400">to implement</div>
              </div>
              <div className="bg-[#0a0a0a] rounded-lg p-3 border border-[#00D9FF]/30 text-center">
                <div className="text-2xl font-black text-[#00D9FF] capitalize">
                  {selectedWin.difficulty}
                </div>
                <div className="text-xs text-gray-400">difficulty</div>
              </div>
            </div>

            {/* Description */}
            <div>
              <h3 className="text-lg font-bold text-white mb-2">Why This Works</h3>
              <p className="text-gray-300 leading-relaxed">{selectedWin.description}</p>
            </div>

            {/* Action Items */}
            <div>
              <h3 className="text-lg font-bold text-white mb-3">Step-by-Step Implementation</h3>
              <div className="space-y-2">
                {selectedWin.action_items.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 bg-[#0a0a0a] rounded-lg p-3 border border-gray-700"
                  >
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#FFD60A] text-black flex items-center justify-center font-bold text-sm">
                      {index + 1}
                    </div>
                    <p className="text-gray-300 text-sm flex-1">{item}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              {selectedWin.status !== 'completed' ? (
                <button
                  onClick={() => {
                    toggleQuickWin(selectedWin.quick_win_id, selectedWin.status);
                    setSelectedWin(null);
                  }}
                  className="flex-1 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black py-3 px-6 rounded-lg font-bold hover:shadow-[0_0_30px_rgba(0,255,136,0.5)] transition focus:outline-none focus:ring-2 focus:ring-[#00FF88] focus:ring-offset-2 active:scale-95"
                  aria-label={`Mark ${selectedWin.title} as complete`}
                >
                  <CheckCircle size={20} className="inline mr-2" aria-hidden="true" />
                  Mark as Complete
                </button>
              ) : (
                <button
                  onClick={() => {
                    toggleQuickWin(selectedWin.quick_win_id, selectedWin.status);
                    setSelectedWin(null);
                  }}
                  className="flex-1 bg-gray-700 text-white py-3 px-6 rounded-lg font-bold hover:bg-gray-600 transition focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 active:scale-95"
                  aria-label={`Mark ${selectedWin.title} as incomplete`}
                >
                  <Circle size={20} className="inline mr-2" aria-hidden="true" />
                  Mark as Incomplete
                </button>
              )}

              <button
                onClick={() => setSelectedWin(null)}
                className="px-6 py-3 border-2 border-gray-600 text-gray-300 rounded-lg font-semibold hover:bg-gray-800 transition focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 active:scale-95"
                aria-label="Close quick win details"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

export default memo(QuickWins);
