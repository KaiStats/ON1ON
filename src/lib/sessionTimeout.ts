import { useEffect, useRef, useState, useCallback } from 'react';

interface SessionTimeoutConfig {
  timeoutMinutes?: number;
  warningMinutes?: number;
  onTimeout?: () => void;
  onWarning?: () => void;
  onActivity?: () => void;
}

export function useSessionTimeout({
  timeoutMinutes = 30,
  warningMinutes = 5,
  onTimeout,
  onWarning,
  onActivity
}: SessionTimeoutConfig = {}) {
  const [isWarning, setIsWarning] = useState(false);
  const [remainingTime, setRemainingTime] = useState(timeoutMinutes * 60);

  const timeoutIdRef = useRef<NodeJS.Timeout | null>(null);
  const warningIdRef = useRef<NodeJS.Timeout | null>(null);
  const countdownIdRef = useRef<NodeJS.Timeout | null>(null);
  const lastActivityRef = useRef<number>(Date.now());

  const clearTimers = useCallback(() => {
    if (timeoutIdRef.current) clearTimeout(timeoutIdRef.current);
    if (warningIdRef.current) clearTimeout(warningIdRef.current);
    if (countdownIdRef.current) clearInterval(countdownIdRef.current);
  }, []);

  const resetTimer = useCallback(() => {
    clearTimers();
    setIsWarning(false);
    lastActivityRef.current = Date.now();

    const timeoutMs = timeoutMinutes * 60 * 1000;
    const warningMs = (timeoutMinutes - warningMinutes) * 60 * 1000;

    setRemainingTime(timeoutMinutes * 60);

    warningIdRef.current = setTimeout(() => {
      setIsWarning(true);
      setRemainingTime(warningMinutes * 60);
      onWarning?.();

      countdownIdRef.current = setInterval(() => {
        setRemainingTime(prev => {
          if (prev <= 1) {
            clearTimers();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }, warningMs);

    timeoutIdRef.current = setTimeout(() => {
      clearTimers();
      onTimeout?.();
    }, timeoutMs);

    onActivity?.();
  }, [timeoutMinutes, warningMinutes, onTimeout, onWarning, onActivity, clearTimers]);

  useEffect(() => {
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];

    const handleActivity = () => {
      const now = Date.now();
      if (now - lastActivityRef.current > 1000) {
        resetTimer();
      }
    };

    events.forEach(event => {
      window.addEventListener(event, handleActivity);
    });

    resetTimer();

    return () => {
      events.forEach(event => {
        window.removeEventListener(event, handleActivity);
      });
      clearTimers();
    };
  }, [resetTimer, clearTimers]);

  const extendSession = useCallback(() => {
    resetTimer();
  }, [resetTimer]);

  return {
    isWarning,
    remainingTime,
    extendSession,
    resetTimer
  };
}

export function formatRemainingTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

export class SessionManager {
  private timeoutMinutes: number;
  private warningMinutes: number;
  private onTimeout: (() => void) | null;
  private onWarning: (() => void) | null;
  private timeoutId: NodeJS.Timeout | null = null;
  private warningId: NodeJS.Timeout | null = null;
  private lastActivity: number = Date.now();

  constructor(config: SessionTimeoutConfig = {}) {
    this.timeoutMinutes = config.timeoutMinutes || 30;
    this.warningMinutes = config.warningMinutes || 5;
    this.onTimeout = config.onTimeout || null;
    this.onWarning = config.onWarning || null;
  }

  start(): void {
    this.resetTimer();
    this.attachListeners();
  }

  stop(): void {
    this.clearTimers();
    this.detachListeners();
  }

  resetTimer(): void {
    this.clearTimers();
    this.lastActivity = Date.now();

    const timeoutMs = this.timeoutMinutes * 60 * 1000;
    const warningMs = (this.timeoutMinutes - this.warningMinutes) * 60 * 1000;

    this.warningId = setTimeout(() => {
      this.onWarning?.();
    }, warningMs);

    this.timeoutId = setTimeout(() => {
      this.onTimeout?.();
    }, timeoutMs);
  }

  private clearTimers(): void {
    if (this.timeoutId) clearTimeout(this.timeoutId);
    if (this.warningId) clearTimeout(this.warningId);
  }

  private handleActivity = (): void => {
    const now = Date.now();
    if (now - this.lastActivity > 1000) {
      this.resetTimer();
    }
  };

  private attachListeners(): void {
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    events.forEach(event => {
      window.addEventListener(event, this.handleActivity);
    });
  }

  private detachListeners(): void {
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    events.forEach(event => {
      window.removeEventListener(event, this.handleActivity);
    });
  }

  getRemainingTime(): number {
    if (!this.warningId) return 0;
    return this.timeoutMinutes * 60;
  }
}
