import { useState, useEffect } from 'react';

interface RouteTransitionProps {
  children: React.ReactNode;
  isLoading?: boolean;
}

export function RouteTransition({ children, isLoading = false }: RouteTransitionProps) {
  const [show, setShow] = useState(false);
  const [transitioning, setTransitioning] = useState(false);

  useEffect(() => {
    if (isLoading) {
      setTransitioning(true);
      setShow(false);
    } else {
      // Small delay to allow for smooth transition
      const timer = setTimeout(() => {
        setShow(true);
        setTransitioning(false);
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isLoading]);

  return (
    <div
      className={`route-transition ${show ? 'show' : ''} ${transitioning ? 'transitioning' : ''}`}
      style={{
        opacity: show ? 1 : 0,
        transform: show ? 'translateY(0)' : 'translateY(10px)',
        transition: 'opacity 0.3s ease, transform 0.3s ease',
      }}
    >
      {children}
    </div>
  );
}

interface LoadingBarProps {
  isLoading: boolean;
}

export function LoadingBar({ isLoading }: LoadingBarProps) {
  if (!isLoading) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[100]">
      <div className="h-1 bg-gradient-to-r from-[#00FF88] via-[#00D9FF] to-[#FF6B35] animate-loading-bar"></div>
    </div>
  );
}
