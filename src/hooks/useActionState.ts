import { useState, useCallback } from 'react';
import { triggerHaptic } from '../lib/haptics';

type ActionState = 'idle' | 'loading' | 'success' | 'error';

interface UseActionStateReturn {
  state: ActionState;
  error: string | null;
  isLoading: boolean;
  isSuccess: boolean;
  isError: boolean;
  execute: <T>(
    action: () => Promise<T>,
    options?: {
      successMessage?: string;
      errorMessage?: string;
      onSuccess?: (data: T) => void;
      onError?: (error: Error) => void;
      successDuration?: number;
    }
  ) => Promise<T | null>;
  reset: () => void;
  setSuccess: (message?: string) => void;
  setError: (message: string) => void;
}

export function useActionState(): UseActionStateReturn {
  const [state, setState] = useState<ActionState>('idle');
  const [error, setErrorMessage] = useState<string | null>(null);

  const execute = useCallback(async <T,>(
    action: () => Promise<T>,
    options: {
      successMessage?: string;
      errorMessage?: string;
      onSuccess?: (data: T) => void;
      onError?: (error: Error) => void;
      successDuration?: number;
    } = {}
  ): Promise<T | null> => {
    setState('loading');
    setErrorMessage(null);

    try {
      const result = await action();

      setState('success');
      triggerHaptic('success');

      if (options.onSuccess) {
        options.onSuccess(result);
      }

      setTimeout(() => {
        setState('idle');
      }, options.successDuration || 2000);

      return result;
    } catch (err) {
      const errorObj = err instanceof Error ? err : new Error('An error occurred');

      setState('error');
      setErrorMessage(options.errorMessage || errorObj.message);
      triggerHaptic('error');

      if (options.onError) {
        options.onError(errorObj);
      }

      setTimeout(() => {
        setState('idle');
      }, 3000);

      return null;
    }
  }, []);

  const reset = useCallback(() => {
    setState('idle');
    setErrorMessage(null);
  }, []);

  const setSuccess = useCallback((message?: string) => {
    setState('success');
    if (message) setErrorMessage(null);
    triggerHaptic('success');
  }, []);

  const setError = useCallback((message: string) => {
    setState('error');
    setErrorMessage(message);
    triggerHaptic('error');
  }, []);

  return {
    state,
    error,
    isLoading: state === 'loading',
    isSuccess: state === 'success',
    isError: state === 'error',
    execute,
    reset,
    setSuccess,
    setError
  };
}
