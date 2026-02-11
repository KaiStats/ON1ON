import { useEffect, useState } from 'react';
import { TrendingUp, Zap } from 'lucide-react';

interface PremiumLoadingScreenProps {
  message?: string;
  showProgress?: boolean;
}

export function PremiumLoadingScreen({
  message = 'Loading...',
  showProgress = false
}: PremiumLoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [dots, setDots] = useState('');

  useEffect(() => {
    if (showProgress) {
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) return prev;
          const increment = Math.random() * 15;
          return Math.min(prev + increment, 90);
        });
      }, 300);

      return () => clearInterval(progressInterval);
    }
  }, [showProgress]);

  useEffect(() => {
    const dotsInterval = setInterval(() => {
      setDots(prev => (prev.length >= 3 ? '' : prev + '.'));
    }, 500);

    return () => clearInterval(dotsInterval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="text-center">
        {/* Animated Logo */}
        <div className="relative w-24 h-24 mx-auto mb-8">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl animate-pulse" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative">
              <TrendingUp className="w-12 h-12 text-white animate-bounce" />
              <Zap className="w-6 h-6 text-yellow-300 absolute -top-1 -right-1 animate-pulse" />
            </div>
          </div>
        </div>

        {/* Loading Message */}
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          ON1ON.Live
        </h2>
        <p className="text-gray-600 mb-8 min-h-[24px]">
          {message}{dots}
        </p>

        {/* Progress Bar */}
        {showProgress && (
          <div className="w-64 mx-auto mb-4">
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-300 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-sm text-gray-500 mt-2">{Math.round(progress)}%</p>
          </div>
        )}

        {/* Spinner */}
        <div className="flex justify-center">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 border-4 border-gray-200 rounded-full" />
            <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent animate-spin" />
          </div>
        </div>

        {/* Loading Stats */}
        <div className="mt-12 grid grid-cols-3 gap-6 max-w-md mx-auto">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600 mb-1">99.9%</div>
            <div className="text-xs text-gray-600">Uptime</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600 mb-1">&lt;2s</div>
            <div className="text-xs text-gray-600">Load Time</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600 mb-1">A+</div>
            <div className="text-xs text-gray-600">Performance</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function InlineLoader({ size = 'md', message }: { size?: 'sm' | 'md' | 'lg'; message?: string }) {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className={`${sizeClasses[size]} border-blue-600 border-t-transparent rounded-full animate-spin`} />
      {message && <p className="text-sm text-gray-600">{message}</p>}
    </div>
  );
}

export function SkeletonLoader({ className = '' }: { className?: string }) {
  return (
    <div className={`animate-pulse bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 bg-[length:200%_100%] rounded ${className}`}
         style={{ animation: 'shimmer 2s infinite' }} />
  );
}
