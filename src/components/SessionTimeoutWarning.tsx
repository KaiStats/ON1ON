import { useEffect, useState } from 'react';
import { Clock, X } from 'lucide-react';
import Modal from './Modal';
import { formatRemainingTime } from '../lib/sessionTimeout';

interface SessionTimeoutWarningProps {
  isWarning: boolean;
  remainingTime: number;
  onExtend: () => void;
  onLogout: () => void;
}

export default function SessionTimeoutWarning({
  isWarning,
  remainingTime,
  onExtend,
  onLogout
}: SessionTimeoutWarningProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(isWarning);
  }, [isWarning]);

  if (!isVisible) return null;

  return (
    <Modal isOpen={isVisible} onClose={onExtend} className="max-w-md">
      <div className="p-6">
        <div className="flex items-start gap-4 mb-4">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 rounded-full bg-yellow-500/10 flex items-center justify-center">
              <Clock className="text-yellow-500" size={24} />
            </div>
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-white mb-2">
              Session Expiring Soon
            </h2>
            <p className="text-gray-300 text-sm leading-relaxed mb-4">
              Your session will expire due to inactivity. You will be automatically logged out in:
            </p>
            <div className="text-center p-4 bg-black/30 rounded-lg border-2 border-yellow-500/20">
              <div className="text-4xl font-bold text-yellow-500 font-mono">
                {formatRemainingTime(remainingTime)}
              </div>
              <div className="text-sm text-gray-400 mt-2">
                minutes:seconds
              </div>
            </div>
          </div>
          <button
            onClick={onExtend}
            className="flex-shrink-0 text-gray-400 hover:text-white transition-colors"
            aria-label="Close warning"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mt-6 space-y-3">
          <button
            onClick={onExtend}
            className="w-full px-6 py-3 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold rounded-lg hover:shadow-lg hover:shadow-[#00FF88]/50 transition-all min-h-[48px]"
          >
            Stay Logged In
          </button>
          <button
            onClick={onLogout}
            className="w-full px-6 py-3 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600 transition-colors min-h-[48px]"
          >
            Log Out Now
          </button>
        </div>

        <div className="mt-4 text-center text-sm text-gray-400">
          <p>For your security, we automatically log you out after 30 minutes of inactivity.</p>
        </div>
      </div>
    </Modal>
  );
}
