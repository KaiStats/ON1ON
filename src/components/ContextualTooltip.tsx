import { useState, useEffect, ReactNode } from 'react';
import { X, Info } from 'lucide-react';

interface ContextualTooltipProps {
  id: string;
  title: string;
  content: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  children: ReactNode;
  showDelay?: number;
  permanent?: boolean;
}

export default function ContextualTooltip({
  id,
  title,
  content,
  position = 'top',
  children,
  showDelay = 1000,
  permanent = false
}: ContextualTooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem(`tooltip_dismissed_${id}`);
    if (dismissed && !permanent) {
      setIsDismissed(true);
      return;
    }

    const timer = setTimeout(() => {
      setIsVisible(true);
    }, showDelay);

    return () => clearTimeout(timer);
  }, [id, showDelay, permanent]);

  const handleDismiss = () => {
    setIsVisible(false);
    setIsDismissed(true);
    if (!permanent) {
      localStorage.setItem(`tooltip_dismissed_${id}`, 'true');
    }
  };

  const positionClasses = {
    top: 'bottom-full left-1/2 transform -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 transform -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 transform -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 transform -translate-y-1/2 ml-2'
  };

  const arrowClasses = {
    top: 'top-full left-1/2 transform -translate-x-1/2 border-t-[#1a1a2e] border-x-transparent border-b-transparent',
    bottom: 'bottom-full left-1/2 transform -translate-x-1/2 border-b-[#1a1a2e] border-x-transparent border-t-transparent',
    left: 'left-full top-1/2 transform -translate-y-1/2 border-l-[#1a1a2e] border-y-transparent border-r-transparent',
    right: 'right-full top-1/2 transform -translate-y-1/2 border-r-[#1a1a2e] border-y-transparent border-l-transparent'
  };

  if (isDismissed && !isHovered) {
    return (
      <div
        className="relative inline-block"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {children}

      {(isVisible || isHovered) && (
        <div
          className={`absolute ${positionClasses[position]} z-50 animate-fade-in`}
          style={{ minWidth: '250px', maxWidth: '350px' }}
        >
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-lg shadow-2xl border border-[#00D9FF]/30 p-4">
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <Info size={16} className="text-[#00D9FF] flex-shrink-0" />
                <h4 className="text-sm font-bold text-white">{title}</h4>
              </div>
              <button
                onClick={handleDismiss}
                className="text-gray-400 hover:text-white transition p-1 -mt-1 -mr-1"
                aria-label="Dismiss tooltip"
              >
                <X size={14} />
              </button>
            </div>

            <p className="text-xs text-gray-300 leading-relaxed">
              {content}
            </p>
          </div>

          <div
            className={`absolute ${arrowClasses[position]} w-0 h-0 border-8`}
          />
        </div>
      )}
    </div>
  );
}
