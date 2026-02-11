import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  TrendingUp,
  Users,
  Calendar,
  AlertCircle,
  Inbox,
  Search,
  PlusCircle,
  type LucideIcon
} from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  suggestions?: string[];
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  suggestions
}: EmptyStateProps) {
  return (
    <div
      className="flex flex-col items-center justify-center py-12 px-4 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full mb-6 animate-fade-in">
        <Icon className="w-10 h-10 text-gray-400 dark:text-gray-500" aria-hidden="true" />
      </div>

      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
        {title}
      </h3>

      <p className="text-gray-600 dark:text-gray-400 max-w-md mb-6">
        {description}
      </p>

      {action && (
        <button
          onClick={action.onClick}
          className="inline-flex items-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
          aria-label={action.label}
        >
          <PlusCircle className="w-5 h-5" aria-hidden="true" />
          <span>{action.label}</span>
        </button>
      )}

      {suggestions && suggestions.length > 0 && (
        <div className="mt-8 w-full max-w-md">
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Suggestions to get started:
          </h4>
          <ul className="space-y-2 text-left" role="list">
            {suggestions.map((suggestion, index) => (
              <li
                key={index}
                className="flex items-start space-x-2 text-sm text-gray-600 dark:text-gray-400"
              >
                <span className="text-green-500 mt-0.5" aria-hidden="true">•</span>
                <span>{suggestion}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}

export function EmptyScans() {
  const navigate = useNavigate();

  return (
    <EmptyState
      icon={FileText}
      title="No revenue scans yet"
      description="Start analyzing your food truck operation by uploading photos of your menu, interior, and exterior."
      action={{
        label: 'Create Your First Scan',
        onClick: () => navigate('/dashboard')
      }}
      suggestions={[
        'Upload clear photos of your menu board',
        'Include interior shots showing your workflow',
        'Add exterior photos of your truck and location',
        'Get actionable insights in minutes'
      ]}
    />
  );
}

export function EmptyReports() {
  return (
    <EmptyState
      icon={TrendingUp}
      title="No reports available"
      description="Complete a revenue scan to generate your first detailed analysis report with revenue optimization recommendations."
      suggestions={[
        'Each scan generates a comprehensive report',
        'Track your progress over time',
        'Compare results across different periods',
        'Download and share reports'
      ]}
    />
  );
}

export function EmptyNotifications() {
  return (
    <EmptyState
      icon={AlertCircle}
      title="All caught up!"
      description="You don't have any notifications right now. We'll notify you when there are important updates or revenue opportunities."
      suggestions={[
        'AI will alert you to revenue opportunities',
        'Get notified about permit deadlines',
        'Receive pricing optimization suggestions',
        'Stay informed about market changes'
      ]}
    />
  );
}

export function EmptyBookings() {
  const navigate = useNavigate();

  return (
    <EmptyState
      icon={Calendar}
      title="No demo bookings yet"
      description="Schedule a personalized demo to see how ON1ON can help optimize your food truck revenue."
      action={{
        label: 'Book a Demo',
        onClick: () => navigate('/#demo-booking')
      }}
      suggestions={[
        'Get a personalized walkthrough',
        'Learn about revenue optimization strategies',
        'Discover hidden revenue opportunities',
        'Ask questions and get expert advice'
      ]}
    />
  );
}

export function EmptySearchResults() {
  return (
    <EmptyState
      icon={Search}
      title="No results found"
      description="We couldn't find anything matching your search. Try different keywords or check your filters."
      suggestions={[
        'Check your spelling',
        'Try more general keywords',
        'Remove some filters',
        'Browse all items instead'
      ]}
    />
  );
}

export function EmptyReferrals() {
  const navigate = useNavigate();

  return (
    <EmptyState
      icon={Users}
      title="No referrals yet"
      description="Share your unique referral link with other food truck owners and earn $500 for each successful referral."
      action={{
        label: 'Share Referral Link',
        onClick: () => navigate('/referrals')
      }}
      suggestions={[
        'Earn $500 per successful referral',
        'Your friends get $50 credit',
        'No limit on earnings',
        'Track all referrals in your dashboard'
      ]}
    />
  );
}