import { useState, useRef, useEffect, ReactNode } from 'react';
import { Info } from 'lucide-react';

interface AccessibleTooltipProps {
  content: ReactNode;
  children?: ReactNode;
  ariaLabel?: string;
}

export default function AccessibleTooltip({
  content,
  children,
  ariaLabel = 'More information'
}: AccessibleTooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();

  const showTooltip = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsVisible(true);
  };

  const hideTooltip = () => {
    timeoutRef.current = setTimeout(() => {
      if (!isFocused) {
        setIsVisible(false);
      }
    }, 100);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && isVisible) {
      setIsVisible(false);
      buttonRef.current?.focus();
    }
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <div className="relative inline-block">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsVisible(!isVisible)}
        onMouseEnter={showTooltip}
        onMouseLeave={hideTooltip}
        onFocus={() => {
          setIsFocused(true);
          showTooltip();
        }}
        onBlur={() => {
          setIsFocused(false);
          hideTooltip();
        }}
        aria-label={ariaLabel}
        aria-expanded={isVisible}
        aria-describedby={isVisible ? 'tooltip-content' : undefined}
        className="inline-flex items-center justify-center text-[#00D9FF] hover:text-[#00FF88] transition-colors focus:outline-none focus:ring-2 focus:ring-[#00FF88] focus:ring-offset-2 focus:ring-offset-[#0a0a0a] rounded"
      >
        {children || <Info size={18} />}
      </button>

      {isVisible && (
        <div
          ref={tooltipRef}
          id="tooltip-content"
          role="tooltip"
          onMouseEnter={showTooltip}
          onMouseLeave={hideTooltip}
          onKeyDown={handleKeyDown}
          className="absolute z-50 left-1/2 -translate-x-1/2 bottom-full mb-2 w-64 sm:w-72 bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88] rounded-lg p-4 shadow-[0_0_20px_rgba(0,255,136,0.3)] text-gray-300 text-sm"
        >
          <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-[#00FF88]"></div>
          {content}
        </div>
      )}
    </div>
  );
}
