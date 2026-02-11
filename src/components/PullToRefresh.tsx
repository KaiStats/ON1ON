import { ReactNode, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { usePullToRefresh } from '../lib/touchGestures';

interface PullToRefreshProps {
  onRefresh: () => Promise<void>;
  children: ReactNode;
  threshold?: number;
  className?: string;
}

export default function PullToRefresh({
  onRefresh,
  children,
  threshold = 80,
  className = ''
}: PullToRefreshProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setTimeout(() => {
        setIsRefreshing(false);
      }, 500);
    }
  };

  usePullToRefresh(containerRef, {
    onRefresh: handleRefresh,
    threshold,
    maxPullDistance: 120
  });

  return (
    <div className={`relative ${className}`}>
      {isRefreshing && (
        <div className="absolute top-0 left-0 right-0 flex items-center justify-center py-4 bg-gradient-to-b from-[#00D9FF]/10 to-transparent z-10">
          <RefreshCw className="animate-spin text-[#00D9FF]" size={24} />
          <span className="ml-2 text-sm text-gray-400">Refreshing...</span>
        </div>
      )}
      <div ref={containerRef} className="overflow-auto">
        {children}
      </div>
    </div>
  );
}
