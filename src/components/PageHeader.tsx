import { ArrowLeft, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../lib/routes';

interface PageHeaderProps {
  title?: string;
  subtitle?: string;
  onLogout?: () => void | Promise<void>;
  showBackButton?: boolean;
  backLabel?: string;
  backTo?: string;
}

export default function PageHeader({
  title,
  subtitle,
  onLogout,
  showBackButton = true,
  backLabel = 'Back to Dashboard',
  backTo = ROUTES.DASHBOARD,
}: PageHeaderProps) {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate(backTo);
  };

  const handleLogout = async () => {
    if (onLogout) {
      await onLogout();
    }
  };

  return (
    <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl border border-[#00D9FF]/30 p-6 mb-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {showBackButton && (
            <button
              onClick={handleBack}
              className="flex items-center gap-2 px-4 py-3 min-h-[48px] text-[#00D9FF] hover:text-[#00FF88] hover:bg-[#00FF88]/10 rounded-lg transition focus:outline-none focus:ring-2 focus:ring-[#00FF88] focus:ring-offset-2 focus:ring-offset-[#0a0a0a] active:scale-95"
              aria-label={backLabel}
            >
              <ArrowLeft size={20} />
              <span className="font-semibold hidden sm:inline">{backLabel}</span>
            </button>
          )}

          {title && (
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white">
                {title}
              </h1>
              {subtitle && (
                <p className="text-gray-400 mt-1">{subtitle}</p>
              )}
            </div>
          )}
        </div>

        {onLogout && (
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-3 min-h-[48px] text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-[#0a0a0a] active:scale-95"
            aria-label="Logout from dashboard"
          >
            <LogOut size={20} />
            <span className="font-semibold hidden sm:inline">Logout</span>
          </button>
        )}
      </div>
    </div>
  );
}
