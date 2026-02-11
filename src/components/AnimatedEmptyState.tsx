import { LucideIcon } from 'lucide-react';
import EnhancedButton from './EnhancedButton';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  illustration?: 'revenue' | 'reports' | 'analytics' | 'settings' | 'search';
}

export function AnimatedEmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  illustration
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center animate-fade-in">
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-gradient-to-r from-[#00FF88]/20 to-[#00D9FF]/20 rounded-full blur-2xl animate-pulse-slow" />

        <div className="relative bg-gradient-to-br from-[#1a1a2e] to-black p-8 rounded-full border border-gray-700 shadow-2xl animate-float">
          <Icon className="w-16 h-16 text-[#00D9FF] animate-bounce-subtle" />
        </div>
      </div>

      {illustration && <Illustration type={illustration} />}

      <h3 className="text-2xl font-bold mb-2 text-white animate-slide-up">
        {title}
      </h3>

      <p className="text-gray-400 max-w-md mb-8 animate-slide-up animation-delay-100">
        {description}
      </p>

      <div className="flex flex-wrap gap-3 justify-center animate-slide-up animation-delay-200">
        {actionLabel && onAction && (
          <EnhancedButton
            variant="primary"
            onClick={onAction}
            className="shadow-lg hover:shadow-xl transition-shadow"
          >
            {actionLabel}
          </EnhancedButton>
        )}

        {secondaryActionLabel && onSecondaryAction && (
          <EnhancedButton
            variant="secondary"
            onClick={onSecondaryAction}
          >
            {secondaryActionLabel}
          </EnhancedButton>
        )}
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }

        @keyframes bounce-subtle {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }

        @keyframes pulse-slow {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 0.8; }
        }

        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-float {
          animation: float 3s ease-in-out infinite;
        }

        .animate-bounce-subtle {
          animation: bounce-subtle 2s ease-in-out infinite;
        }

        .animate-pulse-slow {
          animation: pulse-slow 3s ease-in-out infinite;
        }

        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }

        .animate-slide-up {
          animation: slide-up 0.6s ease-out;
        }

        .animation-delay-100 {
          animation-delay: 0.1s;
          opacity: 0;
          animation-fill-mode: forwards;
        }

        .animation-delay-200 {
          animation-delay: 0.2s;
          opacity: 0;
          animation-fill-mode: forwards;
        }
      `}</style>
    </div>
  );
}

function Illustration({ type }: { type: string }) {
  const illustrations = {
    revenue: (
      <svg className="w-64 h-32 mb-6 opacity-50" viewBox="0 0 200 100">
        <defs>
          <linearGradient id="revenueGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00FF88" />
            <stop offset="100%" stopColor="#00D9FF" />
          </linearGradient>
        </defs>
        <path
          d="M 0 80 Q 50 20, 100 40 T 200 20"
          stroke="url(#revenueGradient)"
          strokeWidth="3"
          fill="none"
          className="animate-draw-line"
        />
        <circle cx="0" cy="80" r="4" fill="#00FF88" className="animate-pulse" />
        <circle cx="100" cy="40" r="4" fill="#00D9FF" className="animate-pulse animation-delay-100" />
        <circle cx="200" cy="20" r="4" fill="#00FF88" className="animate-pulse animation-delay-200" />
      </svg>
    ),
    reports: (
      <svg className="w-64 h-32 mb-6 opacity-50" viewBox="0 0 200 100">
        <rect x="20" y="30" width="15" height="50" rx="2" fill="#00FF88" className="animate-grow" />
        <rect x="50" y="20" width="15" height="60" rx="2" fill="#00D9FF" className="animate-grow animation-delay-100" />
        <rect x="80" y="40" width="15" height="40" rx="2" fill="#B537F2" className="animate-grow animation-delay-200" />
        <rect x="110" y="10" width="15" height="70" rx="2" fill="#FFD700" className="animate-grow animation-delay-300" />
      </svg>
    ),
    analytics: (
      <svg className="w-64 h-32 mb-6 opacity-50" viewBox="0 0 200 100">
        <circle cx="100" cy="50" r="40" stroke="#00D9FF" strokeWidth="3" fill="none" className="animate-pulse" />
        <circle cx="100" cy="50" r="30" stroke="#00FF88" strokeWidth="3" fill="none" className="animate-pulse animation-delay-100" />
        <circle cx="100" cy="50" r="20" stroke="#B537F2" strokeWidth="3" fill="none" className="animate-pulse animation-delay-200" />
      </svg>
    ),
    search: (
      <svg className="w-64 h-32 mb-6 opacity-50" viewBox="0 0 200 100">
        <circle cx="70" cy="50" r="30" stroke="#00D9FF" strokeWidth="3" fill="none" />
        <line x1="95" y1="75" x2="130" y2="110" stroke="#00D9FF" strokeWidth="3" className="animate-draw-line" />
      </svg>
    ),
    settings: (
      <svg className="w-64 h-32 mb-6 opacity-50" viewBox="0 0 200 100">
        <circle cx="100" cy="50" r="15" fill="none" stroke="#00D9FF" strokeWidth="2" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => {
          const rad = (angle * Math.PI) / 180;
          const x = 100 + Math.cos(rad) * 30;
          const y = 50 + Math.sin(rad) * 30;
          return (
            <rect
              key={i}
              x={x - 3}
              y={y - 8}
              width="6"
              height="16"
              rx="2"
              fill="#00FF88"
              transform={`rotate(${angle} ${x} ${y})`}
              className="animate-pulse"
              style={{ animationDelay: `${i * 0.1}s` }}
            />
          );
        })}
      </svg>
    )
  };

  return illustrations[type as keyof typeof illustrations] || null;
}
