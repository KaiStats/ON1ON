import { useEffect, useRef, RefObject } from 'react';

interface SwipeConfig {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  threshold?: number;
}

export function useSwipe(ref: RefObject<HTMLElement>, config: SwipeConfig) {
  const {
    onSwipeLeft,
    onSwipeRight,
    onSwipeUp,
    onSwipeDown,
    threshold = 50
  } = config;

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    let touchStartX = 0;
    let touchStartY = 0;
    let touchEndX = 0;
    let touchEndY = 0;

    const handleTouchStart = (e: TouchEvent) => {
      touchStartX = e.changedTouches[0].screenX;
      touchStartY = e.changedTouches[0].screenY;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      touchEndX = e.changedTouches[0].screenX;
      touchEndY = e.changedTouches[0].screenY;
      handleSwipe();
    };

    const handleSwipe = () => {
      const diffX = touchEndX - touchStartX;
      const diffY = touchEndY - touchStartY;

      if (Math.abs(diffX) > Math.abs(diffY)) {
        if (Math.abs(diffX) > threshold) {
          if (diffX > 0) {
            onSwipeRight?.();
          } else {
            onSwipeLeft?.();
          }
        }
      } else {
        if (Math.abs(diffY) > threshold) {
          if (diffY > 0) {
            onSwipeDown?.();
          } else {
            onSwipeUp?.();
          }
        }
      }
    };

    element.addEventListener('touchstart', handleTouchStart);
    element.addEventListener('touchend', handleTouchEnd);

    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchend', handleTouchEnd);
    };
  }, [ref, onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown, threshold]);
}

interface LongPressConfig {
  onLongPress: () => void;
  delay?: number;
}

export function useLongPress(ref: RefObject<HTMLElement>, config: LongPressConfig) {
  const { onLongPress, delay = 500 } = config;
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const handleTouchStart = () => {
      timerRef.current = setTimeout(() => {
        onLongPress();
        if ('vibrate' in navigator) {
          navigator.vibrate(50);
        }
      }, delay);
    };

    const handleTouchEnd = () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    element.addEventListener('touchstart', handleTouchStart);
    element.addEventListener('touchend', handleTouchEnd);
    element.addEventListener('touchcancel', handleTouchEnd);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchend', handleTouchEnd);
      element.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [ref, onLongPress, delay]);
}

interface PullToRefreshConfig {
  onRefresh: () => Promise<void>;
  threshold?: number;
  maxPullDistance?: number;
}

export function usePullToRefresh(ref: RefObject<HTMLElement>, config: PullToRefreshConfig) {
  const { onRefresh, threshold = 80, maxPullDistance = 120 } = config;
  const startYRef = useRef(0);
  const currentYRef = useRef(0);
  const isRefreshingRef = useRef(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const handleTouchStart = (e: TouchEvent) => {
      if (element.scrollTop === 0 && !isRefreshingRef.current) {
        startYRef.current = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (element.scrollTop === 0 && !isRefreshingRef.current) {
        currentYRef.current = e.touches[0].clientY;
        const diff = currentYRef.current - startYRef.current;

        if (diff > 0 && diff < maxPullDistance) {
          element.style.transform = `translateY(${diff}px)`;
          element.style.transition = 'none';
        }
      }
    };

    const handleTouchEnd = async () => {
      const diff = currentYRef.current - startYRef.current;

      if (diff > threshold && !isRefreshingRef.current) {
        isRefreshingRef.current = true;
        element.style.transform = `translateY(${threshold}px)`;
        element.style.transition = 'transform 0.3s ease';

        try {
          await onRefresh();
        } finally {
          isRefreshingRef.current = false;
          element.style.transform = 'translateY(0)';
          setTimeout(() => {
            element.style.transition = '';
          }, 300);
        }
      } else {
        element.style.transform = 'translateY(0)';
        element.style.transition = 'transform 0.3s ease';
        setTimeout(() => {
          element.style.transition = '';
        }, 300);
      }

      startYRef.current = 0;
      currentYRef.current = 0;
    };

    element.addEventListener('touchstart', handleTouchStart, { passive: true });
    element.addEventListener('touchmove', handleTouchMove, { passive: true });
    element.addEventListener('touchend', handleTouchEnd);

    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchmove', handleTouchMove);
      element.removeEventListener('touchend', handleTouchEnd);
    };
  }, [ref, onRefresh, threshold, maxPullDistance]);
}

export function enablePinchZoom(element: HTMLElement, minScale = 0.5, maxScale = 3) {
  let scale = 1;
  let startDistance = 0;
  let startScale = 1;

  const getDistance = (touches: TouchList) => {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const handleTouchStart = (e: TouchEvent) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      startDistance = getDistance(e.touches);
      startScale = scale;
    }
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      const currentDistance = getDistance(e.touches);
      const scaleChange = currentDistance / startDistance;
      scale = Math.min(Math.max(startScale * scaleChange, minScale), maxScale);
      element.style.transform = `scale(${scale})`;
    }
  };

  const handleTouchEnd = () => {
    startDistance = 0;
  };

  element.addEventListener('touchstart', handleTouchStart, { passive: false });
  element.addEventListener('touchmove', handleTouchMove, { passive: false });
  element.addEventListener('touchend', handleTouchEnd);

  return () => {
    element.removeEventListener('touchstart', handleTouchStart);
    element.removeEventListener('touchmove', handleTouchMove);
    element.removeEventListener('touchend', handleTouchEnd);
  };
}

export function preventAccidentalTap(
  element: HTMLElement,
  minTapDuration = 50
): () => void {
  let touchStartTime = 0;

  const handleTouchStart = () => {
    touchStartTime = Date.now();
  };

  const handleClick = (e: Event) => {
    const touchDuration = Date.now() - touchStartTime;
    if (touchDuration < minTapDuration) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  element.addEventListener('touchstart', handleTouchStart);
  element.addEventListener('click', handleClick);

  return () => {
    element.removeEventListener('touchstart', handleTouchStart);
    element.removeEventListener('click', handleClick);
  };
}

export const isTouchDevice = (): boolean => {
  return (
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    (navigator as any).msMaxTouchPoints > 0
  );
};

export const vibrate = (pattern: number | number[] = 50): void => {
  if ('vibrate' in navigator) {
    navigator.vibrate(pattern);
  }
};
