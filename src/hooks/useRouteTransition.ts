import { useState, useCallback } from 'react';

interface RouteTransitionOptions {
  minLoadingTime?: number; // Minimum time to show loading state (ms)
  timeout?: number; // Maximum time before showing error (ms)
}

export function useRouteTransition(options: RouteTransitionOptions = {}) {
  const { minLoadingTime = 300, timeout = 10000 } = options;
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionError, setTransitionError] = useState<string | null>(null);

  const startTransition = useCallback(() => {
    setIsTransitioning(true);
    setTransitionError(null);

    // Set timeout for error state
    const timeoutId = setTimeout(() => {
      if (isTransitioning) {
        setTransitionError('Route loading timed out');
        setIsTransitioning(false);
      }
    }, timeout);

    return () => clearTimeout(timeoutId);
  }, [timeout, isTransitioning]);

  const completeTransition = useCallback(() => {
    // Ensure minimum loading time for smooth UX
    setTimeout(() => {
      setIsTransitioning(false);
      setTransitionError(null);
    }, minLoadingTime);
  }, [minLoadingTime]);

  const cancelTransition = useCallback(() => {
    setIsTransitioning(false);
    setTransitionError(null);
  }, []);

  return {
    isTransitioning,
    transitionError,
    startTransition,
    completeTransition,
    cancelTransition,
  };
}

// Hook for programmatic navigation with loading states
export function useNavigateWithLoading() {
  const { isTransitioning, startTransition, completeTransition } = useRouteTransition();

  const navigate = useCallback((path: string, setState: (state: any) => void) => {
    startTransition();

    // Update URL
    window.history.pushState({}, '', path);

    // Extract view from path
    const view = path === '/' ? 'landing' : path.slice(1);

    // Update state
    setState({ view: view as any });

    // Complete transition after state update
    setTimeout(() => {
      completeTransition();
    }, 100);
  }, [startTransition, completeTransition]);

  return {
    navigate,
    isTransitioning,
  };
}
