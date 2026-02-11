import React, { useEffect, useState } from 'react';
import { Trophy, Star, Zap, Target, TrendingUp, type LucideIcon } from 'lucide-react';

interface CelebrationProps {
  achievement: {
    type: string;
    name: string;
    description: string;
    icon?: string;
  };
  onComplete: () => void;
}

export function CelebrationAnimation({ achievement, onComplete }: CelebrationProps) {
  const [show, setShow] = useState(true);
  const [confetti, setConfetti] = useState<Array<{ id: number; x: number; y: number; rotation: number; color: string }>>([]);

  useEffect(() => {
    const particles = Array.from({ length: 50 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: -10,
      rotation: Math.random() * 360,
      color: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'][Math.floor(Math.random() * 5)]
    }));
    setConfetti(particles);

    const timer = setTimeout(() => {
      setShow(false);
      setTimeout(onComplete, 300);
    }, 4000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  const iconMap: Record<string, LucideIcon> = {
    trophy: Trophy,
    star: Star,
    zap: Zap,
    target: Target,
    trending: TrendingUp
  };

  const Icon = iconMap[achievement.icon || 'trophy'] || Trophy;

  if (!show) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-fade-in"
      onClick={() => {
        setShow(false);
        setTimeout(onComplete, 300);
      }}
      role="dialog"
      aria-labelledby="achievement-title"
      aria-describedby="achievement-description"
      aria-modal="true"
    >
      <div className="confetti-container">
        {confetti.map((particle) => (
          <div
            key={particle.id}
            className="confetti-piece"
            style={{
              left: `${particle.x}%`,
              backgroundColor: particle.color,
              animationDelay: `${Math.random() * 0.5}s`
            }}
          />
        ))}
      </div>

      <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 max-w-md mx-4 animate-scale-bounce">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full mb-6 animate-pulse-slow">
            <Icon className="w-12 h-12 text-white" />
          </div>

          <h2
            id="achievement-title"
            className="text-3xl font-bold text-gray-900 dark:text-white mb-3"
          >
            Achievement Unlocked!
          </h2>

          <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-3">
            {achievement.name}
          </h3>

          <p
            id="achievement-description"
            className="text-gray-600 dark:text-gray-400 mb-6"
          >
            {achievement.description}
          </p>

          <button
            onClick={() => {
              setShow(false);
              setTimeout(onComplete, 300);
            }}
            className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg font-semibold hover:from-green-600 hover:to-emerald-700 transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
            aria-label="Close achievement notification"
          >
            Awesome!
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes scale-bounce {
          0% { transform: scale(0.3); opacity: 0; }
          50% { transform: scale(1.05); }
          70% { transform: scale(0.95); }
          100% { transform: scale(1); opacity: 1; }
        }

        @keyframes pulse-slow {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }

        @keyframes confetti-fall {
          0% {
            transform: translateY(0) rotateZ(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotateZ(720deg);
            opacity: 0;
          }
        }

        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }

        .animate-scale-bounce {
          animation: scale-bounce 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        }

        .animate-pulse-slow {
          animation: pulse-slow 2s ease-in-out infinite;
        }

        .confetti-container {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          overflow: hidden;
        }

        .confetti-piece {
          position: absolute;
          width: 10px;
          height: 10px;
          animation: confetti-fall 3s linear forwards;
        }

        [data-reduced-motion="true"] .confetti-piece {
          display: none;
        }

        [data-reduced-motion="true"] .animate-scale-bounce {
          animation: fade-in 0.3s ease-out;
        }

        [data-reduced-motion="true"] .animate-pulse-slow {
          animation: none;
        }
      `}</style>
    </div>
  );
}

export function MiniCelebration({ message }: { message: string }) {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShow(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  if (!show) return null;

  return (
    <div className="fixed bottom-4 right-4 z-40 animate-slide-up">
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-3 rounded-lg shadow-lg flex items-center space-x-3">
        <Zap className="w-5 h-5 animate-pulse-slow" />
        <span className="font-medium">{message}</span>
      </div>

      <style>{`
        @keyframes slide-up {
          from {
            transform: translateY(100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}