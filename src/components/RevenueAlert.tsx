import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { toastSuccess, toastError } from '../lib/toastUtils';
import {
  DollarSign,
  MapPin,
  FileText,
  Calendar,
  AlertTriangle,
  TrendingUp,
  Users,
  UtensilsCrossed,
  Cloud,
  CheckCircle,
  X,
  ExternalLink,
  ChevronRight,
  Star,
} from 'lucide-react';

export interface Alert {
  id: string;
  alert_type: 'pricing' | 'location' | 'permit' | 'event' | 'violation' | 'weather' | 'competition' | 'menu' | 'staffing';
  title: string;
  description: string;
  impact_amount: number;
  priority: 1 | 2 | 3 | 4 | 5;
  status: 'new' | 'viewed' | 'acted_on' | 'dismissed';
  action_url?: string;
  created_at?: string;
  expires_at?: string;
}

interface RevenueAlertProps {
  alert: Alert;
  onStatusChange?: (alertId: string, newStatus: Alert['status']) => void;
  onDismiss?: (alertId: string) => void;
  onImplemented?: () => void;
}

const alertConfig = {
  pricing: {
    icon: DollarSign,
    color: 'from-[#00FF88] to-[#00D9FF]',
    bgColor: 'bg-[#00FF88]/10',
    borderColor: 'border-[#00FF88]/30',
    textColor: 'text-[#00FF88]',
  },
  location: {
    icon: MapPin,
    color: 'from-[#00D9FF] to-[#00FF88]',
    bgColor: 'bg-[#00D9FF]/10',
    borderColor: 'border-[#00D9FF]/30',
    textColor: 'text-[#00D9FF]',
  },
  permit: {
    icon: FileText,
    color: 'from-[#FF006E] to-[#FF4D8D]',
    bgColor: 'bg-[#FF006E]/10',
    borderColor: 'border-[#FF006E]/30',
    textColor: 'text-[#FF006E]',
  },
  event: {
    icon: Calendar,
    color: 'from-[#FFD60A] to-[#FFC300]',
    bgColor: 'bg-[#FFD60A]/10',
    borderColor: 'border-[#FFD60A]/30',
    textColor: 'text-[#FFD60A]',
  },
  violation: {
    icon: AlertTriangle,
    color: 'from-[#FF006E] to-[#FF0000]',
    bgColor: 'bg-[#FF006E]/10',
    borderColor: 'border-[#FF006E]/30',
    textColor: 'text-[#FF006E]',
  },
  weather: {
    icon: Cloud,
    color: 'from-[#00D9FF] to-[#0099FF]',
    bgColor: 'bg-[#00D9FF]/10',
    borderColor: 'border-[#00D9FF]/30',
    textColor: 'text-[#00D9FF]',
  },
  competition: {
    icon: Users,
    color: 'from-[#FF4D8D] to-[#FF006E]',
    bgColor: 'bg-[#FF4D8D]/10',
    borderColor: 'border-[#FF4D8D]/30',
    textColor: 'text-[#FF4D8D]',
  },
  menu: {
    icon: UtensilsCrossed,
    color: 'from-[#00FF88] to-[#00D9FF]',
    bgColor: 'bg-[#00FF88]/10',
    borderColor: 'border-[#00FF88]/30',
    textColor: 'text-[#00FF88]',
  },
  staffing: {
    icon: Users,
    color: 'from-[#FFD60A] to-[#00FF88]',
    bgColor: 'bg-[#FFD60A]/10',
    borderColor: 'border-[#FFD60A]/30',
    textColor: 'text-[#FFD60A]',
  },
};

const priorityLabels = {
  5: { label: 'Critical', color: 'text-[#FF006E]' },
  4: { label: 'High', color: 'text-[#FFD60A]' },
  3: { label: 'Medium', color: 'text-[#00D9FF]' },
  2: { label: 'Low', color: 'text-gray-400' },
  1: { label: 'Info', color: 'text-gray-500' },
};

export default function RevenueAlert({ alert, onStatusChange, onDismiss, onImplemented }: RevenueAlertProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSavingImplementation, setIsSavingImplementation] = useState(false);
  const config = alertConfig[alert.alert_type];
  const Icon = config.icon;
  const priorityInfo = priorityLabels[alert.priority];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleMarkActedOn = () => {
    if (onStatusChange) {
      onStatusChange(alert.id, 'acted_on');
    }
  };

  const handleMarkImplemented = async () => {
    if (isSavingImplementation) return;

    try {
      setIsSavingImplementation(true);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('implemented_recommendations')
        .insert({
          user_id: user.id,
          alert_id: alert.id,
          recommendation_type: alert.alert_type,
          recommendation_title: alert.title,
          expected_monthly_impact: alert.impact_amount,
          baseline_revenue: 12000,
          validation_status: 'pending'
        });

      if (error) throw error;

      if (onStatusChange) {
        onStatusChange(alert.id, 'acted_on');
      }

      if (onImplemented) {
        onImplemented();
      }

      toastSuccess('Successfully tracked! This recommendation is now being monitored in your Success Tracker.');
    } catch (error) {
      console.error('Error saving implementation:', error);
      toastError('Failed to save implementation. Please try again.');
    } finally {
      setIsSavingImplementation(false);
    }
  };

  const handleDismiss = () => {
    if (onDismiss) {
      onDismiss(alert.id);
    }
  };

  return (
    <div
      className={`bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl border-2 ${config.borderColor} p-6 transition-all duration-300 hover:shadow-[0_0_30px_rgba(0,217,255,0.2)] ${
        alert.status === 'acted_on' ? 'opacity-60' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4 flex-1">
          <div className={`${config.bgColor} rounded-lg p-3 flex-shrink-0`}>
            <Icon size={24} className={config.textColor} />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <h3 className="text-lg font-bold text-white">{alert.title}</h3>
              {alert.status === 'new' && (
                <span className="px-2 py-0.5 bg-[#FF006E]/20 text-[#FF006E] text-xs font-bold rounded-full">
                  NEW
                </span>
              )}
              {alert.status === 'acted_on' && (
                <span className="px-2 py-0.5 bg-[#00FF88]/20 text-[#00FF88] text-xs font-bold rounded-full flex items-center gap-1">
                  <CheckCircle size={12} />
                  COMPLETED
                </span>
              )}
            </div>

            <p className="text-gray-300 text-sm mb-3 leading-relaxed">
              {isExpanded ? alert.description : `${alert.description.slice(0, 120)}${alert.description.length > 120 ? '...' : ''}`}
            </p>

            {alert.description.length > 120 && (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-[#00D9FF] text-sm font-semibold hover:text-[#00FF88] transition flex items-center gap-1 mb-3"
              >
                {isExpanded ? 'Show less' : 'Read more'}
                <ChevronRight size={14} className={`transform transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
              </button>
            )}

            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <TrendingUp size={16} className="text-[#00FF88]" />
                <span className="text-xl font-black bg-gradient-to-r from-[#00FF88] to-[#00D9FF] bg-clip-text text-transparent">
                  {formatCurrency(alert.impact_amount)}
                </span>
                <span className="text-xs text-gray-500">potential impact</span>
              </div>

              <div className={`px-2 py-1 rounded-lg text-xs font-bold ${priorityInfo.color}`}>
                {priorityInfo.label} Priority
              </div>
            </div>

            {alert.action_url && alert.status !== 'acted_on' && (
              <div className="mt-4 flex gap-2 flex-wrap">
                <a
                  href={alert.action_url}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold rounded-lg hover:shadow-[0_0_20px_rgba(0,255,136,0.5)] transition transform hover:scale-105 text-sm"
                >
                  Take Action
                  <ExternalLink size={14} />
                </a>
                <button
                  onClick={handleMarkImplemented}
                  disabled={isSavingImplementation}
                  className="flex items-center gap-2 px-4 py-2 bg-[#FFD60A]/20 border-2 border-[#FFD60A] text-[#FFD60A] font-bold rounded-lg hover:bg-[#FFD60A]/30 transition text-sm disabled:opacity-50"
                >
                  <Star size={14} />
                  {isSavingImplementation ? 'Saving...' : 'Mark Implemented'}
                </button>
                <button
                  onClick={handleMarkActedOn}
                  className="px-4 py-2 border border-[#00FF88]/50 text-[#00FF88] font-semibold rounded-lg hover:bg-[#00FF88]/10 transition text-sm"
                >
                  Mark Complete
                </button>
              </div>
            )}

            {!alert.action_url && alert.status !== 'acted_on' && (
              <div className="mt-4 flex gap-2 flex-wrap">
                <button
                  onClick={handleMarkImplemented}
                  disabled={isSavingImplementation}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#FFD60A] to-[#FFA500] text-black font-bold rounded-lg hover:shadow-[0_0_20px_rgba(255,214,10,0.5)] transition text-sm disabled:opacity-50"
                >
                  <Star size={14} />
                  {isSavingImplementation ? 'Saving...' : 'Mark Implemented & Track'}
                </button>
                <button
                  onClick={handleMarkActedOn}
                  className="px-4 py-2 bg-[#00D9FF]/20 text-[#00D9FF] font-semibold rounded-lg hover:bg-[#00D9FF]/30 transition text-sm"
                >
                  Mark as Done
                </button>
              </div>
            )}
          </div>
        </div>

        {alert.status !== 'acted_on' && (
          <button
            onClick={handleDismiss}
            className="text-gray-500 hover:text-[#FF006E] transition flex-shrink-0"
            title="Dismiss alert"
          >
            <X size={20} />
          </button>
        )}
      </div>
    </div>
  );
}
