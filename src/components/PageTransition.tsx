import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

interface PageTransitionProps {
  children: React.ReactNode;
  pageName: string;
}

export function PageTransition({ children, pageName }: PageTransitionProps) {
  const [show, setShow] = useState(false);
  const [prevPage, setPrevPage] = useState<string | null>(null);

  useEffect(() => {
    const startTime = Date.now();
    setShow(false);

    const timer = setTimeout(() => setShow(true), 50);

    trackTransition(prevPage, pageName, startTime);

    return () => {
      clearTimeout(timer);
      setPrevPage(pageName);
    };
  }, [pageName]);

  async function trackTransition(from: string | null, to: string, startTime: number) {
    if (!from) return;

    const duration = Date.now() - startTime;

    try {
      const { data: { user } } = await supabase.auth.getUser();

      await supabase
        .from('page_transitions')
        .insert({
          user_id: user?.id || null,
          from_page: from,
          to_page: to,
          duration_ms: duration
        } as any);
    } catch (error) {
      console.error('Error tracking transition:', error);
    }
  }

  return (
    <div
      className={`page-transition ${show ? 'page-transition-enter' : 'page-transition-exit'}`}
      role="main"
    >
      {children}

      <style>{`
        .page-transition {
          opacity: 0;
          transform: translateY(10px);
          transition: opacity var(--transition-speed, 200ms) ease-out,
                      transform var(--transition-speed, 200ms) ease-out;
        }

        .page-transition-enter {
          opacity: 1;
          transform: translateY(0);
        }

        [data-reduced-motion="true"] .page-transition {
          transition: none;
          transform: none;
          opacity: 1;
        }
      `}</style>
    </div>
  );
}

export function RouteTransitionIndicator({ isTransitioning }: { isTransitioning: boolean }) {
  if (!isTransitioning) return null;

  return (
    <div
      className="fixed top-0 left-0 right-0 z-50"
      role="progressbar"
      aria-label="Page loading"
      aria-busy="true"
    >
      <div className="h-1 bg-gradient-to-r from-green-500 via-emerald-500 to-green-500 animate-progress" />

      <style>{`
        @keyframes progress {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }

        .animate-progress {
          animation: progress 1s ease-in-out infinite;
        }

        [data-reduced-motion="true"] .animate-progress {
          animation: none;
          opacity: 0.5;
        }
      `}</style>
    </div>
  );
}